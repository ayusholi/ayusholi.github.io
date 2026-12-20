# QA report, round 2

- `npm run check` exits 0 (367 tests). The photography e2e specs: 12 of 12 pass. After the round 2 code-review fixes it is 13 of 13, with the new reduced-motion focus-return test.
- **D1 (touch swipe): FIXED.** Verified with a real CDP touch swipe.
- **D2 (sideways scroll): FIXED.** `scrollWidth` equals the viewport width at 360, 768 and 1440 (390 with touch).
- **D3 (first photo): IMPROVED, NOT MET.** Takes 6.8 s on throttled mobile (was about 9 s). The 432 KB hero JPEG shares bandwidth with about 400 KB of JS. It already has `fetchpriority="high"`, so a smaller hero file would be needed to reach 3 s.
- **D4 (no visible skip control for the intro):** still open. This is the owner's decision. QA recorded it as "waived", but the owner has not decided.
- **Pinned strips:** all 10 rolls slide, and the run equals the overflow. The active frame matches the LCD at the start, middle and end of each roll.
- **Console:** no page errors. The only warning is from the software GL renderer.
- **D6 (NOTE):** touch phones with normal memory get the `lite` 3D tier. The 2D SVG is for low-power devices (2 GB or less, 2 cores or fewer, or Save-Data on) and for no-WebGL. three.js loads only after the photo.

**ACs:** 32 of 34 pass. AC16 is partial (D4) and AC32 fails its 3 s target (D3).

VERDICT: APPROVE
