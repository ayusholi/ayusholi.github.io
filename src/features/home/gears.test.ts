import { describe, expect, test } from "vitest";
import { BALANCE, BATTERY, CASE_R, HOBBIES, HOBBY_SIZE, HOBBY_X, layerLabels, COCK, LABEL_H, COAXIAL, GEARS, MECHANISM, MODULES, MECHANISM_MESHES, MESHES, MOVEMENT, MOVEMENT_MESHES, WINDING_PINION_R, gearPath, gearPoints, meshRotation, pitchRadius, toothPhase, TOOTH_DEPTH, type Gear } from "./gears";
import { SLAB_Z, explode, fanOf, lean, slabZ } from "./stage";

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

  test("one label per layer, plus the escapement, and none collide once fanned out", () => {
    const ls = layerLabels();
    expect(ls.map((l) => l.label)).toEqual(["MOTION WORKS", "KEYLESS WORKS", "BALANCE COCK", "GOING TRAIN", "ESCAPEMENT", "SECONDS TRAIN", "MAINSPRING BARREL"]);
    const e = explode(0.4), t = (e.tilt * Math.PI) / 180, fan = fanOf(e); // the Mechanism pose
    const ys = ls.map((l) => -l.y * Math.cos(t) + SLAB_Z[l.slab].fan * fan * Math.sin(t)).sort((a, b) => a - b);
    for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeGreaterThan(LABEL_H);
  });

  test("no leader crosses another in the Mechanism pose, however the watch leans", () => {
    const e = explode(0.4), t = (e.tilt * Math.PI) / 180, fan = fanOf(e), yaw = (lean(1, 0, e).yaw * Math.PI) / 180;
    // each leader runs level along its row to target.x, then up or down; rows are screen heights
    const ls = layerLabels().map((l) => {
      const up = SLAB_Z[l.slab].fan * fan, at = (y: number) => -y * Math.cos(t) + up * Math.sin(t);
      return { label: l.label, up, x: l.target.x, row: at(l.y), end: at(l.target.y) };
    });
    for (const v of ls) for (const h of ls) {
      if (h === v || (h.row - v.row) * (h.row - v.end) >= 0) continue;
      // leaning slides layers at different heights sideways past each other
      expect(h.x, `${v.label} crosses ${h.label}`).toBeLessThan(v.x - Math.abs(v.up - h.up) * Math.sin(yaw));
    }
  });

  test("each leader ends on metal of a part in its label's layer", () => {
    const inside = (p: { x: number; y: number }, poly: [number, number][]) => poly.reduce((odd, [x1, y1], i) => {
      const [x2, y2] = poly[(i + 1) % poly.length]!;
      return (y1 > p.y) !== (y2 > p.y) && p.x < x1 + ((p.y - y1) / (y2 - y1)) * (x2 - x1) ? !odd : odd;
    }, false);
    for (const { label, slab, target } of layerLabels()) {
      const onWheel = MECHANISM.some((g) => {
        const rim = pitchRadius(g.teeth, g.m), d = dist(g, target);
        // big wheels are spoked: only their rim (outside 0.74 r) is solid all round
        return g.slab === slab && d <= rim + (g.m ?? 6) && (rim <= 60 || d >= 0.74 * rim);
      });
      const onBalance = slab === "T" && Math.abs(dist(BALANCE, target) - BALANCE.r) <= 6;
      const onCock = slab === "BR" && (dist(BALANCE, target) <= COCK.r || inside(target, COCK.arm));
      expect(onWheel || onBalance || onCock, label).toBe(true);
    }
  });

  test("the hobby modules sit outside the case, clear of each other", () => {
    for (const h of HOBBIES) expect(Math.hypot(HOBBY_X - HOBBY_SIZE / 2, Math.abs(h.y) - HOBBY_SIZE / 2), h.id).toBeGreaterThan(CASE_R);
    const ys = HOBBIES.map((h) => h.y);
    for (let i = 1; i < ys.length; i++) expect(ys[i]! - ys[i - 1]!).toBeGreaterThan(HOBBY_SIZE);
  });
});
