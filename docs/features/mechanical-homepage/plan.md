# plan.md: Mechanical Homepage (tech-architect; saved by coordinator, lightly condensed)

Sources: request.md, brief.md (AC1-AC27, owner decisions §10), code at HEAD 18ad432, Next 16 docs.

## 0. Facts the plan depends on
- Static export (`output: "export"`, `trailingSlash: true`). Each route group has its own root layout: `(portfolio)`=`/`, `(os)`=/the-terminal, `(how)`=/run-and-debug/how-things-works/**, `(run-and-debug)`=/run-and-debug/my-journey, plus global-not-found. Moving between root layouts = full page load; CSS isolated per group.
- Old homepage = `src/templates/portfolio/PortfolioPage.tsx` + `PortfolioEffects.tsx` (calls `initPortfolio()`, `initPlayground()`, imperative DOM by id). Styles `src/styles/portfolio.css` (also imported by `(run-and-debug)`). Fonts Space Grotesk/Mono via Google link. Inline script sets `data-theme`, `js-anim`.
- Playground (`features/portfolio/playground.ts`): 10 nodes, 5 scenarios, Reset, robot with endless idle routine (conflicts with AC10 on `/`).
- Richest content: `src/features/os/os-content.ts` (PROJECTS, PRODUCTS, TECH_LINKS, ROLES, IDENTITY.careerStart=2017-06; full-stack from 2018-10) + `os-engine.ts` `techFor()`. "8+ years" is backed by site data.
- vitest for pure modules `src/**/*.test.ts`; Playwright runs against built `out/` (run `npm run build` first). Pushing to `main` deploys (`.github/workflows/deploy.yml`) → work on a branch + PR.
- `src/lib/fonts.ts` already has Archivo (wdth axis) + Martian Mono via next/font: enough, no new font.

## 1. Approach
Two root layouts, full isolation.
1. `git mv` old homepage to `src/app/(portfolio)/archive/page.tsx`; `(portfolio)` layout + portfolio.css unchanged apart from metadata.
2. New route group `src/app/(home)/` with own root layout and `src/styles/home.css`, dark only, Archivo + Martian via next/font (copy of `(os)` setup).
3. Clock: SVG layers + CSS transforms/animations. One small client island writes CSS custom props once per second using Intl `Europe/London`. Gears are server-rendered SVG with CSS rotate animations; periods/phases from tooth counts, locked to London seconds.
4. No `motion` lib on `/`: CSS transitions/keyframes + one IntersectionObserver for reveals. No new deps.
5. Reuse: playground script (one guard for missing robot), copy-email logic (extracted), OS content/engine helpers for Selected Work + Engineer, URLs from `lib/site.ts`.
Rejected: single `(portfolio)` root layout with `.mech` scope (global leakage from portfolio.css); copying built out/index.html into public/archive (hashed assets break).

## 2. Files
- `(portfolio)/page.tsx` → `(portfolio)/archive/page.tsx` (git mv, unchanged).
- `(portfolio)/layout.tsx`: metadata only: title "Ayush Oli: Portfolio archive", canonical `/archive/`, og url, `robots {index:false, follow:true}`.
- `templates/portfolio/PortfolioPage.tsx`: replace inline playground block with `<Playground />` (same DOM); add footer link "Current site →" to `/`.
- New `features/portfolio/Playground.tsx` (prop `robot=true`; `/` passes false); `playground.ts` guard (no `#robot-dock` → no-op robot); `portfolio-effects.ts`: extract `initCopyEmail()`.
- `lib/site.ts`: `ARCHIVE_URL="/archive/"`. `lib/fonts.ts`: optional `sansMonoClasses`.
- New `app/(home)/layout.tsx` (root layout, dark viewport, metadata, canonical `/`, OG/Twitter reusing existing favicon-512 share image, pre-paint script for `js`/`js-anim`), `app/(home)/page.tsx`, `templates/home/HomePage.tsx` (five sections, server markup).
- New `features/home/london-time.ts(+test)`, `gears.ts(+test)`, `MechanicalClock.tsx` (server: face, ticks, numerals, annotations, gear layers), `ClockHands.tsx` (client), `HomeEffects.tsx` (client: initPlayground, initCopyEmail, ~15-line reveal observer), `styles/home.css`, `e2e/home.spec.ts`.
- Update `e2e/site.spec.ts`, `os.spec.ts`, `journeys.spec.ts` to point old-homepage checks at `/archive/`.
- Section ids reuse old anchors: Clockwork `#top`, Engineer `#about`, Mechanism `#systems`, Selected Work `#projects`, Next Movement `#contact` (old `/#…` links still land).

## 3. Archive
Unchanged DOM/CSS/fonts/theme/localStorage/badge/menu/playground/robot/gallery/magnetic buttons. Intended differences vs today's `/`: footer link back to `/`; title/canonical/noindex. Archive email stays hello@ayush.oli.com.np by default. Regression guard: S0 Playwright screenshot of today's `/` (1440x900, reduced motion, light), later asserted on `/archive/` with footer masked.

## 4. Theme and type (home.css)
Tokens: --bg #111111, --deep #08090A, --ink #F0EEE7, --grey #777873 (large text/non-text only), --grey-text #8A8B86 (small text, ~5.5:1), --accent #F15A24 (text/focus OK; orange fills take dark text), --steel #383B3C. Easing cubic-bezier(.2,.8,.3,1), no overshoot; durations micro 160, btn 200, reveal 500, seq 700ms. Display: Archivo wdth 62-75%, wt 800-900; body Archivo; labels Martian Mono 10-12px uppercase. Contrast: #777873 on #111 ≈4.2:1 (fails AA small).

## 5. Clock
- `london-time.ts`: Intl.DateTimeFormat en-GB, timeZone Europe/London, h23, formatToParts → {h,m,s,zone GMT|BST}; `handAngles` (hour=(h%12)*30+m/2+s/120, minute=m*6+s/10, second=s*6); `nearest(prev,next)` shortest turn; `msToNext`; `secondsSinceMidnight`.
- Accuracy = device clock converted to London (no NTP; AC6 measured against same machine).
- `ClockHands` (client, no React re-renders): set `--e`, `data-live`; `tick()` writes `--h/--m/--s` on hand elements, updates aria-hidden readout `HH:MM:SS GMT|BST`, updates sr-only "Time in London: HH:MM BST" only when minute changes; reschedules `setTimeout(tick, msToNext)`. `visibilitychange`/`pageshow` → snap + tick (AC8). Reduced motion (read once on mount): tick once per minute, readout HH:MM, seconds hand hidden, no transitions/gear animation. No JS: hands hidden (`html:not(.js) .clock__hands{display:none}`); dial, gears (static), labels, page content SSR. Hands opacity 0 until data-live; fixed aspect-ratio box → no CLS.
- Gears (`gears.ts`, module 6, viewBox 1000): G1 48T r144 cw 120s; G2 16T r48 ccw 40s; G3 24T r72 cw 60s (meshes G2). ω1N1=ω2N2, opposite direction. animation-delay `calc(var(--e)*-1s)`. Rest phase: `r2 = θ+180+(N1/N2)(θ−r1)−180/N2`. `gearPath(N,r,depth)` trapezoid teeth server-side. Each gear/hand its own absolutely positioned svg with will-change: transform; shadows/gradients on static layers only. Seconds hand: transition 160ms tick. Continuous gears (ticking is a one-word change).
- Annotations: "EUROPE/LONDON", GMT/BST lamp in readout, "NEPAL → LONDON" nod, ticks/numerals. Decorative SVG aria-hidden.

## 6. Motion/a11y/no-JS
Continuous motion only inside `.clock` (robot omitted on `/`; check `getAnimations()` infinite all inside `.clock`). Reveals: IntersectionObserver + CSS only under `.js-anim`, on section titles and module groups only. No wheel/touch listeners. Hover: pressed buttons (translateY 2px + inset shadow), project modules hairline accent + gear glyph 30° rotate on hover/focus (transition). No magnetic on `/`. No page transitions (cut). Reduced motion: all animation/transition off. a11y: skip link, one h1, `<nav aria-label="Sections">` five numbered links + Archive link, visible orange focus ring, native a/button. No-JS: content SSR; mailto works.

## 7. Content mapping
Selected Work: AYUSH.OS (+OS_APPS, /the-terminal/); The Chair (⚠ problem drafted from "I use it to take bookings for my own cuts"); Hairswagg / Hairswagg App / Flowtiva (one-liners only); Alls Legal (+PRODUCTS.allslegal); Clippr apps (no link exists); Broadway, TIMEPieces+TIME.com, KeplerCloud, HDL via `projectById`/`techFor` with case-study links `/the-terminal/#projects/<id>`; OTG as text mention under Fusemachines (no link).
Engineer: "8+ years", work-spans list, timeline 2017→2026 from `mainRoles()`, founder line, education, "beyond code" line linking `/archive/#life`.
Mechanism: lead + tech list as labelled assemblies linking to How Things Work explainers via `topicUrl()`; playground with disclaimer + link.
Next Movement: closing line, hello@ayusholi.com.np with Copy, GitHub, LinkedIn, CV (CV_URL), links to How Things Work / My Journey / AYUSH.OS / Archive; final interaction: large crown-style mailto button, knurled ring turns 90° on hover/focus; footer "Ayush Oli · Nepal → London".

## 8. Steps (each ends with `npm run check`; `npm run build && npm run test:e2e` where relevant)
- S0 branch `feat/mechanical-homepage`; baseline check + e2e (record pre-existing failures, e.g. `#pad-name` "About" vs "Crafts"); save snapshot of today's `/`.
- S1 archive move, metadata, ARCHIVE_URL, footer link, placeholder `(home)` shell; repoint e2e; verify snapshot match, noindex.
- S2 `london-time.ts` + `gears.ts` test-first (DST boundaries 2026-03-29 / 2026-10-25, summer/winter, TZ=Asia/Kathmandu, midnight hour 0, handAngles, nearest, msToNext; gear direction/ratio/phase/centre distance/gearPath).
- S3 MechanicalClock + ClockHands + clock CSS.
- S4 hero composition (desktop asymmetric: oversized condensed name left, clock right bleeding; mobile stacked, clock min(84vw,46svh)), header nav, five section shells, metadata.
- S5 `e2e/home.spec.ts` hero checks: London accuracy with timezoneId Asia/Kathmandu ±1s; page.clock.install summer/winter; fastForward 60s + visibilitychange; gear computed durations/directions; infinite animations only in .clock; sr-only text; viewport containment at 360/768/1440; no overflow; reduced-motion; CLS<0.05; JS-disabled; screenshots.
- **GATE**: owner signs off hero screenshots before S6; branch unmerged.
- S6 Engineer. S7 Mechanism (+Playground extraction, robot guard, HomeEffects, restyled .pg CSS; playground e2e on `/` and archive). S8 Selected Work (⚠ drafts marked `// DRAFT: owner review`). S9 Next Movement + initCopyEmail. S10 motion polish (optional scroll-driven divider cut first). S11 full verification (section order, round trip, link crawl both routes, route sweep incl. 404, keyboard/focus, no media elements, metadata, no-JS, contrast, 4x CPU throttle, 3-width screenshots); then PR (never push to main).

## 9. Risks
No new inputs/deps/network. Perf: 7 composited layers, no React state, no motion bundle; keep filters/shadows off rotating layers. Regressions: Playground/initCopyEmail/robot-guard touch archive code (guarded by snapshot + existing e2e); e2e must be repointed; ~250 lines playground CSS copied into home.css. Rollback: revert single PR. SEO: root canonical `/`, archive noindex,follow. Clock correctness depends on device clock + full ICU. DST fall-back handled by `nearest()`. `next dev` re-adds AGENTS.md block.

## 10. ACs infeasible/ambiguous (plan's position)
AC2 vs AC4: footer link + metadata are the only archive differences. AC6: relative to device clock. AC10: robot omitted on `/`, kept in archive. AC14: Clippr and OTG have no links; shown without. AC17 vs "problem/contribution each project": only where site already says it; Hairswagg/App/Flowtiva one-liners only. AC21: no seconds hand/gear motion; hour/minute jump once per minute. AC24: share image reuses existing yellow AO monogram. Scope added (small reuse): old anchor ids, tech labels link to explainers, employer projects from os-content, ARCHIVE_URL. Cut: page transitions, magnetic on `/`, nav active highlight, new OG image, NTP.

## 11. Plan open questions (defaults)
1 Archive back link: footer only (default) vs "Old version" banner. 2 noindex on /archive (default yes). 3 Email fix scope: new `/` only (same typo in os-content.ts IDENTITY.email and archive). 4 Experience dates differ: homepage "Coax Jun 2024–Feb 2025", "Diprung to Dec 2020" vs AYUSH.OS "Excitation (prev. Coax) May 2024–Feb 2025", "Diprung to Nov 2020"; default new `/` uses os-content.ts. 5 Selected Work: brief list only (default) vs also Excitation/Squadery/Galaxy/Apostro. 6 AYUSH.OS "← Classic portfolio" link: leave pointing to new `/` (default) or `/archive/`. 7 Gears continuous (default) vs ticking. 8 Nepal→London nod as clock label (default yes). 9 Dark only, no toggle (default yes).

## 12. Owner approval (2026-12-01)
Approved "continue with the option": plan defaults for all trade-offs in plan-check.md (footer link + noindex archive; no page transitions; robot omitted on `/`; AYUSH.OS experience dates; email fixed on new `/` only; brief project list only; #8A8B86 small grey; continuous gears; minute-level reduced motion; Classic portfolio link unchanged; dark only).
