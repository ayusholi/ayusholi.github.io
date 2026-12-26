// The drawings on the page: one hidden sprite, and small <use>s of it.
import type { Mark as Name } from "@/lib/content/content-types";
import { BAND, symbols } from "./marks";

export const MarkSprite = ({ names }: { names: Name[] }) => (
  <svg width="0" height="0" className="sprite" aria-hidden="true">
    <g dangerouslySetInnerHTML={{ __html: symbols(names) }} />
    <pattern id="band" width={BAND.w} height={BAND.h} patternUnits="userSpaceOnUse">
      <rect width={BAND.w} height={BAND.h} className="band__ground" />
      <path d={BAND.d[0]} className="band__pale" /><path d={BAND.d[1]} className="band__gold" />
    </pattern>
  </svg>
);

export const Mark = ({ name, className }: { name: Name; className?: string }) => (
  <svg viewBox="-105 -105 210 210" className={className} aria-hidden="true"><use href={`#mark-${name}`} x="-105" y="-105" width="210" height="210" /></svg>
);

/** A strip of woven cloth across the page. */
export const Band = () => <svg className="band" aria-hidden="true"><rect width="100%" height="100%" fill="url(#band)" /></svg>;
