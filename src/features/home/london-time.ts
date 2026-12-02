// London time, whatever the visitor's device is set to. Intl handles GMT/BST.
const FMT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London", hourCycle: "h23",
  hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
});

export type HMS = { h: number; m: number; s: number };
export type LondonTime = HMS & { zone: "GMT" | "BST" };

export function londonTime(d: Date): LondonTime {
  const p: Record<string, string> = {};
  for (const { type, value } of FMT.formatToParts(d)) p[type] = value;
  // some ICU builds say "GMT+1" instead of "BST"
  const zone = /BST|\+1/.test(p.timeZoneName ?? "") ? "BST" : "GMT";
  return { h: Number(p.hour) % 24, m: Number(p.minute), s: Number(p.second), zone };
}

export const handAngles = ({ h, m, s }: HMS) => ({
  hour: (h % 12) * 30 + m / 2 + s / 120,
  minute: m * 6 + s / 10,
  second: s * 6,
});

/** The angle equal to `next` (mod 360) that is closest to `prev`, so hands never spin the long way. */
export const nearest = (prev: number, next: number) => prev + ((((next - prev) % 360) + 540) % 360) - 180;

export const msToNext = (nowMs: number, unit = 1000) => unit - (nowMs % unit);

export const secondsSinceMidnight = ({ h, m, s }: HMS, ms: number) => h * 3600 + m * 60 + s + ms / 1000;

export const pad2 = (n: number) => String(n).padStart(2, "0");
