# plan-v3.md: delta on plan-v2 (change request 3)

Source: tech-architect; saved by coordinator, condensed. Governs over plan-v2 where they differ; plan-v2 §1–3, §5–9, §11, §18 still apply.

## 0. Facts
- stage.ts hard-codes 5 stages (round(p*4), seg = p*4−i, smoothstep, no dwell); Pose has crownPull/recede; still snaps to stageOf/4; intro plays p .9→0 (mid-flip with 6 stages → must change).
- HomeEffects/HomePage hard-code "/ 05", "of 5", five SECTIONS, DETENT 60−30i; bezel CSS maps --p over 120° (count-independent).
- Renderer: MSAA only on full; dial texture 1024² (512 lite), anisotropy 4, magnified ~2× at DPR 2 → soft; no bevels (soft teeth, no highlight edges); ACES + no shadows → grey-on-grey; per-frame lerp .15 is frame-rate dependent and creeps (sub-pixel crawl) on top of Lenis.
- Bug at stage 03: jewels don't follow spreading arbors; train bridge edge-on reads as a black line; radial per-gear spread breaks meshes.
- MOVEMENT is wheel-to-wheel, no pinions (centre 80 s, fourth 60 s, escape 25 s); plate r 404, module 6, tooth depth 12.
- GATE-3D PNGs are DPR 1; AC54 needs DPR-2 baselines (V3-0).
- Old Run & Debug: PortfolioPage.tsx L511–525; Contact L528–541; archive email stays hello@ayush.oli.com.np (frozen). copy-email at portfolio-effects.ts L274–303; robot IIFE playground.ts L328 unguarded.

## 1. Approach
Keep plan-v2 (sticky stage, DOM-first, pure explode(p), procedural three). Add: (1) six stages with dwell (each segment eases only through its middle 70%: scene still at every anchor ±3%, flip never rests mid-way); (2) mechanism as data in gears.ts with module + z-slab per wheel; stage-03 spread becomes per-slab z translation so meshes stay meshed; clearance and z-disjointness unit-tested at every anchor; (3) sharpness pass with 0 KB new deps; (4) one canvas drawing module engrave.ts (no three import) feeding 3D textures and the 2D-tier canvas from a single CONTACT source.
Rejected: post-processing (SMAA +~25 KB, FXAA blurs hairlines/text, bloom breaks AC33); separate SVG caseback/battery for 2D (drift risk; 2D tier always has JS).

## 2. Sharpness (AC54–56)
Renderer: antialias on full/lite/still; DPR full min(dpr,2), lite min(dpr,1.5), step-down DPR 1; no supersampling on DPR-1 screens. NeutralToneMapping (core), exposure ~1.0. Shadows on full + still only: key DirectionalLight castShadow, PCFShadowMap 2048, ortho camera ±5 units, normalBias ~.02; casters hands, dial, wheels, bridges, battery; receivers dial, plate, bridges; step-down disables shadows (recompile within warm-up). Fake AO: plate canvas texture darkened under wheel/arbor footprints from gears.ts; lower envMapIntensity on recessed parts.
Textures: dial 2048 full / 1024 lite; max anisotropy, mipmaps; hairlines ≥2.5 tex px; caseback 2048/1024; battery 1024/512; plate stripes + AO 1024/512; drawn after fonts.ready; caseback painted on idle into a full-size canvas from the start; renderer.initTexture pre-upload.
Geometry: bevel helper (thickness 1.5, size 1, offset −1 to keep outlines, segments 2 full / 1 lite) on gears, bezel, hands, bridges, battery, caseback; lathe/circle 192 / 96; curveSegments 16 / 8; bezel roughness ≥ .22 to avoid sparkle crawl.
Motion: shown += (target−shown)·(1−exp(−dt/τ)), τ 50 ms with Lenis, 90 ms without; snap below 1e-4; smootherstep on the middle 70% of each segment; seconds hand keeps 6 beats/s.
Budget: +~8–12 KB gzip (143 → ~155 of 250); engrave.ts ~2 KB lazy for 2D; GPU ~50 MB desktop, ~12 MB lite.

## 3. Colour (AC53; DOM tokens unchanged → AC23 kept)
Case gunmetal #565A5D (metal 1, rough .30); bezel #3E4245 rough .24; dial #3A3D3F centre → #2A2D2F edge; print ink #F0EEE7 (9.4:1), minute track + numerals #A9AAA5 (4.7–5.9:1); plate + bridges rhodium #9A9EA0 metal .85 rough .5 with Geneva-stripe map; wheels polished #C9CCCD rough .2 alternating frosted #A7AAAC rough .38; arbors/pinions/screw slots #2B2E30. Orange only on jewels (#c2410f), seconds hand, pallet fork, battery gasket.
2D poster: ck-ring stops #3f4244 #151718 #2c2f31 #0d0e0f; ck-face #3A3D3F → #2A2D2F; dial print classes → #A9AAA5; .gear__body #6A6E70.

## 4. Mechanisms (AC9, 10, 51, 52)
gears.ts: Gear gains optional m (module) and slab; pitchRadius(teeth, m); toothDepth(m)=2m; drive uses from.m; coaxial(on, id, teeth, m?). MOVEMENT/MOVEMENT_MESHES unchanged. New exports MECHANISM, MECHANISM_MESHES, COAXIAL, SLABS, BATTERY, WINDING_PINION_R = 10, PARTS {id, name, members}[] (DOM list).
Parts (clock units, y down): train centre/third/fourth/escape as now (slab T); centre pinion 10/6 coaxial (B); mainspring barrel 56/6 drive(centrePinion, 270°) at (0,−198) r168, 448 s, −1 (B); ratchet 36/6 on barrel arbor, static (K); crown wheel 30/6 drive(ratchet, 29.66°) at (172,−100), rim tangent to winding pinion r10 on y=0 (K, static); winding pinion + stem along y=0 to the crown (K); seconds driving wheel 36/6 coaxial with fourth (S); intermediate 10/6 (S); centre-seconds wheel 36/6 at (0,0), 60 s, +1 (S), angles from law of cosines in code; cannon pinion 15/3 at (0,0) 3600 s (F1); minute wheel 45/3 drive(cannon, 150°) (F1); minute pinion 12/3 coaxial (F2); hour wheel 48/3 at (0,0) 43200 s (F2, 12:1); balance + pallet fork as now (T); balance cock + regulator arm (bridges, static); coin cell r90 at (−260,70) spanning B..K (static); ~10 screws InstancedMesh; 6 jewels as now.
Z ladder (rest): dial 0..2; F2 −6..−3; F1 −11..−8; K −18..−14; bridges/cocks/jewels/screws −26..−20; T −34..−27; S −40..−36; B −49..−41; plate −60..−50; rotor −78..−70; caseback −100..−92.
Tests: meshing pairs share module + slab, exact centre distance, opposite dir, period ratio = teeth ratio, phase kept; coaxial pairs share x, y, dir, period; same-slab non-meshing discs clear by r_a+r_b+12; all fit the plate; battery clears every disc in its slabs + the balance; hour wheel and centre-seconds at (0,0) with 12× and 60 s/+1; crown-wheel tangency to winding pinion ±1; PARTS ↔ MECHANISM membership complete; z-ranges disjoint at every anchor pose for XY-overlapping parts (slabZ in stage.ts).
Reveal: 01 everything under the dial; 02 dial lifts (motion works, escapement, cock + regulator, screws); 03 slabs fan along z (F +300, K +230, bridges +170, T +110, S +60, B +20), all turning while meshed, jewels and screws ride with their slab (fixes floating jewels); 04 jewels rise 60 above their arbors, rotor drops behind the plate (z −140) and swings 120° to show past the rim.

## 5. Six stages, battery, caseback (AC28, 29, 33, 46–50)
stage.ts: STAGES [Clockwork, Engineer, Mechanism, Work, Run & Debug, Contact], N = 5, stageOf = round(p·N), seg = smootherstep(clamp01((p·N − i − .15)/.7)); segment 4 split: close (first half), flip (second half). Pose {dialLift, tilt, spread, jewelRise, rotorSwing, batteryRise, focus, flip}; crownPull/recede deleted (crown stays decorative).
Anchors (exact and equal at ±.02): p0 all 0; .2 dialLift 1, tilt 25; .4 dialLift 1, spread 1, tilt 35; .6 + jewelRise/rotorSwing 1; .8 dialLift 1, spread 0, jewel/rotor 0, batteryRise/focus 1, tilt 30; 1 flip 1, rest 0.
Stage 05: layers fold back, cell rises 250, tilts 25° to camera, camera looks at the cell at distance ×.75. Stage 06: dial closes, cell reseats, root.rotation.y = π·flip. Still snaps to stageOf/N. Intro becomes p .4 → 0 (fanned movement assembles).
Battery: one LatheGeometry machined coin cell (chamfered can, stepped negative cap), orange #F15A24 sealing gasket as only accent, steel clamp bridge, + / − solder tabs; top face from engrave.ts: turned finish, "+ RUN" over "− DEBUG"; no voltage/capacity/model text.
Caseback: LatheGeometry stepped rim with 6 wrench notches, sunburst outer ring, Geneva-stripe medallion (canvas); engraved CONTACT lines as dark cut + 1.5 px highlight, page mono font; no serials/specs/hallmarks; decorative name/"London" omitted by default (open Q4).
Never mid-flip: dwell + exact anchors give flip ∈ {0,1} (unit test); #contact settles flipped (e2e reads data-shown).

## 6. DOM, sections, tiers (AC1, 5, 13, 15, 19, 38–40, 45, 47, 49, 50)
SECTIONS gains { id: "run-and-debug", title: "Run & Debug" } before contact; counts from STAGES.length ("0k / 06", "Section 5 of 6"); DETENT(i) = 60 − 24i (six on the same arc); phone bar 6 × 44 px fits 360.
#run-and-debug: the old markup unchanged (How Things Work h3 + paragraph + "Read it →" HOW_URL; untitled article aria-label "My Journey" + paragraph + "My journey →" JOURNEY_URL), each with aria-hidden "+ RUN" / "− DEBUG" marks (open Q2).
#contact caseback panel from src/features/home/contact.ts: CONTACT { lead ["Want to build something together?", "Say hi."], email hello@ayusholi.com.np, links GitHub, LinkedIn, CV (download) }; ENGRAVING = lead + email + link labels; mailto .btn--primary, #copy-email + .copy__label + #copy-status (initCopyEmail → "Copied ✓"); engraved-steel style, real text; canvas draws exactly ENGRAVING; only canvas aria-hidden.
Mechanism panel: technologies from TECH/TECH_GROUPS, <Playground />, visible "In the movement" list from PARTS.
HomeEffects: lazy-imports playground + copy-email on idle; in the 2D tier at stages 4–5 lazy-imports engrave.ts and paints canvas.stage__alt (aria-hidden) in the poster; CSS hides .clock while it shows.
Tiers: 2D (incl. Lite) static alt canvas; still = static 3D poses; lite = full minus shadows, half textures. No-JS = poster + DOM (AC26 unchanged). Focus scrolls natively → stage follows (AC40).

## 7. Pending plan-v2 work folded in
T7: Playground.tsx (robot prop) from PortfolioPage L306–389, PortfolioPage uses <Playground robot />; robot guard; copy-email.ts used by initPortfolio; .pg CSS into home.css; data-lenis-prevent on .pg__scroll/.pg__panel. T8 unchanged (canvas pointer events at stage index 3; jewel positions from slab positions). T9 becomes the caseback (V3-10). T10 loupe unchanged. T11 extended (V3-12).

## 8. Files
stage.ts/.test, gears.ts/.test, scene/movement.ts, new scene/parts.ts, new engrave.ts, new contact.ts, HomeEffects.tsx, MechanicalClock.tsx (gradients), HomePage.tsx, home.css, new features/portfolio/Playground.tsx + copy-email.ts, playground.ts, portfolio-effects.ts, PortfolioPage.tsx (pixel-identical), e2e home.spec/home-nowebgl.spec + new home-evidence.spec. Unchanged: tier.ts, london-time.ts, ClockHands.tsx, motion.ts, next.config.ts. mountMovement keeps its signature, adds .stage[data-shown].

## 9. Steps (each: npm run check; e2e where marked)
- V3-0 DPR-2 baselines before any change: ?tier=full 1440 and ?tier=lite 360, stages 01 and 03 → gate-3d/baseline-dpr2/. (AC54, 57)
- V3-1 stage.ts six stages, dwell, pose table, slabZ, test-first; minimal movement.ts mapping (crown pull removed, intro .4→0). Lands with V3-3. (AC28, 44, 48)
- V3-2 gears.ts mechanism data + §4 tests. (AC9, 51, 52)
- V3-3 DOM: six sections, #run-and-debug, caseback panel from CONTACT, initCopyEmail extraction, parts list, detents, counts. e2e: order/ids, 6 nav hrefs, anchors 0–5 and reverse, old anchors incl. #run-and-debug and #contact, keyboard path, live region "of 6", Run & Debug text/hrefs exact, mailto, copy "Copied ✓", GitHub/LinkedIn/CV hrefs, ENGRAVING lines visible in #contact, focus "Read it →" → stage 4, email → stage 5, no overflow at 360×640/768×1024/1440×900 at #run-and-debug and #contact, page length ≤ 7.5 × innerHeight at 1440×900. (AC1, 5, 13, 15, 19, 32, 39, 40, 45, 47, 49)
- V3-4 sharpness (§2): DPR-2 crops vs V3-0, chunk budget, throttled perf, frame-gap log headed Chromium on GPU. (AC54–56)
- V3-5 colour (§3) in 3D and SVG: before/after screenshots, print contrast check, DOM tokens unchanged. (AC53, 23)
- GATE-LOOK: owner compares stages 01 and 03 at 1440 and 360 before/after (AC57); doesn't block V3-6..9, blocks the PR.
- V3-6 T7 Playground extraction, guard, .pg CSS, Mechanism content: archive pixel test, playground e2e on `/` (5 scenarios, reset, keyboard, no #robot), elementFromPoint at each node returns the node. (AC2, 16)
- V3-7 3D mechanisms from data, slab explode, jewels on arbors, bridge bug fixed: slab tests at anchors, stage-03 screenshots ×3, loops-only-in-.stage e2e. (AC9, 10, 29, 51, 52)
- V3-8 T8 jewels ↔ DOM list. (AC14, 17, 39)
- V3-9 engrave.ts + battery in 3D + 2D alt canvas: stage-05 screenshots in full/still/2D, nowebgl .stage__alt at #run-and-debug, no extra infinite animations. (AC10, 33, 46, 50)
- V3-10 caseback + flip, initTexture, data-shown: #contact → data-shown 1.000, #run-and-debug → 0.800, reverse, reduced motion 1.000, nowebgl caseback alt canvas. (AC15, 47–50)
- V3-11 T10 loupe. (AC34)
- V3-12 T11 verification + evidence (6 stages × 3 widths × live/reduce/nowebgl, 05→06→05 recording, before/after crops, chunk size, throttled perf; manual mid-range Android ≥30 fps lite and a no-hitch trace on the named desktop), then PR (never push to main). (AC3, 4, 21–27, 36–38, 44, 54–57)

## 10. Risks
Security: nothing new. Perf: draw calls ~80 → ~110 + shadow pass on full; ~50 MB GPU desktop; longer compileAsync; 2048 canvas paint 15–40 ms (idle, initTexture, lite half-size, step-down). Regressions: Playground extraction must stay pixel-identical on /archive; V3-1 and V3-3 land together; 5-stage tests change. Rollback: revert PR; 2D tier fallback; shadows/texture size are one-line switches.

## 11. Pushback
AC54 needs V3-0 first. AC55 needs a named desktop + manual trace (CI = SwiftShader). AC56 phone fps manual. AC47 "readable at 360": met by the DOM panel; the engraving at ~300 px disc is visible, not readable. AC45 vs AC46: aria-hidden "+ RUN"/"− DEBUG" card marks by default. AC52: bridge/cock shapes checked by screenshot only. AC9/52 stylisation: centre wheel 80 s/rev while the coaxial cannon pinion turns hourly (real watches: both hourly); fixing needs a full wheel-and-pinion train that changes the approved layout; not done unless asked. AC33, AC57: owner judgement.

## 12. Open questions (defaults)
1 Reference desktop for AC55 (owner's machine, Chrome stable, HW accel on). 2 Card ↔ terminal (How Things Work = + RUN, My Journey = − DEBUG). 3 Contact lead (both old lines in full). 4 Decorative name/"London" engraving (omitted; would need a matching visible DOM line for AC49). 5 Accept centre-wheel vs cannon-pinion stylisation (yes). 6 /archive keeps hello@ayush.oli.com.np (yes, frozen; flagged).

## 13. Owner approval (2026-12-01)
Approved, with: caseback engraving adds "Ayush Oli · London" as a decorative line, also shown as visible DOM text in the Contact panel (AC49 kept); dwell/hold at each stage accepted; stylised train accepted (no wheel-and-pinion rebuild); GATE-LOOK before the PR. All other plan-v3 §12 defaults stand (RUN = How Things Work, DEBUG = My Journey; both old contact lines; /archive email left frozen and flagged).
