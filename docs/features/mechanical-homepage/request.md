# Request (verbatim from user, lightly reformatted): AYUSH OLI — DARK MECHANICAL NEO-BRUTALISM
Homepage Redesign & Creative Development Brief. Website: https://ayusholi.com.np

Act as creative director, art director, interaction designer, motion designer, senior frontend engineer. Evolve the existing personal portfolio (NOT a rebuild) into a distinctive, award-quality experience.
Direction: Dark Mechanical Neo-Brutalism. Concept: time, precision, engineering, movement. Motion: balanced, deliberate, mechanical. Depth: primarily 2D with subtle dimensional details.

## 1. Creative vision
Combine: (1) Neo-brutalism: bold type, strong contrast, geometric, unconventional layouts. (2) Mechanical engineering: clock faces, gears, exposed mechanisms, precision instruments, technical markings, moving parts. (3) Editorial design: sophisticated type, whitespace, asymmetry, visual storytelling.
Like a modern industrial instrument designed by an experimental graphic studio. Communicate: I am a software engineer; I build products and systems; I work across engineering and AI; I care how things are designed and built; I have personality beyond code. The clock becomes a recognisable part of my identity. NOT a watch shop, steampunk site, generic dev portfolio, or Three.js demo. The clock is the visual LANGUAGE of the site, not the whole subject.

## 2. Visual direction
Colours: bg #111111 (main page); deep black #08090A (clock, depth); warm white #F0EEE7 (primary type); industrial grey #777873 (secondary); burnt orange #F15A24 (active/accents); steel grey #383B3C (mechanical parts).
Dark but not flat: tonal differences, layered surfaces, fine borders, controlled shadows, metallic gradients, careful highlights. Orange is an accent, not dominant. Avoid excessive gradients, neon glow, glassmorphism.
Typography is crucial: oversized neo-brutalist display, bold condensed headings where appropriate, clean contemporary sans body, monospaced technical annotations, small uppercase engineering labels, large numerical clock markings. Strong scale contrast. Experimental editorial publication + engineering instrument.

## 3. Hero — the mechanical clock (centrepiece)
Hybrid mechanical clock: not a traditional wall clock, not a fully exposed skeleton. Combine: contemporary precision face; exposed gears around/behind dial; clearly visible hands; technical measurements/indicators; industrial details; layered dimensional elements.
Large circular clock as main visual anchor. Possible elements: clean dial with precise markings; orange seconds hand; contrasting minute/hour hands; outer mechanical ring; 2-3 visible interlocking gears; fine measurement marks; small technical labels; subtle depth between dial and mechanics. Precision instrument, not decorative icon.
Gears must feel mechanically connected: where meshing, physically consistent opposing rotation and appropriate relative speeds. No random gears.
Real-time: must display actual London time using IANA `Europe/London` (GMT/BST automatic). Accurate hour/minute/second; smooth continuous hand movement where appropriate; subtle mechanical ticking character; synced to real time; no fake values. Seconds hand may tick (controlled) rather than sweep.
Hero type: name prominent "AYUSH OLI". Supporting: "SOFTWARE ENGINEER / PRODUCT BUILDER / AI". Suggested intro: "I build software, products and systems that solve real problems." Natural and concise. Explore arrangements around the clock; clock need not be centred; asymmetry, oversized type, negative space. First screen immediately distinctive.

## 4. Homepage structure
A connected mechanical experience, not five unrelated sections.
- 01 THE CLOCKWORK: main hero. Large hybrid clock, oversized type, real-time London clock, short intro, technical labels/annotations, subtle mechanical animation, clear navigation and contact access. Interesting desktop composition and carefully redesigned mobile layout.
- 02 THE ENGINEER: bold editorial intro. 8+ years software engineering. Work spans: full-stack, backend, distributed systems, technical leadership, product development, applied AI and agentic systems. NOT a conventional bio. Mechanical diagrams, technical annotations, interconnected visuals. Readable and personal.
- 03 THE MECHANISM: engineering capabilities as an interactive visual system. Tech: TypeScript/JavaScript; Node.js/NestJS/Express; React/Next.js; Python/Go; PostgreSQL/Redis/MongoDB; Docker/Kubernetes; AWS/GCP; AI agents/RAG/LLM integrations. Technical diagram showing how parts of an engineered system work together. If an architecture playground or similar interactive feature already exists, PRESERVE its useful functionality and evolve its presentation, don't replace with a static illustration. Meaningful interactions.
- 04 SELECTED WORK: use REAL projects/info already on the existing site. Distinctive mechanical modules or editorial layouts. Each project: what it is, problem solved, my contribution, technologies, links where available. Interactive hover states, subtle mechanical transitions. Do NOT invent projects, clients, achievements or metrics. Preserve all existing project info.
- 05 THE NEXT MOVEMENT: memorable closing. Clock concept = forward movement / next chapter. Short closing statement, contact CTA, existing contact links, a distinctive final visual interaction. No generic footer.

## 5. Motion system
Mechanical, intentional, precise; balanced, not overwhelming. Consistent language.
A. Clock: continuous hands, subtle second tick, slow gear rotation, coordinated movement, small indicator animations. Clock remains the PRIMARY source of continuous motion.
B. Scroll: controlled section reveals, typography masks, subtle component rotations, layered parallax, mechanical transitions between sections. Don't animate every element on entry.
C. Hover: buttons that feel mechanically pressed; small gears reacting; project modules with subtle movement; magnetic interactions only where they improve usability; animated technical indicators.
D. Transitions: restrained; rotating dials, mechanical shutters, circular masks, moving clock parts. Must not slow navigation.
E. Timing (starting points): micro 120-220ms; buttons 150-250ms; section reveals 350-650ms; larger mechanical sequences 500-900ms; continuous gear movement slow and subtle. Easing by physical character. No excessive bounce/elastic/overshoot.

## 6. Implementation
Primarily 2D. SVG for clock face/hands/gears/technical illustrations; CSS transforms for rotation; CSS perspective for subtle depth; layered shadows; metallic gradients on selected parts; CSS animations for lightweight continuous movement. React components. No Three.js / full 3D unless compelling. Modular reusable clock.
Suggested components (adapt to existing architecture): MechanicalClock, ClockFace, ClockHands, GearAssembly, ClockAnnotations, MechanicalIndicator, HeroSection, AboutSection, EngineeringSection, ProjectsSection, ContactSection.

## 7. Existing website and ARCHIVE (extremely important)
Preserve the old homepage experience. The current Nepal-to-London badge and its visual identity are part of site history; do not lose it. Create archive route, preferably `/archive`, preserving the previous homepage as faithfully as possible.
Before implementing: inspect current homepage structure; identify reusable components; identify the Nepal-to-London experience; preserve relevant images/assets/interactions; check `/archive` doesn't conflict with an existing route; preserve all other routes/functionality.
New homepage at `/`. Don't break routes such as `/topics/[slug]` or other pages. Don't blindly delete existing interactive features (engineering playground, magnetic buttons, visual experiments, distinctive components). Where they fit the new direction, evolve them; where not, preserve in archive or existing routes.

## 8. Technical constraints
Inspect the actual project first; don't assume framework/deps. Work within existing architecture (Next.js App Router/React/TS/Tailwind if that's what it is). Inspect: components, routing, deps, design tokens, typography, animation libs, assets, responsive layouts, SEO, accessibility, interactions. Prefer existing dependencies. Possible animation tech: GSAP for complex timelines, Motion for React interactions, SVG/CSS for clock, canvas only with clear advantage. Don't install multiple animation libs unnecessarily. Don't rewrite app architecture.

## 9. Performance and accessibility
Lightweight. Responsive desktop/tablet/mobile. No unnecessary JS or re-renders. Optimised SVG. Stable layouts during animation. Accessible navigation. Keyboard-accessible interactions. Good contrast. Reduced-motion support. No autoplay audio. No scroll hijacking. SEO metadata preserved. For reduced-motion: replace continuous mechanical animation with a clean static representation preserving information and visual identity.

## 10. References (inspiration only, not templates)
Awwwards: /websites/nominees/, /websites/animation/, /websites/microinteractions/, /websites/gsap/, /websites/scrolling/ ; CreateMotion: https://createmotion.io/prompts/. Study experimental layouts, motion direction, typography, interactive storytelling, composition, transitions, microinteractions. Original result.

## 11. Workflow phases
1 Audit (framework, homepage structure, reusable components, interactions, routes, animation deps, assets to preserve, risks). 2 Creative direction (colour tokens, typography, spacing, component styling, clock design, motion principles, composition; concise design spec). 3 Hero prototype FIRST (clock accuracy, gears, balance, hierarchy, desktop, mobile, performance); don't build other sections until hero is visually convincing. 4 Homepage development (reuse existing content/functionality, modular). 5 Archive at /archive; verify existing routes. 6 Visual review: run locally, capture real screenshots, critique (hierarchy, excess decoration, unnecessary animation, contrast, unnatural gear movement, type inconsistencies, mobile overflow, performance); iterate. 7 Final verification: homepage, archive, other routes, navigation, project links, contact links, clock accuracy, animations, reduced-motion, responsive. Don't claim complete unless tested.

## 12. Scope restrictions
Homepage redesign only. Do not: rebuild whole site; rewrite backend; change unrelated pages; remove existing content; invent achievements; replace tech stack unnecessarily; add unnecessary libraries; make a full-screen 3D experience; sacrifice usability for animation. Preserve original homepage as archive. Keep rest of site working.

## 13. Final direction
Precision mechanical instrument brought to life via modern digital design. Visitor immediately notices the clock, appreciates the typography, becomes curious about the person. Memorable, not overwhelming. Clock moves with purpose; gears connected; type confident; interactions satisfying; communicate engineering through design. Quality over quantity. Precision over decoration. Personality over templates. Unmistakably mine.
