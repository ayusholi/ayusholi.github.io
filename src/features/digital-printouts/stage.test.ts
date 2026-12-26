import { expect, test } from "vitest";
import { cameraPose, discScale, holdSize, lensFov, SWITCH_MS } from "./stage";

test("the camera turns to face you as its screen comes up, one way only, its lens wide open", () => {
  expect(cameraPose(-1)).toEqual({ yaw: 50, focus: 0, open: 0 });
  expect(cameraPose(1)).toEqual({ yaw: 0, focus: 1, open: 1 });
  for (let i = 1; i <= 50; i++) expect(cameraPose(i / 50).yaw).toBeLessThanOrEqual(cameraPose((i - 1) / 50).yaw);
});
test("the lens rests at 30°, widens for the switch, and comes back", () => {
  expect(lensFov(Infinity)).toBe(30);
  expect(lensFov(0)).toBeCloseTo(30);
  expect(lensFov(SWITCH_MS / 2)).toBeCloseTo(82);
  expect(lensFov(SWITCH_MS)).toBeCloseTo(30);
  expect(lensFov(0, 70)).toBeCloseTo(70); // pressed again half way: carries on from there
});
test("the held plane keeps its size", () => {
  const size = (d: number, fov: number) => 1 / ((d - 1) * Math.tan((fov * Math.PI) / 360));
  for (const fov of [30, 50, 82]) expect(size(holdSize(18, 1, fov), fov)).toBeCloseTo(size(18, 30));
});
test("the disc shrinks as the lens widens", () => {
  expect(discScale(30)).toBe(1);
  expect(discScale(82)).toBeGreaterThan(0.4);
  expect(discScale(82)).toBeLessThan(0.7);
});
