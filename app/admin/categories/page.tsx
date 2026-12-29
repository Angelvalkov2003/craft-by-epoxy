import type { Metadata } from "next";
import { CategoryEditor } from "@/components/admin/category-editor";
import { loadProducts } from "@/lib/catalog";
import { requireAdmin } from "@/lib/session";
import { adminDb } from "@/lib/supabase";
export const metadata: Metadata = { title: "Категории" };
export default async function Categories() {
  await requireAdmin();
  const { categories, products } = await loadProducts(adminDb());
  return <><h1 className="mb-6 text-3xl">Категории</h1><CategoryEditor categories={categories.map((c) => ({ ...c, count: products.filter((p) => p.category_id === c.id).length }))} /></>;
}
