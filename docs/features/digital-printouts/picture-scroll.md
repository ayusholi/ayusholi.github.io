# Digital Printouts: the picture scroll (2026-12-26)

Replaces the kintsugi-plate hero. Approved from a mock-up with the owner's own photos.

## Why
The plate was liked, but not as the hero. The hero should be a different piece of Japanese art, the gold mending should run
through the whole page, the film parts removed on 26 December should come back in the new style, and the camera should do something.

## Approaches considered
- **Picture scroll (picked):** a hand scroll is already a film reel: rolled at both ends, one scene after another. Costs a sideways swipe on phones.
- **Red sun:** one busy scene that doesn't lead into the film.
- **Shop curtain:** simplest, least art.
- **Film as sideways pinned reels (the old way):** 73 screens long and "unmanaged". Rows of film strips instead.

## What it does
1. **Hero:** a painted scroll with a link per collection. Scrolling moves the left roller across; film with cover photos shows behind it.
   Browsers without scroll-driven animation, and reduced motion, keep the painting still. Swipes sideways at 1000 px and under.
2. **Load a film:** a radio per collection, drawn as a canister. The camera shows that collection's cover photo in its lens, and
   "Open this film" goes there through the lens. Works without JS (`:has(:checked)`) and without WebGL (photo laid over the still).
   In 3D the photo sits behind the real iris, which closes and opens on each change.
3. **Collections:** the canister, then its film pulled out in full rows. The cover photo is mended with gold; the viewer shows it whole.
4. **Kintsugi:** a gold crack joins each section to the next.
5. **Camera parts:** thumb grip, UV filter, soft release, lens cap, rewind crank, lens hood, beside every other title and at the end.
6. **End of film:** closing words, the quotes, ways home.

## Constraints
- No totals of photos or rolls and no dates on the page (owner, 20 December). Frame numbers on the film are fine.
- Every photo and link is server markup. Photos load small and lazily. three.js waits until the camera is near, and builds its scene only once the page stops moving
  (building it freezes the page for up to half a second).
- `--signal` only on what moves. Copy lives in `digital-printouts.json`.
- Left out on purpose: the grid of focus squares that covered the photos.

## Plan
- [x] `rows.ts`: `shares(ratios, lead)` makes room for the canister in the first row.
- [x] `kintsugi.ts` + `Kintsugi.tsx`: `crack(seed)`, `mend(seed)`; delete `plate.ts`, `Plate.tsx`.
- [x] `marks.ts`: share its brushes, one dragon for any spine; `painting.ts` + `Scroll.tsx`: the scene.
- [x] `Canister.tsx`, `CameraParts.tsx`; page template, content (`camera`, `end`), styles.
- [x] 3D: face the front, photo behind the iris, `load(src)`; still taken again; `PhotoEffects`.
- [x] Unit and browser tests, README, CLAUDE.md, screenshots at 1440/768/390 in both themes, scroll timing.

## Review focus
- Tabbing back into the hero after it has rolled up: the focused drawing must be visible.
- Opening the same film twice; opening one mid-animation; ctrl-click on "Open this film".
- A reload that restores a different canister: lens, words and 3D agree with it.
- Picking films quickly: the last one picked is the one shown.
- A collection with one photo, or no collections at all.
