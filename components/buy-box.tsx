"use client";
import { useState } from "react";
import { euro } from "@/lib/format";
import { tint } from "@/lib/resins";
import type { Product } from "@/lib/types";
import { Stepper, useCart } from "./cart";

export function BuyBox({ product: p }: { product: Product }) {
  const { add } = useCart();
  const stockOf = (id: string | null) => (p.made_to_order ? 10 : p.variants.length ? (p.variants.find((v) => v.id === id)?.stock ?? 0) : p.stock);
  const [variant, setVariant] = useState(() => (p.variants.find((v) => stockOf(v.id) > 0) ?? p.variants[0])?.id ?? null);
  const [text, setText] = useState("");
  const [n, setN] = useState(1);
  const v = p.variants.find((x) => x.id === variant);
  const left = Math.min(10, stockOf(variant));
  const price = p.price_cents + (v?.price_delta_cents ?? 0);
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (left) add({ productId: p.id, variantId: variant, personalization: text.trim(), quantity: Math.min(n, left) }); };
  const label = left ? "Добави в количката" : "Изчерпано";

  return (
    <form onSubmit={submit}>
      <p className="mt-4 font-display text-2xl tabular-nums" aria-live="polite">{euro(price)}</p>
      <p className={`mt-3 ${left ? "text-mist" : "text-alarm"}`}>
        {p.made_to_order ? `Изработваме го след поръчка${p.lead_time ? `, срок ${p.lead_time}` : ""}.` : left === 0 ? "Изчерпано в момента." : left <= 3 ? (left === 1 ? "Остана само 1 брой." : `Останаха само ${left} броя.`) : `В наличност${p.lead_time ? `, изпращаме до ${p.lead_time}` : ""}.`}
      </p>
      {p.variants.length > 0 && (
        <fieldset className="mt-7">
          <legend className="font-medium">Вариант: <span className="text-mist">{v?.name}</span></legend>
          <div className="mt-3 flex flex-wrap gap-2.5">{p.variants.map((x) => {
            const gone = stockOf(x.id) === 0;
            return (
              <label key={x.id} className="relative"><input type="radio" name="variant" className="peer sr-only" checked={x.id === variant} onChange={() => { setVariant(x.id); setN(1); }} />
                <span className="flex min-h-12 items-center gap-2.5 rounded-full border border-edge py-1 pl-2.5 pr-4 transition-colors hover:border-glow peer-checked:border-frost peer-checked:bg-deep peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-glow">
                  {x.color && <span className="size-7 rounded-full ring-1 ring-white/25" style={{ background: `radial-gradient(circle at 32% 28%, #fff9, transparent 30%), ${x.color}` }} />}
                  <span className={gone ? "text-mist line-through" : x.color ? "" : "pl-1.5"}>{x.name}</span>{gone && <span className="sr-only">, изчерпан</span>}
                </span></label>
            );
          })}</div>
        </fieldset>
      )}
      {p.personalization_label && (
        <div className="mt-7"><label htmlFor="pers" className="mb-2 block font-medium">{p.personalization_label} <span className="font-normal text-mist">(по желание)</span></label>
          <input id="pers" className="field" maxLength={120} value={text} onChange={(e) => setText(e.target.value)} aria-describedby="pers-h" />
          <p id="pers-h" className="mt-2 text-sm text-mist">Изписваме текста точно както е тук. Персонализирано изделие не подлежи на връщане, освен при дефект.</p></div>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        {left > 1 && <Stepper value={Math.min(n, left)} max={left} label={p.name} onChange={setN} />}
        <button className="btn btn-main hidden flex-1 md:inline-flex" style={tint(v?.color)} disabled={!left}>{label}</button>
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-line bg-pit px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:hidden">
        <span className="shrink-0 font-semibold tabular-nums">{euro(price * Math.min(n, left || 1))}</span>
        <button className="btn btn-main flex-1 px-4!" style={tint(v?.color)} disabled={!left}>{label}</button>
      </div>
    </form>
  );
}
