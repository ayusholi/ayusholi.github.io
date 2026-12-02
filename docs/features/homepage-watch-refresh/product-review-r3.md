# Product review: homepage watch refresh (product-lead, REVIEW, final scoped round)

Basis: quotes.ts, quotes.test.ts, amended brief (AC28/AC32), test-report-r2.md, own r2 review. Nothing run; wording from recall.

## B1 and B2
| Blocker | Status | Evidence |
|---|---|---|
| B1 quote list | Resolved | all six r2 must-fix items handled |
| B2 brief/tests match owner decisions | Resolved in text | AC28 = 85 entries, ≤20 words, ≤120 chars; AC32 records decisions; test matches; 85 counted |

r2 items: "I'll be back." (L76); Two Towers "Mr. Frodo," (L15); Fellowship "Frodo," (L95); Houston popular wording kept (owner, AC32); Lion King 2019 gone; "medieval on your ass" gone. Napalm, milkshake, quit-you gone. `\bass\b` safe for "pass".

## Still open (not owner-decided)
No blockers or majors.
MINOR
- Unchanged judgement calls (poems, "Greed… is good", "make my day", "watch the world burn", "I am inevitable", "You is kind…", weak-out-of-context lines) read as accepted; not re-raised.
- QA layout pass ran on the 90-entry list; the two Frodo lines grew to ~13/10 words, well under the 19-word max. Low risk.
- Rotation cycle changed 90 → 85; harmless pre-ship.
- Ask the owner for a one-line confirmation that the 85-entry list is final (AC32).

## Manual checks before ship
1. Re-run vitest/tsc/e2e/build on the 85-entry list. 2. Owner confirms list final. 3. Trackpad + phone pass through section 03 on `/` and `/archive/` (AC24). 4. Real laptop frame rate, 125% zoom (AC41). 5. Caseback longest quote + cite in 3D, 2D, 375; 22 px cite squeeze legibility. 6. 2D/Lite stages 1-3 desktop + 375. 7. 3D dial 02-05 LCD grid/lamp. 8. Magnifier with jewel, project link, Esc.

VERDICT: APPROVE (conditions: re-run, owner list confirmation, manual checks).
