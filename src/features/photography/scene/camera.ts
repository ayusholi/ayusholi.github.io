// The 3D camera and lens, built from primitives (no model files): an extruded body and
// prism, knurled dials, a lathe-turned barrel, engraved focus and aperture rings, glass,
// and seven iris blades cut from the same maths as the SVG poster. It renders only when
// the pose changes, and only while the hero is on screen.
import {
  AmbientLight, BoxGeometry, CanvasTexture, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh,
  MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PMREMGenerator, PointLight, Raycaster, RepeatWrapping, Scene, Shape, ShapeGeometry,
  SRGBColorSpace, RingGeometry, TorusGeometry, Vector2, WebGLRenderer, type Object3D,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { QualityMonitor, type Tier } from "@/features/home/tier";
import { STOPS, irisBlades } from "../optics";
import type { HeroPose } from "../stage";

type Opts = { tier: Tier; pinned: boolean; pose: () => HeroPose; onReady: (t: Tier) => void; onFail: () => void; onFlash: () => void };

const deg = (d: number) => (d * Math.PI) / 180;
const INK = "#F0EEE7";
const MARKER = "photo-camera"; // e2e: proves this chunk never reaches other sections

const rounded = (w: number, h: number, r: number) => {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};

/** A ring's engraving or knurl, painted once on a canvas and wrapped round a cylinder. */
const ringTexture = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, w = 2048, h = 128) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  return t;
};

/** A dial's top face: numbers round the rim and an index mark, painted once. */
const faceTexture = (labels: string[], fill = "#1f2123") => {
  const c = document.createElement("canvas"), n = 512;
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  g.fillStyle = fill; g.fillRect(0, 0, n, n);
  g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `600 ${labels.length > 9 ? 44 : 56}px ui-monospace, monospace`;
  labels.forEach((l, i) => {
    const a = (i / labels.length) * Math.PI * 2 - Math.PI / 2;
    g.save(); g.translate(n / 2 + Math.cos(a) * n * 0.36, n / 2 + Math.sin(a) * n * 0.36); g.rotate(a + Math.PI / 2); g.fillText(l, 0, 0); g.restore();
  });
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(n / 2, n / 2, n * 0.2, 0, Math.PI * 2); g.stroke();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
};

function build(lite: boolean) {
  const seg = lite ? 48 : 96;
  const metal = new MeshStandardMaterial({ color: "#2b2e31", metalness: 0.6, roughness: 0.42 }); // black-anodised lens and dials
  const chrome = new MeshStandardMaterial({ color: "#c4c7ca", metalness: 0.85, roughness: 0.28 }); // the top and bottom plates
  const leather = new MeshStandardMaterial({ color: "#1d1e20", metalness: 0.1, roughness: 0.9 });
  const steel = new MeshStandardMaterial({ color: "#8f9396", metalness: 0.7, roughness: 0.35 });
  const brass = new MeshStandardMaterial({ color: "#c79a52", metalness: 0.8, roughness: 0.3 });
  const blade = new MeshStandardMaterial({ color: "#1d1e1f", metalness: 0.6, roughness: 0.45, side: DoubleSide });
  const glass = new MeshStandardMaterial({ color: "#0d1418", metalness: 0.9, roughness: 0.05, transparent: true, opacity: 0.35 });
  const window_ = new MeshStandardMaterial({ color: "#10181d", metalness: 0.95, roughness: 0.08 });
  const diffuser = new MeshStandardMaterial({ color: "#d9d8d2", roughness: 0.6, emissive: "#ffffff", emissiveIntensity: 0 });
  const root = new Group(), cam = new Group();
  root.add(cam);
  const ex = (s: Shape, depth: number) => new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: lite ? 1 : 3, curveSegments: lite ? 8 : 16 });
  const box = (w: number, h: number, d: number, m: MeshStandardMaterial, x: number, y: number, z: number) => { const o = new Mesh(new BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const knurl = ringTexture((g, w, h) => { g.fillStyle = "#3a3d40"; g.fillRect(0, 0, w, h); g.fillStyle = "#141516"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 7, h); });
  const knurled = new MeshStandardMaterial({ map: knurl, metalness: 0.6, roughness: 0.45 });
  /** A dial on the top deck: knurled edge, engraved face. */
  const dial = (x: number, z: number, r: number, h: number, labels: string[] | null) => {
    const face = labels ? new MeshStandardMaterial({ map: faceTexture(labels), metalness: 0.4, roughness: 0.5 }) : metal;
    const d = new Mesh(new CylinderGeometry(r, r, h, seg), [knurled, face, metal]);
    d.position.set(x, DECK + h / 2, z); return d;
  };

  // body: leatherette between chrome top and bottom plates
  const DECK = 1.89; // the top plate's upper face
  const body = new Mesh(ex(rounded(7, 3.2, 0.4), 1.5), leather); body.position.set(0, -0.2, -1.5);
  const top = new Mesh(ex(rounded(7.04, 0.9, 0.3), 1.54), chrome); top.position.set(0, 1.4, -1.52);
  const bottom = new Mesh(ex(rounded(7.04, 0.36, 0.15), 1.54), chrome); bottom.position.set(0, -1.72, -1.52);
  const grip = new Mesh(ex(rounded(0.7, 2.4, 0.3), 0.35), leather); grip.position.set(-2.95, -0.4, 0);

  // top deck, right to left: exposure compensation, shutter speed (release in its centre), lever; shoe and flash; ISO, rewind crank
  const ev = dial(2.95, -0.75, 0.42, 0.3, ["0", "+1", "+2", "+3", "-3", "-2", "-1"]);
  const shutter = dial(1.85, -0.8, 0.62, 0.36, ["B", "1", "2", "4", "8", "15", "30", "60", "125", "250", "500", "1000"]);
  const release = new Mesh(new CylinderGeometry(0.13, 0.15, 0.22, 24), steel); release.position.set(1.85, DECK + 0.47, -0.8);
  const cap = new Mesh(new CylinderGeometry(0.22, 0.2, 0.09, 32), brass); cap.position.set(1.85, DECK + 0.62, -0.8); // soft release
  const lever = new Group(); lever.position.set(1.85, DECK + 0.03, -0.8);
  lever.add(box(1.5, 0.05, 0.16, chrome, 0.75, 0, 0), box(0.1, 0.2, 0.18, chrome, 1.5, 0.08, 0));
  const iso = dial(-1.6, -0.75, 0.36, 0.2, ["50", "100", "200", "400", "800", "1600", "3200"]);
  const rewind = dial(-2.6, -0.75, 0.46, 0.36, null);
  const crank = new Group(); crank.position.set(-2.6, DECK + 0.38, -0.75);
  crank.add(box(0.85, 0.05, 0.14, chrome, 0.3, 0.02, 0));
  const knob = new Mesh(new CylinderGeometry(0.07, 0.07, 0.24, 16), metal); knob.position.set(0.68, 0.14, 0); crank.add(knob);
  const counter = box(0.36, 0.06, 0.24, window_, 0.95, DECK + 0.03, -0.5);
  const shoe = box(0.8, 0.08, 0.7, steel, -0.2, DECK + 0.04, -0.75);
  const flash = new Group(); flash.position.set(-0.2, DECK + 0.08, -0.75);
  const flashBody = new MeshStandardMaterial({ color: "#55595d", metalness: 0.5, roughness: 0.45 });
  flash.add(box(0.6, 0.18, 0.5, steel, 0, 0.09, 0), box(1.1, 0.74, 0.66, flashBody, 0, 0.55, 0));
  const panel = box(0.94, 0.34, 0.04, diffuser, 0, 0.66, 0.34);
  const ready = new Mesh(new CylinderGeometry(0.06, 0.06, 0.03, 16), new MeshStandardMaterial({ color: "#E0A060", emissive: "#E0A060", emissiveIntensity: 0.8 }));
  ready.rotation.x = Math.PI / 2; ready.position.set(-0.38, 0.33, 0.34);
  flash.add(panel, ready);
  const flashLight = new PointLight("#ffffff", 0, 14); flashLight.position.set(0, 0.66, 1.1); flash.add(flashLight);

  // front: viewfinder and rangefinder windows, self-timer lamp, command dial, focus-mode lever, lens release, strap lugs
  const vfWin = box(1.3, 0.62, 0.06, window_, 2.35, 1.38, 0.06);
  const rfWin = box(0.56, 0.38, 0.06, window_, -2.55, 1.38, 0.06);
  const lamp = new Mesh(new CylinderGeometry(0.1, 0.1, 0.08, 20), new MeshStandardMaterial({ color: "#3a2a20", emissive: "#E0A060", emissiveIntensity: 0.15 }));
  lamp.rotation.x = Math.PI / 2; lamp.position.set(-1.8, 1.38, 0.06);
  const cmd = new Mesh(new CylinderGeometry(0.3, 0.3, 0.18, 32), knurled); cmd.position.set(2.95, 0.55, -0.05);
  const fm = box(0.42, 0.14, 0.12, chrome, 2.2, -1.0, 0.06);
  const rel = new Mesh(new CylinderGeometry(0.14, 0.14, 0.08, 24), chrome); rel.rotation.x = Math.PI / 2; rel.position.set(1.95, -0.35, 0.06);
  const lug = (x: number) => { const l = new Mesh(new TorusGeometry(0.15, 0.045, 10, 24), steel); l.position.set(x, 1.25, -0.75); l.rotation.y = Math.PI / 2; return l; };
  cam.add(body, top, bottom, grip, ev, shutter, release, cap, lever, iso, rewind, crank, counter, shoe, flash, vfWin, rfWin, lamp, cmd, fm, rel, lug(-3.58), lug(3.58));

  // lens: a lathe profile (r, z) from the mount out to the hood
  const lens = new Group();
  const profile = [[1.62, 0], [1.62, 0.22], [1.5, 0.26], [1.5, 1.9], [1.42, 1.95], [1.42, 2.3], [1.3, 2.32], [1.2, 2.25]].map(([r, z]) => new Vector2(r!, z!));
  const barrel = new Mesh(new LatheGeometry(profile, seg), metal); barrel.rotation.x = Math.PI / 2;
  /**
   * A ring engraved with a scale, the numbers twice round so some always face you. The canvas
   * has the ring's own proportions (circumference : width), so the figures aren't stretched.
   */
  const scaleRing = (r: number, width: number, z: number, labels: string[], colour = INK) => {
    const h = 160, w = Math.min(8192, Math.round((h * 2 * Math.PI * r) / width / 2) * 2);
    const tex = ringTexture((g) => {
      g.fillStyle = "#17181a"; g.fillRect(0, 0, w, h);
      g.font = `700 ${h * 0.5}px ui-monospace, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
      const n = labels.length * 2;
      for (let i = 0; i < n; i++) {
        const x = (w * (i + 0.5)) / n;
        g.fillStyle = i % labels.length === 0 ? "#E0A060" : colour; // the first mark (f/1.4, ∞) in amber, as engraved lenses do
        g.fillText(labels[i % labels.length]!, x, h * 0.56);
        g.fillStyle = INK; g.fillRect(x - 1.5, 0, 3, h * 0.16); // a tick above each figure
      }
    }, w, h);
    const m = new Mesh(new CylinderGeometry(r, r, width, seg, 1, true), new MeshStandardMaterial({ map: tex, metalness: 0.35, roughness: 0.6 }));
    m.rotation.x = Math.PI / 2; m.position.z = z;
    return m;
  };
  // from the mount out: aperture ring, distance scale, the knurled focus grip
  const apRing = scaleRing(1.58, 0.38, 0.5, STOPS.map(String));
  const distRing = scaleRing(1.55, 0.34, 0.95, ["∞", "10", "5", "3", "2", "1.5", "1.2", "1", "0.7"]);
  const focusRing = new Mesh(new CylinderGeometry(1.6, 1.6, 0.56, seg, 1, true), knurled);
  focusRing.rotation.x = Math.PI / 2; focusRing.position.z = 1.45;
  // the bezel round the front glass, facing you: f-stops over the top, focus distances round the bottom
  const BZ = { r0: 0.9, r1: 1.4 };
  const bezelTex = ringTexture((g, w, h) => {
    g.fillStyle = "#121314"; g.fillRect(0, 0, w, h);
    g.font = `700 ${h * 0.4}px ui-monospace, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
    // u = 0.5 − angle/2π: the top arc (150° → 30°) is u 0.083 → 0.417; the bottom runs a little wider (−22° → −158°)
    const put = (labels: readonly (string | number)[], u0: number, u1: number, flip: boolean) => labels.forEach((l, i) => {
      const x = w * (u0 + ((u1 - u0) * i) / (labels.length - 1));
      g.save(); g.translate(x, h * 0.5); if (flip) g.rotate(Math.PI); // the bottom arc reads upright too
      g.fillStyle = i === 0 ? "#E0A060" : INK; g.fillText(String(l), 0, 0);
      g.fillRect(-1.5, flip ? h * 0.3 : -h * 0.42, 3, h * 0.12); g.restore();
    });
    put(STOPS, 0.083, 0.417, false);
    put(["∞", "10", "5", "3", "2", "1.5", "1"], 0.94, 0.56, true);
  }, 4096, 256);
  const bezel = new Mesh(new RingGeometry(BZ.r0, BZ.r1, seg, 1), new MeshStandardMaterial({ map: bezelTex, metalness: 0.3, roughness: 0.6 }));
  bezel.position.z = 2.31;
  // RingGeometry maps planar UVs; remap to (angle, radius) so the figures run round the ring
  const uvs = bezel.geometry.attributes.uv!, pos = bezel.geometry.attributes.position!;
  for (let i = 0; i < uvs.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    uvs.setXY(i, 0.5 - Math.atan2(y, x) / (2 * Math.PI), (Math.hypot(x, y) - BZ.r0) / (BZ.r1 - BZ.r0));
  }
  const rim = new Mesh(new TorusGeometry(0.88, 0.04, 12, seg), steel); rim.position.z = 2.32;
  const front = new Mesh(new CylinderGeometry(0.86, 0.86, 0.02, seg), glass); front.rotation.x = Math.PI / 2; front.position.z = 2.2;
  const irisGroup = new Group(); irisGroup.position.z = 1.7;
  const blades = Array.from({ length: 7 }, () => { const m = new Mesh(new ShapeGeometry(new Shape()), blade); irisGroup.add(m); return m; });
  const uv = new Mesh(new CylinderGeometry(1.4, 1.4, 0.16, seg, 1, true), knurled); uv.rotation.x = Math.PI / 2; uv.position.z = 2.42; // the UV filter, threaded on in front of the name ring
  lens.add(barrel, apRing, distRing, focusRing, irisGroup, front, rim, uv, bezel);
  cam.add(lens);

  // the blades at 49 openings, each built once on first use and then reused while you scroll
  const STEPS = 48, cache = new Map<number, ShapeGeometry[]>();
  let lastStep = -1;
  const setIris = (open: number) => {
    const k = Math.round(Math.min(1, Math.max(0, open)) * STEPS);
    if (k === lastStep) return;
    lastStep = k;
    if (!cache.has(k)) cache.set(k, irisBlades(7, 0.12 + (0.88 * k) / STEPS).map((pts) => new ShapeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x * 0.86, -y * 0.86))))));
    cache.get(k)!.forEach((g, i) => { blades[i]!.geometry = g; });
  };
  const disposeIris = () => { for (const gs of cache.values()) for (const g of gs) g.dispose(); };
  return { root, cam, focusRing, distRing, apRing, setIris, disposeIris, shutter, ev, lever, crank, flash, diffuser, flashLight };
}

export async function mountCamera(host: HTMLElement, o: Opts) {
  let tier = o.tier;
  const hero = host.closest(".hero") as HTMLElement;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.scene = MARKER;
  canvas.tabIndex = -1;
  let failed = false, disposed = false;
  // a failure cleans up after itself: the caller may never get the handle to dispose it
  const fail = () => { if (failed) return; failed = true; dispose(); o.onFail(); };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail(); });

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment(), env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  room.dispose();
  scene.environmentIntensity = 0.7;
  const sun = new DirectionalLight("#fff4e6", 3); sun.position.set(-6, 8, 10);
  const rim = new DirectionalLight("#b8c4cc", 1.8); rim.position.set(8, -2, -6);
  scene.add(sun, rim, new AmbientLight("#ffffff", 0.1));
  const w = build(tier === "lite");
  scene.add(w.root);

  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  let dist = 20;
  const resize = () => {
    const W = host.clientWidth, H = host.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, tier === "lite" ? 1.5 : 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    // fit the 7-wide body (plus a margin) across the canvas, like the poster
    const hHalf = Math.atan(Math.tan(deg(camera.fov / 2)) * camera.aspect);
    dist = Math.max(4.6 / Math.tan(hHalf), 4.4 / Math.tan(deg(camera.fov / 2)));
    key = "";
  };
  let key = "";
  resize();
  host.appendChild(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // the flash: clickable on the canvas (the page's Flash button is the keyboard way to it)
  let flashAt = -1e9;
  const ray = new Raycaster(), ndc = new Vector2();
  const overFlash = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(w.flash, true).length > 0;
  };
  canvas.addEventListener("pointermove", (e) => { canvas.style.cursor = overFlash(e) ? "pointer" : ""; });
  canvas.addEventListener("click", (e) => { if (overFlash(e)) o.onFlash(); });

  const pose = () => {
    const p = o.pose();
    w.root.rotation.y = deg(p.yaw); // turned toward the words on the right, then square to you
    w.root.rotation.x = deg(8) * (1 - p.dolly);
    w.focusRing.rotation.y = p.focus * Math.PI * 0.9;
    w.distRing.rotation.y = p.focus * Math.PI * 0.9; // the scale turns with the grip
    w.apRing.rotation.y = -p.open * Math.PI * 0.35;
    w.setIris(p.open);
    // the dials click round in whole steps: a stop wider, a stop faster (same exposure), a third of EV per step of focus
    w.shutter.rotation.y = -Math.round(p.open * 7) * (Math.PI / 6);
    w.ev.rotation.y = Math.round(p.focus * 6) * ((2 * Math.PI) / 7);
    w.lever.rotation.y = deg(28) * p.focus; // the lever cocks as focus is pulled
    w.crank.rotation.y = p.dolly * Math.PI;
    const glow = Math.max(0, 1 - (performance.now() - flashAt) / 320);
    w.diffuser.emissiveIntensity = glow * 4;
    w.flashLight.intensity = glow * 60;
    // dolly in on the lens until it fills the frame
    const d = dist * (1 - 0.72 * p.dolly);
    camera.position.set(0, 0.4 * (1 - p.dolly), d + 2.3 * p.dolly);
    camera.lookAt(0, 0.4 * (1 - p.dolly) - 0.2, 0);
    return `${p.yaw.toFixed(2)}:${p.dolly.toFixed(4)}:${p.focus.toFixed(3)}:${p.open.toFixed(3)}:${glow.toFixed(2)}`;
  };

  let raf = 0, running = false, visible = true, last = 0;
  const qm = new QualityMonitor(tier, performance.now());
  const draw = (now: number) => {
    raf = requestAnimationFrame(draw);
    const k = pose();
    if (k === key) { last = 0; return; } // nothing moved: no frame, no GPU
    key = k;
    renderer.render(scene, camera);
    const next = last && !o.pinned ? qm.sample(now, now - last) : null;
    last = now;
    if (next === "lite") { tier = "lite"; resize(); o.onReady(tier); }
    else if (next === "2d") fail();
  };
  const start = () => { if (running || failed || !visible || document.hidden) return; running = true; key = ""; raf = requestAnimationFrame(draw); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  const io = new IntersectionObserver(([en]) => { visible = !!en?.isIntersecting; if (visible) start(); else stop(); });
  io.observe(hero);

  try {
    pose();
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
  } catch { fail(); }
  if (!failed) { o.onReady(tier); start(); }

  function dispose() {
    if (disposed) return;
    disposed = true;
    stop();
    document.removeEventListener("visibilitychange", onVis);
    io.disconnect(); ro.disconnect();
    scene.traverse((ob: Object3D) => {
      const mesh = ob as Mesh;
      mesh.geometry?.dispose();
      const mat = mesh.material as MeshStandardMaterial | undefined;
      mat?.map?.dispose(); mat?.dispose?.();
    });
    w.disposeIris(); env.dispose(); pmrem.dispose(); renderer.dispose(); canvas.remove();
  }
  return {
    dispose,
    /** Fire the flash: the diffuser and a light burst, fading over a third of a second. */
    flash() { flashAt = performance.now(); key = ""; },
  };
}
