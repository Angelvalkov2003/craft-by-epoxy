// Лоудинг: логото се прави като изделие. Рингът се затваря, парчетата се сглобяват сурови,
// шевовете се сплавят, полирането връща цвета и готовото лого каца в менюто.
// Пуска се от скрипта в app/layout.tsx, а анимациите са в globals.css (.intro-*).
type Point = [number, number];

const SEEDS: Point[] = [
  [51, 47],
  ...ring(6, 21, 0.35),
  ...ring(11, 41, 0.1),
];
function ring(count: number, radius: number, turn: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + turn + 0.28 * Math.sin(i * 7.3)) / count) * Math.PI * 2;
    const r = radius + 4.5 * Math.sin(i * 4.1 + count);
    return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
  });
}

/** Парчето около една точка: кръгът, отрязан по средата към всяка друга точка. */
function shard(seed: Point): Point[] {
  let shape: Point[] = Array.from({ length: 48 }, (_, i) => [50 + 50 * Math.cos((i / 24) * Math.PI), 50 + 50 * Math.sin((i / 24) * Math.PI)]);
  for (const other of SEEDS) {
    if (other === seed) continue;
    const [nx, ny] = [other[0] - seed[0], other[1] - seed[1]];
    const side = ([x, y]: Point) => (x - (seed[0] + other[0]) / 2) * nx + (y - (seed[1] + other[1]) / 2) * ny;
    shape = shape.flatMap((p, i) => {
      const q = shape[(i + 1) % shape.length];
      const [a, b] = [side(p), side(q)];
      const out: Point[] = a <= 0 ? [p] : [];
      if (a * b < 0) out.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
      return out;
    });
  }
  return shape;
}

const n = (v: number) => +v.toFixed(1);
const SHARDS = SEEDS.map((seed, i) => {
  const shape = shard(seed);
  const [dx, dy] = [seed[0] - 50, seed[1] - 50];
  return {
    line: `M${shape.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`,
    style: {
      clipPath: `polygon(${shape.map(([x, y]) => `${n(x)}% ${n(y)}%`).join(",")})`,
      transformOrigin: `${n(seed[0])}% ${n(seed[1])}%`,
      animationDelay: `${Math.round((i * 0.47) / SEEDS.length * 1000)}ms`,
      "--x": `${n(dx * 1.5)}%`, "--y": `${n(dy * 1.5 - 8)}%`, "--r": `${Math.round(70 * Math.sin(i * 2.7 + 1))}deg`,
    } as React.CSSProperties,
  };
});

export function Intro() {
  return (
    <div className="intro-stage" aria-hidden="true">
      <div className="intro-bg" />
      <div className="intro-disc">
        <div className="intro-halo" />
        {SHARDS.map((s) => <div key={s.line} className="intro-shard" style={s.style} />)}
        <svg className="intro-seams" viewBox="0 0 100 100" fill="none" stroke="#1da3f7">
          <path d={SHARDS.map((s) => s.line).join("")} strokeWidth="2.2" opacity=".28" />
          <path d={SHARDS.map((s) => s.line).join("")} stroke="#bfe6ff" strokeWidth=".45" />
        </svg>
        <div className="intro-round"><div className="intro-polish"><div className="intro-hold"><div className="intro-done" /></div><div className="intro-shine" /></div></div>
        <svg className="intro-ring" viewBox="0 0 100 100" fill="none">
          <defs><linearGradient id="intro-steel" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset=".3" stopColor="#5b6873" /><stop offset=".55" stopColor="#d8e8ee" /><stop offset=".8" stopColor="#3e4852" /><stop offset="1" stopColor="#f2f8fb" /></linearGradient></defs>
          <circle className="intro-cut" cx="50" cy="50" r="49.4" pathLength="1" stroke="url(#intro-steel)" strokeWidth="1.3" />
          <g className="intro-spark"><circle cx="99.4" cy="50" r="3.4" fill="#1da3f7" opacity=".35" /><circle cx="99.4" cy="50" r="1.3" fill="#fff" /></g>
        </svg>
      </div>
    </div>
  );
}
