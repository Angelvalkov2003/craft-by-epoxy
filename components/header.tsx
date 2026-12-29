"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CartButton } from "./cart";
import { CloseIcon, MenuIcon } from "./icons";

const NAV = [["/shop", "Магазин"], ["/custom", "По поръчка"], ["/about", "За нас"], ["/contact", "Контакти"]] as const;

export function Header({ announcement }: { announcement: string }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => { menu.current?.close(); }, [path]);
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" as const : undefined);

  return (
    <>
      {announcement && <p className="bg-deep px-5 py-2 text-center text-sm text-mist">{announcement}</p>}
      <header className="sticky top-0 z-40 border-b border-line bg-ink/95" style={{ viewTransitionName: "site-header" }}>
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3" aria-label="craft.by.epoxy, начало">
            <Image src="/images/logo.png" alt="" width={42} height={42} className="rounded-full" />
            <span className="font-display text-[0.95rem] tracking-tight">craft.by.epoxy</span>
          </Link>
          <nav aria-label="Основно меню" className="hidden md:block">
            <ul className="flex gap-1">{NAV.map(([href, label]) => (
              <li key={href}><Link href={href} aria-current={current(href)} className="rounded-full px-4 py-2.5 text-mist transition-colors hover:text-frost aria-[current=page]:bg-deep aria-[current=page]:text-frost">{label}</Link></li>
            ))}</ul>
          </nav>
          <div className="-mr-2 flex items-center">
            <CartButton />
            <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-deep md:hidden" aria-label="Отвори менюто" onClick={() => menu.current?.showModal()}><MenuIcon /></button>
          </div>
        </div>
      </header>
      <dialog ref={menu} className="drawer" aria-label="Меню" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="flex h-full flex-col px-6 py-4">
          <button type="button" className="-mr-2 grid size-11 place-items-center self-end rounded-full hover:bg-deep" aria-label="Затвори менюто" onClick={() => menu.current?.close()}><CloseIcon /></button>
          <nav aria-label="Мобилно меню"><ul className="mt-6">{NAV.map(([href, label]) => (
            <li key={href} className="border-b border-line"><Link href={href} aria-current={current(href)} className="block py-5 font-display text-2xl aria-[current=page]:text-glow">{label}</Link></li>
          ))}</ul></nav>
        </div>
      </dialog>
    </>
  );
}
