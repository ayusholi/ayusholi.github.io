// Small things from the camera bag, cut like the drawings (same inks). Decorative; the specs are illustrative.
import type { ReactNode } from "react";

const ticks = (r1: number, r2: number, n: number, cx = 60, cy = 60) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
  return `M${(cx + r1 * c).toFixed(1)} ${(cy + r1 * s).toFixed(1)}L${(cx + r2 * c).toFixed(1)} ${(cy + r2 * s).toFixed(1)}`;
}).join("");

export const PARTS: { name: string; spec: string; art: ReactNode }[] = [
  { name: "Thumb grip", spec: "Sits in the hot shoe", art: (
    <>
      <path d="M8 30H66V46H8Z" className="p-gold" /><path d="M14 38H60" className="p-cut" />
      <path d="M56 26H84C104 26 114 44 111 66C109 86 101 100 90 98C80 96 83 82 85 70C87 56 80 50 70 50H56Z" />
      <path d="M92 62L108 65M90 70L107 74M89 78L105 82M88 86L101 90" className="p-cut" /><circle cx="74" cy="38" r="4" className="p-red" />
    </>
  ) },
  { name: "UV filter", spec: "52 mm, multicoated", art: (
    <>
      <circle cx="60" cy="60" r="54" /><path d={ticks(48, 54, 64)} className="p-cut" /><circle cx="60" cy="60" r="44" className="p-hole" />
      <circle cx="60" cy="60" r="40" className="p-gold" opacity=".32" /><path d="M34 52C38 36 50 28 66 28M42 58C44 48 52 40 62 38" className="p-line" />
    </>
  ) },
  { name: "Soft release", spec: "Screws into the shutter", art: (
    <>
      <path d="M18 34C18 20 102 20 102 34V44C102 60 18 60 18 44Z" className="p-red" /><ellipse cx="60" cy="34" rx="30" ry="6" className="p-hole" opacity=".35" />
      <path d="M50 57H70V108H50Z" className="p-gold" /><path d="M48 68L72 64M48 77L72 73M48 86L72 82M48 95L72 91M48 104L72 100" className="p-cut" />
    </>
  ) },
  { name: "Lens cap", spec: "52 mm, pinch", art: (
    <>
      <circle cx="60" cy="60" r="54" /><circle cx="60" cy="60" r="44" className="p-cut" />
      <rect x="2" y="48" width="18" height="24" rx="4" className="p-gold" /><rect x="100" y="48" width="18" height="24" rx="4" className="p-gold" />
      <text x="60" y="73" textAnchor="middle" className="p-name">AO</text>
    </>
  ) },
  { name: "Rewind crank", spec: "Folds out", art: (
    <>
      <circle cx="42" cy="74" r="36" /><path d={ticks(29, 36, 40, 42, 74)} className="p-cut" />
      <path d="M34 68L92 20L102 32L48 82Z" className="p-gold" /><circle cx="42" cy="74" r="9" className="p-hole" /><circle cx="98" cy="25" r="14" className="p-red" />
    </>
  ) },
  { name: "Lens hood", spec: "Vented", art: (
    <>
      <path d="M8 26H112L94 92H26Z" /><path d="M26 92H94V104H26Z" className="p-gold" />
      <path d="M28 44H50L52 70H36ZM70 44H92L84 70H68Z" className="p-hole" />
    </>
  ) },
];

/** One part, by index (wraps), with its name. */
export const CameraPart = ({ i }: { i: number }) => {
  const p = PARTS[i % PARTS.length]!;
  return (
    <figure className="part" aria-hidden="true">
      <svg viewBox="0 0 120 120" className="part__art">{p.art}</svg>
      <figcaption><b>{p.name}</b>{p.spec}</figcaption>
    </figure>
  );
};
