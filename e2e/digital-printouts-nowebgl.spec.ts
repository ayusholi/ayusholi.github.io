import { expect, test } from "@playwright/test";

// Without WebGL the camera is the line drawing, and everything else still works.
test.use({ launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } });

test("falls back to the SVG camera with the page and viewer working", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/digital-printouts/");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  await expect(page.locator(".poster")).toBeVisible();
  expect(await page.locator("canvas").count()).toBe(0);
  await page.locator(".frame__link").first().click();
  await expect(page.locator("dialog.viewer")).toHaveAttribute("open", "");
  expect(errors).toEqual([]);
});
