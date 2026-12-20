import { expect, test } from "vitest";
import { heroPose } from "./stage";

test("the hero starts turned away and closed, and ends facing you, open, through the lens", () => {
  expect(heroPose(0)).toEqual({ yaw: 35, dolly: 0, focus: 0, open: 0, reveal: 0 });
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
