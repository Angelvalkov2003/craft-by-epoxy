import type { Metadata } from "next";
import Image from "next/image";
import { setInquiryStatus } from "@/app/actions/admin";
import { StatusSelect } from "@/components/admin/ui";
import { dateTime } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { adminDb, must } from "@/lib/supabase";
import { INQUIRY_STATUSES, type Inquiry } from "@/lib/types";
export const metadata: Metadata = { title: "Запитвания" };
export default async function Inquiries() {
  await requireAdmin();
  const list = await must<Inquiry[]>(adminDb().from("inquiries").select("*").order("created_at", { ascending: false }).limit(200));
  return (
    <><h1 className="text-3xl">Запитвания</h1>{!list.length && <p className="mt-4 text-mist">Още няма запитвания.</p>}
      <ul className="mt-6 space-y-5">{list.map((q) => (
        <li key={q.id} className="panel grid gap-6 p-6 md:grid-cols-[1fr_13rem]"><div className="min-w-0">
          <h2 className="text-lg">{q.kind}</h2><p className="mt-1 text-sm text-mist">{q.name}, {dateTime(q.created_at)}{q.is_demo && ", примерно"}</p><p className="mt-4 whitespace-pre-line break-words">{q.message}</p>
          <dl className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">{[["Цветове", q.colors], ["Размер", q.size], ["Повод", q.occasion], ["Бюджет", q.budget]].filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="inline text-mist">{k}: </dt><dd className="inline">{v}</dd></div>)}</dl>
          {q.images.length > 0 && <div className="mt-5 flex flex-wrap gap-3">{q.images.map((i, n) => <a key={i.url} href={i.url} target="_blank" rel="noopener noreferrer" className="relative size-28 overflow-hidden rounded-xl"><Image src={i.url} alt={`Снимка ${n + 1} от ${q.name}`} fill sizes="112px" className="object-cover" /></a>)}</div>}
          <p className="mt-5 flex flex-wrap gap-x-5"><a href={`mailto:${q.email}?subject=${encodeURIComponent("Твоето запитване до craft.by.epoxy")}`} className="link break-all py-1.5">{q.email}</a>{q.phone && <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className="link py-1.5">{q.phone}</a>}</p>
          {q.email_error && <p className="mt-3 break-words text-sm text-alarm">Известието не беше изпратено. {q.email_error}</p>}</div>
          <StatusSelect id={q.id} value={q.status} options={INQUIRY_STATUSES} action={setInquiryStatus} label="Статус" /></li>
      ))}</ul></>
  );
}
