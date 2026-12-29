import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { saveOrderNote, setOrderStatus } from "@/app/actions/admin";
import { NoteForm, StatusSelect } from "@/components/admin/ui";
import { loadOrder } from "@/lib/email";
import { dateTime, euro } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { ORDER_STATUSES } from "@/lib/types";
export const metadata: Metadata = { title: "Поръчка" };
export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const found = await loadOrder(id).catch(() => null);
  if (!found) notFound();
  const { order: o, items } = found;
  return (
    <><Link href="/admin/orders" className="link">Всички поръчки</Link><h1 className="mt-3 text-3xl">Поръчка №{o.number}</h1><p className="mt-2 text-mist">{dateTime(o.created_at)}{o.is_demo && ", примерна"}</p>
      {o.email_error && <p className="mt-5 break-words rounded-xl bg-[#3a1015] p-4 text-[#ffd3d3]">Имейлът не беше изпратен. {o.email_error}</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <section className="panel p-6"><h2 className="text-lg">Изделия</h2><ul className="mt-3 divide-y divide-line">{items.map((i) => <li key={i.id} className="flex justify-between gap-4 py-3"><div className="min-w-0"><p>{i.quantity} × {i.name}</p>{i.variant_name && <p className="text-sm text-mist">{i.variant_name}</p>}{i.personalization && <p className="mt-1 break-words rounded-lg bg-deep px-3 py-1.5">Надпис: <strong>{i.personalization}</strong></p>}</div><span className="shrink-0 tabular-nums">{euro(i.unit_price_cents * i.quantity)}</span></li>)}</ul>
            <dl className="mt-2 space-y-1.5 border-t border-line pt-4"><div className="flex justify-between text-mist"><dt>Доставка</dt><dd>{euro(o.shipping_cents)}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>Наложен платеж</dt><dd>{euro(o.total_cents)}</dd></div></dl></section>
          <section className="panel p-6"><h2 className="text-lg">Клиент и доставка</h2><p className="mt-3">{o.customer_name}</p><p><a className="link inline-block py-1.5" href={`tel:${o.phone.replace(/[^\d+]/g, "")}`}>{o.phone}</a></p><p><a className="link inline-block break-all py-1.5" href={`mailto:${o.email}`}>{o.email}</a></p><p className="mt-3">{o.courier === "econt" ? "Еконт" : "Спиди"}, до {o.delivery_type === "office" ? "офис" : "адрес"}<br />{o.city}, {o.address}</p>{o.note && <p className="mt-4 whitespace-pre-line rounded-lg bg-deep p-3">{o.note}</p>}</section>
        </div>
        <div className="panel space-y-7 p-6 lg:self-start">{o.status === "cancelled" ? <p>Поръчката е <strong>отказана</strong>. Наличността е върната.</p> : <div><StatusSelect id={o.id} value={o.status} options={ORDER_STATUSES} action={setOrderStatus} label="Статус" /><p className="mt-2 text-sm text-mist">При „Изпратена“ клиентът получава имейл.</p></div>}<NoteForm id={o.id} value={o.admin_note} action={saveOrderNote} /></div>
      </div></>
  );
}
