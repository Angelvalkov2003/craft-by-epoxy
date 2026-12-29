"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { destroyImages, signUpload } from "@/lib/cloudinary";
import { emailShipped } from "@/lib/email";
import { clientKey, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/session";
import { adminDb, must } from "@/lib/supabase";
import { INQUIRY_STATUSES, ORDER_STATUSES, type FormState } from "@/lib/types";
import { categorySchema, fieldErrors, productSchema, settingsSchema } from "@/lib/validation";

type Result = { error?: string };
const isId = (s: string) => /^[0-9a-f-]{36}$/.test(s);
const explain = (e: unknown, what: string) => {
  const m = e instanceof Error ? e.message : String(e);
  console.error(what, m);
  return /duplicate key/.test(m) ? "Този адрес (slug) вече се ползва. Избери друг." : `${what} Опитай пак.`;
};

export async function login(_: FormState, data: FormData): Promise<FormState> {
  try {
    const key = await clientKey("login");
    // Всеки опит се брои преди проверката, за да не помагат едновременни заявки.
    const allowed = await must<boolean>(adminDb().rpc("hit_rate_limit", { p_key: key, p_limit: 8, p_seconds: 900 }));
    if (!allowed) return { error: "Твърде много опити. Изчакай 15 минути." };
    if (!passwordMatches(String(data.get("password") ?? ""))) return { error: "Паролата не е вярна." };
    await must(adminDb().from("rate_limits").delete().eq("key", key));
    await startSession();
  } catch (e) {
    console.error("login:", e);
    return { error: "Входът не работи в момента. Провери ключовете и дали миграцията е пусната." };
  }
  redirect("/admin");
}
export async function logout() { await endSession(); redirect("/admin"); }

export async function getUploadSignature() { await requireAdmin(); return signUpload("products"); }

export async function saveProduct(input: unknown): Promise<Result & { fields?: Record<string, string>; id?: string }> {
  await requireAdmin();
  const form = productSchema.safeParse(input);
  if (!form.success) return { error: "Провери отбелязаните полета.", fields: fieldErrors(form.error) };
  const p = form.data;
  try {
    const old = p.id ? await must<{ public_id: string | null }[]>(adminDb().from("product_images").select("public_id").eq("product_id", p.id)) : [];
    const id = await must<string>(adminDb().rpc("save_product", { p }));
    updateTag("catalog");
    const gone = old.flatMap((o) => (o.public_id && !p.images.some((i) => i.public_id === o.public_id) ? [o.public_id] : []));
    if (gone.length) after(() => destroyImages(gone).catch(console.error));
    return { id };
  } catch (e) {
    if (e instanceof Error && e.message === "NOT_FOUND") return { error: "Продуктът или вариант от него е изтрит междувременно. Презареди страницата." };
    return { error: explain(e, "Продуктът не беше записан.") };
  }
}

export async function toggleProduct(id: string, active: boolean): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return { error: "Невалиден продукт." };
  try { await must(adminDb().from("products").update({ is_active: active }).eq("id", id)); updateTag("catalog"); return {}; }
  catch (e) { return { error: explain(e, "Промяната не беше записана.") }; }
}

export async function deleteProduct(id: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return { error: "Невалиден продукт." };
  try {
    const images = await must<{ public_id: string | null }[]>(adminDb().from("product_images").select("public_id").eq("product_id", id));
    await must(adminDb().from("products").delete().eq("id", id));
    updateTag("catalog");
    const ids = images.flatMap((i) => (i.public_id ? [i.public_id] : []));
    if (ids.length) after(() => destroyImages(ids).catch(console.error));
    return {};
  } catch (e) { return { error: explain(e, "Продуктът не беше изтрит.") }; }
}

export async function saveCategory(input: unknown): Promise<Result> {
  await requireAdmin();
  const form = categorySchema.safeParse(input);
  if (!form.success) return { error: Object.values(fieldErrors(form.error))[0] };
  const { id, ...row } = form.data;
  try {
    if (id) await must(adminDb().from("categories").update(row).eq("id", id));
    else {
      const last = await must<{ position: number }[]>(adminDb().from("categories").select("position").order("position", { ascending: false }).limit(1));
      await must(adminDb().from("categories").insert({ ...row, position: (last[0]?.position ?? -1) + 1 }));
    }
    updateTag("catalog");
    return {};
  } catch (e) { return { error: explain(e, "Категорията не беше записана.") }; }
}
export async function orderCategories(ids: string[]): Promise<Result> {
  await requireAdmin();
  if (!Array.isArray(ids) || ids.length > 200 || !ids.every(isId)) return { error: "Невалидна подредба." };
  try { await Promise.all(ids.map((id, position) => must(adminDb().from("categories").update({ position }).eq("id", id)))); updateTag("catalog"); return {}; }
  catch (e) { return { error: explain(e, "Подредбата не беше записана.") }; }
}
export async function deleteCategory(id: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return { error: "Невалидна категория." };
  try { await must(adminDb().from("categories").delete().eq("id", id)); updateTag("catalog"); return {}; }
  catch (e) { return { error: explain(e, "Категорията не беше изтрита.") }; }
}

export async function setOrderStatus(id: string, status: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id) || !Object.hasOwn(ORDER_STATUSES, status)) return { error: "Невалиден статус." };
  try {
    const before = await must<{ status: string }>(adminDb().from("orders").select("status").eq("id", id).single());
    await must(adminDb().rpc("set_order_status", { p_id: id, p_status: status }));
    if (status === "cancelled") updateTag("catalog");
    if (status === "shipped" && before.status !== "shipped") after(() => emailShipped(id).catch(console.error));
    return {};
  } catch (e) {
    if (e instanceof Error && e.message === "ALREADY_CANCELLED") return { error: "Отказана поръчка не може да се възстанови." };
    return { error: explain(e, "Статусът не беше сменен.") };
  }
}
export async function saveOrderNote(id: string, note: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id)) return { error: "Невалидна поръчка." };
  try { await must(adminDb().from("orders").update({ admin_note: String(note).slice(0, 3000) }).eq("id", id)); return {}; }
  catch (e) { return { error: explain(e, "Бележката не беше записана.") }; }
}
export async function setInquiryStatus(id: string, status: string): Promise<Result> {
  await requireAdmin();
  if (!isId(id) || !Object.hasOwn(INQUIRY_STATUSES, status)) return { error: "Невалиден статус." };
  try { await must(adminDb().from("inquiries").update({ status }).eq("id", id)); return {}; }
  catch (e) { return { error: explain(e, "Статусът не беше сменен.") }; }
}

export async function saveSettings(_: FormState, data: FormData): Promise<FormState> {
  await requireAdmin();
  const form = settingsSchema.safeParse(Object.fromEntries(data));
  if (!form.success) return { error: "Провери отбелязаните полета.", fields: fieldErrors(form.error) };
  try { await must(adminDb().from("settings").update({ ...form.data, updated_at: new Date().toISOString() }).eq("id", 1)); updateTag("settings"); return { ok: true }; }
  catch (e) { return { error: explain(e, "Настройките не бяха записани.") }; }
}
export async function deleteDemo(): Promise<Result> {
  await requireAdmin();
  try { await must(adminDb().rpc("delete_demo_data")); updateTag("catalog"); return {}; }
  catch (e) { return { error: explain(e, "Примерните данни не бяха изтрити.") }; }
}
