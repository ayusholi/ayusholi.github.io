// The hero's plate: broken into one piece per collection and mended with gold (kintsugi).
// A Voronoi break around evenly spread points, so any number of collections fits, with each
// crack bent once and shared by the two pieces beside it. Pure and seeded: the same plate every build.
export type Pt = [number, number];
export type Box = { x: number; y: number; w: number; h: number };
export type Piece = { d: string; box: Box; centre: Pt };

export const PLATE_R = 360;
const EDGE = PLATE_R + 60; // the break runs past the rim; the plate's circle trims it
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const n1 = (v: number) => String(Math.round(v * 10) / 10);
const line = (pts: Pt[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${n1(x)} ${n1(y)}`).join("");

/** Points spread evenly over the plate, like seeds in a sunflower. */
const sites = (n: number): Pt[] => Array.from({ length: n }, (_, i) => {
  const r = PLATE_R * 0.96 * Math.sqrt((i + 0.5) / n), a = i * GOLDEN + 0.6;
  return [r * Math.cos(a), r * Math.sin(a)];
});

/** The part of `poly` nearer to a than to b. */
const nearer = (poly: Pt[], a: Pt, b: Pt): Pt[] => {
  const side = (p: Pt) => (p[0] - (a[0] + b[0]) / 2) * (b[0] - a[0]) + (p[1] - (a[1] + b[1]) / 2) * (b[1] - a[1]);
  return poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length]!, dp = side(p), dq = side(q), out: Pt[] = dp <= 0 ? [p] : [];
    if (dp * dq < 0) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    return out;
  });
};

export function breakPlate(n: number): { pieces: Piece[]; seams: string[] } {
  let s = 77;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const at = sites(n), corners: Pt[] = [[-EDGE, -EDGE], [EDGE, -EDGE], [EDGE, EDGE], [-EDGE, EDGE]];
  const cells = at.map((a) => at.reduce((poly, b) => (a === b ? poly : nearer(poly, a, b)), corners));

  const cracks = new Map<string, Pt[]>();
  const name = (p: Pt) => p.map(Math.round).join();
  const crack = (a: Pt, b: Pt): Pt[] => {
    const back = cracks.get(`${name(b)}|${name(a)}`);
    if (back) return back.toReversed();
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, bends = Math.max(1, Math.round(len / 60));
    const pts: Pt[] = [a];
    for (let i = 1; i < bends; i++) {
      const t = i / bends, off = ((random() - 0.5) * 26) / len;
      pts.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * off, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * off]);
    }
    pts.push(b);
    cracks.set(`${name(a)}|${name(b)}`, pts);
    return pts;
  };

  const pieces = cells.map((cell, i): Piece => {
    const outline = cell.flatMap((p, k) => crack(p, cell[(k + 1) % cell.length]!).slice(0, -1));
    const [xs, ys] = [0, 1].map((k) => outline.map((p) => Math.max(-PLATE_R, Math.min(PLATE_R, p[k]!)))) as [number[], number[]];
    const x = Math.min(...xs), y = Math.min(...ys);
    return { d: `${line(outline)}Z`, box: { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }, centre: at[i]! };
  });
  return { pieces, seams: [...cracks.values()].map(line) };
}

/** Where to draw a photo so it covers `box`, centred on `focus` ("x% y%" of the photo) as far as it reaches. */
export function cover(box: Box, img: { width: number; height: number }, focus = "50% 50%"): Box {
  const k = Math.max(box.w / img.width, box.h / img.height), w = img.width * k, h = img.height * k;
  const [fx, fy] = focus.split(" ").map((v) => parseFloat(v) / 100) as [number, number];
  return { x: box.x - (w - box.w) * fx, y: box.y - (h - box.h) * fy, w, h };
}
