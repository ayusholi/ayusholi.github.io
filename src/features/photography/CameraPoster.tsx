// A film camera as a line drawing (dials, lever, crank, a flash on the shoe): the poster the 3D camera replaces, and the whole
// picture without WebGL. The iris is the same maths as the 3D blades; the page's
// controller rewrites the blade paths as you scroll.
import { STOPS, irisBlades, pathOf } from "./optics";

export const LENS = { cx: 320, cy: 262, R: 64 } as const;
export const BLADES = 7;
const FOCUS = ["∞", "10", "5", "3", "2", "1.5", "1.2", "1"];

// angle-of-view of a 50 mm lens on the 36 × 24 mm frame's diagonal (43.27 mm): 2·atan(21.6/50)
const AOV = ((2 * Math.atan(43.27 / 2 / 50) * 180) / Math.PI).toFixed(1);

const onArc = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: (LENS.cx + r * Math.cos(a)).toFixed(1), y: (LENS.cy + r * Math.sin(a)).toFixed(1) };
};

export const CameraPoster = ({ open = 0.25 }: { open?: number }) => (
  <svg className="poster" viewBox="0 0 640 460" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="iris-clip"><circle cx={LENS.cx} cy={LENS.cy} r={LENS.R} /></clipPath>
    </defs>
    {/* construction lines: the lens axis, and the angle of view it takes in */}
    <g className="poster__guide">
      <line x1="0" y1={LENS.cy} x2="640" y2={LENS.cy} />
      <line x1={LENS.cx} y1="20" x2={LENS.cx} y2="450" />
      <path d={`M${LENS.cx} ${LENS.cy} L${onArc(230, -113.4).x} ${onArc(230, -113.4).y} M${LENS.cx} ${LENS.cy} L${onArc(230, -66.6).x} ${onArc(230, -66.6).y}`} />
      <path d={`M${onArc(200, -113.4).x} ${onArc(200, -113.4).y} A200 200 0 0 1 ${onArc(200, -66.6).x} ${onArc(200, -66.6).y}`} />
    </g>
    <text className="poster__dim" x={LENS.cx} y="28" textAnchor="middle">{AOV}° · 50 mm</text>

    <defs>
      <pattern id="leather" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".9" className="poster__grain" /></pattern>
    </defs>

    {/* a rangefinder-style film body: chrome top deck, leatherette below, dials on top */}
    <g className="poster__body">
      <rect x="40" y="150" width="560" height="230" rx="22" />
      <line x1="40" y1="192" x2="600" y2="192" />
      <rect x="44" y="194" width="552" height="182" rx="18" fill="url(#leather)" />
      {/* strap lugs */}
      <circle cx="32" cy="176" r="7" /><circle cx="608" cy="176" r="7" />
      {/* rewind knob with its folded crank, and the ISO window */}
      <rect x="88" y="116" width="60" height="34" rx="3" />
      <path d="M96 116 V106 H140 V116 M118 106 V96 L150 92" /><circle cx="150" cy="92" r="4" />
      <rect x="160" y="132" width="44" height="18" rx="2" />
      {/* flash on the hot shoe: the click target that turns the lights on (or off) */}
      <g className="poster__flash" data-flash-hit="">
        <rect x="280" y="138" width="40" height="12" rx="2" />
        <rect x="270" y="92" width="60" height="46" rx="5" />
        <rect x="276" y="98" width="48" height="22" rx="2" className="poster__diffuser" />
        <path d="M280 104 H320 M280 110 H320 M280 116 H320" className="poster__fine" />
        <circle cx="282" cy="129" r="3" className="poster__ready" />
      </g>
      {/* shutter-speed dial with the release in its centre, exposure-compensation dial, advance lever */}
      <rect x="430" y="112" width="84" height="38" rx="3" />
      <ellipse cx="472" cy="112" rx="42" ry="9" />
      <rect x="464" y="94" width="16" height="12" rx="2" /><ellipse cx="472" cy="94" rx="10" ry="3" />
      <rect x="528" y="124" width="52" height="26" rx="3" /><ellipse cx="554" cy="124" rx="26" ry="6" />
      <path d="M512 104 L594 92 L598 98 L516 110 Z" />
      {/* frame counter, viewfinder and rangefinder windows, self-timer lamp */}
      <rect x="396" y="160" width="30" height="18" rx="2" />
      <rect x="466" y="204" width="104" height="58" rx="5" className="poster__window" />
      <rect x="70" y="206" width="44" height="28" rx="4" className="poster__window" />
      <circle cx="140" cy="220" r="7" />
      {/* front command dial, focus-mode lever, lens release, the grip */}
      <rect x="518" y="300" width="40" height="14" rx="3" />
      <path d="M572 330 h18 v10 h-18z" /><circle cx="478" cy="340" r="10" />
      <rect x="56" y="250" width="54" height="112" rx="12" />
    </g>
    <g className="poster__knurl">
      <path d="M94 120 V146 M102 120 V146 M110 120 V146 M118 120 V146 M126 120 V146 M134 120 V146 M142 120 V146" />
      <path d="M436 118 V146 M444 118 V146 M452 118 V146 M460 118 V146 M468 118 V146 M476 118 V146 M484 118 V146 M492 118 V146 M500 118 V146 M508 118 V146" />
      <path d="M534 130 V146 M542 130 V146 M550 130 V146 M558 130 V146 M566 130 V146 M574 130 V146" />
      <path d="M522 303 V311 M528 303 V311 M534 303 V311 M540 303 V311 M546 303 V311 M552 303 V311" />
    </g>
    <g className="poster__engrave">
      <text x="182" y="145" textAnchor="middle">ISO 400</text>
      <text x="411" y="173" textAnchor="middle">24</text>
      <text x="472" y="138" textAnchor="middle">1/125</text>
      <text x="554" y="142" textAnchor="middle">±0</text>
    </g>

    {/* lens: barrel, focus ring (knurled), aperture ring (engraved), front glass, iris */}
    <circle className="poster__body" cx={LENS.cx} cy={LENS.cy} r="140" />
    <circle className="poster__knurl" cx={LENS.cx} cy={LENS.cy} r="137" strokeWidth="5" strokeDasharray="1 3" />
    <circle className="poster__body" cx={LENS.cx} cy={LENS.cy} r="134" />
    <circle className="poster__knurl" cx={LENS.cx} cy={LENS.cy} r="122" strokeWidth="12" strokeDasharray="2 4" />
    <circle className="poster__body" cx={LENS.cx} cy={LENS.cy} r="112" />
    <circle className="poster__body" cx={LENS.cx} cy={LENS.cy} r="90" />
    <circle className="poster__body" cx={LENS.cx} cy={LENS.cy} r="72" />
    <g className="poster__engrave">
      {STOPS.map((s, i) => { const p = onArc(101, -150 + i * (120 / (STOPS.length - 1))); return <text key={s} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">{s}</text>; })}
      {FOCUS.map((s, i) => { const p = onArc(101, 30 + i * (120 / (FOCUS.length - 1))); return <text key={s} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle">{s}</text>; })}
    </g>
    <g className="poster__iris" clipPath="url(#iris-clip)">
      <circle cx={LENS.cx} cy={LENS.cy} r={LENS.R} className="poster__glass" />
      {irisBlades(BLADES, open).map((b, i) => <path key={i} className="poster__blade" d={pathOf(b, LENS.R, LENS.cx, LENS.cy)} />)}
    </g>
    <circle className="poster__signal" cx={LENS.cx} cy={LENS.cy} r="3" />

    {/* dimension line: the filter thread */}
    <g className="poster__guide">
      <path d={`M${LENS.cx - 134} 420 H${LENS.cx + 134} M${LENS.cx - 134} 412 V428 M${LENS.cx + 134} 412 V428`} />
    </g>
    <text className="poster__dim" x={LENS.cx} y="446" textAnchor="middle">Ø 58 mm · 7 blades</text>
  </svg>
);
