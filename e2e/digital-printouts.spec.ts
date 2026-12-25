// /digital-printouts/: content in the HTML, the fallbacks, the viewer, and the 3D kept to this section.
import { chromium, expect, test, type Page } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import data from "../src/lib/content/data/digital-printouts.json" with { type: "json" };

test.use({ launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

const URL = "/digital-printouts/";
const frames = data.rolls.flatMap((r) => r.frames);
// a runner with two cores would be given the flat camera, not the still tier
const cores = () => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 });
const settle = (page: Page) => page.waitForFunction(() => !document.documentElement.classList.contains("boot"));

test("every roll and photo is in the static HTML", async ({ request }) => {
  const html = await (await request.get(URL)).text();
  for (const r of data.rolls) expect(html).toContain(r.title);
  for (const f of frames) expect(html).toContain(`href="${f.src}"`);
});

test("without JavaScript: titles, photos and the way home, no canvas", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(URL);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".frame__link img")).toHaveCount(frames.length);
  await expect(page.locator(".frame__link").first()).toBeVisible();
  await expect(page.locator(".poster")).toBeVisible();
  await expect(page.locator('a[href="/"]').first()).toBeVisible();
  expect(await page.locator("canvas").count()).toBe(0);
  await ctx.close();
});

test("reduced motion: no pinning, no iris clip, the still tier, nothing animating", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  await ctx.addInitScript(cores);
  const page = await ctx.newPage();
  await page.goto(URL);
  await settle(page);
  await expect(page.locator("html")).toHaveAttribute("data-tier", "still");
  await expect(page.locator(".meter__needle")).toHaveCSS("transition-duration", "0s"); // it jumps
  expect(await page.evaluate(() => document.documentElement.classList.contains("pin") || document.documentElement.classList.contains("js-anim"))).toBe(false);
  await page.evaluate(() => window.scrollTo(0, innerHeight * 3));
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => document.querySelector<HTMLElement>(".hero__iris")?.style.clipPath ?? "")).toBe("");
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length)).toBe(0);
  expect(data.rolls.map((r) => r.title)).toContain(await page.locator("[data-pos]").textContent());
  await ctx.close();
});

test("reduced motion: closing the viewer after crossing rolls lands focus on a visible frame", async ({ browser }) => {
  test.skip(data.rolls.length < 2, "needs two rolls");
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  await ctx.addInitScript(cores);
  const page = await ctx.newPage();
  await page.goto(URL);
  await settle(page);
  await page.locator(".frame__link").first().focus();
  await page.keyboard.press("Enter");
  for (let i = 0; i < data.rolls[0]!.frames.length; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog.viewer")).not.toHaveAttribute("open", "");
  await page.waitForTimeout(200);
  const box = await page.evaluate(() => { const b = document.activeElement!.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, i: (document.activeElement as HTMLElement).dataset.i }; });
  expect(box.i).toBe(String(data.rolls[0]!.frames.length));
  expect(box.t).toBeLessThan(900); expect(box.b).toBeGreaterThan(0);
  expect(box.l).toBeLessThan(1440); expect(box.r).toBeGreaterThan(0);
  await ctx.close();
});

test("the viewer: keyboard in, across rolls, Esc out, focus back, page held still", async ({ page }) => {
  test.skip(frames.length < 3, "needs a few frames");
  await page.goto(URL);
  await settle(page);
  const first = data.rolls[0]!.frames.length;
  await page.locator(".frame__link").first().focus();
  await page.keyboard.press("Enter");
  const dialog = page.locator("dialog.viewer");
  await expect(dialog).toHaveAttribute("open", "");
  await expect(dialog).toHaveAttribute("aria-labelledby", "viewer-title");
  expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
  const y = await page.evaluate(() => scrollY);
  for (let i = 1; i < first; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight"); // over the roll boundary
  await expect(page.locator("#viewer-title")).toHaveText(data.rolls[1]!.title);
  await expect(page.locator("[data-viewer-pos]")).toHaveText(`Frame 1 of ${data.rolls[1]!.frames.length}`);
  await expect(page.locator(".viewer__img")).toHaveAttribute("src", data.rolls[1]!.frames[0]!.src);
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toHaveAttribute("open", "");
  expect(await page.evaluate(() => (document.activeElement as HTMLElement)?.dataset.i)).toBe(String(first));
  // swipe and the Close button
  await page.locator(".frame__link").first().focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveAttribute("open", "");
  const box = (await page.locator(".viewer__img").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator("[data-viewer-pos]")).toContainText("Frame 2");
  await page.getByRole("button", { name: /close/i }).click();
  await expect(dialog).not.toHaveAttribute("open", "");
});

test("on a phone: a real touch swipe steps the viewer, and nothing scrolls sideways", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(URL);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.locator(".frame__link").first().tap();
  await expect(page.locator("dialog.viewer")).toHaveAttribute("open", "");
  await page.waitForTimeout(700);
  const cdp = await ctx.newCDPSession(page);
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x: number) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: 400 }] });
  await touch("touchStart", 320);
  for (const x of [280, 220, 160, 100]) await touch("touchMove", x);
  await touch("touchEnd", 100);
  await expect(page.locator("[data-viewer-pos]")).toContainText("Frame 2");
  await ctx.close();
});

test("a mouse click on a frame that isn't centred opens it", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  const big = data.rolls.findIndex((r) => r.frames.length >= 4);
  test.skip(big < 0, "needs a roll of 4+ frames");
  await page.evaluate((i) => { const r = document.querySelectorAll<HTMLElement>(".roll")[i]!; window.scrollTo(0, r.offsetTop + 10); }, big);
  await page.waitForTimeout(500);
  const second = page.locator(".roll").nth(big).locator(".frame__link").nth(1);
  const box = (await second.boundingBox())!;
  const w = page.viewportSize()!.width;
  await page.mouse.click(Math.min(box.x + box.width / 2, (box.x + w) / 2), box.y + box.height / 2); // on the part that's on screen
  await expect(page.locator("dialog.viewer")).toHaveAttribute("open", "");
  await expect(page.locator("[data-viewer-pos]")).toContainText("Frame 2 of");
});

test("on desktop the page never scrolls sideways", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  await page.evaluate(() => window.scrollTo(800, innerHeight * 4));
  expect(await page.evaluate(() => scrollX)).toBe(0);
});

test("scrolling moves the AF lock and the position readout; layout holds still", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  await page.evaluate(() => new PerformanceObserver(() => {}).observe({ type: "layout-shift", buffered: true }));
  const read = () => page.evaluate(() => [document.querySelector<SVGElement>("[data-af-lock]")!.style.transform, document.querySelector("[data-pos]")!.textContent]);
  const before = await read();
  const roll = await page.evaluate(() => document.querySelectorAll<HTMLElement>(".roll")[1]!.offsetTop);
  await page.evaluate((y) => window.scrollTo(0, y + 300), roll);
  await page.waitForTimeout(800);
  const after = await read();
  expect(after[1]).toBe(data.rolls[1]!.title);
  // every pinned roll whose film is wider than the view actually slides, and its head stays clear of the bar
  const runs = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>(".roll")].map((r) => [r.offsetHeight - innerHeight, r.querySelector<HTMLElement>(".strip__track")!.scrollWidth - r.querySelector<HTMLElement>(".strip")!.clientWidth]));
  for (const [run, over] of runs) expect(run).toBe(Math.max(0, over!));
  expect(runs.some(([run]) => run! > 0)).toBe(true);
  expect(after[0]).not.toBe(before[0]);
  for (let y = 0; y < 6; y++) { await page.mouse.wheel(0, 900); await page.waitForTimeout(120); }
  const cls = await page.evaluate(() => performance.getEntriesByType("layout-shift").reduce((n, e) => n + ((e as PerformanceEntry & { hadRecentInput: boolean; value: number }).hadRecentInput ? 0 : (e as PerformanceEntry & { value: number }).value), 0));
  expect(cls).toBeLessThan(0.1);
});

test("only the cover loads eagerly; every image is sized", async ({ page }) => {
  await page.goto(URL);
  expect(await page.locator(".frame__link img:not([loading=lazy])").count()).toBe(0);
  expect(await page.locator("img:not([width])").count()).toBe(1); // the viewer's, filled on open
});

test("on desktop, a roll's photos are fetched and decoded before it scrolls in", async ({ page }) => {
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode;
    HTMLImageElement.prototype.decode = function () { this.dataset.decoded = ""; return decode.call(this); };
  });
  await page.goto(URL);
  await settle(page);
  const last = page.locator(".chapter").first().locator(".frame__link img").last(); // far off to the side: nothing else would fetch it yet
  expect(await last.evaluate((i: HTMLImageElement) => i.complete)).toBe(false);
  await page.evaluate(() => scrollTo({ top: document.querySelector<HTMLElement>(".chapter")!.offsetTop - innerHeight * 1.5, behavior: "instant" }));
  await expect.poll(() => last.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  await expect(last).toHaveAttribute("data-decoded", "");
});

test("on desktop, a jump down the page doesn't fetch the rolls it passes", async ({ page }) => {
  test.skip(data.rolls.length < 5, "needs rolls to pass");
  await page.goto(URL);
  await settle(page);
  const lastOf = (n: number) => page.locator(".chapter").nth(n).locator(".frame__link img").last();
  await page.locator(".index__link").last().click(); // smooth: it runs through every roll on the way
  await expect.poll(() => lastOf(data.rolls.length - 1).evaluate((i: HTMLImageElement) => i.complete), { timeout: 15_000 }).toBe(true);
  for (const n of [1, 2]) expect(await lastOf(n).getAttribute("loading"), `roll ${n}`).toBe("lazy");
});

test("the 3D camera stays in this section and out of the first load", async ({ request }) => {
  const dir = "out/_next/static/chunks";
  const ours = readdirSync(dir).filter((f) => f.endsWith(".js") && /photo-camera|data-fstop/.test(readFileSync(`${dir}/${f}`, "utf8")));
  expect(ours.length).toBeGreaterThan(0);
  const camera = ours.filter((f) => readFileSync(`${dir}/${f}`, "utf8").includes("photo-camera"));
  expect(await (await request.get(URL)).text()).not.toMatch(new RegExp(camera.join("|")));
  for (const path of ["/", "/archive/", "/the-terminal/", "/run-and-debug/my-journey/"]) {
    const html = await (await request.get(path)).text();
    for (const f of ours) expect(html, `${path} loads ${f}`).not.toContain(f);
  }
});

test("the homepage links here, and this page links home", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(`.bar a[href="${URL}"]`)).toHaveText("Digital Printouts");
  await expect(page.getByRole("link", { name: "See the photos" })).toHaveAttribute("href", URL);
  await page.goto(URL);
  await expect(page.locator('.bar a[href="/"]')).toHaveCount(2);
});

test("the flash switches light and dark mode, and the choice survives a reload", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  const flash = page.locator("[data-flash]");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(flash).toHaveAttribute("aria-pressed", "false");
  await flash.click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(flash).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(227, 230, 228)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.locator("[data-flash]").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("sound can be muted, and quotes can be stepped and paused", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  const sound = page.locator("[data-sound]");
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(page.locator("[data-sound]")).toHaveAttribute("aria-pressed", "false");
  const shown = () => page.locator(".quote__item:not([hidden]) .quote__by").textContent();
  const q0 = await shown();
  await page.locator("[data-quote-next]").click();
  expect(await shown()).not.toBe(q0);
  const pause = page.locator("[data-quote-pause]");
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
});

test("the finder's grid stays off the hero, and comes on with a roll's opening photo", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  const grid = () => page.evaluate(() => getComputedStyle(document.querySelector(".vf__thirds")!).opacity);
  await expect.poll(grid).toBe("0");
  await page.evaluate(() => window.scrollTo(0, document.querySelectorAll<HTMLElement>(".chapter")[1]!.offsetTop));
  await expect(page.locator("[data-pos]")).toHaveText(data.rolls[1]!.title);
  await expect(page.locator(".chapter").nth(1).locator(".opener__img")).toBeInViewport();
  await expect.poll(async () => Number(await grid())).toBeGreaterThan(0);
  expect(await page.evaluate(() => parseFloat(document.querySelector<HTMLElement>("[data-scale]")!.style.left))).toBeGreaterThan(100 / data.rolls.length - 0.1);
});

test("a still of the camera stands in until the live one is ready, and losing the GPU brings the 3D back", async ({ page }) => {
  let let3D = () => {};
  const held = new Promise<void>((r) => { let3D = r; });
  await page.route(/chunks\/.*\.js/, async (route) => {
    const response = await route.fetch(), body = await response.text();
    if (body.includes("photo-camera")) await held;
    await route.fulfill({ response, body });
  });
  await page.goto(`${URL}?tier=full`);
  await expect(page.locator(".stage__still")).toHaveCSS("opacity", "1");
  await expect(page.locator(".poster")).toBeHidden();
  let3D();
  await settle(page);
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full");
  await expect(page.locator(".stage__still")).toHaveCSS("opacity", "0");
  await page.evaluate(() => { const c = document.querySelector<HTMLCanvasElement>(".stage canvas")!; c.dataset.old = ""; c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(); });
  await expect(page.locator(".stage canvas:not([data-old])")).toHaveCount(1, { timeout: 20_000 });
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full");
});

for (const [width, height] of [[1440, 900], [2560, 1440], [1280, 720], [768, 1024], [390, 844]] as const)
  test(`the hero's paper disc keeps clear of the words at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(URL);
    await settle(page);
    const { size, tall, met } = await page.evaluate(() => {
      const stage = document.querySelector<HTMLElement>(".stage")!, s = stage.getBoundingClientRect(), d = getComputedStyle(stage, "::before");
      const w = parseFloat(d.width) || 0, h = parseFloat(d.height) || 0, k = parseFloat(d.scale) || 1;
      const [tx = 0, ty = 0] = d.translate.split(" ").map((v, i) => (v.endsWith("%") ? (parseFloat(v) / 100) * (i ? h : w) : parseFloat(v) || 0));
      const x = s.left + parseFloat(d.left) + tx + w / 2, y = s.top + parseFloat(d.top) + ty + h / 2, rx = (w * k) / 2, ry = (h * k) / 2;
      const met = [".bar", ".quote", ".hero__copy"].filter((q) => {
        const b = document.querySelector(q)!.getBoundingClientRect();
        return b.width > 0 && x - rx < b.right && x + rx > b.left && y - ry < b.bottom && y + ry > b.top;
      });
      return { size: w, tall: s.height, met };
    });
    expect(size).toBeGreaterThan(100);
    expect(size / tall).toBeGreaterThan(0.65); // it grows with the camera on a large screen
    expect(met).toEqual([]);
    await expect(page.locator(".hero .part--float")).toHaveCount(0);
    await expect(page.locator(".shashin")).toHaveAttribute("aria-hidden", "true");
  });

for (const width of [860, 821])
  test(`the roll list stays inside the page at ${width}x900`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(URL);
    await settle(page);
    const right = await page.locator(".index__link").evaluateAll((l) => Math.max(...l.map((e) => e.getBoundingClientRect().right)));
    expect(right).toBeLessThanOrEqual(width);
  });

for (const [width, height] of [[1280, 720], [1366, 768]] as const)
  test(`the quote buttons stay above the status bar at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(URL);
    await settle(page);
    const bar = (await page.locator(".lcd").boundingBox())!;
    for (const btn of await page.locator(".quote__btn").all()) {
      const b = (await btn.boundingBox())!;
      expect(b.y + b.height).toBeLessThanOrEqual(bar.y);
    }
  });

test("the status bar's needle swings with the lens, the number beside it agreeing, and nothing shifts", async ({ page }) => {
  await page.goto(URL);
  await settle(page);
  const needle = page.locator(".meter__needle"), f = page.locator("[data-fstop]"), meter = page.locator(".meter");
  const angle = () => needle.evaluate((el: SVGElement) => el.style.rotate);
  await expect(f).toHaveText("f/4"); // the lens as the entry leaves it
  await expect.poll(angle).toBe("5deg");
  const at = (await meter.boundingBox())!.x;
  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>(".chapter")!.offsetTop + 10));
  await expect(f).toHaveText("f/1.4"); // one photo, wide open
  await expect.poll(angle).toBe("50deg");
  expect((await meter.boundingBox())!.x).toBeCloseTo(at, 0);
  await expect(page.locator(".lcd__note")).toHaveText("Aperture is illustrative");
});

const theme = (page: Page) => page.locator("html").getAttribute("data-theme");
const discNow = (page: Page) => page.evaluate(() => getComputedStyle(document.querySelector(".stage")!, "::before").scale);

test("flash pressed twice in a hurry ends in the starting theme, the disc back to size", async ({ page }) => {
  await page.goto(`${URL}?tier=full`);
  await settle(page);
  const flash = page.locator("[data-flash]");
  await flash.click();
  await expect.poll(() => discNow(page)).not.toMatch(/^(none|1)$/); // the lens is moving
  await flash.click();
  await page.waitForTimeout(1500);
  expect(await theme(page)).toBe("dark");
  await expect.poll(() => discNow(page)).toBe("1");
});

test("flash pressed down among the rolls changes the theme without an error", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${URL}?tier=full`);
  await settle(page);
  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>(".roll")!.offsetTop + 100));
  await page.locator("[data-flash]").click();
  await expect.poll(() => theme(page)).toBe("light");
  expect(errors).toEqual([]);
});

test("reduced motion: flash changes the theme with no dolly zoom", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(cores);
  await page.goto(URL);
  await settle(page);
  await page.locator("[data-flash]").click();
  expect(await theme(page)).toBe("light");
  await page.waitForTimeout(475);
  expect(await page.locator(".hero").evaluate((e) => getComputedStyle(e).getPropertyValue("--k") || "1")).toBe("1");
});

const offTheFloor = (page: Page) => page.evaluate(() => {
  const q = document.querySelector<HTMLElement>(".quote")!;
  const d = getComputedStyle(q, "::before"), b = q.getBoundingClientRect();
  if (d.content === "none") return ["no floor"];
  const top = b.top + parseFloat(d.top), left = b.left + parseFloat(d.left), right = b.right - parseFloat(d.right);
  const met = [...document.querySelectorAll(".index__link, .hero__lede, .hero__title")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > top && r.right > left && r.left < right; })
    .map((e) => e.textContent!);
  if (b.top < top || b.left < left || b.right > right) met.push("quote off the floor");
  // the button: clear of the floor, or standing on it with green showing above
  const r = document.querySelector(".hero__copy .btn")!.getBoundingClientRect();
  if (r.right > left && r.left < right && r.bottom > top && !(r.top >= top + 14 && r.left >= left && r.right <= right)) met.push(`button ${Math.round(r.top - top)}px below the edge`);
  return met;
});

for (const [width, height] of [[1440, 900], [1280, 720], [1200, 860], [1024, 768], [390, 844], [1280, 1200], [1200, 1920]] as const)
  test(`light mode: no words cross the floor's edge at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem("photo-theme", "light"));
    await page.goto(URL);
    await settle(page);
    if (width <= 820) return expect(page.locator(".quote")).toBeHidden(); // a phone has no quote, so no floor
    expect(await offTheFloor(page)).toEqual([]);
  });

// the quote is in rem, so large browser text lifts the floor under the roll list
test("light mode, large browser text: no words cross the floor's edge at 1920x1080", async ({ baseURL }) => {
  // media queries follow the browser's default size, not a root font size set on the page
  const browser = await chromium.launch({ args: ["--disable-features=", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--blink-settings=defaultFontSize=24"] });
  const page = await browser.newPage({ baseURL, viewport: { width: 1920, height: 1080 } });
  await page.addInitScript(() => localStorage.setItem("photo-theme", "light"));
  await page.goto(URL);
  await settle(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("24px");
  expect(await offTheFloor(page)).toEqual([]);
  await browser.close();
});

test("light mode: the f-number stays in the bar's ink while it changes", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("photo-theme", "light"));
  await page.goto(URL);
  await settle(page);
  await expect(page.locator("[data-fstop]")).toHaveText("f/4");
  await page.evaluate(() => {
    const seen = new Set<string>(), el = document.querySelector(".lcd__f")!;
    const look = () => { seen.add(getComputedStyle(el).color); requestAnimationFrame(look); };
    look();
    Object.assign(window, { __inks: seen });
  });
  await page.evaluate(() => window.scrollTo(0, document.querySelector<HTMLElement>(".chapter")!.offsetTop + 10));
  await expect(page.locator("[data-fstop]")).toHaveText("f/1.4");
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => [...(window as unknown as { __inks: Set<string> }).__inks])).toEqual(["rgb(19, 22, 22)"]);
});
