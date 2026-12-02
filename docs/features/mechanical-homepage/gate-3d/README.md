# GATE-3D (plan-v2 T1–T6), 2026-12-01

Branch `feat/mechanical-homepage`, uncommitted. Built from the static export.

## Evidence in this folder
- `live-{1440,768}-{0..4}.png`: full 3D tier (`?tier=full`), all five stages. `live-360-*`: lite tier.
- `reduce-{1440,360}-*`: reduced motion, `still` 3D tier (a static render per stage).
- `nowebgl-{1440,360}-*`: WebGL disabled, the 2D tier.
- `scroll-1440-full.webm`: a scroll through the page in the full tier.
- Headless Chromium renders WebGL in software (SwiftShader), so the frame numbers below are a lower bound, not a phone measurement.

## Measured
- 3D chunk: 1 chunk, 143.4 KB gzip (budget 250). Not referenced by `/`'s HTML; loaded after first paint.
- 4× CPU throttle, 390×844 touch, software WebGL, 6 s scroll: auto tier (lite) median 16.7 ms, p90 33.3 ms; forced full median 33.3 ms, p90 50.1 ms. The long-task observer reported none (unsupported or none occurred; unverified).
- Without `?tier`, an unthrottled 1440 headless run stepped full → lite → 2d within a few seconds under software WebGL: the auto-quality fallback works.

## Tests
- Unit: 238 pass; 3 pre-existing failures in `src/features/llm` (unrelated, failing before this work).
- e2e: 54 pass; 1 pre-existing failure (`site.spec` expects archive menu label "About", page says "Crafts").
- New homepage e2e cover: London time ±1 s with device in Kathmandu, BST/GMT, resync after sleep, gear ratios, only-the-clock-loops (2D), reduced motion (still tier, no Lenis, no loops), no-JS (no canvas, content present), section order and anchors (old `/#…` links), keyboard path through the bezel plus End/Home, live region, crown press, Lite toggle on/off and remembered, WebGL context loss → 2D at the same scroll position, no WebGL → 2D, save-data → 2D, 3D chunk budget, first screen at 360/768/1440, CLS < 0.05, archive pixel match.

## Notes for the owner
- Built: T1 (dial.ts, MOVEMENT train), T2 (stage.ts, tier.ts), T3/T3b (sticky stage, panels, bezel nav, Lite, crown buttons, chrome layers, GSAP choreography), T4 (Lenis, scroll keys cancel smooth jumps), T5 (3D scene, tiers, auto-quality, context loss), T6 (dial-lift + escapement stage, Engineer content, once-per-session intro).
- Stages 2–4 already animate in 3D (gear spread, rotor + jewels, crown pull) but their sections only have headings: content is T7–T9, after this gate.
- `?tier=full|lite|still|2d` pins a tier for review and tests.
- Playwright: software-WebGL flags are set only in the homepage specs; set globally they broke the AYUSH.OS world and How Things Work timing tests.

## Owner decision needed
Sign off stages 0–1 (look, motion, layering, cursor/nav/buttons so far) before T7–T11.
