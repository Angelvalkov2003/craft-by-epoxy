"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteProduct, getUploadSignature, saveProduct } from "@/app/actions/admin";
import { slugify } from "@/lib/format";
import { shrinkImage } from "@/lib/shrink-image";
import type { Category, Product } from "@/lib/types";
import { Field } from "../field";
import { Confirm, Message, useAction } from "./ui";

type Img = { url: string; public_id: string | null; alt: string; width: number; height: number };
type Var = { key: string; id: string; name: string; color: string; price: string; stock: string; was: number };
const money = (c: number) => (c / 100).toFixed(2).replace(".", ",");
const varsOf = (p: Product | null): Var[] => p?.variants.map((v) => ({ key: v.id, id: v.id, name: v.name, color: v.color ?? "", price: money(v.price_delta_cents), stock: String(v.stock), was: v.stock })) ?? [];

export function ProductForm({ product: p, categories }: { product: Product | null; categories: Category[] }) {
  const router = useRouter();
  const { pending, message, run } = useAction();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState(p?.name ?? "");
  const [slug, setSlug] = useState(p?.slug ?? "");
  const [made, setMade] = useState(p?.made_to_order ?? false);
  const [images, setImages] = useState<Img[]>(p?.images.map(({ url, public_id, alt, width, height }) => ({ url, public_id, alt, width, height })) ?? []);
  const [vars, setVars] = useState<Var[]>(() => varsOf(p));
  const [stock, setStock] = useState({ value: String(p?.stock ?? 0), was: p?.stock ?? 0 });
  const [busy, setBusy] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [over, setOver] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  // След запис страницата носи новата наличност от базата; формата трябва да смята разликата от нея.
  const [seen, setSeen] = useState(p);
  if (seen !== p) { setSeen(p); setVars(varsOf(p)); setStock({ value: String(p?.stock ?? 0), was: p?.stock ?? 0 }); }

  async function upload(files: File[]) {
    setUploadError("");
    const list = files.slice(0, 12 - images.length);
    setBusy((n) => n + list.length);
    const done = await Promise.all(list.map(async (file): Promise<Img | null> => {
      try {
        const { blob, width, height } = await shrinkImage(file, 2000, 6e6);
        const { url, fields } = await getUploadSignature();
        const form = new FormData();
        Object.entries(fields).forEach(([k, v]) => form.set(k, v));
        form.set("file", blob, "image.jpg");
        const res = await fetch(url, { method: "POST", body: form });
        const json = await res.json();
        if (!res.ok) throw new Error(`„${file.name}“ не се качи: ${json.error?.message ?? res.status}`);
        return { url: json.secure_url, public_id: json.public_id, alt: "", width, height };
      } catch (e) { setUploadError((e as Error).message); return null; } finally { setBusy((n) => n - 1); }
    }));
    setImages((x) => [...x, ...done.filter((i) => i !== null)]);
  }
  const move = (from: number, to: number) => setImages((x) => { if (to < 0 || to >= x.length) return x; const y = [...x]; y.splice(to, 0, ...y.splice(from, 1)); return y; });
  const setVar = (key: string, patch: Partial<Var>) => setVars((x) => x.map((v) => (v.key === key ? { ...v, ...patch } : v)));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "");
    let id = "";
    run(async () => {
      const r = await saveProduct({
        id: p?.id ?? "", name, slug: slug || slugify(name), summary: s("summary"), description: s("description"), price_cents: s("price"), category_id: s("category_id"),
        is_active: f.has("is_active"), is_featured: f.has("is_featured"), made_to_order: made, stock: stock.value, stock_was: stock.was,
        lead_time: s("lead_time"), dimensions: s("dimensions"), care: s("care"), personalization_label: s("personalization_label"), images,
        variants: vars.map((v) => ({ id: v.id, name: v.name, color: v.color, price_delta_cents: v.price || "0", stock: v.stock, stock_was: v.was })),
      });
      setErrors(r.fields ?? {});
      id = r.id ?? "";
      return r;
    }, "Продуктът е записан.", () => (p ? router.refresh() : router.replace(`/admin/products/${id}`)));
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <section className="panel p-6"><h2 className="text-lg">Снимки</h2><p className="mt-1 text-sm text-mist">Първата е главна. Влачи, за да ги подредиш. Данните за местоположение се премахват.</p>
        <ul className="mt-4 flex flex-wrap gap-4">{images.map((im, i) => (
          <li key={im.url} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => { if (drag !== null) e.preventDefault(); }} onDrop={(e) => { if (drag !== null) { e.preventDefault(); e.stopPropagation(); move(drag, i); setDrag(null); } }} onDragEnd={() => setDrag(null)} className="w-36">
            <div className={`relative h-44 cursor-grab overflow-hidden rounded-xl bg-deep ${i === 0 ? "ring-2 ring-glow" : ""}`}><Image src={im.url} alt={im.alt || `Снимка ${i + 1}`} fill sizes="144px" className="object-cover" draggable={false} />{i === 0 && <span className="absolute left-2 top-2 rounded-full bg-ink px-2 py-0.5 text-xs">Главна</span>}</div>
            <input aria-label={`Описание на снимка ${i + 1}`} placeholder="Какво се вижда" value={im.alt} maxLength={200} onChange={(e) => setImages((x) => x.map((y, n) => (n === i ? { ...y, alt: e.target.value } : y)))} className="mt-2 w-full rounded-lg border border-edge bg-ink px-2 py-2 text-sm" />
            <div className="flex justify-between text-sm"><button type="button" className="size-10 disabled:opacity-30" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Премести наляво">←</button><button type="button" className="text-alarm" onClick={() => setImages((x) => x.filter((_, n) => n !== i))} aria-label={`Махни снимка ${i + 1}`}>Махни</button><button type="button" className="size-10 disabled:opacity-30" disabled={i === images.length - 1} onClick={() => move(i, i + 1)} aria-label="Премести надясно">→</button></div></li>
        ))}</ul>
        <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); upload([...e.dataTransfer.files]); }} className={`mt-4 block rounded-xl border border-dashed px-5 py-8 text-center focus-within:border-glow ${over ? "border-glow bg-deep" : "border-edge"}`}>{busy ? `Качваме ${busy}…` : "Пусни снимки тук или натисни, за да избереш"}<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { upload([...(e.target.files ?? [])]); e.target.value = ""; }} /></label>
        {uploadError && <p role="alert" className="mt-3 text-alarm">{uploadError}</p>}</section>

      <section className="panel grid gap-5 p-6 sm:grid-cols-2">
        <Field label="Име" name="name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />
        <Field label="Адрес в сайта" name="slug" value={slug} placeholder={slugify(name)} onChange={(e) => setSlug(e.target.value)} error={errors.slug} hint="Празно: прави се от името." />
        <Field label="Цена, €" name="price" inputMode="decimal" defaultValue={p ? money(p.price_cents) : ""} error={errors.price_cents} />
        <div><label htmlFor="category_id" className="mb-1.5 block text-[0.95rem] font-medium">Категория</label><select id="category_id" name="category_id" className="field" defaultValue={p?.category_id ?? ""}><option value="">Без категория</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <Field label="Кратко описание" name="summary" maxLength={200} defaultValue={p?.summary} error={errors.summary} className="sm:col-span-2" />
        <Field label="Пълно описание" name="description" as="textarea" rows={5} defaultValue={p?.description} error={errors.description} className="sm:col-span-2" />
        <Field label="Размери" name="dimensions" defaultValue={p?.dimensions} error={errors.dimensions} />
        <Field label="Срок" name="lead_time" placeholder="1–3 дни" defaultValue={p?.lead_time} error={errors.lead_time} />
        <Field label="Поле за персонализация" name="personalization_label" defaultValue={p?.personalization_label} error={errors.personalization_label} hint="Например „Име или дата“. Празно: без персонализация." />
        <Field label="Грижа" name="care" as="textarea" rows={3} defaultValue={p?.care} error={errors.care} />
      </section>

      <section className="panel p-6"><h2 className="text-lg">Наличност и варианти</h2>
        <label className="mt-4 flex min-h-11 items-center gap-3"><input type="checkbox" checked={made} onChange={(e) => setMade(e.target.checked)} className="size-5 accent-resin" />Изработва се след поръчка, без ограничена наличност</label>
        {!made && !vars.length && <Field label="Брой" name="stock" type="number" min={0} value={stock.value} onChange={(e) => setStock((x) => ({ ...x, value: e.target.value }))} error={errors.stock} className="mt-3 max-w-40" />}
        <ul className="mt-4 space-y-4">{vars.map((v, i) => (
          <li key={v.key} className="grid grid-cols-[3.25rem_1fr] gap-3 rounded-xl bg-deep p-4 sm:grid-cols-[3.25rem_1fr_8rem_6rem_auto] sm:items-end">
            <label><span className="mb-1 block text-sm text-mist">Цвят</span><input type="color" value={v.color || "#0873db"} onChange={(e) => setVar(v.key, { color: e.target.value })} className="h-13 w-13 rounded-xl bg-transparent" /></label>
            <Field label="Име" id={`vn${v.key}`} name={`vn${i}`} value={v.name} onChange={(e) => setVar(v.key, { name: e.target.value })} error={errors[`variants.${i}.name`]} />
            <Field label="Разлика, €" id={`vp${v.key}`} name={`vp${i}`} inputMode="decimal" value={v.price} onChange={(e) => setVar(v.key, { price: e.target.value })} error={errors[`variants.${i}.price_delta_cents`]} className="col-span-2 sm:col-span-1" />
            {!made && <Field label="Брой" id={`vs${v.key}`} name={`vs${i}`} type="number" min={0} value={v.stock} onChange={(e) => setVar(v.key, { stock: e.target.value })} error={errors[`variants.${i}.stock`]} className="col-span-2 sm:col-span-1" />}
            <button type="button" className="col-span-2 min-h-11 text-alarm sm:col-span-1" onClick={() => setVars((x) => x.filter((y) => y.key !== v.key))} aria-label={`Махни вариант ${v.name}`}>Махни</button></li>
        ))}</ul>
        <button type="button" className="btn btn-line btn-sm mt-4" onClick={() => setVars((x) => [...x, { key: crypto.randomUUID(), id: "", name: "", color: "#0873db", price: "0,00", stock: "0", was: 0 }])}>Добави вариант</button></section>

      <section className="panel flex flex-wrap gap-x-10 p-6"><label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="is_active" defaultChecked={p?.is_active ?? true} className="size-5 accent-resin" />Вижда се в магазина</label><label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="is_featured" defaultChecked={p?.is_featured} className="size-5 accent-resin" />На началната страница</label></section>
      <Message value={message} />
      <div className="flex flex-wrap items-center gap-3"><button className="btn btn-main" disabled={pending || busy > 0}>{pending ? "Записваме…" : "Запази"}</button>{p?.is_active && <Link href={`/shop/${p.slug}`} target="_blank" className="btn btn-line">Виж в магазина</Link>}{p && <span className="ml-auto"><Confirm label="Изтрий" title="Да изтрием ли продукта?" text={`„${p.name}“ и снимките му ще изчезнат от магазина. Старите поръчки остават.`} action={deleteProduct.bind(null, p.id)} then="/admin/products" /></span>}</div>
    </form>
  );
}
