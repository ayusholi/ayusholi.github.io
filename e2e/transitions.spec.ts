import { expect, test, type Page } from "@playwright/test";

// "iris": the page arrived through the iris; "other": some other transition; "none": a plain load
const spy = () => addEventListener("pagereveal", (e) => {
  const w = window as unknown as { __vt: string };
  const t = (e as unknown as { viewTransition: { ready: Promise<void> } | null }).viewTransition;
  if (!t) w.__vt = "none";
  else t.ready.then(() => { w.__vt = document.getAnimations().some((a) => (a as CSSAnimation).animationName === "iris" && a.playState === "running") ? "iris" : "other"; });
});
const vt = (page: Page) => page.evaluate(() => (window as unknown as { __vt: string }).__vt);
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
    await expect.poll(() => vt(page)).toBe("iris");
  });
}
test("the 404 opens home through the iris", async ({ page }) => {
  await page.addInitScript(spy);
  await page.addInitScript(no3d);
  await page.goto("/no-such-page/");
  await page.locator('a[href="/"]:visible').first().click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await expect.poll(() => vt(page)).toBe("iris");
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
  await expect.poll(() => vt(page)).toBe("none");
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

// the iris shows the old page and the new at once, so a mark that moves is seen to move
for (const [width, height] of [[1440, 900], [768, 1024], [390, 844]] as const) {
  test(`the mark holds its place between pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(no3d);
    const box = async (url: string, mark: string) => {
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      return (await page.locator(mark).boundingBox())!;
    };
    const home = await box("/", ".bar__mark");
    expect(await box("/digital-printouts/", ".bar__mark")).toEqual(home);
    const archive = await box("/archive/", ".nav__logo");
    expect(archive.y + archive.height / 2).toBeCloseTo(home.y + home.height / 2, 0);
  });
}
