import type { Metadata } from "next";
import Image from "next/image";
import { Split } from "@/components/split";
import { InquiryForm } from "@/components/inquiry-form";
import { InstagramIcon } from "@/components/icons";
import { getSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Изделие по поръчка", description: "Опиши идеята си за изделие от епоксидна смола: цвят, размер, надпис и повод.", alternates: { canonical: "/custom" } };
const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) ?? "").slice(0, 60);

export default async function Custom({ searchParams }: PageProps<"/custom">) {
  const [sp, s] = await Promise.all([searchParams, getSettings()]);
  return (
    <div className="wrap grid gap-10 pt-10 md:pt-16 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h1 className="text-4xl font-light! md:text-5xl"><Split>Твоята идея, излята в смола</Split></h1>
        <p className="mt-5 max-w-md text-lg text-mist">Не е нужно да знаеш всичко предварително. Опиши каквото имаш, а останалото ще уточним заедно.</p>
        {s.instagram_url && <a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="btn btn-line mt-7"><InstagramIcon />Пиши ни в Instagram</a>}
        <div className="gloss relative mt-10 hidden aspect-[4/3] max-w-md rounded-[52%_48%_46%_54%/46%_54%_46%_54%] lg:block"><Image src="/images/chess3.jpeg" alt="Сини шахматни фигури от смола" fill sizes="448px" className="object-cover" /></div>
      </div>
      <InquiryForm color={one(sp.color)} occasion={one(sp.occasion)} />
    </div>
  );
}
