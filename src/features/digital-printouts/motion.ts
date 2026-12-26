// Smooth wheel scrolling (fine pointers only, never under reduced motion). Lenis drives the
// window's own scroll, so the scrollbar, keys, find-in-page and back/forward keep working.
import Lenis from "lenis";

export function startMotion() {
  const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1, allowNestedScroll: true });
  // Lenis doesn't know a link inside an SVG (the scroll's drawings): end its glide, or it pulls the page back from the jump
  addEventListener("click", (e) => { if ((e.target as Element).closest?.("a") instanceof SVGAElement) { lenis.stop(); lenis.start(); } });
  return { stop: () => lenis.stop(), start: () => lenis.start(), destroy: () => lenis.destroy() };
}
