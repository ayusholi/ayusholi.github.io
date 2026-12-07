import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
import assert from "node:assert/strict";
import { TOPICS } from "@/lib/content/topics";

const ROUTES = resolve(__dirname, "../../../app/(how)/run-and-debug/how-things-works/topics");

test("every topic has its own route, and only published ones render an article", () => {
  assert.deepEqual(readdirSync(ROUTES).sort(), TOPICS.map((t) => t.slug).sort());
  for (const { slug, status } of TOPICS) {
    const page = `${ROUTES}/${slug}/page.tsx`;
    assert.ok(existsSync(page), page);
    const source = readFileSync(page, "utf8");
    assert.equal(source.split(`"${slug}"`).length - 1, 3, `${slug}: wrong slug in its route`);
    assert.equal(source.includes("Article={"), status === "published", `${slug}: article does not match status`);
  }
});
