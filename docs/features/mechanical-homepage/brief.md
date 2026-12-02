# Brief: Mechanical Homepage (Dark Mechanical Neo-Brutalism)

Source: product-lead (PLAN mode). Items marked (A) are assumptions. Full request: request.md.

## 1. Goal
`/` becomes a dark, mechanical, editorial homepage with a real-time London clock as centrepiece; clock/gear language runs through all sections. Old homepage survives at `/archive`. Rest of site keeps working.
Success: visitor notices the clock on first screen, understands Ayush is a software engineer building products and AI systems, and reaches work and contact easily.

## 2. Visitors (A)
Recruiters (skim role, proof, CV/contact); clients/collaborators; engineers (poke at interactive pieces); returning visitors.

## 3. What exists today
- `/` = one long page, 9 sections: Crafts, Skills, My work, Under the hood (interactive playground), Founder, Experience, Outside tech (photo gallery), Run & Debug, Contact. Light/dark toggle, magnetic buttons, progress bar, CV download, skip link, Nepal -> London badge, game-controller-style section menu, skills ticker.
- Routes: `/run-and-debug/how-things-works`, `/run-and-debug/how-things-works/topics/[slug]`, `/run-and-debug/my-journey`, `/the-terminal`, not-found. `/archive` is free.

## 4. In scope
New dark `/` with 5 connected sections (Clockwork, Engineer, Mechanism, Selected Work, Next Movement); live accurate London clock with meshed gears; `/archive` serving the previous homepage unchanged in look and behaviour; navigation between `/`, `/archive` and existing pages; responsive + reduced-motion; restrained transitions that don't slow navigation.

## 5. Out of scope
Editing other pages (terminal, run-and-debug, topics); backend; full 3D; audio; invented projects/clients/metrics/achievements; new claims the existing site doesn't support.

## 6. Content that must be preserved
Projects (all present on new `/` or reachable): AYUSH.OS (/the-terminal; CAREER.EXE, PROJECTS.DB, STACK.MAP, ENGINEERING.LOG, FOUNDER.MODE); The Chair https://thechair.flowtiva.co.uk/ (barber booking app); Hairswagg https://hairswagg.com; Hairswagg App https://app.hairswagg.com; Alls Legal https://alls-legal.co.uk; Flowtiva https://flowtiva.co.uk; Clippr apps (founder/product owner); employer work: Broadway Licensing, TIME Magazine, OTG (Fusemachines); KeplerCloud, HDL Ecommerce (Hazesoft).
Contact: email hello@ayush.oli.com.np (with copy action); GitHub https://github.com/ayusholi; LinkedIn https://www.linkedin.com/in/ayush-o-368a13142; CV PDF download. Nepal -> London identity (archive requirement; nod on new home recommended).
Other: playground (10 clickable components, 5 scenarios: booking, payment, reminder, AI agent uses tool, fail and recover; robot; "illustrative, not real traffic" disclaimer; link to How Things Work). Experience: Fusemachines (Apr 2022-Sep 2025), Coax (Jun 2024-Feb 2025), Hazesoft (Apr 2021-Apr 2022), Diprung (Aug 2019-Dec 2020). Education: MSc AI Technology Northumbria; BSc IT ISMT/Sunderland. Barbering, photography (8 photos), music. Links to How Things Work and My Journey. SEO titles/descriptions/social image.

## 7. Acceptance criteria
Routes/archive
- AC1 `/` shows new dark homepage, five sections in order Clockwork, Engineer, Mechanism, Selected Work, Next Movement.
- AC2 `/archive` is visually and behaviourally identical to today's `/` (badge, hero animation, section menu, playground, gallery, light/dark toggle).
- AC3 `/the-terminal`, `/run-and-debug/my-journey`, `/run-and-debug/how-things-works`, one `/topics/[slug]`, and a bad URL (not-found) still load unchanged.
- AC4 Visitor can go `/` -> `/archive` and back.
- AC5 No existing link broken; in-page links inside archive work on `/archive`.
Clock
- AC6 Hero clock matches Europe/London within 1 s.
- AC7 Follows BST/GMT (verified summer and winter date) and shows London time when device TZ differs.
- AC8 Stays correct after tab hidden ~1 min then shown; no drift/freeze.
- AC9 Meshing gears turn in opposite directions; smaller gears faster.
- AC10 Clock is the main continuous motion; nothing else loops continuously.
- AC11 Clock has text alternative stating London time.
First screen
- AC12 Without scrolling: "AYUSH OLI", clock, role line ("Software Engineer / Product Builder / AI"), a contact route.
- AC13 Works at 360/768/1440 px; no horizontal scroll, no overlapping text.
Content
- AC14 Every project in section 6 present with original description and working link.
- AC15 Email (with copy), GitHub, LinkedIn, CV download reachable and working.
- AC16 Mechanism section covers the listed technologies; playground functions (clickable components, scenarios, reset) still available on `/` or `/archive`.
- AC17 No project/client/metric/technology claim not already on existing site or owner-confirmed.
- AC18 Experience claim in Engineer section is true against dated history.
Navigation/motion
- AC19 Visible navigation jumps to each of five sections.
- AC20 No scroll hijacking.
- AC21 Reduced motion: nothing continuously rotates/ticks; clock static but correct; all content visible.
- AC22 No audio.
- AC23 Keyboard operable with visible focus; text contrast meets WCAG AA incl. grey and orange.
Quality
- AC24 Title, description, share image on `/`; `/archive` has own metadata.
- AC25 No layout shift while loading/animating; usable on mid-range phone.
- AC26 With JS off, `/` still shows name, role, projects, contact links.
- AC27 Screenshots at three widths for `/` and `/archive` plus clock check supplied as evidence.

## 8. Risks
- "8+ years" unsupported by dated history (Aug 2019 -> ~7 yrs).
- Brief lists PostgreSQL, Redis, MongoDB, Kubernetes; current skills list says SQL, NoSQL, Docker.
- "Problem solved"/"my contribution" per project do not exist today; writing them is invention.
- Email domain `ayush.oli.com.np` differs from site domain `ayusholi.com.np` (possible typo).
- Old `/#projects`-style anchors vanish; duplicate-homepage SEO risk.
- #777873 on #111111 borderline for small text; constant motion barrier; SVG/animation perf on phones.

## 9. Open questions
1. Archive identity: keep light/dark toggle and fonts exactly? "Old version" banner with link back?
2. Playground: evolve inside Mechanism on `/` and keep unchanged in archive? (A: yes)
3. Founder, Experience, Education, Outside tech/photos, Run & Debug, CV: drop, fold, or archive-only? (A: fold Experience+Founder into Engineer, rest linked/reachable)
4. "8+ years": owner confirms earlier start date, or write "7 years"?
5. Have Redis, PostgreSQL, MongoDB, Kubernetes been used in real work?
6. Will owner supply problem-solved/contribution per project, else omit?
7. Correct email address?
8. "Hero first" = hard stop for owner sign-off on screenshots? (A: yes)
9. Transitions: only `/` <-> `/archive`? (A: yes, fast, skippable)
10. Old anchors `/#projects`, `/#contact`: redirect or ignore?
11. `/archive` in search: noindex/canonical to `/`, or indexed?
12. Nepal -> London nod on new homepage too?
13. Light/dark toggle removed from `/` (dark only)?
14. Tick purely visual, no sound? (A: yes)

## 10. Owner decisions (answers to open questions)
- Q4: Use "8+ years" as written (owner has earlier experience not on the site). AC18 satisfied by owner confirmation.
- Q5: Full brief tech list (PostgreSQL, Redis, MongoDB, Kubernetes included) confirmed as used in real work. AC17 satisfied for these.
- Q6: Draft "problem solved"/"my contribution" from existing site text only; owner reviews before ship. Mark drafts clearly in the report.
- Q7: Correct email is hello@ayusholi.com.np (replace hello@ayush.oli.com.np on the new `/`; whether to also fix it in the archive/other pages: ask at the plan gate, default = new `/` only and flag the rest).
- Unanswered (using assumptions (A) above): Q1-3, 8-14.
