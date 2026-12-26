import { expect, test } from "vitest";
import { MarkSchema } from "@/lib/content/content-types";
import { symbols } from "./marks";

test("every drawing is there once, whole, in the page's own colours, and light enough to inline", () => {
  const all = MarkSchema.options, svg = symbols([...all, ...all]);
  for (const m of all) expect(svg.split(`id="mark-${m}"`)).toHaveLength(2);
  expect(svg).not.toMatch(/NaN|undefined|Infinity|#[0-9a-f]{3,6}"/i);
  for (const tag of ["g", "symbol", "clipPath"]) expect(svg.split(`<${tag}`).length, tag).toBe(svg.split(`</${tag}>`).length);
  expect(svg.length).toBeLessThan(90_000);
});
