# Plan: Homepage watch refresh

Brief: `docs/features/homepage-watch-refresh/brief.md`. Where the brief's "Decisions" section differs from earlier text, the Decisions win.
Status: PLAN (tech-architect). The coordinator writes all code. No new dependencies. No Next.js APIs touched (client modules, CSS, server markup inside existing components only).

## 0. Findings (evidence)

**Scroll jitter (Ask 7), most likely root cause.**
- `src/templates/home/HomePage.tsx` wraps the whole playground in `<div className="mech-pg" data-lenis-prevent="">` (~1200×700 px).
- Lenis 1.3.30 (`node_modules/lenis/dist/lenis.mjs`): in `onVirtualScroll` (L629–640), a wheel event whose path contains `data-lenis-prevent` just returns, without stopping Lenis's own in-flight smooth animation (unlike the native branch, L648–652). In `onNativeScroll` (L694), native scroll is ignored while `isScrolling === "smooth"`.
- Sequence: wheel outside the playground starts a Lenis smooth scroll (lerp 0.1, ~0.5–1 s tail) → the playground scrolls up under the still pointer → next wheel lands inside `data-lenis-prevent`, browser scrolls natively → Lenis's next frame writes its stale `animatedScroll` back → page steps backwards. Repeats each time the pointer crosses the playground edge.
- Touch unaffected (Lenis only on `(pointer: fine)`, `syncTouch` false, `motion.ts` L14–15). Archive unaffected (no Lenis).
- plan-v3 §T7 intended `data-lenis-prevent` only on `.pg__scroll` and `.pg__panel`; the build put it on the wrapper.
- Second problem (AC25 "never stuck"): `home.css` L528 `.pg__panel { overscroll-behavior: contain }`; Lenis `hasNestedScroll` (L1118) returns true at the panel's ends when overscroll-behavior isn't `auto`, so neither panel nor page scrolls.
- Verify: DevTools `document.querySelector('.mech-pg').removeAttribute('data-lenis-prevent')` then scroll section 03; the T1 e2e must fail on current code and pass after.

**Why the robot was removed.** `docs/features/mechanical-homepage/plan-check.md` item 4 / trade-off 3 and `plan.md` L75: owner approved "robot omitted on `/`" because original AC10 said only the clock loops; the robot's idle `breathe` loops forever. Not the jitter cause. `playground.ts` L329 runs fine without a robot. Robot CSS lives only in `src/styles/portfolio.css` L1157–1226 (keyframes L880, L1204–1207); restoring it means copying that CSS into `home.css`.

**Overlay bug (screenshot = scrolled hero→engineer state, not scrollY 0).**
1. Ticker over the watch: `.ticker { position: relative; z-index: 1; background: var(--deep) }` (home.css L230); `.stage` sticky `z-index: 0` (L168–169); both inside `main`'s stacking context. The opaque band paints over the sticky watch while scrolling past it. At scrollY 0 the ticker is below the fold (hero `min-height: 100svh`).
2. Bezel crowding: `.bezel__link[aria-current] .bezel__label { opacity: 1 }` (L161) keeps "CLOCKWORK" visible at ~x W−174…W−79. Poster at `right: 11vw` (~158 px at 1440). 3D case reaches 0.472× poster width from centre, crown 0.498× (`parts.ts` L144/L153, `movement.ts` L73). Label (and detents at 1024–1280) touch case and crown.
3. Side note: 3D case radius ~7% larger than the SVG ring (472 vs 440) — small jump at the SVG→3D swap; left as is.

**Intro:** `movement.ts` L163–171, L180–181, L278 (`home-intro` sessionStorage key). Another pre-clock state: readout placeholder `--:--:--` (`ClockHands.tsx` L93).

**Loupe:** `movement.ts` L122–155 (170 px scissored 3D render); CSS `home.css` L667–675; element `HomePage.tsx` L86.

**Digital readout already exists:** `ClockHands.tsx` L92–96 (mono HH:MM:SS + zone lamp + sr-only time), overlaid on the canvas at stage 0 (`home.css` L175–176). Font `2.6cqw` ≈ 6.6 px on a 253 px phone poster — fails AC5 at 375 px.

## 1. Approach

1. **Jitter:** remove the wrapper's `data-lenis-prevent`; Lenis `allowNestedScroll: true` (yields only to elements that can scroll in the gesture direction: `.pg__panel` while it has room, `.pg__scroll` sideways); remove `overscroll-behavior: contain` from the homepage `.pg__panel`. One scroller at a time, never stuck.
2. **Robot:** render `<Playground />` (robot on); copy robot CSS into `home.css`. `playground.ts` unchanged → archive unaffected.
3. **Overlay:** ticker `z-index: -1` (passes behind the stage); bezel labels only on hover/focus (current section still shown by the orange detent and `.chrome__side`); poster `right: max(11vw, 150px)`.
4. **Intro:** delete. First 3D frame = current scroll pose. Readout hidden until the clock is live, like the hands.
5. **Loupe:** delete 3D loupe from `movement.ts`. New small DOM loupe `src/features/home/loupe.ts`: 84 px ring showing a 2× clone of the Selected work panel; toggled by a button in that panel; desktop only; Esc closes; hides when its rim touches an interactive element. DOM-only, works in every tier.
6. **HUD dial** (geometry in `dial.ts` as `HUD`, one source for SVG and 3D texture): LCD window at 1000-unit rect (300, 604, 400×72); corner brackets; segmented HUD ring replacing the 24 chapter ticks at r=190; one static orange arc segment. Existing DOM readout restyled into the window (≥12 px), single readout for both tiers → digital and analogue both from `londonTime`, cannot disagree.
7. **Electronic internals** (static data `MODULES` in `gears.ts`, same clearance tests as the battery): main plate texture gains PCB traces and a data bus; a control-chip module; a sensor module. 2D tier: small SVG circuit + chip in the poster's bottom-right corner, outside the ring.
8. **Battery (energy core):** same `cell` group, rest position and pose maths (`stage.ts` untouched). Housing dark steel; rim ring and top face emissive orange (`emissiveMap` = redrawn `drawBattery`); soft halo plane behind the cell. Intensity follows `explode(p).batteryRise` — scroll-driven, never looping, static in `still` tier. No post-processing bloom (full-screen passes, bundle weight vs the 250 KB gzip three.js budget in `e2e/home-fallback.spec.ts`, bleeds beyond the cell against AC10). 2D tier: same `drawBattery` with static canvas `shadowBlur` glow.
9. **Quotes:** new pure `src/features/home/quotes.ts`: 100 `{ text, film, year }`, `FALLBACK_QUOTE`, `quoteFor(date)` = Europe/London calendar day → days since epoch → `day mod 100`. Deterministic, no storage, cycles all 100. `HomeEffects` computes once and feeds: the DOM `<figure>` in the caseback panel (AT + no-WebGL), the 2D caseback, the 3D caseback (via `mountMovement` opts). Server HTML renders `FALLBACK_QUOTE` (static export → build-day quote would be wrong); client replaces via `textContent`. `ENGRAVING` deleted.

**Rejected:** drawing the live readout and quote into the 3D textures (needs 2048² dial re-upload every second, splits the time readout into two paths that must agree, no help for AT/no-WebGL). Moving `data-lenis-prevent` to `.pg__panel` only (still fights Lenis's tail; `contain` still traps). Confining the ticker to the left column (bigger design change than one z-index).

## 2. Files

| File | Change |
|---|---|
| `src/features/home/motion.ts` | `new Lenis({ autoRaf: false, anchors: true, lerp: 0.1, allowNestedScroll: true })` |
| `src/templates/home/HomePage.tsx` | `<div className="mech-pg"><Playground /></div>`; loupe toggle in Selected work; quote `<figure>` in `.panel--caseback`; keep `<div className="loupe" aria-hidden="true" />` |
| `src/styles/home.css` | ticker z-index; bezel label rule; poster `right`; readout size/position/hidden-until-live; `.dial__hud*`, `.dial__window`, `.clock__circuit`; robot CSS from `portfolio.css` L1157–1226 + keyframes `status/breathe/step/hop/wave`; `.pg__panel` without `contain`; delete `.lenis [data-lenis-prevent]` (L262); loupe 84 px + `.loupe__view`; `.cb__quote` |
| `src/features/home/scene/movement.ts` | delete intro and loupe; `w.glow(e.batteryRise)` in `pose`; `Opts.quote`; `art.caseback(o.quote)`; drop `ENGRAVING` |
| `src/features/home/scene/parts.ts` | `dialTexture` HUD ring/window/brackets/orange arc ("N E P A L / L O N D O N" y 604→708); `plateTexture` traces + bus; chip/sensor meshes in `slabs.P`; energy-core cell; return `glow(k)`; `paintArt().caseback(quote)` |
| `src/features/home/engrave.ts` | `drawCaseback(g, size, quote, fonts)`; exported pure `wrapLines(text, maxWidth, measure)`; `drawBattery` redrawn |
| `src/features/home/dial.ts` | `export const HUD = { window, ring, accent, brackets }`; chapter ticks → `HUD.ring` |
| `src/features/home/MechanicalClock.tsx` | HUD paths + window instead of `DIAL.chapter`; `clock__circuit` SVG |
| `src/features/home/gears.ts` | `MODULES` (chip −270,−170 90×70; sensor 330,−60 40×40 — candidates, T10 test decides) |
| `src/features/home/HomeEffects.tsx` | `quoteFor(new Date())`; write figure; `paintAlt` caseback with quote; pass `quote` to `mountMovement`; lazy `import("./loupe")` |
| `src/features/home/contact.ts` | delete `ENGRAVING` |
| new `quotes.ts`, `quotes.test.ts`, `loupe.ts`, `dial.test.ts`, `engrave.test.ts` | |
| `gears.test.ts`, `e2e/home.spec.ts`, `e2e/home-nowebgl.spec.ts`, `e2e/site.spec.ts` | see tasks |

Not touched: `playground.ts`, `Playground.tsx`, `portfolio.css`, archive page, `stage.ts`, `tier.ts`, `london-time.ts`, `ClockHands.tsx` (CSS only).

Types: `Quote = { text; film; year }`; `QUOTES` (100); `FALLBACK_QUOTE`; `quoteFor(d, list = QUOTES)` returns fallback for empty list or invalid date (try/catch `RangeError`); `HUD`; `MODULES`; `build().glow(k)`; `mountMovement` opts `quote`; `drawCaseback` takes `Quote`. No storage; `home-intro` no longer written.

## 3. Ordered tasks

**T0 Baseline.** `npm run check`, `npx playwright test`; before screenshots at 1440 and 375 per section.

**T1 Jitter (AC24–26).** `motion.ts`, `HomePage.tsx` attribute, `home.css` (`contain`, L262).
- e2e first (must fail today): per-frame `scrollY` recorder via `addInitScript`; mouse where `.mech-pg` top will pass; ~40× `wheel(0,120)` at 16 ms; assert monotonic (1 px tolerance) and final scrollY past playground top. Repeat with mouse over `.pg__panel`.
- e2e panel handover: run `agent` scenario (or reduced motion) so the panel overflows; wheel → panel `scrollTop` rises, `scrollY` still; at end → `scrollY` rises.
- e2e monotonic wheel on `/archive/`.
- Manual: trackpad and touch.

**T2 Robot (AC20–23, 26).** `<Playground />`, robot CSS copied verbatim.
- e2e: `#robot` count 1; `#robot-btn` click → non-empty `#robot-bubble`; `[data-node="db"]` click → `--lx` set; `elementFromPoint` check stays. "Clock is the only thing that loops" filter → `.clock, .robot`. Reduced motion: no `data-state`, `getAnimations().length === 0`, node click fills `#pg-content`. Re-run T1. `site.spec.ts` robot test and archive snapshot stay green.

**T3 Overlay (AC33–36).** `home.css`: `.ticker { z-index: -1 }`; `.bezel__link:is(:hover, :focus-visible) .bezel__label { opacity: 1; translate: 0 -50%; }`; `.stage__poster { right: max(11vw, 150px) }`.
- e2e over 1440×900, 1920×1080, 1280×720, 1024×768, 768×1024, 375×667, 1152×720@1.25, in `?tier=2d` and `?tier=full`: (a) scrollY 0: watch box (poster ±0.5w incl. crown) ≥12 px from every `.bezel__link`, labels opacity 0; (b) ticker top ≥ watch bottom; (c) ticker centre crossing poster centre → `elementsFromPoint` lists stage before `.ticker`. Mobile (<768): watch bottom ≤ innerHeight−52.
- Manual: compare with the reported screenshot.

**T4 Intro removed (AC1–4).** Delete intro in `movement.ts`; `.clock:not([data-live]) .clock__readout { visibility: hidden }`.
- e2e: MutationObserver on `.stage[data-shown]` from fresh context at `/?tier=full`, scrollY 0, wait for full tier + 2 s → all `"0.000"`, `home-intro` null; reload in same context → identical.
- e2e: nav start → `.clock[data-live]` ≤ 1000 ms (indicative); readout never shows `--`.
- AC4: existing stage e2e stay green.

**T5 No loupe on watch (AC14–15).** Delete loupe from `movement.ts`. e2e on `/?tier=full`: hover poster → no `loupe-on`, `.loupe` hidden, body cursor ≠ `none`. Touch test stays.

**T6 Loupe in Selected work (AC13, 16–19, 37).** Button `<button type="button" className="bar__chip work__loupe" data-loupe="" aria-pressed="false" hidden>Magnifier</button>` after `<SectionHead i={3} />`.
- `loupe.ts`: gate `(hover: hover) and (pointer: fine) and (min-width: 1024px)` and not reduced motion → unhide. Toggle `aria-pressed`; while on, rAF-throttled moves over `#projects .panel` place an 84 px ring with a `.loupe__view` clone (ids stripped, `inert`, panel `offsetWidth`, origin 0 0, `translate(L/2 − 2(x−r.left), L/2 − 2(y−r.top)) scale(2)`). Hide when centre or 8 rim points hit `a, button, summary, input, select, textarea, label, [contenteditable]`, on leaving the panel, and on scroll until next move. Re-clone on `details` toggle. Esc / second press turns off.
- CSS: `.loupe` 84 px, ink border + dark outer ring, 12×4 handle; `.loupe__view { position:absolute; inset:0; border-radius:50%; overflow:hidden }`; keep `html.loupe-on body { cursor: none }`.
- e2e at 1440: button by role /magnifier/i; Tab focus outline ≠ none; Enter → pressed; open first project, hover `.work__body p` → visible, width ≤ 85; over a link → hidden; 10 px from a link, visible ring intersects no `a`/`summary`; Escape → off; one `.loupe`, no `[data-loupe]` outside `#projects`. Touch (390×844) and reduced motion → button hidden.

**T7 Quotes data (AC28, 29, 32 structural).** `quotes.ts` + `quotes.test.ts`. Coordinator drafts 100, seeded from AFI "100 Years…100 Movie Quotes" plus other well-known lines; avoid known misquotes ("Luke, I am your father", "Play it again, Sam", "Beam me up, Scotty", "Mirror, mirror on the wall", "Elementary, my dear Watson", "Hello, Clarice"; check "Houston, we have a problem" per the Apollo 13 film).
- vitest: exactly 100; unique (normalised); ≤15 words, ≤90 chars; one sentence (no `/[.!?]["”’]?\s+\S/`); film non-empty, year int 1920–2026; no straight double quotes; misquote denylist; profanity/slur denylist; same quote for `2026-07-01T23:30:00Z` and `2026-07-02T12:00:00Z`; change across London midnight in BST (`…T22:59:59Z` vs `…T23:00:00Z`) and GMT (`2026-01-15T23:59:59Z` vs `2026-01-16T00:00:00Z`); 100 consecutive days → 100 distinct; `TZ=Asia/Kathmandu` changes nothing; `quoteFor(d, [])` and `quoteFor(new Date(NaN))` → fallback.
- Gate: owner approves the list before merge.

**T8 Caseback quote (AC27, 30, 31).** Caseback art keeps gunmetal, stripes, sunburst, notches; maker/contact lines go. Quote wrapped by `wrapLines`, centred, sans 700 condensed, size 56 → floor 40 until ≤5 lines at max width 600, line height 1.2; rule; `FILM (YEAR)` mono 30; curly quotes at draw time.
- Markup in `.panel--caseback` after `.cb__links`: `<figure className="cb__quote"><blockquote><p data-quote-text="">“…”</p></blockquote><figcaption data-quote-cite="">Film (Year)</figcaption></figure>` (server renders `FALLBACK_QUOTE`; client overwrites with `textContent`).
- vitest `engrave.test.ts` (fake measure 0.62 em/char): every quote ≤5 lines, each ≤600 wide, size ≥40; a single long word shrinks then wraps, never overflows.
- e2e: `page.clock.install` on two dates a day apart → different `[data-quote-text]`, each equal to `quoteFor(date).text`; no-JS shows fallback; no-WebGL Contact step asserts figure visible and non-empty.
- Manual: caseback screenshots of the 3 longest quotes, 1440 and 375, both tiers.

**T9 HUD dial + readout (AC5, 7, 8).** Window `rect 300,604 400×72` fill `#08090A` stroke `#383B3C`; 14-unit corner brackets 8 units outside, `#A9AAA5`; ring of 60 × 4° segments (2° gaps) at r=190, width 8, `#383B3C` (replaces `DIAL.chapter`, `CHAPTER` circle stays); accent arc 330°–360° `#F15A24`.
- Readout CSS: `top: 60.4%; min-width: 40%; min-height: 7.2%; justify-content: center; font-size: max(12px, 3.4cqw)`, keep `left:50%; translate:-50% 0`, deep bg, steel border.
- vitest `dial.test.ts`: window corners inside r 392; clear of `ROMAN` (±60×±42) and `MINUTE_NUMERALS` (±18×±12) boxes.
- e2e: 375×667 readout visible, font ≥12 px, inside `.clock`. `clock.install("2026-07-01T11:59:30Z")` (2D): readout minute = `floor(minute-hand angle/6) mod 60`, zone BST; repeat GMT. 3D: same source, code review + manual.
- Manual AC8: grep diff for new hex values; only palette + existing #A9AAA5 and steels.

**T10 Electronic internals (AC6, 8, 39).** `MODULES` in `gears.ts`. `gears.test.ts` new test: each module `rm = hypot(w,h)/2`; `hypot(x,y) + rm < 404 − TOOTH_DEPTH`; clear every `MECHANISM` wheel (`dist > r(g) + rm + TOOTH_DEPTH`), `BALANCE`, `BATTERY`. Move candidates if they fail.
- `parts.ts`: chips `BoxGeometry(w,h,6)` `m.dark` at z −47 in `slabs.P`; pins one `InstancedMesh` of 4×10×2 polished boxes, 6 per long side; sensor small non-emissive `m.accent` dot. Plate traces in `plateTexture` before shadows: 3 parallel 45°-routed lines (8 apart, `#6f7375`, width 3) from each module to the battery rim and centre-wheel rim; one line per bus `#F15A24` @0.7 with via pads r 6.
- `MechanicalClock.tsx`: `<svg className="clock__circuit" viewBox="0 0 1000 1000" aria-hidden="true">` 4 traces from ring edge at 135° (~811,811) to chip `rect 800,860 90×60` + vias; steel + one orange.
- Verify: vitest; manual screenshots stages 1–3 (3D) and hero (2D).

**T11 Energy-core battery (AC9–12, 38, 39).** `drawBattery`: dark disc (`#08090A`→`#1a1c1d`), steel rim r430 w6, 24 charge segments r400–440 `#F15A24` with `shadowBlur 30`, `+ RUN` ink sans 800 150, `− DEBUG` `#8A8B86` mono 700 96.
- `parts.ts`: `cellBody` `m.dark`; gasket torus → `glowMat` (`color #2B2E30`, `emissive #F15A24`, intensity 0.2); `cellTop` `map`+`emissiveMap` = battery texture, `emissive #fff`; halo `PlaneGeometry(300,300)` z −18, `MeshBasicMaterial` radial gradient 256², transparent, `depthWrite:false`, opacity 0. `glow(k)`: emissive 0.2 + 0.8k (cap 1.0), halo opacity 0.6k.
- `movement.ts` `pose`: `w.glow(e.batteryRise)`. No timers, no pulse.
- Verify: existing Run & Debug pose e2e and no-WebGL battery test; reduced-motion zero infinite animations; manual glow/halo/screens. AC12: panel `rgba(8,9,10,.94)`, `.rd__card` `#0c0d0e`; worst case ~`#16100e` → `#8A8B86` ~5.2:1, `#F0EEE7` >14:1; e2e asserts `.rd__card` opaque and panel alpha ≥0.94.

**T12 Full verification (AC37–41).** `npm run check`, full Playwright (archive snapshot, site, os). Extend no-WebGL test (readout HH:MM:SS, `.dial__window`, `.clock__circuit`, quote figure, loupe toggle at 1440, `#robot`). Reduced motion test exists. Keyboard pass. Manual: perf trace (frame time ≤ T0, three.js budget < 250 KB), trackpad/touch through section 03, owner quote sign-off, palette review.

## 4. AC map

| AC | Task | Proof |
|---|---|---|
| 1, 3 | T4 | e2e `data-shown` recorder, fresh + kept session |
| 2 | T4 | e2e indicative ≤1 s; manual |
| 4 | T4 | existing stage e2e |
| 5 | T9 | e2e 375 + 1440 |
| 6 | T10 | vitest clearance + manual |
| 7 | T9 | london-time vitest + e2e minute agreement (2D); 3D code review |
| 8 | T9–T11 | manual palette review, diff hex grep |
| 9 | T11 | manual + existing e2e |
| 10 | T11 | manual (halo in cell group) |
| 11 | T11 | code (`batteryRise`) + manual |
| 12 | T11 | computed contrast + e2e opacity |
| 13 | T6 | e2e width ≤85; manual visibility |
| 14 | T5 | e2e |
| 15 | T5, T6 | e2e cursor ≠ none; touch test |
| 16–19 | T6 | e2e |
| 20, 21, 23 | T2 | e2e |
| 22 | T2 | site.spec + archive snapshot |
| 24 | T1 | e2e wheel; trackpad/touch manual |
| 25 | T1 | e2e handover |
| 26 | T1, T2 | e2e after robot + `/archive/` |
| 27 | T8 | e2e DOM + manual |
| 28 | T7 | vitest |
| 29 | T7, T8 | vitest + e2e clock install |
| 30 | T8 | vitest fit + manual |
| 31 | T8 | e2e DOM/no-WebGL/no-JS + vitest fallback |
| 32 | T7 | vitest denylists; attribution + approval manual (owner) |
| 33–36 | T3 | e2e geometry + stacking, both tiers |
| 37 | T6, T12 | e2e |
| 38 | T11, T12 | e2e reduced motion |
| 39 | T12 | no-WebGL e2e extended |
| 40 | T12 | full suites |
| 41 | T12 | manual perf + budget test |

## 5. Risks

- **Security:** all quote/DOM writes via `textContent`; loupe clones server markup only, ids stripped, `inert` + `aria-hidden`. No new data, storage, cookies or network.
- **Performance:** `allowNestedScroll` uses cached `getComputedStyle` (negligible); loupe re-clones on toggle only; 3D adds 2 boxes, 1 instanced mesh, 1 halo plane, one 256² texture; no bloom. Quotes ~3–4 KB gzip in first-load bundle.
- **Visual:** NeutralToneMapping may push emissive orange to peach — cap at 1.0, check by eye. HUD + glow could drift "cyberpunk"; palette list guards it.
- **Behaviour the owner will notice:** ticker passes behind the watch (part of the ticker text hidden); current-section bezel label only on hover/focus; poster moves up to 37 px left at 1024–1363 px widths.
- **Rollback:** one commit per task. T1 and T3 independent and low-risk.

## 6. Pushback on ACs

- AC17: keyboard can only toggle the pointer-following loupe; browser zoom is the real accessible magnifier.
- AC18: never covering links/summaries means the loupe shows only over expanded project text and the "Also at" line — rarely visible.
- AC24: headless can't do trackpad inertia or touch flings; manual.
- AC29: changes on page load, not live at midnight (live rotation is "Later").
- AC32: misattribution needs owner review.
- AC33: at scrollY 0 the ticker is already below the fold; the bug is the scrolled state. Both tested.
- AC35: 125% zoom emulated via 1152×720 @1.25.
- AC2, AC41: hardware-dependent; CI indicative.
- AC1: SVG watch is assembled at first paint, but hands/readout stay hidden until the client renders them (build-time time would be wrong).

## 7. Open questions (defaults used if unanswered)

1. Ticker behind the watch (default) or confined to the left column?
2. Drop the always-on current-section bezel label (default yes)?
3. Name the new chip/traces in "In the movement" (default no)?
4. Quote figure label in Contact (default none, just quote + "Film (Year)")?
5. Readout hidden until live instead of `--:--:--` (default yes)?

Not verified by the architect: git history, running the app or tests; module coordinates are calculated, not run.
