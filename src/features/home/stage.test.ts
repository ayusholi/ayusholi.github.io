import { describe, expect, test } from "vitest";
import { SLAB_Z, explode, progressAt, servo, slabZ, stageOf, STAGES, lean, type Pose } from "./stage";

const anchors = [0, 900, 2000, 3500, 4200, 5000];
const N = STAGES.length - 1;

describe("progressAt", () => {
  test("is exactly one step per section", () => {
    expect(anchors.map((y) => progressAt(y, anchors))).toEqual([0, 0.2, 0.4, 0.6, 0.8, 1]);
  });

  test("clamps outside and never goes backwards", () => {
    expect(progressAt(-50, anchors)).toBe(0);
    expect(progressAt(9999, anchors)).toBe(1);
    let prev = -1;
    for (let y = -100; y < 5200; y += 37) {
      const p = progressAt(y, anchors);
      expect(p).toBeGreaterThanOrEqual(prev);
      prev = p;
    }
  });
});

describe("stageOf", () => {
  test("six stages, named in page order", () => {
    expect(STAGES).toEqual(["Clockwork", "Engineer", "Mechanism", "Work", "Run & Debug", "Contact"]);
    expect([0, 0.09, 0.11, 0.2, 0.4, 0.6, 0.79, 0.95, 1].map(stageOf)).toEqual([0, 0, 1, 1, 2, 3, 4, 5, 5]);
  });
});

describe("servo", () => {
  test("starts, runs at one speed and stops, never backwards", () => {
    expect(servo(0)).toBe(0);
    expect(servo(1)).toBeCloseTo(1, 10);
    for (let i = 1; i <= 100; i++) expect(servo(i / 100)).toBeGreaterThanOrEqual(servo((i - 1) / 100));
    const step = servo(0.21) - servo(0.2);
    for (let i = 20; i < 90; i++) expect(servo((i + 1) / 100) - servo(i / 100)).toBeCloseTo(step, 6);
  });
});

describe("explode", () => {
  const ROWS: [number, Partial<Pose>][] = [
    [0, { dialLift: 0, spread: 0, jewelRise: 0, rotorSwing: 0, batteryRise: 0, focus: 0, flip: 0, tilt: 0, boxes: 0 }],
    [0.2, { dialLift: 1, spread: 0, jewelRise: 0, batteryRise: 0, flip: 0, tilt: 25, boxes: 0 }],
    [0.4, { dialLift: 1, spread: 1, jewelRise: 0, batteryRise: 0, flip: 0, tilt: 35, boxes: 1 }],
    [0.6, { dialLift: 1, spread: 1, jewelRise: 1, rotorSwing: 1, batteryRise: 0, flip: 0, tilt: 35, boxes: 0 }],
    [0.8, { dialLift: 1, spread: 0, jewelRise: 0, rotorSwing: 0, batteryRise: 1, focus: 1, flip: 0, tilt: 30, boxes: 0 }],
    [1, { dialLift: 0, spread: 0, jewelRise: 0, rotorSwing: 0, batteryRise: 0, focus: 0, flip: 1, tilt: 0 }],
  ];

  test.each(ROWS)("at p=%s each stage shows its own layer", (p, row) => {
    const pose = explode(p);
    for (const [k, v] of Object.entries(row)) expect(pose[k as keyof Pose], k).toBeCloseTo(v as number, 10);
  });

  test("the scene holds still around every section", () => {
    for (let k = 0; k <= N; k++) {
      const at = explode(k / N);
      for (const d of [-0.02, 0.02]) {
        const p = k / N + d;
        if (p < 0 || p > 1) continue;
        expect(explode(p)).toEqual(at);
      }
    }
  });

  test("the caseback is never half turned at a section", () => {
    for (let k = 0; k <= N; k++) expect([0, 1]).toContain(explode(k / N).flip);
  });

  test("the battery leaves before the watch turns over", () => {
    for (let p = 0.8; p <= 1; p += 0.005) {
      const e = explode(p);
      if (e.flip > 0) expect(e.batteryRise).toBe(0);
      if (e.flip > 0) expect(e.dialLift).toBe(0);
    }
  });

  test("smooth, finite, and the same in either direction", () => {
    for (let p = 0; p <= 1; p += 0.0025) {
      for (const v of Object.values(explode(p))) expect(Number.isFinite(v)).toBe(true);
      expect(explode(p)).toEqual(explode(p));
    }
    // no jumps: small steps in p give small steps in every value
    for (let p = 0; p < 1; p += 0.001) {
      const a = explode(p), b = explode(p + 0.001);
      for (const k of Object.keys(a) as (keyof Pose)[]) expect(Math.abs(a[k] - b[k]), `${k} at ${p}`).toBeLessThan(k === "tilt" ? 1 : 0.05);
    }
  });
});

describe("slabZ", () => {
  test("layers keep their order and never overlap in depth, at rest or fanned out", () => {
    const order = Object.keys(SLAB_Z) as (keyof typeof SLAB_Z)[];
    for (const spread of [0, 0.25, 0.5, 0.75, 1]) {
      for (let i = 1; i < order.length; i++) {
        const above = slabZ(order[i - 1]!, spread), below = slabZ(order[i]!, spread);
        expect(below[1], `${order[i]} under ${order[i - 1]} at ${spread}`).toBeLessThan(above[0]);
      }
    }
  });
});

describe("lean", () => {
  test("a few degrees at most, and level when the pointer is centred", () => {
    expect(lean(1, 1, explode(0))).toEqual({ yaw: 4, pitch: 3 });
    expect(lean(-1, -1, explode(0))).toEqual({ yaw: -4, pitch: -3 });
    expect(lean(9, 9, explode(0))).toEqual({ yaw: 4, pitch: 3 });
    const c = lean(0, 0, explode(0));
    expect([c.yaw, c.pitch]).toEqual([0, 0]);
  });
  test("holds still at Work, so a jewel never slides from under a click", () => {
    const w = lean(1, 1, explode(0.6));
    expect(w.yaw).toBeCloseTo(0, 10);
    expect(w.pitch).toBeCloseTo(0, 10);
  });
});
