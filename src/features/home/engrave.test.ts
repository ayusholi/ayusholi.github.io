import { describe, expect, test } from "vitest";
import { layoutEngraving, layoutQuote, wrapLines } from "./engrave";
import { QUOTES } from "./quotes";

// A deliberately wide, conservative measure: 0.62 em per character.
const measure = (s: string, size = 40) => s.length * size * 0.62;

describe("wrapLines", () => {
  test("breaks between words and keeps every word", () => {
    const lines = wrapLines("ONE TWO THREE FOUR", 90, (s) => s.length * 10);
    expect(lines).toEqual(["ONE TWO", "THREE", "FOUR"]);
    expect(lines.join(" ")).toBe("ONE TWO THREE FOUR");
  });

  test("a word wider than the line gets its own line instead of vanishing", () => {
    expect(wrapLines("A SUPERCALIFRAGILISTIC B", 50, (s) => s.length * 10)).toEqual(["A", "SUPERCALIFRAGILISTIC", "B"]);
  });
});

describe("layoutQuote", () => {
  test("every quote fits the caseback in at most 5 lines, 600 wide, at 40 units or more", () => {
    for (const x of QUOTES) {
      const text = `“${x.text}”`.toUpperCase();
      const { size, lines } = layoutQuote(text, measure);
      expect(lines.length, x.text).toBeLessThanOrEqual(5);
      expect(Math.max(...lines.map((l) => measure(l, size))), x.text).toBeLessThanOrEqual(600);
      expect(size).toBeGreaterThanOrEqual(40);
    }
  });

  test("short quotes get big type, long ones shrink", () => {
    expect(layoutQuote("ROSEBUD.", measure).size).toBe(56);
    const long = `“${QUOTES.reduce((a, b) => (b.text.length > a.text.length ? b : a)).text}”`.toUpperCase();
    expect(layoutQuote(long, measure).size).toBeLessThan(56);
  });
});

describe("layoutQuote never draws past the disc", () => {
  test("one very long word shrinks to the floor and keeps a line of its own", () => {
    const { size, lines } = layoutQuote("A PNEUMONOULTRAMICROSCOPICSILICOVOLCANOCONIOSIS B", measure);
    expect(size).toBe(40);
    expect(lines).toContain("PNEUMONOULTRAMICROSCOPICSILICOVOLCANOCONIOSIS"); // drawCaseback condenses it to 600 with fillText's maxWidth
  });
});

describe("layoutEngraving", () => {
  const cite = (s: string) => s.length * 21; // Martian Mono at the citation's 30 units
  const long = "THE LORD OF THE RINGS: THE FELLOWSHIP OF THE RING (2001)";
  // a quote that fills 5 lines of 56 to the last unit, whatever width it is given
  const full = (text: string, width: number) => layoutEngraving("A B C D E", text, (t) => (t.includes(" ") ? 10_000 : width), cite);

  test("a title that fits stays on one line, where it always was", () => {
    const l = layoutEngraving("ROSEBUD.", "CITIZEN KANE (1941)", measure, cite);
    const top = 500 - (56 * 1.2 + 80) / 2;
    expect(l.cite).toEqual([{ text: "CITIZEN KANE (1941)", y: top + 56 * 1.2 + 16 + 36 }]);
    expect(l.width).toBe(600);
  });

  test("a long title wraps, keeping every word, each line within 560", () => {
    const l = layoutEngraving("ROSEBUD.", long, measure, cite);
    expect(l.cite.map((c) => c.text).join(" ")).toBe(long);
    for (const c of l.cite) expect(cite(c.text)).toBeLessThanOrEqual(560);
  });

  test("every film in the list takes at most 3 lines", () => {
    for (const q of QUOTES) expect(layoutEngraving("A", `${q.film} (${q.year})`.toUpperCase(), measure, cite).cite.length, q.film).toBeLessThanOrEqual(3);
  });

  test("the longest quote layout and the longest title stay inside the inner disc", () => {
    for (const title of ["ROCKY (1976)", "THE CURIOUS CASE OF BENJAMIN BUTTON (2008)", long]) {
      const { width } = full(title, 600);
      const l = full(title, width); // lines as wide as the layout allows
      expect(l.lines).toHaveLength(5);
      // the far corner of each line's box: half its width across, half a capital (0.36 em) past its middle
      const corner = (y: number, w: number, size: number) => Math.hypot(w / 2, Math.abs(y - 500) + size * 0.36);
      for (const y of l.ys) expect(corner(y, l.width, l.size), title).toBeLessThanOrEqual(372);
      for (const c of l.cite) expect(corner(c.y, cite(c.text), 30), title).toBeLessThanOrEqual(372);
    }
  });
});
