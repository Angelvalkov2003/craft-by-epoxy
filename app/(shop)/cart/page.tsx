import type { Metadata } from "next";
import { CartPage } from "@/components/checkout";
export const metadata: Metadata = { title: "Количка", robots: { index: false } };
export default function Page() { return <CartPage />; }
