// Gold in the cracks: three strokes, for its shadow, the gold and the light along it.
import { crack, mend, SEAM } from "./kintsugi";

const Gold = ({ d, className = "" }: { d: string; className?: string }) => (
  <g className={`gold ${className}`}><path d={d} className="gold__under" /><path d={d} /><path d={d} className="gold__lit" /></g>
);

/** Where one part of the page is joined to the next: the part above ends in --prev, this one starts in --sec. */
export const Seam = ({ seed }: { seed: number }) => {
  const { line, forks } = crack(seed);
  return (
    <div className="seam" aria-hidden="true">
      <svg viewBox={`0 0 ${SEAM.w} ${SEAM.h}`} preserveAspectRatio="xMinYMin slice">
        <path d={`${line}V-10H-10Z`} className="seam__above" />
        <Gold d={forks} className="gold--fork" /><Gold d={line} />
      </svg>
    </div>
  );
};

export const Mend = ({ seed }: { seed: number }) => <svg className="mend" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><Gold d={mend(seed)} /></svg>;
