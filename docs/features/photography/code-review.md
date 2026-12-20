# Code review: /photography/ (round 1)

## BLOCKER
- **B1:** `e2e/photography.spec.ts:91`. The CDP touch `type` was typed as `string`, so typecheck failed. *(Fixed while the review was running.)*

## MAJOR
- **M1:** `PhotoEffects.tsx` focus-follow. In pinned mode it also runs on the focus that comes with mousedown. The strip slides under the cursor, so the click lands on the wrong element and the viewer doesn't open. Follow keyboard focus only.
- **M2:** `PhotoEffects.tsx` `update()`. Styles are written and then `getBoundingClientRect` and `scrollLeft` are read, which forces a layout on every scroll frame. Cache the rects, compute the frame centres instead, or do all reads before any writes.

## MINOR
- **m1:** `viewer.ts`. When a nav button is disabled while it has focus, focus drops to `<body>` and the arrow keys stop working.
- **m2:** `camera.ts` and `PhotoEffects`. If mounting fails, the scene leaks: it is never disposed, and its observers stay live.
- **m3:** `camera.ts`. The PMREM environment target and the RoomEnvironment are never disposed.
- **m4:** `camera.ts` `setIris`. It rebuilds 7 geometries on almost every scroll frame.
- **m5:** `PhotoEffects`. Once the mouse has moved, the AF lock sticks to the cursor and stops following the active frame while you scroll.
- **m6:** `photography.test.ts`. The privacy test checks only for the `Exif` APP1 segment, so XMP and IPTC location data would pass.
- **m7:** the JPEG parser. It doesn't skip fill bytes and it only knows SOF0–3. It fails closed.
- **m8:** the faded hero copy can still be reached with Tab.

## NIT
- **n1:** the iris uses `innerWidth`/`innerHeight` instead of the element's size.
- **n2:** `paintHero` repaints when nothing changed.
- **n3:** `startIntro` can run twice.
- **n4:** the viewer shows the old image under the new caption while the next image loads.
- **n5:** the copy says "London", but the first roll is the Himalaya.
- **n6:** plan drift: `parts.ts` was folded into `camera.ts`.

**Checked and fine:** layering, the schema URL allow-list, duplicate ids, the empty state, dialog semantics, scroll lock, reduced motion, the forced-tier allow-list, QualityMonitor, pausing, and the CSS 3D approach.

VERDICT: CHANGES REQUIRED (B1, M1, M2)
