import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { availableOf } from "@/lib/catalog";
import { euro } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product: p, className = "", ratio = "aspect-[4/5]", sizes = "(min-width: 1024px) 30vw, 50vw", eager = false, heading: H = "h2" }: {
  product: Product; className?: string; ratio?: string; sizes?: string; eager?: boolean; heading?: "h2" | "h3";
}) {
  const image = p.images[0];
  const out = availableOf(p) === 0;
  const deltas = p.variants.map((v) => v.price_delta_cents);
  const from = Math.min(0, ...deltas) !== Math.max(0, ...deltas);
  return (
    <article className={`group relative ${className}`}>
      <ViewTransition name={`product-${p.slug}`} share="morph" default="none">
        <div className={`gloss relative ${ratio} rounded-[18px] bg-deep`}>
          {image && <Image src={image.url} alt={image.alt || p.name} fill sizes={sizes} quality={85} loading={eager ? "eager" : "lazy"} className={`object-cover ${out ? "opacity-55" : ""}`} />}
        </div>
      </ViewTransition>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <H className="font-sans! text-[1.05rem]! font-medium leading-snug tracking-normal!"><Link href={`/shop/${p.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-glow">{p.name}</Link></H>
        <p className="tabular-nums text-frost">{from && "от "}{euro(p.price_cents + Math.min(0, ...deltas))}</p>
      </div>
      <p className="mt-1 text-[0.95rem] text-mist">{out ? "Изчерпано" : p.made_to_order ? `По поръчка${p.lead_time ? `, ${p.lead_time}` : ""}` : p.summary}</p>
    </article>
  );
}
