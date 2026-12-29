import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBox } from "@/components/buy-box";
import { Gallery } from "@/components/gallery";
import { ProductCard } from "@/components/product-card";
import { availableOf, getCatalog } from "@/lib/catalog";
import { siteUrl } from "@/lib/env";

const abs = (u: string) => new URL(u, siteUrl).href;

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getCatalog()).products.find((x) => x.slug === slug);
  if (!p) return { title: "Няма такова изделие" };
  const description = p.summary || p.description.slice(0, 155);
  return { title: p.name, description, alternates: { canonical: `/shop/${p.slug}` }, openGraph: { title: p.name, description, images: p.images.slice(0, 1).map((i) => ({ url: abs(i.url), width: i.width, height: i.height, alt: i.alt })) } };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();
  const similar = [...products.filter((x) => x.id !== p.id && x.category_id === p.category_id), ...products.filter((x) => x.id !== p.id && x.category_id !== p.category_id)].slice(0, 4);
  const facts = [["Размери", p.dimensions], ["Изработка", p.lead_time], ["Грижа", p.care]].filter(([, v]) => v);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description || p.summary, image: p.images.map((i) => abs(i.url)), sku: p.id, brand: { "@type": "Brand", name: "craft.by.epoxy" },
    offers: { "@type": "Offer", url: abs(`/shop/${p.slug}`), priceCurrency: "EUR", price: (p.price_cents / 100).toFixed(2), availability: `https://schema.org/${p.made_to_order ? "MadeToOrder" : availableOf(p) ? "InStock" : "OutOfStock"}` },
  };
  return (
    <div className="wrap pb-10 pt-6 md:pt-10">
      {!p.is_demo && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />}
      <nav aria-label="Път" className="mb-6 text-sm text-mist"><Link href="/shop" className="inline-block py-2 hover:text-frost">Магазин</Link>{p.category && <> / <Link href={`/shop?category=${p.category.slug}`} className="inline-block py-2 hover:text-frost">{p.category.name}</Link></>}</nav>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:gap-20">
        <Gallery images={p.images} name={p.name} slug={p.slug} />
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="text-3xl md:text-[2.75rem]">{p.name}</h1>
          {p.is_demo && <p className="mt-4 rounded-xl bg-deep px-4 py-3 text-sm text-mist">Това е примерен продукт. Данните и цената са за проба.</p>}
          <BuyBox key={p.id} product={p} />
          {p.description && <p className="mt-9 whitespace-pre-line text-lg leading-relaxed">{p.description}</p>}
          <dl className="mt-8 border-t border-line">{facts.map(([k, v]) => <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-4"><dt className="text-mist">{k}</dt><dd className="whitespace-pre-line">{v}</dd></div>)}</dl>
          <p className="mt-6 text-mist">Плащаш при получаване. <Link href="/delivery" className="link underline">Доставка и връщане</Link></p>
        </div>
      </div>
      {similar.length > 0 && <section aria-labelledby="sim" className="pt-24"><h2 id="sim" className="text-2xl md:text-4xl">Виж още</h2><div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">{similar.map((x) => <ProductCard key={x.id} product={x} heading="h3" sizes="(min-width: 1024px) 24vw, 50vw" />)}</div></section>}
    </div>
  );
}
