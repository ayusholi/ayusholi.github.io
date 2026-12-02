# Test report: homepage watch refresh (qa-tester, round 1)

**Summary:** 37 PASS, 2 FAIL, 2 UNVERIFIED of 41 ACs. The implementation as built passes. The two FAILs (AC28, AC32) are caused by `src/features/home/quotes.ts` being rewritten at 14:30:39 (after the build/test runs) to a 90-entry list with multi-sentence lines over 15 words. Scratch scripts and screenshots: `/tmp/claude-1000/-home-honeybadger-Documents-portfolio-ayush-portfolio/14e3b7da-49e9-4c83-881b-f38b3a783a68/scratchpad/` (`t1.mjs`…`t17.mjs`, `shots/*.png`).

## Static checks and suites (100-quote version, `out/` built 14:03)
| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npx eslint .` | exit 0 |
| `npx vitest run` | 273 passed, 3 failed (known `src/features/llm` baseline); quotes, engrave, dial, gears tests all pass |
| `npx playwright test` (full) | 90 passed, 1 failed (known `e2e/site.spec.ts:12`, archive `#pad-name` "Crafts" vs "About") |
| After the quotes rewrite | vitest: 6 failed (3 llm + 3 `quotes.test.ts`). Playwright "film line": 2 failed (build stale vs new list) |

## AC table
| AC | Status | Evidence |
|---|---|---|
| 1 | PASS | MutationObserver on `.stage[data-shown]`, fresh context `/?tier=full`: only `"0.000"` recorded |
| 2 | PASS | nav → `.clock[data-live]` 202–287 ms over 6 loads; no `--:--:--` |
| 3 | PASS | fresh vs repeat identical; no `home-intro` key |
| 4 | PASS | stages 0..5 reached, 1440 and 375 |
| 5 | PASS | readout 12 px at 375 (inside `.clock`), 21.5 px at 1440 |
| 6 | PASS | modules clearance vitest; chip, sensor, traces visible in 3D; circuit in 2D |
| 7 | PASS | `clock.install` 5 dates (BST, GMT, Nepal device): readout minute = minute-hand angle |
| 8 | PASS | hex audit: only palette, neutral steels, pre-existing light/jewel tints |
| 9 | PASS | orange segmented energy core in 3D and 2D |
| 10 | PASS | glow confined to the cell; none elsewhere |
| 11 | PASS | dim at stage 3, full at 4, gone at 5; scroll-driven, not looping |
| 12 | PASS | `.rd__card` opaque; worst-case contrast 5.56:1 / 16.4:1 |
| 13 | PASS | loupe 84×84 |
| 14 | PASS | no loupe on the watch, magnifier on or off |
| 15 | PASS | cursor `auto` everywhere, including with the lens active |
| 16 | PASS | one `[data-loupe]` in `#projects`, one `.loupe` |
| 17 | PASS | focus ring 2px orange; Enter toggles; Esc closes; name "Magnifier" |
| 18 | PASS (note) | hidden <1024 px, touch, reduced motion; clicks pass through. AC text "never obscures links" superseded by the owner decision (may show over links) |
| 19 | PASS | as AC15 |
| 20 | PASS | `#robot` present, named "Say hello to the robot" |
| 21 | PASS | same state sequence on `/` and `/archive/` |
| 22 | PASS | archive snapshot passes; robot works on `/archive/` |
| 23 | PASS | reduced motion: 0 animations, robot still usable |
| 24 | UNVERIFIED (partial) | 0 backward frames in every headless wheel run; trackpad inertia/touch fling not testable headless (see note on test sensitivity) |
| 25 | PASS | panel scrolls 0→8 px then the page takes over; reverses cleanly |
| 26 | PASS | 0 backward frames on `/` (robot) and `/archive/` |
| 27 | PASS | caseback DOM and engraving match; old text gone |
| 28 | FAIL (current tree) | tested version: 100, unique, ≤15 words. Current: 90 entries, lines of 16–19 words, multi-sentence |
| 29 | PASS (mechanism) | London-day, BST/GMT, midnight tests pass |
| 30 | PASS | 3 longest quotes (of the tested list) fit in 4 renderings |
| 31 | PASS | DOM figure, no-WebGL and no-JS fallback |
| 32 | FAIL | misquotes in both versions; owner approval pending |
| 33 | PASS | ticker below the watch at scrollY 0; watch in front of the band when crossing |
| 34 | PASS | min gap bezel↔watch 39 px (1024/1280) |
| 35 | PASS | 7 viewports clean (125% zoom emulated by DPR) |
| 36 | PASS (note) | both tiers; see MINOR 2 |
| 37 | PASS | 62 tab stops, all named with visible focus |
| 38 | PASS | reduced motion in 3 tiers |
| 39 | PASS | `--disable-webgl`: every ask has a 2D equivalent; 0 console errors |
| 40 | PASS at run time | 90/91 e2e (1 pre-existing); regressed only by the quotes rewrite |
| 41 | UNVERIFIED | software WebGL can't measure real frame rate; bundle budget test passes |

## Findings
**BLOCKER 1. `quotes.ts` changed mid-test** (90 entries, 19-word line). vitest `quotes.test.ts` 3 failures; e2e "film line" fails until rebuilt.

**MAJOR 2. Misquotes (AC32).** Current list: "I will be back." (film: "I'll be back.", high confidence). Tested list: "We're gonna need a bigger boat." (film: "You're gonna…", high); "I'm going to make him an offer…" (film: "I'm gonna…", medium-high). Current list also: "I am your father." drops "No,"; Batman Begins "It's not who you are underneath, but…" is a blend; "Why do we fall? So we can…" paraphrased ("Why do we fall, sir? So that we can…"); "You have to decide what kind of king…" (The Lion King 2019) unplaced; "Do not go gentle…" (Interstellar) and "I am the master of my fate…" (Invictus) are poems spoken in the films. Tone: "I'm gonna get medieval on your ass." (profanity), "I drink your milkshake!", "napalm", "quit you".

**MINOR**
1. 3D dial: the LCD window is an empty black rectangle once the DOM readout fades out (stage ≥1).
2. 2D tier: ticker text shows through the 45%-opacity watch while scrolling (z-order is correct).
3. 3D caseback attribution shrinks to ~6–9 px for long film titles (DOM figure carries a full-size one).
4. 2D battery reads as a dark square (glow clipped at the canvas edge).
5. Magnifier clone duplicates `[data-loupe]` in the DOM (inert, aria-hidden; affects unscoped locators only).
6. Console warnings: `KHR_parallel_shader_compile` (software WebGL); `/archive/` 3 "font preloaded but not used".
7. Headless wheel test could not discriminate fixed vs broken (0 backward frames even with `data-lenis-prevent` re-injected), unlike the coordinator's earlier run which reproduced 803→614 on the pre-fix build.

## Unverified
Trackpad inertia / touch fling; AC41 real-hardware perf; real browser zoom; lite-tier overlay screenshots at phone width; owner quote sign-off.

## Pre-existing failures
- vitest `src/features/llm/llm-engine.test.ts` ×2, `llm-scenarios.test.ts` ×1.
- `e2e/site.spec.ts:12`: `HEAD` already has `{ id: "about", label: "Crafts" }` in PortfolioPage and `toHaveText("About")` in the spec — mismatch is in HEAD itself, not this change set.

VERDICT: CHANGES REQUIRED (quotes list).
