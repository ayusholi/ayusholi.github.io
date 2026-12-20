// Small camera parts drawn as engineering line art, scattered through the page like the
// bits on a camera bag's bench: a UV filter, a soft release, a thumb grip, a lens cap...
// Decorative only (aria-hidden); the specs are illustrative.
import type { ReactNode } from "react";

const ticks = (cx: number, cy: number, r1: number, r2: number, n: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    return `M${(cx + r1 * c).toFixed(1)} ${(cy + r1 * s).toFixed(1)}L${(cx + r2 * c).toFixed(1)} ${(cy + r2 * s).toFixed(1)}`;
  }).join("");

export const PARTS: { name: string; spec: string; art: ReactNode }[] = [
  { name: "UV filter", spec: "Ø 49 mm · multicoated", art: (
    <>
      <circle cx="60" cy="60" r="50" /><circle cx="60" cy="60" r="44" /><circle cx="60" cy="60" r="38" className="part__glass" />
      <path d={ticks(60, 60, 44, 50, 72)} className="part__fine" />
      <path d="M40 46 Q60 34 80 46" className="part__fine" />
    </>
  ) },
  { name: "Soft release", spec: "M3 thread · 12 mm", art: (
    <>
      <ellipse cx="60" cy="40" rx="34" ry="10" /><path d="M26 40 V52 Q60 70 94 52 V40" />
      <path d="M52 62 V96 H68 V62" /><path d="M52 70 H68 M52 76 H68 M52 82 H68 M52 88 H68" className="part__fine" />
      <ellipse cx="60" cy="40" rx="20" ry="5" className="part__fine" />
    </>
  ) },
  { name: "Thumb grip", spec: "Hot-shoe mount", art: (
    <>
      <path d="M18 70 H64 V58 H70 V70 H76 Q94 70 98 40 Q100 30 92 28 Q84 28 84 40 Q82 58 76 60" />
      <path d="M18 70 V80 H70 V70" /><path d="M22 80 H66" className="part__fine" />
      <path d="M90 34 h-4 M89 40 h-5 M88 46 h-6" className="part__fine" />
    </>
  ) },
  { name: "Lens cap", spec: "Ø 52 mm · pinch", art: (
    <>
      <circle cx="60" cy="60" r="48" /><circle cx="60" cy="60" r="40" className="part__fine" />
      <rect x="12" y="52" width="10" height="16" rx="2" /><rect x="98" y="52" width="10" height="16" rx="2" />
      <path d={ticks(60, 60, 30, 34, 36)} className="part__fine" />
      <text x="60" y="64" textAnchor="middle" className="part__mark">AO</text>
    </>
  ) },
  { name: "Film canister", spec: "35 mm · 36 exp", art: (
    <>
      <rect x="26" y="26" width="44" height="72" rx="4" /><rect x="34" y="16" width="28" height="10" rx="2" /><rect x="40" y="98" width="16" height="8" />
      <path d="M70 40 H96 Q102 40 102 46 V80 H70" /><path d="M76 46 h4 v6 h-4z M86 46 h4 v6 h-4z M76 72 h4 v6 h-4z M86 72 h4 v6 h-4z" className="part__fine" />
      <path d="M30 40 H66 M30 84 H66" className="part__fine" />
    </>
  ) },
  { name: "Rewind crank", spec: "Fold-out · 1:1", art: (
    <>
      <circle cx="40" cy="70" r="24" /><circle cx="40" cy="70" r="6" />
      <path d="M40 70 L92 36" /><path d="M86 30 L98 42" /><circle cx="92" cy="36" r="5" className="part__fine" />
      <path d={ticks(40, 70, 18, 24, 24)} className="part__fine" />
    </>
  ) },
  { name: "Hot-shoe cover", spec: "ISO 518", art: (
    <>
      <path d="M22 54 H98 V74 H22Z" /><path d="M30 54 V44 H90 V54" /><path d="M30 74 V82 H90 V74" className="part__fine" />
      <path d="M40 60 H80 M40 66 H80" className="part__fine" />
    </>
  ) },
  { name: "Lens hood", spec: "Vented · 40.5 mm", art: (
    <>
      <path d="M20 40 H100 L92 84 H28Z" /><ellipse cx="60" cy="84" rx="32" ry="6" />
      <rect x="34" y="52" width="14" height="14" rx="3" /><rect x="72" y="52" width="14" height="14" rx="3" />
      <path d="M24 46 H96" className="part__fine" />
    </>
  ) },
  { name: "Strap lug", spec: "Split ring · 10 mm", art: (
    <>
      <circle cx="54" cy="58" r="28" /><circle cx="58" cy="62" r="28" className="part__fine" />
      <path d="M78 30 L98 20 L104 32 L84 42" /><path d="M24 92 H52 V100 H24Z" className="part__fine" />
    </>
  ) },
];

/** One part, by index (wraps), with its label set like a parts list: name and spec. */
export const CameraPart = ({ i, className = "" }: { i: number; className?: string }) => {
  const p = PARTS[i % PARTS.length]!;
  return (
    <figure className={`part ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="part__svg" focusable="false">{p.art}</svg>
      <figcaption className="part__label"><b>{p.name}</b><span>{p.spec}</span></figcaption>
    </figure>
  );
};
