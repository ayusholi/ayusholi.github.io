# QA report: /photography/ (round 1)

These tests ran against the built `out/` at http://localhost:8124. No application code was changed.

## Automated runs
- `npm run check`: exit 0. 49 test files, 366 tests passed. Typecheck, lint and build are clean.
- `npx playwright test e2e/photography.spec.ts e2e/photography-nowebgl.spec.ts`: 9 of 9 passed.

## Acceptance criteria
| AC | Result | Evidence |
|---|---|---|
| AC1 | PASS | No photography stylesheet loads on `/`, `/archive/`, `/run-and-debug/my-journey/` or `/the-terminal/`. |
| AC2 | PASS | Empty diff under `(portfolio)`, `templates/portfolio` and `portfolio.css`. |
| AC3 | PASS | The homepage has a "Photography" chip, and "See the photos" points to `/photography/`. The page has the AO mark and a "← Home" link. |
| AC4 | PASS | A deeper background, the viewfinder chrome, the LCD readout and the film strips make it read as its own section. |
| AC5 | PASS | Same fonts, ink and grey colours, and AO mark as the rest of the site (judged by eye). |
| AC6 | PASS | Content comes from `photography.json`. The README has an "Adding photos" section. |
| AC7 | PASS | Tests reject an empty alt, a missing file, a size mismatch, a file over 900 KB and EXIF data. Not mutation-tested. |
| AC8 | PASS | The empty-state test passes. |
| AC9 | PASS | The only match for "contact" is the "Contact sheet" label. |
| AC10 | PASS | The viewer shows each photo with `object-fit: contain` at its true aspect ratio. |
| AC11 | PASS | A canvas renders at tier `full`. With no WebGL, the SVG camera shows. |
| AC12 | PASS | The f-stop goes f/4 → f/1.4 while scrolling down and reverses exactly on the way back up. |
| AC13 | PASS | The focus lock is drawn as brackets plus an "▣ AF" glyph. |
| AC14 | PASS | The strip has sprocket holes, frame numbers and edge marks. The roll title and count are text. |
| AC15 | PASS | The LCD shows "ROLL 05/10 · FRAME 10/18". |
| AC16 | PARTIAL | Any input skips the intro and photos load on their own. There is no visible control to skip the intro (D4). |
| AC17 | FAIL | Touch swipe does nothing (D1). Keyboard, click, Close and mouse swipe work. |
| AC18 | PASS | The dialog is labelled, focus is held inside it, and on close focus goes to the last frame shown. |
| AC19 | PASS | `html` gets `overflow: hidden` while open, and `scrollY` doesn't change. |
| AC20 | PASS | The "illustrative" labels are present. `--signal` is used only for the AF lock and the f-stop while it changes. |
| AC21 | PASS | Every state pairs colour with a glyph, a shape or text. |
| AC22 | PASS | The tab order is logical, and every stop has a 2px outline and is in view. |
| AC23 | PASS | Decoration is `aria-hidden`, and every photo has alt text. |
| AC24 | PASS | All text is 4.5:1 or better on solid backgrounds. Text over the hero photo was checked by eye only. |
| AC25 | PASS | The reduced-motion e2e passes. |
| AC26 | PASS | The no-JS e2e passes. |
| AC27 | PASS | The no-WebGL e2e passes. |
| AC28 | PASS | All three fallback specs pass. |
| AC29 | PASS | 3 JPEGs load eagerly. CLS is 0.0019. Every image has dimensions. |
| AC30 | PASS | 63 JPEGs, the largest 899,799 bytes. |
| AC31 | PASS | three.js is only in `scene/camera.ts`, isn't in the first load, and doesn't appear in other sections. |
| AC32 | NOT VERIFIED | Touch devices get the 2D tier. The first photo took about 9 s on a throttled emulation (D3). |
| AC33 | PASS | Other sections only gain the two links. |
| AC34 | PASS | `npm run check` exits 0. |

## Defects
- **D1. MAJOR: touch swipe in the viewer does nothing.** With `touch-action: auto`, the browser fires `pointercancel` and no `pointerup`. Fix: `touch-action: pan-y` on the viewer, plus a touch e2e test.
- **D2. MAJOR: on desktop (pinned strips) the page scrolls sideways.** `scrollWidth` reaches up to 8607 because `.roll__head` and the strips overflow. Fix: `overflow-x: clip`.
- **D3. MINOR (risk to the 3 s goal): first photo slow on throttled mobile.** It takes about 9 s because 3 eager JPEGs compete for bandwidth. Suggestion: load only the hero eagerly.
- **D4. MINOR: no visible control to skip the intro.** The intro lasts 0.9 s and any input skips it.

## Not verified
- Smoothness on a real device, and Lighthouse.
- Contrast of text over the hero photo.
- Mutation checks of the content tests.

VERDICT: CHANGES REQUIRED (D1, D2)
