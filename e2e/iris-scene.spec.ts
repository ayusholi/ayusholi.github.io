// The 3D scenes wait for the iris: building one on the main thread while the circle opens froze it.
import { expect, test, type Page } from "@playwright/test";

// WebGL in software, and the config's flag, without which a page reached through a transition never paints
test.use({ launchOptions: { args: ["--disable-features=", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });
// a runner with two cores would be given the flat version, which has no scene to wait for
test.beforeEach(({ page }) => page.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 })));

type Spied = Window & { __vt?: boolean; __done?: number };
/** The photos page keeps its camera on the last screen, and starts it from there. */
const reach = (page: Page) => page.evaluate(() => { if (document.querySelector(".camera")) scrollTo({ top: document.body.scrollHeight, behavior: "instant" }); });
const spy = () => addEventListener("pagereveal", (e) => {
  const w = window as Spied;
  const t = (e as unknown as { viewTransition: { finished: Promise<void> } | null }).viewTransition;
  w.__vt = !!t;
  t?.finished.then(() => { w.__done = performance.now(); });
});

for (const [name, from, link, to] of [
  ["home", "/archive/", 'a[href="/"]:visible', "/"],
  ["Digital Printouts", "/?tier=2d", '.bar__chip[href="/digital-printouts/"]', "/digital-printouts/"],
] as const) {
  test(`${name}, opened through the iris, fetches three.js only once the circle has finished`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(spy);
    await page.goto(from);
    const scripts: Promise<string | null>[] = [];
    page.on("response", (r) => { if (r.url().endsWith(".js")) scripts.push(r.text().then((t) => (t.includes("WebGLRenderer") ? r.url() : null), () => null)); });
    await page.locator(link).first().click();
    await page.waitForURL(`**${to}`);
    await reach(page);
    await expect(page.locator(".stage__canvas canvas")).toHaveCount(1, { timeout: 30_000 });
    const three = (await Promise.all(scripts)).find(Boolean)!;
    const at = await page.evaluate((url) => ({ vt: (window as Spied).__vt, done: (window as Spied).__done, fetched: performance.getEntriesByName(url)[0]!.startTime }), three);
    expect(at.vt, "came through a transition").toBe(true);
    expect(at.fetched).toBeGreaterThan(at.done!);
  });

  test(`${name}, on a plain load, starts its scene`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(spy);
    await page.goto(to);
    await reach(page);
    await expect(page.locator(".stage__canvas canvas")).toHaveCount(1, { timeout: 30_000 });
    expect(await page.evaluate(() => (window as Spied).__vt)).toBe(false);
  });
}
