// Headless Chromium has no GPU: render WebGL in software for the 3D homepage (homepage specs only;
// other areas, like the AYUSH.OS world, are timed against the default renderer).
import { expect, test, type Page } from "@playwright/test";
test.use({ launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

// The redesigned homepage. Run `npm run build` first: this drives the static export.
const watch = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("404")) errors.push(m.text()); });
  return errors;
};

const LONDON = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const secs = (hms: string) => hms.split(":").map(Number).reduce((a, n) => a * 60 + n, 0);
const readout = (page: Page) => page.locator("[data-readout]");
// Most checks don't need the 3D scene; the 2D tier keeps them fast and free of software-WebGL load.
const HOME = "/?tier=2d";
// The SVG clock (2D tier): Lite view pins it, so these checks don't depend on WebGL.
const lite = (page: Page) => page.addInitScript(() => sessionStorage.setItem("home-lite", "1"));

test.describe("clock", () => {
  test.use({ timezoneId: "Asia/Kathmandu" }); // the device is not in London

  test("shows live London time within a second", async ({ page }) => {
    const errors = watch(page);
    await page.goto(HOME);
    await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
    await page.waitForTimeout(1100);
    const shown = secs(await readout(page).innerText());
    const expected = secs(LONDON.format(new Date()));
    const diff = Math.abs(shown - expected);
    expect(Math.min(diff, 86400 - diff)).toBeLessThanOrEqual(1);
    await expect(page.locator("[data-spoken]")).toHaveText(/^Time in London: \d\d:\d\d (GMT|BST)$/);
    expect(errors).toEqual([]);
  });

  for (const [iso, hm, zone] of [["2026-07-01T11:59:30Z", "12:59", "BST"], ["2026-01-15T11:59:30Z", "11:59", "GMT"]] as const) {
    test(`${zone}: ${iso} reads ${hm} ${zone}`, async ({ page }) => {
      await page.clock.install({ time: new Date(iso) });
      await page.goto(HOME);
      await expect(readout(page)).toHaveText(new RegExp(`^${hm}:3\\d$`));
      await expect(page.locator("span[data-zone]")).toHaveText(zone);
      await expect(page.locator("[data-spoken]")).toHaveText(`Time in London: ${hm} ${zone}`);
    });
  }

  test("resyncs when the tab comes back", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-01-15T10:00:10Z") });
    await page.goto(HOME);
    await expect(readout(page)).toHaveText(/^10:00:1\d$/);
    // the device slept: the clock jumps, but no timer fired
    await page.clock.setSystemTime(new Date("2026-01-15T10:05:10Z"));
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(readout(page)).toHaveText(/^10:05:1\d$/);
  });

  test("meshing gears turn opposite ways at tooth-ratio speeds", async ({ page }) => {
    await lite(page);
    await page.goto(HOME);
    await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
    const gears = await page.locator(".clock__gear").evaluateAll((els) => els.map((el) => ({
      teeth: Number(el.getAttribute("data-teeth")), dir: Number(el.getAttribute("data-dir")),
      period: parseFloat(getComputedStyle(el).animationDuration),
    })));
    expect(gears).toHaveLength(3);
    for (const [a, b] of [[gears[0]!, gears[1]!], [gears[1]!, gears[2]!]] as const) {
      expect(a.dir).toBe(-b.dir);
      expect(a.period / b.period).toBeCloseTo(a.teeth / b.teeth, 6);
    }
  });

  test("the clock and the robot are the only things that loop", async ({ page }) => {
    await lite(page);
    await page.goto(HOME);
    await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);
    const loops = await page.evaluate(() => document.getAnimations()
      .filter((a) => a.effect?.getTiming().iterations === Infinity)
      .map((a) => !!((a.effect as KeyframeEffect).target as Element | null)?.closest(".clock, .robot")));
    expect(loops.length).toBeGreaterThanOrEqual(3);
    expect(loops.every(Boolean)).toBe(true);
  });
});

test("reduced motion: a still, correct clock", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(HOME);
  await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
  await expect(readout(page)).toHaveText(/^\d\d:\d\d$/);
  expect(await readout(page).innerText()).toBe(LONDON.format(new Date()).slice(0, 5));
  await expect(page.locator('[data-hand="second"]')).toBeHidden();
  await expect(page.locator('[data-hand="minute"]')).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("without JavaScript the content is all there and no wrong time shows", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(HOME);
  await expect(page.locator("h1")).toHaveText(/AYUSH\s+OLI/);
  await expect(page.locator(".hero__roles")).toBeVisible();
  await expect(page.locator(".bar__cta")).toBeVisible();
  await expect(page.locator(".clock__dial")).toBeVisible();
  await expect(page.locator(".clock__hands")).toBeHidden();
  expect(await page.locator(".stage canvas").count()).toBe(0); // the digits' own 2D canvas is not the scene
  await expect(page.locator(".bar__lite")).toBeHidden();
  await ctx.close();
});

test("five sections, in order, each reachable from the nav", async ({ page }) => {
  await page.goto(HOME);
  const ids = await page.locator("main section[id]").evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(["top", "about", "systems", "projects", "run-and-debug", "contact"]);
  expect(await page.locator('nav[aria-label="Sections"] a').evaluateAll((as) => as.map((a) => a.getAttribute("href")))).toEqual(ids.map((id) => `#${id}`));
});

test("metadata: the homepage is the canonical, indexable page", async ({ page }) => {
  await page.goto(HOME);
  await expect(page).toHaveTitle(/^Ayush Oli/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /software engineer/i);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\.png$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.ayusholi.com.np/");
  expect(await page.locator('meta[name="robots"]').count()).toBe(0);
});

for (const [width, height] of [[360, 740], [768, 1024], [1440, 900]] as const) {
  test(`first screen at ${width}px: name, role, clock and contact, no sideways scroll`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.goto(HOME);
    await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
    for (const sel of ["h1", ".hero__roles", ".bar__cta"]) {
      const box = (await page.locator(sel).boundingBox())!;
      expect(box.y + box.height, sel).toBeLessThanOrEqual(height);
      expect(box.x + box.width, sel).toBeLessThanOrEqual(width);
    }
    const clock = (await page.locator(".clock").boundingBox())!;
    expect(clock.y + clock.height / 2, "clock centre on screen").toBeLessThanOrEqual(height);
    for (const url of ["/", "/archive/"]) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), url).toBe(0);
    }
    await page.goto(HOME);
    await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
    await page.screenshot({ path: info.outputPath(`home-${width}.png`) });
  });
}

test("no layout shift while the page loads and the clock starts", async ({ page }) => {
  await page.goto(HOME);
  await page.waitForTimeout(2500);
  const cls = await page.evaluate(() => new Promise<number>((resolve) => {
    let total = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    setTimeout(() => resolve(total), 200);
  }));
  expect(cls).toBeLessThan(0.05);
});

// ---------- while the 3D is still on its way ----------
/** Holds back the three.js chunk until release(). */
const holdThree = async (page: Page) => {
  let release!: () => void, held = false;
  const gate = new Promise<void>((r) => { release = r; });
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes("WebGLRenderer")) { held = true; await gate; }
    await route.fulfill({ response });
  });
  return { release, held: () => held };
};
const loadingThree = async (page: Page, url = "/?tier=full") => {
  const three = await holdThree(page);
  await page.goto(url, { waitUntil: "domcontentloaded" }); // the held chunk keeps the load event waiting too
  await expect.poll(three.held).toBe(true);
  return three;
};

for (const id of ["run-and-debug", "contact"]) {
  test(`a slow load straight to #${id} shows the 2D art, not an empty stage`, async ({ page }) => {
    const three = await loadingThree(page, `/?tier=full#${id}`);
    await expect(page.locator(".stage__alt")).toBeVisible({ timeout: 10_000 });
    three.release();
  });
}

test("Lite view pressed while the 3D is loading stays in 2D", async ({ page }) => {
  const three = await loadingThree(page);
  await page.click(".bar__lite");
  three.release();
  await page.waitForTimeout(5000); // long enough for the scene to have mounted, had it gone ahead
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  await expect(page.locator(".stage__canvas canvas")).toHaveCount(0);
});

test("Lite view and back while the 3D is loading ends in one 3D watch", async ({ page }) => {
  const three = await loadingThree(page);
  await page.click(".bar__lite");
  await page.click(".bar__lite");
  three.release();
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  await expect(page.locator(".stage__canvas canvas")).toHaveCount(1);
});

// the canvas joins the page before its shaders are built: these presses land while the scene is mounting
for (const [name, presses, tier, canvases] of [["Lite view", 1, "2d", 0], ["Lite view and back", 2, "full", 1]] as const) {
  test(`${name} pressed while the 3D is mounting ends in ${tier}`, async ({ page }) => {
    await page.addInitScript((n) => {
      const seen = new MutationObserver(() => {
        if (!document.querySelector(".stage__canvas canvas")) return;
        seen.disconnect();
        for (let i = 0; i < n; i++) document.querySelector<HTMLButtonElement>(".bar__lite")!.click();
        (window as unknown as { __pressed: boolean }).__pressed = true;
      });
      seen.observe(document, { childList: true, subtree: true });
    }, presses);
    await page.goto("/?tier=full");
    await page.waitForFunction(() => (window as unknown as { __pressed?: boolean }).__pressed, null, { timeout: 30_000 });
    await page.waitForTimeout(5000);
    await expect(page.locator("html")).toHaveAttribute("data-tier", tier, { timeout: 30_000 });
    await expect(page.locator(".stage__canvas canvas")).toHaveCount(canvases);
  });
}

test("Lite view pressed while the watch is assembling still shows the digital time", async ({ page }) => {
  await page.addInitScript(() => {
    const seen = new MutationObserver(() => {
      if (!document.querySelector(".stage[data-assembling]")) return;
      seen.disconnect();
      setTimeout(() => { document.querySelector<HTMLButtonElement>(".bar__lite")!.click(); (window as unknown as { __pressed: boolean }).__pressed = true; });
    });
    seen.observe(document, { subtree: true, attributes: true, attributeFilter: ["data-assembling"] });
  });
  await page.goto("/?tier=full");
  await page.waitForFunction(() => (window as unknown as { __pressed?: boolean }).__pressed, null, { timeout: 30_000 });
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  await expect(page.locator(".clock__readout")).toHaveCSS("opacity", "1");
});

// ---------- the exploded movement: stages, keyboard, fallbacks ----------
const stageOf = (page: Page) => page.locator(".stage").getAttribute("data-stage");

test("each section's anchor lands on its stage, and scrolling back reverses it", async ({ page }) => {
  const errors = watch(page);
  await page.goto(HOME);
  for (const [i, id] of ["top", "about", "systems", "projects", "run-and-debug", "contact"].entries()) {
    await page.evaluate((id) => window.scrollTo({ top: document.getElementById(id)!.getBoundingClientRect().top + scrollY, behavior: "instant" }), id);
    await expect.poll(() => stageOf(page)).toBe(String(i));
    await expect(page.locator(`.bezel__link[data-stage="${i}"]`)).toHaveAttribute("aria-current", "location");
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => stageOf(page)).toBe("0");
  expect(errors).toEqual([]);
});

test("old homepage anchors land on the matching section", async ({ page }) => {
  for (const [i, id] of ["about", "systems", "projects", "run-and-debug", "contact"].entries()) {
    await page.goto("about:blank"); // old links arrive as fresh page loads
    await page.goto(`${HOME}#${id}`);
    await expect.poll(() => stageOf(page)).toBe(String(i + 1));
  }
});

test("keyboard: the bezel links move the page and focus stays visible", async ({ page }) => {
  await page.goto(HOME);
  for (const i of [1, 2, 3, 4, 5, 0]) {
    const link = page.locator(`.bezel__link[data-stage="${i}"]`);
    await link.focus();
    await expect(link).not.toHaveCSS("outline-style", "none");
    await page.keyboard.press("Enter");
    await expect.poll(() => stageOf(page), { timeout: 5000 }).toBe(String(i));
  }
  await page.keyboard.press("End");
  await expect.poll(() => page.evaluate(() => Math.round(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2)).toBe(true);
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("the live region names the section you arrive in", async ({ page }) => {
  await page.goto(HOME);
  await page.evaluate(() => window.scrollTo({ top: document.getElementById("about")!.getBoundingClientRect().top + scrollY, behavior: "instant" }));
  await expect(page.locator("[data-announce]")).toHaveText("Section 2 of 6: The engineer");
});

test("crown buttons press in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); // no transition, so the pressed state is immediate
  await page.goto(HOME);
  const btn = page.locator(".hero__actions .btn").first();
  const box = (await btn.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(btn).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 2)");
  await page.mouse.up();
});

test("Lite view switches to the 2D clock and back, and is remembered for the visit", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 20_000 });
  await expect(page.locator(".stage__canvas canvas")).toHaveCount(1);
  await page.click(".bar__lite");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  await expect(page.locator(".stage__canvas canvas")).toHaveCount(0);
  await expect(page.locator(".bar__lite")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator(".bar__lite")).toHaveAttribute("aria-pressed", "true");
  await page.click(".bar__lite");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 20_000 });
});

test("losing the WebGL context drops to 2D without moving the page", async ({ page }) => {
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 20_000 });
  await page.evaluate(() => window.scrollTo({ top: document.getElementById("about")!.getBoundingClientRect().top + scrollY, behavior: "instant" }));
  const y = await page.evaluate(() => scrollY);
  await page.evaluate(() => (document.querySelector(".stage__canvas canvas") as HTMLCanvasElement).getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext());
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await expect(page.locator(".clock__dial")).toBeVisible();
});

test("reduced motion: a still 3D scene, no smooth scroll, nothing loops", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-tier", /^(still|2d)$/, { timeout: 20_000 });
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length)).toBe(0);
});

test("reduced motion: no magnifier button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(HOME);
  await page.waitForTimeout(1200);
  await expect(page.locator("[data-loupe]")).toBeHidden();
});

test("reduced motion: the robot is still, and the playground still answers", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(HOME);
  await page.locator("#playground").scrollIntoViewIfNeeded();
  await expect(page.locator("#robot")).toHaveCount(1);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await page.click('[data-node="api"]');
  await expect(page.locator("#pg-content")).toContainText("authentication");
});

// ---------- change request 3: battery, caseback, mechanism, jewels, loupe ----------
const go = (page: Page, id: string) => page.evaluate((id) => window.scrollTo({ top: document.getElementById(id)!.getBoundingClientRect().top + scrollY, behavior: "instant" }), id);

test("Run & Debug carries the previous homepage's two cards, word for word", async ({ page }) => {
  await page.goto(HOME);
  const rd = page.locator("#run-and-debug");
  await expect(rd.locator("h2")).toHaveText("Run & Debug");
  await expect(rd.locator(".rd__card").first()).toContainText("How Things Work");
  await expect(rd.locator(".rd__card").first()).toContainText("Interactive simulations of how Redis, Kafka and the systems behind modern software actually work.");
  await expect(rd.getByRole("link", { name: "Read it →" })).toHaveAttribute("href", "/run-and-debug/how-things-works/");
  await expect(rd.locator('article[aria-label="My Journey"]')).toContainText("A growing collection of things I'm building, learning, seeing and figuring out along the way.");
  await expect(rd.getByRole("link", { name: "My journey →" })).toHaveAttribute("href", "/run-and-debug/my-journey/");
  await rd.getByRole("link", { name: "Read it →" }).focus();
  await expect.poll(() => stageOf(page)).toBe("4");
});

test("Contact: every engraved line is real text, and the links work", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(HOME);
  const c = page.locator("#contact");
  for (const line of ["Ayush Oli · London", "Want to build something together?", "Say hi.", "hello@ayusholi.com.np"]) await expect(c).toContainText(line);
  await expect(c.locator('a[href="mailto:hello@ayusholi.com.np"]')).toBeVisible();
  await expect(c.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/ayusholi");
  await expect(c.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://www.linkedin.com/in/ayush-o-368a13142");
  await expect(c.getByRole("link", { name: "CV" })).toHaveAttribute("download", "Ayush-Oli-CV.pdf");
  await c.locator('a[href^="mailto:"]').focus();
  await expect.poll(() => stageOf(page)).toBe("5");
  await page.click("#copy-email");
  await expect(page.locator("#contact .copy__label")).toHaveText("Copied ✓");
});

test("the playground works on the homepage, with its robot", async ({ page }) => {
  const errors = watch(page);
  await page.goto(HOME);
  await page.locator("#playground").scrollIntoViewIfNeeded();
  await expect(page.locator("#playground .wire")).toHaveCount(9);
  await expect(page.locator("#robot")).toHaveCount(1);
  await page.click("#robot-btn");
  await expect(page.locator("#robot-bubble")).not.toHaveText("");
  await page.click('[data-node="api"]');
  await expect(page.locator("#pg-content")).toContainText("authentication");
  await expect(page.locator("#robot")).toHaveAttribute("style", /--lx/);
  await page.click("#pg-reset");
  await page.click('[data-scenario="notify"]');
  await expect(page.locator(".pg__outro")).toBeVisible({ timeout: 15000 });
  // nothing in the scene sits over the diagram
  const node = page.locator('[data-node="db"]');
  const b = (await node.boundingBox())!;
  expect(await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.closest("[data-node]")?.getAttribute("data-node"), [b.x + b.width / 2, b.y + b.height / 2])).toBe("db");
  expect(errors).toEqual([]);
});

// Smooth scroll must never step backwards while the playground slides under a still pointer.
for (const [label, y] of [["over the playground edge", 640], ["over the panel", 760]] as const) {
  test(`wheeling through the playground never steps the page backwards (${label})`, async ({ page }) => {
    await page.addInitScript(() => {
      const ys: number[] = [];
      (window as unknown as { __ys: number[] }).__ys = ys;
      const tick = () => { ys.push(scrollY); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await page.goto(HOME);
    await page.evaluate(() => scrollTo(0, (document.querySelector(".mech-pg") as HTMLElement).getBoundingClientRect().top + scrollY - 1100));
    await page.waitForTimeout(600);
    await page.mouse.move(720, y);
    await page.evaluate(() => { (window as unknown as { __ys: number[] }).__ys.length = 0; });
    for (let i = 0; i < 45; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(16); }
    await page.waitForTimeout(900);
    const ys = await page.evaluate(() => (window as unknown as { __ys: number[] }).__ys);
    const back = ys.findIndex((v, i) => i > 0 && v < ys[i - 1]! - 1);
    expect(back, `scrollY stepped back at frame ${back}: ${ys.slice(Math.max(0, back - 3), back + 3)}`).toBe(-1);
    expect(ys.at(-1)! - ys[0]!).toBeGreaterThan(1500);
  });
}

test("the playground panel hands the wheel back to the page at its end", async ({ page }) => {
  await page.goto(HOME);
  await page.locator("#playground").scrollIntoViewIfNeeded();
  await page.click('[data-scenario="notify"]');
  await expect(page.locator(".pg__outro")).toBeVisible({ timeout: 15000 });
  const b = (await page.locator(".pg__panel").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, Math.min(b.y + b.height / 2, 800));
  const y0 = await page.evaluate(() => scrollY);
  for (let i = 0; i < 60; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(16); }
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(y0 + 600);
});

test("no intro: the first 3D frame is the finished watch, on first and repeat visits", async ({ browser }) => {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __shown: string[] }).__shown = seen;
    new MutationObserver((m) => { for (const r of m) if (r.attributeName === "data-shown") seen.push((r.target as HTMLElement).dataset.shown!); })
      .observe(document, { attributes: true, subtree: true, attributeFilter: ["data-shown"] });
  });
  for (let visit = 0; visit < 2; visit++) {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
    await page.waitForTimeout(2200);
    const seen = await page.evaluate(() => (window as unknown as { __shown: string[] }).__shown);
    expect(seen.length).toBeGreaterThan(0);
    expect([...new Set(seen)]).toEqual(["0.000"]);
    expect(await page.evaluate(() => sessionStorage.getItem("home-intro"))).toBeNull();
  }
  await ctx.close();
});

test("the clock readout never shows a placeholder", async ({ page }) => {
  await page.goto(HOME);
  await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
  expect(await readout(page).innerText()).toMatch(/^\d\d:\d\d:\d\d$/);
});

// The watch, the ticker band and the section nav never overlap.
for (const tier of ["2d", "full"]) {
  for (const [w, h, scale] of [[1440, 900, 1], [1920, 1080, 1], [1280, 720, 1], [1024, 768, 1], [768, 1024, 1], [375, 667, 1], [1152, 720, 1.25]] as const) {
    test(`overlay: watch, ticker and nav stay clear (${tier}, ${w}x${h}@${scale})`, async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
      const page = await ctx.newPage();
      await page.goto(`/?tier=${tier}`);
      if (tier === "full") await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
      const poster = (await page.locator(".stage__poster").boundingBox())!;
      // (a) the nav ring's controls and labels stay off the watch, crown included (desktop only: the nav is a bar below 1024px)
      if (w >= 1024) {
        const watchRight = poster.x + poster.width; // the crown reaches the poster's right edge
        for (const l of await page.locator(".bezel__link").all()) {
          expect((await l.boundingBox())!.x, "bezel link clear of the watch").toBeGreaterThanOrEqual(watchRight + 4);
        }
        expect(await page.locator(".bezel__label").evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity))).toEqual(["0", "0", "0", "0", "0", "0"]);
      } else {
        expect(poster.y + poster.height).toBeLessThanOrEqual(h - 52);
      }
      // (b) the ticker starts below the watch at the top of the page
      const ticker = (await page.locator(".ticker").boundingBox())!;
      expect(ticker.y).toBeGreaterThanOrEqual(poster.y + poster.height - 1);
      // (c) while the band scrolls over the watch, the watch is on top of it
      await page.evaluate(() => scrollTo({ top: document.querySelector<HTMLElement>(".ticker")!.getBoundingClientRect().top + scrollY - innerHeight / 2, behavior: "instant" }));
      await page.waitForTimeout(400);
      const order = await page.evaluate(() => {
        document.querySelectorAll<HTMLElement>(".stage__poster, .stage__canvas, .ticker").forEach((e) => { e.style.pointerEvents = "auto"; });
        const p = document.querySelector(".stage__poster")!.getBoundingClientRect();
        const t = document.querySelector(".ticker")!.getBoundingClientRect();
        const x = p.left + p.width / 2, y = Math.min(Math.max(t.top + t.height / 2, p.top + 1), p.bottom - 1);
        const stack = document.elementsFromPoint(x, y);
        const iStage = stack.findIndex((e) => e.closest(".stage")), iTicker = stack.findIndex((e) => e.closest(".ticker"));
        return { iStage, iTicker, overlaps: t.top < p.bottom && t.bottom > p.top };
      });
      expect(order.overlaps, "the band crosses the watch at this scroll").toBe(true);
      if (order.iTicker >= 0) { expect(order.iStage).toBeGreaterThanOrEqual(0); expect(order.iStage).toBeLessThan(order.iTicker); }
      await ctx.close();
    });
  }
}

test("the mechanism names its parts", async ({ page }) => {
  await page.goto(HOME);
  // each layer of the stack is named as the watch part that does its job
  await expect(page.locator("#systems .mech__assembly h3")).toHaveText(["Mainspring barrel", "Going train", "Motion works", "Battery cell", "Balance cock and regulator", "Escapement"]);
  await expect(page.locator("#systems .mech__role strong")).toHaveText(["Languages", "Backend", "Frontend", "Data", "Infrastructure", "Applied AI"]);
  await expect(page.locator('#systems ul[aria-label="Side quests"] li')).toContainText(["Photography", "Music", "Barbering", "Bikes"]);
});

test("the footer reads as on the archive, with the year and a way back up", async ({ page }) => {
  await page.goto(HOME);
  const foot = page.locator("footer.foot");
  await expect(foot).toContainText(`© ${new Date().getFullYear()} Ayush Oli · Nepal → London`);
  await expect(foot).toContainText("Hand-built: HTML, CSS and a little JS");
  await expect(foot.getByRole("link", { name: "Previous site →" })).toHaveAttribute("href", /archive/);
  await expect(foot.getByRole("link", { name: "Back to top ↑" })).toHaveAttribute("href", "#top");
});

test("every project from the previous homepage is listed with its link", async ({ page }) => {
  await page.goto(HOME);
  for (const href of ["/the-terminal/", "https://thechair.flowtiva.co.uk/", "https://hairswagg.com", "https://app.hairswagg.com", "https://alls-legal.co.uk", "https://flowtiva.co.uk"]) {
    expect(await page.locator(`#projects a[href="${href}"]`).count(), href).toBeGreaterThan(0);
  }
  for (const name of ["The Clippr apps", "TIMEPieces", "TIME.com", "KeplerCloud"]) await expect(page.locator("#projects")).toContainText(name);
  for (const name of ["Broadway Licensing", "HDL Ecommerce", "OTG"]) await expect(page.locator("#projects")).not.toContainText(name);
  await expect(page.locator(".work__item[data-jewel]")).toHaveCount(6);
});

for (const [w, h] of [[1440, 900], [1280, 720]] as const) {
  test(`mechanism labels stay clear of each other, the panel and the nav (${w}x${h})`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
    await go(page, "systems");
    const stage = page.locator(".stage");
    const panel = (await page.locator("#systems .panel").first().boundingBox())!;
    const nav = Math.min(...(await page.locator(".bezel__link").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().left))));
    const clear = async () => {
      await expect(stage).toHaveAttribute("data-labels", /\[\[/, { timeout: 20_000 });
      const r = JSON.parse((await stage.getAttribute("data-labels"))!) as number[][];
      expect(r).toHaveLength(11);
      for (const [l, , right] of r) { expect(l!).toBeGreaterThan(panel.x + panel.width); expect(right!).toBeLessThan(nav); }
      for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
        const [a, b] = [r[i]!, r[j]!];
        expect(a[0]! < b[2]! && b[0]! < a[2]! && a[1]! < b[3]! && b[1]! < a[3]!, `labels ${i} and ${j}`).toBe(false);
      }
    };
    await clear();
    // the watch leans toward the mouse, carrying the labels with it
    for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]] as const) {
      await page.mouse.move(x, y);
      await page.waitForTimeout(1500);
      await stage.evaluate((el) => delete (el as HTMLElement).dataset.labels); // measured again on the next frame
      await clear();
    }
  });
}

// under 1280 px the names would be a few pixels high
for (const [name, w, h] of [["a phone", 390, 844], ["a small laptop", 1024, 768]] as const) {
  test(`${name} shows the modules without labels too small to read`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: w, height: h });
    await page.goto("/?tier=lite");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "lite", { timeout: 30_000 });
    await go(page, "systems");
    await expect(page.locator(".stage")).toHaveAttribute("data-labels", "[]", { timeout: 20_000 });
  });
}

test("the side label runs in one line", async ({ page }) => {
  await page.goto(HOME);
  expect((await page.locator(".chrome__side").boundingBox())!.width).toBeLessThan(16);
});

test.describe("3D movement", () => {
  test.setTimeout(120_000);

  test("Run & Debug and Contact settle on their poses; the caseback is never half turned", async ({ page }) => {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
    await go(page, "run-and-debug");
    await expect(page.locator(".stage")).toHaveAttribute("data-shown", "0.800", { timeout: 15_000 });
    await go(page, "contact");
    await expect(page.locator(".stage")).toHaveAttribute("data-shown", "1.000", { timeout: 15_000 });
    await go(page, "projects");
    await expect(page.locator(".stage")).toHaveAttribute("data-shown", "0.600", { timeout: 15_000 });
  });

  test("after the magnifier has been used, a jewel still opens the real project", async ({ page }) => {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
    await expect(page.locator(".stage")).not.toHaveAttribute("data-assembling", /.*/, { timeout: 20_000 }); // the watch is whole
    await go(page, "projects");
    const btn = page.locator("#projects [data-loupe]");
    await btn.click();
    await expect(page.locator("[data-loupe]")).toHaveCount(1); // the copy carries no hooks
    expect(await page.locator(".loupe .work__item[data-jewel]").count()).toBe(0);
    await btn.click();
    await expect(page.locator(".stage")).toHaveAttribute("data-jewels", /\[\[/, { timeout: 20_000 });
    const pts = JSON.parse((await page.locator(".stage").getAttribute("data-jewels"))!) as [number, number][];
    const panel = (await page.locator("#projects .panel").boundingBox())!;
    const i = pts.findIndex(([x]) => x > panel.x + panel.width + 10);
    await page.mouse.click(pts[i]![0], pts[i]![1]);
    await expect(page.locator(`#projects .work__item[data-jewel="${i}"] details`)).toHaveAttribute("open", "");
  });

  test("clicking a jewel opens its project", async ({ page }) => {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
    await go(page, "projects");
    await expect(page.locator(".stage")).toHaveAttribute("data-jewels", /\[\[/, { timeout: 20_000 });
    const pts = JSON.parse((await page.locator(".stage").getAttribute("data-jewels"))!) as [number, number][];
    // pick a jewel the panel doesn't cover
    const panel = (await page.locator("#projects .panel").boundingBox())!;
    const i = pts.findIndex(([x]) => x > panel.x + panel.width + 10);
    expect(i).toBeGreaterThanOrEqual(0);
    await page.mouse.click(pts[i]![0], pts[i]![1]);
    await expect(page.locator(`.work__item[data-jewel="${i}"] details`)).toHaveAttribute("open", "");
  });

  test("no loupe or hidden pointer on the watch", async ({ page }) => {
    await page.goto("/?tier=full");
    await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
    const box = (await page.locator(".stage__poster").boundingBox())!;
    for (const d of [0, 40, 90]) await page.mouse.move(box.x + box.width / 2 + d, box.y + box.height / 2 + d);
    await expect(page.locator("html")).not.toHaveClass(/loupe-on/);
    await expect(page.locator(".loupe")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe("none");
  });
});

test("the magnifier lives in Selected work: small, toggled, keyboard-closable, never takes a click", async ({ page }) => {
  await page.goto(HOME);
  const btn = page.getByRole("button", { name: /magnifier/i });
  await expect(btn).toBeVisible();
  await expect(page.locator("[data-loupe]")).toHaveCount(1);
  expect(await page.evaluate(() => document.querySelectorAll(".loupe").length)).toBe(1);
  await btn.scrollIntoViewIfNeeded();
  await btn.focus();
  expect(await btn.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(btn).toHaveAttribute("aria-pressed", "true");
  const summary = page.locator("#projects .work__item summary").first();
  await summary.scrollIntoViewIfNeeded();
  const b = (await summary.boundingBox())!;
  await page.mouse.move(b.x + 40, b.y + b.height / 2);
  await page.mouse.move(b.x + 60, b.y + b.height / 2);
  await expect(page.locator(".loupe")).toBeVisible();
  expect((await page.locator(".loupe").boundingBox())!.width).toBeLessThanOrEqual(85);
  expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe("none");
  await page.mouse.click(b.x + 60, b.y + b.height / 2); // passes through to the summary
  await expect(page.locator("#projects .work__item details").first()).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".loupe")).toBeHidden();
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("no loupe on touch screens", async ({ page }) => {
    await page.goto("/?tier=lite");
    await page.tap(".hero__name");
    await expect(page.locator(".loupe")).toBeHidden();
    await expect(page.locator("[data-loupe]")).toBeHidden();
  });
});

for (const [width, height] of [[360, 740], [1440, 900]] as const) {
  test(`every section title is revealed once it's on screen (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(HOME);
    await page.waitForTimeout(1500);
    for (const id of ["about", "systems", "projects", "run-and-debug", "contact"]) {
      await page.locator(`#${id} .sec__title`).scrollIntoViewIfNeeded();
      await page.evaluate((id) => document.querySelector(`#${id} .sec__title`)!.scrollIntoView({ block: "center" }), id);
      await expect.poll(() => page.evaluate((id) => {
        const el = document.querySelector(`#${id} .sec__title-in`)!;
        return Math.round(el.getBoundingClientRect().top - el.parentElement!.getBoundingClientRect().top);
      }, id), { message: id }).toBe(0);
    }
  });
}

// ---------- the hand-over from the flat watch to the 3D one ----------
type Step = { dial: number; hand: number; art: number; canvas: number; readout: number };
type Log = { steps: Step[]; assembled: boolean; flashed: boolean };
/**
 * Note whether the 3D watch ever assembled or the flat one showed beside it, and
 * step through the hand-over's transitions the moment the tier changes, so a slow
 * machine can't skip past them.
 */
const record = (page: Page) => page.addInitScript(() => {
  const log: Log = ((window as unknown as { __log: Log }).__log = { steps: [], assembled: false, flashed: false });
  const css = (s: string) => getComputedStyle(document.querySelector(s)!);
  const shown = (s: string) => (document.querySelector(s) && css(s).display !== "none" && css(s).visibility === "visible" ? Number(css(s).opacity) : 0);
  new MutationObserver(() => {
    if (document.querySelector(".stage[data-assembling]")) log.assembled = true;
    if (document.documentElement?.dataset.tier !== "full" || log.steps.length) return;
    css(".clock__dial"); // a style read starts the transitions
    const all = document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest(".stage"));
    for (const a of all) a.pause();
    for (const t of [0, 300, 400, 600, 900, 1100, 1300]) {
      for (const a of all) a.currentTime = t;
      log.steps.push({ dial: shown(".clock__dial"), hand: shown(".clock__hand--hour"), art: shown(".stage__alt"), canvas: Number(css(".stage__canvas canvas").opacity), readout: shown(".clock__readout") });
    }
    for (const a of all) { a.currentTime = 0; a.play(); }
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-tier", "data-assembling"] });
  const frame = () => {
    requestAnimationFrame(frame);
    if (document.documentElement.dataset.tier === "full" && document.querySelector(".clock__dial") && shown(".clock__dial") + shown(".clock__hand--hour") > 0) log.flashed = true;
  };
  requestAnimationFrame(frame);
});
const logged = (page: Page) => page.evaluate(() => (window as unknown as { __log: Log }).__log);
const flatGone = (page: Page) => expect.poll(() => page.evaluate(() => [".clock__dial", ".clock__hand--hour"].map((s) => getComputedStyle(document.querySelector(s)!).visibility).join()), { timeout: 30_000 }).toBe("hidden,hidden");

function expectHandOver({ steps, assembled }: Log) {
  expect(assembled, "the 3D watch assembled under the flat one").toBe(false);
  expect(steps.some((s) => s.dial > 0 && s.dial < 1), "the flat dial fades").toBe(true);
  expect(steps.at(-1)).toMatchObject({ dial: 0, hand: 0, canvas: 1 });
  // the flat watch only starts to go once the 3D one under it is solid, so nothing dims
  expect(steps.filter((s) => (s.dial < 1 || s.hand < 1) && s.canvas < 0.99)).toEqual([]);
  expect(steps.filter((s) => s.readout !== 1), "the readout stays").toEqual([]);
}

test("a slow load: the 3D watch starts whole and the flat one fades off it", async ({ page }) => {
  await page.route("**/_next/static/chunks/*.js", async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (body.includes("WebGLRenderer")) await new Promise((ok) => setTimeout(ok, 5000)); // past the 4 s safety net
    await route.fulfill({ response, body });
  });
  await record(page);
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  await flatGone(page);
  expectHandOver(await logged(page));
});

test("3D view after Lite view hands over the same way, and Lite view brings the flat watch back at once", async ({ page }) => {
  await lite(page);
  await record(page);
  await page.goto("/?tier=full");
  await expect(page.locator(".clock")).toHaveAttribute("data-live", "");
  await page.click(".bar__lite");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  await flatGone(page);
  expectHandOver(await logged(page));
  // read in the same task as the click: not even one frame without a watch
  const back = await page.evaluate(() => {
    (document.querySelector(".bar__lite") as HTMLElement).click();
    return [".clock__dial", ".clock__hand--hour"].map((s) => { const c = getComputedStyle(document.querySelector(s)!); return `${c.visibility} ${c.opacity}`; });
  });
  expect(back).toEqual(["visible 1", "visible 1"]);
});

test("3D view at Contact: the flat caseback fades off the 3D one and stays gone", async ({ page }) => {
  await lite(page);
  await record(page);
  await page.goto("/?tier=full");
  await go(page, "contact");
  await expect(page.locator(".stage__alt")).toBeVisible();
  await page.click(".bar__lite");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  const { steps, assembled } = await logged(page);
  expect(assembled).toBe(false);
  expect(steps.some((s) => s.art > 0 && s.art < 1), "the caseback art fades").toBe(true);
  expect(steps.at(-1)).toMatchObject({ art: 0, dial: 0, canvas: 1 });
  expect(steps.filter((s) => s.art < 1 && s.canvas < 0.85), "no dip to dark").toEqual([]);
  expect(steps.filter((s) => s.dial || s.hand || s.readout), "no other part of the flat watch turns up").toEqual([]);
  await go(page, "run-and-debug");
  await expect(page.locator(".stage")).toHaveAttribute("data-stage", "4");
  await expect(page.locator(".stage__alt")).toBeHidden({ timeout: 30_000 });
  // scrolling away and back in 3D: hidden from the first frame, no fade
  await go(page, "top");
  await expect(page.locator(".stage")).toHaveAttribute("data-stage", "0");
  await go(page, "contact");
  await expect(page.locator(".stage")).toHaveAttribute("data-stage", "5");
  expect(await page.locator(".stage__alt").evaluate((e) => [getComputedStyle(e).visibility, e.getAnimations().length])).toEqual(["hidden", 0]);
});

test("a normal load assembles the 3D watch and never flashes the flat one", async ({ page }) => {
  // a slow machine must not reach the 4 s safety net here
  await page.addInitScript(() => {
    const later = window.setTimeout.bind(window);
    window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => (ms === 4000 ? 0 : later(fn, ms, ...args))) as typeof window.setTimeout;
  });
  await record(page);
  await page.goto("/?tier=full");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "full", { timeout: 30_000 });
  await expect(page.locator(".stage[data-assembling]")).toHaveCount(0, { timeout: 30_000 });
  const { assembled, flashed } = await logged(page);
  expect(assembled).toBe(true);
  expect(flashed, "the flat watch flashed").toBe(false);
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("jumping to Contact shows its title", async ({ page }) => {
    await page.goto(HOME);
    await page.waitForTimeout(1500); // the motion layer is loaded after the first paint
    await go(page, "contact");
    await expect(page.locator("#contact .sec__title-in")).toHaveCSS("transform", /^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });
});

// ---------- the number field ----------
const field = (page: Page) => page.locator(".chrome__numbers");
const boxes = (page: Page) => field(page).evaluate((c) => (c as HTMLCanvasElement & { digitBoxes?: () => number[][] }).digitBoxes?.() ?? []);
const ready = (page: Page) => expect.poll(async () => (await boxes(page)).length).toBeGreaterThan(20);
const woundAt = (page: Page) => page.locator(".stage").getAttribute("data-wound");

test("a click on empty space beside the watch winds it", async ({ page }) => {
  const errors = watch(page);
  await page.goto(HOME);
  await ready(page);
  await page.mouse.click(720, 820);
  await expect.poll(() => woundAt(page)).toBe("0.125");
  await expect(page.locator(".digit-fly")).toHaveCount(0);
  await page.mouse.click(720, 820);
  await expect.poll(() => woundAt(page)).toBe("0.250");
  expect(errors).toEqual([]);
});

test("a click on a link does its own job and winds nothing", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  await page.getByRole("link", { name: "See the work" }).click();
  await expect.poll(() => stageOf(page)).toBe("3");
  await page.waitForTimeout(900);
  expect(await woundAt(page)).toBeNull();
});

/** A click at a spot in the field, sent straight to the page: a real mouse press would clear a selection first. */
const clickField = (page: Page, x = 720, y = 820) => page.evaluate(([clientX, clientY]) => {
  document.querySelector("main")!.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX, clientY }));
}, [x, y] as const);

test("a button inside the field keeps its click", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  await page.evaluate(() => {
    const b = document.body.appendChild(document.createElement("button"));
    b.id = "probe";
    b.style.cssText = "position:fixed;left:700px;top:800px;width:40px;height:40px;z-index:40";
    b.onclick = () => { b.dataset.clicked = ""; };
  });
  await page.mouse.click(720, 820);
  await expect(page.locator("#probe")).toHaveAttribute("data-clicked", "");
  await page.waitForTimeout(900); // a flight takes 520 ms
  expect(await woundAt(page)).toBeNull();
});

test("a click with text selected winds nothing; without, it winds", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  await page.evaluate(() => getSelection()!.selectAllChildren(document.querySelector(".hero__intro")!));
  await clickField(page);
  await page.waitForTimeout(900);
  expect(await woundAt(page)).toBeNull();
  await page.evaluate(() => getSelection()!.removeAllRanges());
  await clickField(page);
  await expect.poll(() => woundAt(page)).toBe("0.125");
});

test("a fast second click takes six other digits, not the blanks just left", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  const from = await page.evaluate(() => {
    const at = { bubbles: true, clientX: 720, clientY: 820 };
    for (let i = 0; i < 2; i++) document.querySelector("main")!.dispatchEvent(new MouseEvent("click", at));
    return [...document.querySelectorAll(".digit-fly")].map((el) => String((el.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[0]!.transform));
  });
  expect(from).toHaveLength(12);
  expect(new Set(from).size).toBe(12);
});

test("a click that takes no digit winds nothing", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  // words so wide that a sliver of field is left, too narrow for any digit
  await page.evaluate(() => {
    const btn = document.querySelector<HTMLElement>(".hero__actions .btn")!;
    btn.style.width = `${1300 - btn.getBoundingClientRect().left}px`;
  });
  await page.setViewportSize({ width: 1440, height: 901 }); // lays the field out again
  await expect.poll(async () => (await boxes(page)).length).toBe(0);
  await clickField(page, 1316);
  await page.waitForTimeout(900);
  expect(await woundAt(page)).toBeNull();
});

test("scrolled a little on a narrow window, a click takes no digit from under the header", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.goto(HOME);
  await ready(page);
  const bar = await page.locator(".bar").evaluate((el: HTMLElement) => el.offsetHeight);
  const top = Math.min(...(await boxes(page)).map((b) => b[1]!));
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), Math.ceil(top - bar + 60)); // the field's top rows are now behind the header
  await page.waitForTimeout(400);
  await clickField(page, 384, bar + 4);
  const starts = await page.evaluate(() => [...document.querySelectorAll(".digit-fly")].map((el) => {
    const from = String((el.getAnimations()[0]!.effect as KeyframeEffect).getKeyframes()[0]!.transform);
    return Number(/^translate\([\d.-]+px, ([\d.-]+)px\)/.exec(from)![1]);
  }));
  expect(starts).toHaveLength(6);
  expect(starts.filter((y) => y < bar)).toEqual([]);
});

for (const [width, height] of [[1440, 900], [1280, 720], [1024, 768], [768, 1024], [390, 844]] as const) {
  test(`no digit lies on the words at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(HOME);
    await ready(page);
    await page.waitForTimeout(1200); // the name has risen
    const text = await page.evaluate(() => [...document.querySelectorAll(".hero__in, .hero__roles, .hero__intro, .hero__actions .btn, .bar__mark, .bar__chip, .bar__cta, .bezel__link")].flatMap((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return [...(el.matches("a, button") ? el.getClientRects() : range.getClientRects())].map((r) => [r.left, r.top, r.right, r.bottom]);
    }).filter(([l, t, r, b]) => r! > l! && b! > t!));
    const on = (await boxes(page)).filter(([l, t, r, b]) => text.some(([l2, t2, r2, b2]) => l! < r2! && r! > l2! && t! < b2! && b! > t2!));
    expect(on).toEqual([]);
  });
}

test("a click on a panel or the ticker, which hide the digits, winds nothing", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.4, behavior: "instant" }));
  await page.waitForTimeout(400);
  const panel = (await page.locator("#about .panel").boundingBox())!, band = (await page.locator(".ticker").boundingBox())!;
  await page.mouse.click(panel.x + panel.width - 8, panel.y + 60); // over the field's columns
  await page.mouse.click(720, band.y + band.height / 2);
  await page.waitForTimeout(900); // a flight takes 520 ms
  expect(await woundAt(page)).toBeNull();
  await page.mouse.click(720, band.y - 20); // clear of both, it still winds
  await expect.poll(() => woundAt(page)).toBe("0.125");
});

test("the field stops drawing past the first screen", async ({ page }) => {
  await page.goto(HOME);
  await ready(page);
  await expect(field(page)).toHaveAttribute("data-drawing", "");
  await go(page, "about");
  await expect(field(page)).not.toHaveAttribute("data-drawing");
  await expect(field(page)).toHaveCSS("opacity", "0");
  await go(page, "top");
  await expect(field(page)).toHaveAttribute("data-drawing", "");
});

test("reduced motion: the digits stand still and a click winds nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(HOME);
  await ready(page);
  await expect(field(page)).not.toHaveAttribute("data-drawing");
  await page.mouse.click(720, 820);
  await page.waitForTimeout(900);
  expect(await woundAt(page)).toBeNull();
});
