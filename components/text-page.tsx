import { Split } from "./split";

export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return <article className="wrap max-w-3xl! pt-10 md:pt-16"><h1 className="text-[clamp(1.5rem,7.6vw,2.25rem)] font-light! md:text-5xl"><Split>{title}</Split></h1><div className="prose-shop mt-8 text-lg">{children}</div></article>;
}
