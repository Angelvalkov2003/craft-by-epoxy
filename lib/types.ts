export type Settings = {
  announcement: string;
  contact_email: string;
  contact_phone: string;
  instagram_url: string;
  shipping_office_cents: number;
  shipping_address_cents: number;
  free_shipping_cents: number | null;
};
export type Category = { id: string; slug: string; name: string; description: string; position: number; is_demo: boolean };
export type ProductImage = { id: string; product_id: string; url: string; public_id: string | null; alt: string; width: number; height: number; position: number };
export type Variant = { id: string; product_id: string; name: string; color: string | null; price_delta_cents: number; stock: number; position: number };
export type ProductRow = {
  id: string; slug: string; name: string; summary: string; description: string; price_cents: number;
  category_id: string | null; is_active: boolean; is_featured: boolean; made_to_order: boolean; stock: number;
  lead_time: string; dimensions: string; care: string; personalization_label: string; is_demo: boolean; created_at: string;
};
export type Product = ProductRow & { images: ProductImage[]; variants: Variant[]; category: Category | null };

export const ORDER_STATUSES = {
  new: "Нова",
  confirmed: "Потвърдена",
  in_production: "В изработка",
  shipped: "Изпратена",
  delivered: "Доставена",
  cancelled: "Отказана",
} as const;
export type OrderStatus = keyof typeof ORDER_STATUSES;
export const INQUIRY_STATUSES = { new: "Ново", in_progress: "В разговор", done: "Приключено" } as const;
export type InquiryStatus = keyof typeof INQUIRY_STATUSES;

export type Order = {
  id: string; number: number; access_token: string; status: OrderStatus; customer_name: string; phone: string; email: string;
  courier: "econt" | "speedy"; delivery_type: "office" | "address"; city: string; address: string; note: string; admin_note: string;
  subtotal_cents: number; shipping_cents: number; total_cents: number; email_error: string | null; is_demo: boolean; created_at: string;
};
export type OrderItem = {
  id: string; order_id: string; name: string; variant_name: string; personalization: string; image_url: string;
  unit_price_cents: number; quantity: number;
};
export type Inquiry = {
  id: string; status: InquiryStatus; name: string; email: string; phone: string; kind: string; colors: string; size: string;
  occasion: string; budget: string; message: string; images: { url: string }[]; email_error: string | null; is_demo: boolean; created_at: string;
};

export type CartLine = { key: string; productId: string; variantId: string | null; personalization: string; quantity: number };
export type QuoteLine = CartLine & {
  slug: string; name: string; variantName: string; image: string; unitCents: number; available: number; ok: boolean;
};
export type Quote = {
  lines: QuoteLine[]; subtotal: number; shippingOffice: number; shippingAddress: number; freeFrom: number | null;
};
export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string> } | null;
