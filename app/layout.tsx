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

// Лоудингът е при всяко отваряне на сайта, извън админа и без намалено движение. Между страниците не се показва. Докосване или клавиш го прескача.
// Чака картинките му най-много 2,5 секунди, а накрая праща логото точно върху това в менюто.
const intro = `(function(){try{
if(location.pathname.startsWith("/admin")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=document.documentElement.classList,s=document.documentElement.style,on=0,off=0,t0=performance.now();
function end(){if(off)return;off=1;c.remove("intro","intro-go","intro-out");dispatchEvent(new Event("intro-end"))}
function aim(){var l=document.querySelector("header img"),d=document.querySelector(".intro-disc");if(!l||!d)return;l=l.getBoundingClientRect();
s.setProperty("--fly-x",l.left+l.width*.492-innerWidth/2+"px");s.setProperty("--fly-y",l.top+l.height*.477-innerHeight/2+"px");s.setProperty("--fly-s",l.width*.925/d.offsetWidth)}
function go(){if(on||off)return;on=1;c.add("intro-go");setTimeout(aim,1550);setTimeout(function(){off||c.add("intro-out")},1850);setTimeout(end,2300)}
c.add("intro");
Promise.all(["raw","disc"].map(function(n){var i=new Image();i.src="/images/logo-"+n+".webp";return i.decode()})).then(function(){setTimeout(go,Math.max(0,380-(performance.now()-t0)))},end);
setTimeout(function(){on||end()},2500);
addEventListener("pointerdown",end,{once:true});addEventListener("keydown",end,{once:true});
}catch(e){document.documentElement.classList.remove("intro")}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bg" className={`${onest.variable} ${unbounded.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: intro }} /></head>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
