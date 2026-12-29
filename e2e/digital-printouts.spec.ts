// /digital-printouts/: the painted scroll and its ways in, the camera and its films, the rows of photos,
// the viewer, the switches, the fallbacks, and the 3D camera kept out of the first load.
import { expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import data from "../src/lib/content/data/digital-printouts.json" with { type: "json" };

test.use({ launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

const URL = "/digital-printouts/";
const frames = data.rolls.flatMap((r) => r.frames);
const html = (page: Page) => page.locator("html");
// a runner with two cores would be given the photographed camera, not the still tier
const cores = () => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 });
/** The controller has run (it fills in the switches' words) and its late parts have loaded. */
const open = async (page: Page, query = "") => {
  await page.goto(URL + query);
  await expect(page.locator("[data-flash] .bar__state")).not.toBeEmpty();
  await page.waitForLoadState("networkidle");
};
const toCamera = (page: Page) => page.evaluate(() => document.querySelector(".camera")!.scrollIntoView({ behavior: "instant" }));
const atCollection = (page: Page, id: string) => expect.poll(() => page.evaluate((s) => Math.abs(Math.round(document.querySelector(s)!.getBoundingClientRect().top - document.querySelector(".bar")!.getBoundingClientRect().height)), `#roll-${id}`)).toBe(0);

test("without JavaScript: every collection, photo and way home, a camera that takes a film, no dead buttons", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(URL);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".painting")).toBeVisible();
  for (const r of data.rolls) await expect(page.getByRole("heading", { name: r.title, exact: true })).toBeVisible();
  await expect(page.locator(".frame__link img")).toHaveCount(frames.length);
  await expect(page.locator(".stage__still")).toBeVisible();
  await page.locator(".shelf__film").nth(2).click();
  await expect(page.locator(".loaded__film:visible .loaded__title")).toHaveText(data.rolls[2]!.title);
  await expect(page.locator(".lens__photo:visible")).toHaveAttribute("data-film", data.rolls[2]!.id);
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
  await expect(page.locator("button:visible")).toHaveCount(0);
  await expect(page.locator("canvas")).toHaveCount(0);
  await ctx.close();
});

test("a drawing opens its collection, clear of the bar, and there's a way back to the scroll", async ({ page }) => {
  await open(page, "?tier=2d");
  await expect(page.locator(".way")).toHaveCount(data.rolls.length);
  for (const roll of [data.rolls[5]!, data.rolls[1]!]) {
    await page.locator(".way", { hasText: roll.title }).locator(".way__name").click();
    await expect(page).toHaveURL(new RegExp(`#roll-${roll.id}$`));
    await atCollection(page, roll.id);
    await page.locator(`#roll-${roll.id} .chapter__back a`).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  }
});

test("a drawing clicked while the wheel is still gliding opens its collection", async ({ page }) => {
  await open(page, "?tier=2d");
  const roll = data.rolls[5]!, name = page.locator(".way", { hasText: roll.title }).locator(".way__name");
  await name.hover();
  await page.mouse.wheel(0, 120);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await name.click();
  await atCollection(page, roll.id);
});

test("scrolling winds the painting up off the film; tabbing back to a drawing unrolls it", async ({ page }) => {
  await open(page, "?tier=2d");
  const clip = () => page.locator(".scroll__view").evaluate((e) => getComputedStyle(e).clipPath);
  const rod = () => page.locator(".scroll__carry").evaluate((e) => e.getBoundingClientRect().left);
  const from = await rod();
  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: "instant" }));
  await expect.poll(clip).toBe("inset(0px 0px 0px 100%)");
  expect(await rod()).toBeGreaterThan(from + 1000);
  await expect(page.locator(".scroll__reel a").first()).toHaveAttribute("tabindex", "-1"); // the painting's links are the ones to tab through
  await page.keyboard.press("Tab"); // so that focus counts as the keyboard's
  await page.locator(".way").nth(4).focus();
  await expect.poll(clip).toBe("none");
});

test("each canister puts its cover photo and words in the camera, and the shutter opens it", async ({ page }) => {
  await open(page, "?tier=2d");
  await toCamera(page);
  const shown = page.locator(".loaded__film:visible"), lens = page.locator(".lens__photo:visible");
  await expect(shown.locator(".loaded__title")).toHaveText(data.rolls[0]!.title);
  await page.locator("[name=film]").first().focus(); // arrow keys, as in any set of radios
  for (const roll of data.rolls.slice(1, 4)) {
    await page.keyboard.press("ArrowRight");
    await expect(shown.locator(".loaded__title")).toHaveText(roll.title);
    await expect(lens).toHaveAttribute("src", roll.frames[roll.cover.frame - 1]!.src.replace("/digital-printouts/", "/digital-printouts/small/"));
  }
  const roll = data.rolls[3]!;
  for (let i = 0; i < 2; i++) { // the second time the address doesn't change, and it still goes there
    await toCamera(page);
    await shown.locator("[data-open]").click();
    await expect(page.locator("html:active-view-transition")).toHaveCount(1);
    await atCollection(page, roll.id);
    await expect(page.locator("html:active-view-transition")).toHaveCount(0);
    await expect(page).toHaveURL(new RegExp(`#roll-${roll.id}$`));
  }
});

test("with a modifier key the shutter is an ordinary link", async ({ page, context }) => {
  await open(page, "?tier=2d");
  await toCamera(page);
  const tab = context.waitForEvent("page");
  await page.locator("[data-open]:visible").click({ modifiers: ["ControlOrMeta"] });
  await (await tab).waitForURL(new RegExp(`#roll-${data.rolls[0]!.id}$`));
  await expect(page).not.toHaveURL(/#/);
});

test("films picked in a hurry: the live lens ends on the last one", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); // a small lens and no shadows: drawn in software, the full one nearly runs out the clock
  await open(page, "?tier=lite");
  await toCamera(page);
  await expect(html(page)).toHaveAttribute("data-tier", "lite", { timeout: 30_000 });
  await page.waitForTimeout(1500);
  // the middle of the lens, averaged: every cover has its own colour
  const colour = async () => {
    const b = (await page.locator(".lens").boundingBox())!, w = b.width * 0.4;
    const png = await page.screenshot({ clip: { x: b.x + (b.width - w) / 2, y: b.y + (b.height - w) / 2, width: w, height: w } });
    return page.evaluate(async (b64) => {
      const img = new Image(), x = document.createElement("canvas").getContext("2d")!;
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const w = (x.canvas.width = img.width), h = (x.canvas.height = img.height), sum = [0, 0, 0];
      x.drawImage(img, 0, 0);
      x.getImageData(0, 0, w, h).data.forEach((v, i) => { if (i % 4 < 3) sum[i % 4]! += v; });
      return sum.map((v) => v / (w * h));
    }, png.toString("base64"));
  };
  const pick = (n: number) => page.locator("[name=film]").nth(n).evaluate((e: HTMLInputElement) => e.click());
  const near = (a: number[], b: number[]) => Math.max(...a.map((v, i) => Math.abs(v - b[i]!)));
  await pick(2); await page.waitForTimeout(2500);
  const two = await colour();
  await pick(5); await page.waitForTimeout(2500);
  const five = await colour();
  expect(near(two, five), "the lens changed").toBeGreaterThan(12);
  await pick(1); await pick(3); await pick(5); await pick(2);
  await page.waitForTimeout(2500);
  expect(near(await colour(), two)).toBeLessThan(6);
});

for (const width of [1440, 768])
  test(`photos stand in full rows, none cropped, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    const walls = await page.locator(".wall").evaluateAll((ws) => ws.map((w) => {
      const s = getComputedStyle(w), box = w.getBoundingClientRect(), right = box.right - parseFloat(s.paddingRight);
      const rows = new Map<number, DOMRect[]>();
      for (const f of w.querySelectorAll(".frame")) { const b = f.getBoundingClientRect(); rows.set(Math.round(b.top), [...(rows.get(Math.round(b.top)) ?? []), b]); }
      const img = [...w.querySelectorAll("img")];
      return {
        short: [...rows.values()].map((r) => Math.abs(right - Math.max(...r.map((b) => b.right)))).filter((d) => d > 1.5),
        cropped: img.filter((i) => Math.abs(i.clientWidth / i.clientHeight / (Number(i.getAttribute("width")) / Number(i.getAttribute("height"))) - 1) > 0.03).length,
      };
    }));
    expect(walls).toHaveLength(data.rolls.length);
    for (const w of walls) expect(w).toEqual({ short: [], cropped: 0 });
  });

test("reduced motion: nothing animates, the camera stands still, and Esc lands on the photo last seen", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  await ctx.addInitScript(cores);
  const page = await ctx.newPage();
  await open(page);
  await page.locator(".frame__link").first().focus();
  await page.keyboard.press("Enter");
  const first = data.rolls[0]!.frames.length;
  for (let i = 0; i < first; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  const last = page.locator(`.frame__link[data-i="${first}"]`);
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport();
  await toCamera(page);
  await expect(html(page)).toHaveAttribute("data-tier", "still", { timeout: 30_000 });
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  await page.locator(".bar [data-flash]").click();
  await expect(html(page)).toHaveAttribute("data-theme", "light");
  await page.waitForTimeout(475);
  expect(await page.locator(".camera").evaluate((e) => getComputedStyle(e).getPropertyValue("--k") || "1")).toBe("1"); // no dolly zoom
  await ctx.close();
});

test("the viewer: keyboard in, across collections, Esc out, focus back, page held still", async ({ page }) => {
  await open(page);
  const first = data.rolls[0]!.frames.length;
  await page.locator(".frame__link").first().focus();
  await page.keyboard.press("Enter");
  const dialog = page.locator("dialog.viewer");
  await expect(dialog).toHaveAttribute("open", "");
  await expect(page.locator(".viewer__img")).toHaveAttribute("src", frames[0]!.src); // the full photo, not the small copy
  await expect(page.locator(".viewer__img")).toHaveAttribute("alt", frames[0]!.alt);
  expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
  const y = await page.evaluate(() => scrollY);
  for (let i = 0; i < first; i++) await page.keyboard.press("ArrowRight");
  await expect(page.locator("#viewer-title")).toHaveText(data.rolls[1]!.title);
  await expect(page.locator("[data-viewer-pos]")).toHaveText(`Photo 1 of ${data.rolls[1]!.frames.length}`);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toHaveAttribute("open", "");
  await expect(page.locator(`.frame__link[data-i="${first}"]`)).toBeFocused();
  // a click, a swipe and the Close button
  await page.locator(".frame__link").first().click();
  await expect(dialog).toHaveAttribute("open", "");
  const box = (await page.locator(".viewer__img").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("[data-viewer-pos]")).toContainText("Photo 2");
  await page.getByRole("button", { name: /close/i }).click();
  await expect(dialog).not.toHaveAttribute("open", "");
});

test("on a phone: a real touch swipe steps the viewer, and nothing scrolls sideways", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await open(page, "?tier=2d");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.locator(".frame__link").first().tap();
  await expect(page.locator("dialog.viewer")).toHaveAttribute("open", "");
  await page.waitForTimeout(700);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: 400 }] });
  await touch("touchStart", 320);
  for (const x of [280, 220, 160, 100]) await touch("touchMove", x);
  await touch("touchEnd", 100);
  await expect(page.locator("[data-viewer-pos]")).toContainText("Photo 2");
  await ctx.close();
});

for (const [width, height] of [[1440, 900], [1280, 720], [1024, 768], [821, 900], [390, 844]] as const)
  test(`nothing spills or overlaps at ${width}x${height}, and the layout holds still`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(`${URL}?tier=2d`);
    await page.waitForLoadState("networkidle");
    const seen = await page.evaluate(async () => {
      const shift = await new Promise<number>((done) => {
        let n = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries() as (PerformanceEntry & { value: number })[]) n += e.value; }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => done(n), 100);
      });
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const cross = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      const meet = (names: string[]) => { const b = names.map(box); return names.filter((_, i) => b.some((v, j) => j !== i && cross(b[i]!, v))); };
      const names = [...document.querySelectorAll(".way__name")].map((e) => e.getBoundingClientRect());
      return {
        shift, wide: document.documentElement.scrollWidth,
        hero: meet([".hero__title", ".hero__lede", ".scroll"]), camera: meet([".camera__words", ".stage", ".loaded", ".shelf"]),
        names: names.filter((a, i) => names.some((b, j) => j > i && cross(a, b))).length,
      };
    });
    expect(seen.shift).toBeLessThan(0.1);
    expect(seen.wide).toBe(width);
    expect({ hero: seen.hero, camera: seen.camera, names: seen.names }).toEqual({ hero: [], camera: [], names: 0 });
  });

test("photos wait until they're near, load small, and every image is sized", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => { if (r.resourceType() === "image") asked.push(r.url()); });
  await open(page);
  await expect(page.locator(".frame__link img:not([loading=lazy])")).toHaveCount(0);
  await expect(page.locator("img:not([width])")).toHaveCount(1); // the viewer's, filled on open
  const photos = asked.filter((u) => u.includes("/digital-printouts/"));
  const wide = data.rolls.map((r) => r.frames[r.cover.frame - 1]!).filter((f) => f.width > f.height); // landscapes on the hero's reel
  expect(photos.every((u) => u.includes("/small/") || wide.some((f) => u.endsWith(f.src)))).toBe(true);
  expect(photos.some((u) => u.endsWith(data.rolls.at(-1)!.frames.at(-1)!.src.split("/").pop()!))).toBe(false);
});

for (const reducedMotion of ["no-preference", "reduce"] as const)
  test(`three.js stays in this section, out of the first load, and waits for the camera's screen (motion: ${reducedMotion})`, async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion }); // reduced, the hero is one screen tall and the camera right under it
  const dir = "out/_next/static/chunks";
  const ours = readdirSync(dir).filter((f) => f.endsWith(".js") && /photo-camera|photo-theme/.test(readFileSync(`${dir}/${f}`, "utf8")));
  const camera = ours.filter((f) => readFileSync(`${dir}/${f}`, "utf8").includes("photo-camera"));
  expect(camera.length).toBeGreaterThan(0);
  for (const path of ["/", "/archive/", "/the-terminal/", "/run-and-debug/my-journey/"]) {
    const body = await (await request.get(path)).text();
    for (const f of ours) expect(body, `${path} loads ${f}`).not.toContain(f);
  }
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  const fetched = () => camera.some((f) => asked.some((u) => u.endsWith(f)));
  await open(page, "?tier=full");
  await page.waitForTimeout(500);
  expect(fetched()).toBe(false);
  await toCamera(page);
  await expect.poll(fetched).toBe(true);
});

test("the 3D camera is built only once the page stops moving: building it freezes the page", async ({ page }) => {
  await open(page, "?tier=full");
  const canvases = await page.evaluate(async () => {
    for (let y = 0; y <= 2000; y += 40) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 50)); }
    return document.querySelectorAll(".stage canvas").length;
  });
  expect(canvases).toBe(0);
  await expect(page.locator(".stage canvas")).toHaveCount(1, { timeout: 20_000 });
});

test("the camera's photograph stands in until the live one is ready, and losing the GPU brings the 3D back", async ({ page }) => {
  let let3D = () => {};
  const held = new Promise<void>((r) => { let3D = r; });
  await page.route(/chunks\/.*\.js/, async (route) => {
    const response = await route.fetch(), body = await response.text();
    if (body.includes("photo-camera")) await held;
    await route.fulfill({ response, body });
  });
  await open(page, "?tier=full");
  await toCamera(page);
  await page.waitForTimeout(500);
  await expect(page.locator(".stage__still")).toBeVisible();
  let3D();
  await expect(html(page)).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  await expect(page.locator(".stage__still")).toBeHidden();
  await page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".stage canvas")!; c.dataset.old = ""; c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(); });
  await expect(page.locator(".stage canvas:not([data-old])")).toHaveCount(1, { timeout: 20_000 });
  await expect(html(page)).toHaveAttribute("data-tier", "full");
});

test("the homepage links here, and this page links home", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(`.bar a[href="${URL}"]`)).toHaveText("Digital Printouts");
  await expect(page.getByRole("link", { name: "See the photos" })).toHaveAttribute("href", URL);
  await page.goto(URL);
  await expect(page.locator('.bar a[href="/"]')).toHaveCount(2);
});

test("the flash switches the lights, and the choice survives a reload", async ({ page }) => {
  await open(page);
  const flash = page.locator(".bar [data-flash]"), ground = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
  await expect(flash).toHaveAttribute("aria-pressed", "false");
  await flash.click();
  await expect(html(page)).toHaveAttribute("data-theme", "light");
  await expect(flash).toHaveAttribute("aria-pressed", "true");
  await expect.poll(ground).toBe("rgb(226, 230, 223)");
  await page.reload();
  await expect(html(page)).toHaveAttribute("data-theme", "light");
  await expect(flash.locator(".bar__state")).toHaveText("light");
  await flash.click();
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
});

test("flash pressed twice in a hurry ends in the starting theme, the sun back to size", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page, "?tier=full");
  await toCamera(page);
  await expect(html(page)).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  const sun = () => page.evaluate(() => getComputedStyle(document.querySelector(".stage")!, "::before").scale);
  const flash = page.locator(".bar [data-flash]");
  await flash.click();
  await expect.poll(sun).not.toMatch(/^(none|1)$/); // the lens is moving
  await flash.click();
  await page.waitForTimeout(1500);
  await expect(html(page)).toHaveAttribute("data-theme", "dark");
  await expect.poll(sun).toBe("1");
  expect(errors).toEqual([]);
});

test("sound can be muted, and quotes can be stepped and paused", async ({ page }) => {
  await open(page);
  const sound = page.locator("[data-sound]");
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound.locator(".bar__state")).toHaveText("off");
  const by = page.locator(".quote__item:not([hidden]) .quote__by"), q0 = await by.textContent();
  await page.locator("[data-quote-next]").click();
  await expect(by).not.toHaveText(q0!);
  const pause = page.locator("[data-quote-pause]");
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
});

for (const theme of ["dark", "light"])
  test(`words are readable with the lights ${theme === "dark" ? "off" : "on"}`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("photo-theme", t), theme);
    await open(page, "?tier=2d");
    const low = await page.evaluate(() => {
      const lum = (c: string) => { const [r, g, b] = c.match(/[\d.]+/g)!.map((v) => { const s = Number(v) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }) as [number, number, number]; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const ground = (e: Element | null): string => { const c = e ? getComputedStyle(e).backgroundColor : getComputedStyle(document.documentElement).backgroundColor; return e && /, 0\)$/.test(c) ? ground(e.parentElement) : c; };
      return [".hero__title", ".hero__lede", ".camera__text", ".loaded__caption", ".shutter", ".shelf__film span", ".chapter--alt .chapter__title", ".chapter--alt .chapter__caption", ".chapter:not(.chapter--alt) .chapter__caption", ".link", ".film__edge", ".part", ".end__title", ".quote__text", ".quote__by span", ".bar__chip", ".bar__state"].filter((s) => {
        const e = document.querySelector(s)!, c = lum(getComputedStyle(e).color), bg = lum(ground(e));
        return (Math.max(c, bg) + 0.05) / (Math.min(c, bg) + 0.05) < 4.5;
      });
    });
    expect(low).toEqual([]);
  });
