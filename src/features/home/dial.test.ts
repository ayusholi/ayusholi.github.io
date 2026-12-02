import { describe, expect, test } from "vitest";
import { C, CHAPTER, FACE, HUD, MINUTE_NUMERALS, ROMAN } from "./dial";

const { x, y, w, h } = HUD.window;
const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]] as const;
const overlaps = (cx: number, cy: number, hw: number, hh: number) => x < cx + hw && x + w > cx - hw && y < cy + hh && y + h > cy - hh;

describe("the HUD window", () => {
  test("sits on the dial, below the centre, with room for the brackets", () => {
    for (const [px, py] of corners) expect(Math.hypot(px - C, py - C) + 8 + 14).toBeLessThan(FACE - 12);
    expect(y).toBeGreaterThan(C + 60); // clear of the seconds hand's counterweight
    expect(x + w / 2).toBe(C); // centred, so the readout's left:50% lines up
  });

  test("is clear of the Roman hours and the minute numerals", () => {
    for (const r of ROMAN) expect(overlaps(r.x, r.y, 60, 42), r.t).toBe(false);
    for (const n of MINUTE_NUMERALS) expect(overlaps(n.x, n.y, 18, 12), n.t).toBe(false);
  });

  test("the segmented ring sits on the chapter circle", () => {
    expect(CHAPTER).toBe(190);
    expect(HUD.ring.split("M").length - 1).toBe(60);
  });
});
