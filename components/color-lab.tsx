"use client";
import Link from "next/link";
import { useState } from "react";
import { ResinCanvas } from "./resin-canvas";

const RESINS: { name: string; colors: [string, string, string] }[] = [
  { name: "Сапфир", colors: ["#03112b", "#0873db", "#1da3f7"] },
  { name: "Изумруд", colors: ["#02201a", "#0c7a58", "#3fc598"] },
  { name: "Рубин", colors: ["#22040b", "#a3122f", "#ec4a63"] },
  { name: "Кехлибар", colors: ["#241002", "#b2590a", "#f5b041"] },
  { name: "Перла", colors: ["#3c4a55", "#a9bbc5", "#f4f8fa"] },
];

export function ColorLab() {
  const [i, setI] = useState(0);
  const resin = RESINS[i];
  return (
    <section aria-labelledby="lab" className="relative isolate overflow-hidden bg-ink">
      <ResinCanvas colors={resin.colors} className="absolute inset-0 -z-10 h-full w-full" />
      <div className="wrap flex min-h-[640px] items-end py-10 md:min-h-[720px] md:items-center md:py-16">
        <div className="w-full max-w-lg rounded-[24px] bg-ink/92 p-7 sm:p-10">
          <h2 id="lab" className="text-3xl sm:text-4xl">Избери цвета, ние ще го излеем</h2>
          <p className="mt-4 text-mist">Правим изделия по поръчка: с име, дата, твоите размери и цветове. Пробвай как се разтича смолата.</p>
          <fieldset className="mt-7">
            <legend className="sr-only">Цвят на смолата</legend>
            <div className="flex flex-wrap gap-3">{RESINS.map((r, n) => (
              <label key={r.name} className="relative">
                <input type="radio" name="resin" className="peer sr-only" checked={n === i} onChange={() => setI(n)} />
                <span className="block size-12 rounded-full ring-1 ring-edge ring-offset-4 ring-offset-ink transition-shadow peer-checked:ring-2 peer-checked:ring-frost peer-focus-visible:ring-2 peer-focus-visible:ring-glow" style={{ background: `radial-gradient(circle at 32% 28%, #fff9, transparent 28%), linear-gradient(150deg, ${r.colors[2]}, ${r.colors[1]} 45%, ${r.colors[0]})` }} />
                <span className="sr-only">{r.name}</span>
              </label>
            ))}</div>
            <p className="mt-4 font-display text-lg" aria-live="polite">{resin.name}</p>
          </fieldset>
          <Link href={`/custom?color=${encodeURIComponent(resin.name)}`} className="btn btn-main mt-7">Поръчай в този цвят</Link>
        </div>
      </div>
    </section>
  );
}
