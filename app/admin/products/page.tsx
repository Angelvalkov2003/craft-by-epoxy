import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { toggleProduct } from "@/app/actions/admin";
import { Toggle } from "@/components/admin/ui";
import { loadProducts } from "@/lib/catalog";
import { euro } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { adminDb } from "@/lib/supabase";
export const metadata: Metadata = { title: "Продукти" };
export default async function Products() {
  await requireAdmin();
  const { products } = await loadProducts(adminDb());
  return (
    <><div className="flex flex-wrap items-center justify-between gap-4"><h1 className="text-3xl">Продукти</h1><Link href="/admin/products/new" className="btn btn-main btn-sm">Нов продукт</Link></div>
      {!products.length && <p className="mt-6 text-mist">Още няма продукти. Добави първия.</p>}
      <ul className="mt-6 divide-y divide-line border-y border-line">{products.map((p) => (
        <li key={p.id} className="flex items-center gap-4 py-3"><Link href={`/admin/products/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4 hover:text-glow"><span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-deep">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="64px" className="object-cover" />}</span>
          <span className="min-w-0"><span className="block font-medium">{p.name}</span><span className="block text-sm text-mist">{[euro(p.price_cents), p.made_to_order ? "по поръчка" : `${p.variants.length ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock} бр.`, p.category?.name, p.is_featured && "избран", p.is_demo && "примерен"].filter(Boolean).join(", ")}</span></span></Link>
          <Toggle on={p.is_active} action={toggleProduct.bind(null, p.id)} label={`${p.name} се вижда в магазина`} /></li>
      ))}</ul></>
  );
}
