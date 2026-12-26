// Photographs the 3D camera at rest for /digital-printouts/: the picture shown until the live one is ready, and without WebGL.
// Run it after changing the model (scene/xe3.ts) or its resting pose: npm run build && npm run preview, then
//   node scripts/camera-still.mjs
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const browser = await chromium.launch({ args: ["--use-angle=gl-egl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.goto(`${process.env.BASE ?? "http://localhost:8124"}/digital-printouts/?tier=full`);
await page.evaluate(() => document.querySelector(".camera").scrollIntoView({ behavior: "instant" }));
await page.waitForFunction(() => document.documentElement.dataset.tier === "full");
await page.waitForTimeout(2500); // it turns to face you, and the first film loads
const clip = await page.locator(".stage").boundingBox();
await page.evaluate(() => {
  const s = document.createElement("style");
  s.textContent = "body *{visibility:hidden!important} .stage canvas{visibility:visible!important} .stage::before{visibility:hidden!important} html,body,body.photo{background:none!important;transition:none!important}";
  document.head.append(s);
});
const png = await page.screenshot({ clip, omitBackground: true });
const webp = await page.evaluate(async (b64) => {
  const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
  const c = document.createElement("canvas"); c.width = Math.round((920 * img.width) / img.height); c.height = 920;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/webp", 0.86).split(",")[1];
}, png.toString("base64"));
writeFileSync("public/images/assets/camera-still.webp", Buffer.from(webp, "base64"));
await browser.close();
