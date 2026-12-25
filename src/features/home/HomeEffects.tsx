"use client";

import { useEffect } from "react";
import { opened } from "@/lib/opened";
import { reservePath } from "./dial";
import { quoteFor } from "./quotes";
import { STAGES, progressAt, stageOf } from "./stage";
import { pickTier, readTierEnv, type Tier } from "./tier";

type Scene = { setTier(t: Tier): void; dispose(): void; setLit(i: number): void; wind(k: number): void };
type Motion = { destroy(): void };

const LITE_KEY = "home-lite";
const store = {
  get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string | null) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch {} },
};

// Starts the page once (the guard covers Strict Mode's double effect).
let started = false;

/**
 * The homepage's controller. It turns scroll into progress through the five
 * sections, keeps the nav and live region in step, picks the 3D tier, and
 * lazy-loads the motion layer (GSAP + Lenis) and the 3D movement after first
 * paint. Nothing here re-renders React.
 */
export const HomeEffects = () => {
  useEffect(() => {
    if (started) return;
    started = true;

    const html = document.documentElement;
    const stage = document.querySelector(".stage") as HTMLElement;
    const host = stage.querySelector(".stage__canvas") as HTMLElement;
    const bezel = document.querySelector(".bezel") as HTMLElement;
    const links = [...bezel.querySelectorAll<HTMLAnchorElement>(".bezel__link")];
    const label = document.querySelector("[data-stage-label]") as HTMLElement;
    const announce = document.querySelector("[data-announce]") as HTMLElement;
    const liteBtn = document.querySelector("[data-lite]") as HTMLButtonElement;
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- the day's film quote, engraved on the 2D and 3D caseback ----------
    const quote = quoteFor(new Date());
    const year = document.getElementById("year"); // the static export carries the build year
    if (year) year.textContent = String(new Date().getFullYear());

    // ---------- scroll → progress → stage ----------
    let anchors: number[] = [];
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      anchors = sections.map((s) => Math.min(s.getBoundingClientRect().top + scrollY, max));
      for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i]!, anchors[i - 1]! + 1);
    };
    let p = 0, current = -1, queued = false, announceTimer = 0, altFor = -1;
    const update = () => {
      queued = false;
      p = progressAt(scrollY, anchors);
      stage.dataset.progress = p.toFixed(3);
      bezel.style.setProperty("--p", p.toFixed(4));
      const s = stageOf(p);
      if (s === current) return;
      current = s;
      stage.dataset.stage = String(s);
      label.textContent = `0${s + 1} / 0${STAGES.length} · ${STAGES[s]}`;
      paintAlt();
      links.forEach((a, i) => { if (i === s) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
      clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => { announce.textContent = `Section ${s + 1} of ${STAGES.length}: ${sections[s]?.querySelector("h1, h2")?.textContent ?? STAGES[s]}`; }, 500);
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    measure();
    update();
    addEventListener("scroll", onScroll, { passive: true });
    new ResizeObserver(() => { measure(); update(); }).observe(document.querySelector("main") as HTMLElement);

    // ---------- 2D tier: battery (Run & Debug) and caseback (Contact) art on the poster ----------
    function paintAlt() {
      if (html.dataset.tier !== "2d" || current < 4 || altFor === current) return;
      const want = current;
      import("./engrave").then(({ drawBattery, drawCaseback, pageFonts }) => {
        const poster = stage.querySelector(".stage__poster") as HTMLElement;
        let c = poster.querySelector<HTMLCanvasElement>(".stage__alt");
        if (!c) { c = document.createElement("canvas"); c.className = "stage__alt"; c.setAttribute("aria-hidden", "true"); poster.appendChild(c); }
        const size = Math.round(poster.clientWidth * Math.min(devicePixelRatio, 2)) || 600;
        c.width = c.height = size;
        const g = c.getContext("2d") as CanvasRenderingContext2D;
        g.save(); g.beginPath(); g.arc(size / 2, size / 2, size * 0.47, 0, Math.PI * 2); g.clip();
        if (want === 4) { g.translate(size * 0.2, size * 0.2); drawBattery(g, size * 0.6, pageFonts()); } else drawCaseback(g, size, quote, pageFonts());
        g.restore();
        altFor = want;
      }).catch(() => {});
    }

    // ---------- jewels ↔ the work list: each featured project is a jewel in the movement ----------
    const workItem = (i: number) => document.querySelector<HTMLElement>(`#projects .work__item[data-jewel="${i}"]`);
    let litItem: HTMLElement | null = null;
    function onJewel(i: number | null, click: boolean) {
      const item = i === null ? null : workItem(i);
      if (litItem !== item) { litItem?.classList.remove("is-lit"); item?.classList.add("is-lit"); litItem = item; }
      if (!click || !item) return;
      const det = item.querySelector("details") as HTMLDetailsElement;
      det.open = true;
      item.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
      (det.querySelector("summary") as HTMLElement).focus({ preventScroll: true });
    }
    for (const item of document.querySelectorAll<HTMLElement>("#projects .work__item[data-jewel]")) {
      const i = Number(item.dataset.jewel);
      item.addEventListener("pointerenter", () => scene?.setLit(i));
      item.addEventListener("pointerleave", () => scene?.setLit(-1));
    }

    // ---------- tiers, motion, scene ----------
    let scene: Scene | null = null, motion: Motion | null = null, loading = false;

    // ---------- the numbers: collecting them winds the watch's power reserve, until a reload ----------
    let reserve = 0;
    const onWind = (k: number) => {
      reserve = k;
      stage.dataset.wound = k.toFixed(3);
      stage.querySelector(".dial__hudaccent")?.setAttribute("d", reservePath(k));
      scene?.wind(k);
    };
    const canvas = document.querySelector(".chrome__numbers") as HTMLCanvasElement;
    // after the scroll listener above, so it reads this scroll's progress
    import("./number-field").then((m) => m.startNumbers({ canvas, progress: () => p, calm: reduce, onWind })).catch(() => {});
    const setTier = (t: Tier) => { html.dataset.tier = t; html.classList.remove("boot"); altFor = -1; paintAlt(); };
    const toTwoD = () => { scene?.dispose(); scene = null; setTier("2d"); }; // dispose takes its own canvas
    const failed = () => { toTwoD(); host.replaceChildren(); }; // a scene that failed leaves its canvas behind
    const isLite = () => store.get(LITE_KEY) === "1";

    const startMotion = () => {
      if (reduce || motion) return;
      import("./motion").then((m) => { if (store.get(LITE_KEY) !== "1") motion = m.startMotion(); }).catch(() => {});
    };
    let forced: Tier | null = null;
    const startScene = (tier: Tier) => {
      if (tier === "2d" || scene || loading) return;
      loading = true; // from before the wait, so a second call can't mount a second watch
      Promise.resolve(opened())
        .then(() => import("./scene/movement"))
        // Lite view may have been pressed meanwhile, before mounting or during it
        .then((m) => (isLite() ? null : m.mountMovement(host, {
          tier, progress: () => p, pinned: !!forced,
          onReady: (t: Tier) => setTier(t),
          onFail: failed,
          onJewel, quote,
        })))
        .then((sc) => {
          if (sc && isLite()) { sc.dispose(); toTwoD(); } else { scene = sc; sc?.wind(reserve); }
        })
        .catch(failed)
        .finally(() => { loading = false; });
    };
    const boot = () => {
      const lite = store.get(LITE_KEY) === "1";
      liteBtn.setAttribute("aria-pressed", String(lite));
      liteBtn.textContent = lite ? "3D view" : "Lite view";
      // ?tier=full|lite|still|2d pins a tier and turns off auto step-down (testing and review)
      forced = new URLSearchParams(location.search).get("tier") as Tier | null;
      const tier = !lite && forced && ["full", "lite", "still", "2d"].includes(forced) ? forced : pickTier(readTierEnv(lite));
      // 2D until the 3D movement has drawn a frame; the poster stays hidden (html.boot) unless 2D is final
      // paintAlt: a slow load can start at Run & Debug or Contact, where the flat watch needs their art
      if (tier === "2d") setTier("2d"); else { html.dataset.tier = "2d"; paintAlt(); }
      if (!lite) startMotion();
      startScene(tier);
    };

    liteBtn.addEventListener("click", () => {
      const lite = store.get(LITE_KEY) !== "1";
      store.set(LITE_KEY, lite ? "1" : null);
      if (lite) { motion?.destroy(); motion = null; toTwoD(); }
      boot();
    });

    // the playground and the copy button: small, but still not on the first paint's path
    const startWidgets = () => {
      import("@/features/portfolio/playground").then((m) => m.initPlayground()).catch(() => {});
      import("@/features/portfolio/copy-email").then((m) => m.initCopyEmail()).catch(() => {});
      import("./loupe").then((m) => m.initLoupe()).catch(() => {});
    };

    // the watch is the first thing you see, so start fetching it now (the server text is already painted);
    // the small widgets wait for the browser to go idle
    boot();
    const idle = (fn: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 1200 }) : setTimeout(fn, 300));
    const go = () => idle(startWidgets);
    if (document.readyState === "complete") go();
    else addEventListener("load", go, { once: true });
  }, []);
  return null;
};
