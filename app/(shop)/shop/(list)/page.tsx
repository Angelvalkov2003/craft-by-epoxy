import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { Split } from "@/components/split";
import { ShopFilters } from "@/components/shop-filters";
import { availableOf, getCatalog } from "@/lib/catalog";
import { plural } from "@/lib/format";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const slug = one((await searchParams).category);
  const c = (await getCatalog()).categories.find((x) => x.slug === slug);
  return { title: c?.name ?? "Магазин", description: c?.description || "Всички изделия от епоксидна смола: шахове, надписи, комплекти за баня, маси и още.", alternates: { canonical: c ? `/shop?category=${c.slug}` : "/shop" } };
}

export default async function Shop({ searchParams }: PageProps<"/shop">) {
  const sp = await searchParams;
  const { products, categories } = await getCatalog();
  const category = categories.find((c) => c.slug === one(sp.category));
  const words = one(sp.q).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  const min = Number(one(sp.min)) * 100 || 0;
  const max = Number(one(sp.max)) * 100 || Infinity;
  const list = products.filter((p) => {
    const hay = `${p.name} ${p.summary} ${p.description} ${p.category?.name ?? ""} ${p.variants.map((v) => v.name).join(" ")}`.toLowerCase();
    return (!category || p.category_id === category.id) && words.every((w) => hay.includes(w)) && p.price_cents >= min && p.price_cents <= max && (one(sp.available) !== "1" || availableOf(p) > 0);
  });
  const sort = one(sp.sort);
  if (sort === "price") list.sort((a, b) => a.price_cents - b.price_cents);
  if (sort === "price-desc") list.sort((a, b) => b.price_cents - a.price_cents);
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "bg"));

  return (
    <div className="wrap pt-10 md:pt-16">
      <h1 className="text-4xl font-light! md:text-6xl"><Split key={category?.id}>{category?.name ?? "Магазин"}</Split></h1>
      {category?.description && <p className="mt-3 text-mist">{category.description}</p>}
      <ShopFilters categories={categories} total={plural(list.length, "изделие", "изделия")} />
      {list.length ? (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-14">{list.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 2} className={i < 6 ? "card-in" : "rise"} style={{ "--i": i } as React.CSSProperties} />)}</div>
      ) : (
        <div className="panel mt-10 px-6 py-16 text-center">
          <h2 className="text-2xl">Няма такова изделие</h2>
          <p className="mx-auto mt-3 max-w-md text-mist">Изчисти филтрите или ни разкажи какво търсиш, за да го направим за теб.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/shop" className="btn btn-main">Изчисти филтрите</Link><Link href="/custom" className="btn btn-line">Поръчай по твоя идея</Link></div>
        </div>
      )}
    </div>
  );
}
