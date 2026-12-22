import { describe, expect, test } from "vitest";
import { QualityMonitor, pickTier, type TierEnv } from "./tier";

const desk: TierEnv = { webgl: true, reducedMotion: false, saveData: false, deviceMemory: 8, cores: 8, coarse: false, width: 1440, lite: false };

describe("pickTier", () => {
  test("a capable desktop gets the full scene", () => {
    expect(pickTier(desk)).toBe("full");
  });

  test("anything that can't or shouldn't run 3D gets 2D", () => {
    for (const env of [{ lite: true }, { webgl: false }, { saveData: true }, { deviceMemory: 2 }, { cores: 2 }]) {
      expect(pickTier({ ...desk, ...env }), JSON.stringify(env)).toBe("2d");
    }
  });

  test("reduced motion gets a still 3D scene, unless 2D is forced", () => {
    expect(pickTier({ ...desk, reducedMotion: true })).toBe("still");
    expect(pickTier({ ...desk, reducedMotion: true, lite: true })).toBe("2d");
  });

  test("phones and small screens get the lighter scene", () => {
    expect(pickTier({ ...desk, coarse: true })).toBe("lite");
    expect(pickTier({ ...desk, width: 600 })).toBe("lite");
  });

  test("unknown memory and cores don't count against the device", () => {
    expect(pickTier({ ...desk, deviceMemory: undefined, cores: undefined })).toBe("full");
  });
});

describe("QualityMonitor", () => {
  const run = (m: QualityMonitor, from: number, to: number, dt: number) => {
    let out: string | null = null;
    for (let t = from; t <= to; t += dt) out = m.sample(t, dt) ?? out;
    return out;
  };

  test("keeps the tier while frames are within budget", () => {
    const m = new QualityMonitor("full", 0);
    expect(run(m, 0, 10_000, 16)).toBeNull();
    expect(m.tier).toBe("full");
  });

  test("ignores the first second, then steps down after two slow seconds", () => {
    const m = new QualityMonitor("full", 0);
    expect(run(m, 0, 990, 50)).toBeNull(); // warm-up: slow but ignored
    expect(run(m, 1000, 3100, 50)).toBe("lite");
  });

  test("steps lite down to 2D and never back up", () => {
    const m = new QualityMonitor("lite", 0);
    expect(run(m, 0, 3100, 50)).toBe("2d");
    expect(run(m, 3200, 20_000, 10)).toBeNull();
    expect(m.tier).toBe("2d");
  });

  test("a few slow frames between idle spells (a browser zoom) don't step it down", () => {
    const m = new QualityMonitor("full", 0);
    for (let t = 2000; t < 60_000; t += 3000) expect(m.sample(t, 120)).toBeNull();
  });

  test("resting forgets the slow frames so far, and warms up again", () => {
    const m = new QualityMonitor("full", 0);
    expect(run(m, 1000, 2900, 50)).toBeNull();
    m.rest(2900);
    expect(run(m, 2950, 5800, 50)).toBeNull();
    expect(run(m, 5850, 6000, 50)).toBe("lite");
  });

  test("a still scene is never measured", () => {
    const m = new QualityMonitor("still", 0);
    expect(run(m, 0, 10_000, 100)).toBeNull();
  });
});
