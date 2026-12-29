import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";
import { requireAdmin } from "@/lib/session";
import { adminDb, must } from "@/lib/supabase";
import type { Settings } from "@/lib/types";
export const metadata: Metadata = { title: "Настройки" };
export default async function SettingsPage() {
  await requireAdmin();
  return <><h1 className="mb-6 text-3xl">Настройки</h1><SettingsForm s={await must<Settings>(adminDb().from("settings").select("*").eq("id", 1).single())} /></>;
}
