# Brief: Homepage watch refresh (8 asks)

Status: PLAN. Product view only. Everything marked (A) is an assumption, not user research.

## Problem, user, why now

**Problem.** The owner is unhappy with eight things on the homepage:
- An intro animation they see as unnecessary.
- A watch that doesn't match their theme.
- A battery that looks dull.
- An oversized cursor and a magnifier on the watch.
- The robot is missing from the architecture playground.
- Scroll jitter in the playground.
- Caseback text they want replaced.
- An overlay bug.

**Target user.**
- Primary: hiring managers, tech leads and founders who spend 30 to 90 seconds on the site (A).
- Secondary: the owner, who needs it to feel "unmistakably mine".

**Why now.** The homepage is the only thing that carries the owner's identity. The scroll jitter, the overlay defect and the intro delay are first-impression failures: visitors see them before any content, and they read as "careless engineer".

**Design tension to flag.** The original brief (`docs/features/mechanical-homepage/request.md`, section 2) says "Avoid excessive gradients, neon glow". The owner now asks for a glowing sci-fi battery and a more digital watch. This brief treats the new request as an explicit, scoped override:
- Glow is allowed on the battery and on a small number of digital accents only.
- The palette stays #111111, #08090A, #F0EEE7, #777873, #F15A24 and #383B3C. Glow uses orange #F15A24 (or a tint of it). No new neon hues and no page-wide bloom.
- Orange stays an accent, not dominant.

## User journeys

**J1. First load (desktop, WebGL).**
1. The page shows the finished watch immediately. No parts fly in and no "rendering" phase is visible.
2. Hands run on London time.
3. The visitor scrolls and the watch comes apart section by section.
4. The visitor reads the six sections.
5. The caseback in section 06 shows one movie quote.

**J2. Repeat visit.** Same as J1 with no session-dependent difference. The first visit and the Nth visit look identical. The quote may differ (see Caseback quotes).

**J3. Playground (section 03).**
1. The visitor scrolls past and into the playground.
2. The page scrolls smoothly with no stutter.
3. The visitor drags or clicks nodes and the robot reacts.
4. The visitor scrolls on.

**J4. Magnifier (new location).**
1. The visitor reaches the new location.
2. They activate the magnifier by hover, tap or keyboard.
3. They inspect detail.
4. They leave and the normal cursor returns.

**Failure and empty states.**
- No WebGL: the SVG/2D watch shows the same digital readout, a static-or-light battery glow and a caseback quote. No blank hero.
- Reduced motion: the watch is static, with no continuous glow pulse and no scroll-driven disassembly jitter. Information is preserved. The robot idles without looping animation.
- Mobile/touch: no custom cursor. The magnifier is tap-activated or hidden, never broken.
- Quote list fails or is empty: fall back to a single hardcoded line. Never show an empty engraving.
- Window resize or very short viewport: no overlap between watch, ticker and nav (see ask 9).

## Scope

### Must have
1. Remove the intro assembly and any pre-clock loading or rendering state.
2. Fix the watch and ticker overlap and the nav crowding.
3. Fix the scroll jitter in the playground.
4. Restore the robot in section 03.
5. Smaller cursor, and no magnifier on the watch.
6. Magnifier reused in one other place.
7. Watch redesign: more digital, more advanced internals.
8. New sci-fi glowing battery.
9. Caseback replaced with a curated list of 100 movie quotes, showing one at a time.
10. Fallback tier and reduced-motion parity for all of the above.

### Later
- Quote rotation while the visitor is on the page.
- A "next quote" interaction on the caseback.
- Magnifier in further places.
- Sound, share cards and a quote permalink.

### Out of scope
- Changes to the archive page's look. The shared playground fix must not alter archive behaviour except for the jitter fix. The robot already works there (A).
- New sections, copy rewrites outside the caseback, and new project content.
- Rebuilding the 6-section scroll structure.
- Any backend, analytics or user-submitted quotes.
- Sound. A light theme. Per-visitor personalisation.

## Acceptance criteria

**Ask 1: Intro removed**
- AC1. On first load in a fresh session, the watch is fully assembled in the first painted frame of the hero. No parts converge, fan out or fly in.
- AC2. No separate loader, blank watch area or "rendering" phase is visible between page paint and a usable watch. Hands show London time within 1s of load on a mid-range laptop (A).
- AC3. First and repeat visits (cleared and kept session storage) look identical.
- AC4. The scroll-driven disassembly through the six sections still works.

**Ask 2: Digital and advanced watch**
- AC5. The dial gains a digital readout of London time, in the mono typeface and the existing palette. It stays legible at normal desktop size and at 375px width.
- AC6. At least two internals are redesigned to read as advanced and electronic rather than purely clockwork (e.g. circuit traces, a data bus, chips or sensor modules), in the existing steel and orange palette. The mechanical gears remain recognisable.
- AC7. Digital and analogue time agree (same minute, same London zone, including BST/GMT).
- AC8. The new look stays within the palette in the original brief. A reviewer comparing screenshots against the palette finds no new hues.

**Ask 3: Sci-fi battery**
- AC9. The battery in section 05 (Run & Debug) is visibly redesigned from the current cell. It has an emissive glow in orange #F15A24 or a tint of it.
- AC10. The glow is contained: no bloom bleeding over text, and no glow on the rest of the watch beyond the AC5 and AC6 digital accents.
- AC11. The battery's glow or charge state responds to scroll or section progress. Non-looping; the static state is acceptable.
- AC12. Body text over or near the battery meets WCAG AA contrast (4.5:1).

**Ask 4: Cursor**
- AC13. The custom cursor is visibly smaller (target: at most 50% of the current diameter (A)). It stays visible against #111111 and #F0EEE7 surfaces.
- AC14. No magnifier appears on the watch in any section or state.
- AC15. Where the custom cursor is not active (touch, reduced motion, no hover), the native cursor is used. The page never leaves the user with no pointer.

**Ask 5: Magnifier reused**
- AC16. The magnifier exists in exactly one other, owner-approved place.
- AC17. It is keyboard-operable: a focusable control toggles it, and Esc closes it. It has an accessible name.
- AC18. It is hidden or disabled on touch and reduced motion, or has a tap alternative. It never obscures links.
- AC19. When the magnifier is off, the cursor behaves as in AC13 and AC15.

**Ask 6: Robot back**
- AC20. The robot appears in "How I think about the products I build" (section 03) as it did before it was removed.
- AC21. The robot responds to the same interactions as on the archive page.
- AC22. The archive page's playground and robot are unaffected. Both pages render the robot.
- AC23. With reduced motion, the robot shows a non-looping pose and the playground is still usable.

**Ask 7: Scroll jitter**
- AC24. Scrolling by wheel, trackpad and touch through section 03 shows no visible stutter, snapping, backward steps or fighting between the page scroll and the playground, at normal and fast speeds.
- AC25. Scrolling while the pointer is over the playground behaves predictably: the page scrolls, or the playground handles it, never both and never stuck.
- AC26. The jitter does not reappear after the robot is restored, and not on the archive page either.

**Ask 8: Caseback quotes**
- AC27. The caseback engraving shows one movie quote with attribution (film, year). The old caseback text is gone.
- AC28. The source is the owner's curated list (85 entries after the round-2 edits, 2026-12-02). Each entry is short (20 words or fewer, 120 characters or fewer) and attributed. Owner decision: replaces "exactly 100, 15 words or fewer, one sentence".
- AC29. One quote per London calendar day: every visitor sees the same quote on a given Europe/London date, and it changes at London midnight. Deterministic (no storage).
- AC30. The quote fits the engraving area on desktop and mobile with no truncation, overflow or unreadable shrinkage. Longest entries are tested.
- AC31. The quote is available as text to assistive tech. The no-WebGL fallback shows the same text. A failure shows the fallback line.
- AC32. The list is checked: no duplicates, no misattributions, no profanity or slurs. The owner approves it before ship. Owner decisions 2026-12-02: "damn" (Gone with the Wind) and "hell" (Network) allowed; "Houston, we have a problem." kept in its popular wording.

**Ask 9: Overlay fix**
- AC33. At the default hero, no part of the watch is clipped, covered or doubled by the ticker band. The watch case is not cut by the band and its lower edge does not reappear below it.
- AC34. The bezel section nav (01 to 06, "CLOCKWORK" label) does not overlap or touch the crown or the watch case.
- AC35. This holds at 1440x900, 1920x1080, 1280x720, a tablet width and a mobile width, and at browser zoom 125%.
- AC36. Verified in the 3D tier and the SVG fallback tier.

**Cross-cutting**
- AC37. Keyboard: all interactive elements are reachable with visible focus.
- AC38. Reduced motion: no looping glow or hand sweep beyond a static state. Time still updates as text.
- AC39. No-WebGL tier: every ask above has a visible, working equivalent.
- AC40. No regression: archive snapshots, other routes and the e2e suite pass; no new console errors.
- AC41. Performance (A): no visible frame-rate drop on a mid-range laptop; glow and digital elements add no noticeable load time.

## Business risks

- **Trust and brand:** misattributed quotes read as sloppy. Verify each. Do not present the quote as the owner's own.
- **Copyright:** short, attributed film lines are normal quotation use. One line shown at a time. Judgement call, not legal advice.
- **Design drift:** glow plus digital can pull toward generic "cyberpunk". Constrain to AC8 and AC10.
- **Performance:** glow and extra internals add GPU work. The no-WebGL tier must not rot.
- **First impression:** jitter and overlay are the highest-value fixes.
- **Privacy:** no new data, cookies or tracking. "No repeat" uses session storage only, with no identifiers.
- **Accessibility:** custom cursor and magnifier are the main risks. The battery must not flash above 3 Hz.

## Open questions

1. How digital: (a) digital readout added to the dial only, (b) hybrid analogue + digital dial with HUD-style indicators, or (c) fully LCD/OLED-style face?
2. Where should the magnifier live? Selected work, the engineer section, the archive page, or Contact? Proposal: Selected work.
3. Quote list: drafted by the build agent (seeded from lists like AFI's 100 Movie Quotes) for owner approval, or owner-supplied? One random per load, fixed, or one per day?
4. Cursor: native pointer with a tiny dot, or custom but smaller? What size?
5. Battery glow colour: orange only (inside palette) or knowingly break palette (e.g. cyan)?
6. Robot: restore exactly as before, or restyle to the digital theme?
7. Mobile: magnifier as a tap feature, or desktop-only?

## Decisions (owner, 2026-12-02)

1. Digital: **hybrid HUD dial**. Analogue hands stay; add a digital London-time readout and HUD-style indicators on the dial. Internals gain circuit-trace / chip-style parts; gears stay.
2. Magnifier: moves to **Selected work** (section 04), desktop-only (fine pointer, no reduced motion); none on the watch.
3. Quotes: the build agent **drafts 100** short, attributed lines for owner approval; **one per London day** (AC29 updated).
4. Battery glow: **orange #F15A24**, inside the palette.
5. Cursor: the only custom cursor is the 170px loupe (it hides the pointer over the watch). Removing the loupe from the watch restores the native pointer; in Selected work the loupe is smaller (AC13: ≤ 50% of 170px).
6. Robot: restored exactly as before (default).
7. Magnifier on mobile/touch: not shown (default).
