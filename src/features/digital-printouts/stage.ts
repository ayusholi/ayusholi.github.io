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
