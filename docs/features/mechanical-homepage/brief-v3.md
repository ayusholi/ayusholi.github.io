# Brief v3 (delta on brief-v2): change request 3

Source: product-lead (PLAN mode), saved by coordinator, condensed. Inputs: change-request-3.md, brief-v2.md, plan-v2.md §18, gate-3d/README.md + screenshots, old homepage Run & Debug section. Everything not listed stays as brief-v2. (A) = assumption.

## 1. What changes
- GATE-3D approved in direction; T7+ continues after these changes.
- Sharper graphics and motion (soft edges on bezel teeth, minute track, gear teeth; mechanism stage looks flat, grey on grey).
- Colour: outer darker, inner lighter (Q1).
- More mechanisms: mainspring barrel, ratchet + crown wheel, motion works, more train wheels, screws, jewels, regulator.
- Run & Debug via a battery: its own stage (deliberate hybrid; AC33 "reads as intentional").
- Contact on an engraved caseback: final stage turns the watch over (replaces "crown pulls out").
- "Make the design a bit better": covered by sharpness criteria + owner judgement (AC57) unless the owner specifies (Q8).

## 2. Stages: six (20% steps)
| # | Stage | Layer | Content |
|---|---|---|---|
| 01 | Clockwork 0% | bezel, dial, hands | hero, live London time |
| 02 | Engineer 20% | dial lifts, escapement | unchanged |
| 03 | Mechanism 40% | train spreads, barrel, motion works | technologies + playground |
| 04 | Work 60% | jewels + rotor | 6 jewels + full DOM project list |
| 05 | Run & Debug 80% | battery cell framed in the movement | How Things Work, My Journey |
| 06 | Contact 100% | watch turns over to the caseback | engraved contact |
Run & Debug after Work keeps the old page order. Crown stays as a decorative side control. Fixed "Get in touch" stays on every stage.

## 3. Changed brief-v2 ACs
AC1 six sections in order. AC5 anchors #about #systems #projects #contact keep working + new #run-and-debug; #contact lands on the caseback. AC9 extra gears follow the physics rules and shared gear data. AC10 new wheels turn only inside the watch; battery and caseback have no autonomous loop. AC13 no overlap at 360/768/1440 on stages 05–06 incl. caseback text on short viewports. AC15 contact engraved on caseback and real DOM text. AC19 six detents incl. "Run & Debug", "Contact". AC27 six stages × three widths + flip recording. AC28 stages at 0/20/40/60/80/100%. AC29 adds battery/Run & Debug, caseback/Contact. AC32 length per Q4. AC33 battery styled as a watch component (engraved/machined, orange accent only), not a phone/consumer prop. AC38 2D tier gets Run & Debug panel and caseback view. AC39/AC40 battery and engraving in DOM; focus brings them on stage. AC44 tests cover six sections and the flip. AC16 added gears never hide the playground.

## 4. New ACs
- AC45: Run & Debug shows only the old site's content: "How Things Work" — "Interactive simulations of how Redis, Kafka and the systems behind modern software actually work." → HOW_URL, "Read it →"; "My Journey" (untitled card) — "A growing collection of things I'm building, learning, seeing and figuring out along the way." → JOURNEY_URL, "My journey →". Section id #run-and-debug.
- AC46: battery is the visible focus of stage 05; both links real DOM anchors in reading order; the same appear as labels/terminals on the battery; no invented spec text (voltage, capacity); engraving limited to labels like RUN, DEBUG, +/−.
- AC47: stage 06 shows the caseback; engraved email (+copy), GitHub, LinkedIn, CV; old "Want to build something together? Say hi." kept or shortened; readable at 360/768/1440; copy gives visible feedback; mailto works.
- AC48: the flip has clear start/end states, reverses on scroll back, never lands mid-flip at an anchor; jumping to #contact shows the finished caseback.
- AC49: every engraved line is real DOM text/link and visible on the caseback; DOM and engraving match exactly; only the canvas is hidden from AT (one readable copy).
- AC50: 2D, Lite and reduced-motion tiers show a static caseback and battery panel with the same content.
- AC51: movement visibly includes mainspring barrel, ratchet + crown wheel, motion works, ≥2 extra train wheels, regulator, screws, jewels; each named in a DOM list for mechanism labels; no claimed feature the watch doesn't have.
- AC52: no visible clashes; meshing wheels have consistent tooth counts and speed ratios; DOM labels match visible parts.
- AC53 (pending Q1): outer parts visibly darker than GATE-3D, inner parts visibly lighter (same-stage before/after screenshots); AA contrast kept; orange stays the only accent.
- AC54: sharp stills: at DPR 2, stages 01/03/06 show no stair-stepping on bezel teeth, minute track, gear teeth or numerals at 200% zoom vs GATE-3D crops.
- AC55: sharp motion: no shimmer/crawl on teeth or minute track during scroll or seconds sweep; no hitch > 100 ms in the flip or stage changes on a named reference desktop; text in the scene stays crisp under camera motion.
- AC56: budgets hold (AC36, AC37, 3D chunk < ~250 KB gzip, now 143 KB); lite still ≥30 fps on a mid-range phone; desktop sharpness may be traded for lite on phones, reported.
- AC57: owner compares before/after (stages 01 and 03 at 1440 and 360) and judges "sharper"; without that, AC54–55 stay UNVERIFIED.

## 5. Content rules
Run & Debug: the two existing cards only. Caseback: existing contact data only; no serial number, water resistance, year, hallmark as factual claims (decorative per Q7). Email: hello@ayusholi.com.np (already decided, brief.md §10 Q7).

## 6. Risks
Schedule (extra stage, flip, caseback model, many parts); phone performance vs more meshes and sharper rendering; engraved text legibility at 360 on dark (DOM copy + panel contrast); contact discoverability (fixed button mitigates); hybrid battery undercutting "traditional"; spectacle vs credentials; open-ended "better".

## 7. Open questions
1 Colour meaning: (a) case/bezel darker + dial/movement lighter (A), (b) page edges darker + panels lighter, (c) both. 2 Battery as deliberate hybrid, or styled as mainspring barrel / power-reserve with the same links. 3 Run & Debug as own stage after Work (A) or folded into Mechanism. 4 Length ~6–7 screens OK, or shorter stages. 5 Email: settled (hello@ayusholi.com.np). 6 Phones get a less sharp lite tier (A: OK). 7 Decorative engraving (name, "London", ornament) OK, or contact details only. 8 What specifically "better" means.

## 8. Owner answers (2026-12-01)
- Q1 Colour: the watch: case and bezel darker; dial and movement lighter. AC53 is no longer pending.
- Q2 Battery: a real machined coin cell in the movement, engraved RUN / DEBUG, carrying the two links (deliberate hybrid).
- Q4 Length: ~6–7 screens is fine.
- Q7 Engraving: decorative allowed (name, London, Geneva stripes / sunburst ornament); no fake serials or specs.
- Defaults (A) for unanswered: Q3 Run & Debug its own stage after Work; Q6 phones may get a less sharp lite tier (reported); Q8 "better" = sharpness + colour + richer mechanism. Q5 settled earlier.
