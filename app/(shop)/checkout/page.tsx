import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout";
export const metadata: Metadata = { title: "Поръчка", robots: { index: false } };
export default function Page() { return <CheckoutForm />; }
