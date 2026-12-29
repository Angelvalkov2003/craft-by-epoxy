"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { quoteCart } from "@/app/actions/shop";
import { euro, plural } from "@/lib/format";
import type { CartLine, Quote } from "@/lib/types";
import { BagIcon, CloseIcon } from "./icons";

const KEY = "cbe-cart";
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => {
  listeners.add(f);
  addEventListener("storage", f);
  return () => { listeners.delete(f); removeEventListener("storage", f); };
};
const read = () => { try { return localStorage.getItem(KEY) ?? "[]"; } catch { return "[]"; } };
const write = (lines: CartLine[]) => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} listeners.forEach((f) => f()); };
const parse = (raw: string): CartLine[] => { try { const v = JSON.parse(raw); return Array.isArray(v) ? v : []; } catch { return []; } };

type Cart = {
  lines: CartLine[]; ready: boolean; count: number; quote: Quote | null; failed: boolean; open: () => void; refresh: () => void;
  add: (l: Omit<CartLine, "key">) => void; setQuantity: (key: string, n: number) => void; clear: () => void;
};
const Ctx = createContext<Cart | null>(null);
export const useCart = () => useContext(Ctx)!;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  const lines = useMemo(() => parse(raw ?? "[]"), [raw]);
  const [result, setResult] = useState<{ raw: string; quote: Quote | null }>({ raw: "", quote: null });
  const [tick, setTick] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();

  useEffect(() => {
    if (raw === null || raw === "[]") return;
    let live = true;
    quoteCart(parse(raw)).then((quote) => live && setResult({ raw, quote }), () => live && setResult({ raw, quote: null }));
    return () => { live = false; };
  }, [raw, tick]);
  useEffect(() => { dialog.current?.close(); }, [path]);

  const open = useCallback(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  const refresh = useCallback(() => setTick((n) => n + 1), []);
  const add = useCallback((l: Omit<CartLine, "key">) => {
    const key = `${l.productId}|${l.variantId ?? ""}|${l.personalization}`;
    const now = parse(read());
    const hit = now.find((x) => x.key === key);
    write(hit ? now.map((x) => (x === hit ? { ...x, quantity: Math.min(10, x.quantity + l.quantity) } : x)) : [...now, { ...l, key }]);
    open();
  }, [open]);
  const setQuantity = useCallback((key: string, n: number) => write(parse(read()).flatMap((x) => (x.key !== key ? [x] : n < 1 ? [] : [{ ...x, quantity: Math.min(10, n) }]))), []);
  const clear = useCallback(() => write([]), []);

  // Старата оферта остава видима, докато новата се зарежда, но само за редове, които още са в количката.
  const quote = useMemo(() => {
    if (!result.quote || !lines.length) return null;
    if (result.raw === raw) return result.quote;
    const kept = lines.flatMap((l) => { const q = result.quote!.lines.find((x) => x.key === l.key); return q ? [{ ...q, quantity: l.quantity }] : []; });
    return kept.length === lines.length ? { ...result.quote, lines: kept, subtotal: kept.reduce((s, l) => s + l.unitCents * l.quantity, 0) } : null;
  }, [result, raw, lines]);

  const value = useMemo(() => ({
    lines, ready: raw !== null, count: lines.reduce((s, l) => s + l.quantity, 0), quote, failed: result.raw === raw && !result.quote && lines.length > 0, open, refresh, add, setQuantity, clear,
  }), [lines, raw, quote, result, open, refresh, add, setQuantity, clear]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <dialog ref={dialog} className="drawer" aria-label="Количка" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="text-xl">Количка</h2>
            <button type="button" className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-deep" aria-label="Затвори количката" onClick={() => dialog.current?.close()}><CloseIcon /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-6"><CartLines /></div>
          {lines.length > 0 && (
            <div className="border-t border-line px-6 py-5">
              <CartTotals />
              <Link href="/checkout" className="btn btn-main mt-4 w-full">Към поръчката</Link>
              <Link href="/cart" className="mt-2 block py-2 text-center text-mist hover:text-frost">Виж цялата количка</Link>
            </div>
          )}
        </div>
      </dialog>
    </Ctx.Provider>
  );
}

export function CartButton() {
  const { count, open } = useCart();
  return (
    <button type="button" onClick={open} className="relative grid size-11 place-items-center rounded-full hover:bg-deep" aria-label={count ? `Количка, ${plural(count, "изделие", "изделия")}` : "Количка, празна"}>
      <BagIcon />
      {count > 0 && <span key={count} className="bump absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-resin px-1 text-xs font-semibold text-white">{count}</span>}
    </button>
  );
}

export function CartLines() {
  const { lines, ready, quote, failed, refresh, setQuantity } = useCart();
  if (!ready) return <div className="skeleton my-6 h-28" />;
  if (!lines.length) return (
    <div className="py-14 text-center">
      <p className="font-display text-lg">Количката е празна</p>
      <p className="mx-auto mt-2 max-w-xs text-mist">Разгледай изделията и избери първото.</p>
      <Link href="/shop" className="btn btn-line mt-6">Към магазина</Link>
    </div>
  );
  if (failed) return (
    <div className="py-10 text-center" role="alert"><p>Цените не се заредиха.</p><button type="button" className="btn btn-line btn-sm mt-4" onClick={refresh}>Опитай пак</button></div>
  );
  if (!quote) return <div className="space-y-4 py-6">{lines.map((l) => <div key={l.key} className="skeleton h-28" />)}</div>;
  return (
    <ul className="divide-y divide-line">
      {quote.lines.map((l) => (
        <li key={l.key} className="flex gap-4 py-5">
          <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-deep">{l.image && <Image src={l.image} alt="" fill sizes="88px" className="object-cover" />}</div>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between gap-3">
              <p className="font-medium leading-snug">{l.slug ? <Link href={`/shop/${l.slug}`} className="hover:text-glow">{l.name}</Link> : l.name}</p>
              <p className="shrink-0 tabular-nums">{euro(l.unitCents * l.quantity)}</p>
            </div>
            {(l.variantName || l.personalization) && <p className="mt-1 break-words text-sm text-mist">{[l.variantName, l.personalization && `„${l.personalization}“`].filter(Boolean).join(", ")}</p>}
            {!l.ok && <p className="mt-1 text-sm text-alarm">{l.available > 0 ? `Останаха само ${l.available}. Намали броя.` : "Изчерпано. Премахни го, за да продължиш."}</p>}
            <div className="mt-3 flex items-center justify-between">
              <Stepper value={l.quantity} max={Math.max(l.quantity, Math.min(10, l.available))} label={l.name} onChange={(n) => setQuantity(l.key, n)} />
              <button type="button" className="min-h-11 text-sm text-mist underline-offset-4 hover:text-frost hover:underline" onClick={() => setQuantity(l.key, 0)} aria-label={`Премахни ${l.name}`}>Премахни</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Stepper({ value, max, label, onChange }: { value: number; max: number; label: string; onChange: (n: number) => void }) {
  const b = "grid size-11 place-items-center rounded-full text-lg hover:bg-deep disabled:opacity-35";
  return (
    <div className="inline-flex items-center rounded-full border border-edge" role="group" aria-label={`Брой: ${label}`}>
      <button type="button" className={b} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Намали">−</button>
      <span className="w-6 text-center tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className={b} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Увеличи">+</button>
    </div>
  );
}

export function CartTotals() {
  const { quote } = useCart();
  if (!quote) return <div className="skeleton h-12" />;
  const left = quote.freeFrom === null ? 0 : quote.freeFrom - quote.subtotal;
  return (
    <div>
      <p className="flex justify-between text-lg"><span>Междинна сума</span><strong className="tabular-nums">{euro(quote.subtotal)}</strong></p>
      <p className="mt-1 text-sm text-mist">{quote.freeFrom === null ? "Доставката се добавя при поръчката." : left > 0 ? `Още ${euro(left)} до безплатна доставка.` : "Доставката е безплатна."}</p>
    </div>
  );
}
