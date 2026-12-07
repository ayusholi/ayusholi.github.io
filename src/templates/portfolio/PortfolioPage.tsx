/* eslint-disable @next/next/no-img-element */
// The portfolio's markup, converted from the original index.html and kept
// element for element, because portfolio.css and features/portfolio target it.
import { Fragment } from "react";
import { rich } from "@/components/ui/rich";
import { Playground } from "@/features/portfolio/Playground";
import { PortfolioEffects } from "@/features/portfolio/PortfolioEffects";
import data from "@/lib/content/data/archive.json";
import home from "@/lib/content/data/home.json";
import { CV_FILENAME, CV_URL, HOW_URL, JOURNEY_URL, OS_URL, PORTFOLIO_URL, SITE } from "@/lib/site";

// The hero name, split into masked letters that animate one at a time.
const SplitWord = ({ text, start }: { text: string; start: number }) => (
  <span className="word" data-split="" aria-hidden="true">
    {[...text].map((char, i) => (
      <span className="ch" key={i}><span className="ch__in" style={{ "--i": start + i } as React.CSSProperties}>{char}</span></span>
    ))}
  </span>
);

const { levels: LEVELS, osApps: OS_APPS, hero, osCard, founder, life, contact } = data;
const [firstName = "", lastName = ""] = SITE.name.split(" ");
const { playground, runDebug } = home;

const num = (i: number) => String(i + 1).padStart(2, "0");

const lines = (parts: string[]) => parts.map((part, i) => <Fragment key={part}>{i > 0 && <br />}{rich(part)}</Fragment>);

const Entry = ({ date, title, org, points }: { date: string; title: string; org: string; points?: string[] }) => (
  <>
    <span className="timeline__date">{date}</span>
    <h3>{title}</h3>
    <p className="timeline__org">{org}</p>
    {points && <ul className="timeline__list">{points.map((point) => <li key={point}>{point}</li>)}</ul>}
  </>
);

export const PortfolioPage = () => (
  <>

  {/* Shared icon sprite (referenced with <use href="#i-…">) */}
  <svg width="0" height="0" style={{ "position": "absolute" } as React.CSSProperties} aria-hidden="true" focusable="false">
    <defs>
      <symbol id="i-scissors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square">
        <g className="blade blade--a"><circle cx="6" cy="18" r="3"/><path d="M8.2 16 20 4"/></g>
        <g className="blade blade--b"><circle cx="6" cy="6" r="3"/><path d="M8.2 8 20 20"/></g>
      </symbol>
      <symbol id="i-camera" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle className="lens" cx="12" cy="13" r="4"/><circle className="aperture" cx="12" cy="13" r="1.6" fill="currentColor" stroke="none"/>
      </symbol>
      <symbol id="i-eq" viewBox="0 0 24 24" fill="currentColor">
        <rect x="3" y="8" width="3" height="12"/><rect x="8.5" y="4" width="3" height="16"/><rect x="14" y="10" width="3" height="10"/><rect x="19.5" y="6" width="3" height="14"/>
      </symbol>
    </defs>
  </svg>
  <a href="#main" className="skip">Skip to content</a>
  <div className="progress" aria-hidden="true"><span id="progress-bar"></span></div>

  {/* ============ NAV ============ */}
  <header className="nav" id="nav">
    <a href="#top" className="nav__logo" aria-label={`${SITE.name}, back to top`}>AO.</a>
    <button className="btn btn--icon" id="theme-toggle" aria-label="Toggle dark mode">
      <span className="theme-icon theme-icon--light">☾</span>
      <span className="theme-icon theme-icon--dark">☀</span>
    </button>
  </header>

  {/* ============ CONTROLLER (the section menu) ============
       A sidebar on desktop, a bottom bar on phones. The screen mirrors the
       active section; two round buttons: back to top, and "Click" to download the CV. */}
  <div className="pad" id="pad">
    <div className="pad__screen" aria-hidden="true">
      <span className="pad__lv">LV</span>
      <span className="pad__num" id="pad-num">00</span>
      <span className="pad__name" id="pad-name">Start</span>
      <span className="pad__xp"><i id="pad-xp"></i></span>
    </div>
    <nav className="pad__keys" id="nav-links" aria-label="Main">
      {LEVELS.map(({ id, label }, i) => (
        <a href={`#${id}`} className="pad__key" key={id}>
          <span className="pad__key-num">{num(i)}</span>{" "}
          <span className="pad__label">{label}</span>
        </a>
      ))}
    </nav>
    <div className="pad__btns">
      <a href="#top" className="gbtn gbtn--top" aria-label="Back to top">
        <span className="gbtn__face" aria-hidden="true">↑</span><span className="gbtn__label" aria-hidden="true">Top</span>
      </a>
      <a href={CV_URL} download={CV_FILENAME} className="gbtn gbtn--click" aria-label="Click: download my CV (PDF)">
        <span className="gbtn__face" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-camera"/></svg></span><span className="gbtn__label" aria-hidden="true">Click</span>
      </a>
    </div>
    <button type="button" className="pad__select" id="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">
      <span className="pad__select-dots" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Menu
    </button>
  </div>

  <main id="main">

    {/* ============ HERO ============ */}
    <section className="hero" id="top">
      <div className="hero__grid" aria-hidden="true"></div>

      <div className="hero__inner">
        <div className="hero__tag" data-reveal="">
          <span className="flag">🇳🇵</span><span className="hero__tag-text">Nepal</span>
          <span className="arrow">→</span>
          <span className="flag">🇬🇧</span><span className="hero__tag-text">London</span>
        </div>

        <h1 className="hero__name" id="hero-name" aria-label={SITE.name}>
          <SplitWord text={firstName} start={0} />
          <SplitWord text={lastName} start={firstName.length} />
        </h1>

        <div className="hero__row">
          <p className="hero__headline" data-reveal=""><span className="highlight">{hero.headline}</span>{hero.headlineAfter}<span className="caret" aria-hidden="true"></span></p>
          <p className="hero__sub" data-reveal="">{hero.sub}</p>
        </div>

        <div className="hero__actions" data-reveal="">
          <a href="#projects" className="btn btn--primary btn--fill" data-magnetic=""><span>See my work</span><span className="btn__arrow" aria-hidden="true">↓</span></a>
          <a href="#contact" className="btn btn--fill" data-magnetic=""><span>Get in touch</span><span className="btn__arrow" aria-hidden="true">→</span></a>
        </div>
      </div>

      <a href="#about" className="scroll-cue" aria-label="Scroll to my crafts">
        <span>Scroll</span><span className="scroll-cue__line" aria-hidden="true"></span>
      </a>
    </section>

    {/* Skills ticker: decorative, pauses on hover/focus, static under reduced motion */}
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        <span>{data.marquee}</span>
        <span>{data.marquee}</span>
      </div>
    </div>

    {/* ============ ABOUT ============ */}
    <section id="about" className="section">
      <h2 className="section__title" data-mask=""><span><i>01</i> My crafts</span></h2>
      <p className="about__lead" data-reveal="">
        {rich(data.aboutLead, "mark")}
      </p>
      <div className="skills crafts" data-stagger="">
        {data.crafts.map((craft) => (
          <article className="skill" data-reveal="" key={craft.tag}>
            <h3><span>{craft.tag}</span></h3>
            <h4>{craft.title}</h4>
            <p>{craft.text}</p>
          </article>
        ))}
      </div>
    </section>

    {/* ============ SKILLS ============ */}
    <section id="skills" className="section">
      <h2 className="section__title" data-mask=""><span><i>02</i> Skills</span></h2>
      <div className="skills" data-stagger="">
        {data.skills.map(({ group, items }) => (
          <article className="skill" data-reveal="" key={group}>
            <h3><span>{group}</span></h3>
            <ul>
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>

    {/* ============ MY WORK ============
         One large card into AYUSH.OS (the interactive portfolio), then the live sites as small cards. */}
    <section id="projects" className="section">
      <h2 className="section__title" data-mask=""><span><i>03</i> My work</span></h2>

      <div className="work work--compact">
        <article className="project project--os" data-reveal="">
          <div className="preview pv--os" data-tilt="">
            <div className="preview__bar"><i></i><i></i><i></i><span>{osCard.address}</span></div>
            <div className="preview__body">
              <span className="preview__num">00</span>
              <ul className="os-peek" aria-hidden="true">
                {OS_APPS.map((app) => <li key={app}>{app}</li>)}
              </ul>
              <span className="preview__mark">AYUSH<span>.OS</span></span>
            </div>
          </div>
          <div className="project__info">
            <div className="card__head">
              <h3><a href={OS_URL} className="project__link">{osCard.title}<span className="project__arrow" aria-hidden="true">→</span></a></h3>
              <span className="badge">{osCard.badge}</span>
            </div>
            <p>{osCard.text}</p>
          </div>
        </article>

        <div className="work__minis">
          {data.projects.map((project, i) => (
            <article className="project project--mini" data-reveal="" key={project.href}>
              <div className={`preview pv--${project.theme}`}>
                <div className="preview__bar"><i></i><i></i><i></i><span>{project.address}</span></div>
                <div className="preview__body">
                  <span className="preview__num">{num(i)}</span>
                  <span className="preview__mark">{lines(project.mark)}</span>
                  <span className={`preview__shape preview__shape--${project.shape}`} aria-hidden="true"></span>
                </div>
              </div>
              <div className="project__info">
                <h3><a href={project.href} target="_blank" rel="noopener" className="project__link">{project.name}<span className="project__arrow" aria-hidden="true">↗</span></a></h3>
                <p>{project.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* ============ UNDER THE HOOD (architecture playground) ============ */}
    <section id="systems" className="section">
      <h2 className="section__title" data-mask=""><span><i>04</i> Under the hood</span></h2>
      <div className="pg__intro" data-reveal="">
        <p className="pg__lead">{playground.lead}</p>
        <p className="pg__note">{rich(playground.note, "strong")}</p>
        <p className="pg__note"><a className="link" href={HOW_URL}>{playground.deeper}</a></p>
      </div>

      <Playground />
    </section>

    {/* ============ FOUNDER ============ */}
    <section id="founder" className="section">
      <h2 className="section__title" data-mask=""><span><i>05</i> Founder</span></h2>
      <div className="card timeline__item founder" data-reveal="">
        <Entry {...founder} />
      </div>
    </section>

    {/* ============ EXPERIENCE ============ */}
    <section id="experience" className="section">
      <h2 className="section__title" data-mask=""><span><i>06</i> Experience</span></h2>
      <ol className="timeline" id="timeline">
        <span className="timeline__track" aria-hidden="true"><span className="timeline__fill" id="timeline-fill"></span></span>
        {data.experience.map((job) => <li className="card timeline__item" data-reveal="" key={job.date}><Entry {...job} /></li>)}
      </ol>

      <h3 className="subhead" data-reveal="">Education</h3>
      <div className="timeline timeline--plain">
        {data.education.map((course) => <div className="card timeline__item" data-reveal="" key={course.date}><Entry {...course} /></div>)}
      </div>
    </section>

    {/* ============ LIFE OUTSIDE TECH ============ */}
    <section id="life" className="section">
      <h2 className="section__title" data-mask=""><span><i>07</i> Outside tech</span></h2>

      <div className="grid grid--3" data-stagger="">
        <article className="card card--life" data-reveal="">
          <span className="card__icon card__icon--pole"><svg className="icon icon--snip" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true"><g className="blade blade--a"><circle cx="6" cy="18" r="3"/><path d="M8.2 16 20 4"/></g><g className="blade blade--b"><circle cx="6" cy="6" r="3"/><path d="M8.2 8 20 20"/></g></svg></span>
          <h3>{life.barbering.title}</h3>
          <p>{life.barbering.text}</p>
          <a href={life.barbering.href} target="_blank" rel="noopener" className="link">{life.barbering.link}</a>
        </article>

        <article className="card card--life" data-reveal="">
          <span className="card__icon"><svg className="icon icon--shutter" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 7h5l2-3h6l2 3h5v13H2z"/><circle cx="12" cy="13" r="4"/><circle className="aperture" cx="12" cy="13" r="1.6" fill="currentColor" stroke="none"/></svg></span>
          <h3>{life.photography.title}</h3>
          <p>{life.photography.text}</p>
          <a href="#gallery" className="link">{life.photography.link}</a>
        </article>

        <article className="card card--life" data-reveal="">
          <span className="card__icon"><svg className="icon icon--eq" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="8" width="3" height="12"/><rect x="8.5" y="4" width="3" height="16"/><rect x="14" y="10" width="3" height="10"/><rect x="19.5" y="6" width="3" height="14"/></svg></span>
          <h3>{life.music.title}</h3>
          <p>{life.music.text}</p>
        </article>
      </div>

      {/* Photo gallery. To add a photo, put the file in public/images/web and list it in archive.json. */}
      <div id="gallery" className="gallery">
        {data.photos.map((photo) => (
          <figure className="photo" data-reveal="mask" key={photo.src}><img {...photo} alt={photo.alt} loading="lazy" /></figure>
        ))}
      </div>
    </section>

    {/* ============ RUN & DEBUG ============ */}
    <section id="run-and-debug" className="section">
      <h2 className="section__title" data-mask=""><span><i>08</i> Run &amp; Debug</span></h2>
      <div className="grid grid--split" data-stagger="">
        <article className="card card--life" data-reveal="">
          <h3>{runDebug.run.title}</h3>
          <p>{runDebug.run.text}</p>
          <a href={HOW_URL} className="link">{runDebug.run.link}</a>
        </article>
        {/* One third wide, and deliberately untitled */}
        <article className="card card--life card--small" data-reveal="" aria-label={runDebug.debug.label}>
          <p>{runDebug.debug.text}</p>
          <a href={JOURNEY_URL} className="link">{runDebug.debug.link}</a>
        </article>
      </div>
    </section>

    {/* ============ CONTACT ============ */}
    <section id="contact" className="section contact">
      <h2 className="section__title" data-mask=""><span><i>09</i> Contact</span></h2>
      <p className="contact__big" data-reveal="">{lines(contact.big)}</p>
      <p className="contact__lead" data-reveal="">{contact.lead}</p>
      <div className="contact__email" data-reveal="">
        <a href={`mailto:${SITE.email}`} className="btn btn--primary btn--lg btn--fill" data-magnetic=""><span>{SITE.email}</span><span className="btn__arrow" aria-hidden="true">→</span></a>
        <button type="button" className="btn btn--fill copy" id="copy-email" data-copy={SITE.email}><span className="copy__label">Copy</span></button>
        <span className="copy__status" id="copy-status" role="status"></span>
      </div>
      <div className="contact__links" data-reveal="">
        <a href={SITE.github} target="_blank" rel="noopener" className="btn btn--fill" data-magnetic=""><span>GitHub</span><span className="btn__arrow" aria-hidden="true">↗</span></a>
        <a href={SITE.linkedin} target="_blank" rel="noopener" className="btn btn--fill" data-magnetic=""><span>LinkedIn</span><span className="btn__arrow" aria-hidden="true">↗</span></a>
      </div>
    </section>

  </main>

  <footer className="footer">
    <p>© <span id="year"></span> {SITE.footerLine}</p>
    <p className="footer__note"><span className="status-dot" aria-hidden="true"></span> Hand-built: HTML, CSS and a little JS <svg className="motif motif--eq" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-eq"/></svg></p>
    <a href={PORTFOLIO_URL} className="footer__top">Current site →</a>
    <a href="#top" className="footer__top">Back to top ↑</a>
  </footer>

  
    <PortfolioEffects />
  </>
);
