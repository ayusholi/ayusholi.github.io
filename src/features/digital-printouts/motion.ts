// Smooth wheel scrolling (fine pointers only, never under reduced motion). Lenis drives the
// window's own scroll, so the scrollbar, keys, find-in-page and back/forward keep working.
import Lenis from "lenis";

export function startMotion() {
  const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1, allowNestedScroll: true });
  return { stop: () => lenis.stop(), start: () => lenis.start(), destroy: () => lenis.destroy() };
}
