// The drawings, one per collection: flat vectors, each in a 210 x 210 box around 0,0.
// They are built as SVG text and drawn once in a sprite (MarkSprite), then reused at any size.
// Colours come from the page: --mark (body), --cut (the lines cut into it), --accent, --wood.
import type { Mark } from "@/lib/content/content-types";

const C = "var(--mark)", K = "var(--cut)", A = "var(--accent)", WOOD = "var(--wood)";
export type Pt = [number, number];
type Ink = { c: string; k: string; a: string };
export const INK: Ink = { c: C, k: K, a: A };
const FLIP: Ink = { c: A, k: C, a: K };

const n1 = (v: number) => String(Math.round(v * 10) / 10);
const line = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");
const times = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
const deg = (rad: number) => (rad * 180) / Math.PI;
export const place = (x: number, y: number, inner: string, scale = 1, turn = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn)}) scale(${scale})">${inner}</g>`;
const stroke = (d: string, colour: string, width: number) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${n1(width)}"/>`;

// ---------- flowers ----------
/** Cherry blossom: five notched petals. */
export const cherry = (r: number, { c, k, a }: Ink) => {
  const p = (v: number) => n1(v * r);
  const petal = `M0 0C${p(-0.5)} ${p(-0.22)} ${p(-0.52)} ${p(-0.8)} ${p(-0.17)} ${p(-1)}L0 ${p(-0.85)}L${p(0.17)} ${p(-1)}C${p(0.52)} ${p(-0.8)} ${p(0.5)} ${p(-0.22)} 0 0Z`;
  return `<g fill="${c}" stroke="${k}" stroke-width="${p(0.045)}">${times(5, (i) => `<path d="${petal}" transform="rotate(${i * 72})"/>`)}</g>`
    // stamens: a line and a dot, the dot a rounded cap
    + `<g stroke="${a}" stroke-linecap="round">${times(10, (i) => { const l = i % 2 ? 0.3 : 0.42; return `<path transform="rotate(${i * 36 + 18})" d="M0 0V${p(-l)}" stroke-width="${p(0.035)}"/><path transform="rotate(${i * 36 + 18})" d="M0 ${p(-l)}v.01" stroke-width="${p(0.1)}"/>`; })}</g><circle r="${p(0.09)}" fill="${a}"/>`;
};
const chrysanthemum = (r: number, { c, k, a }: Ink) => {
  const ring = (R: number, off: number) => times(16, (i) => `<path transform="rotate(${(i + off) * 22.5})" d="M0 0C${n1(-R * 0.2)} ${n1(-R / 2)} ${n1(-R * 0.22)} ${n1(-R)} 0 ${n1(-R)}C${n1(R * 0.22)} ${n1(-R)} ${n1(R * 0.2)} ${n1(-R / 2)} 0 0Z"/>`);
  return `<g fill="${c}" stroke="${k}" stroke-width="${n1(r * 0.03)}">${ring(r, 0)}${ring(r * 0.72, 0.5)}${ring(r * 0.44, 0)}</g><circle r="${n1(r * 0.14)}" fill="${a}"/>`;
};

// ---------- a ribbon along a spine: the koi, the dragon and the branches ----------
type Rib = { p: Pt; t: Pt; n: Pt; w: number; L: Pt; R: Pt };
const ribbon = (spine: (t: number) => Pt, width: (t: number) => number, n: number): Rib[] => {
  const pts = Array.from({ length: n + 1 }, (_, i) => spine(i / n));
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(n, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m: Pt = [-t[1], t[0]], w = width(i / n);
    return { p, t, n: m, w, L: [p[0] + m[0] * w, p[1] + m[1] * w], R: [p[0] - m[0] * w, p[1] - m[1] * w] };
  });
};
const outline = (r: Rib[]) => `${line([...r.map((q) => q.L), ...r.map((q) => q.R).reverse()])}Z`;
const heading = (q: Rib) => deg(Math.atan2(q.t[1], q.t[0]));

export const branch = (pts: Pt[], w: number) => {
  const n = pts.length - 1, at = (i: number) => pts[Math.max(0, Math.min(n, i))]!;
  const curve = (t: number): Pt => { // Catmull-Rom through the points
    const i = Math.min(n - 1, Math.floor(t * n)), u = t * n - i, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const v = (z: 0 | 1) => 0.5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * u * u + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * u ** 3);
    return [v(0), v(1)];
  };
  return `<path d="${outline(ribbon(curve, (t) => w * (1 - t * 0.86) * (1 + 0.16 * Math.sin(t * 37)), 40))}" fill="${WOOD}"/>`;
};

export const koi = (id: string) => {
  const r = ribbon(
    (t) => [Math.sin(t * 4.1 + 0.4) * 13 * (t * 0.9 + 0.25), -86 + t * 146],
    (t) => (t < 0.16 ? 21 * Math.sqrt(Math.min(1, (t + 0.012) / 0.17)) : 21 + 3 * Math.sin((t - 0.16) * 5) - Math.max(0, t - 0.3) * 28), 60);
  const on = (i: number, inner: string, side = 0) => { const q = r[i]!; return place(q.p[0] + q.n[0] * side * q.w, q.p[1] + q.n[1] * side * q.w, inner, 1, heading(q) - 90); };
  const fin = (m: 1 | -1) => `<g transform="scale(${m} 1)"><path d="M17-8C34-10 52 4 56 24C44 26 28 20 16 10Z" fill="${C}" stroke="${K}" stroke-width="2"/>${stroke("M20-2C32 2 42 10 48 20M19 3C28 7 35 12 41 20", K, 1.4)}</g>`;
  const fins = fin(1) + fin(-1), body = outline(r);
  const scales = times(10, (j) => (j % 2 ? [-0.32, 0.32] : [-0.62, 0, 0.62]).map((s) => on(18 + j * 4, `<path d="M-6 0C-6 7 6 7 6 0"/>`, s)).join(""));
  return `<clipPath id="${id}"><path d="${body}"/></clipPath>`
    + on(60, `<path d="M-3-6C-10 12-32 26-34 50C-20 46-8 38 0 22C10 40 22 44 38 42C30 24 10 14 4-6Z" fill="${C}" stroke="${K}" stroke-width="2"/>${stroke("M-6 14C-14 24-22 32-27 42M7 14C14 24 22 32 30 37", K, 1.4)}`)
    + on(22, fins) + on(40, `<g transform="scale(.5)">${fins}</g>`)
    + `<path d="${body}" fill="${C}" stroke="${K}" stroke-width="2"/>`
    + `<g clip-path="url(#${id})" fill="${A}"><path d="M-24-92C-4-104 24-90 22-70C16-56 2-64-6-58C-18-52-28-70-24-92Z"/><path d="M-10-36C8-46 34-30 30-8C22 8 10-4 0 2C-14 6-20-24-10-36Z"/><path d="M-36 14C-20 6-4 16-2 30C-6 46-24 42-34 40Z"/></g>`
    + `<g fill="none" stroke="${K}" stroke-width="1.3" opacity=".55">${scales}</g>`
    + on(7, `<circle cx="-13" cy="4" r="3" fill="${K}"/><circle cx="13" cy="4" r="3" fill="${K}"/>${stroke("M-9-14C-16-18-22-17-26-12M9-14C16-18 22-17 26-12", C, 2.2)}`);
};

// ---------- the dragon ----------
/** Faces left, neck joining at 0,0. */
const DRAGON_HEAD = `<g stroke-linejoin="round">
<path d="M14-18C30-36 48-34 64-46C58-30 46-26 40-18C54-22 66-18 78-24C70-10 54-8 44-4C56-4 62 2 74 2C62 12 44 10 30 12C38 16 42 22 52 24C38 32 20 26 6 20Z" fill="${A}"/>
<path d="M-18-24C-8-44 10-50 22-66C24-58 22-52 18-46C28-50 34-58 44-60C36-44 18-34-2-18Z" fill="${C}" stroke="${K}" stroke-width="1.6"/>
<path d="M10 14C-4 26-30 34-58 26C-66 24-68 16-60 14L-20 12Z" fill="${C}" stroke="${K}" stroke-width="1.6"/>
<path d="M-20 12L-58 15L-54 9L-20 4Z" fill="${A}"/>
<path d="M16-18C4-30-14-32-24-24C-30-28-38-26-40-19C-52-20-64-20-72-16C-80-20-88-12-84-4C-82 2-76 4-70 4L-66 12L-62 4L-54 4L-51 10L-47 3L-36 2L-33 8L-29 2C-22 4-18 8-16 16C-4 22 8 18 16 16Z" fill="${C}" stroke="${K}" stroke-width="1.6"/>
<path d="M-34-14C-28-20-18-19-14-12C-20-8-30-8-34-14Z" fill="${K}"/><circle cx="-24" cy="-13.5" r="3" fill="${A}"/>
<g fill="none" stroke="${K}" stroke-width="1.8"><path d="M-38-18C-28-26-16-24-10-14M-76-10C-72-14-68-10-71-6M-60-8C-54-4-46-4-42-8M-8-6C-4 0-4 6-8 12M0-10C5-2 5 6 1 14"/></g>
<path d="M-78-2C-96 6-92 24-108 26C-116 27-118 18-112 16M-66 4C-76 22-70 38-84 46" fill="none" stroke="${C}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M-40 28C-42 36-48 38-46 46C-38 44-34 36-28 30C-28 36-30 40-26 46C-18 42-16 34-14 26Z" fill="${A}"/></g>`;
const DRAGON_LEG = `<path d="M-14-6C-20 16-6 26 8 30L2 44C-2 50 4 54 8 48L14 40L16 54C16 60 23 60 23 53L22 40L32 48C37 51 41 45 36 41L26 32L38 30C44 29 43 22 37 22L22 22C10 18 6 8 12-6Z" fill="${C}" stroke="${K}" stroke-width="1.6"/><path d="M-14 6L-30 14L-14 16L-26 28L-6 24Z" fill="${A}"/>`;
/** A dragon along `spine`, tail first: N points, W its widest half-width, `brow` the side its brow is on. */
export const dragon = (spine: (t: number) => Pt, W: number, N: number, brow: 1 | -1) => {
  const r = ribbon(spine,
    (t) => W * (t < 0.55 ? 0.08 + 0.92 * (t / 0.55) ** 0.8 : 1 - 0.34 * ((t - 0.55) / 0.45) ** 1.4), N);
  const belly = r.map((q): Pt => [q.p[0] + q.n[0] * q.w * 0.45, q.p[1] + q.n[1] * q.w * 0.45]);
  // a flame of spikes down the back, all one path
  const spikes = times(Math.floor((N - 12) / 5), (j) => {
    const q = r[6 + j * 5]!, z = r[11 + j * 5]!, h = q.w * 0.62;
    return `${line([q.R, [q.R[0] - q.n[0] * h - q.t[0] * h * 0.7, q.R[1] - q.n[1] * h - q.t[1] * h * 0.7], z.R])}Z`;
  });
  const plates = times(Math.floor((N - 10) / 3), (j) => { const i = 8 + j * 3; return line([belly[i]!, r[i]!.L]); });
  const scales = times(Math.floor((N - 16) / 4), (j) => {
    const q = r[10 + j * 4]!, z = n1(q.w * 0.36), b = n1(q.w * 0.43);
    return (j % 2 ? [-0.18, 0.38] : [0.1, 0.62]).map((u) => place(q.p[0] - q.n[0] * q.w * u, q.p[1] - q.n[1] * q.w * u, `<path d="M0-${z}C-${b}-${z}-${b} ${z} 0 ${z}"/>`, 1, heading(q))).join("");
  });
  const leg = (i: number) => { const q = r[i]!; return place(q.L[0], q.L[1], DRAGON_LEG, q.w / 20, heading(q)); };
  const tail = r[0]!, neck = r[N]!, turn = heading(neck) + 180;
  return `<path d="${spikes}" fill="${A}"/>${leg(Math.round(N * 0.34))}${leg(Math.round(N * 0.74))}<path d="${outline(r)}" fill="${C}"/>`
    + `<g fill="none" stroke="${K}">${`<path d="${plates}${line(belly)}" stroke-width="${n1(W / 14)}"/>`}<g stroke-width="${n1(W * 0.057)}">${scales}</g></g>`
    + place(tail.p[0], tail.p[1], `<path d="M8 0C-6-4-14-20-34-20C-26-12-26-8-22-6C-34-8-42-2-50 4C-36 2-30 4-24 6C-32 10-34 16-34 24C-22 18-8 10 8 0Z" fill="${A}"/>`, W / 20, heading(tail))
    + `<g transform="translate(${n1(neck.p[0])} ${n1(neck.p[1])}) rotate(${n1(turn)}) scale(${(W / 19).toFixed(2)} ${((brow * W) / 19).toFixed(2)})">${DRAGON_HEAD}</g>`;
};

// ---------- the rest ----------
const lantern = () => {
  const ribs = times(8, (i) => { const y = -47 + i * 13, w = n1(26 + 27 * Math.sqrt(Math.max(0, 1 - ((y + 2) / 60) ** 2))); return `M-${w} ${y}Q0 ${y + 7} ${w} ${y}`; });
  return `<path d="M-26-60C-62-48-62 44-26 56H26C62 44 62-48 26-60Z" fill="${C}"/><g opacity=".75">${stroke(ribs, K, 1.8)}</g>`
    + `<path d="M-1.3-96H1.3V-72H26V-60H-26V-72H-1.3ZM-26 56H26V67H1.3V78H5L7 98H-7L-5 78H-1.3V67H-26Z" fill="${A}"/>`;
};
const kimono = () =>
  `<path d="M-20-78L-88-68V18H-46V92H46V18H88V-68L20-78L0-60Z" fill="${C}"/>${stroke("M-46-62V18M46-62V18", K, 2)}<path d="M-96-74H96V-70H-96Z" fill="${A}"/>`
  // the collar: the wearer's left side lies over the right
  + `<g fill="${A}" stroke="${K}" stroke-width="1.6"><path d="M-20-78L12-20L2-6L-30-76Z"/><path d="M20-78L-14 2H-28L8-72Z"/></g>`
  + `<path d="M-46 2H46V30H-46Z" fill="${A}"/>${stroke("M-46 16H46", K, 3)}${stroke("M8 30L2 92", K, 2)}`
  + stroke(times(3, (j) => times(j % 2 ? 7 : 8, (i) => `M${-46 + i * 11.5 + (j % 2 ? 5.75 : 0)} ${90 - j * 8}a5.7 5.7 0 0 1 11.5 0`)), K, 1.5)
  + ([[-68, -2, 12, 0], [-74, -36, 8, 20], [68, -24, 12, 30], [28, 52, 9, 0], [-28, 50, 7, 12]] as const).map(([x, y, r, q]) => place(x, y, cherry(r, FLIP), 1, q)).join("");
const teapot = () =>
  stroke("M-46-8C-58-92 58-92 46-8", C, 7)
  + `<path d="M-46 4C-70 0-72-30-92-34L-86-44C-62-42-58-18-42-14ZM-26-22H26C58-16 74 12 70 34C66 62 44 74 30 76H32V84H-32V76H-30C-44 74-66 62-70 34C-74 12-58-16-26-22ZM-30-22C-24-34 24-34 30-22Z" fill="${C}"/><circle cy="-37" r="6.5" fill="${A}"/>${stroke("M-34-20H34", K, 2.4)}`
  + `<g fill="${K}">${times(4, (j) => { const n = 11 - (j % 2); return times(n, (i) => `<circle cx="${n1((i - (n - 1) / 2) * (j > 2 ? 10.4 : 12))}" cy="${2 + j * 11}" r="2.3"/>`); })}</g>${stroke("M-66 48C-30 56 30 56 66 48", A, 3)}`;
const fan = () => {
  const at = (d: number, r: number): Pt => [Math.cos((d * Math.PI) / 180) * r, Math.sin((d * Math.PI) / 180) * r];
  const fold = (i: number) => -160 + i * 10, leaf = (i: number) => `${line([at(fold(i), 44), at(fold(i), 104), at(fold(i + 1), 104), at(fold(i + 1), 44)])}Z`;
  const [sx, sy] = at(-62, 76).map(n1);
  return `<path d="${times(14, leaf)}" fill="${C}"/><path d="${times(7, (i) => leaf(i * 2 + 1))}" fill="${K}" opacity=".16"/>`
    + stroke(times(14, (i) => line([at(fold(i) + 5, 8), at(fold(i) + 5, 46)])), A, 3) + `<circle cx="${sx}" cy="${sy}" r="19" fill="${A}"/>`
    + stroke(line([at(-160, 104), [0, 0], at(-20, 104)]), A, 4) + `<circle r="5" fill="${A}"/>`;
};
const temple = () => {
  const storey = (l: number, t: number, b: number) => `<path d="M${-l} ${t}H${l}V${b}H${-l}Z" fill="${C}"/>${stroke(times(5, (i) => `M${n1(-l + (2 * l * (i + 1)) / 6)} ${t + 6}V${b - 2}`), K, 1.8)}`;
  const roof = (y: number, w: number, h: number) => {
    const eave = n1(y - h * 0.42), p = (v: number) => n1(v * w), q = (v: number) => n1(y - h * v);
    return `<path d="M0 ${q(1)}C${p(0.3)} ${q(1)} ${p(0.5)} ${q(0.35)} ${w} ${eave}C${p(0.98)} ${q(0.1)} ${p(0.86)} ${y} ${p(0.8)} ${y}H${p(-0.8)}C${p(-0.86)} ${y} ${p(-0.98)} ${q(0.1)} ${-w} ${eave}C${p(-0.5)} ${q(0.35)} ${p(-0.3)} ${q(1)} 0 ${q(1)}Z" fill="${C}"/>`
      + stroke(`M${p(-0.76)} ${q(0.17)}H${p(0.76)}` + times(9, (i) => { const u = (i - 4) / 4; return `M${p(u * 0.24)} ${q(0.86 - Math.abs(u) * 0.12)}L${p(u * 0.66)} ${q(0.22)}`; }), K, 1.3);
  };
  return `<path d="M-2-98H2V-60H-2Z" fill="${C}"/>${stroke(times(4, (i) => `M${-5 - i} ${-92 + i * 6}H${5 + i}`), C, 2.4)}`
    + storey(24, -34, -10) + storey(32, 10, 38) + storey(40, 56, 92) + `<path d="M-9 68H9V90H-9Z" fill="${A}"/>` + roof(-32, 52, 30) + roof(12, 66, 28) + roof(58, 82, 30) + `<path d="M-58 90H58V98H-58Z" fill="${C}"/>`;
};
/** A woven diamond: which thread shows at column i, row j (both from the centre). */
const thread = (i: number, j: number): "c" | "a" | null => {
  const d = Math.abs(i) + Math.abs(j);
  if (d <= 1 || d === 7 || d === 10 || d === 11 || d === 16) return "c";
  return d === 4 || d === 5 || d >= 19 ? "a" : null;
};
const weave = () => (["c", "a"] as const).map((t) => `<path fill="${INK[t]}" d="${times(23, (r) => times(23, (q) => (thread(q - 11, r - 11) === t ? `M${q * 8 - 92} ${r * 8 - 92}h8.2v8.2h-8.2z` : "")))}"/>`).join("");

const MARKS: Record<Mark, () => string> = {
  lantern, kimono, teapot, temple, weave,
  dragon: () => dragon((t) => { const a = 1.35 + t * Math.PI * 2.04, R = 70 - t * 14; return [Math.cos(a) * R + 4, Math.sin(a) * R * 0.98 + 4 - t * 6]; }, 14, 150, 1),
  chrysanthemum: () => chrysanthemum(90, INK),
  fan: () => place(0, 46, fan(), 0.95),
  koi: () => place(-22, -4, koi("koi-a"), 0.82, 24) + place(48, 30, koi("koi-b"), 0.5, 205),
  bowl: () => `<path d="M-90-50H90C88 10 52 52 28 56H30L34 70H-34L-30 56H-28C-52 52-88 10-90-50Z" fill="${C}"/><path d="M-34-50L-24-24L-38-2L-18 20L-22 56M-24-24L10-14L34-32L46-50M10-14L18 16L4 34L12 56M18 16L60 4L82-12M-38-2L-78-8" fill="none" stroke="${A}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><g fill="${A}"><circle cx="18" cy="16" r="6"/><circle cx="-24" cy="-24" r="5"/></g>`,
  blossom: () => branch([[-98, 70], [-50, 40], [0, 34], [40, 0], [92, -20]], 7) + branch([[-20, 36], [-10, 0], [14, -40], [20, -84]], 4)
    + ([[8, -20, 36, 8], [58, -24, 28, 40], [-42, 20, 30, -12], [22, -70, 20, 22], [24, 38, 22, 60]] as const).map(([x, y, r, q]) => place(x, y, cherry(r, INK), 1, q)).join("") + `<circle cx="86" cy="-34" r="7" fill="${C}"/><circle cx="-76" cy="44" r="7" fill="${C}"/>`,
  sun: () => `<circle cy="-8" r="78" fill="${A}"/><rect x="-100" y="18" width="96" height="9" rx="4.5" fill="${K}"/><rect x="-20" y="32" width="110" height="9" rx="4.5" fill="${K}"/>`
    + place(-44, 44, chrysanthemum(30, INK)) + place(6, 62, chrysanthemum(24, INK)) + place(50, 46, cherry(24, INK), 1, 10),
};

/** One repeat of the woven band, 48 x 27: a row of diamonds in cloth. */
export const BAND = { w: 48, h: 27, d: (["c", "a"] as const).map((t) => times(9, (r) => times(16, (q) => {
  const d = Math.abs(q - 8) + Math.abs(r - 4), show = d <= 1 || d === 4 || d === 12 ? "c" : d === 2 || d === 7 || d === 8 ? "a" : null;
  return show === t ? `M${q * 3} ${r * 3}h3.1v3.1h-3.1z` : "";
}))) };

/** Every drawing in `names`, once each, as <symbol>s to <use>. */
export const symbols = (names: Mark[]) => [...new Set(names)].map((n) => `<symbol id="mark-${n}" viewBox="-105 -105 210 210">${MARKS[n]()}</symbol>`).join("");
