# Product brief: /photography/ ("The Darkroom")

The product-lead wrote this in PLAN mode. Owner decisions are folded in. Assumptions are marked [A].

## Problem and goal
`/archive/` is a résumé with an 8-photo gallery at the bottom, so the photos get buried. The goal is a new page, `/photography/`, where the photos are the whole point. It should feel like looking through a camera: a three.js camera and lens, a film strip for each roll, an aperture that opens and closes as you scroll, and an autofocus-point grid. It should be its own wing of the site, separate from the homepage and not a sub page, but it shares the site's type, colour and geometry.

## Audience
- Primary: possible clients and peers, who have 30 to 60 seconds. [A]
- Secondary: friends and curious visitors.
- Many arrive on mid-range phones. Some use a keyboard or a screen reader, prefer reduced motion, or have no WebGL.

## Scope
**Must have:**
- A new route group with its own layout and stylesheet.
- A "camera powers on" entry that can be skipped.
- Rolls shown as chapters, each a film strip.
- An aperture tied to scroll.
- An autofocus grid that locks onto a photo.
- 3D motion.
- A full-screen viewer that works by keyboard and touch.
- Decorative camera readouts labelled "illustrative".
- Links from the homepage to the page and back.
- Content kept in `src/lib/content/data/photography.json`.
- Versions that work without JS, with reduced motion and without WebGL.
- A responsive layout.
- No contact section.

**Later:** real EXIF data, deep links, downloads, sound, a map and filters.

**Out:** any change to `/archive/`, a contact or social section, a CMS, server-side image optimisation, made-up EXIF shown as fact, and autoplaying audio.

## User journeys
- **J1. First load:** the camera appears and the iris opens, with a skip control. The first photo is visible within the load budget.
- **J2. Scrolling:** the strip moves forward and the aperture follows the scroll. The autofocus locks onto the photo in view. Roll boundaries show the next roll's title and frame count. The page always shows "roll X of N, frame Y of M". A quiet ending links back home.
- **J3. Viewer:** click, tap or Enter opens it. Arrows and swipe move between photos, across rolls too. Esc or Close shuts it. Focus is trapped inside and comes back on close.
- **J4. Home:** a home link is always there. The back button works.

**Failure states:**
- No WebGL: the SVG camera shows instead.
- No JS: plain lists of photos.
- Reduced motion: still images only.
- An image fails to load: the space stays reserved, with a text label.
- Slow network: placeholders keep each frame's aspect ratio, and images load lazily.
- No rolls: an intentional empty state.
- A missing file: the build fails.
- Extreme aspect ratios: handled.

## Acceptance criteria

**Route and structure**
- **AC1:** It has its own layout and stylesheet. No CSS leaks in either direction.
- **AC2:** `/archive/` is unchanged.
- **AC3:** The homepage links to `/photography/`, and the page links back to `/`.
- **AC4:** It is visibly its own section.
- **AC5:** It shares the site's typography and palette.

**Content**
- **AC6:** All content comes from `photography.json`. Adding photos means editing the JSON and adding files, and the README explains how.
- **AC7:** A test fails when alt text is missing or a file is missing.
- **AC8:** With no rolls, the page shows an empty state.
- **AC9:** There is no contact content.

**Experience**
- **AC10:** Photos are as large as the screen allows, uncropped in the viewer, at their true aspect ratio.
- **AC11:** A three.js camera and lens, with an SVG fallback.
- **AC12:** The aperture opens and closes with scroll, and reverses when you scroll back.
- **AC13:** The autofocus lock is shown with a bracket shape, not only colour.
- **AC14:** Film strips have sprocket holes and frame numbers, with the roll title and frame count as text.
- **AC15:** "Roll X of N, frame Y of M" is shown as text.
- **AC16:** The entry can be skipped, and photos never wait on it.

**Viewer**
- **AC17:** Enter or click opens it. Arrows move between photos across rolls, Esc closes it, swipe works, and there is a visible Close button.
- **AC18:** Focus moves into the viewer, is trapped there, and comes back on close. The viewer is a labelled dialog.
- **AC19:** The page doesn't scroll while the viewer is open.

**Illustrative values**
- **AC20:** Readouts are labelled "illustrative". `--signal` marks only what is moving.
- **AC21:** No state is shown by colour alone.

**Accessibility**
- **AC22:** Everything works with a keyboard alone, and focus is always visible.
- **AC23:** Decorative graphics and the canvas are hidden from assistive technology, and photos have alt text.
- **AC24:** Contrast meets WCAG AA.
- **AC25:** With reduced motion, nothing moves with scroll and there is no 3D motion. Everything still works.

**Fallbacks**
- **AC26:** An end-to-end test covers the no-JS version.
- **AC27:** An end-to-end test covers the no-WebGL version.
- **AC28:** End-to-end tests cover reduced motion, no JS and no WebGL.

**Performance**
- **AC29:** Only the first frames load eagerly. Every image has its dimensions set, and CLS stays under 0.1.
- **AC30:** Image sizes are appropriate. (Reworded with the owner: one exported size, lazy loading, and at most 900 KB per file.)
- **AC31:** three.js loads only on this route, never delays the first photo, and pauses when off-screen.
- **AC32:** It runs smoothly on a mid-range phone, and low-power devices get the lighter version (checked by hand).
- **AC33:** No photography code appears in other sections (reworded).

**Quality**
- **AC34:** `npm run check` passes.

## Risks
- **Trust:** fake EXIF data would mislead visitors, so readouts are labelled "illustrative".
- **Privacy:** GPS data in photos would publish locations. The test blocks EXIF.
- **Rights:** photos of people need consent, and there are no downloads.
- **Performance:** large images are a cost, handled by lazy loading and the size cap.
- **Discoverability:** visitors arrive through the homepage link.
- **Consistency:** the page could drift from the rest of the site, so AC4 and AC5 are reviewed.
- **Motion sickness:** reduced motion is respected, and the page never hijacks scrolling.

## Open questions, resolved by the owner
- **Volume:** fewer than 40 photos, exported by the owner.
- **Orientation:** mixed.
- **Home link:** both the top-bar chip and "See the photos".
- **Low-power devices:** they get the SVG.
- **3D beyond the hero:** CSS 3D on the strips and the viewer.
- **Autofocus grid:** on screen throughout.
- **Image size:** one size.
- **Accepted:** on close, focus returns to the last photo shown; performance is checked by hand; a sample roll is used for now.
