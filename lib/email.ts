import "server-only";
import { env, localBackend, siteUrl } from "./env";
import { euro } from "./format";
import { must, adminDb } from "./supabase";
import type { Inquiry, Order, OrderItem } from "./types";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const row = (a: string, b: string) => `<tr><td style="padding:8px 0;color:#9fc1d3;vertical-align:top">${esc(a)}</td><td style="padding:8px 0;text-align:right">${esc(b)}</td></tr>`;

function layout(title: string, body: string, link?: { href: string; label: string }) {
  return `<!doctype html><html lang="bg"><body style="margin:0;background:#020305;font-family:Arial,sans-serif;color:#d8e8ee">
<table role="presentation" width="100%"><tr><td align="center" style="padding:32px 16px"><table role="presentation" width="100%" style="max-width:560px;background:#061628;border-radius:16px"><tr><td style="padding:32px">
<p style="margin:0 0 24px;color:#1da3f7;font-weight:bold">craft.by.epoxy</p><h1 style="margin:0 0 16px;font-size:24px;line-height:1.3">${esc(title)}</h1>${body}
${link ? `<p style="margin:28px 0 0"><a href="${esc(link.href)}" style="display:inline-block;background:#0873db;color:#fff;padding:14px 22px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(link.label)}</a></p>` : ""}
</td></tr></table></td></tr></table></body></html>`;
}

async function send(to: string, subject: string, html: string, replyTo?: string) {
  const res = await fetch(`${localBackend ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: { authorization: `Bearer ${env("RESEND_API_KEY")}`, "content-type": "application/json" },
    body: JSON.stringify({ from: env("RESEND_FROM_EMAIL"), to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(`${to}: ${json.message ?? res.status}`);
  }
}

async function record(table: "orders" | "inquiries", id: string, jobs: Promise<void>[]) {
  const failed = (await Promise.allSettled(jobs)).flatMap((r) => (r.status === "rejected" ? [String(r.reason?.message ?? r.reason)] : []));
  const { error } = await adminDb().from(table).update({ email_error: failed.join(" | ").slice(0, 500) || null }).eq("id", id);
  if (error) console.error("Неуспешен запис на имейл статус:", error.message);
}

const itemsTable = (o: Order, items: OrderItem[]) =>
  `<table role="presentation" width="100%" style="border-collapse:collapse;font-size:15px">${items
    .map((i) => row([`${i.quantity} × ${i.name}`, i.variant_name, i.personalization && `„${i.personalization}“`].filter(Boolean).join(", "), euro(i.unit_price_cents * i.quantity)))
    .join("")}${row("Доставка", o.shipping_cents ? euro(o.shipping_cents) : "Безплатна")}${row("Общо", euro(o.total_cents))}</table>`;

export async function loadOrder(id: string) {
  const [order, items] = await Promise.all([
    must<Order>(adminDb().from("orders").select("*").eq("id", id).single()),
    must<OrderItem[]>(adminDb().from("order_items").select("*").eq("order_id", id)),
  ]);
  return { order, items };
}

export async function emailNewOrder(id: string) {
  const { order: o, items } = await loadOrder(id);
  const place = `${o.courier === "econt" ? "Еконт" : "Спиди"}, ${o.delivery_type === "office" ? "офис" : "адрес"}: ${o.city}, ${o.address}`;
  await record("orders", id, [
    send(o.email, `Получихме поръчка №${o.number}`, layout("Благодарим ти за поръчката!",
      `<p style="line-height:1.6">Поръчка №${o.number} е при нас. Ще ти се обадим, за да я потвърдим. Плащаш при получаване.</p>${itemsTable(o, items)}<p style="line-height:1.6;color:#9fc1d3">${esc(place)}</p>`,
      { href: `${siteUrl}/order/${o.access_token}`, label: "Виж поръчката" })),
    (async () => send(env("CONTACT_EMAIL"), `Нова поръчка №${o.number} за ${euro(o.total_cents)}`, layout(`Нова поръчка №${o.number}`,
      `<p style="line-height:1.6">${esc(o.customer_name)}, ${esc(o.phone)}, ${esc(o.email)}<br>${esc(place)}</p>${o.note ? `<p>Бележка: ${esc(o.note)}</p>` : ""}${itemsTable(o, items)}`,
      { href: `${siteUrl}/admin/orders/${o.id}`, label: "Отвори в админа" }), o.email))(),
  ]);
}

export async function emailShipped(id: string) {
  const { order: o, items } = await loadOrder(id);
  await record("orders", id, [
    send(o.email, `Поръчка №${o.number} пътува към теб`, layout("Поръчката ти пътува",
      `<p style="line-height:1.6">Предадохме поръчка №${o.number} на ${o.courier === "econt" ? "Еконт" : "Спиди"}. При получаване плащаш ${euro(o.total_cents)}.</p>${itemsTable(o, items)}`,
      { href: `${siteUrl}/order/${o.access_token}`, label: "Виж поръчката" })),
  ]);
}

export async function emailInquiry(q: Inquiry) {
  const facts = [["Вид", q.kind], ["Цветове", q.colors], ["Размер", q.size], ["Повод", q.occasion], ["Бюджет", q.budget], ["Телефон", q.phone], ["Снимки", q.images.length ? String(q.images.length) : ""]];
  await record("inquiries", q.id, [
    (async () => send(env("CONTACT_EMAIL"), `Запитване от ${q.name}: ${q.kind}`, layout(`Запитване от ${q.name}`,
      `<p style="line-height:1.6;white-space:pre-line">${esc(q.message)}</p><table role="presentation" width="100%">${facts.filter(([, v]) => v).map(([a, b]) => row(a, b)).join("")}</table>`,
      { href: `${siteUrl}/admin/inquiries`, label: "Отвори в админа" }), q.email))(),
  ]);
}
