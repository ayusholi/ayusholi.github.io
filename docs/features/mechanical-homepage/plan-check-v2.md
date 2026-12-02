# plan-check-v2.md: product-lead check of plan-v2 vs brief-v2 + change-request-2 (condensed)

Headline: plan-v2 delivers the exploded-movement story, loupe, bezel nav, crown buttons, but under-delivers on "a lot of motion graphics", "layers like petrillo.studio" and "immersive": nearly all motion is one scroll-scrubbed canvas; content is plain scrolling panels; every creative interaction depends on the 3D tier.

## Lost / weakened
1. GSAP + ScrollTrigger dropped: no DOM/text/SVG choreography; main source of the motion shortfall.
2. Only the canvas is pinned; no pinned text moments (horizontal scroll, section locks, counters).
3. Layering weaker than petrillo: no fixed chrome layer set (dot grid, giant numerals, vertical label), no marquee band, no morphs, no DOM parallax. Biggest gap vs the owner's reference.
4. Loupe on the 3D stage only, hidden over links/buttons, absent on touch and reduced motion.
5. Reduced motion = `still` 3D (contradicts brief §2's "2D" but follows AC21; reduced-motion users still load the 3D chunk).
6. Phones get lite 3D (no loupe/Lenis/intro); low-end phones get the 2D page; mobile longer than 6 screens.
7. Page transitions stay "later".
8. Arabic numerals default; Roman is the stronger reading of "traditional".
9. No bloom/post/glTF/textures: may look clean rather than rich; "not generic" untested until GATE-3D.
10. No time reserved for motion-design polish.

## Added
GATE-3D; perf, fallback and evidence specs; test hooks (data-jewels/tier/stage/progress); Playground + initCopyEmail extraction (~250 lines .pg CSS); auto-quality never steps back up; session intro + Lite flag; fixed "Get in touch" crown may crowd small screens.

## Trade-offs for the owner
A. GSAP: defer (plan; lighter, safer) / add for DOM choreography only (+~45 KB, second scroll system) / add and pin DOM sections (closest to petrillo, highest a11y/CLS risk).
B. Layers beyond the canvas: add a fixed chrome layer set (dot grid, giant time numerals, vertical label, marquee) driven by scroll, works in all tiers / keep as is and judge at GATE-3D.
C. Reduced motion: `still` 3D (static render per layer, loads 3D) / 2D (lighter, one poster for all stages).
D. Loupe: 3D-only real magnification (plan) / site-wide ring cursor that only magnifies over the canvas / cloned-DOM lens (more scope).
E. Mobile: accept longer (plan) / cap near 6 screens with collapsed panels / raise the quality floor.
F. Numerals: Arabic (plan) / Roman / Roman hours + Arabic minute track.
G. Intro and Lite toggle visibility: Lite in header may undercut "immersive".
H. Page transitions `/`↔`/archive`: later (plan) / add now (View Transitions work).

## Fine
SSR/SEO/no-JS/keyboard/contrast base; honest CI limits; real London time and tested gear ratios; only three + lenis, self-hosted; fixed contact; clean rollback; full traceability.
