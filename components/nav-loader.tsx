"use client";
import { getImageProps } from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { GALLERY_IMAGE } from "@/lib/gallery-image";

const MIN = 550; // за да се види, а не да премигне
const MAX = 4000; // бавна снимка не бива да заключва страницата
const root = () => document.documentElement.classList;

const linkOf = (e: Event) => {
  const a = (e.target as Element | null)?.closest?.("a");
  if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname.startsWith("/admin")) return null;
  return a.pathname === location.pathname ? null : a;
};
/** Голямата снимка на артикула тръгва още при докосване или посочване на картата. */
const warmed = new Set<string>();
function warm(a: HTMLAnchorElement) {
  const src = a.dataset.photo;
  if (!src || warmed.has(src)) return;
  warmed.add(src);
  const { props } = getImageProps({ src, alt: "", fill: true, ...GALLERY_IMAGE });
  const img = new Image();
  img.sizes = props.sizes ?? "";
  img.srcset = props.srcSet ?? "";
  img.src = props.src;
}

/** Кратък лоудинг между страниците: стои, докато новата страница и снимките на екрана са готови. */
export function NavLoader() {
  const path = usePathname();
  const since = useRef(0);
  const giveUp = useRef(0);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const hint = (e: Event) => { const a = linkOf(e); if (a) warm(a); };
    const click = (e: MouseEvent) => {
      const a = linkOf(e);
      if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      warm(a);
      if (still.matches) return;
      since.current = performance.now();
      root().add("nav-load");
      clearTimeout(giveUp.current);
      giveUp.current = window.setTimeout(() => root().remove("nav-load"), 10000);
    };
    document.addEventListener("click", click, true);
    document.addEventListener("pointerover", hint, { passive: true });
    document.addEventListener("touchstart", hint, { passive: true });
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("pointerover", hint);
      document.removeEventListener("touchstart", hint);
      clearTimeout(giveUp.current);
      root().remove("nav-load");
    };
  }, []);

  useEffect(() => {
    if (!root().contains("nav-load")) return;
    let live = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const frame = requestAnimationFrame(async () => {
      const onScreen = [...document.querySelectorAll<HTMLImageElement>("main img")].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight && r.bottom > 0; });
      await Promise.race([Promise.all(onScreen.map((i) => i.decode().catch(() => {}))), wait(MAX)]);
      await wait(MIN - (performance.now() - since.current));
      if (!live) return;
      clearTimeout(giveUp.current);
      root().remove("nav-load");
    });
    return () => { live = false; cancelAnimationFrame(frame); };
  }, [path]);

  return (
    <div className="nav-stage">
      <div className="nav-disc" aria-hidden="true">
        <div className="intro-round"><div className="intro-polish"><div className="intro-hold"><div className="intro-done" /></div><div className="intro-shine" /></div></div>
        <svg className="nav-ring" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="49" stroke="#365371" strokeWidth="1.2" /><circle cx="50" cy="50" r="49" stroke="#1da3f7" strokeWidth="2.2" strokeLinecap="round" pathLength="1" strokeDasharray=".22 .78" /><circle cx="99" cy="50" r="2.2" fill="#fff" /></svg>
      </div>
      <span className="sr-only">Зареждане</span>
    </div>
  );
}
