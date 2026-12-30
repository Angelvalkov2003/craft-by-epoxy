"use client";
import { useEffect, useRef } from "react";
import type { ResinMessage } from "./resin-worker";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Изчаква страницата да се зареди и лоудингът да свърши, за да не им пречи. */
function whenIdle(run: () => void) {
  const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run));
  const go = () => (document.documentElement.classList.contains("intro") ? addEventListener("intro-end", idle, { once: true }) : idle());
  if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
}

/** Течна смола. Тръгва, когато наближи екрана. Без WebGL остава градиентът, а при намалено движение е неподвижна. */
export function ResinCanvas({ colors, className = "" }: { colors: [string, string, string]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | null>(null);
  const [a, b, c] = colors;
  const latest = useRef([a, b, c].flatMap(rgb));

  useEffect(() => {
    latest.current = [a, b, c].flatMap(rgb);
    worker.current?.postMessage({ colors: latest.current } satisfies ResinMessage);
  }, [a, b, c]);

  useEffect(() => {
    const box = ref.current!;
    if (!("transferControlToOffscreen" in HTMLCanvasElement.prototype)) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const send = (m: ResinMessage) => worker.current?.postMessage(m);
    const measure = (): [number, number] => {
      const { clientWidth: w, clientHeight: h } = box;
      const k = Math.min(1, 1200 / Math.max(w, h, 1));
      return [Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))];
    };
    // Платното се създава тук, защото може да се прехвърли към worker само веднъж.
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "width:100%;height:100%;display:block;opacity:0;transition:opacity 1.2s";
    let begun = false, gone = false;
    const start = () => {
      if (gone) return;
      box.append(canvas);
      const w = new Worker(new URL("./resin-worker.ts", import.meta.url), { type: "module" });
      worker.current = w;
      const off = canvas.transferControlToOffscreen();
      w.postMessage({ canvas: off, size: measure(), colors: latest.current, visible: true, still: still.matches } satisfies ResinMessage, [off]);
      w.onmessage = () => { canvas.style.opacity = "1"; };
    };
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !begun) { begun = true; whenIdle(start); } else send({ visible: e.isIntersecting });
    }, { rootMargin: "300px" });
    const size = new ResizeObserver(() => send({ size: measure() }));
    const motion = () => send({ still: still.matches });
    seen.observe(box);
    size.observe(box);
    still.addEventListener("change", motion);
    return () => { gone = true; seen.disconnect(); size.disconnect(); still.removeEventListener("change", motion); worker.current?.terminate(); worker.current = null; canvas.remove(); };
  }, []);

  return <div ref={ref} aria-hidden="true" className={className} style={{ background: `radial-gradient(60% 50% at 82% 22%, ${c}66, transparent 70%), radial-gradient(50% 60% at 62% 75%, ${b}, transparent 75%), radial-gradient(circle at 75% 45%, ${b}, ${a} 55%, #020305 95%)` }} />;
}
