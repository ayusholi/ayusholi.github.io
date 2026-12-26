# Kintsugi plate: Digital Printouts redesign

Status: approved by Ayush, 2026-12-26, from a board of three heroes and three camera spots (B and 1 picked).

## Intent
The 3D camera hero looked like the homepage, and the film rolls ran on for about 70 screens. The page becomes a place to look at photographs, in a flat Japanese graphic style, with one hero that leads to everything.

**Goals:** photos lead from the first second; all 12 elements Ayush listed have a job; every photo is two clicks away; the 3D camera stays, but not in the hero.
**Non-goals:** other sections of the site; new dependencies; changing the photos themselves.

## Approaches
- **Hero:** A, one drawn scene (hides the photos). **B, a broken plate mended with gold, each piece a collection (picked).** C, a folding screen (busy, one photo at a time).
- **Camera:** **1, its own screen after the photos (picked).** 2, a small control in the corner. 3, only as a lens transition.

## Design
- **Hero:** an SVG plate, broken into one piece per collection, gold seams. Beside it the title and a list of collections, each with its drawing. Pointing at a piece or a name lights both. Pieces close up and the gold runs in once, on load.
- **Drawings:** lantern, dragon, fan, kintsugi bowl, cherry blossom, red sun with flowers, teapot, temple, woven (tribal) pattern, koi, kimono, chrysanthemum. Flat vectors, one per collection. AO becomes a red seal.
- **Collections:** a woven band, the drawing, title, one line, then every photo in full rows at its own shape. Clicking opens the viewer, as before.
- **New:** By the water, December windows, Moon over Greenwich. The other new photos join existing collections.
- **Camera:** last screen, on the red sun, with the quotes. three.js loads only when it is near. The photographed still stands in before that, and without WebGL or JavaScript.
- **Flash:** still the light switch. Lights off is indigo, lights on is washi paper.
- **Removed:** the film strips, openers, viewfinder overlay, f-stop meter, status bar, camera part drawings, the SVG camera.

## Constraints
Project rules in `CLAUDE.md`; text contrast 4.5:1 in both modes; works with no JavaScript, no WebGL and reduced motion; no published photo carries metadata.

## Order
1. Photos and data. 2. Plate, rows, drawings (tested). 3. Page, styles, controller, 3D camera. 4. e2e, docs, full checks.
