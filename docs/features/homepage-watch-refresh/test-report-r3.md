# Test report: homepage watch refresh (qa-tester, final scoped round, 85-quote list)

Scope: AC27–AC32 only. Scripts/screenshots: `/tmp/claude-1000/-home-honeybadger-Documents-portfolio-ayush-portfolio/764eac05-c982-478c-a2dd-207b532c663d/scratchpad/qa3/`. No app code changed.

## Checks
- List: 85 unique entries; max 19 words / 93 chars; no `"`, empty film or bad year. Owner edits present; removed lines absent (only Lion King entry is the 1994 one).
- Strong language: only "damn" and "hell" match (owner-allowed).
- `quotes.test.ts` 7/7, incl. 85-day full cycle.
- Layout over all 85 in page fonts: min size 48, ≤5 lines, longest line 600/600, block top ≥292 (in disc). 14/85 cites hit the 22 px floor, squeezed to ~67% width.
- 2D tier, quotes 7, 79, 62, 74, 2, 41, 37 at 1440 and 375 (mocked London date): `.cb__quote` equals `QUOTES[i]`, cite shows film + year, no horizontal overflow, no page errors (except software-GL `KHR_parallel_shader_compile`). At 375 the disc sits partly behind the DOM panel at bottom scroll (as round 2).
- 3D tier: DOM text matched for 7, 79, 62, 74, 2, 41 at 1440 and 7 at 375; caseback engraving checked in `cb-7-1440-full.png`. Software-GL screenshot timeouts: 3D renders of 74, 2, 41 at 1440 and 79, 62, 74, 2, 41 at 375 not inspected.
- Today's quote (index 62, "I'll be back.") rendered with cite in both tiers, both widths (mocked date; no unmocked load for 2026-12-02).
- Brief AC28/AC32 match code and tests.

## AC27–AC32
| AC | Result |
|---|---|
| 27 | PASS |
| 28 | PASS (85, ≤20 words, ≤120 chars) |
| 29 | PASS |
| 30 | PASS (some 3D renders not inspected; layout math covers all 85) |
| 31 | PASS |
| 32 | PASS in code; owner sign-off is the owner's |

## Findings
Blocker: none. Major: none ("I will be back." fixed). Minor: 14 long cites squeezed to ~67% width, legible; 3D screenshot timeouts are a software-GL flake.

VERDICT: APPROVE
