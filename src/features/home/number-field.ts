// The field of digits behind the watch: a canvas that draws it, and the click
// that gathers six of them into the watch's readout. Layout is in numbers.ts.
import { digitGrid, nearestDigits, swell, wound, type Digit } from "./numbers";

type Opts = { canvas: HTMLCanvasElement; progress: () => number; calm: boolean; onWind: (k: number) => void };

const SIZE = 15, GROWN = 35, CELL = 40; // css px: a digit at rest and swollen, and its cell in the strip
const HALF = 22; // half a digit's room, top to bottom: inside this of an edge it isn't shown
const OWN_CLICK = "a, button, summary, input, select, textarea, [tabindex], .panel"; // .panel: it covers the digits

export function startNumbers({ canvas, progress, calm, onWind }: Opts) {
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;
  const strip = document.createElement("canvas"); // the ten digits, drawn once
  const wide = matchMedia("(min-width: 1024px)");
  const hero = document.querySelector(".sec--hero") as HTMLElement;
  const part = (sel: string) => hero.querySelector(sel) as HTMLElement;

  let ds: Digit[] = [], fade: number[] = [], grown = new Float32Array(0), born = new Float64Array(0), at = new Float32Array(0);
  let dpr = 1, x0 = 0, x1 = 0, y0 = 0, y1 = 0, bar = 0;
  let mx = -1e4, my = -1e4, sy = scrollY, raf = 0, steps = 0, ready = false;
  // below 1024px the words scroll up past the watch, so the digits go with them
  const shift = () => (wide.matches ? 0 : sy);

  const layout = () => {
    if (!ready) return;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    g.imageSmoothingQuality = "high";
    bar = (document.querySelector(".bar") as HTMLElement).offsetHeight;
    x1 = W - (innerWidth >= 768 ? 116 : 4); // short of the round nav
    let full = 0;
    if (wide.matches) {
      // right of the words: nothing by 41% of the width, everything from 58%
      const range = document.createRange();
      let right = 0;
      for (const el of hero.querySelectorAll(".hero__in, .hero__roles, .hero__intro, .hero__actions .btn")) {
        range.selectNodeContents(el);
        right = Math.max(right, el.matches("a") ? el.getBoundingClientRect().right : range.getBoundingClientRect().right);
      }
      x0 = Math.max(0.41 * W, right + 8); y0 = bar; y1 = H;
      full = Math.max(0.58 * W, x0 + 0.1 * W);
    } else {
      // only around the watch, between the name and the words under it; offsets ignore the parallax
      const name = part(".hero__name"), body = part(".hero__body");
      x0 = innerWidth >= 768 ? 32 : 0; y0 = name.offsetTop + name.offsetHeight; y1 = body.offsetTop;
    }
    ds = digitGrid(W, H).filter((d) => d.x - 20 >= x0 && d.x + 20 <= x1 && d.y - HALF >= y0 && d.y + HALF <= y1);
    fade = ds.map((d) => (wide.matches ? Math.min(1, (d.x - x0) / (full - x0)) : 1));
    grown = new Float32Array(ds.length); born = new Float64Array(ds.length); at = new Float32Array(ds.length * 2);
    wake();
  };

  const paint = (now: number) => {
    const t = calm ? 0 : now / 1000, up = shift();
    const cell = strip.height; // as drawn: the pixel ratio moves with browser zoom
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < ds.length; i++) {
      const d = ds[i]!, y = d.y - up;
      if (!calm) grown[i] = grown[i]! + (swell(d.x - mx, d.y - my) - grown[i]!) * 0.14;
      const s = grown[i]!, j = s * 3;
      const px = (at[2 * i] = calm ? d.x : d.x + Math.sin(t * 0.6 + d.phase) * 2.5 + Math.sin(t * 19 + d.phase * 9) * j);
      const py = (at[2 * i + 1] = calm ? y : y + Math.cos(t * 0.5 + d.phase * 2) * 2.5 + Math.cos(t * 23 + d.phase * 5) * j);
      if (y - HALF < bar) continue; // scrolled up to the header
      const fresh = born[i] ? Math.min(1, Math.max(0, (now - born[i]!) / 500)) : 1; // a taken place fills again
      g.globalAlpha = (0.22 + s * 0.78) * fade[i]! * fresh;
      const k = (CELL * (SIZE + s * (GROWN - SIZE))) / GROWN;
      g.drawImage(strip, d.n * cell, 0, cell, cell, (px - k / 2) * dpr, (py - k / 2) * dpr, k * dpr, k * dpr);
    }
  };

  const stop = () => { cancelAnimationFrame(raf); raf = 0; delete canvas.dataset.drawing; };
  const loop = (now: number) => {
    if (progress() >= 0.1 || document.hidden) return stop();
    paint(now);
    raf = requestAnimationFrame(loop);
  };
  function wake() {
    canvas.style.opacity = String(Math.max(0, 1 - progress() / 0.1));
    if (!ready || raf || document.hidden || progress() >= 0.1) return;
    if (calm) return paint(performance.now());
    canvas.dataset.drawing = "";
    raf = requestAnimationFrame(loop);
  }

  // a frame later, after the page has turned this scroll into progress
  const onScroll = () => requestAnimationFrame(() => { sy = scrollY; wake(); });
  const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX; my = e.clientY + shift(); } };

  const collect = (e: MouseEvent) => {
    const x = e.clientX, y = e.clientY + shift();
    if (calm || e.button !== 0 || progress() >= 0.1 || x < x0 || x > x1 || y < y0 || y > y1 || e.clientY < bar) return;
    if ((e.target as Element).closest(OWN_CLICK) || getSelection()?.toString()) return;
    const band = document.querySelector(".ticker")!.getBoundingClientRect(); // covers them too, but lets the pointer through
    if (e.clientY >= band.top && e.clientY <= band.bottom) return;
    const to = document.querySelector(".clock__readout")!.getBoundingClientRect();
    const now = performance.now();
    // not the places just emptied, whose new digits haven't appeared yet, nor those scrolled up to the header, unseen
    const here = ds.flatMap((d, i) => (born[i]! > now || d.y - shift() - HALF < bar ? [] : [i]));
    const flights = nearestDigits(here.map((i) => ds[i]!), x, y).map((j) => {
      const i = here[j]!;
      const size = SIZE + grown[i]! * (GROWN - SIZE);
      const el = document.createElement("span");
      el.className = "digit-fly";
      el.setAttribute("aria-hidden", "true");
      el.textContent = String(ds[i]!.n);
      el.style.fontSize = `${size}px`;
      document.body.appendChild(el);
      const place = (px: number, py: number, k: number) => `translate(${px}px, ${py}px) translate(-50%, -50%) scale(${k})`;
      const flight = el.animate(
        [{ transform: place(at[2 * i]!, at[2 * i + 1]!, 1), opacity: 1 }, { opacity: 1, offset: 0.7 }, { transform: place(to.left + to.width / 2, to.top + to.height / 2, SIZE / size), opacity: 0 }],
        { duration: 520, easing: "cubic-bezier(.55, 0, .2, 1)", fill: "forwards" },
      );
      ds[i]!.n = Math.floor(Math.random() * 10);
      born[i] = now + 200;
      return flight.finished.then(() => el.remove());
    });
    if (flights.length) Promise.all(flights).then(() => onWind(wound(++steps))).catch(() => {}); // cancelled: nothing to wind
  };

  // test hook: each visible digit's [left, top, right, bottom] on screen
  Object.assign(canvas, {
    digitBoxes: () => (canvas.style.opacity === "0" ? [] : ds.flatMap((_, i) => {
      const size = SIZE + grown[i]! * (GROWN - SIZE), x = at[2 * i]!, y = at[2 * i + 1]!;
      return fade[i]! > 0 && y - HALF >= bar ? [[x - size * 0.36, y - size * 0.42, x + size * 0.36, y + size * 0.42]] : [];
    })),
  });

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("pointermove", onMove, { passive: true });
  addEventListener("click", collect);
  document.documentElement.addEventListener("pointerleave", () => { mx = my = -1e4; });
  document.addEventListener("visibilitychange", wake);
  const ro = new ResizeObserver(layout);

  const font = `500 ${GROWN}px ${getComputedStyle(canvas).fontFamily}`;
  document.fonts.load(font).catch(() => {}).then(() => {
    const r = Math.min(2, devicePixelRatio || 1);
    strip.width = 10 * CELL * r; strip.height = CELL * r;
    const s = strip.getContext("2d") as CanvasRenderingContext2D;
    s.scale(r, r);
    s.font = font; s.textAlign = "center"; s.textBaseline = "middle"; s.fillStyle = "#E9E8E1";
    for (let n = 0; n < 10; n++) s.fillText(String(n), (n + 0.5) * CELL, CELL / 2);
    ready = true;
    ro.observe(canvas);
    ro.observe(hero); // its words settle with the fonts
  });
}
