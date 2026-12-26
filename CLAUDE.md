# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

Next.js 16 (App Router) + React 19, exported as a **static site** (`output: "export"`, `trailingSlash: true`) and deployed to GitHub Pages. No server features: no API routes, server actions, or runtime image optimisation.

## Commands

```
npm run dev          # http://localhost:3000
npm run check        # typecheck + lint + unit/architecture tests + build — what CI runs
npm run typecheck    # tsc --noEmit
npm run lint         # eslint .
npm test             # vitest run (src/**/*.test.ts only)
npx vitest run src/features/home/gears.test.ts   # single test file (add -t "name" for one test)
npm run build        # static export to out/
npm run preview      # serve out/ like GitHub Pages on :8124 (build first)
npm run test:e2e     # Playwright against out/ via the preview server (build first)
npx playwright test e2e/home.spec.ts             # single e2e spec
node scripts/look.mjs shots 1440 <dir>           # screenshot every page (also 768, 390); needs preview + GPU
node scripts/look.mjs scroll [home|printouts]    # frame times; run with nothing else running
```

Pushing to `main` runs `.github/workflows/deploy.yml` (`npm run check`, then publishes `out/`). Build output is never committed.

## Architecture

### Sections = route groups with their own root layouts

Each route group in `src/app/` has its own root layout and stylesheet, so styles never leak between sections and navigating between them is a full page load:

| Group | URL | Stylesheet |
| --- | --- | --- |
| `(home)` | `/` (mechanical-clock homepage, three.js scene) | `styles/home.css` |
| `(portfolio)` | `/archive/` (the older portfolio) | `styles/portfolio.css` |
| `(run-and-debug)` | `/run-and-debug/my-journey/` | `styles/portfolio.css` |
| `(how)` | `/run-and-debug/how-things-works/` (+ `topics/<slug>/`) | Tailwind v4 via `(how)/globals.css` |
| `(os)` | `/the-terminal/` | `styles/os.css` |
| `(digital-printouts)` | `/digital-printouts/` (photo collections as rolls of film, entered from a painted scroll; three.js camera under the hero shows a collection's cover in its lens) | `styles/digital-printouts.css` |

Every root layout and the 404 import `styles/shared.css` before their own stylesheet: the brand orange (`--brand`, `#F15A24`), motion tokens and the cross-document page transition. Archive's theme switch is also a view transition, so it sets a `theme-swap` class to keep the page transition out of it.

`app/global-not-found.tsx` is the 404 (experimental `globalNotFound`). The README's URL table predates `(home)`/`(os)`.

Portfolio and Run & Debug markup is kept element-for-element with the original site, because their CSS and ported scripts (`features/portfolio`, `features/run-and-debug`) target it.

### Layer rules (enforced by `src/architecture.test.ts`)

```
app -> templates -> features -> components -> lib
```

A layer may import from itself and layers to its right only (`app` may also import `styles`). Also enforced:
- Route files in `app/` (`page`, `layout`, `global-not-found`) must stay **≤ 70 lines** — put markup in `src/templates/<section>/`.
- Engine files (`features/*/*-engine.ts`, `*-types.ts`, `*-content.ts`, `*-scenarios.ts`) must not import React/Next/motion, touch `window`/`document`/`localStorage`, or use `Date.now`/`new Date`/`Math.random`/`performance.now`. They run in plain Node and are deterministic.

Use the `@/` alias for `src/`.

### Simulations ("How Things Work" topics)

Each topic in `src/features/<slug>/` is pure functions `action(state) -> frames`; each frame holds the full state after one transition.

```
*-engine.ts  ->  Timeline (lib/simulation)  ->  React views
```

- The engine decides what happened; views only draw a frame's state. Time is simulated.
- `useTimelineFrame` reads the timeline as an external store, so React renders once per frame; in-flight packets animate via `onProgress` without re-renders.
- Domain state lives in the Timeline (rewind = moving through saved frames); UI state in `useState`. No reducer/global store.
- Article prose is server-rendered; a provider (e.g. `RedisProvider`) shares one simulation between small client panels inside it.

**Adding a topic** (tests fail if these disagree):
1. Entry in `src/lib/content/data/topics.json` + a drawing in `components/topics/TopicPreview.tsx`.
2. `features/<slug>/<slug>-engine.ts` with tests, then `<slug>-content.ts` with `describe(frame)` narrating from frame state, then views.
3. `templates/how/topics/<Slug>Article.tsx` and its route `app/(how)/run-and-debug/how-things-works/topics/<slug>/page.tsx` (copy a neighbour; a coming-soon topic omits `Article`). One route per topic keeps other topics' code out of its bundle: don't merge them behind `[slug]` or a `dynamic()` registry. Set `status: "published"` with learning objectives. Plate rows must fill twelve columns.

`src/lib/content/index.ts` is already async so an API could replace the local modules later.

### Homepage (`features/home`)

Pure, tested helpers (`gears`, `dial`, `engrave`, `stage`, `tier`, `london-time`, `quotes`) feed the clock/scene components. The layout's inline pre-paint script sets `js` / `js-anim` / `boot` classes; the page must still work with no JS, reduced motion, and no WebGL (each has its own e2e spec).

### Content is data

Site content lives in `src/lib/content/data/*.json` (see README "Editing content"). Change copy there, not in JSX; `*word*` plus `components/ui/rich.tsx` handles emphasis. A backend is meant to replace these files later.

## House rules (from README)

- `--signal` marks what's moving, and nothing else.
- Never show state by colour alone: pair it with a glyph, a pattern or text.
- State a model's assumptions on the page, and label invented numbers as illustrative.
- In the Tailwind section, don't name a component class after a utility (`block`, `hidden`, `flex`): the utility wins.

## Feature workflow

`.claude/skills/feature-team` (user-invoked `/feature-team`) runs product-lead → tech-architect → implement → qa-tester → code-reviewer, saving every output in `docs/features/<feature-slug>/`. Don't commit, push or deploy unless asked.
