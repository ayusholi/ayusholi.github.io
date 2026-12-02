// Which version of the homepage a device gets, and stepping it down when
// frames are slow. Pure, so the decisions are tested without a browser.
export type Tier = "full" | "lite" | "still" | "2d";

export type TierEnv = {
  webgl: boolean; reducedMotion: boolean; saveData: boolean;
  deviceMemory?: number; cores?: number; coarse: boolean; width: number; lite: boolean;
};

export function pickTier(e: TierEnv): Tier {
  if (e.lite || !e.webgl || e.saveData || (e.deviceMemory ?? 8) <= 2 || (e.cores ?? 8) <= 2) return "2d";
  if (e.reducedMotion) return "still";
  if (e.coarse || e.width < 768) return "lite";
  return "full";
}

export function readTierEnv(lite: boolean): TierEnv {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  let webgl = false;
  try { webgl = !!document.createElement("canvas").getContext("webgl2"); } catch {}
  return {
    webgl, lite,
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: !!nav.connection?.saveData,
    deviceMemory: nav.deviceMemory, cores: navigator.hardwareConcurrency,
    coarse: matchMedia("(pointer: coarse)").matches, width: innerWidth,
  };
}

const DOWN: Record<Tier, Tier> = { full: "lite", lite: "2d", still: "still", "2d": "2d" };
const WARMUP = 1000, WINDOW = 2000, BUDGET = 33;

/** Feed it every frame; it returns the new tier when it steps down, else null. Never steps up. */
export class QualityMonitor {
  private from: number; private sum = 0; private n = 0; private winStart = -1;
  constructor(public tier: Tier, now: number) { this.from = now + WARMUP; }

  sample(now: number, dt: number): Tier | null {
    if (this.tier === "still" || this.tier === "2d" || now < this.from) return null;
    if (this.winStart < 0) this.winStart = now;
    this.sum += dt; this.n++;
    if (now - this.winStart < WINDOW) return null;
    const slow = this.sum / this.n > BUDGET;
    this.sum = 0; this.n = 0; this.winStart = -1;
    if (!slow) return null;
    this.tier = DOWN[this.tier];
    this.from = now + WARMUP;
    return this.tier;
  }
}
