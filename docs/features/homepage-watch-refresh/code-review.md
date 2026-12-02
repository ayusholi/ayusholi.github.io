# Code review: homepage watch refresh (code-reviewer, round 1)

Checks: `tsc` exit 0; `eslint` (home + e2e) exit 0; `vitest src/features/home` 71 passed, 3 failed (quotes.test.ts vs the owner's list). Browser checks against the 14:03 `out/` build; scripts in `scratchpad/review/`.

## BLOCKER
- **B1 `quotes.test.ts` red against the owner's 90-entry list** (count 100, ≤15 words, one sentence). Owner decides the rule; independently, the "N days → N distinct" test should use `QUOTES.length`, not 100.

## MAJOR
- **M1 Magnifier clone hijacks jewel → project.** `loupe.ts` clone keeps `.work__item[data-jewel]`/`[data-loupe]`, lives in `.loupe` (before `<main>`), and is never removed on toggle-off. `HomeEffects` `workItem()` uses an unscoped `querySelector`, so after one magnifier use, jewel hover/click target the inert clone (confirmed: `realOpen:false, cloneOpen:true`). Fix: scope `workItem` to `#projects`; empty the view on toggle-off; strip hooks from the clone. Add an e2e.

## MINOR
- **m1 LCD readout box paints over the hands** (DOM order, opaque background) for roughly minutes 20–40 / hours 4:30–7:30; confirmed at 06:30 in 2D. Fix: hands above the readout in 2D; no box background over the 3D canvas (the texture draws the window).
- **m2 `layoutQuote` can overflow** at the 40 floor or with a long word; the attribution `fit()` floor is 8 px. Fix: `fillText(..., maxWidth)`, higher attribution floor; add the planned long-word test.
- **m3 Art painted after `dispose()`** (idle callback checks only `failed`) leaks 2048²/1024² textures if Lite view is clicked within ~1.5 s. Fix: a `disposed` flag.
- **m4 Tests that don't prove their titles:** wheel jitter test (QA: passes with `data-lenis-prevent` re-injected); panel handover only checks `scrollY` grew; overlay stacking assertion is skipped when no overlap; no-WebGL quote `not.toBeEmpty()` always true (fallback is server-rendered); planned no-WebGL coverage extensions missing; "whatever the device's zone" never changes the zone.

## NIT
- Duplicate `@keyframes pop`/`shake` in home.css (copied with the robot block).
- Halo draws every frame at opacity 0: set `halo.visible = k > 0.001`.
- Magnifier media query checked once only.
- Global `keydown`/`scroll` listeners in loupe.ts never removed (acceptable: starts once per full page load).
- `HomeEffects` overwrites React text nodes with `textContent` (fine while HomePage is a server component).

## Checked and fine
Dispose covers new materials/textures; no `innerHTML`; clone inert/aria-hidden; Lenis nested-scroll behaviour; `scroll-behavior` change acceptable (fine-pointer anchor jumps instant before Lenis/Lite); no leftover intro/3D loupe/`cursor:none`/`ENGRAVING`; `quoteFor` correct across BST/GMT midnight, invalid date, empty list; HUD and module clearance tests pass.

VERDICT: CHANGES REQUIRED (B1, M1).
