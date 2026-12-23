// The 3D watch movement: renderer, timing and the exploded-view choreography.
// Parts are built in parts.ts from the same maths as the SVG clock and tests.
import {
  AmbientLight, Color, DirectionalLight, Matrix4, Raycaster, Vector2, MeshPhysicalMaterial, Mesh, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera,
  CustomBlending, PlaneGeometry, ShaderMaterial, SrcAlphaFactor, ZeroFactor,
  PMREMGenerator, Scene, Vector3, WebGLRenderer, type Object3D,
} from "three";
import { BALANCE } from "../gears";
import { londonTime, secondsSinceMidnight } from "../london-time";
import { SLAB_Z, STAGES, clamp01, explode, fanOf, lean, slabZ, smoother, stageOf, type Slab } from "../stage";
import { QualityMonitor, type Tier } from "../tier";
import type { Quote } from "../quotes";
import { materials } from "./materials";
import { build } from "./parts";
import { studio } from "./studio";

type Opts = {
  tier: Tier; progress: () => number; onReady: (t: Tier) => void; onFail: () => void; pinned?: boolean;
  /** A jewel (featured project) was hovered (click false) or clicked; null when the pointer leaves them. */
  onJewel?: (i: number | null, click: boolean) => void;
  /** The day's film quote, engraved on the caseback. */
  quote: Quote;
};

const N = STAGES.length - 1;
const deg = (d: number) => (d * Math.PI) / 180;

export async function mountMovement(host: HTMLElement, o: Opts) {
  let tier = o.tier;
  const stageEl = host.closest(".stage") as HTMLElement | null;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  // the error check waits for each shader in turn; without it they build side by side
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = tier !== "lite";
  renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.tabIndex = -1;
  let failed = false;
  const fail = () => { if (failed) return; failed = true; stop(); o.onFail(); };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail(); });

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = studio(), env = pmrem.fromScene(room, 0.02);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.8;
  room.traverse((ob: Object3D) => { const mesh = ob as Mesh; mesh.geometry?.dispose(); (mesh.material as MeshStandardMaterial | undefined)?.dispose(); });
  const key = new DirectionalLight("#fff4e6", 1.9);
  key.position.set(-6, 8, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 30 });
  key.shadow.normalBias = 0.02;
  const rim = new DirectionalLight("#b8c4cc", 0.7); rim.position.set(8, -4, -6);
  // behind the watch until it turns over, then brought round near the caseback's mirror angle (from the
  // camera's side, a little up and left): the only place rough metal shows a highlight that can be seen
  const back = new DirectionalLight("#fff4e6", 1.1);
  const BACK_REST = new Vector3(4, 6, -10), BACK_SETTLED = new Vector3(-1.7, 2, 9.8);
  scene.add(key, rim, back, new AmbientLight("#ffffff", 0.08));

  await document.fonts.ready; // canvas art is drawn with the page's fonts
  const m = materials(tier);
  const w = build(renderer, m, tier);
  // a material's own envMapIntensity only counts with its own envMap: the dial stays deep, the crystal faint,
  // the caseback bright enough to read.
  // Such a material ignores scene.environmentRotation, so it shares that Euler to turn with the rest.
  for (const mat of [m.crystal, m.back, w.dial.material]) { mat.envMap = env.texture; mat.envMapRotation = scene.environmentRotation; }
  scene.add(w.root);

  // the watch fades out before the side nav: a last pass that scales what's drawn (it scrolls with the pose,
  // where a CSS mask couldn't widen without repainting). `fade` is in CSS px in from the right edge.
  const FADE_END = 116; // the round nav starts about 112 px in, at every width that has it
  const fade = { rest: 150, soft: 150 };
  const veil = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: { from: { value: 0 }, to: { value: 0 } }, // set by pose()
    vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: "uniform float from; uniform float to; void main() { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(from, to, gl_FragCoord.x)); }",
    transparent: true, depthTest: false, depthWrite: false,
    blending: CustomBlending, blendSrc: ZeroFactor, blendDst: SrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: SrcAlphaFactor,
  }));
  veil.frustumCulled = false;
  veil.renderOrder = 1000;
  scene.add(veil);
  const sideNav = matchMedia("(min-width: 768px)"); // below it the nav is a bottom bar, with no side of the screen to fade out
  const wide = matchMedia("(min-width: 1024px)"); // the text panel sits beside the watch; the canvas's own width leaves out the scrollbar
  const named = matchMedia("(min-width: 1280px)"); // below it the diagram's labels are too small to read

  const camera = new PerspectiveCamera(28, 1, 0.1, 200);
  const poster = stageEl?.querySelector(".stage__poster") as HTMLElement | null;
  const frame = { dist: 20, W: 1, H: 1 };
  const resize = () => {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, tier === "full" || tier === "still" ? 2 : 1.5));
    renderer.setSize(W, H, false);
    // match the SVG poster's place and size, so swapping between them doesn't jump
    const pr = poster?.getBoundingClientRect(), hr = host.getBoundingClientRect();
    const size = pr?.width || Math.min(W, H) * 0.7;
    const cx = pr ? pr.left - hr.left + pr.width / 2 : W / 2;
    const cy = pr ? pr.top - hr.top + pr.height / 2 : H / 2;
    frame.dist = (4.4 * H) / (2 * size * 0.44 * Math.tan(deg(camera.fov / 2)));
    frame.W = W; frame.H = H;
    // never into the resting watch or its crown, which end where the poster does
    fade.rest = Math.max(FADE_END + 8, Math.min(150, pr ? hr.right - pr.right : 150));
    fade.soft = FADE_END + Math.min(260, W * 0.18);
    camera.aspect = W / H;
    camera.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
    camera.updateProjectionMatrix();
  };
  resize();
  host.appendChild(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let lastStill = "";
  const jm = new Matrix4();
  // ---------- jewels: hover and click pick a featured project (Work stage only) ----------
  const ray = new Raycaster(), ptr = new Vector2();
  const LIT = new Color("#ff8a5c"), BASE = new Color("#ffffff");
  let lit = -2; // neither a jewel nor none, so the first call colours them: the shader then builds with the rest, not on first hover
  const setLit = (i: number) => {
    if (i === lit) return;
    lit = i;
    for (let k = 0; k < w.jewelAt.length; k++) w.jewels.setColorAt(k, k === i ? LIT : BASE);
    if (w.jewels.instanceColor) w.jewels.instanceColor.needsUpdate = true;
    lastStill = "";
  };
  setLit(-1);
  const pick = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    return ray.intersectObject(w.jewels)[0]?.instanceId ?? -1;
  };
  let down: { x: number; y: number } | null = null;
  canvas.addEventListener("pointermove", (e) => { const i = pick(e); setLit(i); canvas.style.cursor = i >= 0 ? "pointer" : ""; o.onJewel?.(i >= 0 ? i : null, false); });
  canvas.addEventListener("pointerleave", () => { setLit(-1); o.onJewel?.(null, false); });
  canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    // a click, not a drag: drags must never hijack the page
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
    const i = pick(e);
    if (i >= 0) o.onJewel?.(i, true);
  });
  const jewelScreen = () => {
    const r = canvas.getBoundingClientRect(), v = new Vector3();
    return w.jewelAt.map((_, i) => {
      w.jewels.getMatrixAt(i, jm); v.setFromMatrixPosition(jm).applyMatrix4(w.movement.matrixWorld).project(camera);
      return [Math.round(r.left + ((v.x + 1) / 2) * r.width), Math.round(r.top + ((1 - v.y) / 2) * r.height)];
    });
  };

  /** Each label's [left, top, right, bottom] on screen. */
  const labelScreen = () => {
    const r = canvas.getBoundingClientRect(), v = new Vector3();
    return (named.matches ? w.labels : []).map((mesh) => {
      const { width, height } = (mesh.geometry as PlaneGeometry).parameters;
      const xs: number[] = [], ys: number[] = [];
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
        v.set((sx * width) / 2, (sy * height) / 2, 0).applyMatrix4(mesh.matrixWorld).project(camera);
        xs.push(r.left + ((v.x + 1) / 2) * r.width); ys.push(r.top + ((1 - v.y) / 2) * r.height);
      }
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(Math.round);
    });
  };

  // ---------- time ----------
  let offset = 0;
  const resyncTime = () => { const now = new Date(); offset = secondsSinceMidnight(londonTime(now), now.getMilliseconds()) - now.getTime() / 1000; };
  resyncTime();
  const clockTimer = setInterval(resyncTime, 1000);

  // ---------- pointer lean ----------
  const aim = { x: 0, y: 0 }, at = { x: 0, y: 0 }; // where the mouse is, and where the watch has got to
  const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1; } };
  const onLeave = () => { aim.x = aim.y = 0; };
  if (tier !== "still") {
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
  }

  // ---------- pose ----------
  const tau = () => (document.documentElement.classList.contains("lenis") ? 0.05 : 0.09);
  const look = new Vector3(), cellWorld = new Vector3(), jScale = new Vector3();
  let shown = o.progress();
  // on load the movement assembles itself, one piece after another: the case comes up, the layers land
  // on the plate from the bottom up, then the dial closes over them. Each piece: 1 = apart, 0 = in place;
  // all held apart until the first frame is on screen; skipped for still scenes.
  let readyAt = Infinity;
  const ASSEMBLY = ["B", "S", "T", "BR", "K", "F1", "F2"] as const, STEP = 0.15, LAND = 0.8;
  const DIAL_AT = ASSEMBLY.length * STEP + 0.15, ASSEMBLED = DIAL_AT + LAND;
  const apart = (at: number, dur = LAND) => (tier === "still" ? 0 : 1 - smoother(clamp01(((performance.now() - readyAt) / 1000 - at) / dur)));
  const pose = (S: number, dt: number) => {
    const still = tier === "still";
    const target = o.progress();
    if (still) shown = stageOf(target) / N;
    else {
      shown += (target - shown) * (1 - Math.exp(-dt / tau())); // the same feel at any frame rate
      if (Math.abs(target - shown) < 1e-4) shown = target;
    }
    if (stageEl) stageEl.dataset.shown = shown.toFixed(3);
    const e = explode(shown);

    // hands: the seconds hand beats six times a second, like a mechanical watch
    const secs = still ? Math.floor(S / 60) * 60 : S;
    w.hour.rotation.z = -deg(((secs / 3600) % 12) * 30);
    w.minute.rotation.z = -deg(((secs / 60) % 60) * 6);
    w.second.rotation.z = -deg((Math.floor((secs % 60) * 6) / 6) * 6);
    w.second.visible = !still;

    // wheels turn at their own rates from London midnight; winding wheels and still scenes don't
    for (const { grp, g, still: s } of w.wheels) grp.rotation.z = -deg(g.rotation + (still || s ? 0 : (g.dir * 360 * S) / g.period));
    // Mechanism: the layers fan out along the arbors, so every pair stays meshed, and break
    // further apart into a labelled diagram while the case drops away behind them
    const fan = fanOf(e);
    const away = (k: Slab) => { const i = ASSEMBLY.indexOf(k as (typeof ASSEMBLY)[number]); return i < 0 ? 0 : 1.6 * apart(0.1 + i * STEP); };
    for (const k of Object.keys(SLAB_Z) as Slab[]) w.slabs[k].position.z = SLAB_Z[k].fan * (fan + away(k));
    w.caseGroup.position.z = -240 * Math.max(e.boxes, apart(0, 1.2));
    w.modules(e.boxes, still ? 0 : S, named.matches);
    const swing = still ? 0 : Math.sin(2 * Math.PI * BALANCE.hz * S) * 1.4;
    w.balance.rotation.z = swing;
    w.fork.rotation.z = w.forkBase + Math.sign(swing) * 0.1;

    // Work: jewels ride on the bridge layer and rise off their arbors
    const jz = slabZ("BR", fan + away("BR"))[1] + 6 + 60 * e.jewelRise, js = 1 + 0.6 * e.jewelRise;
    jScale.set(js, js, js);
    w.jewelAt.forEach((p, i) => w.jewels.setMatrixAt(i, jm.makeRotationX(Math.PI / 2).scale(jScale).setPosition(p.x, p.y, jz)));
    w.jewels.instanceMatrix.needsUpdate = true;
    w.rotorPivot.rotation.z = deg(120) * e.rotorSwing;
    w.rotorPivot.position.set(-250 * e.rotorSwing, 150 * e.rotorSwing, -80 - 60 * e.rotorSwing);

    // Engineer: the dial lifts up and away
    const a = apart(DIAL_AT), lift = Math.max(e.dialLift, a);
    w.dialGroup.position.set(0, 330 * lift, 260 * lift + 200 * a);
    w.dialGroup.rotation.x = -deg(38) * lift;
    w.bezel.rotation.z = -shown * Math.PI * 0.5;
    // the softboxes tip into the flat faces that look straight at us (hands, indices), and back
    // as the camera tilts, or the key light would burn the gears out to white
    scene.environmentRotation.x = 0.25 - 0.02 * Math.max(0, e.tilt - 25);

    // Run & Debug: the cell rises out of the movement and turns to you
    w.cell.position.set(w.cellRest.x, w.cellRest.y, w.cellRest.z + 320 * e.batteryRise);
    w.cell.rotation.x = deg(25) * e.batteryRise;
    w.glow(e.batteryRise);

    // Contact: the watch turns over to its caseback; a few degrees of lean on top, toward the mouse
    const ease = 1 - Math.exp(-dt * 5);
    at.x += (aim.x - at.x) * ease;
    at.y += (aim.y - at.y) * ease;
    const tip = lean(at.x, at.y, e);
    w.root.rotation.set(deg(tip.pitch), Math.PI * e.flip + deg(tip.yaw), 0);
    back.position.lerpVectors(BACK_REST, BACK_SETTLED, e.flip);
    back.intensity = 1.1 + 0.5 * e.flip;

    // beside the text panel the diagram sits right of the watch, clear of it: further where labels hang off its left
    const beside = wide.matches;
    w.root.position.x = beside ? (named.matches ? 1.25 : 0.85) * e.boxes : 0;

    // where the watch fills the frame (Run & Debug) the fade starts further in and softer; a phone has none,
    // so it doesn't draw the pass (it still compiles with the rest: compile takes hidden meshes too)
    veil.visible = sideNav.matches;
    const u = (veil.material as ShaderMaterial).uniforms, px = renderer.getPixelRatio();
    u.from!.value = (frame.W - fade.rest - (fade.soft - fade.rest) * e.focus) * px;
    u.to!.value = (frame.W - FADE_END) * px;

    // camera: tilt across the movement; close in on the jewels; frame the cell
    w.root.updateMatrixWorld();
    w.cell.getWorldPosition(cellWorld);
    look.set(0, 0, 0).lerp(cellWorld, e.focus);
    const t = deg(e.tilt), d = frame.dist * (1 - 0.1 * e.jewelRise) * (1 - 0.45 * e.focus) * (1 + (named.matches ? 0.55 : beside ? 0.42 : 0.32) * e.boxes); // pull back so the diagram fits
    camera.position.set(look.x, look.y - Math.sin(t) * d, look.z + Math.cos(t) * d);
    camera.lookAt(look);
  };

  // ---------- loop ----------
  let raf = 0, running = false, last = 0, visible = true;
  let qm = new QualityMonitor(tier, performance.now());
  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const S = Date.now() / 1000 + offset;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    if (tier === "still") {
      const keyNow = `${stageOf(o.progress())}:${Math.floor(S / 60)}:${frame.W}x${frame.H}`;
      if (keyNow === lastStill) { last = now; return; }
      lastStill = keyNow;
    }
    pose(S, dt);
    renderer.render(scene, camera);
    // from the frame loop, not a timer: a timer can fire before a slow device has drawn the watch whole
    if (stageEl && "assembling" in stageEl.dataset && now - readyAt > ASSEMBLED * 1000) delete stageEl.dataset.assembling;
    // test hook: where the jewels are on screen at the Work stage
    if (stageEl && stageOf(shown) === 3 && Math.abs(shown - 0.6) < 0.002 && !stageEl.dataset.jewels && now - readyAt > ASSEMBLED * 1000) stageEl.dataset.jewels = JSON.stringify(jewelScreen());
    else if (stageEl && stageOf(shown) !== 3) delete stageEl.dataset.jewels;
    // and the labels at the Mechanism stage; a still scene draws it only once, however early
    if (stageEl && stageOf(shown) === 2 && Math.abs(shown - 0.4) < 0.002 && !stageEl.dataset.labels && (tier === "still" || now - readyAt > ASSEMBLED * 1000)) stageEl.dataset.labels = JSON.stringify(labelScreen());
    else if (stageEl && stageOf(shown) !== 2) delete stageEl.dataset.labels;
    const next = last && !o.pinned ? qm.sample(now, now - last) : null;
    last = now;
    if (next === "lite") {
      tier = "lite";
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      scene.traverse((ob: Object3D) => {
        const mat = (ob as Mesh).material as MeshStandardMaterial | undefined;
        if (!mat) return;
        if (mat instanceof MeshPhysicalMaterial) mat.anisotropy = mat.clearcoat = 0; // the costly extras: this device is already slow
        mat.needsUpdate = true;
      });
      o.onReady(tier);
    } else if (next === "2d") fail();
  };
  const start = () => { if (running || failed || !visible || document.hidden) return; running = true; last = 0; lastStill = ""; raf = requestAnimationFrame(draw); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onVis = () => { if (document.hidden) stop(); else { resyncTime(); start(); } };
  document.addEventListener("visibilitychange", onVis);
  const io = new IntersectionObserver(([en]) => { visible = !!en?.isIntersecting; if (visible) start(); else stop(); });
  io.observe(host.closest(".movement") ?? host);

  try {
    const art = w.paintArt();
    // both now, before the first frame: painted and uploaded mid-animation, the 2048 px caseback froze the page
    art.battery();
    art.caseback(o.quote);
    await renderer.compileAsync(scene, camera);
    // the flat watch is already on screen (a slow load, or back from Lite view): take over whole
    if (!document.documentElement.classList.contains("boot")) readyAt = -Infinity;
    pose(Date.now() / 1000 + offset, 1);
    renderer.render(scene, camera);
  } catch {
    fail();
  }
  if (!failed) {
    const whole = readyAt === -Infinity, now = performance.now();
    if (!whole) readyAt = now;
    qm = new QualityMonitor(tier, whole ? now : now + ASSEMBLED * 1000); // judge the frame rate once loading and assembly are over
    // the HTML readout joins once the watch is whole, so nothing floats over a half-built movement
    if (stageEl && !whole && tier !== "still") stageEl.dataset.assembling = ""; // cleared by the first frame drawn whole (draw)
    o.onReady(tier);
    start();
  }

  return {
    setLit,
    setTier(t: Tier) { tier = t; resize(); },
    dispose() {
      stop();
      clearInterval(clockTimer);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      io.disconnect(); ro.disconnect();
      scene.traverse((ob: Object3D) => {
        const mesh = ob as Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as MeshStandardMaterial | undefined;
        mat?.map?.dispose();
        mat?.bumpMap?.dispose();
        mat?.dispose?.();
      });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      canvas.remove();
      delete stageEl?.dataset.assembling; // dropped half-built (Lite view): the flat watch needs its readout
    },
  };
}
