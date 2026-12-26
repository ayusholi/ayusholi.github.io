import { expect, test } from "vitest";
import data from "@/lib/content/data/digital-printouts.json";
import { CAN, rows, shares } from "./rows";

test("rows keep every photo, in order, and avoid a lone tall one", () => {
  expect(rows([])).toEqual([]);
  expect(rows([1.5])).toEqual([1]);
  expect(rows([1.5, 0.67, 1.5, 1.5, 0.67, 1.5])).toEqual([3, 3]);
  expect(rows(Array(11).fill(0.75)).reduce((a, n) => a + n, 0)).toBe(11);
});

test("each row's shares add up to its whole width, and the canister takes its part of the first", () => {
  const { can, photos } = shares([1.5, 0.67, 1.5, 1.5, 0.67, 1.5]);
  const first = photos.filter((p) => p.first);
  expect(photos).toHaveLength(6);
  expect(first.length).toBeGreaterThan(0);
  expect(first.reduce((a, p) => a + p.share, can)).toBeCloseTo(1);
  expect(first.every((p) => p.n === first.length)).toBe(true);
  expect(photos.slice(first.length).reduce((a, p) => a + p.share, 0)).toBeCloseTo(new Set(photos.slice(first.length).map((p) => p.n)).size);
});

test("a single photo still shares its row with the canister", () => {
  const { can, photos } = shares([1.5]);
  expect(photos).toEqual([{ share: 1.5 / (1.5 + CAN), n: 1, first: true }]);
  expect(can).toBeCloseTo(CAN / (1.5 + CAN));
});

test("no real collection has a row much taller or flatter than the rest", () => {
  for (const r of data.rolls) {
    const ar = [CAN, ...r.frames.map((f) => f.width / f.height)];
    let from = 0;
    for (const take of rows(ar)) {
      const sum = ar.slice(from, (from += take)).reduce((a, x) => a + x, 0);
      expect(sum, r.id).toBeGreaterThan(2.7);
      expect(sum, r.id).toBeLessThan(6.3); // the canister counts too
    }
  }
});
