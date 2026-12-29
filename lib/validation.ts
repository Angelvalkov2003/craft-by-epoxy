import { z } from "zod";

const text = (max: number) => z.string().trim().max(max, `Най-много ${max} знака.`);
const required = (msg: string, max = 200) => text(max).min(1, msg);
const phone = z.string().trim().regex(/^\+?[\d\s()/-]{8,20}$/, "Въведи валиден телефон.");
const email = z.email("Въведи валиден имейл.").max(200);

export const cartSchema = z.array(z.object({
  key: z.string().max(300), productId: z.uuid(), variantId: z.uuid().nullable(),
  personalization: z.string().trim().max(120), quantity: z.number().int().min(1).max(10),
})).max(30);

export const orderSchema = z.object({
  idempotency_key: z.uuid(),
  expected_total_cents: z.coerce.number().int().min(0),
  customer_name: required("Напиши името си.").min(3, "Напиши име и фамилия."),
  phone, email,
  courier: z.enum(["econt", "speedy"]),
  delivery_type: z.enum(["office", "address"]),
  city: required("Напиши населеното място."),
  address: required("Напиши офиса или адреса.", 300),
  note: text(1000),
  terms: z.literal("on", "Приеми общите условия, за да продължиш."),
});

export const inquirySchema = z.object({
  name: required("Напиши името си."), email, phone: z.union([z.literal(""), phone]),
  kind: required("Избери вид изделие."), colors: text(200), size: text(200), occasion: text(200), budget: text(100),
  message: required("Разкажи накратко какво искаш.", 3000).min(10, "Добави още малко подробности."),
});

export const cents = z.string().trim().regex(/^-?\d{1,6}([.,]\d{1,2})?$/, "Въведи цена, например 49,90.")
  .transform((s) => Math.round(parseFloat(s.replace(",", ".")) * 100));
const count = z.coerce.number({ error: "Въведи цяло число." }).int("Въведи цяло число.").min(0, "Не може да е под 0.").max(100000);

export const productSchema = z.object({
  id: z.union([z.literal(""), z.uuid()]),
  name: required("Въведи име."),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Само малки латински букви, цифри и тирета."),
  summary: text(200), description: text(5000),
  price_cents: cents.refine((n) => n >= 0, "Цената не може да е отрицателна."),
  category_id: z.union([z.literal(""), z.uuid()]),
  is_active: z.boolean(), is_featured: z.boolean(), made_to_order: z.boolean(),
  stock: count, stock_was: count,
  lead_time: text(100), dimensions: text(200), care: text(1000), personalization_label: text(100),
  variants: z.array(z.object({
    id: z.union([z.literal(""), z.uuid()]), name: required("Въведи име на варианта.", 80),
    color: z.union([z.literal(""), z.string().regex(/^#[0-9a-f]{6}$/i)]), price_delta_cents: cents, stock: count, stock_was: count,
  })).max(20),
  images: z.array(z.object({
    url: z.string().max(500), public_id: z.string().max(300).nullable(), alt: text(200),
    width: z.number().int().positive().max(20000), height: z.number().int().positive().max(20000),
  })).max(12),
});

export const categorySchema = z.object({ id: z.union([z.literal(""), z.uuid()]), name: required("Въведи име.", 80), slug: productSchema.shape.slug, description: text(300) });

export const settingsSchema = z.object({
  announcement: text(160), contact_email: z.union([z.literal(""), email]), contact_phone: z.union([z.literal(""), phone]),
  instagram_url: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Адресът трябва да започва с https://" })]),
  shipping_office_cents: cents.refine((n) => n >= 0, "Не може да е под 0."),
  shipping_address_cents: cents.refine((n) => n >= 0, "Не може да е под 0."),
  free_shipping_cents: z.union([z.literal("").transform(() => null), cents.refine((n) => n >= 0, "Не може да е под 0.")]),
});

export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) out[i.path.join(".")] ??= i.message;
  return out;
}
