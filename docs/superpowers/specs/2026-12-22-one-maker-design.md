# One maker, different instruments: design

Status: approved by Ayush, 2026-12-22. Date: 2026-12-22.

## Intent
Someone who lands on the site (a recruiter first; also an engineer, an artist, a 3D animator, or Ayush's mum) should feel they are walking through things built by one careful person. Premium in the way Apple and Nothing are: few elements, real materials, precise motion.

**Goals**
- The watch looks as real as the camera on Digital Printouts.
- Every page keeps its own world, but moving between them feels continuous.
- Scrolling and animation feel smooth throughout.
- A recruiter can still find role, years, work, CV and contact quickly.

**Non-goals:** new pages, sections, sound or dependencies; new project copy; rebuilding the six-section homepage; restyling Archive or My Journey.

**Would make this a failure:** new links or buttons; scroll that is slowed, locked or snapped; a watch that is prettier but stutters; pages losing their character.

## Approaches
1. Same dark look everywhere. Connected, but erases each page's character.
2. **One maker, different instruments. Picked by Ayush, 2026-12-22.** Pages keep their worlds and share details and transitions.
3. One continuous 3D world. Most dramatic; needs a rebuild, loads slower, harder to skim.

## Decided by Ayush
- Watch finish: brushed dark steel with polished edges, closer to the camera. This replaces the earlier matte, bead-blasted finish.
- Archive and My Journey: align orange, header details and transitions only. Layout and fonts stay.
- Experience: 8 years is fine (see part 5).
- The watch is built first and shown to him before other pages change.
- Sonnet does the build.

## Part 1: the watch
Today every metal is rough (roughness about 0.45-0.75) under a generic room light at 0.2 strength.

- **Light:** reuse the camera page's softbox studio (`studio()` in `xe3.ts`). Move it to its own file so the homepage does not download the camera. Keep the existing key light for shadows.
- **Metal:** brushed dark steel for case and bezel, polished chamfers, brushed or striped bridges, polished screws, gears that differ slightly in tone. Highlights must move as the watch tilts.
- **Crystal:** a domed glass with a soft reflection. It lifts away with the dial. Use plain transparency, not three.js transmission, which adds a render pass. Numerals and time stay readable.
- **Jewels:** translucent-looking ruby with a polished setting, still clickable and still orange-red.
- **Shape:** smooth the inner bezel and barrel bridge. They look angular because large arcs share the low segment count used for small gear curves; raise it for large arcs only.
- **Dial:** a little depth: raised numerals or markers, a recessed screen, finer hands.
- **Lean:** the watch tilts a few degrees towards a mouse pointer and eases back, like the camera. Off for touch and reduced motion.
- **2D version:** retone the SVG clock to match, so the swap to 3D doesn't jump.
- **Lighter devices:** the lite tier gets the new light and colours, without shadows or the costliest materials.

Keep: gear maths and meshing, London time, battery, daily quote on the caseback, load assembly, jewel-to-project link.

## Part 2: homepage scroll
One clear watch moment per section; it holds still while you read (already how `explode()` works).

| Section | Moment |
| --- | --- |
| Clockwork | Whole watch, light sliding over the crystal |
| Engineer | Crystal and dial lift; the train is running |
| Mechanism | Layers separate cleanly, one thin label each |
| Work | Jewels rise; hovering a project lights its jewel |
| Run & Debug | Close on the glowing battery |
| Contact | Watch turns over; light rakes the engraving |

- **Mechanism:** remove the overlapping orange boxes round the watch parts. Use one leader line and label per layer, with no labels overlapping. Keep the four hobby modules.
- **Run & Debug:** section numbers must not sit on top of gears.
- **Left-edge label:** stop it wrapping onto itself.
- **Freeze:** one 167 ms frame was measured while scrolling. Find the cause before fixing it. First suspects: the caseback texture upload after assembly, and shader error checks, which the camera page turns off in production and the watch does not.

## Part 3: between pages
- One small shared stylesheet, imported by all six root layouts and the 404, turns on cross-document view transitions.
- The new page opens through a round iris from the centre, about 0.5 s. The AO mark holds its place where both pages have it.
- Existing links only. Moves between How Things Work topics are in-app and stay as they are.
- Archive already uses view transitions for its theme switch and turns off default animation for them. Page transitions need their own type so the two don't clash.
- Reduced motion: no transition. Unsupported browsers: a normal page load.

## Part 4: shared details
- **Orange:** `#F15A24` everywhere the brand orange is used (Archive, terminal and How Things Work use `#FE3602`). Darker text shades on light backgrounds stay, for contrast. The terminal's pixel-art map keeps its palette. My Journey's rust accent moves to a readable shade of the same hue.
- **Home link:** every existing link home that names it differently reads "← Home". Archive's "Current site →" stays, since it explains what Archive is.
- **Motion:** one easing curve and one set of short, medium and long durations.
- **Headers:** same height, edge spacing and AO mark position where a mark already exists. No header gains items.

## Part 5: experience
The first developer role began October 2018, so by December 2026 "8+ years building software" is accurate and leaves out the SEO job. Keep it, and My Journey's "~8 years". The terminal counts from the first job, so reword its line to "9 yrs 6 mo since my first job, Jun 2017". The two then no longer contradict each other.

## Constraints
- Project rules in `CLAUDE.md` hold: layers, 70-line route files, content in JSON, `--signal` only for what moves, state never by colour alone.
- Archive and My Journey markup stays element for element.
- Homepage still works with no JavaScript, no WebGL and reduced motion.
- No new dependencies. Homepage JavaScript grows by at most 30 KB uncompressed.
- Speed on this laptop at 1440x900: scrolling median 16.7 ms a frame, 95th percentile no worse than today (16.8 ms), and no frame over 50 ms once loaded.

## Checks
- `npm run check` and the full Playwright suite. Tests that assert old labels change with the labels. The Archive screenshot baseline is regenerated only after viewing the difference.
- Before and after screenshots of all six sections and every page, at 1440, 768 and 390 wide.
- The same scroll measurement, before and after.
- By Ayush: a real phone and Safari, which can't be tested here.

## Order
1. Watch (part 1) and the freeze. **Stop: Ayush looks.**
2. Homepage scroll (part 2).
3. Transitions, shared details and the experience line (parts 3-5).
4. Full checks.

## Left to the builder
Exact material values, lean angle, iris timing within about 0.1 s, label placement, file names.
