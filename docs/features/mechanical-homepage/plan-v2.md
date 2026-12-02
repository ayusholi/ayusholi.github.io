# plan-v2.md: Mechanical Homepage, Exploded Movement (3D)

Source: tech-architect; saved by coordinator, condensed. Governs over plan.md where they differ; plan.md §0, §3, §4, §5, §7, §9, §12 still apply.

## 0. Facts
Built and kept: london-time.ts, gears.ts (16 tests), MechanicalClock (SVG), ClockHands (owns `[data-readout]`, `[data-spoken]`), (home) layout with js/js-anim script, home.css, e2e/home.spec.ts (16), e2e/archive.spec.ts (pixel). Playground markup still inline in PortfolioPage.tsx (robot-dock unguarded); copy-email still inside initPortfolio(). Next 16: `next/dynamic ssr:false` only in client components; scene isn't a React tree, so plain `import()` in a client effect. Playwright: Chromium only, against out/ on 8124; headless WebGL = SwiftShader (CPU), so CI fps ≠ phone fps.

## 1. Approach
One `position: sticky` stage (canvas + SVG clock poster) behind normally scrolling DOM sections; only the picture is pinned. Scroll progress p ∈ [0,1] from section positions; pure `explode(p)` poses every part and the camera. Vanilla three.js, loaded with `import()` on idle after first paint only if `pickTier()` allows. Lenis on fine pointers only; scroll otherwise native.
Why: SSR text on top (AC11/26/39/43); tall content just scrolls (AC13); tier swaps change no layout (AC25/38); focus, find, anchors, back/forward, scrollbar native (AC30/31/40).
Rejected: GSAP+ScrollTrigger pinning (pin-spacers risk CLS and break tall content; +~45 KB) and react-three-fiber (+~40 KB, per-frame reconciler). GSAP can be added later behind `explode(p)`.

## 2. Dependencies
`three` (+ dev `@types/three`), ~130–160 KB gzip tree-shaken; `lenis` ≥1.1 (~4 KB + lenis.css). Not added: gsap, r3f, drei, post-processing, glTF/textures/CDN. `motion` unused on `/`.

## 3. Bundle
First paint: HTML, home.css, SVG poster, ClockHands, HomeEffects (~5 KB). On load + requestIdleCallback (300 ms fallback): pickTier(); if not 2d, `import("@/features/home/scene/movement")`. Lenis via separate import() for fine pointer / no reduced motion / Lite off. Budget: 3D chunks < 250 KB gzip, enforced by e2e/home-perf.spec.ts (gzips chunks containing WebGLRenderer; asserts none is loaded by `/`'s HTML).

## 4. Scene (`src/features/home/scene/`: movement.ts, parts.ts, loupe.ts)
API: `mountMovement(host, { tier, progress, onFail }) => { setTier, dispose }`.
Parts, all procedural: case (LatheGeometry), knurled bezel (extrude of gearPoints(144)) turning with scroll; dial disc with CanvasTexture (1024², 512² lite) drawing the SVG dial paths via Path2D + Archivo numerals (font name from computed style, after document.fonts.ready); applied indices InstancedMesh; leaf hour/minute hands (extruded quadratic shapes, polished steel), orange seconds hand + counterweight, sweeping, time = Date.now()/1000 + offset recomputed each second from londonTime (self-corrects after hidden/DST); gear train `MOVEMENT` in gears.ts (centre, third, fourth, 15T escape wheel via exported drive()), angle = rotation + dir·360·t/period (AC9 by construction); escapement: pallet fork + balance wheel (torus + spokes + spiral hairspring), 3 Hz sin swing, pallet in phase (plausible, not coupled); plates/bridges in #383B3C, screws InstancedMesh; 6 jewels on the train arbors, #F15A24, roughness .15, no glow; rotor half-disc; crown + stem at 3 o'clock.
Materials/light: steel metalness 1 roughness .28 #9A9D9E; plates metalness .8 roughness .5; dial #08090A with #F0EEE7 print; PMREM RoomEnvironment ~.6, warm key light upper-left, faint rim; ACES, sRGB, alpha (CSS #111 shows), no shadows; < 60k tris, ~80 draw calls.
Timeline `stage.ts` (pure, smoothstep per 0.25 segment, reversible):
- 0 Clockwork: assembled, dial to camera.
- 0.25 Engineer: dial + hands lift toward camera, camera tilts ~25°, escapement framed.
- 0.5 Mechanism: train gears spread along mesh lines, staggered heights; gear bridge behind the playground panel.
- 0.75 Work: rotor swings 120° and lifts; 6 jewels rise; camera closer.
- 1 Contact: crown + stem pull out along +x; movement recedes; camera pans to crown.
Displayed p eases to scroll p (k .15/frame); `still` snaps to round(p·4)/4.
Loop: one rAF, paused when hidden or `.movement` off-screen; compileAsync before first frame; DPR 2 full / 1.5 lite; webglcontextlost → onFail; canvas aria-hidden, tabindex -1.

## 5. DOM layer (HomePage.tsx, server)
Skip link; header.bar (AO, Lite toggle, Archive, fixed crown CTA "Get in touch"); nav.bezel `<ol>` of 5 links (aria-label Sections); sr-only aria-live region; main > div.movement > div.stage (sticky, 100svh, margin-bottom -100svh: canvas host + MechanicalClock poster) + five sections (spacer + `.panel` with solid --deep .94 scrim, no backdrop-filter); footer. Desktop ≥1024: panel left (~36rem), watch right; smaller: watch upper stage, panels slide over. Section height max(content, ~110svh) → ~5.5 screens desktop.
HomeEffects (client): anchors via ResizeObserver; p = progressAt(scrollY, anchors) per rAF; writes data-progress, data-stage (0–4), --p on bezel (rotating marker = progress indicator); aria-current on bezel link; live region "Section 3 of 5: The mechanism" after 500 ms settle; focus scrolls natively → scene follows (AC40); runs initPlayground, initCopyEmail, tier check, scene load.
Jewels ↔ DOM: fixed array of 6 project ids; canvas click raycasts (pointerup, < 6 px movement) → scroll to that project's `<details>`, open, focus summary; two-way hover highlight; canvas pointer-events none except stage 3; touch-action pan-y.

## 6. Lenis
Fine pointer, no reduced motion, Lite off: `new Lenis({ autoRaf: true, anchors: true, lerp: .1 })`, syncTouch false. Drives real window scroll (scrollbar, keys, find, focus, restoration native). `data-lenis-prevent` on .pg__panel and overflow boxes. Lite → destroy. Verify hash updates; else native jump with scroll-margin-top.

## 7. Bezel, crown, intro, Lite
Bezel: `<nav><ol><a>` ×5; desktop fixed ring at right edge, 72° detents, rotating marker; < 768 bottom bar 5×44 px; native Tab/Enter, arrows keep scrolling.
Crown buttons: restyled .btn with knurled edge (repeating-linear-gradient), :active translateY(2px) + inset shadow, 80 ms; native a/button. Fixed crown CTA "Get in touch" → #contact always visible.
Intro: once per session (sessionStorage home-intro), only at scrollY 0, tier full/lite, no reduced motion; 1.8 s override of p from 1 → 0 (reassembles); skipped by wheel/key/pointerdown/scroll.
Lite: `<button aria-pressed>` "Lite view"/"3D view"; sessionStorage home-lite; disposes scene, destroys Lenis, data-tier="2d"; off reloads scene.

## 8. Tiers (tier.ts, pure)
pickTier({ webgl, reducedMotion, saveData, deviceMemory, cores, coarse, width, lite }): lite/no WebGL/saveData/memory ≤2/cores ≤2 → 2d; reduced motion → still; coarse or width < 768 → lite; else full. lite: DPR 1.5, 512² dial, no AA, fewer curve segments. still: render on stage change only, minute hands, no Lenis/loupe/intro.
nextTier(samples, tier): 2 s window, skip first 1 s; avg > 33 ms → step down (full → lite at DPR 1 → 2d via onFail); never back up.
2D tier: SVG clock in sticky stage, CSS gears, ClockHands, identical content; per-stage CSS cue (poster dims behind panels 1–4).
While 3D runs: hide SVG dial/gears/hand svgs/notes; readout + sr-only text stay (time text exists once in all tiers).

## 9. Loupe (full tier, fine pointer, no reduced motion)
DOM ring div.loupe (pointer-events none, transform-moved); real 2× magnification via second scissored render (160 px) with camera.setViewOffset (+~1 draw pass, desktop only, skipped outside stage). cursor:none only while html.loupe-on (after first good frame); removed on pointerleave, error, and over a/button/input/textarea/select/summary/label/contenteditable (native cursor shows, ring hides). Not in 2D tier, not over DOM text.

## 10. Playground overlay
Extract features/portfolio/Playground.tsx (robot prop); robot guard in playground.ts (no-op robot when no #robot-dock); extract initCopyEmail(); mounted in the Mechanism panel (DOM above canvas); .pg CSS copied and restyled (~250 lines). Archive pixel test guards regressions.

## 11. Reduced motion, no-JS
Reduced motion → `still` tier: no Lenis/intro/loupe/motion, minute hands, scene snaps to section pose, 0 infinite animations. No-JS: SSR content, SVG dial and gears static, hands/Lite/loupe hidden; sticky is CSS.

## 12. Testing
Unit: stage.test.ts (progressAt exact at anchors, clamped, monotonic; explode key poses; reversible; stageOf), tier.test.ts (pickTier matrix; nextTier step-down, hold, never up, warm-up), gears.test.ts extended to MOVEMENT + gearPoints.
e2e home.spec.ts: keep 16 (SVG checks with Lite forced via sessionStorage); 3D variant of "loops only in .stage"; five stages via anchors and reverse; keyboard path (focus visible, stage matches, End/Home); live region; back/forward restore within 50 px; crown press transform; loupe (shown over stage, hidden over links, absent on touch); jewel click opens matching details (test-only data-jewels coords); CLS < .05 on load and full wheel scroll; reduced motion (no html.lenis, 0 infinite, tier still/2d, stages correct); no-JS (no canvas, all content).
home-fallback.spec.ts (--disable-webgl --disable-3d-apis): data-tier 2d, live clock ±1 s, all content, no errors; loseContext → 2d, scrollY unchanged; Lite toggle; saveData via init script.
home-perf.spec.ts: chunk budget; CPU 4× throttle 6 s scroll: median < 33 ms or step-down to 2d within 4 s; no long task > 200 ms after load except step-down frame. Proves behaviour, not phone fps.
archive.spec.ts unchanged. Evidence spec: 5 stages × 3 widths + scroll video.

## 13. Steps (each: npm run check; (e2e) build + test:e2e)
- T1 install three, lenis, @types/three; extract dial.ts from MechanicalClock; export gearPoints, drive, MOVEMENT. (AC9)
- T2 stage.ts, tier.ts test-first. (AC28, 37, 38, 44)
- T3 HomePage restructure (sticky stage, sections/panels, bezel, live region, Lite, fixed crown CTA); HomeEffects progress/stage/aria-current/live/Lite (2D only); crown + bezel CSS. (AC1, 5, 12, 13, 19, 23, 32, 35, 41, 43)
- T4 Lenis gating, anchors, data-lenis-prevent. (AC30, 31, 42)
- T5 scene shell: idle import, renderer, tiers, DPR, compileAsync, pause, auto-quality, context loss → 2D, hide SVG layers; stage-0 parts (case, bezel, dial texture, indices, leaf hands on London time). (AC6–8, 11, 33, 36–38)
- T6 stage 1: dial lift, escapement + balance, intro; Engineer content. (AC10, 18, 28, 29)
- **GATE-3D**: owner signs off stages 0–1 at 360/768/1440 (live, reduced motion, 2D), 10 s scroll recording, throttled fps and budget numbers. Branch unmerged.
- T7 Playground extraction (robot off), guard, initCopyEmail, .pg CSS; Mechanism content; stage 2 gear spread. (AC2, 9, 16, 29)
- T8 Work list as `<details>` (drafts marked `// DRAFT: owner review`), 6 jewels, rotor, raycast ↔ DOM, hover. (AC14, 17, 29, 39)
- T9 Contact + stage 4 crown pull. (AC15, 28)
- T10 loupe. (AC34)
- T11 still-tier pass, contrast audit, focus over canvas, evidence spec, full verification, then PR (never push to main). (AC3, 4, 21–27, 40, 44)

## 14. Pushback / ambiguity
- AC36: CI can't prove phone fps (SwiftShader); CI proves throttled step-down behaviour; real number needs a manual check on a physical mid-range Android. Shader compile long tasks remain a risk.
- AC21 vs brief §2 ("reduced motion → 2D"): uses a `still` 3D tier (snaps per section) so each layer gets a static render; 2D only without WebGL. Pre-rendered images would be added scope.
- AC34: loupe magnifies the 3D only (not DOM text, not 2D tier).
- AC32: holds on desktop; mobile is longer where real content is longer (content scrolls, not pinned).
- AC13: met by not pinning DOM content.
- AC9: train ratio/direction exact and tested; balance swing plausible, not coupled.
- AC37 "off-screen": stage is sticky, off-screen only after footer; pause via IO on .movement + document.hidden.
- "Traditional numerals": default Arabic 12/03/06/09 + applied indices; Roman is a one-line change.
- Removed from brief's list: GSAP/ScrollTrigger, post-processing/bloom, glTF/textures, floating 3D labels.
- Small additions: data-tier/data-stage/data-progress, test-only data-jewels, dial.ts, chunk-budget test, MOVEMENT train.

## 15. Risks
Security: no inputs/network, self-hosted, two sessionStorage flags, raycasts map to a fixed id array; new deps locked. Perf: three chunk size (budget test), shader compile, loupe doubles draws, dial texture waits for fonts. A11y: live region debounced; Lenis vs focus scrolling to test in T4. CLS: sticky + svh; iOS address bar manual check. Regressions: playground/initCopyEmail extraction (pixel test + e2e); SVG e2e need Lite forced. Next 16: plain import() splits; `next build` exits 1 on the 16.4.3 advisory. Rollback: revert PR; runtime fallback is the full 2D page.

## 16. Traceability
1/28/29 §4–5, T3, T5–T9 · 2/3/4 §10, T7, T11 · 5/31 ids, §6, T3–T4 · 6/7/8/11 §4 hands, readout, clock suite · 9 MOVEMENT tests, T1, T7 · 10 §4 loop, intro, loops e2e · 12/13 §5, T3 · 14/17 §5 jewels, T8 · 15 T9 · 16 §10, T7 · 18 T6 · 19/32 §7, T3 · 21 §11, T11 · 22 unchanged · 23 scrims, focus, T3, T11 · 24/43 metadata, SSR · 25 sticky+svh, CLS e2e · 26 §11 · 27 evidence, T11 · 30 §6 · 33 §4 materials · 34 §9, T10 · 35 §7, T3 · 36/37 §3, §8, perf spec + manual · 38 §8, fallback spec · 39/40 §5 · 41 §7 · 42 §5–6 · 44 §12 · 20 removed.

## 17. Open questions (defaults)
1 Jewels: AYUSH.OS, The Chair, Alls Legal, Broadway, TIMEPieces, KeplerCloud. 2 Numerals Arabic (default) or Roman. 3 Reduced motion: `still` 3D (default) or SVG 2D. 4 GSAP not added (default). 5 Mobile longer than 6 screens OK (default yes).

## 18. Owner approval (2026-12-01)
Approved with these changes to the plan's defaults (see plan-check-v2.md):
- **GSAP added for DOM choreography** (trade-off A, option 2): `gsap` + ScrollTrigger drive text/mask reveals, SVG line draws, counters and horizontal moments in the DOM layer; the canvas stays sticky (no DOM pinning). Lenis runs from `gsap.ticker` (no `autoRaf`) and calls `ScrollTrigger.update` on scroll. All of it is off under reduced motion and Lite.
- **Fixed chrome layer set added** (trade-off B): fixed dot/measurement grid, giant live London time numerals in the corners, a vertical label, a scroll-driven ticker band (moves with scroll, never loops on its own: AC10). DOM/SVG only, works in every tier including 2D; contrast-checked (AC23).
- **Numerals: Roman hours + Arabic minute track** (trade-off F).
- Everything else as plan defaults: loupe on 3D only, reduced motion = `still` 3D, longer mobile page allowed, visible Lite toggle, page transitions later, GATE-3D after stages 0–1.
Step changes: T1 also installs `gsap`; new T3b (chrome layers + GSAP choreography for the hero and Engineer) before T5; the 3D budget test excludes the GSAP chunk (GSAP is DOM-only, lazy-loaded with Lenis).
