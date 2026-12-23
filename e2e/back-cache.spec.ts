import { expect, test } from "@playwright/test";

// Playwright switches the back/forward cache off, which would make Back a fresh load and this test
// blind to a watch that comes back frozen. The default headless shell has no such cache at all
// (BackForwardCacheDisabledForDelegate), so this needs the full Chromium. Launch options are per
// worker, hence a file of its own.
test.use({
  channel: "chromium",
  launchOptions: {
    ignoreDefaultArgs: ["--disable-back-forward-cache"],
    args: ["--disable-features=", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  },
});

const LONDON = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit" });
const secs = (hms: string) => hms.split(":").map(Number).reduce((a, n) => a * 60 + n, 0);

test("Back restores a running 3D watch from the back/forward cache", async ({ page }) => {
  test.setTimeout(120_000); // software WebGL on a CI runner: the watch alone can take a while
  const errors: string[] = [];
  // Chrome reports its own error when a page is too slow to paint and it drops the transition
  page.on("pageerror", (e) => { if (e.message !== "Transition was skipped") errors.push(e.message); });
  await page.addInitScript(() => {
    const w = window as unknown as { __draws: number; __persisted: boolean };
    w.__draws = 0;
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...a) { w.__draws++; draw.apply(this, a); };
    addEventListener("pageshow", (e) => { w.__persisted = e.persisted; });
  });
  const draws = () => page.evaluate(() => (window as unknown as { __draws: number }).__draws);
  const time = page.locator("[data-readout]");

  await page.goto("/?tier=full");
  // leave only once the watch is whole: a page still building may not go into the cache
  await expect(page.locator('html[data-tier="full"]')).toHaveCount(1, { timeout: 30_000 });
  await expect(page.locator(".stage[data-assembling]")).toHaveCount(0, { timeout: 30_000 });
  await page.locator('.bar__chip[href="/digital-printouts/"]').click();
  await expect(page).toHaveURL(/digital-printouts/);
  await page.goBack({ waitUntil: "commit" }); // a restored page fires no load event
  await expect(page).toHaveURL(/tier=full/);

  await expect.poll(() => page.evaluate(() => (window as unknown as { __persisted?: boolean }).__persisted)).toBeDefined(); // pageshow can follow the commit
  const back = await page.evaluate(() => ({
    persisted: (window as unknown as { __persisted: boolean }).__persisted,
    why: JSON.stringify((performance.getEntriesByType("navigation")[0] as unknown as { notRestoredReasons?: unknown }).notRestoredReasons),
  }));
  expect(back.persisted, `not restored from the cache: ${back.why}`).toBe(true);

  const before = await draws();
  await expect.poll(draws, { timeout: 20_000 }).toBeGreaterThan(before);
  await expect.poll(async () => Math.abs(secs(await time.innerText()) - secs(LONDON.format(new Date()))), { timeout: 20_000 }).toBeLessThanOrEqual(2);
  const t0 = await time.innerText();
  await expect.poll(() => time.innerText(), { timeout: 20_000 }).not.toBe(t0);
  expect(await page.evaluate(() => (document.querySelector(".stage__canvas canvas") as HTMLCanvasElement).getContext("webgl2")!.isContextLost())).toBe(false);
  expect(errors).toEqual([]);
});
