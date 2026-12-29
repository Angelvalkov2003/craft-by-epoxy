import Image from "next/image";
import Link from "next/link";
import { ColorLab } from "@/components/color-lab";
import { ArrowIcon, InstagramIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { ResinCanvas } from "@/components/resin-canvas";
import { getCatalog, getSettings } from "@/lib/catalog";
import { plural } from "@/lib/format";

const STEPS = [
  ["Избираме заедно", "Казваш ни какво искаш, а ние уточняваме размера, цвета и надписа."],
  ["Смесваме и изливаме", "Пигментът се добавя на ръка, затова шарката не може да се повтори."],
  ["Чакаме", "Смолата се втвърдява бавно. По-дебелите изделия се изливат на няколко слоя."],
  ["Шлайфаме и изпращаме", "Заглаждаме ръбовете, полираме и опаковаме за път."],
];
const OCCASIONS = ["Рожден ден", "Сватба", "Кръщене", "Нов дом", "Годишнина"];

export default async function Home() {
  const [{ products, categories }, settings] = await Promise.all([getCatalog(), getSettings()]);
  const featured = products.filter((p) => p.is_featured).slice(0, 5);
  const [lead, ...others] = featured.length ? featured : products.slice(0, 5);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <ResinCanvas colors={["#03112b", "#0651a5", "#1da3f7"]} className="absolute inset-0 -z-20 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#020305_2%,#020305d9_45%,#02030540)] md:bg-[linear-gradient(90deg,#020305_8%,#020305e0_42%,#02030500_78%)]" />
        <div className="wrap grid items-center gap-10 pb-16 pt-10 md:min-h-[min(820px,calc(100svh-64px))] md:grid-cols-[1.25fr_1fr] md:py-14">
          <div className="order-2 md:order-1">
            <h1 className="text-[clamp(2.1rem,5.2vw,4.6rem)] font-light!">Излято на ръка от епоксидна смола</h1>
            <p className="mt-6 max-w-md text-lg text-frost">Шахове, надписи, изделия за банята и маси. Избираш цвета, добавяш име или дата и подаръкът става само твой.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-main">Разгледай магазина</Link>
              <Link href="/custom" className="btn btn-line bg-ink/70">Поръчай по твоя идея</Link>
            </div>
          </div>
          <div className="order-1 mx-auto w-[min(68vw,300px)] md:order-2 md:w-[min(34vw,430px)]">
            <div className="chrome rounded-[56%_44%_48%_52%/42%_54%_46%_58%] p-[5px] shadow-[0_30px_80px_#000c]">
              <div className="gloss relative aspect-[4/5] rounded-[inherit]">
                <Image src="/images/chess2.jpeg" alt="Червени шахматни фигури от смола върху зелено-бяла дъска" fill loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 768px) 430px, 300px" className="object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {lead && (
        <section aria-labelledby="featured" className="wrap pt-20 md:pt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="featured" className="text-3xl md:text-5xl">Избрани изделия</h2>
            <Link href="/shop" className="link inline-flex min-h-11 items-center gap-2">Всички изделия <ArrowIcon /></Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-14 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
            <ProductCard product={lead} heading="h3" className="col-span-2 lg:row-span-2" ratio="aspect-[4/5] lg:aspect-auto lg:h-[calc(100%-5.5rem)] lg:min-h-[640px]" sizes="(min-width: 1024px) 50vw, 100vw" />
            {others.map((p) => <ProductCard key={p.id} product={p} heading="h3" className="rise" sizes="(min-width: 1024px) 24vw, 50vw" />)}
          </div>
        </section>
      )}

      <div className="mt-24 md:mt-32"><ColorLab /></div>

      {categories.length > 0 && (
        <section aria-labelledby="cats" className="wrap pt-24 md:pt-32">
          <h2 id="cats" className="text-mist">Какво правим</h2>
          <ul className="mt-6 border-t border-line">{categories.map((c) => {
            const inside = products.filter((p) => p.category_id === c.id);
            const image = inside[0]?.images[0];
            return (
              <li key={c.id} className="group relative flex items-center gap-5 border-b border-line py-5 md:gap-10 md:py-7">
                <div className="gloss relative size-18 shrink-0 rounded-[52%_48%_46%_54%/46%_54%_46%_54%] bg-deep md:size-24">{image && <Image src={image.url} alt="" fill sizes="96px" className="object-cover" />}</div>
                <div className="min-w-0 flex-1 md:flex md:items-baseline md:justify-between md:gap-8">
                  <h3 className="text-[clamp(1.35rem,4vw,3rem)] font-light!"><Link href={`/shop?category=${c.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-glow">{c.name}</Link></h3>
                  <p className="mt-1 text-mist md:text-right">{c.description} <span className="whitespace-nowrap">{plural(inside.length, "изделие", "изделия")}</span></p>
                </div>
              </li>
            );
          })}</ul>
        </section>
      )}

      <section aria-labelledby="process" className="wrap grid gap-12 pt-24 md:grid-cols-[1fr_1.2fr] md:pt-36">
        <div className="md:sticky md:top-32 md:self-start">
          <h2 id="process" className="text-3xl md:text-5xl">От капка до изделие</h2>
          <p className="mt-5 max-w-sm text-mist">Няма две еднакви заливки. Затова твоето изделие може леко да се различава от снимката.</p>
        </div>
        <ol className="relative">
          <span aria-hidden="true" className="absolute bottom-8 left-[1.4rem] top-4 w-1 rounded-full bg-line" />
          <span aria-hidden="true" className="fill-line absolute bottom-8 left-[1.4rem] top-4 w-1 rounded-full bg-gradient-to-b from-glow to-abyss" />
          {STEPS.map(([t, d], n) => (
            <li key={t} className="relative flex gap-6 pb-12 last:pb-0">
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-edge bg-ink font-display">{n + 1}</span>
              <div className="pt-1.5"><h3 className="text-xl md:text-2xl">{t}</h3><p className="mt-2 max-w-md text-mist">{d}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="gifts" className="wrap pt-24 md:pt-36">
        <div className="grid items-center gap-10 rounded-[28px] bg-deep p-7 sm:p-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 id="gifts" className="text-3xl md:text-4xl">Подарък за кой повод?</h2>
            <p className="mt-4 max-w-md text-mist">Избери повода и ни разкажи за човека. Ще предложим цвят, надпис и срок.</p>
            <ul className="mt-7 flex flex-wrap gap-2.5">{OCCASIONS.map((o) => <li key={o}><Link href={`/custom?occasion=${encodeURIComponent(o)}`} className="btn btn-line btn-sm">{o}</Link></li>)}</ul>
            {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="link mt-8 inline-flex min-h-11 items-center gap-2.5"><InstagramIcon />Виж най-новото в Instagram</a>}
          </div>
          <div className="gloss relative mx-auto aspect-[3/4] w-full max-w-[320px] rounded-[48%_52%_44%_56%/52%_42%_58%_48%]"><Image src="/images/love.jpeg" alt="Син надпис LOVE от смола на мраморна маса" fill sizes="320px" className="object-cover" /></div>
        </div>
      </section>
    </>
  );
}
