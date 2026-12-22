import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import data from "@/lib/content/data/digital-printouts.json";
import { DigitalPrintoutsPage } from "./DigitalPrintoutsPage";

const render = (rolls: typeof data.rolls) => renderToStaticMarkup(createElement(DigitalPrintoutsPage, { ...data, rolls }));

test("with no rolls: an intentional empty state, a way home, no strip or viewer", () => {
  const html = render([]);
  expect(html).toContain(data.empty.replace("'", "&#x27;"));
  expect(html).toContain('href="/"');
  expect(html).not.toMatch(/\d+ (rolls|frames)\b|ROLL \d/i); // no counts, even of nothing
  expect(html).not.toContain("<dialog");
  expect(html).not.toContain('class="strip"');
});

test("every frame is a plain link to its photo with alt text, and nothing invites contact", () => {
  const html = render(data.rolls);
  for (const f of data.rolls.flatMap((r) => r.frames)) expect(html).toContain(`href="${f.src}"`);
  expect((html.match(/<img [^>]*alt=""/g) ?? []).length).toBe(data.rolls.length ? 4 + data.rolls.length : 0); // the hero's two decorative copies, the camera's still, each roll's opener (its frame carries the alt) and the empty viewer
  expect(html).not.toMatch(/mailto:|contact me|get in touch/i);
});

test("no counts or dates on show, rolls in the listed order, a quote with its author under the camera", () => {
  const html = render(data.rolls);
  const visible = html.replace(/<span class="sr-only">[^<]*<\/span>/g, "");
  expect(visible).not.toMatch(/\d+ (rolls|frames)\b|Roll \d+ of|ROLL \d/i);
  expect(visible).not.toMatch(/(January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d/);
  expect(html.indexOf(data.rolls[0]!.title)).toBeLessThan(html.indexOf(data.rolls.at(-1)!.title));
  expect(html).toContain(data.quotes[0]!.by);
});
