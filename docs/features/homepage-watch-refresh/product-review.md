# Product review: homepage watch refresh (product-lead, REVIEW, round 1)

## The owner's asks
| Ask | Status | Note |
|---|---|---|
| Remove the intro | Delivered | First frame is the assembled watch; live in ~0.25 s |
| More digital / advanced watch | Partly | Hero HUD + LCD readout reads hybrid digital. Internals: one chip, sensor, faint traces; gears dominate. **In 3D the LCD window is an empty black bar in sections 02–05.** |
| Glowing sci-fi battery | Partly | 3D: sci-fi energy core, glow subtle. 2D: real glow, but on a visible dark square |
| Cursor too big / no magnifier on the watch | Delivered | 170 px loupe gone; native pointer |
| Magnifier reused | Delivered | Selected work toggle, 84 px |
| Robot back | Delivered | Same behaviour as /archive/ |
| Scroll jitter | Delivered, not proven | Root-cause fix; needs a real trackpad/phone pass |
| Caseback quotes | Delivered; content in conflict | Owner replaced the list |
| Overlay bug | Delivered in 3D; partly in Lite/2D | **2D: ticker text reads through the 45%-opacity watch** — looks like the reported bug |

## AC status changes vs QA
AC28 FAIL (list), AC30 UNVERIFIED for the owner's longest lines, AC32 FAIL (misquotes, sign-off), AC36 FAIL (2D ticker show-through), AC40 FAIL until tests/build follow the list; AC24/26 UNVERIFIED.

## Findings
- **B1** Quote list vs rules: owner chooses (A) keep the 90 and relax rules/tests + check caseback fit, (B) back to 100, (C) edit to fit.
- **B2** Sign-off and misquotes: "I will be back", "I am your father" (missing "No,"), Batman Begins blend, "Why do we fall, sir? So that we can…", unverified Lion King (2019) line, poems in Interstellar/Invictus; profanity/tone.
- **M1** Empty LCD window on the 3D dial after the hero — fix now (dim static display in the texture, or hide it).
- **M2** Lite/2D ticker through the faded watch — fix now (opaque disc behind the faded watch, or fade the ticker).
- **m1** Tiny 3D caseback attribution for long titles — fix if long list kept.
- **m2** 2D battery dark square — fix now (cheap).
- **m3** Bezel over the zoomed movement at section 05 — owner's call, lean leave.
- **m4** 3D glow subtle — owner eye check.
- **m5** Fixed header chips overlap content when scrolled — pre-existing, log.
- **m6/m7** Clone duplicate `[data-loupe]`; console warnings — leave.

## Required before ship (manual)
Trackpad + phone pass through section 03 on `/` and `/archive/`; frame-rate look on a real laptop.

VERDICT: CHANGES REQUIRED (B1, B2; recommend M1, M2).
