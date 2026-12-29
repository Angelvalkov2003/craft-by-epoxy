import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/nav";
import { isAdmin } from "@/lib/session";
export const metadata: Metadata = { title: { default: "Админ", template: "%s | Админ" }, robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) return <main className="flex flex-1 flex-col">{children}</main>;
  return <div className="flex-1 lg:grid lg:grid-cols-[240px_1fr]"><AdminNav /><main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12"><div className="mx-auto max-w-5xl">{children}</div></main></div>;
}
