import type { Metadata } from "next";
import Link from "next/link";
import { InstagramIcon } from "@/components/icons";
import { Split } from "@/components/split";
import { getSettings } from "@/lib/catalog";
export const metadata: Metadata = { title: "Контакти", alternates: { canonical: "/contact" } };
export default async function Contact() {
  const s = await getSettings();
  return (
    <div className="wrap max-w-3xl! pt-10 md:pt-16"><h1 className="text-4xl font-light! md:text-5xl"><Split>Контакти</Split></h1>
      <p className="mt-5 text-lg text-mist">Най-бързо отговаряме в Instagram. За изделие по поръчка попълни <Link href="/custom" className="link underline">формата за запитване</Link>.</p>
      <dl className="mt-10 border-t border-line text-lg">
        {s.instagram_url && <div className="border-b border-line py-5"><dt className="text-mist">Instagram</dt><dd><a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2"><InstagramIcon />craft.by.epoxy</a></dd></div>}
        {s.contact_email && <div className="border-b border-line py-5"><dt className="text-mist">Имейл</dt><dd><a href={`mailto:${s.contact_email}`} className="link inline-block py-2">{s.contact_email}</a></dd></div>}
        {s.contact_phone && <div className="border-b border-line py-5"><dt className="text-mist">Телефон</dt><dd><a href={`tel:${s.contact_phone.replace(/[^\d+]/g, "")}`} className="link inline-block py-2">{s.contact_phone}</a></dd></div>}
      </dl></div>
  );
}
