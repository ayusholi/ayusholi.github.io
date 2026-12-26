// A 35 mm film canister with a collection's drawing on its label. Its colours come from the page (.can--n in the styles).
import type { Mark } from "@/lib/content/content-types";

const LABELS = 5;
/** A film code: twelve squares, the ends always bare metal, like the frame bits of a real DX code. */
const code = (i: number) => {
  const bits = (Math.imul(i + 1, 2654435761) >>> 0).toString(2).padStart(32, "0");
  return Array.from({ length: 12 }, (_, k) => (k === 0 || k === 11 || bits[k + 8] === "1" ? `M${62 + (k % 6) * 6} ${151 + Math.floor(k / 6) * 6}h5v5h-5z` : "")).join("");
};

export const Canister = ({ mark, i, className = "" }: { mark: Mark; i: number; className?: string }) => (
  <svg viewBox="0 0 124 200" className={`can can--${i % LABELS} ${className}`} aria-hidden="true">
    <g className="can__tongue"><path d="M108 40H150V168H108Z" className="can__film" /><path d="M117 46h11v9h-11zM134 46h11v9h-11zM117 153h11v9h-11zM134 153h11v9h-11z" className="can__hole" /></g>
    <path d="M38 4H74V26H38Z" className="can__cap" /><path d="M44 4V24M50 4V24M56 4V24M62 4V24M68 4V24" className="can__rib" />
    <rect x="100" y="34" width="14" height="140" rx="3" className="can__lip" />
    <rect x="8" y="22" width="96" height="164" rx="5" className="can__label" />
    <rect x="4" y="20" width="104" height="16" rx="5" className="can__cap" /><rect x="4" y="174" width="104" height="16" rx="5" className="can__cap" />
    <path d="M6 25H106M6 179H106" className="can__rib" />
    <use href={`#mark-${mark}`} x="14" y="46" width="84" height="84" />
    <text x="15" y="162" className="can__name">35 mm</text><path d={code(i)} className="can__code" />
    <path d="M8 22H30V186H8Z" fill="#fff" opacity=".12" /><path d="M84 22H104V186H84Z" opacity=".16" />
  </svg>
);
