# Hero gate (plan S0–S5), 2026-12-01

Branch `feat/mechanical-homepage`, uncommitted. Screenshots in this folder: `live-*`, `reduce-*` (reduced motion), `nojs-*` at 1440×900, 768×1024, 360×740, captured from the static export with the device time zone set to Asia/Kathmandu.

## Done
- S0 baseline: 3 unit tests in `src/features/llm` and the e2e `#pad-name "About"` check already failed on untouched code; `next build` exits 1 after exporting because Next 16.4.3 flags a security advisory (export still written unless type-check fails).
- S1 `/archive/` = old homepage (git mv), with title "Ayush Oli: Portfolio archive", canonical `/archive/`, `noindex, follow`, footer link "Current site →". Pixel check of `<main>` against the pre-redesign `/` passes (`e2e/archive.spec.ts`). Old-homepage e2e repointed to `/archive/`.
- S2 `london-time.ts`, `gears.ts` with 16 unit tests (GMT/BST, both DST edges, device TZ independence, gear direction/ratio/mesh phase/no collision).
- S3–S4 `MechanicalClock` (server SVG), `ClockHands` (client, no re-renders), `(home)` root layout + `home.css`, hero, nav, empty section shells.
- S5 `e2e/home.spec.ts` (16 checks): live London time ±1 s, BST/GMT via fake clock, resync after sleep, gear ratios/directions, only the clock loops, reduced motion, no-JS, section order, metadata, first screen at 3 sizes, no overflow on `/` and `/archive/`, CLS < 0.05. All pass.

## Owner decision needed
Approve the hero composition before Engineer, Mechanism, Selected Work and Next Movement are built (S6–S11).
