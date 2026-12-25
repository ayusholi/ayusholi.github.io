import { expect, test } from "vitest";
import { discScale, heroFov, heroPose, holdSize, SWITCH_MS } from "./stage";

test("the hero starts turned away and closed, and ends facing you, open, through the lens", () => {
  expect(heroPose(0)).toEqual({ yaw: 28, dolly: 0, focus: 0, open: 0, reveal: 0 });
  expect(heroPose(1)).toEqual({ yaw: 0, dolly: 1, focus: 1, open: 1, reveal: 1 });
  expect(heroPose(-1)).toEqual(heroPose(0));
});

test("every channel moves one way only, so scrolling back reverses it", () => {
  let prev = heroPose(0);
  for (let i = 1; i <= 100; i++) {
    const cur = heroPose(i / 100);
    expect(cur.yaw).toBeLessThanOrEqual(prev.yaw);
    for (const k of ["dolly", "focus", "open", "reveal"] as const) expect(cur[k]).toBeGreaterThanOrEqual(prev[k]);
    prev = cur;
  }
});

test("the lens rests at 30°, widens for the switch, and comes back", () => {
  expect(heroFov(0, Infinity)).toBe(30);
  expect(heroFov(0, 0)).toBeCloseTo(30);
  expect(heroFov(0, SWITCH_MS / 2)).toBeCloseTo(82);
  expect(heroFov(0, SWITCH_MS)).toBeCloseTo(30);
  expect(heroFov(1, SWITCH_MS / 2)).toBeCloseTo(50); // through the lens: no switch, it would clip
  expect(heroFov(0, 0, 70)).toBeCloseTo(70); // pressed again half way: carries on from there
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
