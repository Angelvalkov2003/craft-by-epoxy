import Link from "next/link";
import { connection } from "next/server";
import { CartProvider } from "@/components/cart";
import { Header } from "@/components/header";
import { InstagramIcon } from "@/components/icons";
import { Intro } from "@/components/intro";
import { NavLoader } from "@/components/nav-loader";
import { getCatalog, getSettings } from "@/lib/catalog";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const [settings, { categories }] = await Promise.all([getSettings(), getCatalog()]);
  return (
    <CartProvider>
      <Intro />
      <NavLoader />
      <a href="#main" className="btn btn-main fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Към съдържанието</a>
      <Header announcement={settings.announcement} />
      <main id="main" className="flex-1 overflow-x-clip">{children}</main>
      <footer className="mt-28 border-t border-line bg-pit">
        <div className="wrap grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <p className="font-display text-2xl">craft.by.epoxy</p>
            <p className="mt-3 max-w-sm text-mist">Ръчно изработени изделия от епоксидна смола, с персонализация по твой избор.</p>
            {settings.instagram_url && <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm mt-6"><InstagramIcon />Instagram</a>}
          </div>
          <nav aria-label="Категории"><p className="font-medium">Магазин</p><ul className="mt-3">{categories.map((c) => <li key={c.id}><Link href={`/shop?category=${c.slug}`} className="block py-1.5 text-mist hover:text-frost">{c.name}</Link></li>)}</ul></nav>
          <nav aria-label="Информация"><p className="font-medium">Информация</p><ul className="mt-3">{[["/delivery", "Доставка и връщане"], ["/terms", "Общи условия"], ["/privacy", "Поверителност"], ["/contact", "Контакти"]].map(([h, l]) => <li key={h}><Link href={h} className="block py-1.5 text-mist hover:text-frost">{l}</Link></li>)}</ul></nav>
        </div>
      </footer>
    </CartProvider>
  );
}
