import { describe, expect, test } from "vitest";
import { STOPS, irisBlades, irisClip, irisPolygon } from "./optics";

describe("optics", () => {
  test("each full stop halves the light (area ∝ 1 / f-number²)", () => {
    // the engraved numbers are rounded (11 is really 11.3), so they're only within 6%
    for (let i = 1; i < STOPS.length; i++) expect(Math.abs((STOPS[i]! / STOPS[i - 1]!) ** 2 - 2) / 2).toBeLessThan(0.06);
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
  });

  test("the iris as a clip-path: seven corners, r of the way out from the centre", () => {
    expect(irisClip(1, 100, 50, 10)).toMatch(/^polygon\((-?[\d.]+px -?[\d.]+px,){6}-?[\d.]+px -?[\d.]+px\)$/);
    expect(irisClip(1, 100, 50, 10)).toContain("100.0px 40.0px");
  });
});
