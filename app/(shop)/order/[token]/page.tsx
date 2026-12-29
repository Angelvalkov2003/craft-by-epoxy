import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadOrder } from "@/lib/email";
import { dateTime, euro } from "@/lib/format";
import { adminDb, must } from "@/lib/supabase";
import { ORDER_STATUSES } from "@/lib/types";

export const metadata: Metadata = { title: "Твоята поръчка", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[token]">) {
  const { token } = await params;
  if (!/^[0-9a-f]{64}$/.test(token)) notFound();
  const row = await must<{ id: string } | null>(adminDb().from("orders").select("id").eq("access_token", token).maybeSingle());
  if (!row) notFound();
  const { order: o, items } = await loadOrder(row.id);
  const fresh = (await searchParams).new === "1";
  return (
    <div className="wrap max-w-3xl! pt-12 md:pt-20">
      <h1 className="text-4xl font-light! md:text-5xl">{fresh ? "Благодарим ти!" : `Поръчка №${o.number}`}</h1>
      <p className="mt-5 text-lg text-mist">{fresh ? `Поръчка №${o.number} е при нас. Ще ти се обадим на ${o.phone}, за да я потвърдим.` : `Направена на ${dateTime(o.created_at)}.`}</p>
      <p className="mt-6 inline-block rounded-full bg-deep px-4 py-2">Статус: <strong>{ORDER_STATUSES[o.status]}</strong></p>
      <div className="panel mt-8 p-6 sm:p-8">
        <ul className="divide-y divide-line">{items.map((i) => (
          <li key={i.id} className="flex gap-4 py-4 first:pt-0"><div className="relative h-24 w-19 shrink-0 overflow-hidden rounded-xl bg-deep">{i.image_url && <Image src={i.image_url} alt="" fill sizes="76px" className="object-cover" />}</div>
            <div className="min-w-0 flex-1"><p className="font-medium">{i.name}</p><p className="break-words text-sm text-mist">{[`${i.quantity} бр.`, i.variant_name, i.personalization && `„${i.personalization}“`].filter(Boolean).join(", ")}</p></div>
            <p className="tabular-nums">{euro(i.unit_price_cents * i.quantity)}</p></li>
        ))}</ul>
        <dl className="space-y-2 border-t border-line pt-5"><div className="flex justify-between"><dt className="text-mist">Доставка</dt><dd>{o.shipping_cents ? euro(o.shipping_cents) : "Безплатна"}</dd></div><div className="flex justify-between text-xl font-semibold"><dt>Общо при получаване</dt><dd>{euro(o.total_cents)}</dd></div></dl>
        <p className="mt-5 text-mist">{o.courier === "econt" ? "Еконт" : "Спиди"}, до {o.delivery_type === "office" ? "офис" : "адрес"}: {o.city}, {o.address}</p>
      </div>
      <Link href="/shop" className="btn btn-line mt-8">Обратно в магазина</Link>
    </div>
  );
}
