import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const onest = Onest({ variable: "--font-onest", subsets: ["latin", "cyrillic"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "craft.by.epoxy | Ръчно изработени изделия от епоксидна смола", template: "%s | craft.by.epoxy" },
  description: "Шахове, надписи, изделия за банята и маси от епоксидна смола. Изработени на ръка, с персонализация по твой избор.",
  openGraph: { type: "website", locale: "bg_BG", siteName: "craft.by.epoxy" },
};
export const viewport: Viewport = { themeColor: "#020305", colorScheme: "dark" };

// Лоудингът е само при първо влизане в сесията, извън админа и без намалено движение.
const intro = `try{if(!sessionStorage.getItem("cbe-intro")&&!location.pathname.startsWith("/admin")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("cbe-intro","1");document.documentElement.classList.add("intro")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bg" className={`${onest.variable} ${unbounded.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: intro }} /></head>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
