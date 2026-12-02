import { describe, expect, test } from "vitest";
import { BALANCE, BATTERY, CASE_R, HOBBIES, HOBBY_SIZE, HOBBY_X, partBoxes, COAXIAL, GEARS, MECHANISM, MODULES, MECHANISM_MESHES, MESHES, MOVEMENT, MOVEMENT_MESHES, PARTS, STATIC_PARTS, WINDING_PINION_R, gearPath, gearPoints, meshRotation, pitchRadius, toothPhase, TOOTH_DEPTH, type Gear } from "./gears";
import { slabZ } from "./stage";

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
const frac = (n: number) => ((n % 1) + 1) % 1;

const TRAINS: [string, Gear[], [string, string][]][] = [["hero", GEARS, MESHES], ["movement", MOVEMENT, MOVEMENT_MESHES], ["mechanism", MECHANISM, MECHANISM_MESHES]];

describe.each(TRAINS)("%s gear train", (_name, GEARS, MESHES) => {
  const byId = (id: string) => GEARS.find((g) => g.id === id)!;

  test("meshing gears turn in opposite directions, smaller ones faster", () => {
    for (const [a, b] of MESHES) {
      const ga = byId(a), gb = byId(b);
      expect(ga.dir).toBe(-gb.dir);
      expect(ga.period / gb.period).toBeCloseTo(ga.teeth / gb.teeth, 10);
      if (ga.teeth < gb.teeth) expect(ga.period).toBeLessThan(gb.period);
    }
  });

  test("meshing centres sit exactly one pitch radius apart", () => {
    for (const [a, b] of MESHES) {
      const ga = byId(a), gb = byId(b);
      expect(ga.m ?? 6).toBe(gb.m ?? 6);
      expect(ga.slab).toBe(gb.slab);
      expect(dist(ga, gb)).toBeCloseTo(pitchRadius(ga.teeth, ga.m) + pitchRadius(gb.teeth, gb.m), 6);
    }
  });

  test("gears that don't mesh never touch", () => {
    const meshed = new Set(MESHES.map(([a, b]) => [a, b].sort().join()));
    for (const a of GEARS) for (const b of GEARS) {
      if (a.id >= b.id || a.slab !== b.slab || meshed.has([a.id, b.id].sort().join())) continue;
      expect(dist(a, b), `${a.id} vs ${b.id}`).toBeGreaterThan(pitchRadius(a.teeth, a.m) + pitchRadius(b.teeth, b.m) + TOOTH_DEPTH);
    }
  });


  test("teeth stay meshed at rest and while turning", () => {
    for (const [a, b] of MESHES) {
      const ga = byId(a), gb = byId(b);
      const theta = (Math.atan2(gb.y - ga.y, gb.x - ga.x) * 180) / Math.PI;
      for (const t of [0, 0.37, 7.5, 41, 119.9]) {
        // rotation after t seconds, as the CSS animation drives it
        const ra = ga.rotation + (ga.dir * 360 * t) / ga.period;
        const rb = gb.rotation + (gb.dir * 360 * t) / gb.period;
        // a tooth of one meets a gap of the other at the contact point
        expect(frac(toothPhase(ra, ga.teeth, theta) + toothPhase(rb, gb.teeth, theta + 180) + 1e-9)).toBeCloseTo(0.5, 6);
      }
    }
  });

  test("meshRotation works for any driver angle", () => {
    for (const r1 of [0, 3.3, 17, 200]) {
      const r2 = meshRotation({ x: 0, y: 0, teeth: 48, rotation: r1 }, { x: 0, y: 192, teeth: 16 });
      expect(frac(toothPhase(r1, 48, 90) + toothPhase(r2, 16, 270) + 1e-9)).toBeCloseTo(0.5, 6);
    }
  });
});

describe("seconds wheels and the balance", () => {
  test("each train has a wheel turning clockwise once a minute", () => {
    for (const g of [GEARS.find((x) => x.id === "g3")!, MOVEMENT.find((x) => x.id === "fourth")!]) {
      expect(g.period).toBeCloseTo(60, 10);
      expect(g.dir).toBe(1);
    }
  });

  test("the movement fits its plate and the balance clears every wheel", () => {
    for (const g of MOVEMENT) {
      expect(Math.hypot(g.x, g.y) + pitchRadius(g.teeth) + TOOTH_DEPTH).toBeLessThan(404);
      expect(dist(g, BALANCE)).toBeGreaterThan(pitchRadius(g.teeth) + BALANCE.r + TOOTH_DEPTH);
    }
    expect(Math.hypot(BALANCE.x, BALANCE.y) + BALANCE.r).toBeLessThan(404);
  });
});

describe("gearPath", () => {
  test("gearPoints gives four points per tooth", () => {
    expect(gearPoints(48, pitchRadius(48), TOOTH_DEPTH)).toHaveLength(192);
  });

  test("is closed, with four points per tooth, inside the tooth band", () => {
    const n = 16, r = pitchRadius(n);
    const d = gearPath(n, r, TOOTH_DEPTH);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    const pts = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
    expect(pts).toHaveLength(4 * n);
    for (const [x, y] of pts) {
      const rad = Math.hypot(x, y);
      expect(rad).toBeGreaterThanOrEqual(r - TOOTH_DEPTH / 2 - 0.01);
      expect(rad).toBeLessThanOrEqual(r + TOOTH_DEPTH / 2 + 0.01);
    }
  });
});

describe("the full mechanism", () => {
  const byId = (id: string) => MECHANISM.find((g) => g.id === id)!;
  const r = (g: Gear) => pitchRadius(g.teeth, g.m);

  test("coaxial wheels share an arbor and turn together", () => {
    for (const [a, b] of COAXIAL) {
      const ga = byId(a), gb = byId(b);
      expect([gb.x, gb.y, gb.dir, gb.period]).toEqual([ga.x, ga.y, ga.dir, ga.period]);
    }
  });

  test("motion works: hour wheel on the centre arbor, twelve times slower than the cannon pinion", () => {
    const hour = byId("hourWheel"), cannon = byId("cannon");
    expect(Math.hypot(hour.x, hour.y)).toBeLessThan(1e-6);
    expect(hour.period / cannon.period).toBeCloseTo(12, 10);
    expect(hour.dir).toBe(cannon.dir);
  });

  test("the centre seconds wheel sits on the centre arbor and turns once a minute, clockwise", () => {
    const cs = byId("centreSeconds");
    expect(Math.hypot(cs.x, cs.y)).toBeLessThan(1e-6);
    expect(cs.period).toBeCloseTo(60, 10);
    expect(cs.dir).toBe(1);
  });

  test("the crown wheel meets the winding pinion on the stem", () => {
    const cw = byId("crownWheel");
    expect(Math.abs(Math.abs(cw.y) - r(cw) - WINDING_PINION_R)).toBeLessThan(1);
  });

  test("every wheel and the battery fit the plate", () => {
    for (const g of MECHANISM) expect(Math.hypot(g.x, g.y) + r(g) + TOOTH_DEPTH, g.id).toBeLessThan(404);
    expect(Math.hypot(BATTERY.x, BATTERY.y) + BATTERY.r + TOOTH_DEPTH).toBeLessThan(404);
  });

  test("the battery clears every wheel in the layers it passes through, and the balance", () => {
    for (const g of MECHANISM.filter((g) => BATTERY.slabs.includes(g.slab!))) {
      expect(dist(g, BATTERY), g.id).toBeGreaterThan(r(g) + BATTERY.r + TOOTH_DEPTH);
    }
    expect(dist(BALANCE, BATTERY)).toBeGreaterThan(BALANCE.r + BATTERY.r + TOOTH_DEPTH);
  });

  test("the electronic modules fit the plate and clear every wheel, the balance, the cell and each other (plan view)", () => {
    const rm = (m: (typeof MODULES)[number]) => Math.hypot(m.w, m.h) / 2;
    for (const m of MODULES) {
      expect(Math.hypot(m.x, m.y) + rm(m) + TOOTH_DEPTH, m.id).toBeLessThan(404);
      for (const g of MECHANISM) expect(dist(g, m), `${m.id}/${g.id}`).toBeGreaterThan(r(g) + rm(m) + TOOTH_DEPTH);
      expect(dist(BALANCE, m), `${m.id}/balance`).toBeGreaterThan(BALANCE.r + rm(m) + TOOTH_DEPTH);
      expect(dist(BATTERY, m), `${m.id}/cell`).toBeGreaterThan(BATTERY.r + rm(m) + TOOTH_DEPTH);
    }
    expect(dist(MODULES[0], MODULES[1])).toBeGreaterThan(rm(MODULES[0]) + rm(MODULES[1]));
  });

  test("wheels that overlap from above sit in layers that never touch, at rest or fanned out", () => {
    for (const a of MECHANISM) for (const b of MECHANISM) {
      if (a.id >= b.id || a.slab === b.slab) continue;
      if (dist(a, b) >= r(a) + r(b) + TOOTH_DEPTH) continue;
      for (const spread of [0, 0.5, 1]) {
        const za = slabZ(a.slab!, spread), zb = slabZ(b.slab!, spread);
        expect(za[1] < zb[0] || zb[1] < za[0], `${a.id}/${b.id} at ${spread}`).toBe(true);
      }
    }
  });

  test("the parts list names every wheel, and nothing that isn't there", () => {
    const known = new Set<string>([...MECHANISM.map((g) => g.id), ...STATIC_PARTS]);
    const listed = PARTS.flatMap((p) => p.members);
    for (const m of listed) expect(known.has(m), m).toBe(true);
    for (const g of MECHANISM) expect(listed, g.id).toContain(g.id);
  });

  test("each part box holds all of its wheels", () => {
    const boxes = partBoxes(0);
    expect(boxes.map((b) => b.id)).toEqual(["barrel", "keyless", "train", "seconds", "escapement", "motion"]);
    for (const b of boxes) for (const id of PARTS.find((p) => p.id === b.id)!.members) {
      const g = MECHANISM.find((w) => w.id === id);
      if (!g) continue;
      const r = pitchRadius(g.teeth, g.m) + (g.m ?? 6); // tip radius
      expect(Math.abs(g.x - b.x) + r <= b.w / 2 + 1e-9, `${id} in ${b.id} (x)`).toBe(true);
      expect(Math.abs(g.y - b.y) + r <= b.h / 2 + 1e-9, `${id} in ${b.id} (y)`).toBe(true);
    }
  });

  test("the hobby modules sit outside the case, clear of each other", () => {
    for (const h of HOBBIES) expect(Math.hypot(HOBBY_X - HOBBY_SIZE / 2, Math.abs(h.y) - HOBBY_SIZE / 2), h.id).toBeGreaterThan(CASE_R);
    const ys = HOBBIES.map((h) => h.y);
    for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeGreaterThan(HOBBY_SIZE);
  });
});
