// The full-screen viewer: one native <dialog>, opened modal, so the page behind is inert,
// focus stays inside and Esc closes it. It opens out of the frame you chose through an
// iris, steps across rolls, and on close hands focus to the frame it last showed.
import { irisPolygon } from "./optics";
import { play } from "./sound";

type Opts = { reduce: boolean; onOpen(): void; onClose(frame: HTMLAnchorElement): void };

const iris = (r: number, cx: number, cy: number, R: number) =>
  `polygon(${irisPolygon(7, r).map(([x, y]) => `${(cx + x * R).toFixed(1)}px ${(cy + y * R).toFixed(1)}px`).join(",")})`;

export function initViewer(o: Opts) {
  const dialog = document.querySelector<HTMLDialogElement>("dialog.viewer")!;
  const img = dialog.querySelector<HTMLImageElement>(".viewer__img")!;
  const title = dialog.querySelector<HTMLElement>(".viewer__title")!;
  const note = dialog.querySelector<HTMLElement>(".viewer__note")!, pos = dialog.querySelector<HTMLElement>("[data-viewer-pos]")!;
  const prev = dialog.querySelector<HTMLButtonElement>("[data-prev]")!, next = dialog.querySelector<HTMLButtonElement>("[data-next]")!;
  const links = [...document.querySelectorAll<HTMLAnchorElement>(".frame__link")];
  let at = 0;

  const show = (i: number) => {
    at = Math.max(0, Math.min(links.length - 1, i));
    const a = links[at]!, pic = a.querySelector("img")!, d = a.dataset;
    img.src = a.getAttribute("href")!;
    img.alt = pic.alt;
    img.width = Number(pic.getAttribute("width"));
    img.height = Number(pic.getAttribute("height"));
    title.textContent = d.roll ?? "";
    pos.textContent = d.where ?? "";
    note.textContent = d.caption ?? "";
    // don't disable the button under focus: focus would fall to <body> and the arrow keys with it
    const first = at === 0, last = at === links.length - 1;
    if (first && document.activeElement === prev) { next.disabled = last; next.focus(); }
    if (last && document.activeElement === next) { prev.disabled = first; prev.focus(); }
    prev.disabled = first;
    next.disabled = last;
    for (const k of [at - 1, at + 1]) if (links[k]) new Image().src = links[k].href; // neighbours, ready before you step
  };

  const open = (i: number) => {
    play("shutter");
    show(i);
    dialog.showModal();
    o.onOpen();
    if (o.reduce) return;
    // through the lens: the dialog opens as an iris centred on the frame you chose
    const b = links[i]!.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) * 1.25;
    dialog.animate([{ clipPath: iris(0.02, cx, cy, R) }, { clipPath: iris(1, cx, cy, R) }], { duration: 620, easing: "cubic-bezier(.2,.8,.3,1)" });
    img.animate([{ transform: "perspective(1400px) translateZ(-260px) rotateX(8deg)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 620, easing: "cubic-bezier(.2,.8,.3,1)" });
  };

  for (const [i, a] of links.entries()) a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new-tab clicks keep the plain link
    e.preventDefault();
    open(i);
  });
  const step = (d: number) => {
    if (!links[at + d]) return;
    play("ratchet");
    show(at + d);
    // the next frame winds in from the side it came from
    if (!o.reduce) img.animate([{ transform: `translateX(${d * 48}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 360, easing: "cubic-bezier(.2,.8,.3,1)" });
  };
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  });
  let down: { x: number; y: number } | null = null;
  dialog.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
  dialog.addEventListener("pointerup", (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  dialog.addEventListener("close", () => {
    // the frame last shown, so the page is where your eye is (after the browser's own focus restore)
    requestAnimationFrame(() => { o.onClose(links[at]!); links[at]!.focus({ preventScroll: true }); });
  });
}
