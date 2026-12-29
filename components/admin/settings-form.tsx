"use client";
import { saveSettings } from "@/app/actions/admin";
import type { Settings } from "@/lib/types";
import { Field } from "../field";
import { useForm } from "../use-form";
import { Message } from "./ui";
const money = (c: number | null) => (c === null ? "" : (c / 100).toFixed(2).replace(".", ","));
export function SettingsForm({ s }: { s: Settings }) {
  const { state, pending, onSubmit } = useForm(saveSettings);
  const e = state?.fields ?? {};
  return <form onSubmit={onSubmit} noValidate className="space-y-6">
    <section className="panel grid gap-5 p-6 sm:grid-cols-3"><h2 className="text-lg sm:col-span-3">Доставка</h2><Field label="До офис, €" name="shipping_office_cents" inputMode="decimal" defaultValue={money(s.shipping_office_cents)} error={e.shipping_office_cents} /><Field label="До адрес, €" name="shipping_address_cents" inputMode="decimal" defaultValue={money(s.shipping_address_cents)} error={e.shipping_address_cents} /><Field label="Безплатна от, €" name="free_shipping_cents" inputMode="decimal" defaultValue={money(s.free_shipping_cents)} error={e.free_shipping_cents} hint="Празно: няма безплатна." /></section>
    <section className="panel grid gap-5 p-6 sm:grid-cols-2"><h2 className="text-lg sm:col-span-2">Контакти</h2><Field label="Имейл в сайта" name="contact_email" type="email" defaultValue={s.contact_email} error={e.contact_email} /><Field label="Телефон" name="contact_phone" type="tel" defaultValue={s.contact_phone} error={e.contact_phone} /><Field label="Instagram" name="instagram_url" type="url" defaultValue={s.instagram_url} error={e.instagram_url} className="sm:col-span-2" /><Field label="Съобщение в горната лента" name="announcement" maxLength={160} defaultValue={s.announcement} error={e.announcement} hint="Празно: лентата не се показва." className="sm:col-span-2" /></section>
    <Message value={state ? { text: state.error ?? "Настройките са записани.", bad: !!state.error } : null} /><button className="btn btn-main" disabled={pending}>{pending ? "Записваме…" : "Запази"}</button></form>;
}
