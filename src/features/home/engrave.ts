// Drawings for the caseback and the battery cell, onto any 2D canvas. The 3D
// scene uses them as textures; the 2D tier paints them straight onto the page.
// No three.js here, so the 2D tier can load this on its own.

import type { Quote } from "./quotes";

const INK_CUT = "#141617", INK_LIGHT = "rgba(200, 205, 208, 0.55)";

/** Text that looks cut into metal: a dark cut with a thin highlight on its lower edge. */
function engraveText(g: CanvasRenderingContext2D, text: string, x: number, y: number, font: string, maxWidth?: number) {
  g.font = font;
  g.fillStyle = INK_LIGHT;
  g.fillText(text, x + 1.2, y + 1.6, maxWidth);
  g.fillStyle = INK_CUT;
  g.fillText(text, x, y, maxWidth);
}

/** Greedy word wrap. A word wider than the line gets a line of its own (layoutQuote then shrinks the type). */
export function wrapLines(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && measure(next) > maxWidth) { lines.push(cur); cur = word; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** The largest type size (56 down to 40) at which the quote fits in 5 lines of at most 600 units. */
export function layoutQuote(text: string, measure: (s: string, size: number) => number, maxWidth = 600, maxLines = 5) {
  let lines: string[] = [];
  for (let size = 56; size >= 40; size -= 2) {
    lines = wrapLines(text, maxWidth, (t) => measure(t, size));
    if (lines.length <= maxLines && lines.every((l) => measure(l, size) <= maxWidth)) return { size, lines };
  }
  return { size: 40, lines };
}

const CITE_LINE = 36;

/**
 * Where the engraving goes: the quote, a rule, then the film and year (wrapped at its own size), the block centred.
 * shortcut: a title over 3 lines (about 75 characters) would reach the rim; shrink its type if one is ever added.
 */
export function layoutEngraving(quote: string, cite: string, measureQuote: (s: string, size: number) => number, measureCite: (s: string) => number) {
  const citeLines = wrapLines(cite, 560, measureCite);
  // a third line of title lifts the quote towards the rim: narrow it so its corners stay inside the disc
  const width = citeLines.length > 2 ? 580 : 600;
  const { size, lines } = layoutQuote(quote, measureQuote, width);
  const lh = size * 1.2, top = 500 - (lines.length * lh + 80 + (citeLines.length - 1) * CITE_LINE) / 2;
  const ruleY = top + lines.length * lh + 16;
  return {
    size, width, lines, ruleY,
    ys: lines.map((_, i) => top + lh * (i + 0.5)),
    cite: citeLines.map((text, i) => ({ text, y: ruleY + 36 + i * CITE_LINE })),
  };
}

/**
 * The caseback, drawn in a 1000-unit square (radius 470): a sunburst outer ring,
 * Geneva stripes inside, and the day's film quote engraved.
 */
export function drawCaseback(g: CanvasRenderingContext2D, size: number, quote: Quote, fonts: { sans: string; mono: string }) {
  g.save();
  g.scale(size / 1000, size / 1000);
  // brushed gunmetal
  const base = g.createRadialGradient(430, 400, 40, 500, 500, 500);
  base.addColorStop(0, "#666b6e"); base.addColorStop(0.7, "#4a4e51"); base.addColorStop(1, "#33373a");
  g.fillStyle = base; g.fillRect(0, 0, 1000, 1000);
  // Geneva stripes across the centre, clipped to the inner disc
  g.save();
  g.beginPath(); g.arc(500, 500, 372, 0, Math.PI * 2); g.clip();
  g.translate(500, 500); g.rotate(-0.42);
  for (let x = -600; x < 600; x += 54) {
    const band = g.createLinearGradient(x, 0, x + 54, 0);
    band.addColorStop(0, "rgba(255,255,255,0.10)"); band.addColorStop(0.5, "rgba(0,0,0,0.08)"); band.addColorStop(1, "rgba(255,255,255,0.10)");
    g.fillStyle = band; g.fillRect(x, -600, 54, 1200);
  }
  g.restore();
  // sunburst ring
  g.save();
  g.translate(500, 500);
  for (let i = 0; i < 720; i++) {
    g.rotate((Math.PI * 2) / 720);
    g.strokeStyle = i % 2 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.12)";
    g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(380, 0); g.lineTo(462, 0); g.stroke();
  }
  g.restore();
  // turned steps between the rings, and six case-wrench notches
  for (const [r, w, c] of [[376, 3, "rgba(0,0,0,0.45)"], [380, 1.5, "rgba(255,255,255,0.25)"], [462, 3, "rgba(0,0,0,0.5)"]] as const) {
    g.beginPath(); g.arc(500, 500, r, 0, Math.PI * 2); g.strokeStyle = c; g.lineWidth = w; g.stroke();
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    g.save(); g.translate(500 + Math.cos(a) * 440, 500 + Math.sin(a) * 440); g.rotate(a);
    g.fillStyle = "#202325"; g.fillRect(-14, -9, 28, 18);
    g.restore();
  }
  // engraving: the day's film line, centred in the inner disc, then its film and year
  const text = `“${quote.text}”`.toUpperCase();
  g.textAlign = "center"; g.textBaseline = "middle";
  (g as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "condensed"; // as on the dial
  const face = (size: number) => `700 ${size}px ${fonts.sans}`;
  const small = `500 30px ${fonts.mono}`;
  const { size: fs, width, lines, ys, ruleY, cite } = layoutEngraving(
    text,
    `${quote.film} (${quote.year})`.toUpperCase(),
    (t, sz) => { g.font = face(sz); return g.measureText(t).width; },
    (t) => { g.font = small; return g.measureText(t).width; },
  );
  lines.forEach((line, i) => engraveText(g, line, 500, ys[i]!, face(fs), width)); // never wider than the disc
  g.strokeStyle = INK_CUT; g.lineWidth = 2;
  g.beginPath(); g.moveTo(420, ruleY); g.lineTo(580, ruleY); g.stroke();
  for (const c of cite) engraveText(g, c.text, 500, c.y, small, 560);
  g.restore();
}

/**
 * The battery cell's top face, in a 1000-unit square: a dark energy-core display, a ring of 24
 * orange charge segments (they glow: the 3D cell uses this as its emissive map, the 2D tier
 * paints the same glow with shadowBlur), then + RUN over − DEBUG.
 */
export function drawBattery(g: CanvasRenderingContext2D, size: number, fonts: { sans: string; mono: string }) {
  g.save();
  g.scale(size / 1000, size / 1000);
  const base = g.createRadialGradient(500, 480, 20, 500, 500, 500);
  base.addColorStop(0, "#1c1e1f"); base.addColorStop(1, "#08090A");
  g.fillStyle = base; g.beginPath(); g.arc(500, 500, 470, 0, Math.PI * 2); g.fill(); // a disc, so the 2D tier shows no square
  g.beginPath(); g.arc(500, 500, 455, 0, Math.PI * 2); g.strokeStyle = "#4a4d4f"; g.lineWidth = 6; g.stroke();
  g.beginPath(); g.arc(500, 500, 360, 0, Math.PI * 2); g.strokeStyle = "#383B3C"; g.lineWidth = 3; g.stroke();
  g.save();
  g.shadowColor = "#F15A24"; g.shadowBlur = 30; g.strokeStyle = "#F15A24"; g.lineWidth = 44; g.lineCap = "butt";
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * Math.PI * 2, a1 = a0 + (Math.PI * 2 * 0.6) / 24;
    g.beginPath(); g.arc(500, 500, 414, a0, a1); g.stroke();
  }
  g.restore();
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#F0EEE7"; g.font = `800 150px ${fonts.sans}`; g.fillText("+ RUN", 500, 420);
  g.fillStyle = "#8A8B86"; g.font = `700 96px ${fonts.mono}`; g.fillText("− DEBUG", 500, 600);
  g.restore();
}

/** The page's own font stacks, so canvas text matches the DOM (next/font hashes the names). */
export const pageFonts = () => ({
  sans: getComputedStyle(document.body).fontFamily,
  mono: getComputedStyle(document.querySelector(".clock__readout") ?? document.body).fontFamily,
});
