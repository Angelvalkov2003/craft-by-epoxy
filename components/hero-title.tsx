"use client";
import { useEffect, useRef } from "react";

/** Главното заглавие: буквите се изливат една по една, а близо до курсора се надигат и светват. */
export function HeroTitle({ text, accent, className = "" }: { text: string; accent: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const zone = ref.current!.closest("section");
    if (!zone || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const letters = [...ref.current!.querySelectorAll<HTMLElement>(".cast-ch")];
    let raf = 0, x = 0, y = 0;
    const paint = () => {
      raf = 0;
      const near = letters.map((l) => {
        const r = l.getBoundingClientRect();
        return Math.max(0, 1 - Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / 170);
      });
      letters.forEach((l, i) => l.style.setProperty("--p", near[i].toFixed(2)));
    };
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; raf ||= requestAnimationFrame(paint); };
    const leave = () => { x = y = -9999; raf ||= requestAnimationFrame(paint); };
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => { cancelAnimationFrame(raf); zone.removeEventListener("pointermove", move); zone.removeEventListener("pointerleave", leave); };
  }, []);

  const words = [...text.split(" ").map((w) => [w, ""]), ...accent.split(" ").map((w) => [w, "cast-resin"])];
  const starts = words.map((_, w) => words.slice(0, w).reduce((sum, [t]) => sum + t.length, 0));
  return (
    <h1 ref={ref} className={className}>
      <span className="sr-only">{text} {accent}</span>
      <span aria-hidden="true">{words.map(([word, tone], w) => (
        <span key={w}>{w > 0 && " "}<span className={`cast-word ${tone}`}>{[...word].map((ch, c) => (
          <span key={c} className="cast-ch" style={{ "--i": starts[w] + c } as React.CSSProperties}>{ch}</span>
        ))}</span></span>
      ))}</span>
    </h1>
  );
}
