// The hero's picture scroll: a painting with a way into every collection, wound from its left roller. As the
// page scrolls the roller crosses over and leaves film behind it (styles only: scroll-driven animation).
/* eslint-disable @next/next/no-img-element -- a static export: no image optimiser to hand off to */
import type { CSSProperties } from "react";
import type { Roll } from "@/lib/content/content-types";
import { small } from "@/lib/content/digital-printouts";
import { GROUND, PAINTING, SCENE, SHORE } from "./painting";

const REEL = 6; // more covers than the reel ever pulls into view

export const Scroll = ({ rolls }: { rolls: Roll[] }) => {
  const at = (mark: string) => SCENE.findIndex((s) => s.mark === mark), afterShore = at("dragon") + 1;
  // back to front, whatever order the collections are in
  const ways = rolls.map((r) => ({ r, k: at(r.mark) })).sort((a, b) => a.k - b.k).map(({ r, k }) => {
    const s = SCENE[k]!;
    return { k, el: (
      <a key={r.id} href={`#roll-${r.id}`} className="way">
        <g className="way__art" dangerouslySetInnerHTML={{ __html: s.art }} />
        <text x={s.x} y={s.y} textAnchor="middle" className={s.pale ? "way__name way__name--pale" : "way__name"}>{r.title}</text>
      </a>
    ) };
  });
  return (
    <div className="scroll">
      {/* the covers, on film: the same links as the painting's, so kept from assistive tech and the tab order */}
      <div className="scroll__reel" aria-hidden="true">
        {rolls.slice(0, REEL).map((r, i) => {
          const f = r.frames[r.cover.frame - 1]!;
          return (
            <a key={r.id} href={`#roll-${r.id}`} tabIndex={-1} className="film" style={{ "--ar": +Math.max(0.75, f.width / f.height).toFixed(4) } as CSSProperties}>
              {/* a small copy is 1000 px along its long side: too few for a landscape at this height */}
              <img src={f.width > f.height ? f.src : small(f.src)} width={f.width} height={f.height} alt="" loading="lazy" decoding="async" style={{ objectPosition: r.cover.focus }} />
              <span className="film__edge"><b>{i + 1}</b><span>{r.title}</span><span>{i + 1}A</span></span>
            </a>
          );
        })}
      </div>
      <div className="scroll__view">
        <svg className="painting" viewBox={`0 0 ${PAINTING.w} ${PAINTING.h}`} role="group" aria-label="A painted scroll: each drawing opens a collection">
          <g dangerouslySetInnerHTML={{ __html: GROUND }} />
          {ways.filter((w) => w.k < afterShore).map((w) => w.el)}
          <g dangerouslySetInnerHTML={{ __html: SHORE }} />
          {ways.filter((w) => w.k >= afterShore).map((w) => w.el)}
          {/* silk along both edges */}
          {[0, PAINTING.h - 22].map((y) => <rect key={y} width={PAINTING.w / 0.815} height="27" fill="url(#band)" transform={`translate(0 ${y}) scale(.815)`} />)}
        </svg>
      </div>
      <div className="scroll__carry" aria-hidden="true"><i className="rod" /></div>
      <i className="rod rod--end" aria-hidden="true" />
    </div>
  );
};
