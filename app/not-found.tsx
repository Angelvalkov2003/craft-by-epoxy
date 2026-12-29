import Link from "next/link";
import { DROP } from "@/components/icons";
export const metadata = { title: "Няма такава страница" };
export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center px-6 py-24 text-center"><div>
      <svg viewBox="0 0 100 120" width="84" className="mx-auto" aria-hidden="true"><path d={DROP} fill="#061628" stroke="#9fc1d3" strokeWidth="1.5" /><path d="M14 88q18-8 36 0t36 0c-3 17-17 28-36 28S17 105 14 88Z" fill="#0873db" /></svg>
      <h1 className="mt-8 text-4xl">Тук няма нищо излято</h1><p className="mx-auto mt-4 max-w-sm text-lg text-mist">Страницата е преместена или адресът е грешен.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/shop" className="btn btn-main">Към магазина</Link><Link href="/" className="btn btn-line">Начало</Link></div>
    </div></main>
  );
}
