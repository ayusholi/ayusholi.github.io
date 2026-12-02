# plan-check-v3.md: product-lead check of plan-v3 vs brief-v3 + change-request-3 (condensed)

## Lost / weakened
1. Decorative engraving: the owner allowed name / "London" / sunburst / Geneva; plan keeps the ornament patterns but omits name and "London" by default (AC49 needs a matching DOM line) and reopens an answered question.
2. Sharpness: strong design (DPR 2, 2048 textures, bevels, shadows, frame-independent smoothing), but AC54/55/57 can't be proven in CI (SwiftShader); needs V3-0 baselines, a named desktop trace and the owner's eye. Phones (lite) see the least improvement.
3. Mechanisms: barrel, ratchet, crown wheel, winding pinion, motion works, seconds train, regulator, screws, jewels kept. Stylised: wheel-to-wheel train (centre wheel 80 s/rev beside an hourly cannon pinion); keyless works static; bridge/cock shapes screenshot-checked only.
4. Battery: real machined coin cell, "+ RUN" / "− DEBUG", orange gasket; orange now on several parts (jewels, seconds hand, fork, gasket).
5. Colour: case/bezel darker, movement lighter. Checker flagged the dial (#3A3D3F → #2A2D2F) as darker. **Coordinator correction:** the GATE-3D dial was #141617 → #08090A, so the plan's dial is lighter, matching "inside lighter".
6. Run & Debug: old content unchanged, own stage after Work (default), plus aria-hidden RUN/DEBUG marks.
7. Contact: caseback flip with matching DOM; engraving visible but not readable at 360 (DOM panel carries it).
8. "Better" = sharpness + colour + mechanism only (default).

## Added
Shadows (full/still) + baked AO + Geneva-stripe plate; dwell/smootherstep per stage (changes the approved scroll rhythm: scene holds still around each anchor); crown pull removed (decorative crown); intro .4→0; Playground extraction (planned T7); visible "In the movement" parts list; RUN/DEBUG card marks; gates V3-0 and GATE-LOOK (blocks PR); more e2e; /archive email left as the old typo.

## Trade-offs for the owner
A. Name/"London" engraving: include with matching DOM lines / canvas-only (relax AC49 for decorative lines) / omit (plan default).
B. Dial lightness (resolved by coordinator correction above; owner may still want lighter).
C. Sharpness evidence UNVERIFIED until GATE-LOOK; phones see lite.
D. Phone lite tier softer vs 30 fps.
E. Stylisation (centre wheel rate, static keyless works) vs a full wheel-and-pinion train (changes layout, more schedule).
F. Dwell changes the scroll rhythm approved at GATE-3D.
G. Page length ≤ 7.5 screens at the edge of "~6–7".
H. Caseback text readable only via DOM panel at 360.

## Fine
Six stages + anchors + detents; exact Run & Debug content; single CONTACT source; never mid-flip; frame-independent smoothing; 0 KB new deps (~155/250 KB); tiers kept; floating-jewel bug fixed; stronger physics tests; honest pushback.
