import { expect, test } from "vitest";
import { MarkSchema } from "@/lib/content/content-types";
import { GROUND, PAINTING, SCENE } from "./painting";

test("the scroll has every drawing once, whole, with its name inside the paper", () => {
  expect(SCENE.map((s) => s.mark).sort()).toEqual([...MarkSchema.options].sort());
  for (const s of SCENE) {
    expect(s.art, s.mark).not.toMatch(/NaN|undefined|Infinity/);
    for (const tag of ["g", "clipPath"]) expect(s.art.split(`<${tag}`).length, s.mark).toBe(s.art.split(`</${tag}>`).length);
    expect(s.x).toBeGreaterThan(60);
    expect(s.x).toBeLessThan(PAINTING.w - 60);
    expect(s.y).toBeLessThan(PAINTING.h - 22);
  }
  expect(GROUND).not.toMatch(/NaN|undefined/);
  expect(SCENE.reduce((n, s) => n + s.art.length, GROUND.length)).toBeLessThan(80_000);
});
