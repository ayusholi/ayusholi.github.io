import { describe, expect, test } from "vitest";
import { handAngles, londonTime, msToNext, nearest, secondsSinceMidnight } from "./london-time";

const at = (iso: string) => londonTime(new Date(iso));

describe("londonTime", () => {
  test("summer is BST, an hour ahead of UTC", () => {
    expect(at("2026-07-01T12:00:00Z")).toEqual({ h: 13, m: 0, s: 0, zone: "BST" });
  });

  test("winter is GMT, the same as UTC", () => {
    expect(at("2026-01-15T12:00:00Z")).toEqual({ h: 12, m: 0, s: 0, zone: "GMT" });
  });

  test("spring forward: 01:00 GMT becomes 02:00 BST", () => {
    expect(at("2026-03-29T00:59:59Z")).toEqual({ h: 0, m: 59, s: 59, zone: "GMT" });
    expect(at("2026-03-29T01:00:00Z")).toEqual({ h: 2, m: 0, s: 0, zone: "BST" });
  });

  test("fall back: 01:59:59 BST is followed by 01:00:00 GMT", () => {
    expect(at("2026-10-25T00:59:59Z")).toEqual({ h: 1, m: 59, s: 59, zone: "BST" });
    expect(at("2026-10-25T01:00:00Z")).toEqual({ h: 1, m: 0, s: 0, zone: "GMT" });
  });

  test("midnight is hour 0, never 24", () => {
    expect(at("2026-01-15T00:00:00Z").h).toBe(0);
    expect(at("2026-07-01T23:00:00Z").h).toBe(0);
  });

  test("does not depend on the device time zone", () => {
    const before = process.env.TZ;
    process.env.TZ = "Asia/Kathmandu";
    try {
      expect(at("2026-07-01T12:00:00Z")).toEqual({ h: 13, m: 0, s: 0, zone: "BST" });
    } finally {
      process.env.TZ = before;
    }
  });
});

describe("hand maths", () => {
  test("angles at 03:00:00 and 12:30:00", () => {
    expect(handAngles({ h: 3, m: 0, s: 0 })).toEqual({ hour: 90, minute: 0, second: 0 });
    expect(handAngles({ h: 12, m: 30, s: 0 }).hour).toBe(15);
    expect(handAngles({ h: 15, m: 45, s: 30 })).toEqual({ hour: 90 + 22.5 + 0.25, minute: 270 + 3, second: 180 });
  });

  test("nearest keeps hands turning the short way", () => {
    expect(nearest(354, 0)).toBe(360); // 59s -> 0s goes forward, not back round
    expect(nearest(30, 0)).toBe(0);
    expect(nearest(714, 0)).toBe(720);
    expect(nearest(45, 15)).toBe(15); // DST fall-back: hour hand steps back
  });

  test("msToNext and seconds since midnight", () => {
    expect(msToNext(12_345)).toBe(655);
    expect(msToNext(12_000)).toBe(1000);
    expect(msToNext(61_000, 60_000)).toBe(59_000);
    expect(secondsSinceMidnight({ h: 1, m: 2, s: 3 }, 500)).toBe(3723.5);
  });
});
