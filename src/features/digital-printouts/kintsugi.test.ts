import { expect, test } from "vitest";
import { crack, SEAM } from "./kintsugi";

const points = (d: string) => d.split(/[ML]/).filter(Boolean).map((p) => p.trim().split(" ").map(Number) as [number, number]);

test("a crack is the same every build, crosses the whole seam left to right, and stays inside it", () => {
  for (let seed = 1; seed <= 30; seed++) {
    const { line, forks } = crack(seed);
    expect(crack(seed)).toEqual({ line, forks });
    const p = points(line);
    expect(p[0]![0]).toBeLessThan(0);
    expect(p.at(-1)![0]).toBeGreaterThan(SEAM.w);
    for (let i = 1; i < p.length; i++) expect(p[i]![0]).toBeGreaterThan(p[i - 1]![0]);
    for (const [, y] of [...p, ...points(forks)]) { expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(SEAM.h); }
  }
  expect(crack(1).line).not.toBe(crack(2).line);
});

test("no fork runs down on the left, where the titles are", () => {
  for (let seed = 1; seed <= 30; seed++) for (const fork of crack(seed).forks.split("M").filter(Boolean)) {
    const p = points(`M${fork}`);
    if (p[0]![0] < SEAM.w / 2) expect(p.at(-1)![1]).toBeLessThan(p[0]![1]);
  }
});
