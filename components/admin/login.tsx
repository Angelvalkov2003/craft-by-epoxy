"use client";
import Image from "next/image";
import { login } from "@/app/actions/admin";
import { Field } from "../field";
import { useForm } from "../use-form";
export function Login({ missing }: { missing: string[] }) {
  const { state, pending, onSubmit } = useForm(login);
  return <div className="grid flex-1 place-items-center px-5 py-16"><form onSubmit={onSubmit} className="w-full max-w-sm"><Image src="/images/logo.png" alt="craft.by.epoxy" width={112} height={112} preload className="mx-auto rounded-full" /><h1 className="mb-8 mt-6 text-center text-2xl">Вход в админа</h1>{missing.length > 0 && <div className="mb-6 rounded-2xl bg-[#3a1015] p-5 text-[#ffd3d3]"><p>Сайтът още не е настроен. Във Vercel липсват:</p><ul className="my-3 break-all text-sm">{missing.map((n) => <li key={n}>{n}</li>)}</ul><p>Добави ги в Settings → Environment Variables и пусни Redeploy.</p></div>}<Field label="Парола" name="password" type="password" autoComplete="current-password" required autoFocus error={state?.error} /><button className="btn btn-main mt-5 w-full" disabled={pending}>{pending ? "Проверяваме…" : "Влез"}</button></form></div>;
}
