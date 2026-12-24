# Ink and Paper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the 3D watch and camera into matte, monochrome objects, and give both pages Severance's light, switch, numbers and servo motion.

**Architecture:** The shared `studio()` light and each scene's materials change first, with the flat versions retoned to match. The dolly zoom is a pure function of time and scroll in `stage.ts` that the camera scene applies. The number field is one canvas with a pure layout module beside it.

**Tech Stack:** Next.js 16 static export, React 19, three.js 0.187, GSAP, plain CSS, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-24-ink-and-paper-design.md`

## Global Constraints

- Ink `#0F1211`, graphite `#363938`, ash `#7D807B`, paper `#D9D8CF`, text `#E9E8E1`, brand orange `#F15A24` (`--brand`).
- No lit watch or camera material has `metalness` above 0, `clearcoat` or `anisotropy`; `roughness` is at least 0.75. Exceptions: the camera's lens elements and the watch's `crystal`.
- Orange only on what moves, the battery, jewels, main buttons and existing text accents.
- Green only in Digital Printouts' light mode. Photos in the rolls keep their colour.
- Text contrast at least 4.5:1 in both modes. No text over the disc's edge, the floor's edge or a digit.
- No new dependencies, links, buttons or pages. No Lumon name, logo or artwork.
- Layers: `app -> templates -> features -> components -> lib`; only `app` imports `styles`. Route files stay at 70 lines or fewer.
- Both pages work with no JavaScript, no WebGL, and reduced motion.
- Homepage JavaScript grows by at most 10 KB uncompressed; the 3D chunk stays under 250 KB gzip.
- Scroll timing is no slower than the baseline the controller recorded.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next code. For three.js, trust `node_modules/three/src`.
- Work on `feat/ink-and-paper`. Commit there. Never push, merge or deploy.
- **Fast checks**, run together: `npm run typecheck & a=$!; npm run lint & b=$!; npm test & c=$!; wait $a && wait $b && wait $c`. Then `npm run build` alone, because browser tests read `out/`. Run only the Playwright specs a task names, with `--workers=3`. Stop only processes you started, by id.
- Look at your work: `node scripts/look.mjs shots <1440|768|390> <dir>` with the preview server running, then open the images. A visual step is done only when you have seen it.

## Review Focus

1. Pressing Flash again before the switch ends: the lens must not jump, and the theme must end where the presses say. (Task 3)
2. Small laptops (1280x720, 1024x768) in light mode: no roll name crosses the edge of the green floor. (Task 3)
3. Flash pressed when the hero is scrolled away, or half way through the lens: the theme changes and the camera never clips through itself. (Task 3)
4. Clicking a link, a jewel or selecting text near the digits: nothing is collected and the click does its own job. (Task 4)
5. The day's longest quote on the lighter, flat caseback: still readable at 390 wide. (Task 1)

## Files

| File | Change |
| --- | --- |
| `src/features/home/scene/studio.ts`, `materials.ts` (+ test), `parts.ts`, `movement.ts` | Even light, matte finishes, ash rings, wound arc |
| `src/features/home/engrave.ts`, `MechanicalClock.tsx`, `src/styles/home.css` | Flat caseback, 2D watch, colours |
| `src/features/digital-printouts/scene/xe3.ts`, `scene/camera.ts` | Ink camera, waves, dolly zoom |
| `src/features/digital-printouts/Shashin.tsx` | New: 写真 as outlines |
| `src/features/digital-printouts/stage.ts` (+ test) | `heroFov()`, `holdSize()`, `discScale()` |
| `src/features/digital-printouts/FStopMeter.tsx` | New: needle meter |
| `src/features/home/numbers.ts` (+ test), `number-field.ts` | New: digit layout; canvas and collecting |
| `src/features/home/stage.ts` (+ test) | `servo()` |
| Both templates, both stylesheets, both layouts' `themeColor`, `camera-still.webp` | Composition and colour |

---

### Task 1: Matte watch

**Files:** Modify `scene/studio.ts`, `scene/materials.ts`, `scene/materials.test.ts`, `scene/parts.ts`, `scene/movement.ts`, `engrave.ts`, `MechanicalClock.tsx` (all in `src/features/home/`), `src/styles/home.css`, `src/app/(home)/layout.tsx`.

**Interfaces:** Produces `studio(): Scene` (same signature, even light), `materials(tier: Tier)` with the same keys except `neon`, renamed `ring`.

- [ ] **Step 1: Rewrite `materials.test.ts`.**

```ts
const LIT = Object.entries(materials("full")).filter(([k, m]) => m instanceof MeshStandardMaterial && k !== "crystal");
test.each(LIT)("%s is matte", (_, m) => {
  expect(m).not.toBeInstanceOf(MeshPhysicalMaterial);
  expect((m as MeshStandardMaterial).metalness).toBe(0);
  expect((m as MeshStandardMaterial).roughness).toBeGreaterThanOrEqual(0.75);
});
test("orange is for the second hand; the rings are ash", () => {
  const m = materials("full");
  expect(m.accent.color.getHexString()).toBe("f15a24");
  expect(m.ring.color.getHexString()).toBe("7d807b");
});
```

- [ ] **Step 2:** `npx vitest run src/features/home/scene/materials.test.ts`. Expected: FAIL (metalness, `ring` undefined).
- [ ] **Step 3: Materials.** Everything becomes `MeshStandardMaterial`; delete the physical-material wrapper, the `metal` helper and any parameter this leaves unused, plus the `MeshPhysicalMaterial` branch in `movement.ts`. Starting values, roughness 0.85 to 0.95: `kase #3a3d3c`, `bezel #262928`, `chamfer #5b5f5c`, `bridge #4b4f4d`, `polished #c9c9c1`, `frosted #7d807b`, `rotor #565a57`, `setting #e2e1d8`, `handSteel #dfe2e4`, `back` white with `envMapIntensity: 1.1`, `jewel` roughness 0.75. `crystal.envMapIntensity: 0.05`. Keep every comment that still holds true and correct those that don't. In `parts.ts` the battery's two inline materials get metalness 0, roughness 0.9.
- [ ] **Step 4: Light.** `studio()`: box `#2b2d2e`; one 34x26 ceiling plane at (-2, 18, 6), power 2.6, `#f6f8fa`; one 14x24 fill at (-18, 3, 6), power 1.1, `#f0f3f6`. In `movement.ts` the key and back lights become `#f8f9fa`, back at 0.8.
- [ ] **Step 5: Rings and diagram.** Both `neonRing`s use `m.ring`. The diagram's boxes, fills and leaders use ash; its number tags stay orange text.
- [ ] **Step 6: Dial, bridges, caseback.** Dial gradient `#141716` to `#101312`. Remove the bridges' stripe texture and `stripes()`. In `drawCaseback`: base gradient `#8d8e8d`, `#858685`, `#7a7b7a`; delete the Geneva stripes; keep the ring, notches and engraving; fix the doc comment.
- [ ] **Step 7: Page and 2D watch.** `home.css` tokens: `--bg #0F1211`, `--deep #0A0C0B`, `--ink #E9E8E1`, `--steel #343837`, `--line #232726`; `themeColor` `#0F1211`. In `MechanicalClock.tsx` and its CSS, flatten `ck-ring`, `ck-edge` and `ck-face` to the matte greys, so no highlight remains and the swap to 3D doesn't jump. Replace stale steel or polish comments.
- [ ] **Step 8: Look.** Build, preview, then `shots` at 1440 and 390, and open the six home images at each width. Expected: no bright streaks or striped metal, gears distinct from plates, and the quote readable. Also check the longest quote in `quotes.ts` by its text length on the caseback at 390 (temporarily, not committed), and `/?tier=2d`.
- [ ] **Step 9:** Fast checks, build, `npx playwright test e2e/home.spec.ts e2e/home-nowebgl.spec.ts e2e/home-fallback.spec.ts e2e/iris-scene.spec.ts --workers=3`. Expected: all pass.
- [ ] **Step 10: Commit** `make the watch matte, under one even light`.

---

### Task 2: Ink camera, paper disc

**Files:** Modify `src/features/digital-printouts/scene/xe3.ts`, `scene/camera.ts`, `CameraPoster.tsx` if its comments go stale, `src/templates/digital-printouts/DigitalPrintoutsPage.tsx`, `src/styles/digital-printouts.css`, `src/app/(digital-printouts)/layout.tsx`, `public/images/assets/camera-still.webp`, `e2e/digital-printouts.spec.ts`. Create `src/features/digital-printouts/Shashin.tsx`.

**Interfaces:** Consumes the even `studio()`. Produces the disc as `.stage::before`, scaled by the CSS variable `--k` (default 1) read from `.stage`, for Task 3.

- [ ] **Step 1: Failing browser test** in `e2e/digital-printouts.spec.ts`, at 1440x900, 1280x720, 768x1024 and 390x844: the disc's box (computed from `getComputedStyle(stage, "::before")` and the stage's box) does not meet `.bar`, `.quote` or `.hero__copy`; `.hero .part--float` has count 0; `.shashin` is `aria-hidden="true"`. Run it. Expected: FAIL.
- [ ] **Step 2: Materials in `xe3.ts`.** All metalness 0 except the lens elements. Body `#4a4d4c`, machined parts `#5c605e`, covering `#363938`, barrel `#333635`, blades `#3a3d3c`, roughness 0.9 to 0.96. Dial faces flat `#5c605e` with `#d9d8cf` figures and an orange A; delete the `spun` tool marks. Lettering on the body `#d9d8cf`. Elements: tints `#dfe6e0`, `#cfd8d2`, `#bfd0c6`, strengths 0.35, 0.35, 0.4, roughness 0.3. AF lamp and flash parts also reach 0.75 or more. In `camera.ts` the sun becomes `#f6f8f3` at 1.7.
- [ ] **Step 3: Waves.** Replace the leather height map with seigaiha: a 512 px tile, scale radius R = 64, rows 32 px apart, odd rows shifted by R, drawn top to bottom so later rows cover earlier ones; each scale a white disc with dark rings at 0.94, 0.68, 0.42 and 0.16 R, line width 9. It must tile without a seam. `repeat` 0.62, `bumpScale` 3. The grip takes the waves on its face only: pass its mesh `[covering, plain]`, since `ExtrudeGeometry` puts caps in group 0 and sides and bevel in group 1.
- [ ] **Step 4: `Shashin.tsx`.** An `aria-hidden` element, class `shashin`, vertical at the hero's left gutter under the header: an SVG of the two characters, one above the other, then `Shashin / photograph` in the page's mono style. Fill `currentColor`, 1000-unit em, y up, so flip with `transform="matrix(1 0 0 -1 0 880)"`. Comment: outlines from Noto Sans CJK JP, SIL Open Font License. Paths:
  - 写 `M78 786V567H153V716H846V567H924V786ZM300 708C277 582 240 411 210 309L286 302L295 336H685L672 217H55V148H662C648 61 632 16 612 -1C600 -11 587 -13 564 -13C539 -13 471 -12 401 -6C415 -26 425 -56 427 -77C492 -81 556 -82 590 -80C627 -78 651 -70 674 -47C701 -21 721 34 738 148H948V217H747C752 261 757 311 762 368C764 379 765 403 765 403H311L339 523H777V589H353L375 701Z`
  - 真 `M593 42C705 2 819 -47 888 -82L951 -31C876 4 753 52 642 90ZM57 171V107H945V171ZM280 462H736V395H280ZM280 347H736V279H280ZM280 575H736V510H280ZM346 88C282 46 157 -2 57 -29C73 -43 96 -67 108 -82C207 -54 333 -4 412 45ZM207 626V230H812V626H537V692H920V756H537V841H459V756H85V692H459V626Z`
  Hide it at 820 px and below, or wherever it would meet the camera.
- [ ] **Step 5: Composition.** Remove both `part--float` uses and their CSS. Tokens, dark: `--bg #0F1211`, `--ink #E9E8E1`, `--line #232726`, `--scrim 15, 18, 17`, `--photo-dim: grayscale(1) brightness(.22) contrast(.9)`; `themeColor` `#0F1211`. The disc: `width: min(74%, 520px)`, round, `translate: -34% -56%`, `#D9D8CF`, `scale: var(--k, 1)`; shrink it where the test needs. `.quote` loses its panel background. The 2D drawing must stay readable over the disc: fill its body with ink instead of the scrim.
- [ ] **Step 6: Still picture.** Build, preview, then `node scripts/camera-still.mjs`, and build again. Compare the loading still with the live camera: same place, size and tone.
- [ ] **Step 7: Look** at 1440, 768 and 390, plus `?tier=2d` and light mode (it must stay readable; Task 3 finishes it).
- [ ] **Step 8:** Fast checks, build, `npx playwright test e2e/digital-printouts.spec.ts e2e/digital-printouts-nowebgl.spec.ts --workers=3`. The theme test's expected colours change only with the tokens. Expected: all pass.
- [ ] **Step 9: Commit** `make the camera ink black, on a paper disc`.

**The controller stops here and shows Ayush.**

---

### Task 3: The white room and the switch

**Files:** Modify `src/features/digital-printouts/stage.ts`, `stage.test.ts`, `scene/camera.ts`, `PhotoEffects.tsx`, the Digital Printouts template and stylesheet, `e2e/digital-printouts.spec.ts`.

**Interfaces:** Produces, in `stage.ts`:

```ts
export const SWITCH_MS = 950;
/** Vertical angle of view: 30° at rest, 50° at the end of the scroll, up to 82° half way through the switch. */
export function heroFov(dolly: number, sinceFlash: number, from?: number): number;
/** The distance at which a plane `held` units forward keeps the size it has at `dist` and 30°. */
export function holdSize(dist: number, held: number, fov: number): number;
/** How big the disc, 9 units behind the camera, looks at `fov`: 1 at 30°. */
export function discScale(fov: number): number;
```

- [ ] **Step 1: Failing unit tests.**

```ts
test("the lens rests at 30°, widens for the switch, and comes back", () => {
  expect(heroFov(0, Infinity)).toBe(30);
  expect(heroFov(0, 0)).toBeCloseTo(30);
  expect(heroFov(0, SWITCH_MS / 2)).toBeCloseTo(82);
  expect(heroFov(0, SWITCH_MS)).toBeCloseTo(30);
  expect(heroFov(1, SWITCH_MS / 2)).toBeCloseTo(50); // through the lens: no switch, it would clip
  expect(heroFov(0, 0, 70)).toBeCloseTo(70); // pressed again half way: carries on from there
});
test("the held plane keeps its size", () => {
  const size = (d: number, fov: number) => 1 / ((d - 1) * Math.tan((fov * Math.PI) / 360));
  for (const fov of [30, 50, 82]) expect(size(holdSize(18, 1, fov), fov)).toBeCloseTo(size(18, 30));
});
test("the disc shrinks as the lens widens", () => {
  expect(discScale(30)).toBe(1);
  expect(discScale(82)).toBeGreaterThan(0.4);
  expect(discScale(82)).toBeLessThan(0.7);
});
```

- [ ] **Step 2:** Run them. Expected: FAIL. Implement: ease each half with `smoother`; the switch's reach is multiplied by `1 - dolly`; `discScale = (18c + 9c) / (18c + 9 tan(fov/2))` with `c = tan 15°`. Run. Expected: PASS.
- [ ] **Step 3: Camera.** `pose()` in `camera.ts` applies `heroFov` and `holdSize` with `held = 1 + 1.3 * dolly` (the glass, 2.3, at the end), and never comes nearer than 0.4 in front of the glass. The view offset and framing stay. `fov` joins the draw key, `--k` is written on `.stage` only when it changes, and `flash()` starts from the current angle. The still tier stays at 30°.
- [ ] **Step 4: Page.** In `fire()`, swap the theme at `SWITCH_MS / 2`; the bulb still peaks at that moment. Two quick presses toggle twice. Reduced motion swaps at once, as now.
- [ ] **Step 5: Failing browser tests.** (a) Pressing Flash twice within 300 ms ends in the starting theme with the disc at scale 1. (b) Pressed when scrolled to the rolls, the theme changes with no page error. (c) In light mode at 1440x900, 1280x720, 1024x768 and 390x844, no `.index__link`, `.hero__lede` or `.hero__title` box crosses the floor's top edge or lies on it, and `.quote` lies wholly on the floor where both show. (d) Reduced motion: the theme changes and `--k` stays 1.
- [ ] **Step 6: Room.** Light tokens: `--bg #E3E6E4`, `--ink #131616`, `--soft #2B302E`, `--grey-text #4F5551`, `--line #B9BDB7`, `--raised #ECEEE9`, `--shadow #A9ADA7`, `--lcd-bg #D3D6D0`, `--scrim 227, 230, 228`; the disc `#F8FAF9`. In light mode the hero's dim photo and its scrim are hidden; the photo that opens inside the iris is not.
  - **Floor:** anchored to the quote (`.quote::before`, `#36503F` to `#2C4335`, from 12 px above the quote to the hero's bottom), so the quote always lies on it. Quote text `#EEF0EA`, buttons with a light border. Full width at 1200x860 and larger; otherwise it stops at the column gap. No floor at 820 px and below, where the quote is hidden.
  - **Ceiling:** one `aria-hidden` element: white panels with `#C3C8C5` joints, `perspective(calc(260px + 700px * var(--k, 1))) rotateX(-84deg)` about its top edge, fading into the wall behind the header. It must read `--k`, so place it inside the element that carries it, or write `--k` on `.hero`.
- [ ] **Step 7: Look** at both themes at 1440, 768, 390 and 1280x720, and at the middle of the switch.
- [ ] **Step 8:** Fast checks, build, both Digital Printouts specs and `e2e/transitions.spec.ts`. Update the light background the theme test expects to `rgb(227, 230, 228)`. Expected: all pass.
- [ ] **Step 9: Commit** `turn the flash into the switch, between a dark room and a white one`.

---

### Task 4: The numbers

**Files:** Create `src/features/home/numbers.ts`, `numbers.test.ts`, `number-field.ts`. Modify `src/templates/home/HomePage.tsx`, `src/styles/home.css`, `HomeEffects.tsx`, `ClockHands.tsx`, `motion.ts`, `dial.ts`, `MechanicalClock.tsx`, `scene/parts.ts`, `scene/movement.ts`, `e2e/home.spec.ts`.

**Interfaces:** Produces:

```ts
// numbers.ts, pure
export type Digit = { x: number; y: number; n: number; phase: number };
export function digitGrid(w: number, h: number, seed?: number): Digit[]; // 44 x 40 px apart, the same every time
export const swell = (dx: number, dy: number) => number; // 1 at the pointer, under 0.02 from 190 px
export function nearestDigits(ds: Digit[], x: number, y: number, count?: number): number[]; // 6 indices
export const wound = (steps: number) => number; // 0..1, full at 8, never more
// number-field.ts
export function startNumbers(o: { canvas: HTMLCanvasElement; progress: () => number; calm: boolean; onWind: (k: number) => void }): { destroy(): void };
```

- [ ] **Step 1: Failing unit tests:** the grid is identical for the same size, spaced 44 by 40, digits 0 to 9; `swell(0, 0)` is 1 and `swell(190, 0)` is under 0.02; `nearestDigits` returns the six closest, nearest first; `wound(0)` 0, `wound(4)` 0.5, `wound(8)` and `wound(20)` 1. Run (FAIL), implement, run (PASS).
- [ ] **Step 2: Canvas.** It replaces `.chrome__grid` and `.chrome__time` in the template; delete their CSS, the `[data-london-hm]` updates and the GSAP drift. Each digit wanders 2.5 px, grows from 15 to about 35 px and shivers up to 3 px with `swell`. Draw from a pre-rendered strip of the ten digits, not `fillText` for each one. It draws only while `progress() < 0.1`, the tab is visible and motion is allowed; opacity falls to 0 by 0.1. `calm` draws one still frame and collects nothing.
- [ ] **Step 3: Clear of text.** From 1024 px, a mask from 41% to 58% of the width keeps digits right of the words, and they stop short of the header row and the round nav. Below 1024 px they show only around the watch, above the name.
- [ ] **Step 4: Collecting.** A primary click on the first screen, inside the field, whose target is not inside `a, button, summary, input, select, textarea, [tabindex]` and with no text selected, sends the six nearest digits to the centre of `.clock__readout` in 520 ms, in orange, then calls `onWind`. New digits fade in.
- [ ] **Step 5: Power reserve.** The dial's fixed orange arc becomes a drawn one: 30° at rest, as now, growing anticlockwise to 120° at `wound` 1. In 3D it is a flat ring segment just above the dial that lifts with it, set by a new `wind(k: number)` on the scene handle; in 2D it is the SVG path. The painted arc leaves the dial texture. Both tiers match at rest, and a scene that mounts later takes the current value.
- [ ] **Step 6: Failing then passing browser tests:** (a) a click on empty space beside the watch winds it (`data-wound` on `.stage`); (b) clicking "See the work" navigates and winds nothing; (c) at 1440x900, 1280x720 and 390x844 no visible digit lies on a text box of the hero, header or nav (expose digit boxes through a test hook, like `data-labels`); (d) at the second section the canvas is not drawing; (e) with reduced motion a click winds nothing.
- [ ] **Step 7: Look** at 1440, 768 and 390, then fast checks, build and the home specs. Expected: all pass.
- [ ] **Step 8: Commit** `set a field of numbers behind the watch`.

---

### Task 5: Servo motion and the needle

**Files:** Modify `src/features/home/stage.ts`, `stage.test.ts`, `src/features/digital-printouts/scene/camera.ts`, `PhotoEffects.tsx`, the Digital Printouts template and stylesheet, `e2e/digital-printouts.spec.ts`. Create `src/features/digital-printouts/FStopMeter.tsx`.

**Interfaces:** Produces `servo(t: number, start = 0.1, stop = 0.03): number` in `stage.ts`.

- [ ] **Step 1: Failing unit tests:** `servo(0)` is 0 and `servo(1)` is 1; it never decreases over 100 steps; between 0.2 and 0.9 every step is equal to 6 decimals. Run (FAIL). Implement as a trapezoid of speed: with `v = 1 / (1 - start / 2 - stop / 2)`, `v t² / 2start`, then `v (t - start / 2)`, then `1 - v (1 - t)² / 2stop`. Run (PASS).
- [ ] **Step 2: Watch.** `explode()` uses `servo(x, 0.12, 0.12)` in place of `smoother` for every channel. The existing `explode` tests stay unchanged and pass. `smoother` keeps its other uses.
- [ ] **Step 3: Camera dials.** `shutter`, `ev` and the flash's hinge move at constant speed: one dial step takes 60 ms, the hinge 140 ms. The scroll's own easing stays.
- [ ] **Step 4: `FStopMeter`.** An `aria-hidden` SVG, about 60 by 30 px in the 40 px bar, in place of the small iris: an arc with a tick for each of `STOPS`, a needle with class `meter__needle` in `--signal`, and a hub. The controller sets `rotate` from the lens opening, and CSS moves it with `transition: rotate 200ms linear`. The number stays beside it. Remove the small iris's code and CSS.
- [ ] **Step 5: Browser test:** the needle's angle differs between the top of the page and an opener, and the f-number text agrees. Keep the "Aperture is illustrative" note.
- [ ] **Step 6: Look,** then fast checks, build, both Digital Printouts specs and `e2e/home.spec.ts`. Expected: all pass.
- [ ] **Step 7: Commit** `move the machines like servos, and read the f-stop off a needle`.

---

### Task 6: Full checks

**Files:** Modify `README.md` and `CLAUDE.md` only where they now describe something untrue.

- [ ] **Step 1:** `npm run check`, then the whole Playwright suite. Expected: all pass. The Archive screenshot must not change.
- [ ] **Step 2:** `shots` at 1440, 768 and 390 in parallel. Every page outside the two changed ones matches the images from before.
- [ ] **Step 3:** `node scripts/look.mjs scroll`, alone. Median and p95 no worse than the baseline by more than 0.5 ms, no new frame over 50 ms, homepage JavaScript within 10 KB.
- [ ] **Step 4:** Regenerate the camera still if the resting camera changed after Task 2.
- [ ] **Step 5: Commit** `describe the matte finish and the switch`.
