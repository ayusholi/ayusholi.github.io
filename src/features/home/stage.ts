// Scroll progress through the six sections, and the exploded-view pose of
// the movement at any progress. Pure: the scene, the DOM and tests share it.
export const STAGES = ["Clockwork", "Engineer", "Mechanism", "Work", "Run & Debug", "Contact"] as const;
const N = STAGES.length - 1;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smoother = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // C2: no jolt at either end

/** 0 at the first section's anchor … 1 at the last; linear between. */
export function progressAt(y: number, anchors: number[]) {
  const last = anchors.length - 1;
  if (y <= anchors[0]!) return 0;
  if (y >= anchors[last]!) return 1;
  let i = 0;
  while (y >= anchors[i + 1]!) i++;
  const a = anchors[i]!, b = anchors[i + 1]!;
  return (i + (y - a) / (b - a)) / last;
}

export const stageOf = (p: number) => Math.round(clamp01(p) * N);

/** Moves like a servo: speeds up over the first `start` of the way, holds one speed, brakes over the last `stop`. */
export const servo = (t: number, start = 0.1, stop = 0.03) => {
  const v = 1 / (1 - start / 2 - stop / 2);
  if (t < start) return (v * t * t) / (2 * start);
  return t <= 1 - stop ? v * (t - start / 2) : 1 - (v * (1 - t) ** 2) / (2 * stop);
};

// How far through segment i (stage i → i+1) we are. Motion happens only in the
// middle 70%, so the scene holds still around every section while you read.
const raw = (p: number, i: number) => clamp01((p * N - i - 0.15) / 0.7);
const move = (x: number) => servo(x, 0.12, 0.12);
const seg = (p: number, i: number) => move(raw(p, i));

export type Pose = {
  dialLift: number; tilt: number; spread: number; jewelRise: number; rotorSwing: number;
  batteryRise: number; focus: number; flip: number;
  /** Mechanism only: the watch breaks further apart into a labelled diagram, with the hobby modules round it. */
  boxes: number;
};

/** Every value 0..1 except `tilt` (degrees). */
export function explode(p: number): Pose {
  const s0 = seg(p, 0), s1 = seg(p, 1), s2 = seg(p, 2), s3 = seg(p, 3);
  const r4 = raw(p, 4);
  const close = move(clamp01(r4 * 2)); // first half: fold everything back
  const flip = move(clamp01(r4 * 2 - 1)); // second half: turn the watch over
  return {
    dialLift: s0 * (1 - close),
    tilt: 25 * s0 + 10 * s1 - 5 * s3 - 30 * close,
    spread: s1 * (1 - s3),
    jewelRise: s2 * (1 - s3),
    rotorSwing: s2 * (1 - s3),
    batteryRise: s3 * (1 - close),
    focus: s3 * (1 - close),
    flip,
    boxes: s1 * (1 - s2),
  };
}

// The movement's layers, top (dial side) to bottom: depth at rest, and how far
// each rises when the Mechanism stage fans them out. Clock units, +z toward the dial.
export const SLAB_Z = {
  F2: { z: [-6, -3], fan: 300 }, // hour wheel, minute pinion
  F1: { z: [-11, -8], fan: 290 }, // cannon pinion, minute wheel
  K: { z: [-18, -14], fan: 230 }, // ratchet, crown wheel
  BR: { z: [-26, -20], fan: 170 }, // bridges, cocks, jewels, screws
  T: { z: [-34, -27], fan: 110 }, // going train, escapement, balance
  S: { z: [-40, -36], fan: 60 }, // seconds train
  B: { z: [-49, -41], fan: 20 }, // barrel, centre pinion
  P: { z: [-60, -50], fan: 0 }, // main plate
} as const;
export type Slab = keyof typeof SLAB_Z;

export const slabZ = (slab: Slab, spread: number): [number, number] => {
  const { z, fan } = SLAB_Z[slab];
  return [z[0] + fan * spread, z[1] + fan * spread];
};

/** How far the layers are fanned out along the arbors: further still as the Mechanism diagram. */
export const fanOf = (e: Pose) => e.spread + 0.6 * e.boxes;

/** Degrees the watch leans toward a mouse at (nx, ny), each -1..1 from the middle of the window.
 * Level while the jewels are up, so none slides from under a click. */
export function lean(nx: number, ny: number, e: Pose) {
  const k = (v: number) => Math.min(1, Math.max(-1, v)) * (1 - e.jewelRise);
  return { yaw: 4 * k(nx), pitch: 3 * k(ny) };
}
