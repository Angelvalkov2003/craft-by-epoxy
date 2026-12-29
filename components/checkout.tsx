"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { placeOrder } from "@/app/actions/shop";
import { euro } from "@/lib/format";
import { CartLines, CartTotals, useCart } from "./cart";
import { Field } from "./field";
import { useForm } from "./use-form";

export function CartPage() {
  const { lines } = useCart();
  return (
    <div className="wrap max-w-4xl! pt-10 md:pt-16">
      <h1 className="text-4xl font-light! md:text-5xl">Количка</h1>
      <div className="mt-8"><CartLines /></div>
      {lines.length > 0 && <div className="panel mt-6 p-6 sm:p-8"><CartTotals /><Link href="/checkout" className="btn btn-main mt-6 w-full">Към поръчката</Link></div>}
    </div>
  );
}

function Choice({ name, value, label, hint, checked, onChange }: { name: string; value: string; label: string; hint?: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex-1"><input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="flex min-h-14 items-center justify-between gap-3 rounded-[14px] border border-edge px-4 py-2.5 transition-colors hover:border-glow peer-checked:border-glow peer-checked:bg-deep peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-glow"><span className="font-medium">{label}</span>{hint && <span className="text-mist">{hint}</span>}</span></label>
  );
}

export function CheckoutForm() {
  const { lines, ready, quote, clear, refresh } = useCart();
  const { state, pending, onSubmit } = useForm(placeOrder);
  const router = useRouter();
  const [type, setType] = useState<"office" | "address">("office");
  const [courier, setCourier] = useState("econt");
  const idem = useRef({ raw: "", id: "" });
  const alert = useRef<HTMLParagraphElement>(null);
  const result = state as { token?: string; refresh?: boolean } | null;

  useEffect(() => {
    if (result?.token) { clear(); router.replace(`/order/${result.token}?new=1`); return; }
    if (result?.refresh) refresh();
    if (state?.error) (document.querySelector<HTMLElement>("form.wrap [aria-invalid=true]") ?? alert.current)?.focus();
  }, [state, result, clear, refresh, router]);

  if (result?.token) return <p className="wrap py-32 text-center text-lg" role="status">Записахме поръчката. Отваряме я…</p>;
  if (ready && !lines.length) return <div className="wrap pt-16"><CartLines /></div>;

  const shipping = quote ? (type === "office" ? quote.shippingOffice : quote.shippingAddress) : 0;
  const total = (quote?.subtotal ?? 0) + shipping;
  const blocked = !quote || quote.lines.some((l) => !l.ok);
  const err = state?.fields ?? {};
  const cost = (n: number | undefined) => (n === undefined ? "" : n ? euro(n) : "Безплатно");
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    // Един и същ ключ за същата количка: повторно изпращане не прави втора поръчка.
    const raw = JSON.stringify(lines);
    if (idem.current.raw !== raw) idem.current = { raw, id: crypto.randomUUID() };
    (e.currentTarget.elements.namedItem("idempotency_key") as HTMLInputElement).value = idem.current.id;
    onSubmit(e);
  };

  return (
    <form onSubmit={submit} noValidate className="wrap grid gap-10 pt-10 md:pt-16 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
      <div>
        <h1 className="text-4xl font-light! md:text-5xl">Поръчка</h1>
        <input type="hidden" name="idempotency_key" /><input type="hidden" name="items" value={JSON.stringify(lines)} /><input type="hidden" name="expected_total_cents" value={total} />
        <div className="absolute -left-[9999px]" aria-hidden="true"><label>Не попълвай<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <h2 className="mt-10 text-xl">За теб</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Име и фамилия" name="customer_name" autoComplete="name" required error={err.customer_name} className="sm:col-span-2" />
          <Field label="Телефон" name="phone" type="tel" autoComplete="tel" required error={err.phone} hint="Ще ти се обадим, за да потвърдим." />
          <Field label="Имейл" name="email" type="email" autoComplete="email" required error={err.email} />
        </div>
        <h2 className="mt-12 text-xl">Доставка</h2>
        <fieldset className="mt-4 flex flex-col gap-3 sm:flex-row"><legend className="sr-only">Начин на доставка</legend>
          <Choice name="delivery_type" value="office" label="До офис" hint={cost(quote?.shippingOffice)} checked={type === "office"} onChange={() => setType("office")} />
          <Choice name="delivery_type" value="address" label="До адрес" hint={cost(quote?.shippingAddress)} checked={type === "address"} onChange={() => setType("address")} />
        </fieldset>
        <fieldset className="mt-3 flex gap-3"><legend className="sr-only">Куриер</legend>
          <Choice name="courier" value="econt" label="Еконт" checked={courier === "econt"} onChange={() => setCourier("econt")} />
          <Choice name="courier" value="speedy" label="Спиди" checked={courier === "speedy"} onChange={() => setCourier("speedy")} />
        </fieldset>
        <div className="mt-5 grid gap-5">
          <Field label="Населено място" name="city" autoComplete="address-level2" required error={err.city} />
          <Field label={type === "office" ? "Име или адрес на офиса" : "Улица, номер, вход, етаж"} name="address" autoComplete={type === "office" ? "off" : "street-address"} required error={err.address} />
          <Field label="Бележка (по желание)" name="note" as="textarea" rows={3} maxLength={1000} error={err.note} />
        </div>
      </div>
      <aside className="panel p-6 sm:p-8 lg:sticky lg:top-28 lg:self-start" aria-label="Обобщение">
        <h2 className="text-xl">Твоята поръчка</h2>
        <CartLines />
        <dl className="space-y-2 border-t border-line pt-5">
          <div className="flex justify-between"><dt className="text-mist">Междинна сума</dt><dd className="tabular-nums">{quote ? euro(quote.subtotal) : "…"}</dd></div>
          <div className="flex justify-between"><dt className="text-mist">Доставка</dt><dd className="tabular-nums">{quote ? cost(shipping) : "…"}</dd></div>
          <div className="flex justify-between pt-2 text-xl font-semibold"><dt>Общо</dt><dd className="tabular-nums">{quote ? euro(total) : "…"}</dd></div>
        </dl>
        <p className="mt-4 text-mist">Плащаш на куриера при получаване.</p>
        <label className="mt-5 flex items-start gap-3"><input type="checkbox" name="terms" className="mt-1 size-5 shrink-0 accent-resin" aria-invalid={err.terms ? true : undefined} aria-describedby={err.terms ? "terms-e" : undefined} /><span>Приемам <Link href="/terms" target="_blank" className="link underline">общите условия</Link> и <Link href="/privacy" target="_blank" className="link underline">политиката за поверителност</Link>.</span></label>
        {err.terms && <p id="terms-e" className="mt-1 text-sm text-alarm">{err.terms}</p>}
        {state?.error && <p ref={alert} tabIndex={-1} role="alert" className="mt-5 rounded-xl bg-[#3a1015] px-4 py-3 text-[#ffd3d3]">{state.error}</p>}
        <button className="btn btn-main mt-6 w-full" disabled={pending || blocked}>{pending ? "Изпращаме…" : "Поръчай с плащане при доставка"}</button>
      </aside>
    </form>
  );
}
