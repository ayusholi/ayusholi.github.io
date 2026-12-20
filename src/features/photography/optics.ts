// Lens maths for the page's aperture: f-numbers, the iris opening, and the
// blade outlines drawn in SVG and extruded in 3D. Pure, so the numbers are tested.
import { clamp01, smoother } from "@/features/home/stage";

export type Pt = [number, number];

/** The full stops engraved on the aperture ring: each lets in half the light of the one before. */
export const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16] as const;

/** Openness t (0 = stopped down to f/16, 1 = wide open at f/1.4) → f-number. Full stops are powers of √2. */
export const fAt = (t: number) => 2 ** ((8 - 7 * clamp01(t)) / 2);

/** The marked stop nearest an f-number (in stops, i.e. log space), as the ring would show it. */
export const stopLabel = (f: number) => {
  const best = STOPS.reduce((a, s) => (Math.abs(Math.log2(s / f)) < Math.abs(Math.log2(a / f)) ? s : a));
  return `f/${best}`;
};

/** Opening radius relative to wide open: the entrance pupil's diameter is focal length / N. */
export const openRadius = (f: number) => 1.4 / f;

/** The opening: a regular n-gon of radius r (0..1). The blades swing as they close, so it turns too. */
export function irisPolygon(n: number, r: number): Pt[] {
  const turn = ((1 - r) * 40 * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2 - Math.PI / 2;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
}

// Where the ray a + s·d (s > 0, |d| = 1) leaves the unit circle.
const toCircle = ([ax, ay]: Pt, [dx, dy]: Pt): Pt => {
  const b = ax * dx + ay * dy, s = -b + Math.sqrt(Math.max(0, b * b - (ax * ax + ay * ay) + 1));
  return [ax + s * dx, ay + s * dy];
};

/**
 * One outline per blade, inside the unit circle. Each blade's straight edge is one side of the
 * opening, carried on out to the housing, so together they tile the ring around the opening.
 */
export function irisBlades(n: number, r: number): Pt[][] {
  const v = irisPolygon(n, Math.max(r, 0.001));
  const exit = v.map((a, i) => {
    const b = v[(i + 1) % n]!, len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return toCircle(b, [(b[0] - a[0]) / len, (b[1] - a[1]) / len]);
  });
  return v.map((_, i) => {
    const prev = exit[(i - 1 + n) % n]!, next = exit[i]!;
    // the housing arc from where the previous edge leaves to where this one does
    const a0 = Math.atan2(prev[1], prev[0]);
    let a1 = Math.atan2(next[1], next[0]);
    if (a1 < a0) a1 += Math.PI * 2;
    const arc: Pt[] = [1, 2, 3].map((k) => { const a = a0 + ((a1 - a0) * k) / 4; return [Math.cos(a), Math.sin(a)]; });
    return [v[i]!, prev, ...arc, next, v[(i + 1) % n]!];
  });
}

/** SVG path data for a closed outline, scaled to radius R about (cx, cy). */
export const pathOf = (pts: Pt[], R = 1, cx = 0, cy = 0) =>
  pts.map(([x, y], i) => `${i ? "L" : "M"}${(cx + x * R).toFixed(2)} ${(cy + y * R).toFixed(2)}`).join("") + "Z";

/** Between frames the lens stops down and opens again as the next one centres: d is 0 (centred) … 0.5 (halfway). */
export const breathe = (d: number) => 1 - 0.55 * smoother(clamp01(d * 2));
