// Headless Chromium has no GPU: render WebGL in software for the 3D homepage (homepage specs only;
// other areas, like the AYUSH.OS world, are timed against the default renderer).
import { expect, test } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

test.use({ launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } });

test("save-data gets the 2D tier", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto("/");
  await page.waitForTimeout(2000);
  await expect(page.locator("html")).toHaveAttribute("data-tier", "2d");
  expect(await page.locator(".stage canvas").count()).toBe(0); // the digits' own 2D canvas is not the scene
});

test("budget: three.js is not in the first load and its chunk is under 250 KB gzip", async ({ request }) => {
  const dir = "out/_next/static/chunks";
  const html = await (await request.get("/")).text();
  const three = readdirSync(dir).filter((f) => f.endsWith(".js") && readFileSync(`${dir}/${f}`, "utf8").includes("WebGLRenderer"));
  expect(three.length).toBeGreaterThan(0);
  for (const f of three) expect(html, `${f} is loaded by the page`).not.toContain(f);
  const kb = three.reduce((n, f) => n + gzipSync(readFileSync(`${dir}/${f}`)).length, 0) / 1024;
  console.log(`3D chunks: ${three.length}, ${kb.toFixed(1)} KB gzip`);
  expect(kb).toBeLessThan(250);
});
