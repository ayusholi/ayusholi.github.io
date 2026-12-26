// Before-and-after checks for design work: screenshots of every page, and frame
// times while scrolling. Needs a GPU. Run `npm run build && npm run preview`, then
//   node scripts/look.mjs shots <1440|768|390> <outDir>
//   node scripts/look.mjs scroll [home|printouts]    (alone: anything else running skews the times)
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:8124";
const HEIGHTS = { 1440: 900, 768: 1024, 390: 844 };
const SECTIONS = ["top", "about", "systems", "projects", "run-and-debug", "contact"];
const PAGES = {
  archive: "/archive/",
  journey: "/run-and-debug/my-journey/",
  how: "/run-and-debug/how-things-works/",
  redis: "/run-and-debug/how-things-works/topics/redis/",
  terminal: "/the-terminal/",
  printouts: "/digital-printouts/",
  404: "/nope/",
};

const SCROLLS = { home: "/?tier=full", printouts: "/digital-printouts/?tier=full" };

const [mode, arg, outDir] = process.argv.slice(2);
const width = Number(arg);
if (!(mode === "scroll" && (!arg || SCROLLS[arg])) && !(mode === "shots" && HEIGHTS[width] && outDir)) {
  console.error("usage: node scripts/look.mjs shots <1440|768|390> <outDir> | scroll [home|printouts]");
  process.exit(1);
}

const browser = await chromium.launch({ args: ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=gl"] });
const errors = [];
const open = async (options) => {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  return page;
};

async function shots() {
  await mkdir(outDir, { recursive: true });
  const touch = width === 390;
  const page = await open({ viewport: { width, height: HEIGHTS[width] }, hasTouch: touch, isMobile: touch });
  const shoot = async (name) => {
    await page.waitForTimeout(2000); // text reveals and intro animations
    await page.screenshot({ path: join(outDir, `${width}-${name}.png`) });
  };

  const tier = touch ? "lite" : "full";
  await page.goto(`${BASE}/?tier=${tier}`);
  await page.waitForFunction((t) => document.documentElement.dataset.tier === t && !document.querySelector(".stage[data-assembling]"), tier);
  for (const [i, id] of SECTIONS.entries()) {
    await page.evaluate((id) => scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY, behavior: "instant" }), id);
    await page.waitForFunction((want) => document.querySelector(".stage").dataset.shown === want, (i / (SECTIONS.length - 1)).toFixed(3));
    await shoot(`home-${i}-${id}`);
  }
  for (const [name, path] of Object.entries(PAGES)) {
    await page.goto(BASE + path, { waitUntil: "networkidle" });
    await page.waitForFunction(() => !document.documentElement.classList.contains("boot"));
    await shoot(name);
  }
}

// A scene that fails to load falls back to 2d without a page error, and the still picture times beautifully.
async function assertScene(page, home, when) {
  const state = await page.evaluate(() => {
    const stage = document.querySelector(".stage");
    return { tier: document.documentElement.dataset.tier, shown: stage?.dataset.shown, assembling: stage?.dataset.assembling !== undefined };
  });
  // the photos page builds its scene only once the scrolling stops
  if (home && (state.tier !== "full" || state.shown === undefined || state.assembling))
    throw new Error(`${page.url()}: the 3D scene is not running ${when} (${JSON.stringify(state)}), so these frame times mean nothing`);
}

async function scroll() {
  let renderer;
  for (const path of arg ? [SCROLLS[arg]] : Object.values(SCROLLS)) {
    const home = path === SCROLLS.home;
    for (let run = 1; run <= 3; run++) {
      const page = await open({ viewport: { width: 1440, height: 900 } });
      await page.goto(BASE + path);
      await page.waitForTimeout(6000);
      await assertScene(page, home, "before scrolling");
      if (!renderer) {
        renderer = await page.evaluate(() => {
          const gl = document.createElement("canvas").getContext("webgl2");
          const info = gl.getExtension("WEBGL_debug_renderer_info");
          return gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
        });
        console.log(`WebGL renderer: ${renderer}`);
      }
      await page.evaluate(() => {
        const frames = (window.frames_ = []);
        const from = performance.now();
        let last = 0;
        const tick = (now) => {
          if (last) frames.push({ gap: now - last, at: now - from, stage: document.querySelector(".stage")?.dataset.stage ?? "-" });
          last = now;
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      await page.mouse.move(720, 450);
      const start = Date.now();
      for (let i = 1; i <= 80; i++) {
        await page.mouse.wheel(0, 90);
        await page.waitForTimeout(Math.max(0, start + i * 80 - Date.now())); // every 80 ms, however long the wheel call took
      }
      await assertScene(page, home, "after scrolling");
      const { frames, bytes } = await page.evaluate(() => ({
        frames: window.frames_,
        bytes: performance.getEntriesByType("resource")
          .filter((r) => new URL(r.name).pathname.endsWith(".js"))
          .reduce((sum, r) => sum + r.decodedBodySize, 0),
      }));
      const gaps = frames.map((f) => f.gap).sort((a, b) => a - b);
      const at = (q) => gaps[Math.min(gaps.length - 1, Math.floor(q * gaps.length))].toFixed(1);
      console.log(`${path} run ${run}: median ${at(0.5)} ms, p95 ${at(0.95)} ms, max ${at(1)} ms, ${gaps.length} frames, JS ${(bytes / 1024).toFixed(1)} KB`);
      for (const f of frames.filter((f) => f.gap > 50)) console.log(`  ${f.gap.toFixed(1)} ms at ${(f.at / 1000).toFixed(2)} s, data-stage ${f.stage}`);
      await page.context().close();
    }
  }
}

try {
  await (mode === "shots" ? shots() : scroll());
} finally {
  await browser.close();
}
if (errors.length) {
  console.error(`page errors:\n${errors.join("\n")}`);
  process.exit(1);
}
