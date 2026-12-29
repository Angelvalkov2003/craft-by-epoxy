"use client";
import { deleteCategory, orderCategories, saveCategory } from "@/app/actions/admin";
import { plural, slugify } from "@/lib/format";
import type { Category } from "@/lib/types";
import { Field } from "../field";
import { Confirm, Message, useAction } from "./ui";
type Row = Category & { count: number };
function Form({ c, done }: { c?: Row; done: string }) {
  const { pending, message, run } = useAction();
  const k = c?.id ?? "new";
  return <form className="mt-4 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget, f = new FormData(form); const name = String(f.get("name")); run(async () => { const r = await saveCategory({ id: c?.id ?? "", name, slug: String(f.get("slug")) || slugify(name), description: f.get("description") }); if (!r.error && !c) form.reset(); return r; }, done); }}>
    <Field label="Име" id={`n${k}`} name="name" defaultValue={c?.name} /><Field label="Адрес в сайта" id={`s${k}`} name="slug" defaultValue={c?.slug} hint={c ? undefined : "Празно: прави се от името."} /><Field label="Описание" id={`d${k}`} name="description" defaultValue={c?.description} className="sm:col-span-2" />
    <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><button className={`btn btn-sm ${c ? "btn-line" : "btn-main"}`} disabled={pending}>{c ? "Запази" : "Добави категория"}</button>{c && <Confirm label="Изтрий" title="Да изтрием ли категорията?" text={`Изделията в „${c.name}“ остават, но без категория.`} action={deleteCategory.bind(null, c.id)} />}<Message value={message} /></div></form>;
}
export function CategoryEditor({ categories }: { categories: Row[] }) {
  const { pending, message, run } = useAction();
  const move = (i: number, d: number) => { const ids = categories.map((c) => c.id); ids.splice(i + d, 0, ...ids.splice(i, 1)); run(() => orderCategories(ids)); };
  return <><Message value={message} /><ul className="space-y-3">{categories.map((c, i) => <li key={c.id} className="panel flex items-start gap-2 p-4"><div className="flex"><button type="button" className="size-11 disabled:opacity-30" disabled={!i || pending} onClick={() => move(i, -1)} aria-label={`Премести ${c.name} нагоре`}>↑</button><button type="button" className="size-11 disabled:opacity-30" disabled={i === categories.length - 1 || pending} onClick={() => move(i, 1)} aria-label={`Премести ${c.name} надолу`}>↓</button></div><details className="flex-1"><summary className="min-h-11 py-2.5"><strong>{c.name}</strong> <span className="text-mist">{plural(c.count, "изделие", "изделия")}</span></summary><Form c={c} done="Категорията е записана." /></details></li>)}</ul><section className="panel mt-8 p-6"><h2 className="text-lg">Нова категория</h2><Form done="Категорията е добавена." /></section></>;
}
