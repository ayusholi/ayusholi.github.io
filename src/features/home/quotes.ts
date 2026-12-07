// The caseback's engraving: one line from a film, the same for everyone on a given London day.
// Short, attributed quotations only. The list is the owner's to approve (see the brief, AC32).
import data from "@/lib/content/data/quotes.json";

export type Quote = { text: string; film: string; year: number };

export const QUOTES: readonly Quote[] = data;

/** Shown until the client knows the London date (the page is a static export, so the build day would be wrong). */
export const FALLBACK_QUOTE: Quote = QUOTES[0]!;

const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit" });

/** One quote per Europe/London calendar day: the same for every visitor, changing at London midnight. */
export function quoteFor(d: Date, list: readonly Quote[] = QUOTES): Quote {
  if (list.length === 0) return FALLBACK_QUOTE;
  try {
    const p: Record<string, string> = {};
    for (const { type, value } of DAY.formatToParts(d)) p[type] = value;
    const day = Math.floor(Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day)) / 86_400_000);
    return list[((day % list.length) + list.length) % list.length]!;
  } catch {
    return FALLBACK_QUOTE; // an invalid date makes Intl throw
  }
}
