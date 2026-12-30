"use client";
import { startTransition, useEffect, useRef, useState } from "react";
import { sendInquiry } from "@/app/actions/shop";
import { RESINS, tint } from "@/lib/resins";
import { shrinkImage } from "@/lib/shrink-image";
import { Field } from "./field";
import { useForm } from "./use-form";

const KINDS = ["Шах или дъска", "Надпис или име", "За банята", "За масата", "Маса или плот", "Друго"];

export function InquiryForm({ color, occasion }: { color: string; occasion: string }) {
  const { state, pending, run } = useForm(sendInquiry);
  const [files, setFiles] = useState<{ blob: Blob; url: string }[]>([]);
  const [wish, setWish] = useState(color);
  const resin = RESINS.find((r) => wish.toLowerCase().includes(r.name.toLowerCase()));
  const [note, setNote] = useState("");
  const done = useRef<HTMLDivElement>(null);
  const err = state?.fields ?? {};
  useEffect(() => { if (state?.ok) done.current?.focus(); }, [state]);

  async function pick(list: FileList | null) {
    setNote("");
    try {
      const chosen = [...(list ?? [])].slice(0, 3 - files.length);
      if ((list?.length ?? 0) > chosen.length) setNote("Можеш да добавиш до 3 снимки.");
      const ready = await Promise.all(chosen.map(async (f) => { const { blob } = await shrinkImage(f, 1600, 1.2e6); return { blob, url: URL.createObjectURL(blob) }; }));
      setFiles((x) => [...x, ...ready].slice(0, 3));
    } catch (e) { setNote((e as Error).message); }
  }
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pending) return;
    const data = new FormData(e.currentTarget);
    data.delete("picker");
    files.forEach((f) => data.append("images", f.blob, "image.jpg"));
    startTransition(() => run(data));
  };

  if (state?.ok) return <div ref={done} tabIndex={-1} className="panel p-8 sm:p-12" role="status"><h2 className="text-3xl">Получихме идеята ти</h2><p className="mt-4 text-lg text-mist">Ще ти пишем на имейла с предложение за цена и срок.</p></div>;
  return (
    <form onSubmit={submit} onInput={(e) => { const t = e.target as HTMLInputElement; if (t.name === "colors") setWish(t.value); }} noValidate className="panel p-6 sm:p-10">
      <div className="absolute -left-[9999px]" aria-hidden="true"><label>Не попълвай<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <fieldset><legend className="font-medium">Какво да направим?</legend>
        <div className="mt-3 flex flex-wrap gap-2.5">{KINDS.map((k) => <label key={k} className="relative"><input type="radio" name="kind" value={k} className="peer sr-only" /><span className="flex min-h-11 items-center rounded-full border border-edge px-4 transition-colors hover:border-glow peer-checked:border-frost peer-checked:bg-frost peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-glow">{k}</span></label>)}</div>
        {err.kind && <p className="mt-2 text-sm text-alarm">{err.kind}</p>}
      </fieldset>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field label="Опиши идеята" name="message" as="textarea" rows={5} required maxLength={3000} error={err.message} className="sm:col-span-2" />
        <Field label="Цветове" name="colors" defaultValue={color} error={err.colors} />
        <Field label="Размер" name="size" placeholder="Например 40 × 40 см" error={err.size} />
        <Field label="Повод" name="occasion" defaultValue={occasion} error={err.occasion} />
        <Field label="Бюджет" name="budget" placeholder="Например до 100 €" error={err.budget} />
        <div className="sm:col-span-2">
          <p className="mb-2 font-medium">Снимки за пример (до 3)</p>
          <div className="flex flex-wrap items-center gap-3">
            {files.map((f, i) => (
              <button type="button" key={f.url} onClick={() => { URL.revokeObjectURL(f.url); setFiles((x) => x.filter((_, n) => n !== i)); }} aria-label={`Премахни снимка ${i + 1}`} className="group relative size-20 overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt="" className="size-full object-cover" /><span className="absolute inset-x-0 bottom-0 bg-ink/85 text-xs">Премахни</span></button>
            ))}
            {files.length < 3 && <label className="btn btn-line btn-sm focus-within:border-glow">Добави снимка<input type="file" name="picker" accept="image/*" multiple className="sr-only" onChange={(e) => { pick(e.target.files); e.target.value = ""; }} /></label>}
          </div>
          {note && <p className="mt-2 text-sm text-alarm" role="alert">{note}</p>}
        </div>
        <Field label="Име" name="name" autoComplete="name" required error={err.name} className="sm:col-span-2" />
        <Field label="Имейл" name="email" type="email" autoComplete="email" required error={err.email} />
        <Field label="Телефон (по желание)" name="phone" type="tel" autoComplete="tel" error={err.phone} />
      </div>
      {state?.error && <p role="alert" className="mt-6 rounded-xl bg-[#3a1015] px-4 py-3 text-[#ffd3d3]">{state.error}</p>}
      <button className="btn btn-main mt-8 w-full sm:w-auto" style={tint(resin?.colors[1])} disabled={pending}>{pending ? "Изпращаме…" : "Изпрати запитването"}</button>
    </form>
  );
}
