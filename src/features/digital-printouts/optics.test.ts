import { describe, expect, test } from "vitest";
import { STOPS, breathe, fAt, irisBlades, irisPolygon, openRadius, pathOf, stopLabel } from "./optics";

describe("optics", () => {
  test("openness maps f/16 … f/1.4", () => {
    expect(fAt(0)).toBeCloseTo(16, 5);
    expect(fAt(1)).toBeCloseTo(Math.SQRT2, 5);
    expect(fAt(-1)).toBe(fAt(0));
    expect(stopLabel(fAt(1))).toBe("f/1.4");
    expect(stopLabel(fAt(0))).toBe("f/16");
    expect(stopLabel(3)).toBe("f/2.8");
  });

  test("each full stop halves the light (area ∝ radius²)", () => {
    for (let k = 1; k < 8; k++) expect((openRadius(fAt(1 - (k - 1) / 7)) / openRadius(fAt(1 - k / 7))) ** 2).toBeCloseTo(2, 9);
    // the engraved numbers are rounded (11 is really 11.3), so they're only within 6%
    for (let i = 1; i < STOPS.length; i++) expect(Math.abs((openRadius(STOPS[i - 1]!) / openRadius(STOPS[i]!)) ** 2 - 2) / 2).toBeLessThan(0.06);
  });

  test("the opening is a regular n-gon of radius r", () => {
    const pts = irisPolygon(7, 0.6);
    expect(pts).toHaveLength(7);
    for (const [x, y] of pts) expect(Math.hypot(x, y)).toBeCloseTo(0.6, 9);
  });

  test("blades start on the opening and end on the housing", () => {
    const blades = irisBlades(7, 0.4);
    expect(blades).toHaveLength(7);
    for (const b of blades) {
      expect(Math.hypot(...b[0]!)).toBeCloseTo(0.4, 9);
      for (const p of b.slice(1, -1)) expect(Math.hypot(...p)).toBeCloseTo(1, 6);
    }
    expect(() => irisBlades(7, 0)).not.toThrow();
    expect(pathOf(blades[0]!, 10, 50, 50)).toMatch(/^M[\d.]+ [\d.]+(L[\d.-]+ [\d.-]+)+Z$/);
  });

  test("the lens breathes: open on a frame, stopped down between", () => {
    expect(breathe(0)).toBe(1);
    expect(breathe(0.5)).toBeCloseTo(0.45, 9);
    expect(breathe(0.2)).toBeGreaterThan(breathe(0.4));
  });
});
