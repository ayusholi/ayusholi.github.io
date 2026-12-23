import { expect, test, type Page } from "@playwright/test";

const spy = () => addEventListener("pagereveal", (e) => { (window as unknown as { __vt: boolean }).__vt = !!(e as unknown as { viewTransition: unknown }).viewTransition; });
const vt = (page: Page) => page.evaluate(() => (window as unknown as { __vt: boolean }).__vt);
// Rendered elements holding the shared name: two on one page and the browser skips the transition
const marks = (page: Page) => page.evaluate(() => [...document.querySelectorAll("*")].filter((el) => getComputedStyle(el).viewTransitionName === "mark" && el.getClientRects().length).length);
const savedDark = () => { if (!localStorage.getItem("theme")) localStorage.setItem("theme", "dark"); };
// Chrome drops the transition when the next page takes 4 s to paint, which software-rendered 3D
// on a busy machine can do: these are about the transition, so they run without WebGL
const no3d = () => { HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext; };
// is-done comes from the page's script, so the theme button is listening by then
const openArchive = async (page: Page) => {
  await page.addInitScript(savedDark);
  await page.goto("/archive/");
  await expect(page.locator("#hero-name")).toHaveClass(/is-done/, { timeout: 10_000 });
};

for (const from of ["/digital-printouts/", "/archive/", "/the-terminal/", "/run-and-debug/my-journey/", "/run-and-debug/how-things-works/"]) {
  test(`${from} opens home through the iris`, async ({ page }) => {
    await page.addInitScript(spy);
    await page.addInitScript(no3d);
    await page.goto(from);
    await page.locator('a[href="/"]:visible').first().click();
    await expect(page).toHaveURL(/:\d+\/$/);
    await expect.poll(() => vt(page)).toBe(true);
  });
}
test("the 404 opens home through the iris", async ({ page }) => {
  await page.addInitScript(spy);
  await page.addInitScript(no3d);
  await page.goto("/no-such-page/");
  await page.locator('a[href="/"]:visible').first().click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect.poll(() => vt(page)).toBe(true);
});
test("the mark is named once on each page that has it", async ({ page }) => {
  for (const url of ["/", "/digital-printouts/", "/archive/"]) {
    await page.goto(url);
    expect(await marks(page), url).toBe(1);
  }
});
test("reduced motion: a plain page load", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(spy);
  await page.goto("/digital-printouts/");
  await page.locator('.bar__chip[href="/"]').click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect.poll(() => vt(page)).toBe(false);
});
test("Back returns to a live clock", async ({ page }) => {
  await page.goto("/?tier=2d");
  await page.locator('.bar__chip[href="/digital-printouts/"]').click();
  await expect(page).toHaveURL(/digital-printouts/);
  await page.goBack();
  const time = page.locator("[data-readout]");
  const t0 = await time.innerText();
  await expect.poll(() => time.innerText()).not.toBe(t0);
});
test("Archive's theme button still grows its own circle, with dark saved", async ({ page }) => {
  await openArchive(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  for (const theme of ["light", "dark"]) {
    await page.click("#theme-toggle");
    await expect(page.locator("html")).toHaveClass(/theme-swap/);
    // the mark must stay in the root snapshot, or it cross-fades outside the circle
    expect(await marks(page)).toBe(0);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    await expect(page.locator("html")).not.toHaveClass(/theme-swap/, { timeout: 3000 });
    expect(await marks(page)).toBe(1);
  }
});
test("Archive's theme button pressed twice quickly leaves nothing behind", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await openArchive(page);
  // the second press lands while the first transition is still running and skips it
  await page.evaluate(() => new Promise<void>((done) => {
    const toggle = document.getElementById("theme-toggle")!;
    new MutationObserver((_, seen) => { seen.disconnect(); toggle.click(); done(); })
      .observe(document.documentElement, { attributeFilter: ["data-theme"] });
    toggle.click();
  }));
  await expect(page.locator("html")).toHaveClass(/theme-swap/);
  await expect(page.locator("html")).not.toHaveClass(/theme-swap/, { timeout: 3000 });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});
