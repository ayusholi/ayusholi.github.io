"use client";

import { useEffect, useRef } from "react";
import { handAngles, londonTime, msToNext, nearest, pad2, secondsSinceMidnight } from "./london-time";

// The only live part of the clock. It writes transforms straight onto the
// hands once a second (once a minute with reduced motion), so React never
// re-renders. Each tick reschedules itself to the next real second: no drift.
export const ClockHands = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current as HTMLDivElement;
    const root = box.closest(".clock") as HTMLElement;
    const hand = (n: string) => box.querySelector(`[data-hand="${n}"]`) as HTMLElement;
    const hour = hand("hour"), minute = hand("minute"), second = hand("second");
    const readout = box.querySelector("[data-readout]") as HTMLElement;
    const zone = box.querySelector("[data-zone]") as HTMLElement;
    const spoken = box.querySelector("[data-spoken]") as HTMLElement;
    // shortcut: read once, a change mid-visit applies on reload; upgrade to a listener if asked
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let prev: ReturnType<typeof handAngles> | null = null;
    let timer = 0, lastMinute = -1;

    const tick = () => {
      const now = new Date();
      const t = londonTime(now);
      const a = handAngles(reduce ? { ...t, s: 0 } : t);
      prev = prev
        ? { hour: nearest(prev.hour, a.hour), minute: nearest(prev.minute, a.minute), second: nearest(prev.second, a.second) }
        : a;
      hour.style.transform = `rotate(${prev.hour}deg)`;
      minute.style.transform = `rotate(${prev.minute}deg)`;
      second.style.transform = `rotate(${prev.second}deg)`;

      const hm = `${pad2(t.h)}:${pad2(t.m)}`;
      readout.textContent = reduce ? hm : `${hm}:${pad2(t.s)}`;
      zone.textContent = t.zone;
      root.dataset.zone = t.zone;
      if (t.m !== lastMinute) {
        lastMinute = t.m;
        spoken.textContent = `Time in London: ${hm} ${t.zone}`;
        for (const el of document.querySelectorAll("[data-london-hm]")) el.textContent = hm; // the page's outlined time
      }
      if (!("live" in root.dataset)) {
        // gears start at the phase they'd have if they'd turned since London midnight
        root.style.setProperty("--e", secondsSinceMidnight(t, now.getMilliseconds()).toFixed(3));
        root.dataset.live = "";
      }
      timer = window.setTimeout(tick, msToNext(now.getTime(), reduce ? 60_000 : 1000));
    };

    // After the tab was hidden or restored from cache, jump straight to the right time.
    const resync = () => {
      if (document.hidden) return;
      clearTimeout(timer);
      root.dataset.snap = "";
      tick();
      requestAnimationFrame(() => requestAnimationFrame(() => { delete root.dataset.snap; }));
    };

    tick();
    document.addEventListener("visibilitychange", resync);
    window.addEventListener("pageshow", resync);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", resync);
      window.removeEventListener("pageshow", resync);
    };
  }, []);

  return (
    <div className="clock__hands" ref={ref}>
      <svg className="clock__hand clock__hand--hour" data-hand="hour" viewBox="0 0 1000 1000" aria-hidden="true">
        <path d="M486 560L490 300L500 272L510 300L514 560Z" className="hand__body" />
        <path d="M500 312V520" className="hand__inlay" />
      </svg>
      <svg className="clock__hand clock__hand--minute" data-hand="minute" viewBox="0 0 1000 1000" aria-hidden="true">
        <path d="M491 572L494 150L500 128L506 150L509 572Z" className="hand__body" />
        <path d="M500 170V520" className="hand__inlay" />
      </svg>
      <svg className="clock__hand clock__hand--second" data-hand="second" viewBox="0 0 1000 1000" aria-hidden="true">
        <path d="M500 600V112" className="hand__second" />
        <circle cx="500" cy="572" r="15" className="hand__weight" />
      </svg>
      <svg className="clock__cap" viewBox="0 0 1000 1000" aria-hidden="true">
        <circle cx="500" cy="500" r="20" className="cap__outer" />
        <circle cx="500" cy="500" r="7" className="cap__inner" />
      </svg>

      <p className="clock__readout" aria-hidden="true">
        <span data-readout="">--:--:--</span>
        <span className="clock__zone"><i className="clock__lamp" />{" "}<span data-zone="">LDN</span></span>
      </p>
      <p className="sr-only" data-spoken="">Clock showing the time in London</p>
    </div>
  );
};
