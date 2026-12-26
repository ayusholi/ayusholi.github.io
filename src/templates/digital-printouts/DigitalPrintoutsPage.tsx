// Digital Printouts: a painted scroll leads to every collection; the camera takes a film and shows what's on
// it; each collection is its canister and the film pulled out of it, in rows; and gold mends the joins.
// Every photo and word is server markup, so it reads without JavaScript or WebGL; the viewer, the
// 3D camera and the motion are layered on by PhotoEffects.
/* eslint-disable @next/next/no-img-element -- a static export: no image optimiser to hand off to */
import type { CSSProperties } from "react";
import { CameraPart } from "@/features/digital-printouts/CameraParts";
import { Canister } from "@/features/digital-printouts/Canister";
import { Mend, Seam } from "@/features/digital-printouts/Kintsugi";
import { Mark, MarkSprite } from "@/features/digital-printouts/Marks";
import { PhotoEffects } from "@/features/digital-printouts/PhotoEffects";
import { shares } from "@/features/digital-printouts/rows";
import { Scroll } from "@/features/digital-printouts/Scroll";
import type { DigitalPrintouts, Quote, Roll } from "@/lib/content/content-types";
import { small } from "@/lib/content/digital-printouts";
import { PORTFOLIO_URL, SITE } from "@/lib/site";

const cover = (r: Roll) => r.frames[r.cover.frame - 1]!;

/** Pick a film and the camera shows its cover photo. Radios and :has(), so it works without JavaScript. */
const Camera = ({ title, text, rolls }: DigitalPrintouts["camera"] & { rolls: Roll[] }) => (
  <section className="camera" id="camera" aria-labelledby="camera-title">
    <style dangerouslySetInnerHTML={{ __html: rolls.map((r) => `.camera:has(#film-${r.id}:checked) [data-film="${r.id}"]{display:block;visibility:visible}`).join("") }} />
    <div className="camera__words">
      <h2 id="camera-title" className="camera__title">{title}</h2>
      <p className="camera__text">{text}</p>
    </div>
    <div className="stage" aria-hidden="true">
      {/* the 3D camera, photographed (scripts/camera-still.mjs): it stands in until the live one is ready, and for good without WebGL or JS */}
      <img className="stage__still" src="/images/assets/camera-still.webp" width={1280} height={920} alt="" loading="lazy" decoding="async" />
      <div className="lens">
        {rolls.map((r) => <img key={r.id} className="lens__photo" data-film={r.id} src={small(cover(r).src)} width={cover(r).width} height={cover(r).height} alt="" loading="lazy" decoding="async" style={{ objectPosition: r.cover.focus }} />)}
      </div>
      <div className="stage__canvas" />
    </div>
    <div className="loaded">
      {rolls.map((r) => (
        <div key={r.id} className="loaded__film" data-film={r.id}>
          <Mark name={r.mark} className="loaded__mark" />
          <p className="loaded__title">{r.title}</p>
          {r.caption && <p className="loaded__caption">{r.caption}</p>}
          <a href={`#roll-${r.id}`} className="shutter" data-open=""><i aria-hidden="true" />Open this film<span className="sr-only">: {r.title}</span></a>
        </div>
      ))}
    </div>
    <fieldset className="shelf">
      <legend className="sr-only">Films</legend>
      {rolls.map((r, i) => (
        <label key={r.id} className="shelf__film">
          <input type="radio" name="film" className="sr-only" id={`film-${r.id}`} value={small(cover(r).src)} defaultChecked={i === 0} data-focus={r.cover.focus} />
          <Canister mark={r.mark} i={i} />
          <span>{r.title}</span>
        </label>
      ))}
    </fieldset>
  </section>
);

const Collection = ({ roll, i, from }: { roll: Roll; i: number; from: number }) => {
  const { can, photos } = shares(roll.frames.map((f) => f.width / f.height));
  return (
    <section className={`chapter ${i % 2 ? "" : "chapter--alt"}`} id={`roll-${roll.id}`} aria-labelledby={`roll-${roll.id}-title`}>
      <Seam seed={i + 1} />
      <header className="chapter__head">
        <div>
          <h2 id={`roll-${roll.id}-title`} className="chapter__title">{roll.title}</h2>
          {roll.caption && <p className="chapter__caption">{roll.caption}</p>}
        </div>
        {i % 2 === 0 && <CameraPart i={i / 2} />}
      </header>
      <div className="wall" style={{ "--n": photos[0]!.n } as CSSProperties}>
        <div className="wall__can" style={{ "--share": +can.toFixed(5) } as CSSProperties}><Canister mark={roll.mark} i={i} /></div>
        <ol className="wall__film">
          {roll.frames.map((f, k) => {
            const p = photos[k]!;
            return (
              <li className={`frame film ${p.first ? "frame--first" : ""}`} key={f.src} style={{ "--ar": +(f.width / f.height).toFixed(4), "--share": +p.share.toFixed(5), "--n": p.n } as CSSProperties}>
                <a className="frame__link" href={f.src} data-i={from + k} data-roll={roll.title} data-where={`Photo ${k + 1} of ${roll.frames.length}`} data-caption={f.caption}>
                  <img src={small(f.src)} width={f.width} height={f.height} alt={f.alt} decoding="async" loading="lazy" />
                  {k === roll.cover.frame - 1 && <Mend seed={i + 1} />}
                </a>
                <span className="film__edge" aria-hidden="true"><b>{k + 1}</b><span>{roll.title}</span><span>{k + 1}A</span></span>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="chapter__back"><a href="#top" className="link">↑ All collections</a></p>
    </section>
  );
};

const End = ({ title, text, quotes, alt }: DigitalPrintouts["end"] & { quotes: Quote[]; alt: boolean }) => (
  <section className={`end chapter ${alt ? "chapter--alt" : ""}`} aria-labelledby="end-title">
    <Seam seed={99} />
    <div className="end__leader film" aria-hidden="true" />
    <div className="end__in">
      <div>
        <h2 id="end-title" className="end__title">{title}</h2>
        <p className="chapter__caption">{text}</p>
        <p className="end__links"><a href="#top" className="link">↑ All collections</a> <a href={PORTFOLIO_URL} className="link">← Home</a></p>
      </div>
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
      <div className="end__parts"><CameraPart i={1} /><CameraPart i={2} /><CameraPart i={3} /></div>
    </div>
  </section>
);

export const DigitalPrintoutsPage = ({ hero, quotes, empty, camera, end, rolls }: DigitalPrintouts) => {
  const from = rolls.map((_, i) => rolls.slice(0, i).reduce((n, r) => n + r.frames.length, 0));
  return (
    <>
      <a href={rolls.length ? `#roll-${rolls[0]!.id}` : "#main"} className="skip">Skip to the photos</a>
      <MarkSprite names={rolls.map((r) => r.mark)} />

      <header className="bar">
        <a href={PORTFOLIO_URL} className="bar__mark" aria-label={`${SITE.name}, home`}>AO</a>
        <p className="bar__label"><a href="#top">Digital Printouts</a></p>
        {/* the camera's flash is the light switch; these two need JS, so they only show with it */}
        <button type="button" className="bar__chip bar__toggle" data-flash="" aria-pressed="false">⚡︎ Flash <span className="bar__state" /></button>
        <button type="button" className="bar__chip bar__toggle" data-sound="" aria-pressed="true">♪ Sound <span className="bar__state" /></button>
        <a href={PORTFOLIO_URL} className="bar__chip">← Home</a>
      </header>

      <main id="main">
        <section className={rolls.length ? "hero hero--scroll" : "hero"} id="top" aria-labelledby="hero-title">
          <div className="hero__pin">
            <div className="hero__copy">
              <h1 id="hero-title" className="hero__title">{hero.title}</h1>
              <p className="hero__lede">{rolls.length ? hero.lede : empty}</p>
            </div>
            {rolls.length ? <Scroll rolls={rolls} /> : <p className="hero__home"><a href={PORTFOLIO_URL} className="btn">← Home</a></p>}
          </div>
        </section>

        {rolls.length > 0 && <Camera {...camera} rolls={rolls} />}
        {rolls.map((roll, i) => <Collection key={roll.id} roll={roll} i={i} from={from[i]!} />)}
        <End {...end} quotes={quotes} alt={rolls.length % 2 === 0} />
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
