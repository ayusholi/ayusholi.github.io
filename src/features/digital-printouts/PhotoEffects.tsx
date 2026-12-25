"use client";

import { useEffect } from "react";
import { pickTier, readTierEnv, type Tier } from "@/features/home/tier";
import { clamp01, smoother } from "@/features/home/stage";
import { opened } from "@/lib/opened";
import { nearest, afPoints } from "./af";
import { BLADES, LENS } from "./CameraPoster";
import { activeIndex, frameDepth, progressForFrame, scaleAt, stripX } from "./film";
import { needleDeg } from "./FStopMeter";
import { breathe, fAt, irisBlades, irisPolygon, pathOf, stopLabel } from "./optics";
import { armSound, play, setSound, soundOn } from "./sound";
import { heroPose, SWITCH_MS, type HeroPose } from "./stage";

type Scene = { dispose(): void; flash(): void };
type Motion = { stop(): void; start(): void; destroy(): void };
type Roll = { title: string; el: HTMLElement; track: HTMLElement; strip: HTMLElement; frames: HTMLElement[]; centres: number[]; open: number; top: number; run: number; trackW: number; viewW: number; left: number; midY: number };

const AF = afPoints(15, 9);
let started = false; // once per page (Strict Mode runs effects twice)

/**
 * The digital-printouts page's controller. Scroll becomes the hero's pose (the camera turns to you,
 * the iris opens, you pass through the lens) and each roll's strip sliding by; from those come
 * the active frame, the AF lock, the f-stop and the position readout. Nothing re-renders React.
 */
export const PhotoEffects = () => {
  useEffect(() => {
    if (started) return;
    started = true;

    const html = document.documentElement;
    const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
    const hero = $<HTMLElement>(".hero")!, pinEl = $<HTMLElement>(".hero__pin")!, heroTitle = $<HTMLElement>("#hero-title")?.textContent ?? "", iris = $<HTMLElement>(".hero__iris"), copy = $<HTMLElement>(".hero__copy")!;
    const stage = $<HTMLElement>(".stage")!, host = stage.querySelector<HTMLElement>(".stage__canvas")!;
    const blades = [...stage.querySelectorAll<SVGPathElement>(".poster__blade")];
    const lock = $<SVGPathElement>("[data-af-lock]")!, vf = $<SVGSVGElement>(".vf__frame")!;
    const posEl = $<HTMLElement>("[data-pos]")!, fEl = $<HTMLElement>("[data-fstop]")!, fBox = $<HTMLElement>(".lcd__f")!;
    const needle = $<SVGPathElement>(".meter__needle")!, announce = $<HTMLElement>("[data-announce]")!, scale = $<HTMLElement>("[data-scale]");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pin = !reduce && matchMedia("(pointer: fine)").matches;
    if (pin) html.classList.add("pin");

    const rolls: Roll[] = [...document.querySelectorAll<HTMLElement>(".roll")].map((el) => ({
      title: el.closest(".chapter")!.querySelector(".roll__title")?.textContent ?? "", el, strip: el.querySelector(".strip")!, track: el.querySelector(".strip__track")!,
      frames: [...el.querySelectorAll<HTMLElement>(".frame")], centres: [], open: 0, top: 0, run: 0, trackW: 0, viewW: 0, left: 0, midY: 0,
    }));

    // ---------- measure (on resize only: the scroll handler never reads layout it can compute) ----------
    let heroTop = 0, heroRun = 1, vfBox = { left: 0, top: 0, width: 1, height: 1 }, lens = { x: 0, y: 0, reach: 0 }, view = { W: 1, H: 1 };
    const measure = () => {
      heroTop = hero.offsetTop;
      heroRun = Math.max(1, hero.offsetHeight - innerHeight);
      vfBox = vf.getBoundingClientRect(); // fixed: only moves on resize
      const sb = stage.getBoundingClientRect(), pb = pinEl.getBoundingClientRect();
      const flat = html.dataset.tier === "2d" && !html.classList.contains("boot");
      // in the hero's pin: the drawing's lens, or the 3D one, whose glass stands 2.3 units forward (3.05 as seen, being nearer; the stage is 8.8 tall)
      lens = { x: sb.left - pb.left + sb.width / 2, y: sb.top - pb.top + sb.height * (flat ? LENS.cy / 460 : 0.5), reach: flat ? 0 : (3.05 / 8.8) * sb.height };
      view = { W: iris?.clientWidth || innerWidth, H: iris?.clientHeight || innerHeight };
      for (const r of rolls) {
        r.viewW = r.strip.clientWidth;
        r.trackW = r.track.scrollWidth;
        r.centres = r.frames.map((f) => f.offsetLeft + f.offsetWidth / 2);
        if (pin) r.el.style.height = `${innerHeight + Math.max(0, r.trackW - r.viewW)}px`;
        r.open = r.el.closest<HTMLElement>(".chapter")!.offsetTop; // where its opener starts
        r.top = r.el.offsetTop;
        r.run = Math.max(1, r.el.offsetHeight - innerHeight);
        r.left = r.strip.getBoundingClientRect().left;
        r.midY = r.strip.offsetTop + r.strip.offsetHeight / 2; // in the roll's pin
      }
    };

    // ---------- readouts ----------
    let lastF = "", fTimer = 0, lastPos = "", announceTimer = 0;
    const setOpen = (t: number) => {
      const f = stopLabel(fAt(t));
      needle.style.rotate = `${needleDeg(t).toFixed(1)}deg`;
      if (f === lastF) return;
      if (lastF) play("detent");
      lastF = f;
      fEl.textContent = f;
      fBox.classList.add("is-moving");
      clearTimeout(fTimer);
      fTimer = window.setTimeout(() => fBox.classList.remove("is-moving"), 300);
    };
    const setPos = (lcd: string, text: string) => {
      if (lcd === lastPos) return;
      lastPos = lcd;
      posEl.textContent = lcd;
      clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => { announce.textContent = text; }, 500);
    };
    let lockAt = -1;
    /** The hero shows no lattice, so there the brackets sit exactly on the lens. */
    const lockFree = (cx: number, cy: number) => {
      const b = vfBox;
      lockAt = -1;
      lock.style.transform = `translate(${(((cx - b.left) / b.width) * 1500).toFixed(1)}px, ${(((cy - b.top) / b.height) * 1000).toFixed(1)}px)`;
    };
    const lockOn = (cx: number, cy: number) => {
      const b = vfBox;
      const i = nearest(AF, (cx - b.left) / b.width, (cy - b.top) / b.height);
      if (i === lockAt) return;
      lockAt = i;
      lock.style.transform = `translate(${AF[i]!.x * 1500}px, ${AF[i]!.y * 1000}px)`;
    };

    // ---------- the hero: pose, iris reveal, poster blades ----------
    let pose: HeroPose = heroPose(0), intro = reduce ? 1 : 0;
    const heroOpen = () => Math.max(pose.open, smoother(intro) * 0.55);
    const paintHero = () => {
      hero.style.setProperty("--yaw", pose.yaw.toFixed(2));
      hero.style.setProperty("--dolly", pose.dolly.toFixed(4));
      hero.style.setProperty("--reveal", pose.reveal.toFixed(4));
      copy.inert = pose.reveal > 0.6; // faded out: out of the tab order too
      const open = heroOpen();
      if (html.dataset.tier === "2d" || html.classList.contains("boot"))
        irisBlades(BLADES, 0.12 + 0.88 * open).forEach((b, i) => blades[i]?.setAttribute("d", pathOf(b, LENS.R, LENS.cx, LENS.cy)));
      if (!iris || reduce) return;
      // through the lens: the photo opens in full colour inside a 7-sided iris
      // centred on the lens, wide enough to clear the farthest corner (a heptagon's inner radius is 0.9 of its outer)
      const { W, H } = view, cx = lens.x, cy = lens.y;
      const R = pose.reveal * Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.15;
      const rr = Math.max(pose.reveal, 0.001);
      iris.style.scale = (1.14 - 0.14 * pose.reveal).toFixed(4); // the photo settles into place as it opens
      iris.style.clipPath = `polygon(${irisPolygon(BLADES, rr).map(([x, y]) => `${(cx + (x / rr) * R).toFixed(1)}px ${(cy + (y / rr) * R).toFixed(1)}px`).join(",")})`;
    };

    // ---------- the rolls: slide, curl, pick the active frame ----------
    let active: HTMLElement | null = null;
    const paintRoll = (r: Roll, x: number) => {
      if (pin) r.track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      if (reduce) return;
      r.track.style.setProperty("--po", `${(r.viewW / 2 - x).toFixed(0)}px`); // look from the view's centre, not the track's
      r.frames.forEach((f, i) => {
        const { z, ry } = frameDepth((r.centres[i]! + x - r.viewW / 2) / r.viewW);
        f.style.transform = `translateZ(${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      });
    };
    const rollX = (r: Roll) => (pin ? stripX((scrollY - r.top) / r.run, r.trackW, r.viewW) : -r.strip.scrollLeft);
    // where a sticky pin's top is on screen, without asking the layout
    const pinTop = (top: number, run: number) => top - scrollY + (pin || (top === heroTop && !reduce) ? Math.min(run, Math.max(0, scrollY - top)) : 0);

    let pointer: { x: number; y: number } | null = null, queued = false;
    const update = () => {
      queued = false;
      // read everything first (scroll offsets), then write: no layout forced inside the frame
      const mid = scrollY + innerHeight / 2;
      const seenRolls = rolls.filter((r) => scrollY + innerHeight > r.top && scrollY < r.top + r.run + innerHeight);
      const xs = new Map(seenRolls.map((r) => [r, rollX(r)]));
      if (!reduce) pose = heroPose((scrollY - heroTop) / heroRun);
      paintHero();
      const ri = rolls.findIndex((r) => mid >= r.top && mid < r.top + r.run + innerHeight);
      for (const r of seenRolls) paintRoll(r, xs.get(r)!);
      let next: HTMLElement | null = null, target = { x: lens.x + lens.reach * Math.sin((pose.yaw * Math.PI) / 180), y: pinTop(heroTop, heroRun) + lens.y + lens.reach * 0.08 * (1 - pose.dolly) };
      const inHero = !rolls.length || mid < rolls[0]!.open, opener = rolls.find((r) => mid >= r.open && mid < r.top);
      html.classList.toggle("framing", !inHero); // the viewfinder's grid comes on once there are photos to frame
      const last = rolls.at(-1);
      if (last) scale?.style.setProperty("left", `${(scaleAt(mid, rolls.map((r) => r.open), last.top + last.run + innerHeight) * 100).toFixed(2)}%`);
      if (opener) {
        setOpen(1); // one photo, wide open
        setPos(opener.title, opener.title);
        target = { x: innerWidth / 2, y: innerHeight / 2 };
      } else if (ri < 0) {
        const past = !inHero;
        setOpen(past ? 0 : heroOpen());
        if (past) setPos("End of film", "End of film");
        else setPos(heroTitle, heroTitle);
      } else {
        const r = rolls[ri]!, x = xs.get(r) ?? rollX(r), seen = r.centres.map((c) => c + x);
        const i = activeIndex(seen, r.viewW / 2);
        const gap = r.centres.length > 1 ? (r.centres.at(-1)! - r.centres[0]!) / (r.centres.length - 1) : r.viewW;
        setOpen(breathe(Math.abs(seen[i]! - r.viewW / 2) / gap));
        setPos(r.title, `${r.title}, frame ${i + 1} of ${r.frames.length}`);
        next = r.frames[i]!;
        target = { x: r.left + seen[i]!, y: pinTop(r.top, r.run) + r.midY };
      }
      if (next !== active) {
        if (active && next) play("ratchet"); // the film winds on a frame
        active?.removeAttribute("data-active"); next?.setAttribute("data-active", ""); active = next;
      }
      if (inHero) lockFree(pointer?.x ?? target.x, pointer?.y ?? target.y);
      else if (pointer) lockOn(pointer.x, pointer.y);
      else lockOn(target.x, target.y); // the active frame, or the lens in the hero
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    measure();
    update();
    addEventListener("scroll", queue, { passive: true });
    for (const r of rolls) r.strip.addEventListener("scroll", queue, { passive: true });
    new ResizeObserver(() => { measure(); queue(); }).observe(document.querySelector("main")!);
    if (pin) {
      addEventListener("pointermove", (e) => { pointer = { x: e.clientX, y: e.clientY }; queue(); }, { passive: true });
      addEventListener("wheel", () => { pointer = null; }, { passive: true }); // scrolling hands the lock back to the frame
      document.addEventListener("pointerleave", () => { pointer = null; queue(); });
    }

    // keyboard in a pinned roll: bring the focused frame to the middle by scrolling the page.
    // Only for keyboard focus: following a mousedown's focus would slide the frame out from under the click.
    const follow = (el: Element) => {
      const f = el.closest?.(".frame") as HTMLElement | null;
      const r = f && rolls.find((x) => x.frames.includes(f));
      if (!pin || !r || !f) return;
      r.strip.scrollLeft = 0;
      scrollTo({ top: r.top + progressForFrame(r.frames.indexOf(f), r.centres, r.trackW, r.viewW) * r.run, behavior: "instant" });
    };
    let keyboard = false;
    addEventListener("keydown", () => { keyboard = true; pointer = null; }, { capture: true }); // keys scroll too: the lock goes back to the frame
    addEventListener("pointerdown", () => { keyboard = false; }, { capture: true });
    document.addEventListener("focusin", (e) => { if (keyboard) follow(e.target as Element); });

    // ---------- photos, decoded ahead ----------
    // They're big progressive JPEGs (up to 100 ms each to decode): left until first paint, the scroll waits for them.
    // So each roll is fetched and decoded a screen before it arrives; only when pinned, where scrolling runs through every frame.
    // Only if it stays that near for a moment: a jump from the index passes whole rolls, hundreds of MB decoded.
    // Stays observed: scrolling back decodes again whatever the browser has dropped meanwhile.
    if (pin) {
      const waiting = new Map<Element, number>();
      const ahead = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          clearTimeout(waiting.get(target));
          if (isIntersecting) waiting.set(target, window.setTimeout(() => {
            for (const img of target.querySelectorAll("img")) {
              img.loading = "eager";
              img.decode().catch(() => {}); // a photo that fails to load shows its alt text, as before
            }
          }, 200));
        }
      }, { rootMargin: "100% 0px" });
      for (const c of document.querySelectorAll(".chapter")) ahead.observe(c);
    }

    // ---------- entry: the lens opens a little; any input skips to the end ----------
    let introStarted = false;
    const startIntro = () => {
      if (introStarted) return;
      introStarted = true;
      if (reduce || scrollY > 10) { intro = 1; return queue(); }
      const t0 = performance.now();
      const skip = () => { intro = 1; queue(); };
      for (const ev of ["wheel", "keydown", "pointerdown", "touchstart"]) addEventListener(ev, skip, { once: true, passive: true });
      const step = (now: number) => {
        if (intro >= 1) return;
        intro = clamp01((now - t0) / 1500);
        queue();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    // ---------- tiers: a still of the 3D camera until the live one is ready, else the SVG one ----------
    let scene: Scene | null = null, motion: Motion | null = null;
    const setTier = (t: Tier) => { html.dataset.tier = t; html.classList.remove("boot"); measure(); queue(); };
    // ---------- the flash: light mode and dark mode, with a pop ----------
    const flashBtn = $<HTMLButtonElement>("[data-flash]"), soundBtn = $<HTMLButtonElement>("[data-sound]");
    const showToggles = () => {
      const light = html.dataset.theme === "light";
      if (flashBtn) { flashBtn.setAttribute("aria-pressed", String(light)); flashBtn.querySelector(".bar__state")!.textContent = light ? "light" : "dark"; }
      if (soundBtn) { soundBtn.setAttribute("aria-pressed", String(soundOn)); soundBtn.querySelector(".bar__state")!.textContent = soundOn ? "on" : "off"; }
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
    flashBtn?.addEventListener("click", fire);
    stage.querySelector("[data-flash-hit]")?.addEventListener("click", fire);
    soundBtn?.addEventListener("click", () => { setSound(!soundOn); armSound(); showToggles(); play("click"); });
    showToggles();
    // sound needs a gesture first: any click or key arms it; buttons and links click
    addEventListener("pointerdown", (e) => { armSound(); if ((e.target as Element).closest?.("a, button")) play("click"); }, { capture: true, passive: true });
    // touch: pointerdown isn't a gesture for audio, the pointerup is; a swipe-scroll ends in touchend
    addEventListener("pointerup", armSound, { capture: true, passive: true });
    addEventListener("touchend", armSound, { capture: true, passive: true });
    addEventListener("keydown", armSound, { capture: true, passive: true });

    // ---------- quotes under the camera: a new one every 9 s, with a pause ----------
    const quotes = [...document.querySelectorAll<HTMLElement>(".quote__item")];
    const pauseBtn = $<HTMLButtonElement>("[data-quote-pause]");
    let q = 0, paused = reduce, hovering = false;
    const showQuote = (n: number) => { quotes[q]!.hidden = true; q = (n + quotes.length) % quotes.length; quotes[q]!.hidden = false; };
    const showPaused = () => { if (pauseBtn) { pauseBtn.setAttribute("aria-pressed", String(paused)); pauseBtn.textContent = paused ? "▶ Play" : "❚❚ Pause"; } };
    if (quotes.length > 1) {
      $("[data-quote-next]")?.addEventListener("click", () => showQuote(q + 1));
      pauseBtn?.addEventListener("click", () => { paused = !paused; showPaused(); });
      const box = $<HTMLElement>(".quote")!;
      box.addEventListener("pointerenter", () => { hovering = true; });
      box.addEventListener("pointerleave", () => { hovering = false; });
      showPaused();
      setInterval(() => { if (!paused && !hovering && !document.hidden && scrollY < heroTop + heroRun) showQuote(q + 1); }, 9000);
    }

    const toTwoD = () => { scene?.dispose(); scene = null; host.replaceChildren(); setTier("2d"); startIntro(); };
    const forced = new URLSearchParams(location.search).get("tier") as Tier | null;
    const tier = forced && ["full", "lite", "still", "2d"].includes(forced) ? forced : pickTier(readTierEnv(false));
    html.dataset.tier = "2d";
    if (tier === "2d") { setTier("2d"); startIntro(); }
    else {
      let lives = 2; // the GPU can drop a page's context (sleep, a driver reset): build the scene again rather than give up
      const go = (): Promise<void> => Promise.resolve(opened())
        .then(() => import("./scene/camera"))
        .then((m) => m.mountCamera(host, {
          tier, pinned: !!forced, pose: () => ({ ...pose, open: heroOpen() }), onReady: (t) => { setTier(t); startIntro(); }, onFlash: fire,
          onFail: (lost) => { scene = null; if (lost && --lives > 0) void go(); else toTwoD(); },
        }))
        .then((s) => { scene = s; }) // a scene that failed while mounting has already disposed itself
        .catch(toTwoD);
      void go();
    }

    // ---------- smooth wheel scrolling and the viewer, off the first paint's path ----------
    if (pin) import("./motion").then((m) => { motion = m.startMotion(); }).catch(() => {});
    if ($("dialog.viewer")) import("./viewer").then((m) => m.initViewer({ reduce, onOpen: () => motion?.stop(), onClose: (a) => { motion?.start(); if (pin) follow(a); else a.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }); } })).catch(() => {});
  }, []);
  return null;
};
