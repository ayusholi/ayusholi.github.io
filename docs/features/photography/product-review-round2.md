# Product review, round 2

## Resolved
- **M1 (photos small):** PASS. The strip now slides and the frames are much larger.
- **M2 (roll index):** PASS. All 10 rolls fit in two columns.
- **M3 ("AO 400" film stock):** PASS. Removed.
- **M3 (`--signal` misuse):** PASS.
- **Camera and hero:** PASS.
- **README:** PASS.

## Unverified by the product lead
B1, B2 and B3 were not verified from screenshots. B1 (touch swipe) and B3 (no sideways overflow) are covered by passing e2e tests: `on a phone: a real touch swipe…` and `on desktop the page never scrolls sideways`. B2 (first-photo speed) is re-measured by QA in round 2.

## Small defects
1. In the hero index, the viewfinder lines and AF squares show through the text. They are fixed decoration drawn above the page.
2. Frame 1 of April is very dark, next to a tilted bright neighbour (the frame order is the owner's call).
3. The DX glyph is `aria-hidden` decoration.

## Owner decisions
1. The roll titles and grouping.
2. Approval of all 63 alt texts.
3. The meta description mentions London.
4. D4: there is no visible control to skip the intro.
5. The frame order within rolls.

VERDICT: CHANGES REQUIRED (evidence only). Design and scope are resolved.
