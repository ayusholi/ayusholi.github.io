# Ink and paper: design

Status: direction approved by Ayush, 2026-12-24, from two boards of real renders (Ink and paper; Severance study). Date: 2026-12-24.

## Intent
The 3D camera and watch should stop looking shiny. Both become matte, monochrome, futuristic objects. Digital Printouts mixes Japanese graphic art with a camera; the homepage mixes analog gears with quiet science fiction. The mood, light and motion come from the TV series Severance.

This replaces the brushed steel and polished edges approved on 2026-12-22.

**Goals**
- Nothing on the camera or the watch glints like metal. Shape comes from shadow.
- Each page has one object and a lot of empty space.
- Machines move like servos; the page itself still scrolls smoothly.
- A recruiter finds role, work and contact as quickly as now.

**Non-goals:** restyling Archive, My Journey, How Things Work or The Terminal; changing the photos in the rolls, which keep their colour; new pages, links, sounds or dependencies.

**Would make this a failure:** text that is hard to read over a disc, a floor or numbers; slower scrolling; anything that copies Lumon's name, logo or artwork.

## Approaches
1. Matte materials only. Cheapest, but the pages would still feel like the old ones.
2. **Matte objects, a new composition and Severance's motion. Picked by Ayush.**
3. Pale white rooms everywhere. Closest to the show, but loses the dark site he likes.

## Part 1: finish and light (both pages)
- One broad, even ceiling light replaces the softbox strips.
- No metalness, clearcoat or brushing on any watch or camera part. Roughness 0.75 or more, except the camera's lens glass and the watch's crystal.
- Watch: graphite case, bone gears and hands, flat unstriped caseback and bridges. The crystal hardly reflects.
- Camera: matte ink black. Lens coatings lose their purple and teal.
- The flat 2D watch, the 2D camera drawing and the camera's loading still match.

## Part 2: colour
- Ink `#0F1211`, graphite `#363938`, ash `#7D807B`, paper `#D9D8CF`, text `#E9E8E1`.
- Orange marks what moves, plus the battery, the jewels you can click, the main buttons and existing text accents. The watch's thin orange rings, and the Mechanism diagram's boxes and leader lines, turn ash.

## Part 3: Digital Printouts
- One paper disc behind the camera, which breaks its edge.
- The body covering is embossed *seigaiha*, overlapping waves. The grip's rounded edge stays smooth.
- 写真 set vertically at the left with "Shashin / photograph". Drawn as outlines, so no font is needed. Decorative.
- The two floating part drawings leave the hero.
- The picture behind the camera goes monochrome and dim.
- **Light mode is a white room:** cold white wall, ceiling light panels, one deep green floor. Green appears nowhere else.
- **The switch:** pressing Flash does a dolly zoom, about 0.95 s. The camera keeps its size while the lens goes wide and back, and the disc and ceiling warp. The theme changes at the middle, with the flash.
- Scrolling towards the camera also widens the lens a little, so the glass looms.
- The f-stop readout becomes a small needle meter beside its number.

## Part 4: homepage
- A field of drifting digits sits behind the watch on the first screen only. Digits near a mouse pointer swell and shiver.
- Clicking empty space near them drops six digits into the watch's screen and winds its orange power-reserve arc a step. Never needed, never explained, not saved.
- It replaces the dot grid and the giant outlined time.
- Digits never sit behind text.

## Part 5: motion
- Servo: a short start, one constant speed, a near-dead stop.
- Used by the camera's dials, the needle and the watch's changes between sections. Page scrolling, the pointer lean and page transitions keep their present feel.

## Reduced motion, no WebGL, no JavaScript
- Reduced motion: the theme changes plainly, the digits stand still, nothing is collected.
- No WebGL: matching flat drawings, disc, room and colours. The theme changes with the flash of light but no dolly zoom.
- No JavaScript: both pages still read completely.

## Constraints
- Project rules in `CLAUDE.md` hold.
- Text contrast is at least 4.5:1 in both modes.
- Scrolling at 1440x900 on this laptop is no slower than the baseline measured on 2026-12-24.
- Homepage JavaScript grows by at most 10 KB uncompressed.

## Order
1. Watch finish, then camera finish and composition. **Stop: Ayush looks.**
2. White room and switch.
3. Numbers.
4. Servo motion and needle.
5. Full checks.

## Left to the builder
Exact grey values within the look of the boards, digit spacing, meter drawing, small-screen placement.
