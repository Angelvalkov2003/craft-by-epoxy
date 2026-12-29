import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { loadProducts } from "@/lib/catalog";
import { requireAdmin } from "@/lib/session";
import { adminDb } from "@/lib/supabase";
export const metadata: Metadata = { title: "Продукт" };
export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { products, categories } = await loadProducts(adminDb());
  const product = id === "new" ? null : products.find((p) => p.id === id);
  if (product === undefined) notFound();
  return <><Link href="/admin/products" className="link">Всички продукти</Link><h1 className="mb-8 mt-3 text-3xl">{product?.name ?? "Нов продукт"}</h1><ProductForm key={product ? `${product.id}` : "new"} product={product} categories={categories} /></>;
}
