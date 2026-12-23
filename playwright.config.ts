import { defineConfig } from "@playwright/test";

// Serves the exported site the way GitHub Pages will: from a folder called /how.
export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  retries: process.env.CI ? 1 : 0, // the browser tests gate the deploy, and the runner draws 3D in software
  use: {
    baseURL: "http://localhost:8124",
    viewport: { width: 1440, height: 900 },
    // Playwright turns off Chrome's PaintHolding, and without it a page reached through a
    // cross-document view transition never paints: this empties its --disable-features list.
    // A spec with its own launchOptions replaces this, so a test there that follows a link to
    // another section would never paint: add the flag to its args.
    launchOptions: { args: ["--disable-features="] },
  },
  webServer: { command: "node scripts/serve-export.mjs", port: 8124, reuseExistingServer: true },
});
