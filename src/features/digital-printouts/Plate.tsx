// The hero's plate: each piece is a collection's cover photo and a way into it. The list beside
// it holds the same links in words, so the plate is hidden from assistive tech and the tab order.
import type { CSSProperties } from "react";
import type { Roll } from "@/lib/content/content-types";
import { small } from "@/lib/content/digital-printouts";
import { breakPlate, cover, PLATE_R } from "./plate";

export const Plate = ({ rolls }: { rolls: Roll[] }) => {
  const { pieces, seams } = breakPlate(rolls.length);
  return (
    <svg className="plate" viewBox="-376 -376 752 752" aria-hidden="true">
      <defs>
        <clipPath id="plate-rim"><circle r={PLATE_R} /></clipPath>
        {pieces.map((p, i) => <clipPath key={i} id={`piece-${i}`}><path d={p.d} /></clipPath>)}
        <radialGradient id="plate-glaze" cx=".36" cy=".28" r=".9">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopOpacity=".4" />
        </radialGradient>
        <g id="plate-seams">{seams.map((d) => <path key={d} d={d} pathLength={1} className="seam" />)}</g>
      </defs>
      <circle cy="8" r={PLATE_R + 7} className="plate__foot" />
      <circle r={PLATE_R + 5} className="plate__rim" />
      <circle r={PLATE_R} className="plate__clay" />
      {pieces.map((p, i) => {
        const roll = rolls[i]!, f = roll.frames[roll.cover.frame - 1]!, at = cover(p.box, f, roll.cover.focus);
        return (
          <a key={roll.id} href={`#roll-${roll.id}`} tabIndex={-1} className="piece" data-roll={roll.id} style={{ "--dx": `${(p.centre[0] * 0.09).toFixed(1)}px`, "--dy": `${(p.centre[1] * 0.09).toFixed(1)}px` } as CSSProperties}>
            <g clipPath="url(#plate-rim)"><image clipPath={`url(#piece-${i})`} href={small(f.src)} x={at.x} y={at.y} width={at.w} height={at.h} /></g>
          </a>
        );
      })}
      <g clipPath="url(#plate-rim)" className="plate__gold">
        <circle r={PLATE_R} fill="url(#plate-glaze)" />
        <use href="#plate-seams" className="seams seams--under" x="1" y="2" /><use href="#plate-seams" className="seams" /><use href="#plate-seams" className="seams seams--lit" x="-1" y="-1" />
      </g>
    </svg>
  );
};
