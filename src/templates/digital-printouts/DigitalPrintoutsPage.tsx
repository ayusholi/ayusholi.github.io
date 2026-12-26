// Digital Printouts: a plate broken into one piece per collection and mended with gold leads to
// every collection; each is a wall of photos under its own drawing; the camera has the last screen.
// Every photo and word is server markup, so it reads without JavaScript or WebGL; the viewer, the
// 3D camera and the motion are layered on by PhotoEffects.
/* eslint-disable @next/next/no-img-element -- a static export: no image optimiser to hand off to */
import type { CSSProperties } from "react";
import { Band, Mark, MarkSprite } from "@/features/digital-printouts/Marks";
import { PhotoEffects } from "@/features/digital-printouts/PhotoEffects";
import { Plate } from "@/features/digital-printouts/Plate";
import { shares } from "@/features/digital-printouts/rows";
import type { DigitalPrintouts, Quote, Roll } from "@/lib/content/content-types";
import { small } from "@/lib/content/digital-printouts";
import { PORTFOLIO_URL, SITE } from "@/lib/site";

const Collection = ({ roll, from }: { roll: Roll; from: number }) => {
  const share = shares(roll.frames.map((f) => f.width / f.height));
  return (
    <section className="chapter" id={`roll-${roll.id}`} aria-labelledby={`roll-${roll.id}-title`}>
      <Band />
      <header className="chapter__head">
        <Mark name={roll.mark} className="chapter__mark" />
        <div>
          <h2 id={`roll-${roll.id}-title`} className="chapter__title">{roll.title}</h2>
          {roll.caption && <p className="chapter__caption">{roll.caption}</p>}
        </div>
      </header>
      <ol className="wall">
        {roll.frames.map((f, i) => (
          <li className="frame" key={f.src} style={{ "--ar": +(f.width / f.height).toFixed(4), "--share": +share[i]!.share.toFixed(5), "--gaps": share[i]!.gaps } as CSSProperties}>
            <a className="frame__link" href={f.src} data-i={from + i} data-roll={roll.title} data-where={`Photo ${i + 1} of ${roll.frames.length}`} data-caption={f.caption}>
              <img src={small(f.src)} width={f.width} height={f.height} alt={f.alt} decoding="async" loading="lazy" />
            </a>
          </li>
        ))}
      </ol>
      <p className="chapter__back"><a href="#top" className="link">↑ All collections</a></p>
    </section>
  );
};

const Camera = ({ title, text, quotes }: DigitalPrintouts["camera"] & { quotes: Quote[] }) => (
  <section className="camera" id="camera" aria-labelledby="camera-title">
    <Mark name="blossom" className="camera__branch" />
    <div className="stage" aria-hidden="true">
      {/* the 3D camera, photographed (scripts/camera-still.mjs): it stands in until the live one is ready, and for good without WebGL or JS */}
      <img className="stage__still" src="/images/assets/camera-still.webp" width={1280} height={920} alt="" loading="lazy" decoding="async" />
      <div className="stage__canvas" />
    </div>
    <div className="camera__words">
      <h2 id="camera-title" className="camera__title">{title}</h2>
      <p className="camera__text">{text}</p>
      <button type="button" className="btn camera__flash" data-flash="">⚡︎ Fire the flash</button>
      <figure className="quote" aria-label="Quotes on seeing">
        <ol className="quote__list">
          {quotes.map((q, i) => (
            <li key={q.by} className="quote__item" hidden={i > 0}>
              <blockquote className="quote__text">“{q.text}”</blockquote>
              <p className="quote__by">{q.by}, <span>{q.role}</span></p>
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
      <p className="camera__links"><a href="#top" className="link">↑ All collections</a> <a href={PORTFOLIO_URL} className="link">← Home</a></p>
    </div>
  </section>
);

export const DigitalPrintoutsPage = ({ hero, quotes, empty, camera, rolls }: DigitalPrintouts) => {
  const from = rolls.map((_, i) => rolls.slice(0, i).reduce((n, r) => n + r.frames.length, 0));
  return (
    <>
      <a href={rolls.length ? `#roll-${rolls[0]!.id}` : "#main"} className="skip">Skip to the photos</a>
      <MarkSprite names={["blossom", ...rolls.map((r) => r.mark)]} />

      <header className="bar">
        <a href={PORTFOLIO_URL} className="bar__mark" aria-label={`${SITE.name}, home`}>AO</a>
        <p className="bar__label"><a href="#top">Digital Printouts</a></p>
        {/* the camera's flash is the light switch; these two need JS, so they only show with it */}
        <button type="button" className="bar__chip bar__toggle" data-flash="" aria-pressed="false">⚡︎ Flash <span className="bar__state" /></button>
        <button type="button" className="bar__chip bar__toggle" data-sound="" aria-pressed="true">♪ Sound <span className="bar__state" /></button>
        <a href={PORTFOLIO_URL} className="bar__chip">← Home</a>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          {rolls.length > 0 && <Plate rolls={rolls} />}
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__title">{hero.title}</h1>
            <p className="hero__lede">{rolls.length ? hero.lede : empty}</p>
          </div>
          {rolls.length ? (
            <ul className="index" aria-label="Collections">
              {rolls.map((r) => (
                <li key={r.id}><a href={`#roll-${r.id}`} className="index__link" data-roll={r.id}><Mark name={r.mark} className="index__mark" />{r.title}</a></li>
              ))}
            </ul>
          ) : <p><a href={PORTFOLIO_URL} className="btn">← Home</a></p>}
        </section>

        {rolls.map((roll, r) => <Collection key={roll.id} roll={roll} from={from[r]!} />)}
        <Camera {...camera} quotes={quotes} />
      </main>

      {rolls.length > 0 && (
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
