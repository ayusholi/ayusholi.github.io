// Renders the X-E3 (xe3.ts) under one even light and moves it: the scroll's pose, a lean toward
// the pointer, dials and a flash head that move like servos, the switch's dolly zoom, and the iris
// closing on one photo and opening on the next. The rest eases
// toward its target, and nothing is drawn once it has settled or while the camera is off screen.
import { DirectionalLight, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Raycaster, Scene, SRGBColorSpace, TextureLoader, Vector2, WebGLRenderer, type Object3D, type Texture } from "three";
import { QualityMonitor, type Tier } from "@/features/home/tier";
import { discScale, holdSize, lensFov, REST_FOV, type CameraPose } from "../stage";
import { studio } from "@/features/home/scene/studio";
import { EVS, SPEEDS, buildCamera } from "./xe3";

/** A photo for the lens, and the point of it to centre ("x% y%"). */
export type Film = { src: string; focus?: string };
type Opts = { tier: Tier; pinned: boolean; film: Film; pose: () => CameraPose; onReady: (t: Tier) => void; onFail: (lost?: boolean) => void; onFlash: () => void };

const deg = (d: number) => (d * Math.PI) / 180;
const MARKER = "photo-camera"; // e2e: proves this chunk never reaches other sections

/** Free a scene's geometry, materials and textures. */
const release = (scene: Scene) => scene.traverse((ob: Object3D) => {
  const mesh = ob as Mesh;
  mesh.geometry?.dispose();
  for (const mat of [mesh.material ?? []].flat() as MeshStandardMaterial[]) { mat.map?.dispose(); mat.dispose(); }
});

const HERTZ = { turn: 5, scroll: 14 }; // how briskly each kind of part follows (1/s)
const SPEED = { dial: 1000 / 60, hinge: 1000 / 140 }; // servos: a dial step in 60 ms, the flash head up in 140

export async function mountCamera(host: HTMLElement, o: Opts) {
  const tier = o.tier;
  const section = host.closest(".camera") as HTMLElement;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  // the error check waits for each shader in turn (2 s of blocked page); without it they build side by side
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.scene = MARKER;
  canvas.tabIndex = -1;
  let failed = false, disposed = false;
  // a failure cleans up after itself: the caller may never get the handle to dispose it
  const fail = (lost = false) => { if (failed) return; failed = true; dispose(); o.onFail(lost); };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail(true); });

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = studio(), env = pmrem.fromScene(room, 0.02);
  scene.environment = env.texture;
  release(room);
  const sun = new DirectionalLight("#f6f8f3", 1.7); sun.position.set(-5, 9, 8);
  if (tier === "full") {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 5; sun.shadow.normalBias = 0.02;
    Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 4, far: 22 });
  }
  const kick = new DirectionalLight("#d5dde4", 1.4); kick.position.set(8, 1, -6);
  scene.add(sun, kick);
  const w = buildCamera(tier === "lite");
  scene.add(w.root);

  const camera = new PerspectiveCamera(REST_FOV, 1, 0.1, 100);
  let dist = 20, sharp = tier === "lite" ? 1.5 : 2; // the most pixels per CSS pixel
  const resize = () => {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, sharp, Math.sqrt(4e6 / (W * H))));
    renderer.setSize(W, H, false);
    // the canvas is larger than the stage so the camera isn't cropped as it turns; the stage still sets the framing
    const { clientWidth: SW, clientHeight: SH } = host.parentElement!;
    camera.aspect = SW / SH;
    camera.setViewOffset(SW, SH, (SW - W) / 2, (SH - H) / 2, W, H);
    camera.updateProjectionMatrix();
    // the body, seen from the front, nearly fills the stage at the resting angle, whatever the lens is doing
    camera.zoom = 1.42;
    camera.updateProjectionMatrix();
    const vTan = Math.tan(deg(REST_FOV / 2));
    dist = Math.max(4.6 / (vTan * camera.aspect), 4.4 / vTan);
    key = "";
  };
  let key = "";
  const qm = new QualityMonitor(tier, performance.now());
  resize();
  host.appendChild(canvas);
  const ro = new ResizeObserver(() => { resize(); qm.rest(performance.now()); });
  ro.observe(host);

  // the flash: clickable on the canvas (the page's Flash button is the keyboard way to it)
  let flashAt = -1e9, flashFov = REST_FOV;
  const ray = new Raycaster(), ndc = new Vector2();
  const overFlash = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(w.flash, true).length > 0;
  };
  canvas.addEventListener("pointermove", (e) => { canvas.style.cursor = overFlash(e) ? "pointer" : ""; });
  canvas.addEventListener("click", (e) => { if (overFlash(e)) o.onFlash(); });

  // the camera leans a little toward the pointer, as if you'd shifted to look round it
  const lean = { x: 0, y: 0 }, still = tier === "still";
  const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { lean.x = (e.clientX / innerWidth) * 2 - 1; lean.y = (e.clientY / innerHeight) * 2 - 1; } };
  if (!still) addEventListener("pointermove", onMove, { passive: true });

  // the film: the iris shuts, the photo changes behind it, and it opens again
  const loader = new TextureLoader(), SHUT = 240;
  let shutAt = -1e9, wanted = "", waiting = false;
  const load = ({ src, focus = "50% 50%" }: Film, now = performance.now()) => {
    if (src === wanted) return;
    wanted = src; waiting = true; shutAt = now; key = "";
    const show = (t: Texture<HTMLImageElement>) => {
      if (disposed || src !== wanted) return t.dispose(); // another film was picked meanwhile
      const ar = t.image.width / t.image.height, [fx, fy] = focus.split(" ").map((v) => parseFloat(v) / 100) as [number, number];
      t.colorSpace = SRGBColorSpace;
      t.repeat.set(Math.min(1, 1 / ar), Math.min(1, ar)); // cover the circle, never stretch
      t.offset.set((1 - t.repeat.x) * fx, (1 - t.repeat.y) * (1 - fy));
      const m = w.photo.material;
      m.map?.dispose(); m.needsUpdate = !m.map; m.map = t; m.color.set("#fff");
      waiting = false; key = "";
    };
    loader.load(src, (t) => { setTimeout(show, still ? 0 : Math.max(0, SHUT - (performance.now() - shutAt)), t); }, undefined, () => { if (src === wanted) { waiting = false; key = ""; } });
  };

  /** Values on their way to their targets (eased here, or driven at one speed below), whatever the frame rate; the first call (and the still tier) lands at once. */
  const eased: Record<string, number> = still ? {} : { head: 0 }; // the flash starts folded, as in the still picture
  let dt = 0, gap = 0; // seconds since the last frame; gap is uncapped, so a servo keeps its speed on a slow GPU
  const ease = (k: string, to: number, rate: number) => {
    const from = still ? to : eased[k] ?? to, v = from + (to - from) * (1 - Math.exp(-rate * dt));
    return (eased[k] = Math.abs(to - v) < 1e-4 ? to : v);
  };
  /** As `ease`, but at one steady speed (units/s), stopping dead on the target. */
  const drive = (k: string, to: number, speed: number) => {
    const from = still ? to : eased[k] ?? to, step = speed * gap;
    return (eased[k] = Math.abs(to - from) <= step ? to : from + Math.sign(to - from) * step);
  };
  const FIRE = 330; // ms from the press to the pop: the head flips up while the capacitor whines

  const pose = () => {
    const p = o.pose(), t = performance.now() - flashAt;
    const focus = ease("focus", p.focus, HERTZ.scroll), open = ease("open", waiting && !still ? 0 : p.open, HERTZ.scroll);
    w.root.rotation.y = deg(ease("yaw", p.yaw + lean.x * 6, HERTZ.turn));
    w.root.rotation.x = deg(ease("tilt", 7 + lean.y * 4, HERTZ.turn)); // from a little above, so the dials show
    w.focusRing.rotation.y = focus * Math.PI * 0.9;
    w.apRing.rotation.y = w.apGrip.rotation.y = -open * Math.PI * 0.35;
    w.setIris(open);
    // the dials click round in whole steps: a stop wider, a stop faster (same exposure), a third of EV per step of focus
    w.shutter.rotation.y = drive("shutter", -Math.round(p.open * 7), SPEED.dial) * ((2 * Math.PI) / SPEEDS.length);
    w.ev.rotation.y = drive("ev", Math.round(p.focus * 6), SPEED.dial) * ((2 * Math.PI) / EVS.length);
    w.cmd.rotation.y = focus * Math.PI;
    // the release goes down and comes back as the flash fires; the head stays up in light mode
    w.release.position.y = releaseY - (t < 140 ? 0.07 : 0) * (still ? 0 : 1);
    const up = t < 900 || document.documentElement.dataset.theme === "light";
    w.head.rotation.x = -drive("head", up ? 1 : 0, SPEED.hinge) * (Math.PI / 2);
    const glow = still || t < FIRE ? 0 : Math.max(0, 1 - (t - FIRE) / 380);
    w.diffuser.emissiveIntensity = glow * 5;
    w.flashLight.intensity = glow * 60;
    // the switch is a dolly zoom: the lens widens as the camera comes in, so the body keeps its size
    const fov = still ? REST_FOV : lensFov(t, flashFov);
    if (fov !== camera.fov) {
      camera.fov = fov; camera.updateProjectionMatrix();
      section.style.setProperty("--k", discScale(fov).toFixed(4)); // the disc warps with the lens
    }
    camera.position.set(0, 0.4, holdSize(dist, 1, fov));
    camera.lookAt(0, 0.2, 0);
    return `${fov.toFixed(3)}:${Object.values(eased).map((v) => v.toFixed(4)).join()}:${glow.toFixed(2)}:${w.release.position.y}:${w.photo.material.map?.id}`;
  };
  const releaseY = w.release.position.y;

  let raf = 0, ready = false, running = false, visible = true, last = 0, prev = 0;
  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    gap = Math.max(0, (now - prev) / 1000); dt = Math.min(0.05, gap); prev = now;
    const k = pose();
    if (k === key) { last = 0; return; } // nothing moved: no frame, no GPU
    key = k;
    renderer.render(scene, camera);
    const next = last && !o.pinned ? qm.sample(now, now - last) : null;
    last = now;
    // too slow: draw fewer pixels. Never swap to the drawing for it: this only renders while something moves
    if (next) { sharp = next === "lite" ? 1.5 : 1; resize(); }
  };
  // not before the shaders are built: drawing sooner would freeze the page until they were
  const start = () => { if (!ready || running || failed || !visible || document.hidden) return; running = true; key = ""; prev = performance.now(); raf = requestAnimationFrame(draw); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  const io = new IntersectionObserver(([en]) => { visible = !!en?.isIntersecting; if (visible) start(); else stop(); });
  io.observe(section);

  load(o.film);
  try {
    pose();
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
  } catch { fail(); }
  if (!failed) { ready = true; o.onReady(tier); start(); }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    document.removeEventListener("visibilitychange", onVis);
    io.disconnect(); ro.disconnect();
    removeEventListener("pointermove", onMove);
    release(scene);
    section.style.removeProperty("--k");
    w.waves.dispose(); w.disposeIris(); env.dispose(); pmrem.dispose(); renderer.dispose(); canvas.remove();
  }
  return {
    dispose,
    /** Put another photo in the lens. */
    load,
    /** Fire the flash: the head flips up, then the diffuser and a burst of light, fading over a third of a second. */
    flash() {
      const now = performance.now();
      flashFov = lensFov(now - flashAt, flashFov); // not camera.fov: stale if the loop stopped mid-switch
      flashAt = now; key = "";
    },
  };
}
