import { expect, test } from "vitest";
import { afPoints, nearest } from "./af";

test("a 15 × 9 lattice with a 5 × 3 cross-type centre", () => {
  const pts = afPoints(15, 9);
  expect(pts).toHaveLength(135);
  expect(pts.filter((p) => p.cross)).toHaveLength(15);
  const mid = pts[nearest(pts, 0.5, 0.5)]!;
  expect(mid).toEqual({ x: 0.5, y: 0.5, cross: true });
  expect(pts[0]!.cross).toBe(false);
});

test("nearest picks the corners and the centre", () => {
  const pts = afPoints(15, 9);
  expect(nearest(pts, 0, 0)).toBe(0);
  expect(nearest(pts, 1, 1)).toBe(134);
  expect(nearest(pts, 1, 0)).toBe(14);
  expect(nearest(pts, 0.5, 0.5)).toBe(67);
});
