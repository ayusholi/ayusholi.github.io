# Product review: homepage watch refresh (product-lead, REVIEW, round 2)

Basis: code and copy read (quotes.ts, engrave.ts, loupe.ts, scene/parts.ts, home.css), brief and round-1 files. Nothing run on screen: visual fixes are "fixed in code, unverified on screen". Quote accuracy from recall, not transcripts.

## The owner's asks
| Ask | Status | Note |
|---|---|---|
| Remove the intro | Delivered | unchanged |
| More digital / advanced watch | Delivered in code, eye check | LCD window has dim pixel grid + orange lamp (parts.ts L100-104) |
| Glowing sci-fi battery | Delivered in code, eye check | 2D battery is a disc; 3D glow still subtle (m4) |
| Cursor too big / no magnifier on watch | Delivered | unchanged |
| Magnifier reused | Delivered | clone strips id + data-*, inert, pointer-events none |
| Robot back | Delivered | unchanged |
| Scroll jitter | Delivered, not proven | trackpad/phone pass needed |
| Caseback quotes | Not ready | content errors, owner sign-off |
| Overlay bug | Delivered in code, eye check | opaque disc under faded 2D watch (home.css L182) |

## AC status changes vs round 1
| AC | Was | Now | Reason |
|---|---|---|---|
| AC28 | FAIL | PASS by owner override once brief + tests updated | brief still says exactly 100, ≤15 words |
| AC30 | UNVERIFIED | UNVERIFIED | longest lines/cite need screenshots in 3D, 2D, 375 px |
| AC32 | FAIL | FAIL | misquotes, profanity, no sign-off |
| AC36 | FAIL | UNVERIFIED | needs 2D/Lite screenshot stages 1-3 |
| AC40 | FAIL | UNVERIFIED | tests/e2e/build refreshed for the list |
| AC24/26 | UNVERIFIED | UNVERIFIED | manual |
| AC9, AC10 | PASS | PASS, re-verify | battery art changed |

## Quote audit (90 entries)
No duplicates; years plausible; longest 19 words. Batman Begins "It's not who you are underneath…" is Rachel's line: accepted.

Must fix, wrong words:
1. "I will be back." → "I'll be back." (certain)
2. "There is some good in this world, and it's worth fighting for." → "There's some good in this world, Mr. Frodo, and it's worth fighting for." (high)
3. "It's a dangerous business, going out your door." → "It's a dangerous business, Frodo, going out your door." (high)
4. "Houston, we have a problem." film says "Houston, we've had a problem." (medium; popular form defensible) — owner's call.

Must fix, placement/rules:
5. "You have to decide what kind of king you are going to be." (The Lion King, 2019) — cannot place; remove or verify.
6. "I'm gonna get medieval on your ass." — profanity; remove.

Judgement calls: poems (Interstellar/Dylan Thomas, Invictus/Henley) lean replace; tone — "quit you", "milkshake", "napalm" recommend swapping; "make my day", "watch the world burn", "I am inevitable", "Greed… is good", "You is kind…" owner's taste. Truncations (Shawshank "Hope…", Wrath of Khan, Pursuit of Happyness) fine. Weak out of context: "You must do what you feel is right, of course.", "The stuff that dreams are made of."

## Findings
BLOCKER
- B1 quote list not signed off (items 1-6).
- B2 brief and tests must match the owner's decision.

MAJOR: none (round-1 M1, M2 fixed in code).

MINOR
- m1 long caseback cite condensed hard at 22 px floor; check legibility in section 06.
- m3 bezel over zoomed movement at 05 (lean leave); m4 subtle 3D glow (owner's eye); m5 header chips overlap (pre-existing, log); m6/m7 leave.
- New, low: clone drops data-* so CSS keyed on them won't apply in the lens.
- New, low: 2D disc stays when `.clock` hidden at stages 4-5; page-coloured, confirm no seam.

## Manual checks before ship
1. Owner signs off the list. 2. Trackpad + phone pass through section 03 on `/` and `/archive/`. 3. Real laptop frame rate, 125% zoom. 4. 2D/Lite screenshots stages 1-3 desktop + 375 (no show-through, disc edge, battery glow). 5. 3D dial 02-05 LCD grid/lamp reads as a screen. 6. Caseback longest quote + cite in 3D, 2D, 375. 7. Magnifier: jewel + project link with lens on, Esc. 8. Tests/e2e/build pass on the new list.

VERDICT: CHANGES REQUIRED (B1, B2).
