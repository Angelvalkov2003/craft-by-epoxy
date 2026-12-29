import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getCatalog } from "@/lib/catalog";
import { siteUrl } from "@/lib/env";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { products, categories } = await getCatalog();
  return ["", "/shop", "/custom", "/about", "/contact", "/delivery", "/terms", "/privacy", ...categories.map((c) => `/shop?category=${c.slug}`), ...products.filter((p) => !p.is_demo).map((p) => `/shop/${p.slug}`)].map((p) => ({ url: siteUrl + p }));
}
