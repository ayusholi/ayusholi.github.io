import { describe, expect, test } from "vitest";
import { FALLBACK_QUOTE, QUOTES, quoteFor } from "./quotes";

const words = (t: string) => t.trim().split(/\s+/).length;
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

describe("the list", () => {
  // The owner's list: its length and line lengths are theirs; these keep it engravable.
  test("has entries, each unique", () => {
    expect(QUOTES.length).toBeGreaterThan(0);
    expect(new Set(QUOTES.map((x) => norm(x.text))).size).toBe(QUOTES.length);
  });

  test("each is a short line (20 words at most) with a film and a plausible year", () => {
    for (const x of QUOTES) {
      expect(words(x.text), x.text).toBeLessThanOrEqual(20);
      expect(x.text.length, x.text).toBeLessThanOrEqual(120);
      expect(x.text, x.text).not.toContain('"');
      expect(x.film.trim(), x.text).not.toBe("");
      expect(Number.isInteger(x.year) && x.year >= 1920 && x.year <= 2026, `${x.film} ${x.year}`).toBe(true);
    }
  });

  test("carries none of the famous misquotes, no strong language", () => {
    const misquotes = [/luke,? i am your father/i, /play it again,? sam/i, /beam me up,? scotty/i, /mirror,? mirror/i, /elementary,? my dear watson/i, /hello,? clarice/i];
    const strong = /\b(fuck|shit|bitch|cunt|nigg|fag|retard|ass\b)/i; // "damn" and "hell" allowed: owner kept two classics
    for (const x of QUOTES) {
      for (const m of misquotes) expect(x.text).not.toMatch(m);
      expect(x.text).not.toMatch(strong);
    }
  });
});

describe("quoteFor", () => {
  const at = (iso: string) => quoteFor(new Date(iso));

  test("it is the same all of one London day (00:00 to 23:59 BST)", () => {
    expect(at("2026-07-01T23:00:00Z")).toBe(at("2026-07-02T22:59:59Z")); // 00:00 to 23:59 BST on 2 July
  });

  test("it changes at London midnight, in summer and in winter", () => {
    expect(at("2026-07-01T22:59:59Z")).not.toBe(at("2026-07-01T23:00:00Z"));
    expect(at("2026-01-15T23:59:59Z")).not.toBe(at("2026-01-16T00:00:00Z"));
  });

  test("as many days in a row as there are quotes show every quote once", () => {
    const seen = new Set<string>();
    for (let i = 0; i < QUOTES.length; i++) seen.add(at(new Date(Date.UTC(2026, 0, 1 + i, 12)).toISOString()).text);
    expect(seen.size).toBe(QUOTES.length);
  });

  test("an empty list or a bad date falls back to a real quote", () => {
    expect(quoteFor(new Date(), [])).toBe(FALLBACK_QUOTE);
    expect(quoteFor(new Date(NaN))).toBe(FALLBACK_QUOTE);
  });
});
