// The homepage: one watch movement, taken apart as you scroll. The picture is
// a sticky stage (3D canvas, or the SVG clock as poster and 2D fallback); all
// real content is server markup that scrolls over it, so it reads without
// JavaScript or WebGL.
import type { CSSProperties } from "react";
import { CONTACT, RUN_DEBUG } from "@/features/home/contact";
import { HOBBIES, PARTS } from "@/features/home/gears";
import { HomeEffects } from "@/features/home/HomeEffects";
import { MechanicalClock } from "@/features/home/MechanicalClock";
import { FALLBACK_QUOTE } from "@/features/home/quotes";
import { STAGES } from "@/features/home/stage";
import { ALSO, JEWELS, TECH_ASSEMBLIES, WORK } from "@/features/home/work";
import { PHASES } from "@/features/os/os-content";
import { formatRange } from "@/features/os/os-engine";
import { Playground } from "@/features/portfolio/Playground";
import { ARCHIVE_URL, HOW_URL, JOURNEY_URL, topicUrl } from "@/lib/site";

// Ids keep the old homepage's anchors so links like /#projects still land.
const SECTIONS = [
  { id: "top", title: "The clockwork" },
  { id: "about", title: "The engineer" },
  { id: "systems", title: "The mechanism" },
  { id: "projects", title: "Selected work" },
  { id: "run-and-debug", title: "Run & Debug" },
  { id: "contact", title: "The next movement" },
] as const;
const COUNT = String(SECTIONS.length).padStart(2, "0");

const num = (i: number) => String(i + 1).padStart(2, "0");

// What the work spans, as the owner put it.
const SPANS = ["Full-stack development", "Backend engineering", "Distributed systems", "Technical leadership", "Product development", "Applied AI and agentic systems"];

// Bezel detents: the links sit on the visible half of a ring at the right edge, 01 at the top.
const DETENT = (i: number) => 60 - (i * 120) / (SECTIONS.length - 1);
const detentAt = (i: number) => {
  const a = ((180 + DETENT(i)) * Math.PI) / 180;
  return { left: `${(50 + 41 * Math.cos(a)).toFixed(2)}%`, top: `${(50 + 41 * Math.sin(a)).toFixed(2)}%` } as CSSProperties;
};

const SectionHead = ({ i }: { i: number }) => (
  <header className="sec__head">
    <span className="sec__num" aria-hidden="true">{num(i)} / {COUNT}</span>
    <h2 className="sec__title"><span className="sec__title-in">{SECTIONS[i]!.title}</span></h2>
    <span className="sec__rule" aria-hidden="true" />
  </header>
);

const ext = (href: string) => (href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {});

export const HomePage = () => (
  <>
    <a href="#main" className="skip">Skip to content</a>

    {/* Fixed chrome: a measuring grid, the London time in outline, a side label. */}
    <div className="chrome" aria-hidden="true">
      <div className="chrome__grid" />
      <p className="chrome__time" data-london-hm="">00:00</p>
      <p className="chrome__side">
        <span>Europe/London · 51°30′N 0°07′W</span>
        <span className="chrome__stage" data-stage-label="">01 / {COUNT} · {STAGES[0]}</span>
      </p>
    </div>

    <header className="bar">
      <a href="#top" className="bar__mark" aria-label="Ayush Oli, back to top">AO</a>
      <button type="button" className="bar__chip bar__lite" data-lite="" aria-pressed="false">Lite view</button>
      <a href={ARCHIVE_URL} className="bar__chip">Archive</a>
      <a href="#contact" className="btn btn--primary bar__cta">Get in touch</a>
    </header>

    <nav className="bezel" aria-label="Sections" style={{ "--p": 0 } as CSSProperties}>
      <span className="bezel__ring" aria-hidden="true" />
      <span className="bezel__marker" aria-hidden="true" />
      <ol>
        {SECTIONS.map((s, i) => (
          <li key={s.id} style={detentAt(i)}>
            <a href={`#${s.id}`} className="bezel__link" data-stage={i} aria-current={i === 0 ? "location" : undefined}>
              <span className="bezel__num">{num(i)}</span>
              <span className="bezel__label">{STAGES[i]}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
    <p className="sr-only" aria-live="polite" data-announce="" />
    <div className="loupe" aria-hidden="true" />

    <main id="main">
      <div className="movement">
        <div className="stage" data-stage="0" data-progress="0">
          <div className="stage__poster"><MechanicalClock /></div>
          <div className="stage__canvas" aria-hidden="true" />
        </div>

        {/* 01 · The clockwork */}
        <section className="sec sec--hero" id="top" aria-labelledby="hero-name">
          <h1 className="hero__name" id="hero-name">
            <span className="hero__line"><span className="hero__in">AYUSH</span></span>{" "}
            <span className="hero__line"><span className="hero__in">OLI</span></span>
          </h1>
          <div className="hero__spacer" aria-hidden="true" />
          <div className="hero__body">
            <p className="hero__roles">Software engineer <i>/</i> Product builder <i>/</i> AI</p>
            <p className="hero__intro">I build software, products and systems that solve real problems.</p>
            <div className="hero__actions">
              <a href="#projects" className="btn btn--primary">See the work</a>
              <a href="#contact" className="btn">Get in touch</a>
            </div>
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <p className="ticker__track">
            {[...SPANS, ...SPANS].map((s, i) => <span key={i}>{s}<i>✕</i></span>)}
          </p>
        </div>

        {/* 02 · The engineer */}
        <section className="sec" id="about">
          <div className="sec__spacer" aria-hidden="true" />
          <div className="panel">
            <SectionHead i={1} />
            <p className="eng__years"><span className="eng__count" data-count="8">8</span>+ years building software</p>
            <p className="eng__lead">Building software, leading engineering teams and turning ideas into products.</p>
            <ul className="eng__spans" aria-label="What my work spans">
              {SPANS.map((s) => <li key={s}>{s}</li>)}
            </ul>
            <div className="eng__timeline">
              <span className="eng__axis" aria-hidden="true" />
              <ol className="eng__phases" aria-label="Career phases">
                {PHASES.map((ph) => (
                  <li key={ph.id} className="phase">
                    <span className="phase__range">{formatRange(ph.start, ph.end)}</span>
                    <h3 className="phase__label">{ph.label}</h3>
                    <p className="phase__text">{ph.summary}</p>
                  </li>
                ))}
              </ol>
            </div>
            <dl className="eng__facts">
              <div><dt>Founder</dt><dd>The Clippr apps: product owner, from idea to launch, including the AI-powered features.</dd></div>
              <div><dt>Education</dt><dd>MSc Artificial Intelligence Technology, Northumbria University, London (2025–2026). BSc Information Technology, ISMT College, Kathmandu (University of Sunderland).</dd></div>
              <div><dt>Beyond code</dt><dd>A self-taught barber, a street and landscape photographer, and I play guitar and sing. <a href={`${ARCHIVE_URL}#life`} className="link">See the photos</a></dd></div>
            </dl>
          </div>
        </section>

        {/* 03 · The mechanism */}
        <section className="sec" id="systems">
          <div className="sec__spacer" aria-hidden="true" />
          <div className="panel">
            <SectionHead i={2} />
            <p className="eng__lead">The parts I build with, and how they fit together.</p>
            <div className="mech__assemblies">
              {TECH_ASSEMBLIES.map((a) => (
                <div key={a.name} className="mech__assembly">
                  <h3 className="mech__name">{a.name}</h3>
                  <ul>
                    {a.parts.map((t) => (
                      <li key={t.name}>{t.explainer ? <a className="link" href={topicUrl(t.explainer)}>{t.name}</a> : t.name}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mech__parts">
              <h3 className="mech__name">In the movement</h3>
              <ul aria-label="Parts of the watch movement">{PARTS.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
              <h3 className="mech__name mech__name--sub">Also running in it</h3>
              <ul className="mech__hobbies" aria-label="Also running in the movement">{HOBBIES.map((h) => <li key={h.id}>{h.name}</li>)}</ul>
            </div>
          </div>
          {/* the playground: full width, so the diagram has room */}
          <div className="panel panel--wide panel--pg">
            <div className="pg__intro">
              <p className="pg__lead">How I think about the products I build.</p>
              <p className="pg__note">An <strong>illustrative</strong> architecture for a booking product with an AI assistant. It isn&apos;t a diagram of any specific live system, and nothing here is real traffic. Pick a component, or run a scenario.</p>
              <p className="pg__note"><a className="link" href={HOW_URL}>Go deeper: how Redis, Kafka and friends actually work ↗</a></p>
            </div>
            <div className="mech-pg"><Playground /></div>
          </div>
        </section>

        {/* 04 · Selected work */}
        <section className="sec" id="projects">
          <div className="sec__spacer" aria-hidden="true" />
          <div className="panel">
            <SectionHead i={3} />
            <button type="button" className="bar__chip work__loupe" data-loupe="" aria-pressed="false" hidden>Magnifier</button>
            <ol className="work">
              {WORK.map((w) => (
                <li key={w.id} id={`work-${w.id}`} className="work__item" data-jewel={JEWELS.includes(w.id) ? JEWELS.indexOf(w.id) : undefined}>
                  <details>
                    <summary>
                      <span className="work__name">{w.name}</span>
                      <span className="work__kind">{w.kind}</span>
                    </summary>
                    <div className="work__body">
                      <p>{w.what}</p>
                      {w.role && <p className="work__role">{w.role}</p>}
                      {w.did && w.did.length > 0 && <ul className="work__did">{w.did.map((d) => <li key={d}>{d}</li>)}</ul>}
                      {w.tech && w.tech.length > 0 && <p className="work__tech">{w.tech.join(" · ")}</p>}
                      {w.links.length > 0 && (
                        <p className="work__links">{w.links.map((l) => <a key={l.href} className="link" href={l.href} {...ext(l.href)}>{l.label} {l.href.startsWith("http") ? "↗" : "→"}</a>)}</p>
                      )}
                    </div>
                  </details>
                </li>
              ))}
            </ol>
            <p className="work__also">{ALSO}</p>
          </div>
        </section>

        {/* 05 · Run & Debug: the battery */}
        <section className="sec" id="run-and-debug">
          <div className="sec__spacer" aria-hidden="true" />
          <div className="panel">
            <SectionHead i={4} />
            <div className="rd">
              <article className="rd__card">
                <span className="rd__terminal" aria-hidden="true">+ RUN</span>
                <h3>{RUN_DEBUG.run.title}</h3>
                <p>{RUN_DEBUG.run.text}</p>
                <a href={HOW_URL} className="link">{RUN_DEBUG.run.link}</a>
              </article>
              <article className="rd__card" aria-label={RUN_DEBUG.debug.label}>
                <span className="rd__terminal" aria-hidden="true">− DEBUG</span>
                <p>{RUN_DEBUG.debug.text}</p>
                <a href={JOURNEY_URL} className="link">{RUN_DEBUG.debug.link}</a>
              </article>
            </div>
          </div>
        </section>

        {/* 06 · Contact: the caseback */}
        <section className="sec" id="contact">
          <div className="sec__spacer" aria-hidden="true" />
          <div className="panel panel--caseback">
            <SectionHead i={5} />
            <p className="cb__maker">{CONTACT.maker}</p>
            <p className="cb__lead">{CONTACT.lead[0]}<br />{CONTACT.lead[1]}</p>
            <div className="cb__email">
              <a href={`mailto:${CONTACT.email}`} className="btn btn--primary">{CONTACT.email}</a>
              <button type="button" className="btn copy" id="copy-email" data-copy={CONTACT.email}><span className="copy__label">Copy</span></button>
              <span className="copy__status" id="copy-status" role="status" />
            </div>
            <p className="cb__links">
              {CONTACT.links.map((l, i) => (
                <span key={l.label}>
                  {i > 0 && <span aria-hidden="true">  ·  </span>}
                  <a className="link" href={l.href} {...(l.download ? { download: l.download } : ext(l.href))}>{l.label}</a>
                </span>
              ))}
            </p>
            <figure className="cb__quote">
              <blockquote><p data-quote-text="">“{FALLBACK_QUOTE.text}”</p></blockquote>
              <figcaption data-quote-cite="">{FALLBACK_QUOTE.film} ({FALLBACK_QUOTE.year})</figcaption>
            </figure>
          </div>
        </section>
      </div>
    </main>

    <footer className="foot">
      <p>© <span id="year">{new Date().getFullYear()}</span> Ayush Oli · Nepal → London</p>
      <p className="foot__note"><span className="status-dot" aria-hidden="true" /> Hand-built: HTML, CSS and a little JS <svg className="motif motif--eq" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="3" height="12" /><rect x="8.5" y="4" width="3" height="16" /><rect x="14" y="10" width="3" height="10" /><rect x="19.5" y="6" width="3" height="14" /></svg></p>
      <a href={ARCHIVE_URL} className="foot__top">Previous site →</a>
      <a href="#top" className="foot__top">Back to top ↑</a>
    </footer>

    <HomeEffects />
  </>
);
