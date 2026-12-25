// The dial's geometry, shared by the SVG clock (2D tier) and the 3D dial
// texture, so both read the same. A 1000-unit square, centre 500,500.
export const C = 500;
export const RING = 440, BEZEL = 412, FACE = 404;

export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A point `r` from the centre at `deg` degrees clockwise from twelve. */
export const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};
export const tick = (deg: number, r1: number, r2: number) => {
  const a = polar(r1, deg), b = polar(r2, deg);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
};

// One path per tick family keeps the SVG small. A railway minute track:
// two rails, a sleeper every minute, a fine mark every fifth of a minute.
export const DIAL = {
  fine: range(300).filter((i) => i % 5).map((i) => tick(i * 1.2, 394, 400)).join(""),
  minutes: range(60).filter((i) => i % 5).map((i) => tick(i * 6, 382, 400)).join(""),
  hours: range(12).filter((i) => i % 3).map((i) => tick(i * 30, 372, 400)).join(""),
  knurl: range(144).map((i) => tick(i * 2.5, 418, 436)).join(""),
};
export const RAILS = [382, 400];
export const CHAPTER = 190;

const arc = (r: number, a: number, b: number) => {
  const p = polar(r, a), q = polar(r, b);
  return `M${p.x.toFixed(1)} ${p.y.toFixed(1)}A${r} ${r} 0 0 1 ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
};

/**
 * The HUD layer, drawn the same in the SVG clock and the 3D dial texture: a segmented
 * ring on the chapter circle (60 arcs of 4°) and the LCD window the
 * live London time sits in (the readout is real DOM text laid over it), with corner brackets.
 */
export const HUD = {
  ring: range(60).map((i) => arc(CHAPTER, i * 6 + 1, i * 6 + 5)).join(""),
  window: { x: 300, y: 604, w: 400, h: 72 },
  brackets: [[300, 604, 1, 1], [700, 604, -1, 1], [300, 676, 1, -1], [700, 676, -1, -1]]
    .map(([x, y, sx, sy]) => `M${x! - 8 * sx!} ${y! - 8 * sy! + 14 * sy!}V${y! - 8 * sy!}H${x! - 8 * sx! + 14 * sx!}`).join(""),
};

/** The power reserve, degrees of orange arc: 30 at rest, 120 wound full (`k` 0..1). */
export const reserveSweep = (k: number) => 30 + 90 * k;
/** Its SVG path: it ends at twelve and grows anticlockwise. */
export const reservePath = (k: number) => arc(CHAPTER, 360 - reserveSweep(k), 360);

/** Roman hours at the cardinal points. */
export const ROMAN = [{ t: "XII", d: 0 }, { t: "III", d: 90 }, { t: "VI", d: 180 }, { t: "IX", d: 270 }].map(({ t, d }) => ({ t, ...polar(282, d) }));
/** Arabic minutes, every five, just inside the railway track. */
export const MINUTE_NUMERALS = range(12).map((i) => ({ t: String((i + 1) * 5), ...polar(350, (i + 1) * 30) }));
