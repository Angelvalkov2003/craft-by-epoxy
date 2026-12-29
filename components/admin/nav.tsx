"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/admin";
const LINKS = [["/admin", "Табло"], ["/admin/orders", "Поръчки"], ["/admin/inquiries", "Запитвания"], ["/admin/products", "Продукти"], ["/admin/categories", "Категории"], ["/admin/settings", "Настройки"]];
export function AdminNav() {
  const path = usePathname();
  return (
    <aside className="sticky top-0 z-30 border-b border-line bg-pit lg:h-dvh lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between px-5 pt-3 lg:block lg:px-6 lg:pt-8"><p className="font-display">craft.by.epoxy</p><Link href="/" target="_blank" className="link py-2 text-sm lg:block">Виж сайта</Link></div>
      <nav aria-label="Админ меню" className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] lg:mt-5 lg:flex-col">
        {LINKS.map(([h, l]) => <Link key={h} href={h} aria-current={(h === "/admin" ? path === h : path.startsWith(h)) ? "page" : undefined} className="flex min-h-11 shrink-0 items-center rounded-xl px-3 text-mist hover:text-frost aria-[current=page]:bg-deep aria-[current=page]:text-frost">{l}</Link>)}
        <form action={logout} className="shrink-0"><button className="min-h-11 rounded-xl px-3 text-mist hover:text-frost">Изход</button></form>
      </nav>
    </aside>
  );
}
