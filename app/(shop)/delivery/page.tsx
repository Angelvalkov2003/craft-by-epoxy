import type { Metadata } from "next";
import { TextPage } from "@/components/text-page";
import { getSettings } from "@/lib/catalog";
import { euro } from "@/lib/format";
export const metadata: Metadata = { title: "Доставка и връщане", alternates: { canonical: "/delivery" } };
export default async function Delivery() {
  const s = await getSettings();
  return (
    <TextPage title="Доставка и връщане">
      <h2>Доставка</h2>
      <ul><li>До офис на Еконт или Спиди: {euro(s.shipping_office_cents)}</li><li>До адрес: {euro(s.shipping_address_cents)}</li>{s.free_shipping_cents !== null && <li>Безплатна за поръчки от {euro(s.free_shipping_cents)}</li>}</ul>
      <p>Плащаш на куриера при получаване. Срокът за изработка е посочен при всяко изделие.</p>
      <h2>Връщане</h2>
      <p>Можеш да се откажеш от покупката до 14 дни след получаването, без да посочваш причина. Пиши ни, преди да изпратиш изделието обратно.</p>
      <p>Това не важи за изделия, направени по твоя поръчка или с персонализация, освен ако имат дефект.</p>
      <h2>Повредена пратка</h2>
      <p>Прегледай пратката пред куриера. Ако нещо е счупено, направи снимка и ни пиши.</p>
      <p>Адрес за връщане: <mark>[АДРЕС ЗА ВРЪЩАНЕ]</mark>. Разходите за връщане са за сметка на <mark>[КУПУВАЧА ИЛИ ТЪРГОВЕЦА]</mark>.</p>
    </TextPage>
  );
}
