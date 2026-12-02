// The watchmaker's loupe, now for Selected work: a small ring that shows a 2× copy of the
// panel under the pointer. DOM only, so it works in every tier. It never takes a click
// (pointer-events: none) and the native pointer stays visible. Desktop with a mouse only.
const L = 84;

export function initLoupe() {
  const panel = document.querySelector<HTMLElement>("#projects .panel");
  const btn = document.querySelector<HTMLButtonElement>("[data-loupe]");
  const ring = document.querySelector<HTMLElement>(".loupe");
  if (!panel || !btn || !ring) return;
  if (!matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const html = document.documentElement;
  const view = document.createElement("div");
  view.className = "loupe__view";
  ring.prepend(view);
  btn.hidden = false;

  let on = false, at: { x: number; y: number } | null = null, queued = false;
  // The copy is inert, id-free and hidden from assistive tech: it is a picture of the panel.
  const clone = () => {
    const c = panel.cloneNode(true) as HTMLElement;
    // strip ids and every data-* hook, so no page selector (jewels, the toggle) can ever match the copy
    for (const n of [c, ...c.querySelectorAll("*")]) for (const a of [...n.attributes]) if (a.name === "id" || a.name.startsWith("data-")) n.removeAttribute(a.name);
    c.inert = true;
    c.style.cssText += `;position:absolute;left:0;top:0;width:${panel.offsetWidth}px;transform-origin:0 0;pointer-events:none`;
    view.replaceChildren(c);
  };
  const hide = () => { at = null; html.classList.remove("loupe-on"); };
  const draw = () => {
    queued = false;
    const c = view.firstElementChild as HTMLElement | null;
    if (!on || !at || !c) return hide();
    const r = panel.getBoundingClientRect();
    c.style.transform = `translate(${L / 2 - 2 * (at.x - r.left)}px, ${L / 2 - 2 * (at.y - r.top)}px) scale(2)`;
    ring.style.transform = `translate(${at.x - L / 2}px, ${at.y - L / 2}px)`;
    html.classList.add("loupe-on");
  };
  const move = (e: PointerEvent) => {
    if (!on || e.pointerType !== "mouse") return;
    at = { x: e.clientX, y: e.clientY };
    if (!queued) { queued = true; requestAnimationFrame(draw); }
  };
  const set = (v: boolean) => {
    on = v;
    btn.setAttribute("aria-pressed", String(v));
    if (v) clone(); else { hide(); view.replaceChildren(); }
  };

  btn.addEventListener("click", () => set(!on));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && on) set(false); });
  panel.addEventListener("pointermove", move, { passive: true });
  panel.addEventListener("pointerenter", () => { if (on) clone(); });
  panel.addEventListener("pointerleave", hide);
  panel.addEventListener("toggle", () => { if (on) clone(); }, true);
  addEventListener("scroll", hide, { passive: true }); // the panel moves under a still pointer
}
