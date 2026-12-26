import { expect, test } from "vitest";
import { breakPlate, cover, PLATE_R } from "./plate";

test("one piece per collection, the same every time, each on the plate", () => {
  for (const n of [1, 2, 5, 12, 20]) {
    const { pieces } = breakPlate(n);
    expect(pieces).toHaveLength(n);
    expect(breakPlate(n).pieces).toEqual(pieces);
    for (const p of pieces) {
      expect(p.d).toMatch(/^M[-\d. ]+(L[-\d. ]+)+Z$/);
      expect(Math.hypot(...p.centre)).toBeLessThan(PLATE_R);
      expect(p.box.w).toBeGreaterThan(40);
      expect(p.box.h).toBeGreaterThan(40);
    }
  }
});

test("the pieces fill the plate with no gaps or overlaps", () => {
  const area = (d: string) => {
    const p = d.slice(1, -1).split("L").map((s) => s.split(" ").map(Number));
    return Math.abs(p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]!; return a + x! * v! - u! * y!; }, 0) / 2);
  };
  const total = breakPlate(12).pieces.reduce((a, p) => a + area(p.d), 0);
  expect(Math.abs(total / (2 * (PLATE_R + 60)) ** 2 - 1)).toBeLessThan(0.02);
});

test("a photo covers its piece at its own ratio, held to the focus", () => {
  const box = { x: 10, y: 20, w: 100, h: 100 };
  expect(cover(box, { width: 200, height: 100 })).toEqual({ x: -40, y: 20, w: 200, h: 100 });
  expect(cover(box, { width: 100, height: 200 }, "50% 100%")).toEqual({ x: 10, y: -80, w: 100, h: 200 });
});
