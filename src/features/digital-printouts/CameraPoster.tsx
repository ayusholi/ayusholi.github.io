// The X-E3 as a line drawing, laid out like the 3D model (scene/xe3.ts): the poster it replaces, and the whole
// picture without WebGL. The iris is the same maths as the 3D blades; the page's
// controller rewrites the blade paths as you scroll.
import { STOPS, irisBlades, pathOf } from "./optics";

export const LENS = { cx: 320, cy: 262, R: 64 } as const;
export const BLADES = 7;
const FOCUS = ["∞", "10", "5", "3", "2", "1.5", "1.2", "1"];

// angle of view of a 35 mm lens on the APS-C sensor's 23.5 × 15.6 mm diagonal: 2·atan(14.1/35)
const HALF = (Math.atan(Math.hypot(23.5, 15.6) / 2 / 35) * 180) / Math.PI;
const AOV = (2 * HALF).toFixed(1);
const L = -90 - HALF, R = -90 + HALF;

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
      <path d={`M${LENS.cx} ${LENS.cy} L${onArc(230, L).x} ${onArc(230, L).y} M${LENS.cx} ${LENS.cy} L${onArc(230, R).x} ${onArc(230, R).y}`} />
      <path d={`M${onArc(200, L).x} ${onArc(200, L).y} A200 200 0 0 1 ${onArc(200, R).x} ${onArc(200, R).y}`} />
    </g>
    <rect className="poster__tag" x={LENS.cx - 66} y="15" width="132" height="18" />
    <text className="poster__dim" x={LENS.cx} y="28" textAnchor="middle">{AOV}° · 35 mm</text>

    <defs>
      <pattern id="leather" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".9" className="poster__grain" /></pattern>
    </defs>

    {/* top plate (a step higher in the middle) over the covered body; dials and grip on the left, seen from the front */}
    <g className="poster__body">
      <circle cx="28" cy="182" r="8" /><circle cx="584" cy="182" r="8" />
      <rect x="40" y="196" width="532" height="190" rx="16" />
      <rect x="40" y="196" width="532" height="190" rx="16" fill="url(#leather)" />
      <path d="M38 200 V152 Q38 142 48 142 H214 Q224 142 228 134 H562 Q574 134 574 146 V200 Z" />
      {/* the finder's eyepiece shows behind the plate; the grip */}
      <path d="M452 134 V126 Q452 122 457 122 H548 Q553 122 553 126 V134" />
      <path d="M52 212 H142 Q154 212 156 226 L170 360 Q171 376 156 376 H66 Q52 376 52 362 Z" />
      {/* exposure compensation, shutter release in its power switch, shutter speed */}
      <rect x="58" y="122" width="76" height="20" rx="3" />
      <rect x="108" y="128" width="54" height="14" rx="3" /><rect x="118" y="116" width="34" height="12" rx="3" />
      <rect x="158" y="120" width="100" height="22" rx="3" />
      {/* flash folded on the hot shoe: the click target that turns the lights on (or off) */}
      <g className="poster__flash" data-flash-hit="">
        <rect x="306" y="124" width="74" height="10" rx="2" />
        <rect x="291" y="72" width="104" height="52" rx="6" />
        <rect x="301" y="80" width="84" height="32" rx="2" className="poster__diffuser" />
        <path d="M301 88 H385 M301 96 H385 M301 104 H385" className="poster__fine" />
      </g>
      {/* AF lamp, front command dial, focus-mode selector, lens release */}
      <circle cx="248" cy="158" r="9" /><circle cx="248" cy="158" r="6" className="poster__window" />
      <rect x="94" y="200" width="52" height="10" rx="3" />
      <circle cx="472" cy="346" r="25" /><rect x="467" y="326" width="10" height="40" rx="3" />
      <circle cx="204" cy="366" r="12" />
    </g>
    <g className="poster__knurl">
      <path d="M64 126 V138 M72 126 V138 M80 126 V138 M88 126 V138 M96 126 V138 M104 126 V138" />
      <path d="M166 124 V138 M174 124 V138 M182 124 V138 M190 124 V138 M198 124 V138 M206 124 V138 M214 124 V138 M222 124 V138 M230 124 V138 M238 124 V138 M246 124 V138" />
      <path d="M100 202 V208 M108 202 V208 M116 202 V208 M124 202 V208 M132 202 V208 M140 202 V208" />
    </g>
    <g className="poster__engrave">
      <text x="508" y="172" textAnchor="middle" className="poster__name">FUJIFILM</text>
      <text x="454" y="316" textAnchor="middle">S</text><text x="472" y="312" textAnchor="middle">C</text><text x="490" y="316" textAnchor="middle">M</text>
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
    <rect className="poster__tag" x={LENS.cx - 90} y="433" width="180" height="18" />
    <text className="poster__dim" x={LENS.cx} y="446" textAnchor="middle">Ø 52 mm · 7 blades</text>
  </svg>
);
