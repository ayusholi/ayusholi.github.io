# Brief v2: Mechanical Homepage, Exploded Movement (3D)

Source: product-lead (PLAN mode, revision), saved by coordinator, lightly condensed. Inputs: request.md, brief.md v1, plan.md, hero-gate/README.md, change-request-2.md. (A) = assumption. Supersedes brief.md where they differ; brief.md §10 owner decisions still apply.

## 1. What changed
Owner wants immersive, non-generic, award-style; the 2D hero read as too generic. Direction A: one pinned Three.js watch movement; scroll disassembles it, each layer carries a section. Lifted: Three.js, GSAP+ScrollTrigger, Lenis, pinned sections, custom cursor (desktop). Traditional watch look within the dark palette. New vocabulary: loupe cursor, 5-detent bezel nav, crown buttons. Unchanged: palette, real London time, real content, /archive, prior owner decisions. Overridden: "no full 3D", "no scroll hijacking", "primarily 2D", "no new deps". Still in force unless owner says: no page transitions, no magnetic, robot omitted on `/`.

## 2. Scope
In: pinned WebGL movement with five stages (0% bezel/dial/hands = 01 Clockwork hero + live London time; 25% dial lifts, escapement = 02 Engineer; 50% gear train spreads = 03 Mechanism, playground on gear bridge; 75% jewels + rotor = 04 Work, project jewels; 100% crown pulls out = 05 Contact). Traditional look (numerals, railway minute track, leaf/sword hands, applied indices, polished steel, orange accent only). Loupe cursor, bezel nav, crown/pusher buttons, Lenis, pinned sections. Full DOM content layer (SEO/AT/no-JS independent of WebGL). 2D fallback tier = existing SVG clock + content (no-WebGL, low-end, reduced motion). Reuse london-time, gears.ts, /archive, plan §7 content mapping, e2e suite.
Later: micro-detail polish, `/`↔`/archive` transitions, custom OG image, extra projects, Lite toggle (unless now).
Out: audio, copying petrillo's clock hero, invented content, other routes, backend, light mode on `/`, custom cursor on touch, third-party-hosted/large 3D assets (A: procedural or one small glTF).

## 3. Journeys
Desktop: dial with correct London time + name/role; short skippable "assembling" intro once; scroll through stages; bezel nav + loupe throughout; jewel opens project panel; crown button mails/copies email.
Mobile: same story, lighter scene, native cursor, ≥44px targets.
Keyboard/SR: skip link, real headings/lists/links in DOM order; focusing a jewel's link scrolls scene to its stage; live region announces section changes.
Failure: no WebGL / context lost / low-end → static 2D with all content; slow 3D chunk → DOM + 2D poster first; reduced motion → stacked sections with static renders; no JS → SSR content; context lost mid-scroll → 2D without losing position; text never hidden behind an unloaded canvas.

## 4. Acceptance criteria (S = survives)
Routes/archive
- AC1 changed: `/` is the dark 3D exploded-movement homepage; five sections in order, each tied to its layer (25% steps).
- AC2 S: `/archive` identical to the old homepage (pixel test).
- AC3 S: other routes and not-found unchanged.
- AC4 S: `/` ↔ `/archive`.
- AC5 S: no broken links; old anchors #about #systems #projects #contact land on matching sections.
Clock
- AC6 S: within 1 s of Europe/London. AC7 S: GMT/BST regardless of device TZ. AC8 S: correct after tab hidden ≥1 min.
- AC9 changed: 3D gear train physically consistent (opposite directions, smaller faster, ratios match gears.ts).
- AC10 changed: continuous motion only in the watch (seconds hand, balance wheel, gears); no other autonomous loops; scroll/hover-driven motion allowed.
- AC11 changed: DOM text alternative (London time) exposed once; canvas and decorative layers hidden from AT.
First screen
- AC12 S: AYUSH OLI, watch, role line, contact route without scrolling.
- AC13 changed: at 360/768/1440, portrait and landscape, no horizontal scroll or overlap; pinned content fits short viewports (e.g. 360×640).
Content
- AC14 S: every brief §6 project with original description and working link; jewel and DOM entry open the same content.
- AC15 S: email hello@ayusholi.com.np (+copy), GitHub, LinkedIn, CV.
- AC16 S: Mechanism lists technologies; playground works (components, 5 scenarios, reset), keyboard reachable, not occluded by 3D.
- AC17 S: no unsupported claims. AC18 S: "8+ years".
Navigation/motion
- AC19 changed: bezel nav jumps to each section and shows current; 5 detents; click, tap, keyboard, SR (labelled list of links).
- AC20 removed: overridden by owner; replaced by AC30–AC32.
- AC21 changed: reduced motion → no smooth scroll, no pinned scrub, no continuous motion; correct static render of each layer; all content visible.
- AC22 S: no audio.
- AC23 changed: keyboard + visible focus; WCAG AA text contrast over every scene state; small grey #8A8B86 or lighter; no text directly on busy 3D without solid/scrim backing.
Quality
- AC24 S: metadata on `/`; `/archive` noindex.
- AC25 changed: CLS < 0.05 during load and scroll; usable on mid-range phone (AC36).
- AC26 changed: JS off → name, role, every project, contact links, 2D static movement.
- AC27 changed: evidence = screenshots of five stages at three widths, short scroll recording, clock check, `/archive`.
New
- AC28: scroll progress maps to the five layers; at 0/25/50/75/100% the matching section is readable and its layer is the focus; reverse scroll reverses smoothly.
- AC29: each layer distinct and meaningful (escapement/Engineer, gear bridge/Mechanism, jewels/Work, crown/Contact); nothing contradicts real content.
- AC30: smooth scroll never traps: keyboard (Space, PgUp/Dn, Home/End, arrows), trackpad, wheel, touch all work; browser find and anchor links work.
- AC31: native scrollbar and position available; back/forward and reload restore position or return to top without a broken scene.
- AC32: bounded pinned length (A: ~5–6 viewports total); visible progress indicator; nothing blocks reaching contact/footer.
- AC33: reads as a traditional watch within dark palette; orange accent only; no neon glow, no generic glass.
- AC34: loupe cursor on fine pointer magnifies; never hides focus or blocks clicks; native cursor over inputs and on lag/error; none on touch/coarse or reduced motion.
- AC35: crown buttons press visibly (~2 px, inset shadow), respond < 200 ms, native a/button, correct labels, Enter/Space.
- AC36: mid-range phone (A: Pixel 6a / Moto G Power class) ≥30 fps scrolling, no long tasks > 200 ms; Three.js + scene lazy-loaded, 3D chunk < ~250 KB gzip (A); LCP < 2.5 s fast-3G-ish with text + poster first; DPR cap 2 desktop / 1.5 mobile.
- AC37: auto-quality: frame time over budget ~2 s → lower quality; stays poor → 2D fallback; render pauses when hidden/off-screen.
- AC38: fallback tiers verified: (a) no WebGL / lost context, (b) save-data / low memory / low cores, (c) reduced motion; all content, links, live time work; fallback looks intentional.
- AC39: everything in 3D (jewels, crown, labels) also in DOM as text/links; SR order = visual order; canvas aria-hidden; no keyboard traps; jewel controls are real buttons/links.
- AC40: focusing an off-stage item moves the scene so it's visible; focus ring visible over 3D.
- AC41: "Skip animation" / "Lite view" control near top, keyboard reachable, switches to 2D tier (A: remembered per session).
- AC42: touch: no hover dependence, ≥44 px targets, native/momentum-friendly scroll, no pull-to-refresh/pinch conflicts, dragging the scene doesn't hijack scroll.
- AC43: all text in SSR HTML, correct heading order (one h1), section ids and metadata kept; canvas never the only source of text.
- AC44: automated tests: tier fallback (WebGL off), reduced motion, no-JS, keyboard path through five sections, clock suite, CLS, fps under 4× CPU throttle; hero-gate tests updated, not deleted.

## 5. Risks
Schedule (new 3D hero gate needed); phone performance (2D fallback must be good); recruiter friction (contact reachable at any scroll point); a11y/SEO (DOM-first); trust ("theme park" burying credentials); privacy none (no CDN fonts/models); dependency upkeep, Next 16 compatibility; GSAP licence (free incl. ScrollTrigger; owner confirm); originality; project copy drafts need review; asset licences for textures.

## 6. Open questions (defaults)
1 Low-end phones: lighter 3D with quality scaling on mid-range, 2D below (A). 2 Pinned length ~5–6 viewports OK? 3 Contact always visible via fixed crown button (A: yes). 4 Work: all projects in DOM list, 6 featured jewels (A). 5 New gate on stage 1–2 3D prototype (A: yes). 6 One-time skippable assembling intro per session (A). 7 Playground as DOM overlay on gear bridge (A). 8 Lite toggle visible to all (A).

## 7. Owner answers (2026-12-01)
- Q1: lighter 3D on mid-range phones, 2D fallback below that.
- Q2: ~5–6 screens of pinned scroll.
- Q4: 6 featured jewels; every project also in a readable DOM list.
- Q7: playground stays an HTML overlay on the gear bridge.
- Unanswered, using defaults (A): Q3 fixed crown contact button always visible; Q5 new gate on a stage 1–2 3D prototype; Q6 one-time skippable intro per session; Q8 Lite toggle visible to all.
