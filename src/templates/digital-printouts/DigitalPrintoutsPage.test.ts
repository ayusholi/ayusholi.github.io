import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import data from "@/lib/content/data/digital-printouts.json";
import { small, validateDigitalPrintouts } from "@/lib/content/digital-printouts";
import { DigitalPrintoutsPage } from "./DigitalPrintoutsPage";

const content = validateDigitalPrintouts(data), { rolls } = content;
const render = (r: typeof rolls) => renderToStaticMarkup(createElement(DigitalPrintoutsPage, { ...content, rolls: r }));

test("with no collections: an intentional empty state, a way home, no plate or viewer", () => {
  const html = render([]);
  expect(html).toContain(data.empty.replace("'", "&#x27;"));
  expect(html).toContain('href="/"');
  expect(html).not.toMatch(/<dialog|class="plate"|class="wall"/);
});

test("every photo is a plain link to its full size, showing its small copy, with alt text; nothing invites contact", () => {
  const html = render(rolls);
  for (const f of rolls.flatMap((r) => r.frames)) {
    expect(html).toContain(`href="${f.src}"`);
    expect(html).toContain(`src="${small(f.src)}"`);
  }
  expect(html.match(/<img [^>]*alt=""/g)).toHaveLength(2); // the camera's still, and the empty viewer
  expect(html).not.toMatch(/mailto:|contact me|get in touch/i);
});

test("every collection has a piece of the plate, a name in the list and its own drawing", () => {
  const html = render(rolls);
  expect(new Set(rolls.map((r) => r.mark)).size).toBe(rolls.length);
  for (const r of rolls) {
    expect(html.split(`href="#roll-${r.id}"`).length - 1, r.id).toBeGreaterThanOrEqual(2);
    expect(html).toContain(`id="roll-${r.id}"`);
    expect(html).toContain(`id="mark-${r.mark}"`);
  }
});

test("no counts or dates on show, collections in the listed order, a quote with its author under the camera", () => {
  const html = render(rolls);
  expect(html.replace(/data-where="[^"]*"/g, "")).not.toMatch(/\d+ (collections|photos)\b|(Photo|Roll) \d+ of/i);
  expect(html).not.toMatch(/(January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/);
  expect(html.indexOf(rolls[0]!.title)).toBeLessThan(html.indexOf(rolls.at(-1)!.title));
  expect(html).toContain(data.quotes[0]!.by);
});
