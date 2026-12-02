import { expect, test } from "@playwright/test";
import { quoteFor } from "../src/features/home/quotes";

// Without WebGL the homepage is the 2D clock page, complete and live.
test.use({ launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } });

test("falls back to the 2D tier with everything working", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  await page.waitForTimeout(1500);
  await expect(page.locator(".clock__dial")).toBeVisible();
  await expect(page.locator("[data-readout]")).toHaveText(/^\d\d:\d\d:\d\d$/);
  expect(await page.locator("canvas").count()).toBe(0);
  for (const id of ["top", "about", "systems", "projects", "run-and-debug", "contact"]) await expect(page.locator(`#${id}`)).toBeAttached();
  expect(errors).toEqual([]);
});

test("without WebGL, Run & Debug shows the battery and Contact the caseback", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  for (const [id, stage] of [["run-and-debug", "4"], ["contact", "5"]] as const) {
    await page.evaluate((id) => window.scrollTo({ top: document.getElementById(id)!.getBoundingClientRect().top + scrollY, behavior: "instant" }), id);
    await expect(page.locator(".stage")).toHaveAttribute("data-stage", stage);
    await expect(page.locator(".stage__alt")).toBeVisible();
    await expect(page.locator(".clock")).toBeHidden();
  }
  await expect(page.locator("#contact [data-quote-text]")).toHaveText(`“${quoteFor(new Date()).text}”`);
  for (const sel of [".dial__window", ".clock__circuit", "#robot"]) await expect(page.locator(sel)).toHaveCount(1);
});
