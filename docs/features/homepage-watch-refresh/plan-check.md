# Plan check: homepage watch refresh (product-lead)

**Verdict: aligned with trade-offs.** Every must-have and nearly every AC maps to a task; nothing is dropped outright. Items 1–5 change or weaken what the brief approved and need an owner decision.

| # | Item | Brief says | Plan does | Trade-off | Owner question |
|---|---|---|---|---|---|
| 1 | Magnifier visibility (AC17/18, ask 5) | "I want to use the magnifier somewhere, it's nice." Selected work, desktop. AC18: never obscures links. | 84 px loupe behind a "Magnifier" toggle; hides whenever its rim touches a link/summary/button. Plan §6: "rarely visible". | Strict AC18 keeps links clear but the loupe flickers and seems broken, missing the owner's intent. Letting it cover links (it's `pointer-events: none`) makes it a real magnifier but can hide a target. | May it show over links without blocking clicks? Which parts of Selected work? |
| 2 | Keyboard (AC17) | Focusable toggle, Esc closes. | Met literally; keyboard users gain nothing since the lens follows the pointer. | Arrow-key loupe would be a new feature. | Accept pointer-only with toggle + Esc? (Recommend accept.) |
| 3 | Ticker behind the watch (AC33) | Ticker must not cover the watch. | `z-index: -1`: band passes behind the watch; ticker text hidden where they overlap. | Smallest fix. Alternative (left-column ticker) is a bigger layout change. | Partly hidden ticker OK, or confine/fade it? |
| 4 | Bezel label hover-only (AC34) | Label must not touch crown/case; silent on removal. | Label only on hover/focus; current section still shown by orange detent and side chrome. | Fixes overlap for certain; loses the always-on name; touch never sees it. Alternatives: shrink/move label or push watch further left. | OK to lose always-on label? |
| 5 | Readout hidden until live (AC1/2) | No blank/loading phase. | Readout and hands hidden until client renders (≲1 s); no `--:--:--`. | Build-time time would be wrong, but a dial with an empty LCD window and no hands for up to ~1 s resembles the "empty watch" the owner disliked. | Accept brief delay, or placeholder? |
| 6 | "More digital/advanced" (ask 2) | Hybrid HUD dial + electronic internals; gears stay. | LCD window, brackets, segmented ring, orange arc; PCB traces, one chip, one sensor; battery redrawn. | Meets AC5/6, but the readout already existed and chips are small/behind gears in 3D — may feel like a restyle. No screenshot check of visibility. | Enough, or bolder (larger display, more modules)? Mention in "In the movement"? |
| 7 | Cursor (AC13) | Loupe ≤ 50% of 170 px. | 84 px. | Aligned, but `cursor: none` while loupe on could leave no pointer when the ring hides near a link. | Keep native pointer visible while loupe is on? |
| 8 | Battery glow (AC9–11) | Orange, scroll-driven, contained. | Emissive + halo plane, no bloom. | Aligned; orange may wash to peach — eye check. | Review a screenshot. |
| 9 | Poster shifts left (added) | Silent. | Up to 37 px at 1024–1363 px. | Needed to clear the nav. | Note only. |
| 10 | Quotes (AC28–32) | Agent drafts 100; owner approves; one per London day. | As asked; changes on page load; server shows a fallback, client swaps. | Small first-paint swap; no-JS always sees fallback; truth only checked by owner. | Will you review all 100? |
| 11 | Visible quote figure in Contact (added) | Quote on caseback + AT text. | Adds a visible `<figure>` in Contact panel. | Helps no-WebGL/AT; visible addition. | Visible, or screen-reader only? |
| 12 | Caseback loses maker/contact lines | "Old text gone." | Removed. | Consistent. | — |
| 13 | Other additions | — | 2D poster corner SVG circuit; internal types/CSS moves. | Small. | — |
| 14 | Jitter (AC24–26) | Smooth, no fighting. | Root-cause fix in Lenis config; wheel e2e only. | Trackpad/touch feel manual. | Who does the manual trackpad pass? |
