import { expect, test } from "vitest";
import data from "@/lib/content/data/digital-printouts.json";
import { rows, shares } from "./rows";

test("rows keep every photo, in order, and avoid a lone tall one", () => {
  expect(rows([])).toEqual([]);
  expect(rows([1.5])).toEqual([1]);
  expect(rows([1.5, 0.67, 1.5, 1.5, 0.67, 1.5])).toEqual([3, 3]);
  expect(rows(Array(11).fill(0.75)).reduce((a, n) => a + n, 0)).toBe(11);
});

test("each row's shares add up to its whole width", () => {
  const s = shares([1.5, 0.67, 1.5, 1.5, 0.67, 1.5]);
  expect(s.slice(0, 3).reduce((a, x) => a + x.share, 0)).toBeCloseTo(1);
  expect(s[0]!.gaps).toBe(2);
});

test("no real collection has a row much taller or flatter than the rest", () => {
  for (const r of data.rolls) {
    const ar = r.frames.map((f) => f.width / f.height);
    let from = 0;
    for (const take of rows(ar)) {
      const sum = ar.slice(from, (from += take)).reduce((a, x) => a + x, 0);
      expect(sum, r.id).toBeGreaterThan(2.7);
      expect(sum, r.id).toBeLessThan(6);
    }
  }
});
