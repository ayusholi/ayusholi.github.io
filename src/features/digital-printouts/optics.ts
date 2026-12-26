// Lens maths: the stops on the aperture ring, the iris opening (the viewer's too) and the
// blade outlines extruded in 3D. Pure, so the numbers are tested.
export type Pt = [number, number];

/** The full stops engraved on the aperture ring: each lets in half the light of the one before. */
export const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16] as const;

/** The opening: a regular n-gon of radius r (0..1). The blades swing as they close, so it turns too. */
export function irisPolygon(n: number, r: number): Pt[] {
  const turn = ((1 - r) * 40 * Math.PI) / 180;
  return Array.from({ length: n }, (_, i) => {
    const a = turn + (i / n) * Math.PI * 2 - Math.PI / 2;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
}

/** The iris as a CSS clip-path: r (0..1) of the way open, R px wide at full aperture, centred on (cx, cy). */
export const irisClip = (r: number, cx: number, cy: number, R: number) =>
  `polygon(${irisPolygon(7, r).map(([x, y]) => `${(cx + x * R).toFixed(1)}px ${(cy + y * R).toFixed(1)}px`).join(",")})`;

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
