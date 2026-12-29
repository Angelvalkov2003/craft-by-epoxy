import Link from "next/link";
import { dateTime, euro } from "@/lib/format";
import { ORDER_STATUSES, type Order } from "@/lib/types";
export function OrderList({ orders }: { orders: Order[] }) {
  if (!orders.length) return <p className="mt-4 text-mist">Няма поръчки.</p>;
  return <ul className="mt-4 divide-y divide-line border-y border-line">{orders.map((o) => (
    <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="grid grid-cols-[1fr_auto] gap-x-4 py-4 hover:text-glow sm:grid-cols-[5rem_1fr_9rem_7rem] sm:items-center">
      <span className="font-semibold tabular-nums">№{o.number}</span><span className="order-3 sm:order-none">{o.customer_name}<span className="block text-sm text-mist">{dateTime(o.created_at)}{o.email_error && <span className="text-alarm">, имейлът не е изпратен</span>}</span></span>
      <span className="order-4 text-right sm:order-none sm:text-left"><span className={`rounded-full px-3 py-1 text-sm ${o.status === "new" ? "bg-resin text-white" : "bg-deep text-mist"}`}>{ORDER_STATUSES[o.status]}</span></span><span className="text-right tabular-nums">{euro(o.total_cents)}</span></Link></li>
  ))}</ul>;
}
