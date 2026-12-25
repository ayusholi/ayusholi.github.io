// The hero's pose at scroll progress p (0..1 through the hero): the camera turns
// to face you, closes in, pulls focus and opens up, then you pass through the lens.
import { clamp01, smoother } from "@/features/home/stage";

const span = (p: number, a: number, b: number) => smoother(clamp01((p - a) / (b - a)));

export type HeroPose = { yaw: number; dolly: number; focus: number; open: number; reveal: number };

/** yaw in degrees; the rest 0..1. `open` is the iris's openness (0 = f/16, 1 = f/1.4). */
export const heroPose = (p: number): HeroPose => ({
  yaw: 28 * (1 - span(p, 0, 0.6)),
  dolly: span(p, 0.1, 0.8),
  focus: span(p, 0, 0.6),
  open: span(p, 0.15, 0.7),
  reveal: span(p, 0.55, 1),
});

export const SWITCH_MS = 950;
export const REST_FOV = 30;
const halfTan = (fov: number) => Math.tan((fov * Math.PI) / 360);

/** Vertical angle of view: 30° at rest, 50° at the end of the scroll, up to 82° half way through the switch. */
export const heroFov = (dolly: number, sinceFlash: number, from?: number) => {
  const rest = REST_FOV + 20 * dolly, t = sinceFlash / SWITCH_MS;
  if (t >= 1) return rest;
  const peak = rest + 52 * (1 - dolly); // none through the lens: it would clip
  const a = t < 0.5 ? from ?? rest : rest; // out from where the lens is, back to rest
  return a + (peak - a) * smoother(t < 0.5 ? 2 * t : 2 - 2 * t);
};

/** The distance at which a plane `held` units forward keeps the size it has at `dist` and 30°. */
export const holdSize = (dist: number, held: number, fov: number) => held + ((dist - held) * halfTan(REST_FOV)) / halfTan(fov);

/** How big the disc, 9 units behind the camera, looks at `fov`: 1 at 30°. */
export const discScale = (fov: number) => {
  const rest = halfTan(REST_FOV);
  return (18 * rest + 9 * rest) / (18 * rest + 9 * halfTan(fov));
};
