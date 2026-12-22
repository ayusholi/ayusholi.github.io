import { describe, expect, test } from "vitest";
import { activeIndex, dxBits, edgeMarks, frameDepth, position, progressForFrame, stripX, scaleAt } from "./film";

describe("film", () => {
  test("edge markings and position text", () => {
    expect(edgeMarks(6)).toEqual({ num: "7", half: "▸7A" });
    expect(position(2, 3, 5, 12)).toEqual({ text: "Roll 2 of 3, frame 5 of 12",});
  });

  test("DX code: 12 cells, ends set, differs by roll", () => {
    const a = dxBits(0), b = dxBits(1);
    expect(a).toHaveLength(12);
    expect(a[0] && a[11]).toBe(true);
    expect(a).not.toEqual(b);
  });

  test("strip offset runs the overflow, and never moves a short strip", () => {
    expect(stripX(0, 3000, 1000)).toBe(-0);
    expect(stripX(1, 3000, 1000)).toBe(-2000);
    expect(stripX(2, 3000, 1000)).toBe(-2000);
    expect(stripX(0.5, 800, 1000)).toBe(-0);
  });

  test("active frame and the progress that centres it", () => {
    const centres = [250, 750, 1250, 1750, 2250];
    expect(activeIndex(centres, 500)).toBe(0);
    expect(activeIndex(centres, 1300)).toBe(2);
    const p = progressForFrame(2, centres, 2500, 1000);
    expect(activeIndex(centres.map((c) => c + stripX(p, 2500, 1000)), 500)).toBe(2);
    expect(progressForFrame(0, centres, 2500, 1000)).toBe(0);
    expect(progressForFrame(4, centres, 800, 1000)).toBe(0);
  });

  test("the centred frame comes forward, the rest fall back and turn in", () => {
    expect(frameDepth(0)).toEqual({ z: 40, ry: -0 });
    expect(frameDepth(1).z).toBe(-80);
    expect(frameDepth(1).ry).toBe(-18);
    expect(frameDepth(-1).ry).toBe(18);
    expect(frameDepth(0.2).z).toBeGreaterThan(frameDepth(0.4).z);
  });
});

test("the scale gives each roll an equal share, and stays at its ends outside them", () => {
  const tops = [100, 200, 1000], at = (y: number) => scaleAt(y, tops, 2000);
  expect([at(0), at(100), at(2000), at(9999)]).toEqual([0, 0, 1, 1]);
  expect(at(150)).toBeCloseTo(1 / 6);
  expect(at(600)).toBeCloseTo(0.5);
  expect(at(1500)).toBeCloseTo(5 / 6);
  expect(scaleAt(5, [], 0)).toBe(0);
});
