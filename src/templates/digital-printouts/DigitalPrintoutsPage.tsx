// Digital Printouts: the site seen through a camera. A hero where an X-E3 turns to
// you and you pass through its lens, then each roll as a film strip, newest first. Every photo
// and word is server markup, so it reads without JavaScript or WebGL; the
// viewfinder, the 3D camera and the motion are layered on by PhotoEffects.
/* eslint-disable @next/next/no-img-element -- a static export: no image optimiser to hand off to */
import type { CSSProperties } from "react";
import { afPoints } from "@/features/digital-printouts/af";
import { CameraPart } from "@/features/digital-printouts/CameraParts";
import { CameraPoster } from "@/features/digital-printouts/CameraPoster";
import { dxBits, edgeMarks, position } from "@/features/digital-printouts/film";
import { PhotoEffects } from "@/features/digital-printouts/PhotoEffects";
import { Shashin } from "@/features/digital-printouts/Shashin";
import type { DigitalPrintouts, Roll } from "@/lib/content/content-types";
import { PORTFOLIO_URL, SITE } from "@/lib/site";

const AF = afPoints(15, 9);
const VF_W = 1500, VF_H = 1000, AF_S = 22; // the viewfinder's 3:2 frame, and one AF point's size

const Viewfinder = () => (
  <div className="vf" aria-hidden="true">
    <span className="vf__corner vf__corner--tl" /><span className="vf__corner vf__corner--tr" />
    <span className="vf__corner vf__corner--bl" /><span className="vf__corner vf__corner--br" />
    <svg className="vf__frame" viewBox={`0 0 ${VF_W} ${VF_H}`} preserveAspectRatio="none">
      <path className="vf__thirds" d={`M${VF_W / 3} 0V${VF_H}M${(2 * VF_W) / 3} 0V${VF_H}M0 ${VF_H / 3}H${VF_W}M0 ${(2 * VF_H) / 3}H${VF_W}`} />
      {/* golden-ratio ticks on the frame's edges */}
      <path className="vf__phi" d={[0.382, 0.618].map((g) => `M${g * VF_W} 0v24M${g * VF_W} ${VF_H}v-24M0 ${g * VF_H}h24M${VF_W} ${g * VF_H}h-24`).join("")} />
      {AF.map((p, i) => {
        const x = p.x * VF_W, y = p.y * VF_H;
        return (
          <g key={i} className={p.cross ? "vf__pt vf__pt--cross" : "vf__pt"}>
            <rect x={x - AF_S / 2} y={y - AF_S / 2} width={AF_S} height={AF_S} />
            {p.cross && <path d={`M${x - 6} ${y}h12M${x} ${y - 6}v12`} />}
          </g>
        );
      })}
      {/* the lock: four corner brackets round one point, moved by the controller */}
      <path className="vf__lock" data-af-lock="" style={{ transform: `translate(${VF_W / 2}px, ${VF_H / 2}px)` }}
        d="M-24 -12V-24H-12M12 -24H24V-12M24 12V24H12M-12 24H-24V12" />
    </svg>
  </div>
);

const StatusBar = ({ lcd, rolls }: { lcd: string; rolls: number }) => (
  <div className="lcd">
    <p className="lcd__pos" data-pos="">{lcd}</p>
    {/* the scale along the bottom of a Fujifilm finder: a mark per roll, and a pointer at where you are */}
    {rolls > 0 && (
      <span className="lcd__scale" aria-hidden="true">
        {Array.from({ length: rolls + 1 }, (_, i) => <i key={i} style={{ left: `${(i / rolls) * 100}%` }} />)}
        <b data-scale="" />
      </span>
    )}
    <p className="lcd__f" aria-hidden="true">
      <svg viewBox="-1 -1 2 2" className="lcd__iris"><circle r="0.96" /><path data-mini-iris="" /></svg>
      <span data-fstop="">f/16</span>
    </p>
    <p className="lcd__note">Aperture is illustrative</p>
  </div>
);

/** One photo from the roll, filling the screen. It stays put while the film strip rises over it, like a shutter's second curtain. */
const Opener = ({ roll }: { roll: Roll }) => {
  const f = roll.frames[(roll.opener?.frame ?? 1) - 1]!;
  return (
    <div className="opener">
      <img className="opener__img" src={f.src} width={f.width} height={f.height} alt="" loading="lazy" decoding="async" style={{ objectPosition: roll.opener?.focus }} />
      <div className="opener__words">
        <h2 id={`roll-${roll.id}-title`} className="roll__title">{roll.title}</h2>
        {roll.caption && <p className="roll__caption">{roll.caption}</p>}
      </div>
    </div>
  );
};

export const DigitalPrintoutsPage = ({ hero, quotes, empty, closing, rolls }: DigitalPrintouts) => {
  const total = rolls.reduce((n, r) => n + r.frames.length, 0);
  const cover = hero.cover;
  let flat = 0;
  return (
    <>
      <a href={rolls.length ? `#roll-${rolls[0]!.id}` : "#main"} className="skip">Skip to the photos</a>
      <Viewfinder />

      <header className="bar">
        <a href={PORTFOLIO_URL} className="bar__mark" aria-label={`${SITE.name}, home`}>AO</a>
        <p className="bar__label">Digital Printouts</p>
        {/* the camera's flash is the light switch; these two need JS, so they only show with it */}
        <button type="button" className="bar__chip bar__toggle" data-flash="" aria-pressed="false">⚡︎ Flash <span className="bar__state">light</span></button>
        <button type="button" className="bar__chip bar__toggle" data-sound="" aria-pressed="true">♪ Sound <span className="bar__state">on</span></button>
        <a href={PORTFOLIO_URL} className="bar__chip">← Home</a>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero__pin">
            <img className="hero__bg" src={cover.src} width={cover.width} height={cover.height} alt="" fetchPriority="high" decoding="async" />
            <img className="hero__iris" src={cover.src} width={cover.width} height={cover.height} alt="" aria-hidden="true" decoding="async" />
            <div className="hero__ceiling" aria-hidden="true" />
            <Shashin />
            <div className="hero__left">
              <div className="stage" aria-hidden="true">
                <CameraPoster />
                {/* the 3D camera, photographed (scripts/camera-still.mjs): there from the first paint until the live one takes over */}
                <img className="stage__still" src="/images/assets/camera-still.webp" width={1280} height={920} alt="" decoding="async" />
                <div className="stage__canvas" />
              </div>
              <figure className="quote" aria-label="Quotes on seeing">
                <ol className="quote__list">
                  {quotes.map((q, i) => (
                    <li key={q.by} className="quote__item" hidden={i > 0}>
                      <blockquote className="quote__text">“{q.text}”</blockquote>
                      <p className="quote__by">{q.by} <span>· {q.role}</span></p>
                    </li>
                  ))}
                </ol>
                {quotes.length > 1 && (
                  <p className="quote__ctl">
                    <button type="button" className="quote__btn" data-quote-next="">↻ Next quote</button>
                    <button type="button" className="quote__btn" data-quote-pause="" aria-pressed="false">❚❚ Pause</button>
                  </p>
                )}
              </figure>
            </div>
            <div className="hero__copy">
              <h1 id="hero-title" className="hero__title">{hero.title}</h1>
              <p className="hero__lede">{rolls.length ? hero.lede : empty}</p>
              {rolls.length ? (
                <>
                  <ul className="index" aria-label="Rolls">
                    {rolls.map((r) => (
                      <li key={r.id}><a href={`#roll-${r.id}`} className="index__link">{r.title}</a></li>
                    ))}
                  </ul>
                  <a href={`#roll-${rolls[0]!.id}`} className="btn">Start viewing ↓</a>
                </>
              ) : <a href={PORTFOLIO_URL} className="btn">← Home</a>}
            </div>
          </div>
        </section>

        {rolls.map((roll, r) => (
          <section className="chapter" id={`roll-${roll.id}`} key={roll.id} aria-labelledby={`roll-${roll.id}-title`}>
            <Opener roll={roll} />
            <div className="roll">
              <div className="roll__pin">
                <header className="roll__head">
                  <p className="roll__name" aria-hidden="true">{roll.title}</p>
                  <CameraPart i={r + 1} className="part--head" />
                  <span className="dx" aria-hidden="true">{dxBits(r).map((on, k) => <i key={k} className={on ? "on" : undefined} />)}</span>
                </header>
                <div className="strip">
                  <ol className="strip__track">
                    {roll.frames.map((f, i) => {
                      const m = edgeMarks(i), at = flat++;
                      return (
                        <li className="frame" key={f.src + i} style={{ "--arw": f.width, "--arh": f.height } as CSSProperties}>
                          <span className="frame__edge" aria-hidden="true"><b>{m.num}</b><span>{m.half}</span><span>AO</span></span>
                          <a className="frame__link" href={f.src} data-i={at} data-roll={roll.title} data-where={`Frame ${i + 1} of ${roll.frames.length}`} data-caption={f.caption}>
                            <img src={f.src} width={f.width} height={f.height} alt={f.alt} decoding="async" loading="lazy" />
                            <span className="sr-only">{position(r + 1, rolls.length, i + 1, roll.frames.length).text}</span>
                          </a>
                          <span className="frame__af" aria-hidden="true">▣ AF</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            </div>
          </section>
        ))}

        {rolls.length > 0 && (
          <section className="end" aria-labelledby="end-title">
            <span className="end__leader" aria-hidden="true" />
            <div className="end__parts"><CameraPart i={3} /><CameraPart i={5} /><CameraPart i={8} /></div>
            <h2 id="end-title" className="end__title">End of film</h2>
            <p className="end__text">{closing}</p>
            <p className="end__links"><a href="#top" className="btn">Back to the first frame ↑</a> <a href={PORTFOLIO_URL} className="btn">← Home</a></p>
          </section>
        )}
      </main>

      <StatusBar lcd={rolls.length ? hero.title : "Film loading"} rolls={rolls.length} />
      <p className="sr-only" aria-live="polite" data-announce="" />

      {total > 0 && (
        <dialog className="viewer" aria-labelledby="viewer-title">
          <figure className="viewer__fig">
            <img className="viewer__img" alt="" draggable={false} />
            <figcaption className="viewer__caption">
              <h2 id="viewer-title" className="viewer__title" aria-live="polite">Photo</h2>
              <p className="sr-only" data-viewer-pos="" />
              <p className="viewer__note" />
            </figcaption>
          </figure>
          <button type="button" className="viewer__nav viewer__nav--prev" data-prev="">‹ Previous</button>
          <button type="button" className="viewer__nav viewer__nav--next" data-next="">Next ›</button>
          <form method="dialog"><button className="viewer__close" type="submit">Close ✕</button></form>
        </dialog>
      )}
      <PhotoEffects />
    </>
  );
};
