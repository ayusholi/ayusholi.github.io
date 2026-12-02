# Code review: homepage watch refresh (code-reviewer, round 2)

All round-1 BLOCKER, MAJOR and MINOR code findings are fixed; none of the fixes broke anything else. Two new MINOR issues and some NITs; none blocks merge.

Checks: `vitest src/features/home` 75/75; `tsc --noEmit` exit 0; eslint on home + e2e clean; Playwright not re-run (coordinator: 91/92, pre-existing `e2e/site.spec.ts:12`). Readout measured once against `out/` in the 2D tier at 375/390/768/1440 (`scratchpad/lamp.mjs`).

## Round-1 status
| R1 | Status | Evidence |
|---|---|---|
| B1 quotes test | Fixed | `QUOTES.length` for unique and N-days checks; ≤20 words / ≤120 chars; `engrave.test.ts` checks all 90 fit in 5 lines at size ≥40. 90 vs AC28's 100 is the owner's call. |
| M1 magnifier clone hijacks jewels | Fixed | `loupe.ts:24` strips ids + all `data-*`; `loupe.ts:47` empties view on off; `HomeEffects.tsx:154` scoped to `#projects`. New e2e `home.spec.ts:473`. |
| m1 readout box over hands | Fixed | hands/cap `z-index:1` (`home.css:381`); DOM box transparent in 3D tiers (`:382`); 3D texture draws window with pixel grid (`parts.ts:101-104`). See new m1. |
| m2 caseback overflow | Fixed | `fillText(..., maxWidth)` (`engrave.ts:10-14`); quote 600, attribution 560 with 22 px floor; long-word test added. |
| m3 art after dispose | Fixed | `disposed` flag (`movement.ts:39,235,242`). |
| m4 weak tests | Partly open | see below |
| NIT duplicate keyframes | Fixed | `home.css:521-522` |
| NIT halo at opacity 0 | Fixed | `parts.ts:294` |
| NIT media query once / global listeners / textContent | Open (fine) | `loupe.ts:11,51,56`; `HomeEffects.tsx:103-104` |
| PR: 2D battery square | Fixed | `drawBattery` fills a disc |
| PR: ticker through faded 2D watch | Fixed | opaque `::before` disc at 6% inset (`home.css:182`); `.clock` paints above it |

m4 breakdown:
- Open: wheel-jitter test (`home.spec.ts:341`) still not shown to fail with `data-lenis-prevent` re-added.
- Open: panel handover test (`:362`) only checks `scrollY` grew >600, not that panel `scrollTop` rose first.
- Partly fixed: overlay test asserts overlap (`:432`), but stacking check still inside `if (order.iTicker >= 0)`. Fix: `expect(order.iTicker).toBeGreaterThanOrEqual(0)`.
- Fixed: no-WebGL quote equals `quoteFor(new Date())` (`home-nowebgl.spec.ts:29`).
- Partly fixed: no-WebGL covers readout format, `.dial__window`, `.clock__circuit`, `#robot` with `toHaveCount(1)` only; magnifier toggle at 1440 missing.
- Fixed: clock tests run with `timezoneId: "Asia/Kathmandu"`.

## BLOCKER
None.

## MAJOR
None.

## MINOR
- **m1 (new): at 375 px the readout spills out of the 3D LCD window and over its orange square.** `home.css:370-382`, `parts.ts:104`. Readout at its 12 px floor spans units 289–711 vs window 300–700; in 3D tiers the DOM box is transparent so text runs past the drawn window and over the orange square (390 px: ~1 px margin). Also the texture square is always orange while the DOM zone lamp is steel in GMT, so in winter two lamps disagree. Fix: remove the orange square from `dialTexture`; make the readout fit small sizes (e.g. container query reducing letter-spacing/gap, or hide BST/GMT text).
- **m2 (new, pre-existing in design): "Lite view" clicked while 3D is still loading leaves the 3D scene running.** `HomeEffects.tsx:172-212`. `toTwoD()` disposes a still-null `scene`; the pending mount later resolves, sets `data-tier="full"` and renders while the button says "3D view". Fix: generation counter / pending promise; dispose stale mounts and skip their `onReady`.

## NIT
- Clone loses the ◆ marker (`home.css:711` keys on `data-jewel`); stripping only `id` and `data-loupe` would now suffice, or move the marker to a class.
- `home.spec.ts:485` uses `pts[i]!` without `expect(i).toBeGreaterThanOrEqual(0)`.
- Plan T7 `TZ=Asia/Kathmandu` test for `quoteFor` missing (coverage only).
- The clone includes the pressed "Magnifier" button. Harmless.

## Owner decisions (content, not code)
90 entries vs AC28's 100; mild swearing not caught by the denylist (`quotes.ts:103` "ass", `:71` "damn", `:72` "hell"); doubtful lines "I will be back." (`:79`), Lion King 2019 (`:39`), Batman Begins (`:11`); owner sign-off.

## Checked and fine
Loupe clone inert/aria-hidden/pointer-events none, re-cloned on toggle/enter, Esc and toggle empty it; quote writes use `textContent`, server-rendered fallback, `quoteFor` edge cases and London-midnight tests; all 90 quotes fit; 3D dispose frees halo, battery map/emissive and new materials; 2D disc correct and doesn't cover `.stage__alt`; tracked diff unchanged, no secrets/storage/network/new deps.

VERDICT: APPROVE. m1 worth doing before ship; m2 and open m4 gaps can be follow-ups. Quote list needs owner sign-off.

Not checked: Playwright re-run; 3D `lite` tier in a browser (m1 from DOM measurement + texture coordinates).
