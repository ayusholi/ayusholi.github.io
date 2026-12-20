# Product review: /photography/ (round 1, REVIEW mode)

The product-lead reviewed the brief, the QA report, the screenshots of the hero, the April strip and the mobile hero, the template, and the alt text. It did not run the page.

## Per-criterion differences from QA
- **AC16: FAIL.** There is no visible way to skip the intro (D4). The intro lasts 0.9 s. Either add a visible control or have the owner waive it.
- **AC17: FAIL.** Swiping doesn't work on touch screens (D1).
- **AC5: PASS, with a note.** The orange `--signal` colour shows on the camera's shutter button and the frame edge print, which may break the house rule.
- **AC10: UNVERIFIED.** The strip frames look small. Nobody has checked that the viewer actually fills the screen.
- **AC24: UNVERIFIED.** The small mono labels haven't been measured.
- **AC32: UNVERIFIED.** The first photo takes about 9 s on a throttled connection.

## Findings

**Blockers**
- **B1:** touch swipe in the viewer (D1).
- **B2:** the first photo takes about 9 s on a throttled phone (D3, raised to blocker).
- **B3:** the page scrolls sideways on desktop (D2).

**Major**
- **M1:** the photos are shown small, so the page isn't yet "the most immersive". The hero shows a camera and a list, not a photograph.
- **M2:** the hero roll index is cut off on desktop. Rolls 08 to 10 are hidden behind the "Start viewing" button.
- **M3:** the hero lede, the "AO 400" film stock and the month titles were written by the implementer. The owner hasn't approved the copy, and the alt text needs owner review.
- **M4:** the uneven placeholder month rolls are a launch risk.

**Minor**
- **m1:** no visible way to skip the intro.
- **m2:** the 3D camera is dark on desktop.
- **m3:** a stray orange mark next to the mobile title (the AF lock?).
- **m4:** the contrast of the small labels hasn't been measured.
- **m5:** `--signal` used on decoration.
- **m6:** the README section hasn't been verified.

**What works:** the concept and how well it fits the brand, the LCD readout and viewfinder chrome, the absence of a contact section, the EXIF handling, the three fallbacks, and the aperture that reverses when you scroll back.

VERDICT: CHANGES REQUIRED
