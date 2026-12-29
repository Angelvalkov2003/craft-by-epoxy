"use server";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { buildQuote } from "@/lib/catalog";
import { uploadImage } from "@/lib/cloudinary";
import { emailInquiry, emailNewOrder } from "@/lib/email";
import { clientKey } from "@/lib/session";
import { adminDb, must } from "@/lib/supabase";
import type { FormState, Inquiry, Quote } from "@/lib/types";
import { cartSchema, fieldErrors, inquirySchema, orderSchema } from "@/lib/validation";

const allow = async (scope: string, limit: number, seconds: number) =>
  must<boolean>(adminDb().rpc("hit_rate_limit", { p_key: await clientKey(scope), p_limit: limit, p_seconds: seconds }));

export async function quoteCart(input: unknown): Promise<Quote> {
  return buildQuote(cartSchema.parse(input));
}

export async function placeOrder(_: FormState, data: FormData): Promise<FormState & { token?: string; refresh?: boolean } | null> {
  if (data.get("website")) return { error: "Поръчката не беше приета." };
  const form = orderSchema.safeParse(Object.fromEntries(data));
  let items;
  try { items = cartSchema.safeParse(JSON.parse(String(data.get("items")))); } catch { return { error: "Количката не се разчете. Презареди страницата." }; }
  if (!form.success) return { error: "Провери отбелязаните полета.", fields: fieldErrors(form.error) };
  if (!items.success || !items.data.length) return { error: "Количката е празна." };

  try {
    if (!(await allow("order", 10, 3600))) return { error: "Твърде много опити. Опитай отново след час или ни пиши в Instagram." };
    const customer = { ...form.data, terms: undefined };
    const { data: order, error } = await adminDb().rpc("create_order", {
      p: { ...customer, items: items.data.map((l) => ({ product_id: l.productId, variant_id: l.variantId, quantity: l.quantity, personalization: l.personalization })) },
    });
    if (error) {
      if (error.message.startsWith("OUT_OF_STOCK:")) return { error: `„${error.message.slice(13)}“ вече няма в това количество. Обнови количката.`, refresh: true };
      if (error.message === "PRICE_CHANGED") return { error: "Цената се промени, докато поръчваше. Прегледай новата сума и потвърди пак.", refresh: true };
      if (error.message === "UNAVAILABLE") return { error: "Изделие от количката вече не се предлага. Премахни го, за да продължиш.", refresh: true };
      throw new Error(error.message);
    }
    if (order.created) {
      updateTag("catalog");
      after(() => emailNewOrder(order.id).catch((e) => console.error("Имейл за поръчка:", e)));
    }
    return { ok: true, token: order.access_token };
  } catch (e) {
    console.error("placeOrder:", e);
    return { error: "Поръчката не беше записана заради проблем при нас. Опитай пак след малко." };
  }
}

const isImage = (b: Uint8Array) =>
  (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) ||
  (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) ||
  (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP");

export async function sendInquiry(_: FormState, data: FormData): Promise<FormState> {
  if (data.get("website")) return { error: "Запитването не беше прието." };
  const form = inquirySchema.safeParse(Object.fromEntries([...data].filter(([, v]) => typeof v === "string")));
  if (!form.success) return { error: "Провери отбелязаните полета.", fields: fieldErrors(form.error) };
  const files = data.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > 3) return { error: "Можеш да добавиш до 3 снимки." };
  for (const f of files) {
    if (f.size > 1.3e6 || !isImage(new Uint8Array(await f.slice(0, 12).arrayBuffer()))) return { error: "Снимките трябва да са JPG, PNG или WebP." };
  }
  try {
    if (!(await allow("inquiry", 5, 3600))) return { error: "Получихме няколко запитвания от теб. Опитай отново след час или ни пиши в Instagram." };
    const images = await Promise.all(files.map((f) => uploadImage(f, "inquiries")));
    const row = await must<Inquiry>(adminDb().from("inquiries").insert({ ...form.data, images }).select("*").single());
    after(() => emailInquiry(row).catch((e) => console.error("Имейл за запитване:", e)));
    return { ok: true };
  } catch (e) {
    console.error("sendInquiry:", e);
    return { error: "Запитването не беше изпратено заради проблем при нас. Опитай пак след малко." };
  }
}
