"use client";

import { useEffect } from "react";
import { pickTier, readTierEnv, type Tier } from "@/features/home/tier";
import { opened } from "@/lib/opened";
import { armSound, play, setSound, soundOn } from "./sound";
import { cameraPose, SWITCH_MS } from "./stage";

type Scene = { dispose(): void; flash(): void };
type Motion = { stop(): void; start(): void; destroy(): void };

let started = false; // once per page (Strict Mode runs effects twice)

/**
 * The digital-printouts page's controller: the plate and its list light each other, the flash and
 * sound switches, the quotes, the viewer, and the 3D camera at the end. Nothing re-renders React.
 */
export const PhotoEffects = () => {
  useEffect(() => {
    if (started) return;
    started = true;

    const html = document.documentElement;
    const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
    const $$ = <T extends Element>(s: string) => [...document.querySelectorAll<T>(s)];
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- the plate and its list: pointing at (or focusing) one lights both ----------
    const hero = $<HTMLElement>(".hero")!, ways = $$<HTMLElement>(".hero [data-roll]");
    let lit = "";
    const light = (e: Event) => {
      const id = (e.target as Element).closest?.<HTMLElement>("[data-roll]")?.dataset.roll ?? "";
      if (id === lit) return;
      lit = id;
      if (id) play("detent");
      hero.classList.toggle("lit", !!id);
      for (const w of ways) w.classList.toggle("on", w.dataset.roll === id);
    };
    hero.addEventListener("pointerover", light);
    hero.addEventListener("focusin", light);
    hero.addEventListener("pointerleave", light);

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

    // ---------- the camera's screen ----------
    const section = $<HTMLElement>(".camera");
    if (section) {
      const host = section.querySelector<HTMLElement>(".stage__canvas")!;
      const forced = new URLSearchParams(location.search).get("tier") as Tier | null;
      const tier = forced && ["full", "lite", "still", "2d"].includes(forced) ? forced : pickTier(readTierEnv(false));
      const pose = () => cameraPose(reduce ? 1 : 1 - section.getBoundingClientRect().top / innerHeight);
      const toStill = () => { scene?.dispose(); scene = null; host.replaceChildren(); html.dataset.tier = "2d"; }; // the photograph of it stays
      let lives = 2; // the GPU can drop a page's context (sleep, a driver reset): build the scene again rather than give up
      const mount = (): Promise<void> => Promise.resolve(opened())
        .then(() => import("./scene/camera"))
        .then((m) => m.mountCamera(host, {
          tier, pinned: !!forced, pose, onReady: (t) => { html.dataset.tier = t; }, onFlash: fire,
          onFail: (lost) => { scene = null; if (lost && --lives > 0) void mount(); else toStill(); },
        }))
        .then((s) => { scene = s; }) // a scene that failed while mounting has already disposed itself
        .catch(toStill);

      // quotes under the camera: a new one every 9 s while it's on screen, with a pause
      const quotes = $$<HTMLElement>(".quote__item"), pauseBtn = $<HTMLButtonElement>("[data-quote-pause]");
      let q = 0, paused = reduce, hovering = false, seen = false;
      const showQuote = (n: number) => { quotes[q]!.hidden = true; q = n % quotes.length; quotes[q]!.hidden = false; };
      const showPaused = () => { if (pauseBtn) { pauseBtn.setAttribute("aria-pressed", String(paused)); pauseBtn.textContent = paused ? "▶ Play" : "❚❚ Pause"; } };
      if (quotes.length > 1) {
        $("[data-quote-next]")?.addEventListener("click", () => showQuote(q + 1));
        pauseBtn?.addEventListener("click", () => { paused = !paused; showPaused(); });
        const box = $<HTMLElement>(".quote")!;
        box.addEventListener("pointerenter", () => { hovering = true; });
        box.addEventListener("pointerleave", () => { hovering = false; });
        showPaused();
        setInterval(() => { if (seen && !paused && !hovering && !document.hidden) showQuote(q + 1); }, 9000);
      }
      new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; }).observe(section);

      // three.js is fetched a screen and a half before the camera is reached, so the photos never wait for it.
      // Only if it stays that near for a moment: a jump to a collection can pass by
      if (tier === "2d") toStill();
      else {
        let near = 0;
        const io = new IntersectionObserver(([e]) => {
          clearTimeout(near);
          if (e?.isIntersecting) near = window.setTimeout(() => { io.disconnect(); void mount(); }, 200);
        }, { rootMargin: "150% 0px" });
        io.observe(section);
      }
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
