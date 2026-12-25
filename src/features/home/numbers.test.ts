import { describe, expect, it } from "vitest";
import { digitGrid, nearestDigits, swell, wound } from "./numbers";

describe("the number field", () => {
  it("lays the same grid every time, 44 by 40 apart, digits 0 to 9", () => {
    const a = digitGrid(440, 400);
    expect(a).toEqual(digitGrid(440, 400));
    expect(a).toHaveLength(100);
    expect(a[1]!.x - a[0]!.x).toBe(44);
    expect(a[10]!.y - a[0]!.y).toBe(40);
    expect(a.every((d) => Number.isInteger(d.n) && d.n >= 0 && d.n <= 9)).toBe(true);
    expect(new Set(a.map((d) => d.n)).size).toBeGreaterThan(5);
  });

  it("swells at the pointer and hardly at all from 190 px", () => {
    expect(swell(0, 0)).toBe(1);
    expect(swell(190, 0)).toBeLessThan(0.02);
    expect(swell(0, -190)).toBeLessThan(0.02);
    expect(swell(60, 0)).toBeGreaterThan(0.5);
  });

  it("finds the six nearest, nearest first", () => {
    const ds = [90, 10, 50, 30, 70, 20, 80, 60].map((x) => ({ x, y: 0, n: 0, phase: 0 }));
    expect(nearestDigits(ds, 0, 0).map((i) => ds[i]!.x)).toEqual([10, 20, 30, 50, 60, 70]);
  });

  it("winds in eight steps and no further", () => {
    expect([0, 4, 8, 20].map(wound)).toEqual([0, 0.5, 1, 1]);
  });
});
