export const RESINS: { name: string; colors: [string, string, string] }[] = [
  { name: "Сапфир", colors: ["#03112b", "#0873db", "#1da3f7"] },
  { name: "Изумруд", colors: ["#02201a", "#0c7a58", "#3fc598"] },
  { name: "Рубин", colors: ["#22040b", "#a3122f", "#ec4a63"] },
  { name: "Кехлибар", colors: ["#241002", "#b2590a", "#f5b041"] },
  { name: "Перла", colors: ["#3c4a55", "#a9bbc5", "#f4f8fa"] },
];

/** Боядисва .btn-main в избрания цвят. Текстът става бял или тъмен според това кое се чете по-добре (поне 4,5:1). */
export function tint(hex: string | null | undefined) {
  if (!hex || !/^#[0-9a-f]{6}$/i.test(hex)) return undefined;
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return { "--btn": hex, "--btn-ink": 1.05 / (light + 0.05) >= 4.5 ? "#fff" : "#020305" } as React.CSSProperties;
}
