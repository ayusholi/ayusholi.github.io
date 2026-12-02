import { describe, expect, test } from "vitest";
import { layoutQuote, wrapLines } from "./engrave";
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
