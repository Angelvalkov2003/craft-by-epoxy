// Проверява миграцията, правата и поръчките върху празна временна база.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { startBackend, LOCAL } from "./local-backend.mjs";
import { seed } from "./seed.mjs";

const port = 54399, url = `http://localhost:${port}`;
const b = await startBackend({ port });
const opt = { auth: { persistSession: false } };
const admin = createClient(url, LOCAL.service, opt), anon = createClient(url, LOCAL.anon, opt);
const ok = async (q) => { const { data, error } = await q; assert.equal(error, null, error?.message); return data; };
const fails = async (q, re) => { const { error } = await q; assert.ok(error, "очаквана грешка"); assert.match(error.message, re); };
let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log("  ok", name); };

try {
  await seed(url, LOCAL.service);
  await seed(url, LOCAL.service);
  const products = await ok(admin.from("products").select("*"));
  const by = (s) => products.find((p) => p.slug === s);
  const variants = await ok(admin.from("product_variants").select("*"));
  const stock = async (t, id) => (await ok(admin.from(t).select("stock").eq("id", id).single())).stock;
  const order = (items, total, extra = {}) => ({ idempotency_key: randomUUID(), customer_name: "Тест", phone: "0888123456", email: "t@example.com", courier: "econt",
    delivery_type: "office", city: "София", address: "Офис 1", note: "", expected_total_cents: total, items, ...extra });
  const line = (p, quantity = 1, variant_id = null, personalization = "") => ({ product_id: p.id, variant_id, quantity, personalization });

  await test("повторен seed не дублира", async () => assert.equal(products.length, 12));
  await test("публичният ключ не чете поръчки, запитвания и лимити", async () => {
    for (const t of ["orders", "order_items", "inquiries", "rate_limits"]) await fails(anon.from(t).select("*"), /permission denied/);
  });
  await test("публичният ключ не пише и не вика функции", async () => {
    await fails(anon.from("products").insert({ slug: "x", name: "x", price_cents: 1 }), /permission denied/);
    await fails(anon.rpc("create_order", { p: {} }), /permission denied/);
    await fails(anon.rpc("set_order_status", { p_id: randomUUID(), p_status: "new" }), /permission denied/);
    await fails(anon.rpc("delete_demo_data"), /permission denied/);
    await fails(anon.rpc("save_product", { p: {} }), /permission denied/);
    await fails(anon.rpc("hit_rate_limit", { p_key: "x", p_limit: 1, p_seconds: 1 }), /permission denied/);
  });
  await test("скрит продукт не се вижда публично", async () => {
    const p = by("nadpis-home");
    await ok(admin.from("products").update({ is_active: false }).eq("id", p.id));
    assert.equal((await ok(anon.from("products").select("*").eq("id", p.id))).length, 0);
    assert.equal((await ok(anon.from("product_images").select("*").eq("product_id", p.id))).length, 0);
    await fails(admin.rpc("create_order", { p: order([line(p)], p.price_cents + 450) }), /UNAVAILABLE/);
    await ok(admin.from("products").update({ is_active: true }).eq("id", p.id));
  });
  const tray = by("podnos-priliv");
  await test("подменена сума се отказва и наличността остава", async () => {
    await fails(admin.rpc("create_order", { p: order([line(tray)], 1) }), /PRICE_CHANGED/);
    assert.equal(await stock("products", tray.id), 1);
  });
  await test("последната бройка се продава само веднъж", async () => {
    const r = await Promise.all([1, 2, 3].map(() => admin.rpc("create_order", { p: order([line(tray)], 3990 + 450) })));
    assert.equal(r.filter((x) => !x.error).length, 1);
    assert.equal(await stock("products", tray.id), 0);
    const oid = r.find((x) => !x.error).data.id;
    await Promise.all([1, 2].map(() => admin.rpc("set_order_status", { p_id: oid, p_status: "cancelled" })));
    assert.equal(await stock("products", tray.id), 1);
    await fails(admin.rpc("set_order_status", { p_id: oid, p_status: "new" }), /ALREADY_CANCELLED/);
  });
  await test("двойно изпращане дава една поръчка", async () => {
    const p = order([line(by("podlozhki-okean"))], 2290 + 450);
    const a = await ok(admin.rpc("create_order", { p })), c = await ok(admin.rpc("create_order", { p }));
    assert.equal(a.id, c.id); assert.equal(c.created, false);
  });
  await test("варианти, персонализация и безплатна доставка", async () => {
    const chess = by("shah-izumrud-i-perla"), v = variants.find((x) => x.product_id === chess.id && x.name.startsWith("Сини"));
    await ok(admin.from("settings").update({ free_shipping_cents: 10000 }).eq("id", 1));
    await fails(admin.rpc("create_order", { p: order([line(chess)], 18900) }), /UNAVAILABLE/);
    const o = await ok(admin.rpc("create_order", { p: order([line(chess, 1, v.id, "Ани"), line(chess, 1, v.id, "Иво")], 37800) }));
    assert.equal(await stock("product_variants", v.id), 0);
    const items = await ok(admin.from("order_items").select("*").eq("order_id", o.id));
    assert.deepEqual(items.map((i) => i.personalization).sort(), ["Ани", "Иво"]);
    await fails(admin.rpc("create_order", { p: order([line(chess, 1, v.id)], 18900) }), /OUT_OF_STOCK/);
  });
  await test("изделие по поръчка няма ограничена наличност", async () => {
    await ok(admin.rpc("create_order", { p: order([line(by("masa-reka"), 2)], 84000) }));
    await fails(admin.rpc("create_order", { p: order([line(by("masa-reka"), 11)], 1) }), /BAD_QUANTITY/);
  });
  await test("записът на продукт пази наличността, продадена междувременно", async () => {
    const p = by("podlozhki-okean");
    const now = await stock("products", p.id);
    const base = { ...p, id: p.id, images: [{ url: "/a.webp", alt: "", width: 1, height: 1 }], variants: [] };
    await ok(admin.rpc("save_product", { p: { ...base, stock: 10, stock_was: 10 } }));
    assert.equal(await stock("products", p.id), now);
    await ok(admin.rpc("save_product", { p: { ...base, stock: 15, stock_was: 10 } }));
    assert.equal(await stock("products", p.id), now + 5);
  });
  await test("ограничение на опитите", async () => {
    const hit = () => ok(admin.rpc("hit_rate_limit", { p_key: "k", p_limit: 2, p_seconds: 60 }));
    assert.deepEqual([await hit(), await hit(), await hit()], [true, true, false]);
  });
  await test("изтриването на примерните данни пази истинските", async () => {
    const cat = by("nadpis-love").category_id;
    await ok(admin.rpc("save_product", { p: { slug: "istinski", name: "Истински", summary: "", description: "", price_cents: 100, category_id: cat, is_active: true, is_featured: false,
      made_to_order: false, stock: 1, stock_was: 0, lead_time: "", dimensions: "", care: "", personalization_label: "", images: [], variants: [] } }));
    const before = (await ok(admin.from("orders").select("*").eq("is_demo", false))).length;
    await ok(admin.rpc("delete_demo_data"));
    assert.deepEqual((await ok(admin.from("products").select("*"))).map((p) => p.slug), ["istinski"]);
    assert.equal((await ok(admin.from("categories").select("*"))).length, 1);
    assert.equal((await ok(admin.from("orders").select("*"))).length, before);
  });
  console.log(`${n} проверки минаха.`);
} finally { await b.close(); }
