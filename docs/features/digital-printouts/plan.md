# /photography/: a camera-themed photography section (feature-team)

## Context
The owner wants a photography showcase that pulls the visitor in. It should have a three.js camera and lens, a film strip for each roll, an aperture that opens and closes as you scroll, an autofocus-point grid, and geometric, maths-driven styling. It should feel distinct from the homepage and the sub pages but share their look. There is no contact section.

Owner decisions:
- The section lives at a new route, `/photography/`. `/archive/` is left untouched.
- There is no real EXIF data. Camera readouts are decorative and labelled "illustrative".
- Photos are grouped into named rolls. Roll order follows the order in the JSON file, and the owner writes the titles.
- Use three.js with an SVG fallback. Low-power devices get the SVG.
- The first photo must not wait on the 3D scene. The target is under 3 s on a throttled mobile connection.
- There will be fewer than 40 photos. The owner exports them web-sized (about 2400 px on the long edge), so there is no resize script.
- Orientations are mixed. The film strip runs horizontally and each frame keeps its real aspect ratio.
- On the homepage, add a "Photography" chip to the top bar and point "See the photos" to `/photography/`.

Feature-team outputs are saved to `docs/features/photography/` (`brief.md`, `plan.md`) at the start of implementation, because plan mode blocks writes. The full brief has 34 acceptance criteria, AC1 to AC34. The plan below is the tech-architect's.

## Approach
- New route group `(photography)` with its own root layout, its own `styles/photography.css` and its own controller. It copies the homepage's structure:
  - The pre-paint script sets the `js`, `js-anim` and `boot` classes.
  - Tiers come from `@/features/home/tier` (`pickTier`, `readTierEnv`, `QualityMonitor`).
  - Easing comes from `@/features/home/stage` (`clamp01`, `smoother`).
- The server markup is the real content. Every frame is an `<a href={src}><img></a>`, so the page is complete without JS.
- Photos are always DOM `<img>` elements, never WebGL. The hero background is the first photo, loaded eagerly with `fetchpriority="high"`.
- The three.js camera and lens exist only in the hero stage. They are lazy-imported after the hero image loads (or after 2 s), and paused when off-screen or when the tab is hidden.
- Pure functions turn scroll progress into the camera pose, the iris, the strip offset, the active frame and the f-stop. Because they are pure, scrolling back reverses everything for free.
- Film strips use native horizontal scroll-snap by default (no JS, touch, reduced motion). With a fine pointer and motion allowed, vertical scroll moves each strip sideways inside a sticky section, via a computed `translateX`.
- No GSAP. Lenis runs on fine pointers only.

## Visual design
**Shared with the site:**
- The fonts from `sansMonoClasses`: Archivo at width 62, and Martian Mono for labels.
- The `--ink` and `--grey-text` colours, the `--ease-mech` easing token and the boxed "AO" mark.

**What makes it distinct:**
- A deeper `--bg #0A0A0A`.
- Viewfinder chrome: corner crop brackets and a 15×9 AF lattice inside a 3:2 box. The central 5×3 points are cross-type, drawn as a plus inside a square.
- Rule-of-thirds hairlines and golden-ratio ticks (0.382 / 0.618).
- An LCD status bar.
- `--signal #F15A24` marks only the AF lock, the active-frame brackets and the f-stop while it is changing.

**Pieces of the page:**
- **Top bar:** the AO mark, linking to `/`, the label "PHOTOGRAPHY · CONTACT SHEET" and a "← Home" chip.
- **Hero** (200svh, sticky):
  - The first photo is shown dimmed behind a scrim.
  - The h1 and lede come from the JSON.
  - A "film canister" index links to each roll.
  - As you scroll, `heroPose(p)` drives the camera: yaw goes from 35° to 0°, it dollies in, the focus ring turns, and the iris goes from f/16 to f/1.4.
  - Over p 0.55 to 1, the photo is revealed through a `clip-path` iris polygon, as if you pass "through the lens" into roll 1.
  - The entry sequence (focus pull, iris to f/2.8) skips on any input. Photos are usable from first paint.
- **Roll chapter:**
  - The header shows a huge outlined roll number, the title and caption, and the text "Roll 1 of 3 · 12 frames".
  - A decorative DX-code checkerboard.
  - The strip is drawn on a film-base colour, with sprocket holes made from CSS repeating-gradient masks.
  - Frames are a fixed height with each photo's real aspect ratio.
  - Amber edge markings read "7", "▸7A" and "AO 400 · ILLUSTRATIVE".
  - The active frame gets brackets plus a "▣ AF" glyph.
  - The iris "breathes" between frames.
- **Status bar** (fixed):
  - "ROLL 02/03 · FRAME 05/12".
  - A mini 7-blade iris and "f/2.8".
  - "ILLUSTRATIVE · not the photo's settings".
  - A debounced `aria-live` region announces the position.
- **Closing:** the film leader tapers off, the iris closes, and the status bar reads "END". It shows "3 rolls · 27 frames", "Back to first frame ↑" and "← Home". There is no contact.
- **Empty state** (zero rolls): the hero, the `empty` copy, a home link and "ROLL 00/00". There is no strip and no dialog.
- **Reduced motion:** no pinning, dolly, iris clip, entry sequence or Lenis. The 3D scene renders once at the `still` tier. Readouts still update.
- **No JS:** all content is in the HTML. Strips scroll natively, frame links open the image file, and the SVG camera shows.

## Viewer
- One native `<dialog aria-labelledby>`, opened with `showModal()`. This makes the rest of the page inert and lets Esc close it natively.
- The `<img>` uses `object-fit: contain`, so photos are uncropped.
- The caption reads "Title · Frame 5 of 12 · Roll 2 of 3".
- Previous and Next buttons show a glyph plus text. Arrow keys and swipe (|dx| > 40) also move between photos, crossing rolls and clamping at the ends. Neighbouring photos are preloaded.
- On close, focus goes to the frame last shown, and the page scrolls it into view.
- Page scroll is locked with `html:has(.viewer[open]) { overflow: hidden }` and `lenis.stop()`.

## Files
**New**
- `src/app/(photography)/layout.tsx`: copied from the `(home)` layout. It is indexable, with `themeColor #0A0A0A`.
- `src/app/(photography)/photography/page.tsx`: about 5 lines.
- `src/templates/photography/PhotographyPage.tsx`: all markup. It takes data as props.
- `src/features/photography/`:
  - `optics.ts`: `STOPS`, `fAt(t)=2**((1+7t)/2)`, `stopLabel`, `openRadius(f)=1.4/f`, `irisPolygon(n,r)`, `irisBlades(n,r)` and `breathe`.
  - `af.ts`: `afPoints(cols,rows,aspect)` and `nearest`.
  - `film.ts`: `edgeMarks`, `dxBits`, `position` text, `stripX`, `activeIndex` and `progressForFrame`.
  - `stage.ts`: `heroPose(p)`.
  - Each of the four files above has a `.test.ts`.
  - `CameraPoster.tsx`: the SVG line-art camera, `aria-hidden`.
  - `PhotoEffects.tsx`: the controller, modelled on `HomeEffects`. It handles tier, `?tier=`, scroll, pinned strips, the active frame, AF lock, f-stop, the live region, focus-follow on Tab and pausing.
  - `viewer.ts`: wires up the `<dialog>`.
  - `motion.ts`: Lenis.
  - `scene/camera.ts`: `mountCamera(host,{tier,progress,onReady,onFail})`, which mirrors `features/home/scene/movement.ts`.
  - `scene/parts.ts`: primitives only. The body is an extruded rounded rectangle, plus a prism hump and knurled dials. The lens barrel and focus ring are lathe shapes. The aperture ring uses a `CanvasTexture` engraved with the f-stops. The iris is 7 extruded blades from `irisBlades`.
- `src/styles/photography.css`.
- `src/lib/content/data/photography.json` and `src/lib/content/photography.ts`, using the `validateCatalogue` pattern. Zod parses at module load, so bad JSON fails the build. It also checks for duplicate roll ids.
- `src/lib/content/photography.test.ts`, which:
  - fails on missing alt text;
  - fails on a missing file;
  - fails when the JPEG's SOF width or height doesn't match the JSON;
  - fails on a file over 900 KB;
  - fails on an EXIF APP1 segment in `/images/photography/` (privacy);
  - renders the empty state with `renderToStaticMarkup`.
- `e2e/photography.spec.ts` and `e2e/photography-nowebgl.spec.ts`.

**Changed**
- `src/lib/site.ts`: adds `PHOTOGRAPHY_URL`.
- `src/lib/content/content-types.ts`: adds the schemas.
- `src/templates/home/HomePage.tsx`: adds the chip at line 58 and changes the link at line 134.
- `README.md`: an "Adding photos" section covering the size cap, stripping EXIF and the steps.
- `CLAUDE.md`: adds a section-table row.

**Schema**
- Frame: `{src: local /images/*.jpg, alt: non-empty, width, height, caption?}`.
- Roll: `{id: slug, title, caption?, frames: min 1}`.
- Root: `{hero:{title,lede}, empty, closing, rolls[]}`.

**Seeding:** one "sample" roll pointing at `/images/web/photo1–8.jpg`, with proper alt text, which the owner replaces before deploying. Check these files for EXIF first.

## Order of steps
1. Schemas, loader, seeded JSON and the content tests.
2. The pure helpers (`optics`, `af`, `film`, `stage`) and their tests. The f-stop maths checks that one full stop halves the area, to within 5%.
3. The layout, page, template, `CameraPoster` and CSS. Check the static and no-JS output.
4. `PhotoEffects`: scroll, pinned strips, AF and readouts.
5. The viewer.
6. The three.js scene, entry sequence and pausing.
7. Lenis.
8. The homepage links, README and CLAUDE.md.
9. The e2e tests:
   - static HTML;
   - no JS;
   - reduced motion;
   - viewer keyboard, focus, scroll lock and swipe;
   - CLS under 0.1;
   - eager versus lazy loading;
   - no three.js in the first load;
   - no photography code in other sections;
   - home links;
   - no WebGL.
10. `npm run check`.

## Risks and pushback (the architect's)
- **AC30:** a single exported size means the strip and the viewer use the same file. A true `srcset` would need the owner to export a second, smaller size.
- **AC33:** the homepage's chunk changes because two links are added. The check becomes "no photography code in other sections".
- **AC18:** on close, focus returns to the frame last shown, not the one that opened the viewer.
- **AC32** and the 3 s target can only be checked by hand, with throttling.
- **AC24:** text over future photos relies on the scrim.
- Pinned strips make the page tall. Layout is measured on resize only.
- A focused frame can sit off-screen in pinned mode. Focus-follow handles this.

## Scope-check decisions (owner, after the product-lead review)
- **3D beyond the hero:** add CSS-3D.
  - Strips sit in perspective (`rotateY`, plus a slight curl at the strip edges, like film coming off a reel) and slide as you scroll.
  - The active frame comes forward in depth (`translateZ`), and its neighbours recede.
  - The viewer opens with a 3D "through the lens" zoom from the clicked frame's rectangle.
  - All of it is plain CSS transforms driven by the `film.ts` values. It is off when the user prefers reduced motion. This goes into step 4 (strips) and step 5 (viewer). A pure helper `frameDepth(dist)` gets its own test.
- **AF grid:** the fixed viewfinder overlay (AF lattice, crop corners, thirds lines) stays on screen across every roll and locks onto the active frame. The lock is drawn as a bracket shape plus a glyph. An e2e check confirms the lock moves as you scroll.
- **Images:** one size per photo is accepted (AC30 is reworded to match), with lazy loading and a 900 KB limit per file.
- **Accepted:**
  - focus returns to the last photo shown in the viewer;
  - phone performance and the 3 s target are checked by hand with Lighthouse throttling;
  - a sample roll from `/images/web/photo1–8.jpg` stands in until the owner adds photos;
  - AC33 becomes "no photography code in other sections".

## Verification
- `npm run check`
- `npm run build && npm run test:e2e`
- A manual pass with `?tier=full|lite|still|2d`, with JS off, and with reduced motion.
- A Lighthouse run with 4× CPU and Slow 4G throttling.
- qa-tester checks against AC1 to AC34, then code-reviewer and a product-lead review.
