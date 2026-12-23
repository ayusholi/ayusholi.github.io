import type { Slab } from "./stage";

// The clock's exposed gear train, in the clock's 1000-unit space (dial centre
// at 500,500). Gears that mesh share a module, sit one pitch radius apart,
// turn the opposite way, and turn faster the fewer teeth they have.
export const MODULE = 6;
export const TOOTH_DEPTH = 12;
export const pitchRadius = (teeth: number, m = MODULE) => (m * teeth) / 2;
export const toothDepth = (m = MODULE) => 2 * m;

type At = { x: number; y: number };
/** `m` is the module (tooth size, default 6); `slab` the movement layer it sits in (stage.ts). */
export type Gear = At & { id: string; teeth: number; rotation: number; dir: 1 | -1; period: number; m?: number; slab?: Slab };

const deg = (rad: number) => (rad * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

/** 0 = a tooth centre faces `worldAngle`, 0.5 = a gap does. */
export const toothPhase = (rotation: number, teeth: number, worldAngle: number) => {
  const f = ((worldAngle - rotation) * teeth) / 360;
  return ((f % 1) + 1) % 1;
};

/** The resting rotation for `b` so its teeth slot between `a`'s at the contact point. */
export const meshRotation = (a: At & { teeth: number; rotation: number }, b: At & { teeth: number }) => {
  const theta = deg(Math.atan2(b.y - a.y, b.x - a.x));
  return theta + 180 + (a.teeth / b.teeth) * (theta - a.rotation) - 180 / b.teeth;
};

// Place `teeth` meshing with `from`, at `angle` degrees (clockwise from +x).
export const drive = (from: Gear, id: string, teeth: number, angle: number): Gear => {
  const m = from.m ?? MODULE;
  const d = pitchRadius(from.teeth, m) + pitchRadius(teeth, m);
  const at = { x: from.x + d * Math.cos(rad(angle)), y: from.y + d * Math.sin(rad(angle)) };
  return {
    id, teeth, ...at, m, slab: from.slab,
    rotation: meshRotation(from, { ...at, teeth }),
    dir: from.dir === 1 ? -1 : 1,
    period: (from.period * teeth) / from.teeth,
  };
};

/** A second wheel on the same arbor: same centre, same turning, its own size and layer. */
export const coaxial = (on: Gear, id: string, teeth: number, m: number, slab: Slab): Gear =>
  ({ id, teeth, x: on.x, y: on.y, rotation: 0, dir: on.dir, period: on.period, m, slab });

// G1 sits half behind the dial; G2 and G3 lead out towards the type.
const g1: Gear = { id: "g1", teeth: 48, x: 190, y: 810, rotation: 0, dir: 1, period: 120 };
const g2 = drive(g1, "g2", 16, 200);
const g3 = drive(g2, "g3", 24, 120);

export const GEARS: Gear[] = [g1, g2, g3];
export const MESHES: [string, string][] = [["g1", "g2"], ["g2", "g3"]];

// The 3D movement's train, centred on the hands' arbor (0,0), inside a
// 400-unit plate. The fourth wheel turns once a minute, like a seconds wheel.
const centre: Gear = { id: "centre", teeth: 48, x: 0, y: 0, rotation: 0, dir: 1, period: 80, m: 6, slab: "T" };
const third = drive(centre, "third", 16, 0);
const fourth = drive(third, "fourth", 36, 80);
const escape = drive(fourth, "escape", 15, 160);

export const MOVEMENT: Gear[] = [centre, third, fourth, escape];
export const MOVEMENT_MESHES: [string, string][] = [["centre", "third"], ["third", "fourth"], ["fourth", "escape"]];
/** The balance wheel: not meshed, it rocks the pallet fork beside the escape wheel. */
export const BALANCE = { x: -60, y: 280, r: 84, hz: 3 };

// ---------- the full mechanism, layer by layer ----------
// B: the mainspring barrel drives the train through a pinion on the centre arbor.
const centrePinion = coaxial(centre, "centrePinion", 10, 6, "B");
const barrel = drive(centrePinion, "barrel", 56, 270);
// K: keyless works. The ratchet sits on the barrel arbor; the crown wheel meets the
// winding pinion on the stem. They only turn while winding, so they're drawn still.
const ratchet = coaxial(barrel, "ratchet", 36, 6, "K");
const crownWheel = drive(ratchet, "crownWheel", 30, 29.66);
export const WINDING_PINION_R = 10;
// S: the seconds train carries the fourth wheel's turn to the centre seconds hand.
const secondsDriver = coaxial(fourth, "secondsDriver", 36, 6, "S");
const SEC_R = pitchRadius(36) + pitchRadius(10); // driver ↔ intermediate ↔ centre: equal sides
const half = Math.hypot(secondsDriver.x, secondsDriver.y) / 2;
const h = Math.sqrt(SEC_R ** 2 - half ** 2);
const ux = -secondsDriver.x / (2 * half), uy = -secondsDriver.y / (2 * half); // driver → centre
const interAt = { x: secondsDriver.x / 2 - uy * h, y: secondsDriver.y / 2 + ux * h };
const inter = drive(secondsDriver, "inter", 10, deg(Math.atan2(interAt.y - secondsDriver.y, interAt.x - secondsDriver.x)));
const centreSeconds = drive(inter, "centreSeconds", 36, deg(Math.atan2(-inter.y, -inter.x)));
// F1/F2: motion works. Cannon pinion turns with the minute hand, hour wheel 12× slower.
const cannon: Gear = { id: "cannon", teeth: 15, x: 0, y: 0, rotation: 0, dir: 1, period: 3600, m: 3, slab: "F1" };
const minuteWheel = drive(cannon, "minuteWheel", 45, 150);
const minutePinion = coaxial(minuteWheel, "minutePinion", 12, 3, "F2");
const hourWheel = drive(minutePinion, "hourWheel", 48, 330);

export const MECHANISM: Gear[] = [
  ...MOVEMENT, centrePinion, barrel, ratchet, crownWheel, secondsDriver, inter, centreSeconds,
  cannon, minuteWheel, minutePinion, hourWheel,
];
export const MECHANISM_MESHES: [string, string][] = [
  ...MOVEMENT_MESHES, ["centrePinion", "barrel"], ["ratchet", "crownWheel"],
  ["secondsDriver", "inter"], ["inter", "centreSeconds"], ["cannon", "minuteWheel"], ["minutePinion", "hourWheel"],
];
export const COAXIAL: [string, string][] = [["centre", "centrePinion"], ["barrel", "ratchet"], ["fourth", "secondsDriver"], ["minuteWheel", "minutePinion"]];
/** Wheels that only turn while the watch is wound, so the scene keeps them still. */
export const STILL_WHEELS = new Set(["ratchet", "crownWheel"]);
/** The coin cell behind Run & Debug: it spans the barrel to keyless layers. */
export const BATTERY = { x: -260, y: 70, r: 90, slabs: ["B", "S", "T", "BR", "K"] as Slab[] };

/**
 * Electronics on the main plate: a control chip and a sensor module, with traces to the cell.
 * Flat boxes (w × h, data units) standing on the plate; gears.test.ts keeps them clear of every wheel.
 */
export const MODULES = [
  { id: "chip", x: -280, y: -140, w: 90, h: 70 },
  { id: "sensor", x: -235, y: 250, w: 40, h: 40 },
] as const;

/** What else runs in the movement: the owner's interests, as modules stacked beside the case at the
 * Mechanism stage (the right, clear of the text panel), each wired across to the case. Data units, y down. */
export const HOBBY_X = 560, HOBBY_SIZE = 104, CASE_R = 472;
export const HOBBIES = [
  { id: "software", name: "Software", y: -255 },
  { id: "infrastructure", name: "Infrastructure", y: -85 },
  { id: "ai", name: "AI", y: 85 },
  { id: "creative", name: "Creative", y: 255 },
] as const;

/** The balance cock: its round boss over the balance, and the arm out to the plate's edge. */
export const COCK = {
  r: 52,
  arm: [[BALANCE.x - 30, BALANCE.y - 20], [BALANCE.x - 230, BALANCE.y - 40], [BALANCE.x - 240, BALANCE.y + 10], [BALANCE.x - 30, BALANCE.y + 30]] as [number, number][],
};

/** A layer label's full-canvas width, and its height. */
export const LABEL_W = 280, LABEL_H = (LABEL_W * 56) / 512;

/** The Mechanism stage's one label per layer (plus the escapement's). Each rides its own layer, so the
 * fan-out stacks them at height `y`; its leader runs level to `target.x`, then up or down to `target`,
 * a point on the named part, in view where the layers above allow. Each elbow is right of where the leaders
 * it passes end, so none cross. */
export function layerLabels(): { id: string; label: string; slab: Slab; y: number; target: { x: number; y: number } }[] {
  const at = (id: string, label: string, slab: Slab, x: number, to: number, y = 0) => ({ id, label, slab, y, target: { x, y: to } });
  return [
    at("motion", "MOTION WORKS", "F2", -96, 45), // minute pinion
    at("keyless", "KEYLESS WORKS", "K", 165, -28), // crown wheel: the ratchet is covered
    at("cock", "BALANCE COCK", "BR", -40, 245), // the cock's boss
    at("train", "GOING TRAIN", "T", -140, 0), // centre wheel
    at("escapement", "ESCAPEMENT", "T", BALANCE.x - BALANCE.r, BALANCE.y, BALANCE.y),
    at("seconds", "SECONDS TRAIN", "S", -100, 0), // centre seconds wheel: under the going train from here
    at("barrel", "MAINSPRING BARREL", "B", -104, -90), // barrel: under the going train too
  ];
}

/** Outline points of trapezoid teeth around (0,0); tooth 0 points along +x. */
export function gearPoints(teeth: number, r: number, depth: number): [number, number][] {
  const pitch = (2 * Math.PI) / teeth;
  const root = r - depth / 2, tip = r + depth / 2;
  const pts: [number, number][] = [];
  const at = (a: number, rr: number) => pts.push([rr * Math.cos(a), rr * Math.sin(a)]);
  for (let i = 0; i < teeth; i++) {
    const c = i * pitch;
    at(c - 0.27 * pitch, root); at(c - 0.13 * pitch, tip); at(c + 0.13 * pitch, tip); at(c + 0.27 * pitch, root);
  }
  return pts;
}

/** The same outline as an SVG path. */
export const gearPath = (teeth: number, r: number, depth: number) =>
  `M${gearPoints(teeth, r, depth).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}Z`;
