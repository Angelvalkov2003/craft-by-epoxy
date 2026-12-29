import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { requireAdmin } from "@/lib/session";
import { adminDb } from "@/lib/supabase";
import { ORDER_STATUSES, type Order } from "@/lib/types";
export const metadata: Metadata = { title: "Поръчки" };
const SIZE = 30;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export default async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 100), status = one(sp.status), page = Math.max(1, parseInt(one(sp.page)) || 1);
  let query = adminDb().from("orders").select("*", { count: "exact" });
  if (Object.hasOwn(ORDER_STATUSES, status)) query = query.eq("status", status);
  if (/^[№#]?\d{1,7}$/.test(q)) query = query.eq("number", Number(q.replace(/\D/g, "")));
  else if (q) query = query.ilike("search_text", `%${q.toLowerCase().replace(/[%_\\*]/g, "")}%`);
  const { data, count, error } = await query.order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (error) throw new Error(error.message);
  const href = (n: number) => `/admin/orders?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(n) })}`;
  return (
    <><h1 className="text-3xl">Поръчки</h1>
      <form className="mt-6 grid gap-3 sm:grid-cols-[1fr_12rem_auto]" key={`${q}${status}`}><input type="search" name="q" defaultValue={q} aria-label="Търси поръчка" placeholder="Номер, име, телефон или имейл" className="field" /><select name="status" defaultValue={status} aria-label="Статус" className="field"><option value="">Всички статуси</option>{Object.entries(ORDER_STATUSES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button className="btn btn-main">Търси</button></form>
      <OrderList orders={data as Order[]} />
      <div className="mt-6 flex justify-between">{page > 1 ? <Link href={href(page - 1)} className="btn btn-line btn-sm">По-нови</Link> : <span />}{(count ?? 0) > page * SIZE && <Link href={href(page + 1)} className="btn btn-line btn-sm">По-стари</Link>}</div></>
  );
}
