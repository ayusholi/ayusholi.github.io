// The autofocus lattice: points laid out like a camera's AF array inside a 3:2
// frame, and which one locks on. Coordinates are 0..1 across and down the frame.
export type AfPoint = { x: number; y: number; cross: boolean };

/** cols × rows points, evenly inset. The central block (a third of each way, rounded up to odd) is cross-type. */
export function afPoints(cols: number, rows: number): AfPoint[] {
  const cc = Math.ceil(cols / 3) | 1, cr = Math.ceil(rows / 3) | 1;
  const c0 = (cols - cc) / 2, r0 = (rows - cr) / 2;
  const pts: AfPoint[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      pts.push({ x: (c + 0.5) / cols, y: (r + 0.5) / rows, cross: c >= c0 && c < c0 + cc && r >= r0 && r < r0 + cr });
  return pts;
}

/** Index of the point nearest (x, y), with x stretched by the frame's aspect so distance is real distance. */
export function nearest(points: AfPoint[], x: number, y: number, aspect = 1.5) {
  let best = 0, bd = Infinity;
  points.forEach((p, i) => {
    const d = ((p.x - x) * aspect) ** 2 + (p.y - y) ** 2;
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
