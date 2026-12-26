// /digital-printouts/: the plate and its ways in, the walls of photos, the viewer, the switches,
// the fallbacks, and the 3D camera kept to its own screen.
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
const toCamera = (page: Page) => page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));

test("without JavaScript: every collection, photo and way home, the camera's photograph, no dead buttons", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(URL);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".plate")).toBeVisible();
  for (const r of data.rolls) await expect(page.getByRole("heading", { name: r.title, exact: true })).toBeVisible();
  await expect(page.locator(".frame__link img")).toHaveCount(frames.length);
  await expect(page.locator(".stage__still")).toBeVisible();
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
  await expect(page.locator("button:visible")).toHaveCount(0);
  await expect(page.locator("canvas")).toHaveCount(0);
  await ctx.close();
});

test("the plate has a piece for each collection; pointing at a piece or a name lights both", async ({ page }) => {
  await open(page);
  await expect(page.locator(".piece")).toHaveCount(data.rolls.length);
  await expect(page.locator(".index__link")).toHaveCount(data.rolls.length);
  const last = data.rolls.at(-1)!, first = data.rolls[0]!;
  await page.locator(".index__link").last().hover();
  await expect(page.locator(".piece.on")).toHaveAttribute("data-roll", last.id);
  await expect.poll(() => page.locator(".piece").first().evaluate((e) => Number(getComputedStyle(e).opacity))).toBeLessThan(0.5);
  await page.locator(".piece").first().hover();
  await expect(page.locator(".index__link.on")).toHaveText(first.title);
  await page.locator(".hero__title").hover();
  await expect(page.locator(".hero .on")).toHaveCount(0);
  await page.locator(".index__link").nth(1).focus(); // the keyboard's way
  await expect(page.locator(".piece.on")).toHaveAttribute("data-roll", data.rolls[1]!.id);
});

test("a piece opens its collection, clear of the bar, and there's a way back to the plate", async ({ page }) => {
  await open(page);
  const n = 5, roll = data.rolls[n]!;
  await page.locator(".piece").nth(n).click();
  await expect(page).toHaveURL(new RegExp(`#roll-${roll.id}$`));
  const title = page.getByRole("heading", { name: roll.title, exact: true });
  await expect(title).toBeInViewport();
  const bar = (await page.locator(".bar").boundingBox())!;
  await expect.poll(async () => Math.round((await page.locator(`#roll-${roll.id}`).boundingBox())!.y)).toBe(Math.round(bar.height));
  await page.locator(`#roll-${roll.id} .chapter__back a`).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

for (const width of [1440, 768])
  test(`photos stand in full rows, none cropped, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    const walls = await page.locator(".wall").evaluateAll((ws) => ws.map((w) => {
      const s = getComputedStyle(w), box = w.getBoundingClientRect(), right = box.right - parseFloat(s.paddingRight);
      const rows = new Map<number, DOMRect[]>();
      for (const f of w.children) { const b = f.getBoundingClientRect(); rows.set(Math.round(b.top), [...(rows.get(Math.round(b.top)) ?? []), b]); }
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
  await expect(html(page)).not.toHaveClass(/js-anim/);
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
    await page.waitForTimeout(1600); // the plate has mended
    const seen = await page.evaluate(async () => {
      const shift = await new Promise<number>((done) => {
        let n = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries() as (PerformanceEntry & { value: number })[]) n += e.value; }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => done(n), 100);
      });
      const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const cross = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      const words = [".hero__title", ".hero__lede", ".index"].map(box);
      return {
        shift, wide: document.documentElement.scrollWidth,
        plateMeets: words.filter((w) => cross(box(".plate"), w)).length, wordsMeet: words.filter((w, i) => words.some((v, j) => j > i && cross(w, v))).length,
        right: Math.max(...[...document.querySelectorAll(".index__link")].map((e) => e.getBoundingClientRect().right)),
        branch: cross(box(".camera__branch"), box(".camera__title")),
      };
    });
    expect(seen.shift).toBeLessThan(0.1);
    expect(seen.wide).toBe(width);
    expect(seen.right).toBeLessThanOrEqual(width);
    expect({ plate: seen.plateMeets, words: seen.wordsMeet, branch: seen.branch }).toEqual({ plate: 0, words: 0, branch: false });
  });

test("photos wait until they're near, load small, and every image is sized", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => { if (r.resourceType() === "image") asked.push(r.url()); });
  await open(page);
  await expect(page.locator(".frame__link img:not([loading=lazy])")).toHaveCount(0);
  await expect(page.locator("img:not([width])")).toHaveCount(1); // the viewer's, filled on open
  const photos = asked.filter((u) => u.includes("/digital-printouts/"));
  expect(photos.every((u) => u.includes("/small/"))).toBe(true);
  expect(photos.some((u) => u.endsWith(data.rolls.at(-1)!.frames.at(-1)!.src.split("/").pop()!))).toBe(false);
});

test("three.js stays in this section, out of the first load, and waits for the camera's screen", async ({ page, request }) => {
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

test("the flash switches the lights, from the bar and beside the camera, and the choice survives a reload", async ({ page }) => {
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
  await page.getByRole("button", { name: "Fire the flash" }).click();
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
      const bg = lum(getComputedStyle(document.body).backgroundColor);
      return [".hero__title", ".hero__lede", ".index__link", ".chapter__title", ".chapter__caption", ".link", ".camera__text", ".quote__text", ".quote__by span", ".bar__chip", ".bar__state"].filter((s) => {
        const c = lum(getComputedStyle(document.querySelector(s)!).color);
        return (Math.max(c, bg) + 0.05) / (Math.min(c, bg) + 0.05) < 4.5;
      });
    });
    expect(low).toEqual([]);
  });
