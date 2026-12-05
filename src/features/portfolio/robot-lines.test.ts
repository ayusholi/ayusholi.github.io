import { describe, expect, test } from "vitest";
import { LINES, linePicker } from "./robot-lines";

describe("robot lines", () => {
  test("a key walks its lines in order and only repeats once used up", () => {
    const pick = linePicker();
    const n = LINES.poke.lines.length;
    const seen = Array.from({ length: n }, () => pick("poke")!.text);
    expect(new Set(seen).size).toBe(n);
    expect(pick("poke")!.text).toBe(seen[0]);
  });

  test("unknown keys fall back, or stay quiet", () => {
    const pick = linePicker();
    expect(pick("done:nope", "done")!.text).toBe(LINES.done.lines[0]);
    expect(pick("nope")).toBeNull();
  });

  test("every playground component and scenario has its own line", () => {
    for (const id of ["client", "web", "api", "db", "queue", "worker", "ext", "llm", "agent", "tools"]) expect(LINES).toHaveProperty(`select:${id}`);
    for (const id of ["booking", "payment", "notify", "agent", "failure"]) { expect(LINES).toHaveProperty(`start:${id}`); expect(LINES).toHaveProperty(`done:${id}`); }
  });

  test("lines fit the speech bubble", () => {
    for (const e of Object.values(LINES)) for (const l of e.lines) expect(l.length, l).toBeLessThanOrEqual(72);
  });
});
