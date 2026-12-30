"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import type { Category } from "@/lib/types";
import { SearchIcon } from "./icons";

export function ShopFilters({ categories, total }: { categories: Category[]; total: string }) {
  const params = useSearchParams();
  const path = usePathname();
  const router = useRouter();
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [more, setMore] = useState(false);
  const get = (k: string) => params.get(k) ?? "";

  const ref = useRef<HTMLFormElement>(null);
  // Адресът води: при „назад“, линк от менюто или изчистване полетата го следват.
  useEffect(() => {
    const form = ref.current!;
    for (const el of form.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[name]")) {
      const v = params.get(el.name) ?? "";
      if (el.type === "radio" || el.type === "checkbox") (el as HTMLInputElement).checked = el.value === v;
      else if (el !== document.activeElement) el.value = v;
    }
  }, [params]);

  const apply = (form: HTMLFormElement) => {
    clearTimeout(timer.current);
    const next = new URLSearchParams();
    for (const [k, v] of new FormData(form)) if (typeof v === "string" && v.trim()) next.set(k, v.trim());
    start(() => router.replace(next.size ? `${path}?${next}` : path, { scroll: false }));
  };
  const later = (form: HTMLFormElement) => { clearTimeout(timer.current); timer.current = setTimeout(() => apply(form), 350); };
  const pill = "flex min-h-11 items-center rounded-full border border-edge px-4 text-[0.95rem] transition-colors peer-checked:border-frost peer-checked:bg-frost peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-glow hover:border-glow";

  return (
    <form ref={ref} action={path} role="search" aria-label="Филтри" className="mt-8 space-y-5" onSubmit={(e) => { e.preventDefault(); apply(e.currentTarget); }}>
      <fieldset>
        <legend className="sr-only">Категория</legend>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          {[{ slug: "", name: "Всички" }, ...categories].map((c) => (
            <label key={c.slug} className="relative shrink-0"><input type="radio" name="category" value={c.slug} className="peer sr-only" defaultChecked={get("category") === c.slug} onChange={(e) => apply(e.currentTarget.form!)} /><span className={pill}>{c.name}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-3 md:flex md:items-end">
        <div className="col-span-2 flex gap-3 md:flex-1"><label className="relative flex-1"><span className="sr-only">Търсене</span><span className="absolute left-4 top-1/2 -translate-y-1/2 text-mist"><SearchIcon /></span>
          <input type="search" name="q" defaultValue={get("q")} placeholder="Търси изделие" className="field pl-12" onChange={(e) => later(e.currentTarget.form!)} /></label>
          <button type="button" className="btn btn-line px-5! md:hidden" aria-expanded={more} onClick={() => setMore(!more)}>Филтри</button></div>
        <label className={`md:block md:w-32 ${more ? "" : "hidden"}`}><span className="mb-1 block text-sm text-mist">Цена от, €</span><input type="number" name="min" min="0" inputMode="numeric" defaultValue={get("min")} className="field" onChange={(e) => later(e.currentTarget.form!)} /></label>
        <label className={`md:block md:w-32 ${more ? "" : "hidden"}`}><span className="mb-1 block text-sm text-mist">Цена до, €</span><input type="number" name="max" min="0" inputMode="numeric" defaultValue={get("max")} className="field" onChange={(e) => later(e.currentTarget.form!)} /></label>
        <label className={`col-span-2 md:block md:w-52 ${more ? "" : "hidden"}`}><span className="mb-1 block text-sm text-mist">Подреди по</span>
          <select name="sort" defaultValue={get("sort")} className="field" onChange={(e) => apply(e.currentTarget.form!)}><option value="">Най-нови</option><option value="price">Цена, възходящо</option><option value="price-desc">Цена, низходящо</option><option value="name">Име</option></select></label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="available" value="1" defaultChecked={get("available") === "1"} className="size-5 accent-resin" onChange={(e) => apply(e.currentTarget.form!)} />Само налични</label>
        <p role="status" className="text-mist">{pending ? "Търсим…" : total}</p>
      </div>
    </form>
  );
}
