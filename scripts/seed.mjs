// Примерни данни. Може да се пуска многократно: редовете имат постоянни id.
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const id = (s) => { const h = createHash("sha1").update("cbe:" + s).digest("hex"); return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
const CARE = "Почиствай с мека кърпа и хладка вода. Пази от продължително силно слънце, абразивни препарати и температури над 60 °C.";

const categories = [
  ["shahove", "Шахове", "Дъски и фигури, излети от смола."],
  ["nadpisi", "Надписи", "Думи и имена, които стоят сами."],
  ["banya", "За банята", "Дозатори и комплекти за мивката."],
  ["vino-i-masa", "Вино и маса", "Поставки, подноси и подложки."],
  ["masi-i-plotove", "Маси и плотове", "Големи изделия по твой размер."],
];
const local = (n, w, h, alt) => ({ url: `/images/${n}.jpeg`, width: w, height: h, alt });
const demo = (n, alt) => ({ url: `/images/demo/${n}.webp`, width: 960, height: 1200, alt: `${alt} (примерна снимка)` });
const chess = {
  board: local("chess1", 640, 480, "Шахматна дъска в зелено и перлено бяло"),
  red: local("chess2", 480, 640, "Червени шахматни фигури върху зелено-бяла дъска"),
  blue: local("chess3", 640, 480, "Сини шахматни фигури върху зелено-бяла дъска"),
  top: local("chess4", 480, 640, "Цялата шахматна дъска, снимана отгоре"),
};
const products = [
  { slug: "shah-izumrud-i-perla", cat: "shahove", name: "Шах „Изумруд и перла“", price: 18900, stock: 0, featured: true,
    summary: "Дъска в зелено и перла с пълен комплект фигури.",
    description: "Зелените полета са полупрозрачни, а белите имат перлен отблясък, който се мести със светлината. Фигурите са излети от цветна смола. Избери цвета на едната страна, другата е перлено бяла.",
    dims: "Дъска 40 × 40 × 2 см, цар 8 см", pers: "Име или дата на ръба", images: [chess.red, chess.blue, chess.board, chess.top],
    variants: [["Червени фигури", "#a3122f", 0, 3], ["Сини фигури", "#1238b8", 0, 2]] },
  { slug: "nadpis-love", cat: "nadpisi", name: "Надпис LOVE", price: 2990, stock: 0, featured: true,
    summary: "Четири букви, едната е сърце.",
    description: "Полупрозрачна смола със сини люспи, застинали вътре в буквите. Стои стабилно без поставка и изглежда различно според светлината зад него.",
    dims: "24 × 9 × 2 см", pers: "", images: [local("love", 480, 640, "Син надпис LOVE със сърце вместо буквата O")],
    variants: [["Син", "#2f6fd0", 0, 6], ["Зелен", "#147a58", 0, 4], ["Червен", "#a3122f", 0, 0]] },
  { slug: "dozator-sapfir", cat: "banya", name: "Дозатор за сапун „Сапфир“", price: 2490, stock: 8, featured: true,
    summary: "Релефна синя повърхност с метална помпа.",
    description: "Релефните ръбове пречупват светлината като скъпоценен камък. Помпата е метална и се отвива, за да се пълни лесно.",
    dims: "Височина 18 см, около 300 мл", pers: "", images: [local("soap-dispenser", 360, 640, "Син дозатор за сапун с релефна повърхност и метална помпа")] },
  { slug: "dyska-izumrud", cat: "shahove", name: "Шахматна дъска „Изумруд“", price: 11900, stock: 2,
    summary: "Само дъската, за фигурите, които вече имаш.",
    description: "Същата дъска като в комплекта, без фигури. Подходяща е и за дама.",
    dims: "40 × 40 × 2 см", pers: "Име или дата на ръба", images: [chess.top, chess.board] },
  { slug: "nadpis-home", cat: "nadpisi", name: "Надпис HOME", price: 3190, stock: 5,
    summary: "За рафта до входната врата.", description: "Плътни букви в тъмнозелена смола със светли нишки.",
    dims: "28 × 9 × 2 см", pers: "", images: [demo("home", "Зелен надпис HOME")] },
  { slug: "ime-po-porachka", cat: "nadpisi", name: "Име по поръчка", price: 3490, made: true, lead: "7–10 дни", featured: true,
    summary: "До 10 букви в цвят по твой избор.", description: "Напиши името, а ние го изливаме. Подходящо е за детска стая, бюро или подарък за кръщене.",
    dims: "Височина на буквите 9 см", pers: "Името (до 10 букви)", images: [demo("name", "Име от червена смола")],
    variants: [["Син", "#1769c7", 0, 0], ["Зелен", "#147a58", 0, 0], ["Червен", "#a3122f", 0, 0], ["Перла", "#d8dfe2", 300, 0]] },
  { slug: "komplekt-malahit", cat: "banya", name: "Комплект за баня „Малахит“", price: 4990, stock: 3,
    summary: "Дозатор и чаша за четки в зелено.", description: "Два предмета от една заливка, затова шарката им се допълва.",
    dims: "Дозатор 18 см, чаша 11 см", pers: "", images: [demo("bath-set", "Зелен комплект за баня")] },
  { slug: "postavka-za-vino", cat: "vino-i-masa", name: "Поставка за вино и две чаши", price: 4490, stock: 4, featured: true,
    summary: "Закача се на бутилката и държи чашите.", description: "Поставката ляга върху гърлото на бутилката, а чашите висят от двете страни. Добър подарък, към който остава да добавиш само вино.",
    dims: "32 × 9 × 1,5 см", pers: "Имена или дата", images: [demo("wine-holder", "Червена поставка за вино и чаши")] },
  { slug: "podlozhki-okean", cat: "vino-i-masa", name: "Подложки за чаши „Океан“, 4 броя", price: 2290, stock: 10,
    summary: "Четири подложки, нито две еднакви.", description: "Излети са от една смес, но всяка се разтича по своему. Отдолу имат корк.",
    dims: "Диаметър 10 см", pers: "", images: [demo("coasters", "Четири сини кръгли подложки")] },
  { slug: "podnos-priliv", cat: "vino-i-masa", name: "Поднос „Прилив“", price: 3990, stock: 1,
    summary: "Поднос с дръжки в синьо и сребро.", description: "За кафе в леглото или за свещи на масата. Не е предназначен за горещи съдове.",
    dims: "38 × 24 × 2 см", pers: "Кратък надпис", images: [demo("tray", "Поднос в синьо и сребро")] },
  { slug: "masa-reka", cat: "masi-i-plotove", name: "Помощна маса „Река“", price: 42000, made: true, lead: "4–6 седмици", featured: true,
    summary: "Кръгла маса с дълбоко синьо течение.", description: "Плотът се излива на няколко слоя, затова синьото изглежда дълбоко. Краката са от черен метал.",
    dims: "Диаметър 55 см, височина 50 см", pers: "", images: [demo("table", "Кръгла маса със син плот")] },
  { slug: "plot-po-razmer", cat: "masi-i-plotove", name: "Плот по размер", price: 68000, made: true, lead: "6–8 седмици",
    summary: "Цената е за плот до 120 × 60 см.", description: "За баня, бар или бюро. Преди да започнем, уточняваме размерите и цветовете с теб.",
    dims: "До 120 × 60 × 4 см", pers: "Размери в сантиметри", images: [demo("worktop", "Плот от сива и бяла смола")] },
];

const need = (n) => { const v = process.env[n]; if (!v) { console.error(`Липсва ${n} в .env.local`); process.exit(1); } return v; };

export async function seed(url, key) {
  const db = createClient(url, key, { auth: { persistSession: false } });
  const run = async (q) => { const { error } = await q; if (error) throw new Error(error.message); };

  await run(db.from("categories").upsert(categories.map(([slug, name, description], position) => ({ id: id("c:" + slug), slug, name, description, position, is_demo: true }))));
  await run(db.from("products").upsert(products.map((p, i) => ({
    id: id("p:" + p.slug), slug: p.slug, name: p.name, summary: p.summary, description: p.description, price_cents: p.price,
    category_id: id("c:" + p.cat), is_active: true, is_featured: !!p.featured, made_to_order: !!p.made, stock: p.stock ?? 0,
    lead_time: p.lead ?? "1–3 дни", dimensions: p.dims, care: CARE, personalization_label: p.pers, is_demo: true,
    created_at: new Date(Date.UTC(2026, 11, 28 - i)).toISOString(),
  }))));
  const ids = products.map((p) => id("p:" + p.slug));
  await run(db.from("product_images").delete().in("product_id", ids));
  await run(db.from("product_images").insert(products.flatMap((p) => p.images.map((im, position) => ({ id: id(`i:${p.slug}:${position}`), product_id: id("p:" + p.slug), position, ...im })))));
  await run(db.from("product_variants").upsert(products.flatMap((p) => (p.variants ?? []).map(([name, color, delta, stock], position) => ({
    id: id(`v:${p.slug}:${position}`), product_id: id("p:" + p.slug), name, color, price_delta_cents: delta, stock, position })))));

  const orders = [["new", "Примерен клиент 1", [0, 1]], ["confirmed", "Примерен клиент 2", [2]], ["in_production", "Примерен клиент 3", [5]], ["shipped", "Примерен клиент 4", [8, 7]], ["cancelled", "Примерен клиент 5", [4]]];
  const rows = orders.map(([status, customer_name, items], i) => {
    const subtotal = items.reduce((s, n) => s + products[n].price, 0);
    return { id: id("o:" + i), idempotency_key: id("ok:" + i), status, customer_name, phone: `088800000${i}`, email: `klient${i + 1}@example.com`,
      courier: i % 2 ? "speedy" : "econt", delivery_type: "office", city: "София", address: "Офис Център", subtotal_cents: subtotal, shipping_cents: 450,
      total_cents: subtotal + 450, is_demo: true, stock_restored: status === "cancelled", created_at: new Date(Date.now() - (i * 26 + 2) * 36e5).toISOString() };
  });
  await run(db.from("orders").upsert(rows));
  await run(db.from("order_items").upsert(orders.flatMap(([, , items], i) => items.map((n, j) => ({
    id: id(`oi:${i}:${j}`), order_id: id("o:" + i), product_id: id("p:" + products[n].slug), name: products[n].name, image_url: products[n].images[0].url,
    unit_price_cents: products[n].price, quantity: 1, took_stock: false })))));
  await run(db.from("inquiries").upsert([{ id: id("q:0"), name: "Примерен клиент 6", email: "klient6@example.com", phone: "0888000006", kind: "Маса или плот", colors: "Тъмносиньо и сребро",
    size: "90 × 60 см", occasion: "За дома", budget: "300–600 €", message: "Търся ниска маса за хола с овални краища.", images: [], is_demo: true }]));
  console.log(`Готово: ${products.length} продукта, ${categories.length} категории, ${orders.length} поръчки.`);
}

if (process.argv[1]?.endsWith("seed.mjs")) {
  await seed(need("NEXT_PUBLIC_SUPABASE_URL"), need("SUPABASE_SERVICE_ROLE_KEY"));
}
