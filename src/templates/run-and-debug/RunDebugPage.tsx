/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages -- these links cross root layouts */
// Run & Debug's markup, converted from the original blog.html and kept
// element for element, because its styles and effects target it.
import { Fragment, type CSSProperties } from "react";
import { rich } from "@/components/ui/rich";
import { RunDebugEffects } from "@/features/run-and-debug/RunDebugEffects";
import data from "@/lib/content/data/journey.json";

// Everything this page says lives in journey.json; only the layout is here.
const { opening, entry, reflection } = data;

const ratio = (value: string) => ({ "--ratio": value }) as CSSProperties;
const num = (i: number) => String(i + 1).padStart(2, "0");

type Plate = (typeof data.plates)["pl-02"] & { stamp?: string };

const Figure = ({ no, plate, className, eager }: { no: string; plate: Plate; className: string; eager?: boolean }) => (
  <figure className={`frame ${className}`} id={`pl-${no}`} style={ratio(plate.ratio)} data-sb-reveal="image">
    <span className="frame__img"><img src={plate.src} alt={plate.alt} width={plate.width} height={plate.height} loading={eager ? undefined : "lazy"} />
      {/* film-camera date imprint; keep it in step with the date in the caption */}
      {plate.stamp && <span className="stamp" aria-hidden="true">{plate.stamp}</span>}</span>
    <figcaption className="caption">
      <span className="caption__plate">Pl. {no}</span>{" "}
      {plate.caption} <span className="caption__credit">Photo: A.O. · <time dateTime={plate.date}>{plate.dateLabel}</time></span>
    </figcaption>
  </figure>
);

export const RunDebugPage = () => (
  <>

  <a className="skip" href="#main">Skip to content</a>

  {/* ============ A. NAVIGATION ============ */}
  <header className="masthead">
    <div className="masthead__inner wrap">
      <a className="wordmark" href="#top" aria-label="Run &amp; Debug, home">
        <span className="wordmark__title"><em>Run</em> &amp; Debug</span>
        <span className="wordmark__sub">A collection of things along the way.</span>
      </a>
      <nav className="masthead__nav" aria-label="Run &amp; Debug">
        <a className="link" href="#about">About</a>
        <a className="link" href="#archive">Archive</a>
        <a className="link masthead__back" href="/"><span aria-hidden="true">←</span> Portfolio</a>
      </nav>
    </div>
  </header>

  <main id="main">

    {/* ============ B. OPENING INTRODUCTION ============ */}
    <section className="opening wrap" id="top" aria-labelledby="opening-title">
      <p className="kicker opening__kicker">{opening.volume} <span className="dot" aria-hidden="true"></span> {opening.state}</p>

      <h1 className="opening__title" id="opening-title">
        {rich(opening.title)}
      </h1>

      <div className="opening__foot">
        <p className="opening__lede">
          {opening.lede}
        </p>

        <ul className="meta opening__meta" aria-label="About this journal">
          {opening.meta.map((item) => <li key={item}>{item}</li>)}
        </ul>

        <nav className="contents" aria-label="In this issue">
          <p className="contents__label">In this issue</p>
          <ol>
            {opening.contents.map(({ id, label }, i) => <li key={id}><a href={`#${id}`}><span>{num(i)}</span> {label}</a></li>)}
          </ol>
        </nav>
      </div>
    </section>

    {/* ============ C. FEATURED ENTRY ============
         Images: swap the src / alt / width / height on each <img />.
         The frame keeps its shape from --ratio on the <figure>, so the layout holds while images load. */}
    <section className="section wrap" id="now" aria-labelledby="now-title">
      <header className="section-head">
        <span className="section-head__num">01</span>
        <span className="section-head__label">Where I am right now</span>
      </header>

      <article className="feature">
        <Figure no="01" plate={data.plates["pl-01"]} className="feature__lead" eager />

        <div className="feature__text" data-sb-reveal="">
          <p className="status">
            <span className="status__dot" aria-hidden="true"></span>{" "}
            Current entry <span className="status__sep">/</span> <time dateTime={entry.date}>{entry.dateLabel}</time>
          </p>

          <h2 className="feature__title" id="now-title">{rich(entry.title)}</h2>

          <p className="feature__intro">
            {entry.intro}
          </p>

          <dl className="ledger">
            {entry.ledger.map(({ term, detail }) => <div key={term}><dt>{term}</dt><dd>{detail}</dd></div>)}
          </dl>

          <a className="link link--read" href="#entry-001">Read the entry <span aria-hidden="true">→</span></a>
        </div>

        <Figure no="02" plate={data.plates["pl-02"]} className="feature__aside feature__aside--side" />

        <Figure no="03" plate={data.plates["pl-03"]} className="feature__aside feature__aside--print" />

        <p className="scrawl feature__scrawl" aria-hidden="true">the other day job ↖ <span className="scrawl__more">barber, London</span></p>
      </article>
    </section>

    {/* ============ D. FIELD NOTES ============ */}
    <section className="section wrap" id="notes" aria-labelledby="notes-title">
      <header className="section-head">
        <span className="section-head__num">02</span>
        <span className="section-head__label">Fragments</span>
      </header>

      <div className="notes">
        <div className="notes__head">
          <h2 className="notes__title" id="notes-title">Field <em>notes</em></h2>
          <p className="notes__intro">Short things, written down before they slip away.</p>
        </div>

        {data.notes.map((note, i) => (
          <article className={`note note--${note.slot}`} data-sb-reveal="" key={note.slot}>
            <p className="note__num" aria-hidden="true">{num(i)}</p>
            <div className="note__body">
              <p className="note__meta">Field note {num(i)} <span>·</span> {note.topic}</p>
              <h3 className="note__title">{note.title}</h3>
              <p>{note.text}</p>
              <button className="note__toggle" type="button" aria-expanded="false" aria-controls={`note-${num(i)}-more`} hidden>More <span aria-hidden="true">+</span></button>
              <div className="note__more" id={`note-${num(i)}-more`}>
                <p>{note.more}</p>
              </div>
            </div>
            {note.scrawl && <p className="scrawl note__scrawl" aria-hidden="true">{note.scrawl}</p>}
          </article>
        ))}
      </div>
    </section>

    {/* ============ E. THE VISUAL JOURNEY ============
         One tile per entry in journey.json. "ratio" sets the tile shape; keep width/height roughly matching. */}
    <section className="section section--journey" id="collected" aria-labelledby="collected-title">
      <div className="wrap">
        <header className="section-head">
          <span className="section-head__num">03</span>
          <span className="section-head__label">Plates</span>
        </header>

        <div className="journey__head">
          <h2 className="journey__title" id="collected-title">Collected <em>along the way</em></h2>
          <p className="journey__sub">A few different worlds, all part of the same story.</p>
        </div>

        <div className="journey">
          {data.tiles.map((tile, i) => (
            <Fragment key={tile.id}>
              <figure className={`frame tile tile--${tile.slot}${tile.standIn ? " is-stand-in" : ""}`} id={tile.id} style={ratio(tile.ratio)} data-sb-reveal="image">
                <span className="frame__img"><img src={tile.src} alt={tile.alt} width={tile.width} height={tile.height} loading="lazy" /></span>
                <figcaption className="caption caption--theme">
                  <span className="caption__theme">{tile.theme}</span>
                  <span className="caption__line">{tile.line}</span>
                  <span className="caption__credit">{tile.date ? <>Photo: A.O. · <time dateTime={tile.date}>{tile.dateLabel}</time></> : "Stand-in · Unsplash"}</span>
                </figcaption>
              </figure>
              {i === 0 && <p className="scrawl tile__scrawl tile__scrawl--b" aria-hidden="true">same problems,<br />different chair ↓</p>}
            </Fragment>
          ))}

          {/* Contact strip: three small frames, each dated under its frame */}
          <figure className="strip tile--e" id="pl-contact" data-sb-reveal="">
            <div className="strip__film">
              <p className="strip__edge" aria-hidden="true"><span>A.O. 2026</span><span>▸ 14</span><span>▸ 15</span><span>▸ 16</span></p>
              <ol className="strip__frames">
                {data.strip.map((shot) => (
                  <li className={`frame${shot.pick ? " strip__pick" : ""}`} style={ratio("3 / 4")} key={shot.src}>
                    <span className="frame__img"><img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" /></span>
                    {shot.pick && (
                      <svg className="strip__circle" viewBox="0 0 120 150" aria-hidden="true" preserveAspectRatio="none">
                        <path pathLength="1" d="M62 6C30 4 8 30 7 74c-1 42 22 70 56 70 33 0 52-30 51-72C113 34 92 9 58 8 47 8 38 12 33 16" />
                      </svg>
                    )}
                    <span className="strip__date" aria-hidden="true">{shot.label}</span>
                  </li>
                ))}
              </ol>
            </div>
            <figcaption className="caption">
              <span className="caption__plate">Contact</span>{" "}
              Three evenings, late spring. <span className="caption__credit">Photos: A.O. · <time dateTime="2026-05">May</time>–<time dateTime="2026-06">June 2026</time></span>
            </figcaption>
            <p className="scrawl strip__note" aria-hidden="true">this one. <span className="scrawl__more">21.06, just after nine</span></p>
          </figure>

          {/* Closing plate: further from home */}
          <Figure no="04" plate={data.plates["pl-04"]} className="tile tile--f" />
        </div>
      </div>
    </section>

    {/* ============ F. REFLECTION ============ */}
    <section className="section reflection wrap" id="about" aria-labelledby="about-title">
      <header className="section-head">
        <span className="section-head__num">04</span>
        <span className="section-head__label">Afterword</span>
      </header>

      <div className="reflection__grid">
        <div className="reflection__body" data-sb-reveal="">
          <h2 className="reflection__title" id="about-title">{rich(reflection.title)}</h2>

          <p className="reflection__lead">{reflection.lead}</p>

          <p>{reflection.text}</p>

          <p className="reflection__close">{reflection.close}</p>

          <p className="scrawl reflection__sign" aria-hidden="true">{reflection.sign}</p>
        </div>

        {/* Plates in this issue: mirrors "In this issue" at the top. Keep "index" in step with the captions in journey.json. */}
        <nav className="plates" aria-labelledby="plates-title" data-sb-reveal="">
          <p className="plates__label" id="plates-title">Plates in this issue</p>
          <ol>
            {data.index.map((item) => (
              <li key={item.id}><a href={`#${item.id}`}><span className="plates__no">{item.no}</span> {item.title} {item.aside ? <span className="plates__aside">{item.aside}</span> : <time dateTime={item.date}>{item.dateLabel}</time>}</a></li>
            ))}
          </ol>
        </nav>
      </div>
    </section>

  </main>

  {/* ============ G. FOOTER ============ */}
  <footer className="colophon">
    <div className="wrap colophon__inner">
      <p className="wordmark__title colophon__mark"><em>Run</em> &amp; Debug</p>
      <p className="colophon__more">More to come.</p>
      <p className="colophon__links">
        <a className="link" href="/"><span aria-hidden="true">←</span> Back to the portfolio</a>
      </p>
      <ul className="meta colophon__meta"><li>London, UK</li><li>© <span id="year">2026</span></li></ul>
    </div>
  </footer>

  
    <RunDebugEffects />
  </>
);
