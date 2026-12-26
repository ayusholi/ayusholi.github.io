// Kintsugi: broken things mended with gold. A crack that joins one part of the page to the next.
// Pure and seeded: the same cracks every build.
import type { Pt } from "./marks";

/** The box a crack is drawn in. The line runs past both ends, so a wider page can show more of it. */
export const SEAM = { w: 1440, h: 190 } as const;
const OVER = 2300, MID = 84;

const n1 = (v: number) => String(Math.round(v * 10) / 10);
const line = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");
const inside = (y: number) => Math.min(SEAM.h - 10, Math.max(10, y));
const rng = (seed: number) => { let s = seed * 7919 + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function crack(seed: number): { line: string; forks: string } {
  const random = rng(seed);
  let pts: Pt[] = [];
  for (let x = -10; x < OVER + 380; x += 230 + random() * 150) pts.push([x, MID + (random() - 0.5) * 52]);
  // break each length in two, off the straight, until the pieces are short
  for (let k = 0; k < 3; k++) pts = pts.flatMap((a, i) => {
    const b = pts[i + 1], len = b ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0;
    if (!b || len < 34) return [a];
    const t = 0.36 + random() * 0.28;
    return [a, [a[0] + (b[0] - a[0]) * t, inside(a[1] + (b[1] - a[1]) * t + (random() - 0.5) * len * 0.3)] as Pt];
  });
  let forks = "";
  for (let i = 4; i < pts.length - 4; i += 6 + Math.floor(random() * 6)) {
    // down only on the right: the titles are under the left
    let [x, y] = pts[i]!;
    const down = x > SEAM.w * 0.62 && random() > 0.35 ? 1 : -1, side = random() > 0.5 ? 1 : -1, fork: Pt[] = [[x, y]];
    for (let j = 0; j < (down > 0 ? 4 : 3); j++) { x += side * (6 + random() * 20); y += down * (6 + random() * 7); fork.push([x, inside(y)]); }
    forks += line(fork);
  }
  return { line: line(pts), forks };
}
