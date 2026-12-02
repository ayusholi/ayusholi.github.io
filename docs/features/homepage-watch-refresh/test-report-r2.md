# Test report: homepage watch refresh (qa-tester, round 2)

**Summary:** All six round-1 fixes verified. 36/41 PASS, 3 UNVERIFIED (AC24, AC32, AC41). AC28/AC30 PASS against the relaxed list rule (90 entries at the time). No blockers. One MAJOR: "I will be back." misquote (since fixed by the owner's round-2 decisions, see coordinator note). Scratch scripts and screenshots: `/tmp/claude-1000/-home-honeybadger-Documents-portfolio-ayush-portfolio/764eac05-c982-478c-a2dd-207b532c663d/scratchpad/qa2/`.

## Static checks and suites
| Check | Result |
|---|---|
| tsc | exit 0 |
| eslint | exit 0 |
| vitest | 274 pass, 3 fail (known `src/features/llm` baseline) |
| playwright (full, `qa2/pw2.log`) | 91 pass, 1 fail (known `e2e/site.spec.ts:12`). A first run had 25 `ERR_CONNECTION_REFUSED` from the preview server dying; re-run after restart. |

## Fix verification
| # | Fix | Result | Evidence |
|---|---|---|---|
| 1 | Quote list + relaxed test | PASS | 90 unique, max 19 words / 93 chars; layout pass over all quotes in page fonts: min size 48 px, ≤5 lines, ≤600 units; no overflow at 375. `cb-43-1440-full.png`, `cb-43-375-full.png`, `cb-43-1440-2d.png`, `cb-38-1440-2d.png`, `cb-16-375-2d.png` |
| 1b | "No, I am your father." / "Why do we fall, sir?…" | PASS | verbatim |
| 2 | Magnifier clone | PASS | 0 data-*/ids in clone, 1 `[data-loupe]`, real jewel opens with lens on, off empties `.loupe`, 0 console errors (`lp.mjs`) |
| 3 | 3D LCD window | PASS (note) | grid + lamp at sections 02–05; subtle (`lcd-crop.png`) |
| 4 | 2D opaque disc | PASS | ticker no longer reads through (`tk2-1440-0.4.png`); hero not covered |
| 5 | 2D battery disc | PASS | `bat-1440.png` |
| 6a | fillText maxWidth, 22 px cite floor | PASS | |
| 6b | `disposed` flag | PASS | Lite view at 0/200/800 ms: tier 2d, 0 canvases, 0 errors |
| 6c/6d | halo.visible, keyframes | PASS | |

## AC table
1–23 PASS (e2e + round-1 measurements; AC16 now exactly one `[data-loupe]`). 24 UNVERIFIED (trackpad/touch). 25–27 PASS. 28 PASS vs relaxed rule (brief text stale). 29–31 PASS. 32 UNVERIFIED (owner). 33–40 PASS (AC36 now PASS in both tiers). 41 UNVERIFIED (real frame rate).

## Findings
BLOCKER: none.
MAJOR 1: "I will be back." misquote (film: "I'll be back."). Lower-confidence owner checks: Two Towers missing "Mr. Frodo,"; Fellowship missing "Frodo,"; Pursuit of Happyness cut ("Not even me."); Lion King 2019 line unplaced; poems in Interstellar/Invictus; tone ("on your ass" not caught by filter, milkshake, napalm, quit you). Round-1 correction: Batman Begins line is verbatim (Rachel).
MINOR: m1 long cites squeezed to ~67% width at 22 px (15 of 90 quotes), legible; m2 LCD subtle; m3 AC28 text stale; m4 `KHR_parallel_shader_compile` warning (software GL); m5 3D screenshots flaky under software GL.

## Unverified
AC24 real trackpad/touch; AC41 real frame rate; AC32 owner sign-off; 3D renderings of quotes 38 and 16; real browser zoom.

## Pre-existing failures
vitest `src/features/llm` ×3; `e2e/site.spec.ts:12` (HEAD mismatch "Crafts" vs "About").

VERDICT: APPROVE.

---
Coordinator note (after this report): owner decisions applied to `quotes.ts` (now 85): "I'll be back."; "There's some good in this world, Mr. Frodo, …"; "It's a dangerous business, Frodo, …"; removed Lion King 2019, Pulp Fiction, napalm, milkshake, quit you; kept "Houston, we have a problem.", "damn", "hell". `quotes.test.ts` filter now catches "ass". Brief AC28/AC32 amended.
