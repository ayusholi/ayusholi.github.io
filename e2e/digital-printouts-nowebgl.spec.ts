import { expect, test } from "@playwright/test";

// Without WebGL the camera is its photograph, and everything else still works.
test.use({ launchOptions: { args: ["--disable-webgl", "--disable-3d-apis"] } });

test("keeps the camera's photograph, with the page and viewer working", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/digital-printouts/");
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  await page.waitForLoadState("networkidle");
  await page.locator(".frame__link").first().click();
  await expect(page.locator("dialog.viewer")).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await page.locator(".stage").scrollIntoViewIfNeeded();
  await expect(page.locator(".stage__still")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Fire the flash" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(errors).toEqual([]);
});
