import Link from "next/link";
import { deleteDemo } from "@/app/actions/admin";
import { Login } from "@/components/admin/login";
import { Confirm } from "@/components/admin/ui";
import { OrderList } from "@/components/admin/order-list";
import { availableOf, loadProducts } from "@/lib/catalog";
import { missingEnv } from "@/lib/env";
import { euro } from "@/lib/format";
import { isAdmin } from "@/lib/session";
import { adminDb, must } from "@/lib/supabase";
import type { Order } from "@/lib/types";

type Stats = { new_orders: number; open_orders: number; new_inquiries: number; revenue_30d: number; orders_30d: number; email_errors: number; demo_rows: number };
export default async function Admin() {
  if (!(await isAdmin())) return <Login missing={missingEnv()} />;
  const [s, { products }, latest] = await Promise.all([must<Stats>(adminDb().rpc("admin_stats")), loadProducts(adminDb()), must<Order[]>(adminDb().from("orders").select("*").order("created_at", { ascending: false }).limit(5))]);
  const low = products.filter((p) => p.is_active && !p.made_to_order && (p.variants.length ? p.variants.some((v) => v.stock <= 2) : availableOf(p) <= 2));
  const facts = [["Нови поръчки", s.new_orders, "/admin/orders?status=new"], ["В работа", s.open_orders, "/admin/orders"], ["Нови запитвания", s.new_inquiries, "/admin/inquiries"]] as const;
  return (
    <>
      <h1 className="text-3xl">Табло</h1>
      {s.demo_rows > 0 && <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-deep p-5"><p className="max-w-xl">В магазина има примерни продукти и поръчки. Изтрий ги, преди да започнеш да продаваш.</p><Confirm label="Изтрий примерните" title="Да изтрием ли примерните данни?" text="Ще изчезнат всички примерни продукти, поръчки и запитвания. Истинските остават. Това не може да се върне." action={deleteDemo} /></div>}
      {s.email_errors > 0 && <p className="mt-4 rounded-2xl bg-[#3a1015] p-5 text-[#ffd3d3]">{s.email_errors} поръчки или запитвания имат неизпратен имейл. Причината е в детайлите им.</p>}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">{facts.map(([l, n, h]) => <Link key={l} href={h} className="panel p-5 transition-colors hover:border-glow"><p className="text-mist">{l}</p><p className="mt-1 font-display text-4xl">{n}</p></Link>)}</div>
      <p className="panel mt-4 p-5"><span className="text-mist">Оборот за 30 дни, без доставка: </span><strong>{euro(s.revenue_30d)}</strong> <span className="text-mist">от {s.orders_30d} поръчки</span></p>
      <h2 className="mt-12 text-xl">Последни поръчки</h2><OrderList orders={latest} />
      <h2 className="mt-12 text-xl">Ниска наличност</h2>
      {low.length ? <ul className="mt-4 divide-y divide-line border-y border-line">{low.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}`} className="flex flex-wrap justify-between gap-x-6 py-3.5 hover:text-glow"><span>{p.name}</span><span className="text-mist">{p.variants.length ? p.variants.map((v) => `${v.name}: ${v.stock}`).join(", ") : `${p.stock} бр.`}</span></Link></li>)}</ul> : <p className="mt-3 text-mist">Всичко е в достатъчно количество.</p>}
    </>
  );
}
