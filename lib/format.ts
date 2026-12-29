export const euro = (cents: number) => `${Math.trunc(cents / 100).toString().replace(/\B(?=(\d{3})+$)/g, "\u00a0")},${String(Math.abs(cents % 100)).padStart(2, "0")}\u00a0€`;

const fmt = new Intl.DateTimeFormat("bg-BG", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Sofia" });
export const dateTime = (iso: string) => fmt.format(new Date(iso));

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const MAP: Record<string, string> = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sht", ъ: "a", ь: "y", ю: "yu", я: "ya" };
export const slugify = (s: string) =>
  [...s.toLowerCase()].map((c) => MAP[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
