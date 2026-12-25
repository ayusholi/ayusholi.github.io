// The DOM motion layer: Lenis smooth scrolling (fine pointers only) and the
// GSAP scroll choreography. Loaded lazily, never under reduced motion or Lite.
// Scroll position stays native: Lenis drives window scroll, so the scrollbar,
// keyboard, find-in-page and back/forward all keep working.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export function startMotion() {
  gsap.registerPlugin(ScrollTrigger);

  let lenis: Lenis | null = null;
  const raf = (t: number) => lenis?.raf(t * 1000);
  if (matchMedia("(pointer: fine)").matches) {
    lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.1, allowNestedScroll: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
  }
  // A scroll key during a smooth anchor jump must win: stop the animation where it is,
  // then the browser's own key scroll runs.
  const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);
  const onKey = (e: KeyboardEvent) => { if (lenis?.isScrolling && SCROLL_KEYS.has(e.key)) lenis.scrollTo(scrollY, { immediate: true, force: true }); };
  addEventListener("keydown", onKey, { capture: true });

  const ctx = gsap.context(() => {
    const scrub = (trigger: Element | string, start = "top bottom", end = "bottom top") => ({ trigger, start, end, scrub: 0.6 });

    // Section titles rise out of their mask; their rules draw like a scale being ruled.
    gsap.utils.toArray<HTMLElement>(".sec__title-in").forEach((el) => {
      // the parent is the trigger: the title starts shifted 105% down and would measure that much too low
      gsap.from(el, { yPercent: 105, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: el.parentElement, start: "top 88%", toggleActions: "play none none reverse" } });
    });
    gsap.utils.toArray<HTMLElement>(".sec__rule").forEach((el) => {
      gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: scrub(el, "top 90%", "top 50%") });
    });

    // The hero type lifts away as the dial does: a slower layer than the page.
    gsap.to(".sec--hero .hero__name", { yPercent: -28, ease: "none", scrollTrigger: scrub(".sec--hero", "top top", "bottom top") });
    gsap.to(".sec--hero .hero__body", { yPercent: -12, opacity: 0.35, ease: "none", scrollTrigger: scrub(".sec--hero", "top top", "bottom top") });

    // The ticker runs only while you scroll past it, and only as far as you scroll.
    gsap.fromTo(".ticker__track", { xPercent: 0 }, { xPercent: -50, ease: "none", scrollTrigger: scrub(".ticker") });

    // The outlined London time drifts sideways across the whole page.
    gsap.fromTo(".chrome__time", { xPercent: 4 }, { xPercent: -18, ease: "none", scrollTrigger: { trigger: "main", start: "top top", end: "bottom bottom", scrub: 1 } });

    // Engineer: count the years in, draw the career axis, step the phases in.
    gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
      const to = Number(el.dataset.count), o = { v: 0 };
      gsap.to(o, { v: to, duration: 0.9, ease: "power2.out", onUpdate: () => { el.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none none" } });
    });
    gsap.fromTo(".eng__axis", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: scrub(".eng__timeline", "top 80%", "bottom 60%") });
    gsap.utils.toArray<HTMLElement>(".phase").forEach((el) => {
      gsap.from(el, { x: -24, opacity: 0, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" } });
    });
    gsap.utils.toArray<HTMLElement>(".eng__spans li").forEach((el, i) => {
      gsap.from(el, { yPercent: 60, opacity: 0, duration: 0.45, delay: i * 0.05, ease: "power2.out", scrollTrigger: { trigger: ".eng__spans", start: "top 85%", toggleActions: "play none none reverse" } });
    });
  });

  // The page changes height after this runs (fonts, the playground, opened project details),
  // so re-measure every trigger: a stale trigger would leave a section title hidden.
  let refreshTimer = 0;
  const ro = new ResizeObserver(() => { clearTimeout(refreshTimer); refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150); });
  ro.observe(document.querySelector("main") as HTMLElement);

  return {
    destroy() {
      ro.disconnect();
      clearTimeout(refreshTimer);
      ctx.revert();
      removeEventListener("keydown", onKey, { capture: true });
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenis = null;
    },
  };
}
