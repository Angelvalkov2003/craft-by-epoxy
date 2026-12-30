import type { Metadata } from "next";
import Image from "next/image";
import { Split } from "@/components/split";
import Link from "next/link";
export const metadata: Metadata = { title: "За нас", description: "craft.by.epoxy прави на ръка изделия от епоксидна смола.", alternates: { canonical: "/about" } };
export default function About() {
  return (
    <div className="wrap pt-10 md:pt-16">
      <div className="grid items-center gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div><h1 className="text-4xl font-light! md:text-6xl"><Split>Правим вещи, които си имат човек</Split></h1>
          <div className="mt-7 max-w-xl space-y-5 text-lg text-mist"><p>craft.by.epoxy е ръчна изработка от епоксидна смола: шахове, надписи, изделия за банята и масата, маси и плотове.</p><p>Обичаме смолата, защото не се подчинява напълно. Избираме цветовете и формата, а тя сама решава как точно да се разтече. Затова всяко изделие е единствено.</p><p>Най-често ни търсят за подарък. Добавяме име, дата или цвят, който значи нещо за човека отсреща.</p></div>
          <Link href="/custom" className="btn btn-main mt-9">Разкажи ни идеята си</Link></div>
        <div className="grid grid-cols-2 gap-4"><div className="drift gloss relative mt-14 aspect-[3/4] rounded-[18px]"><Image src="/images/chess4.jpeg" alt="Зелено-бяла шахматна дъска от смола" fill sizes="(min-width: 1024px) 22vw, 45vw" className="zoom object-cover" /></div><div className="drift-back gloss relative aspect-[9/16] rounded-[18px]"><Image src="/images/soap-dispenser.jpeg" alt="Син дозатор за сапун до надписи от смола" fill sizes="(min-width: 1024px) 22vw, 45vw" className="zoom object-cover" /></div></div>
      </div>
    </div>
  );
}
