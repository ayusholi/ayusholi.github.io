# ayusholi.com.np

One Next.js application, exported as a static site:

| URL | Section |
| --- | --- |
| `/` | Portfolio |
| `/run-and-debug/my-journey/` | Run & Debug |
| `/run-and-debug/how-things-works/` | How Things Work: interactive simulations |

    npm install
    npm run dev       # http://localhost:3000
    npm run check     # types, lint, unit and architecture tests, production build
    npm run preview   # serve the built site from out/ on :8124
    npm run test:e2e  # browser journeys against the built site (build first)

## Layout

```
src/
  app/          routing only: routes, metadata, layouts. Pages here stay under 70 lines
  templates/    one page's markup each, composed from the layers below
    portfolio/  run-and-debug/  how/ (home, topic pages, 404)
  features/     interactive behaviour, one folder each
    redis/  kafka/            simulation engines and their views
    portfolio/  run-and-debug/    the original page scripts, ported and typed
  components/   reusable presentation with no domain knowledge
  lib/          content catalogue, simulation runtime, fonts, site constants
  styles/       shared.css (every page), then one stylesheet per section
                (publication.css is the Tailwind layer)
public/         served as-is: images/, favicon, redirects for old URLs
source-images/  full-size originals. Not served; images/web are the resized copies
docs/reference/ reference material
e2e/            Playwright journeys
scripts/        the preview server, look.mjs and camera-still.mjs
.github/        the deploy workflow
```

Dependencies only point down, and `src/architecture.test.ts` enforces it:

    app -> templates -> features -> components -> lib

A layer may import from itself and from anything to its right. Engines
(`*-engine.ts`, `*-types.ts`, `*-content.ts`, `*-scenarios.ts`) also can't import
React or Next, touch the DOM, or read the real clock, so they run in plain Node.

Each section has its own root layout, so styles never cross: the portfolio and
Run & Debug load `portfolio.css` and no Tailwind. Moving between sections is a full page
load. Portfolio and Run & Debug markup is kept element for element, because their CSS
and scripts target it.

`styles/shared.css` is what the sections have in common, and every root layout imports it first:
the brand orange (`--brand`, `#F15A24`), the easing curve and durations, and the page transition
(the next page opens through a circle; none with reduced motion or in browsers without support).
Archive's theme switch is a view transition too, and sets a `theme-swap` class to keep the two apart.

To compare design changes, build, run `npm run preview`, then (needs a GPU):

    node scripts/look.mjs shots 1440 <dir>   # every page; also 768 and 390
    node scripts/look.mjs scroll             # frame times; run with nothing else running

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which runs `npm run check` and
publishes `out/` to GitHub Pages. Build output is never committed.

**One-time setup:** in the repo's Settings > Pages, set Source to "GitHub Actions".
Until that's done the site keeps serving the old branch contents.

## How the simulations work

A simulation is pure functions: `action(state) -> frames`. Each frame holds the
full state after one transition, plus anything that moved during it.

    *-engine.ts  ->  Timeline (lib/simulation)  ->  React views
    no React         play, pause, step, speed       draw one frame's state

- **The engine decides what happened.** Views can't disagree with it, because
  they only draw a frame's state. Time is simulated, so runs are deterministic.
- **React renders once per frame.** `useTimelineFrame` reads the timeline as an
  external store. Packets moving between frames bypass React (`onProgress`), so
  60fps animation causes no re-renders.
- **Domain state lives in the Timeline; UI state in `useState`.** Rewinding is
  moving through saved frames, which is why there's no reducer or global store.
- **Prose is server-rendered.** A provider (`RedisProvider`) shares one simulation
  between small client panels placed inside a server-rendered article.

Tailwind utilities override the component layer. Avoid naming a component class
after a utility (`block`, `hidden`, `flex`): the utility wins.

## Editing content

Content is JSON in `src/lib/content/data/`; components only lay it out.

| File | What it holds |
| --- | --- |
| `site.json` | name, emails, GitHub, LinkedIn, CV, publication name |
| `home.json` | homepage copy |
| `work.json` | selected work and the stack parts (`{"client": id}` reads a project from `os.json`) |
| `os.json` | the terminal: career, projects, technologies, log, products |
| `archive.json` | `/archive/` |
| `journey.json` | `/run-and-debug/my-journey/` |
| `topics.json`, `collections.json` | the How Things Work catalogue (validated at build) |
| `quotes.json` | the watch's daily film quote |
| `digital-printouts.json` | `/digital-printouts/`: the collections (`rolls`) and their photos (`frames`), and the words for the hero, the camera and the end (validated by tests) |

In `archive.json` and `journey.json`, `*word*` marks emphasis; HTML is not interpreted.
Page titles and meta descriptions are still in each `app/` layout, and simulation
narration and article prose stay with their code.

A backend can replace these files by writing the same shapes before `npm run build`.
Whatever goes into the build is public, so never put private fields in them.

## Adding photos

The camera under the hero is `public/images/assets/camera-still.webp` until the live 3D one is ready, and for good without WebGL. After changing the model
(`features/digital-printouts/scene/xe3.ts`, or its light in `features/home/scene/studio.ts`), take it again: `npm run build && npm run preview`, then
`node scripts/camera-still.mjs`.

Photos live in `public/images/digital-printouts/` and are listed, collection by collection (`rolls`), in
`src/lib/content/data/digital-printouts.json`. Each collection is a drawing on the hero's scroll, a canister to load into the camera, and a film of photos.
Collections hold one kind of picture (mountains, skies, night streets...), in the order listed, by title only: no dates or counts on the page.
Camera originals stay out of git: `public/images/New photoshoots/` is ignored, as some of them carry GPS.

1. Export a web copy: JPEG, about 2400 px on the long edge, under 900 KB,
   with all metadata removed. Camera files carry EXIF, and that can include where
   the photo was taken. Use lowercase file names with no spaces.
2. Put the file in `public/images/digital-printouts/`.
3. Add it to a collection's `frames` in `digital-printouts.json`:
   `{ "src": "/images/digital-printouts/name.jpg", "alt": "What the photo shows", "width": 2400, "height": 1600 }`.
   You can add an optional `caption` to a photo or a collection. A new collection also needs a `mark` (its drawing, from
   `features/digital-printouts/marks.ts`) and a `cover`: the photo the camera's lens shows, counting from 1, and optionally
   the crop's centre (`"focus": "50% 20%"`). Each drawing has one place on the scroll (`painting.ts`), so no two collections share a `mark`.
4. Run `node scripts/photos.mjs`. It makes the small copies the film and the lens show.
5. Run `npm test`. It fails, naming the photo, if a file or its small copy is missing, the alt
   text is empty, the size in the JSON doesn't match the file, the file is over
   900 KB, or the file still has EXIF, XMP or IPTC metadata.

## Adding a topic

1. Add its entry in `src/lib/content/data/topics.json`, a drawing in
   `components/topics/TopicPreview.tsx`, and its route
   `src/app/(how)/run-and-debug/how-things-works/topics/<slug>/page.tsx` (copy a
   neighbour). Without `Article`, the page reads "On the drawing board".
2. Write `src/features/<slug>/<slug>-engine.ts` with tests. Start here: if the
   model is wrong, nothing else matters.
3. Add `<slug>-content.ts`, with a `describe(frame)` that narrates from the frame's
   state, then the views (`SystemDiagram` suits node graphs, plain components the rest).
4. Write the page template in `src/templates/how/topics/<Slug>Article.tsx`, and pass it
   as `Article` in the topic's route. Then set `status: "published"` with learning
   objectives. The tests fail if these disagree, or if a plate row doesn't fill twelve columns.

## House rules

- `--signal` marks what's moving, and nothing else.
- Never show state by colour alone: pair it with a glyph, a pattern or text.
- State a model's assumptions on the page, and label invented numbers as illustrative.

## Deliberate simplifications

Each topic's "Fine print" section lists them for readers. Redis: one app, one node,
one Postgres, and a clock that moves only when told. Kafka: one group, no
replication, ticks instead of time, a small hash, range assignment, stop-the-world
rebalancing.

## For the backend phase

`src/lib/content/index.ts` is already async, so an API can replace the local modules
there. A server-side feature means removing `output: "export"` from `next.config.ts`
and moving off GitHub Pages.
