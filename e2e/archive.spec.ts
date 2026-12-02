import { expect, test } from "@playwright/test";

// The old homepage now lives at /archive/. The baseline image was recorded from
// `/` before the redesign (static: light theme, reduced motion), so any visual
// drift in the archive's <main> shows up here.
const ARCHIVE = process.env.ARCHIVE_BASELINE_URL ?? "/archive/";
// The baseline was captured with the browser's default flags; the software-WebGL
// flags the homepage needs make very tall captures tile differently.
test.use({ launchOptions: { args: [] } });

test("archive: matches the pre-redesign homepage", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto(ARCHIVE);
  // load every lazy photo before the capture
  await page.evaluate(async () => {
    for (const img of document.querySelectorAll("img")) img.loading = "eager";
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    await document.fonts.ready;
  });
  await expect(page.locator("#main")).toHaveScreenshot("archive-main.png", { maxDiffPixelRatio: 0.002, animations: "disabled" });
});

test("archive: own metadata, noindex, and a way back", async ({ page }) => {
  await page.goto(ARCHIVE);
  await expect(page).toHaveTitle("Ayush Oli: Portfolio archive");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await page.locator('.footer a[href="/"]').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("h1")).toContainText("AYUSH");
});
