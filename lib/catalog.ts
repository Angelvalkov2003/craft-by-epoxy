import "server-only";
import { unstable_cache } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { must, publicDb } from "./supabase";
import type { CartLine, Category, Product, ProductImage, ProductRow, Quote, Settings, Variant } from "./types";

export async function loadProducts(db: SupabaseClient) {
  const [categories, rows, images, variants] = await Promise.all([
    must<Category[]>(db.from("categories").select("*").order("position")),
    must<ProductRow[]>(db.from("products").select("*").order("created_at", { ascending: false })),
    must<ProductImage[]>(db.from("product_images").select("*").order("position")),
    must<Variant[]>(db.from("product_variants").select("*").order("position")),
  ]);
  const products: Product[] = rows.map((p) => ({
    ...p,
    images: images.filter((i) => i.product_id === p.id),
    variants: variants.filter((v) => v.product_id === p.id),
    category: categories.find((c) => c.id === p.category_id) ?? null,
  }));
  return { categories, products };
}

export const getCatalog = unstable_cache(() => loadProducts(publicDb()), ["catalog"], { tags: ["catalog"], revalidate: 300 });

export const getSettings = unstable_cache(
  async () => must<Settings>(publicDb().from("settings").select("*").eq("id", 1).single()),
  ["settings"],
  { tags: ["settings"], revalidate: 300 },
);

/** Колко броя може да се поръчат. Изделията по поръчка нямат наличност. */
export function availableOf(p: Product, v?: Variant | null) {
  if (p.made_to_order) return 10;
  if (p.variants.length) return v ? v.stock : Math.max(0, ...p.variants.map((x) => x.stock));
  return p.stock;
}

/** Цените за показване. Окончателните се смятат отново в create_order. */
export async function buildQuote(lines: CartLine[]): Promise<Quote> {
  const [{ products }, s] = await Promise.all([loadProducts(publicDb()), getSettings()]);
  const used = new Map<string, number>();
  const out = lines.map((l) => {
    const p = products.find((x) => x.id === l.productId);
    const v = p?.variants.find((x) => x.id === l.variantId);
    const valid = !!p && (p.variants.length === 0 || !!v);
    const stockKey = `${l.productId}:${l.variantId}`;
    const before = used.get(stockKey) ?? 0;
    used.set(stockKey, before + l.quantity);
    const available = valid ? Math.max(0, availableOf(p, v) - (p.made_to_order ? 0 : before)) : 0;
    return {
      ...l, slug: p?.slug ?? "", name: p?.name ?? "Изделието вече не се предлага", variantName: v?.name ?? "", image: p?.images[0]?.url ?? "",
      unitCents: valid ? Math.max(0, p.price_cents + (v?.price_delta_cents ?? 0)) : 0, available, ok: valid && l.quantity <= available,
    };
  });
  const subtotal = out.reduce((n, l) => n + l.unitCents * l.quantity, 0);
  const free = s.free_shipping_cents !== null && subtotal >= s.free_shipping_cents;
  return {
    lines: out, subtotal, freeFrom: s.free_shipping_cents,
    shippingOffice: free ? 0 : s.shipping_office_cents, shippingAddress: free ? 0 : s.shipping_address_cents,
  };
}
