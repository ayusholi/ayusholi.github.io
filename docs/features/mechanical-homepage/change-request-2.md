# Change request 2 (owner, 2026-12-01, after the hero gate)

## Owner's words
"i think we need a small change on the design. it should be based more toward traditional clocks and the whole theme of the site should be with time, clocks, gears and mechanisms, I want a lot of motion graphics and animation with all the assets we have used, the scroll for the page should have a theme for the clock based design. i want to have layers and animations like this website https://petrillo.studio/ use motion design, 3d if needed, if needed to be planned again with three.js do it. i want it to look as immersive as possible. the website should not have a generic design taste at all. come up with different types of design systems that we can use, different animations, scroll designs, layouts, positioning, from the cursor to navigation to a button let's make the design creative. look for inspirations from awwwards.com"

## Owner decisions (via questions)
- Direction **A, Exploded movement (3D)**: one pinned Three.js watch movement; scroll disassembles it layer by layer (exploded engineering view); each layer carries a section:
  - 0% bezel + dial + hands, AYUSH OLI (hero, live London time stays)
  - 25% dial lifts: 02 Engineer (escapement)
  - 50% gear train spins apart: 03 Mechanism (playground on the gear bridge)
  - 75% jewels/rotor: 04 Work, each project = a jewel you click
  - 100% crown pulls out: 05 Contact
  - cursor: a watchmaker's loupe (magnifies); nav: rotating bezel with 5 detents; buttons: a crown/pusher that clicks in
- Clock design more **traditional** (owner's words), while the palette stays **dark industrial** (#111 / #08090A / #F0EEE7 / #777873 / #F15A24 / #383B3C).
- Relaxed constraints: smooth scroll (Lenis) OK; pinned scroll sections OK; new animation libraries OK (GSAP + ScrollTrigger, Lenis, Three.js); custom cursor OK (desktop only).

## Reference study (petrillo.studio, loaded in a headless browser)
Clock hero on a dot grid with giant date/time numerals in four corners; fixed chrome layers (badge, vertical HELLO!, dot grid) with content sliding over; full-width marquee band; morphing shape icons; virtual scroll (document height = viewport); no canvas, no Three.js, no exposed GSAP global; fonts Clash Grotesk / Suisse Intl / Suisse Mono. Do not copy its clock hero: borrow layering and pacing only.

## What stays from the approved brief/plan
Archive at /archive (done), real content only, owner decisions in brief §10 and plan §12, accessibility (keyboard, contrast, reduced motion = static correct representation), no-JS content, SEO, no audio, real London time, existing routes untouched. Built so far (keep/reuse): london-time.ts, gears.ts (+tests), MechanicalClock/ClockHands (2D), (home) layout, home.css, e2e/home.spec.ts, archive work.
