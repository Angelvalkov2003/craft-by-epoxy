export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return <article className="wrap max-w-3xl! pt-10 md:pt-16"><h1 className="text-4xl font-light! md:text-5xl">{title}</h1><div className="prose-shop mt-8 text-lg">{children}</div></article>;
}
