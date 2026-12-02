# plan-check.md: product-lead check of plan vs brief (condensed)

## Lost or weakened
1. Page transitions cut entirely (request 5D; brief Q9 assumed a fast `/`<->`/archive` one).
2. Magnetic buttons not on `/` (archive only).
3. Scroll motion thinner than request 5B: reveals only; no type masks, rotations, parallax, section transitions; nav active highlight cut; scroll-driven divider optional.
4. Robot omitted on `/` (AC10 conflict); playground itself stays (AC16 holds).
5. AC2 "identical" weakened: footer link, title, canonical, noindex on archive.
6. AC14: Clippr and OTG have no link anywhere.
7. AC21: reduced motion hides seconds hand, minute-level updates.
8. "Problem solved / contribution" only where the site already has it; Hairswagg, Hairswagg App, Flowtiva one-liners only; The Chair drafted from one phrase.
9. Drafts marked only by code comment; final report must list them.
10. AC6 relative to device clock, not network time.
11. Share image reuses the yellow AO monogram, not the dark identity.
12. Nepal->London nod on `/` is only a clock label and footer text.

## Added beyond brief
Old anchor ids reused; archive noindex+canonical; archive footer "Current site" link; ARCHIVE_URL + Playground.tsx + initCopyEmail extraction (touches archive code); tech labels link to explainers; case-study links; Engineer timeline from os-content; experience dates from os-content; extra links in Next Movement; e2e repointing; separate `(home)` root layout with ~250 lines copied playground CSS.

## Trade-offs for the owner
1. Archive fidelity vs SEO/UX: byte-identical (indexable duplicate, no way back) / footer link + noindex (plan) / top "old version" banner.
2. Page transitions: cut (plan) / minimal `/`<->`/archive` overlay.
3. Robot: omit on `/` (plan) / keep but still until interaction / archive only.
4. Gears: continuous (plan) / ticking.
5. Experience dates: old homepage (Coax Jun 2024–Feb 2025, Diprung to Dec 2020) vs AYUSH.OS (Excitation prev. Coax May 2024–Feb 2025, Diprung to Nov 2020). One existing page is wrong.
6. Email typo: new `/` only (plan) vs everywhere (os-content.ts, archive).
7. Selected Work: brief list only (plan) / also Excitation, Squadery, Galaxy, Apostro.
8. Grey: exact #777873 (fails AA small text) vs added #8A8B86 for small text (plan).
9. AYUSH.OS "Classic portfolio" link: new `/` (default) or `/archive/`.
10. Dark only on `/` (no light toggle).
11. Reduced motion: minute-level static clock vs showing seconds.

## Fine
Two isolated root layouts + git mv; S0 snapshot guard; test-first time/gear maths; gear ratios satisfy AC9; visibility resync; sr-only time; no new deps; hero gate + branch/PR; no-JS + CLS plan; honest AC conflicts; content from real site data.
