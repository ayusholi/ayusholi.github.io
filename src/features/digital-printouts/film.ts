// The film strip: edge markings, the DX code, where you are on the roll, and how
// a pinned strip slides and curls as you scroll. Pure, shared by the DOM and tests.
import { clamp01, smoother } from "@/features/home/stage";

/** Frame i's edge print: the number, and the half-frame mark between it and the next. */
export const edgeMarks = (i: number) => ({ num: String(i + 1), half: `▸${i + 1}A` });

/** A 12-cell DX-style checkerboard (2 × 6) for roll n: ends always set, like the real code's frame bits. */
export const dxBits = (n: number) => {
  const h = (Math.imul(n + 1, 2654435761) >>> 0).toString(2).padStart(32, "0");
  return Array.from({ length: 12 }, (_, i) => i === 0 || i === 11 || h[i + 8] === "1");
};

/** Where you are, for screen readers (the page itself shows no counts). */
export const position = (roll: number, rolls: number, frame: number, frames: number) => ({
  text: `Roll ${roll} of ${rolls}, frame ${frame} of ${frames}`,
});

/** A pinned strip's offset (px, ≤ 0) at progress p through its section. A strip narrower than the view doesn't move. */
export const stripX = (p: number, stripW: number, viewW: number) => -clamp01(p) * Math.max(0, stripW - viewW);

/** The frame whose centre is nearest the view's centre. */
export function activeIndex(centres: number[], viewCentre: number) {
  let best = 0;
  centres.forEach((c, i) => { if (Math.abs(c - viewCentre) < Math.abs(centres[best]! - viewCentre)) best = i; });
  return best;
}

/** The progress that brings frame i to the centre of the view (for keyboard focus). */
export const progressForFrame = (i: number, centres: number[], stripW: number, viewW: number) =>
  stripW <= viewW ? 0 : clamp01((centres[i]! - viewW / 2) / (stripW - viewW));

/**
 * Depth for a frame s view-widths from the centre (signed): the centred frame comes forward,
 * the rest fall back and turn in, like film curving round a reel. z in px, ry in degrees.
 */
export const frameDepth = (s: number) => {
  const d = smoother(clamp01(Math.abs(s) * 1.6));
  return { z: 40 - 120 * d, ry: -Math.sign(s) * 18 * d };
};

/** How far through the rolls (0..1) position y is, each roll taking an equal share of the scale however long it is. */
export function scaleAt(y: number, tops: number[], end: number) {
  if (!tops.length || y <= tops[0]!) return 0;
  if (y >= end) return 1;
  const i = tops.findLastIndex((t) => y >= t), next = tops[i + 1] ?? end;
  return (i + (y - tops[i]!) / (next - tops[i]!)) / tops.length;
}
