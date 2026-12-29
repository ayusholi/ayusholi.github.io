"use client";

import { useEffect } from "react";
import { pickTier, readTierEnv, type Tier } from "@/features/home/tier";
import { opened } from "@/lib/opened";
import { irisClip } from "./optics";
import type { Film } from "./scene/camera";
import { armSound, play, setSound, soundOn } from "./sound";
import { cameraPose, SWITCH_MS } from "./stage";

type Scene = { dispose(): void; flash(): void; load(f: Film): void };
type Motion = { stop(): void; start(): void; destroy(): void };

let started = false; // once per page (Strict Mode runs effects twice)

/**
 * The digital-printouts page's controller: the flash and sound switches, the film in the camera and the
 * way through its lens, the quotes, the viewer, and the 3D camera. Nothing re-renders React.
 */
export const PhotoEffects = () => {
  useEffect(() => {
    if (started) return;
    started = true;

    const html = document.documentElement;
    const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
    const $$ = <T extends Element>(s: string) => [...document.querySelectorAll<T>(s)];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // a drawing on the scroll ticks as you point at it
    let over: Element | null = null;
    $(".painting")?.addEventListener("pointerover", (e) => {
      const way = (e.target as Element).closest(".way");
      if (way && way !== over) play("detent");
      over = way;
    });

    // ---------- the flash: light mode and dark mode, with a pop ----------
    let scene: Scene | null = null, motion: Motion | null = null;
    const soundBtn = $<HTMLButtonElement>("[data-sound]"), flashBtn = $<HTMLButtonElement>(".bar [data-flash]");
    const show = (b: HTMLButtonElement | null, on: boolean, words: string) => { if (b) { b.setAttribute("aria-pressed", String(on)); b.querySelector(".bar__state")!.textContent = words; } };
    const showToggles = () => {
      const day = html.dataset.theme === "light";
      show(flashBtn, day, day ? "light" : "dark");
      show(soundBtn, soundOn, soundOn ? "on" : "off");
    };
    const fire = () => {
      play("flash");
      scene?.flash();
      const swap = () => {
        html.dataset.theme = html.dataset.theme === "light" ? "dark" : "light";
        try { localStorage.setItem("photo-theme", html.dataset.theme); } catch { /* this visit only */ }
        showToggles();
      };
      if (reduce) return swap();
      const bulb = document.createElement("div");
      bulb.className = "flashbulb";
      document.body.append(bulb);
      // eased per keyframe, so the peak (a quarter of 560 ms) lands on the swap
      bulb.animate([{ opacity: 0, easing: "ease-out" }, { opacity: 0.95, offset: 0.25, easing: "ease-out" }, { opacity: 0 }], { duration: 560, delay: SWITCH_MS / 2 - 140 }).finished.then(() => bulb.remove(), () => bulb.remove());
      setTimeout(swap, SWITCH_MS / 2); // half way through the switch, at the flash's peak
    };
    for (const b of $$("[data-flash]")) b.addEventListener("click", fire);
    soundBtn?.addEventListener("click", () => { setSound(!soundOn); armSound(); showToggles(); play("click"); });
    showToggles();
    // sound needs a gesture first: any click or key arms it; buttons and links click
    addEventListener("pointerdown", (e) => { armSound(); if ((e.target as Element).closest?.("a, button")) play("click"); }, { capture: true, passive: true });
    // touch: pointerdown isn't a gesture for audio, the pointerup is; a swipe-scroll ends in touchend
    addEventListener("pointerup", armSound, { capture: true, passive: true });
    addEventListener("touchend", armSound, { capture: true, passive: true });
    addEventListener("keydown", armSound, { capture: true, passive: true });

    // ---------- the camera: the film picked, and the way through its lens ----------
    const section = $<HTMLElement>(".camera");
    if (section) {
      const host = section.querySelector<HTMLElement>(".stage__canvas")!;
      const forced = new URLSearchParams(location.search).get("tier") as Tier | null;
      const tier = forced && ["full", "lite", "still", "2d"].includes(forced) ? forced : pickTier(readTierEnv(false));
      const pose = () => cameraPose(reduce ? 1 : 1 - section.getBoundingClientRect().top / innerHeight);
      const toStill = () => { scene?.dispose(); scene = null; host.replaceChildren(); html.dataset.tier = "2d"; }; // the photograph of it stays
      // which film is in is the form's own state (the styles read it too), so a reload's restored choice holds
      const film = (): Film => { const f = section.querySelector<HTMLInputElement>("[name=film]:checked")!; return { src: f.value, focus: f.dataset.focus }; };
      section.addEventListener("change", () => { play("ratchet"); scene?.load(film()); });
      for (const a of section.querySelectorAll<HTMLAnchorElement>("[data-open]")) a.addEventListener("click", async (e) => {
        if (reduce || !document.startViewTransition || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // the plain link
        e.preventDefault();
        e.stopPropagation(); // or the smooth scrolling would set off for it too
        play("shutter");
        motion?.stop(); // a wheel still gliding would drag the page back
        const b = section.querySelector(".lens")!.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
        const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.25;
        const roll = document.querySelector(a.hash)!;
        // the first row's photos, ready before they're revealed, but never a long wait
        const first = [...roll.querySelectorAll<HTMLImageElement>(".frame--first img")].map((i) => { i.loading = "eager"; return i.decode(); });
        await Promise.race([Promise.allSettled(first), new Promise((r) => setTimeout(r, 300))]);
        // the collection itself opens out of the lens, over the camera
        const vt = document.startViewTransition(() => {
          if (location.hash === a.hash) roll.scrollIntoView({ behavior: "instant" }); // the same hash again wouldn't move
          else location.hash = a.hash;
        });
        vt.ready.then(() => html.animate({ clipPath: [irisClip(0.02, x, y, R), irisClip(1, x, y, R)] }, { duration: 900, easing: "cubic-bezier(.6,0,.2,1)", fill: "both", pseudoElement: "::view-transition-new(root)" }), () => {}); // skipped (a hidden tab, a second press): it still goes there
        vt.finished.finally(() => motion?.start());
      });

      /** Once the page has stood still for ten frames (not a time: a slow frame would pass for a stop). Building the scene blocks it for up to half a second. */
      const atRest = () => new Promise<void>((done) => {
        let y = scrollY, still = 0;
        const look = () => { still = scrollY === y ? still + 1 : 0; y = scrollY; if (still < 10) requestAnimationFrame(look); else done(); };
        look();
      });
      let lives = 2; // the GPU can drop a page's context (sleep, a driver reset): build the scene again rather than give up
      const mount = (): Promise<void> => Promise.resolve(opened())
        .then(() => import("./scene/camera"))
        .then(async (m) => { await atRest(); return m; })
        .then((m) => m.mountCamera(host, {
          tier, pinned: !!forced, film: film(), pose, onReady: (t) => { html.dataset.tier = t; }, onFlash: fire,
          onFail: (lost) => { scene = null; if (lost && --lives > 0) void mount(); else toStill(); },
        }))
        .then((s) => { scene = s; s.load(film()); }) // another film may have been picked while it was built; a scene that failed while mounting has already disposed itself
        .catch(toStill);

      // three.js is fetched once the scroll has begun to wind up, well before the camera is reached.
      // Only if it stays that near for a moment: a jump to a collection can pass by
      if (tier === "2d") toStill();
      else {
        // under a hero of one screen the camera is never that far off: there, the first scroll is what brings it near
        const ahead = Math.min(80, ((section.getBoundingClientRect().top + scrollY) / innerHeight - 1) * 100 - 5);
        let near = 0;
        const io = new IntersectionObserver(([e]) => {
          clearTimeout(near);
          if (e?.isIntersecting) near = window.setTimeout(() => { io.disconnect(); void mount(); }, 200);
        }, { rootMargin: `${Math.round(ahead)}% 0px` });
        io.observe(section);
      }
    }

    // ---------- the quotes at the end: a new one every 9 s while they're on screen, with a pause ----------
    const quotes = $$<HTMLElement>(".quote__item"), pauseBtn = $<HTMLButtonElement>("[data-quote-pause]");
    let q = 0, paused = reduce, hovering = false, seen = false;
    const showQuote = (n: number) => { quotes[q]!.hidden = true; q = n % quotes.length; quotes[q]!.hidden = false; };
    const showPaused = () => { if (pauseBtn) { pauseBtn.setAttribute("aria-pressed", String(paused)); pauseBtn.textContent = paused ? "▶ Play" : "❚❚ Pause"; } };
    if (quotes.length > 1) {
      $("[data-quote-next]")?.addEventListener("click", () => showQuote(q + 1));
      pauseBtn?.addEventListener("click", () => { paused = !paused; showPaused(); });
      const box = $<HTMLElement>(".quote")!;
      new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; }).observe(box);
      box.addEventListener("pointerenter", () => { hovering = true; });
      box.addEventListener("pointerleave", () => { hovering = false; });
      showPaused();
      setInterval(() => { if (seen && !paused && !hovering && !document.hidden) showQuote(q + 1); }, 9000);
    }

    // ---------- smooth wheel scrolling and the viewer, off the first paint's path ----------
    if (!reduce && matchMedia("(pointer: fine)").matches) import("./motion").then((m) => { motion = m.startMotion(); }).catch(() => {});
    if ($("dialog.viewer")) import("./viewer").then((m) => m.initViewer({
      reduce, onOpen: () => motion?.stop(),
      onClose: (a) => { motion?.start(); a.scrollIntoView({ block: "nearest", behavior: "instant" }); },
    })).catch(() => {});
  }, []);
  return null;
};
