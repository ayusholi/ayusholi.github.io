// The status bar's aperture as an old light meter: a tick for each full stop, and a
// needle the controller turns as the lens opens. The number beside it says the same.
import { STOPS } from "./optics";

/** The needle's angle for openness t: f/16 at the left end of the scale, f/1.4 at the right. */
export const needleDeg = (t: number) => -50 + 100 * t;

export const FStopMeter = () => (
  <svg viewBox="-30 -27 60 30" className="meter" aria-hidden="true">
    <path d="M-16.85 -14.14A22 22 0 0 1 16.85 -14.14" />
    {STOPS.map((s, i) => <path key={s} d="M0 -22V-26" transform={`rotate(${needleDeg(i / (STOPS.length - 1))})`} />)}
    <path className="meter__needle" d="M0 0V-24" />
    <circle r="3" />
  </svg>
);
