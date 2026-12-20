# Code review, round 2

All round 1 findings are fixed: B1, M1, M2, m1–m8, n1 and n3. Typecheck, lint and vitest (367 tests) all pass.

## New findings
- **R1 (MAJOR):** in `viewer.ts` and `PhotoEffects`, closing the viewer when strips are not pinned (touch, reduced motion) leaves focus on a frame that is off-screen. `follow()` does nothing unpinned, and `focus({ preventScroll })` doesn't scroll to it. Fix: `scrollIntoView` when unpinned, plus a reduced-motion e2e test.
- **N1 (NIT):** with exactly 2 frames, focus can still drop to `<body>` because it moves to a button that is still disabled.
- **N2 (NIT):** if the 3D scene fails, the intro never runs (`startIntro` only runs from `onReady`).
- **N3 (NIT):** scrolling with the keyboard doesn't hand the AF lock back from the cursor.

VERDICT: CHANGES REQUIRED (R1)
