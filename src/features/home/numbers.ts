// Where the homepage's background digits sit, and how they answer the pointer.

export type Digit = { x: number; y: number; n: number; phase: number };

/** A grid 44 by 40 px apart, the same every time. */
export function digitGrid(w: number, h: number, seed = 7): Digit[] {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const out: Digit[] = [];
  for (let y = 20; y < h; y += 40) for (let x = 22; x < w; x += 44) out.push({ x, y, n: Math.floor(random() * 10), phase: random() * 7 });
  return out;
}

/** 1 at the pointer, under 0.02 from 190 px. */
export const swell = (dx: number, dy: number) => Math.exp(-(dx * dx + dy * dy) / 9000);

export const nearestDigits = (ds: Digit[], x: number, y: number, count = 6) =>
  ds.map((d, i) => ({ i, far: Math.hypot(d.x - x, d.y - y) })).sort((a, b) => a.far - b.far).slice(0, count).map((d) => d.i);

/** The power reserve after `steps` collections: full at 8. */
export const wound = (steps: number) => Math.min(1, Math.max(0, steps / 8));
