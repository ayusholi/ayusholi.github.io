import type { CSSProperties } from "react";
import { ClockHands } from "./ClockHands";
import { BEZEL, C, CHAPTER, DIAL, FACE, HUD, MINUTE_NUMERALS, RAILS, RING, ROMAN, polar, range } from "./dial";
import { GEARS, TOOTH_DEPTH, gearPath, pitchRadius, type Gear } from "./gears";

// The hero instrument: gears behind, the dial, then the live hands on top.
// Everything but the hands is static server markup; the gears turn with CSS.
// This is the 2D tier and the poster the 3D movement loads over.
const NOTE = GEARS[GEARS.length - 1]!;

const GearPart = ({ g }: { g: Gear }) => {
  const r = pitchRadius(g.teeth);
  const half = r + TOOTH_DEPTH;
  const style = {
    left: `${(g.x - half) / 10}%`, top: `${(g.y - half) / 10}%`, width: `${(2 * half) / 10}%`,
    "--r0": `${g.rotation.toFixed(3)}deg`, "--T": `${g.period}s`, "--dir": g.dir,
  } as CSSProperties;
  const spokes = g.teeth >= 24 ? 5 : 0;
  return (
    <svg className={`clock__gear clock__gear--${g.id}`} style={style} viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} aria-hidden="true" data-teeth={g.teeth} data-dir={g.dir}>
      <path d={gearPath(g.teeth, r, TOOTH_DEPTH)} className="gear__body" />
      {spokes > 0 && <circle r={r * 0.74} className="gear__well" />}
      {range(spokes).map((i) => (
        <rect key={i} x={-r * 0.06} y={-r * 0.76} width={r * 0.12} height={r * 0.78} transform={`rotate(${(360 / spokes) * i})`} className="gear__body" />
      ))}
      <circle r={Math.max(14, r * 0.22)} className="gear__hub" />
      <circle r={6} className="gear__axle" />
    </svg>
  );
};

export const MechanicalClock = () => (
  <div className="clock">
    {GEARS.map((g) => <GearPart key={g.id} g={g} />)}

    <svg className="clock__dial" viewBox="0 0 1000 1000" aria-hidden="true">
      <defs>
        <linearGradient id="ck-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3f4244" />
          <stop offset=".35" stopColor="#151718" />
          <stop offset=".62" stopColor="#2c2f31" />
          <stop offset="1" stopColor="#0d0e0f" />
        </linearGradient>
        <radialGradient id="ck-face" cx=".5" cy=".42" r=".6">
          <stop offset="0" stopColor="#3A3D3F" />
          <stop offset="1" stopColor="#2A2D2F" />
        </radialGradient>
        <path id="ck-arc-top" d={`M${C - 427} ${C}A427 427 0 0 1 ${C + 427} ${C}`} />
        <path id="ck-arc-bottom" d={`M${C - 427} ${C}A427 427 0 0 0 ${C + 427} ${C}`} />
      </defs>

      <circle cx={C} cy={C} r={RING} fill="url(#ck-ring)" />
      <path d={DIAL.knurl} className="dial__knurl" />
      <circle cx={C} cy={C} r={BEZEL} className="dial__bezel" />
      <circle cx={C} cy={C} r={FACE} fill="url(#ck-face)" />

      <text className="dial__engrave"><textPath href="#ck-arc-top" startOffset="50%" textAnchor="middle">51°30′N · 0°07′W · EUROPE/LONDON</textPath></text>
      <text className="dial__engrave"><textPath href="#ck-arc-bottom" startOffset="50%" textAnchor="middle" dominantBaseline="hanging">NEPAL → LONDON · AO–01</textPath></text>

      <path d={DIAL.fine} className="dial__fine" />
      {RAILS.map((r) => <circle key={r} cx={C} cy={C} r={r} className="dial__rail" />)}
      <path d={DIAL.minutes} className="dial__minute" />
      <path d={DIAL.hours} className="dial__hour" />
      <circle cx={C} cy={C} r={CHAPTER} className="dial__chapter" />
      <path d={HUD.ring} className="dial__hudring" />
      <path d={HUD.accent} className="dial__hudaccent" />
      <rect x={HUD.window.x} y={HUD.window.y} width={HUD.window.w} height={HUD.window.h} rx={4} className="dial__window" />
      <path d={HUD.brackets} className="dial__bracket" />

      {ROMAN.map(({ t, x, y }) => <text key={t} x={x} y={y} className="dial__numeral" textAnchor="middle" dominantBaseline="central">{t}</text>)}
      {MINUTE_NUMERALS.map(({ t, x, y }) => <text key={t} x={x} y={y} className="dial__minnum" textAnchor="middle" dominantBaseline="central">{t}</text>)}
      <text x={C} y={C - 104} className="dial__label" textAnchor="middle">LONDON</text>
    </svg>

    {/* electronics: three traces run from the case to a control chip in the poster's corner */}
    <svg className="clock__circuit" viewBox="0 0 1000 1000" aria-hidden="true">
      {[125, 135, 145].map((a, i) => {
        const p = polar(RING + 4, a), xt = 815 + i * 30;
        return (
          <g key={a}>
            <path d={`M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${xt} 860`} className={i === 1 ? "circuit__trace circuit__trace--live" : "circuit__trace"} />
            <circle cx={xt} cy={860} r={5} className="circuit__via" />
          </g>
        );
      })}
      <rect x={800} y={860} width={90} height={60} rx={3} className="circuit__chip" />
      <path d={range(6).map((i) => `M${812 + i * 13} 920v10`).join("")} className="circuit__trace" />
    </svg>

    {/* a drafting note on the train: real figures from gears.ts */}
    <svg className="clock__notes" viewBox="0 0 1000 1000" aria-hidden="true">
      <path d={`M${NOTE.x} ${NOTE.y}V1004H420`} className="note__line" />
      <circle cx={NOTE.x} cy={NOTE.y} r={5} className="note__dot" />
      <text x={NOTE.x + 14} y={992} className="note__text">{`${GEARS.map((g) => g.teeth).join(":")} TRAIN · ${NOTE.teeth}T · ${NOTE.period} S/REV`}</text>
    </svg>

    <ClockHands />
  </div>
);
