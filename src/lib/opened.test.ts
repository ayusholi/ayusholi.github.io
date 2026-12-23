import { afterEach, expect, test, vi } from "vitest";
import { opened } from "./opened";

afterEach(() => vi.unstubAllGlobals());

test("waits for the page to open, but never in a hidden tab or where nothing would settle it", () => {
  const promise = new Promise(() => {});
  vi.stubGlobal("window", { opened: promise });
  vi.stubGlobal("document", { hidden: false });
  expect(opened()).toBe(promise);
  vi.stubGlobal("document", { hidden: true });
  expect(opened()).toBeUndefined();
  vi.stubGlobal("document", { hidden: false });
  vi.stubGlobal("window", {});
  expect(opened()).toBeUndefined();
});
