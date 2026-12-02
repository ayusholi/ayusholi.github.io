# Code review: homepage watch refresh (code-reviewer, round 3, scoped to quote edits)

Checked: quotes.ts, quotes.test.ts, brief AC28/AC32. `vitest src/features/home` 75/75; `tsc --noEmit` exit 0.

- Array: 85 entries, valid; fixes in place ("I'll be back." L76, "Mr. Frodo," L15, "Frodo," L95); removed lines gone. `FALLBACK_QUOTE = QUOTES[0]` (Shawshank, "Get busy living…") still fine.
- Regex `\bass\b` matches whole word only; "pass", "class", "assume", "You shall not pass!" not flagged. damn/hell excluded by owner decision (comment + AC32).

BLOCKER: none. MAJOR: none. MINOR: none.
NIT (`quotes.test.ts:26`): won't catch "asshole"/"jackass"/"badass"; "nigg"/"fag" lack trailing `\b` (could flag "niggle"). No current entry affected; future-edit concern only.

Tests vs brief: AC28 limits enforced (count not asserted, acceptable); AC29 London-day tests pass; AC31 fallback tested; AC32 duplicates/misquotes/strong language tested, owner approval manual.

VERDICT: APPROVE. Not rechecked: unchanged attributions, e2e/visual.
