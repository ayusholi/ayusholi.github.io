import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import data from "@/lib/content/data/digital-printouts.json";
import { small, validateDigitalPrintouts } from "@/lib/content/digital-printouts";
import { DigitalPrintoutsPage } from "./DigitalPrintoutsPage";

const content = validateDigitalPrintouts(data), { rolls } = content;
const render = (r: typeof rolls) => renderToStaticMarkup(createElement(DigitalPrintoutsPage, { ...content, rolls: r }));

test("with no collections: an intentional empty state, a way home, no scroll, camera or viewer", () => {
  const html = render([]);
  expect(html).toContain(data.empty.replace("'", "&#x27;"));
  expect(html).toContain('href="/"');
  expect(html).not.toMatch(/<dialog|class="painting"|class="wall"|type="radio"/);
});

test("every photo is a plain link to its full size, showing its small copy, with alt text; nothing invites contact", () => {
  const html = render(rolls);
  for (const f of rolls.flatMap((r) => r.frames)) {
    expect(html).toContain(`href="${f.src}"`);
    expect(html).toContain(`src="${small(f.src)}"`);
  }
  expect(html.match(/<img [^>]*alt=""/g)).toHaveLength(2 + 6 + rolls.length); // the camera's still, the empty viewer, the film behind the scroll, and the lens
  expect(html).not.toMatch(/mailto:|contact me|get in touch/i);
});

test("every collection has its drawing on the scroll, a canister to load, and a way through the lens", () => {
  const html = render(rolls);
  expect(new Set(rolls.map((r) => r.mark)).size).toBe(rolls.length);
  for (const r of rolls) {
    expect(html.split(`href="#roll-${r.id}"`).length - 1, r.id).toBeGreaterThanOrEqual(2);
    expect(html).toContain(`id="roll-${r.id}"`);
    expect(html).toContain(`id="mark-${r.mark}"`);
    expect(html).toContain(`id="film-${r.id}"`);
  }
});

test("no counts or dates on show, collections in the listed order, a quote with its author at the end", () => {
  const html = render(rolls);
  expect(html.replace(/data-where="[^"]*"/g, "")).not.toMatch(/\d+ ?(<[^>]*>)*(collections|photos|films)\b|(Photo|Roll) \d+ of/i);
  expect(html).not.toMatch(/(January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/);
  expect(html.indexOf(rolls[0]!.title)).toBeLessThan(html.indexOf(rolls.at(-1)!.title));
  expect(html).toContain(data.quotes[0]!.by);
  expect(html.match(/<input [^>]*checked=""/g)).toHaveLength(1); // one film loaded to start with
});
