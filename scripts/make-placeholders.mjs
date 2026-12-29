// Рисува примерните изображения за продуктите без снимка. Пуска се ръчно при нужда.
import sharp from "sharp";
const W = 960, H = 1200, OUT = "public/images/demo";
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + s * 1274126177; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const sm = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); };
const fbm = (x, y, s) => { let a = 0.5, r = 0; for (let o = 0; o < 5; o++) { r += a * noise(x, y, s + o); x = x * 2.03 + 7; y = y * 2.03 + 3; a *= 0.5; } return r; };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const ramp = (stops, t) => { t = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1); const i = Math.floor(t); return stops[i].map((c, k) => mix(c, stops[i + 1][k], sm(t - i))); };
function resin(colors, seed, scale = 3) {
  const st = colors.map(hex), b = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x / W) * scale, v = (y / W) * scale;
    const q = fbm(u, v, seed), r = fbm(u + 4 * q, v + 4 * q + 1.7, seed + 9), f = fbm(u + 3.2 * r, v + 2.4 * q, seed + 21);
    const vein = Math.pow(1 - Math.min(1, Math.abs(f - 0.5) * 16), 3) * 0.5;
    const c = ramp(st, (f - 0.22) * 1.75), l = 0.8 + r * 0.45;
    for (let k = 0; k < 3; k++) b[(y * W + x) * 3 + k] = Math.min(255, mix(c[k] * l, 235, vein));
  }
  return sharp(b, { raw: { width: W, height: H, channels: 3 } });
}
const svg = (s) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${s}</svg>`);
const T = (t, y, size) => `<text x="480" y="${y}" font-family="Arial Black, Arial" font-weight="900" font-size="${size}" text-anchor="middle">${t}</text>`;
const rr = (x, y, w, h, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const items = {
  home: [["#04231c", "#0b6b4f", "#2fb589", "#0a3f33"], T("HOME", 660, 250)],
  name: [["#1b0710", "#8d1537", "#e0557d", "#4b0a20"], T("Мария", 660, 240)],
  "bath-set": [["#04231c", "#0f5f4c", "#46b795", "#062e27"], `<path d="M300 470h40v-70h70v70h40q50 0 50 60v350q0 50-50 50H290q-50 0-50-50V530q0-60 60-60z"/>${rr(560, 620, 190, 310, 40)}`],
  "wine-holder": [["#260508", "#8f1420", "#d8434a", "#4a090f"], `<path fill-rule="evenodd" d="M170 470h620q40 0 40 45v60q0 45-40 45H170q-40 0-40-45v-60q0-45 40-45zM430 545a50 50 0 1 0 100 0a50 50 0 1 0-100 0zM205 545a32 32 0 1 0 64 0a32 32 0 1 0-64 0zM691 545a32 32 0 1 0 64 0a32 32 0 1 0-64 0z"/>`],
  coasters: [["#050a10", "#0651a5", "#1da3f7", "#0a2346", "#d8e8ee"], [[310, 430], [650, 430], [310, 770], [650, 770]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="150"/>`).join("")],
  tray: [["#0a1c33", "#0651a5", "#d8e8ee", "#4a79a5"], `<path fill-rule="evenodd" d="M210 380h540q90 0 90 90v260q0 90-90 90H210q-90 0-90-90V470q0-90 90-90zM155 520v160q0 20 20 20t20-20V520q0-20-20-20t-20 20zM765 520v160q0 20 20 20t20-20V520q0-20-20-20t-20 20z"/>`],
  table: [["#020305", "#0651a5", "#1da3f7", "#061628"], `<ellipse cx="480" cy="520" rx="350" ry="120"/>`, `<g fill="#2a323b"><path d="M250 590h22l-50 370h-18zM690 590h22l46 370h-18zM470 630h20v330h-20z"/></g>`],
  worktop: [["#101820", "#365371", "#d8e8ee", "#1e2936"], `<path d="M110 640L300 450h560L720 640z"/><path d="M110 650h610v50H110z"/><path d="M730 645L862 462v46L730 700z"/>`],
};
const bg = svg(`<defs><radialGradient id="g" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#16263a"/><stop offset="1" stop-color="#05090f"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>`);
await sharp(bg).metadata();
import { mkdirSync } from "node:fs";
mkdirSync(OUT, { recursive: true });
await Promise.all(Object.entries(items).map(async ([name, [colors, shape, under = ""]], i) => {
  const mask = await sharp(svg(`<g fill="#fff">${shape}</g>`)).png().toBuffer();
  const fill = await sharp(await resin(colors, 11 + i * 37).png().toBuffer()).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const shadow = await sharp(svg(`<g transform="translate(0 46)" fill="#000" fill-opacity=".75">${shape}</g>`)).blur(28).png().toBuffer();
  const rim = svg(`<g fill="none" stroke="#e8f4fb" stroke-opacity=".55" stroke-width="3">${shape}</g>`);
  const label = svg(`<text x="480" y="1130" font-family="Arial" font-size="30" fill="#9fc1d3" text-anchor="middle">Примерна снимка</text>`);
  await sharp(bg).composite([{ input: svg(under) }, { input: shadow }, { input: fill }, { input: rim }, { input: label }]).webp({ quality: 84 }).toFile(`${OUT}/${name}.webp`);
}));
