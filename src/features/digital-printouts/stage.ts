// The camera's own screen at the end of the page: how it stands as you scroll to it, and its lens
// during the flash's dolly zoom.
import { clamp01, smoother } from "@/features/home/stage";

export type CameraPose = { yaw: number; focus: number; open: number };

/** p: how much of the screen has come up (0..1). It turns from its side toward the words, pulling focus and opening. yaw in degrees; `open` is the iris (1 = f/1.4). */
export const cameraPose = (p: number): CameraPose => {
  const s = smoother(clamp01(p));
  return { yaw: 78 - 50 * s, focus: s, open: 0.55 * s };
};

export const SWITCH_MS = 950;
export const REST_FOV = 30;
const halfTan = (fov: number) => Math.tan((fov * Math.PI) / 360);

/** Vertical angle of view: 30° at rest, up to 82° half way through the switch. */
export const lensFov = (sinceFlash: number, from = REST_FOV) => {
  const t = sinceFlash / SWITCH_MS;
  if (t >= 1) return REST_FOV;
  const a = t < 0.5 ? from : REST_FOV; // out from where the lens is, back to rest
  return a + (82 - a) * smoother(t < 0.5 ? 2 * t : 2 - 2 * t);
};

/** The distance at which a plane `held` units forward keeps the size it has at `dist` and 30°. */
export const holdSize = (dist: number, held: number, fov: number) => held + ((dist - held) * halfTan(REST_FOV)) / halfTan(fov);

/** How big the disc, 9 units behind the camera, looks at `fov`: 1 at 30°. */
export const discScale = (fov: number) => {
  const rest = halfTan(REST_FOV);
  return (18 * rest + 9 * rest) / (18 * rest + 9 * halfTan(fov));
};
