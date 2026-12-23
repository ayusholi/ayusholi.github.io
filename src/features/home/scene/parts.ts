// The watch's parts, built in code. Wheels come from gears.ts (same maths as the
// tests), the dial from dial.ts, the caseback and battery art from engrave.ts.
// Clock units (dial radius 404), y down in the data, so scene y = −data y.
import {
  DataTexture,
  BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, MeshBasicMaterial, PlaneGeometry,
  EdgesGeometry, Line, LineBasicMaterial, LineSegments, BufferGeometry, Matrix4, Mesh, MeshStandardMaterial, Path, RepeatWrapping, Shape, SRGBColorSpace, TorusGeometry,
  Vector2, Vector3, type Material, type Object3D, type WebGLRenderer,
} from "three";
import { CHAPTER, DIAL, HUD, MINUTE_NUMERALS, RAILS, ROMAN } from "../dial";
import { drawBattery, drawCaseback, pageFonts } from "../engrave";
import type { Quote } from "../quotes";
import { BALANCE, BATTERY, CASE_R, COCK, HOBBIES, HOBBY_SIZE, HOBBY_X, LABEL_H, LABEL_W, MECHANISM, MODULES, STILL_WHEELS, gearPoints, layerLabels, pitchRadius, toothDepth, type Gear } from "../gears";
import { SLAB_Z, type Slab } from "../stage";
import type { Tier } from "../tier";
import { ACCENT, INK, type Mats } from "./materials";

const PRINT = "#A9AAA5";
const FRAME = 5; // width of the raised frame round the LCD window
const LABEL_X = -420; // the layer labels' right edge, just past the case (radius 472) on screen
const deg = (d: number) => (d * Math.PI) / 180;

type Q = { curve: number; bevel: number; seg: number; tex: number };
export const quality = (tier: Tier): Q => (tier === "lite" ? { curve: 8, bevel: 1, seg: 96, tex: 1024 } : { curve: 16, bevel: 2, seg: 192, tex: 2048 });

/** Extrude with a small chamfer that keeps the outline (offset −size), so edges catch the light. */
const extrude = (shape: Shape, depth: number, q: Q, curve = q.curve) =>
  new ExtrudeGeometry(shape, { depth, curveSegments: curve, bevelEnabled: true, bevelThickness: 1.5, bevelSize: 1, bevelOffset: -1, bevelSegments: q.bevel });

const canvasTexture = (renderer: WebGLRenderer, size: number, draw: (g: CanvasRenderingContext2D) => void, height = size) => {
  const c = document.createElement("canvas");
  c.width = size; c.height = height;
  draw(c.getContext("2d") as CanvasRenderingContext2D);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  renderer.initTexture(t);
  return t;
};

/** A white 1×1 stand-in for art painted later: the shader compiles with its texture slot up front,
 * so swapping the real art in is an upload, not a recompile that would freeze the load animation. */
const blank = () => { const t = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; };

/** The bridges' finishing stripes, as a height map tiling every 40 clock units (extruded UVs are in clock units). */
function stripes(renderer: WebGLRenderer) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 1;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  for (let x = 0; x < 64; x++) { g.fillStyle = `hsl(0 0% ${50 + 50 * Math.sin((x / 64) * Math.PI * 2)}%)`; g.fillRect(x, 0, 1, 1); }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1 / 40, 1 / 40);
  t.rotation = deg(35);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

function wheel(g: Gear, m: Material, q: Q) {
  const r = pitchRadius(g.teeth, g.m);
  const shape = new Shape(gearPoints(g.teeth, r, toothDepth(g.m)).map(([x, y]) => new Vector2(x, y)));
  if (r > 60) {
    const spokes = r > 120 ? 5 : 4;
    for (let k = 0; k < spokes; k++) {
      const a0 = (k / spokes) * Math.PI * 2 + 0.17, a1 = ((k + 1) / spokes) * Math.PI * 2 - 0.17;
      const h = new Path();
      h.absarc(0, 0, r * 0.74, a0, a1, false);
      h.absarc(0, 0, r * 0.3, a1, a0, true);
      h.closePath();
      shape.holes.push(h);
    }
  }
  return new Mesh(extrude(shape, (g.m ?? 6) >= 6 ? 6 : 4, q), m);
}

/** An hour marker, roof-shaped: each sloped facet faces another softbox, so one of them is always lit. */
function marker() {
  const s = new Shape([[-6, -15], [6, -15], [6, 15], [-6, 15]].map(([x, y]) => new Vector2(x, y)));
  return new ExtrudeGeometry(s, { depth: 2, bevelEnabled: true, bevelThickness: 4, bevelSize: 5, bevelOffset: -5, bevelSegments: 1 }).translate(0, 0, 4);
}

/** A raised frame round the dial's LCD window, where the live time sits (HUD units: 1000 square, y down). */
function windowFrame(q: Q) {
  const { x, y, w, h } = HUD.window;
  const rect = (p: Shape | Path, grow: number) => {
    const l = x - 500 - grow, r = x - 500 + w + grow, b = 500 - y - h - grow, t = 500 - y + grow;
    p.moveTo(l, b); p.lineTo(r, b); p.lineTo(r, t); p.lineTo(l, t); p.closePath();
    return p;
  };
  const shape = rect(new Shape(), FRAME) as Shape;
  shape.holes.push(rect(new Path(), 0));
  return extrude(shape, 3, q);
}

/** The domed glass: radius 402, edge at z 26, apex at z 50. */
function dome(seg: number) {
  const profile = Array.from({ length: 25 }, (_, i) => { const r = 402 * (1 - i / 24); return new Vector2(r, 26 + 24 * (1 - (r / 402) ** 2)); });
  return new LatheGeometry(profile, seg).rotateX(Math.PI / 2);
}

function leafHand(len: number, width: number, tail: number, q: Q) {
  const s = new Shape();
  s.moveTo(0, -tail);
  s.quadraticCurveTo(width, len * 0.35, 0, len);
  s.quadraticCurveTo(-width, len * 0.35, 0, -tail);
  return extrude(s, 3, q);
}

function dialTexture(renderer: WebGLRenderer, size: number) {
  return canvasTexture(renderer, size, (g) => {
    // the disc is 808 units across (radius 404): map that span of the 1000-unit dial
    g.scale(size / 808, size / 808);
    g.translate(-96, -96);
    // a flat matte face: no sunray, just a whisper of depth toward the rim
    const grad = g.createRadialGradient(500, 470, 60, 500, 500, 404);
    grad.addColorStop(0, "#232527"); grad.addColorStop(1, "#1a1c1d");
    g.fillStyle = grad; g.fillRect(0, 0, 1000, 1000);
    const { sans, mono } = pageFonts();
    const stroke = (d: string, color: string, w: number) => { g.strokeStyle = color; g.lineWidth = w; g.stroke(new Path2D(d)); };
    stroke(DIAL.fine, PRINT, 1.4);
    for (const r of RAILS) { g.beginPath(); g.arc(500, 500, r, 0, Math.PI * 2); g.strokeStyle = PRINT; g.lineWidth = 1.4; g.stroke(); }
    stroke(DIAL.minutes, PRINT, 2.8);
    stroke(DIAL.hours, INK, 9);
    g.beginPath(); g.arc(500, 500, CHAPTER, 0, Math.PI * 2); g.strokeStyle = "#55595b"; g.lineWidth = 1.6; g.stroke();
    stroke(HUD.ring, "#383B3C", 8);
    stroke(HUD.accent, ACCENT, 8);
    g.fillStyle = "#08090A"; g.strokeStyle = "#383B3C"; g.lineWidth = 2;
    g.beginPath(); g.roundRect(HUD.window.x, HUD.window.y, HUD.window.w, HUD.window.h, 4); g.fill(); g.stroke();
    // an LCD's pixel grid and a status lamp, so the window reads as a screen even when the live readout is off
    g.fillStyle = "#16191a";
    for (let x = HUD.window.x + 8; x < HUD.window.x + HUD.window.w - 6; x += 6) for (let y = HUD.window.y + 8; y < HUD.window.y + HUD.window.h - 6; y += 6) g.fillRect(x, y, 3, 3);
    g.fillStyle = ACCENT; g.fillRect(HUD.window.x + 14, HUD.window.y + HUD.window.h / 2 - 4, 8, 8);
    stroke(HUD.brackets, PRINT, 2);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = INK;
    (g as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "condensed";
    g.font = `700 84px ${sans}`;
    for (const { t, x, y } of ROMAN) g.fillText(t, x, y);
    g.fillStyle = PRINT;
    g.font = `500 22px ${mono}`;
    for (const { t, x, y } of MINUTE_NUMERALS) g.fillText(t, x, y);
    g.font = `500 15px ${mono}`;
    g.fillText("L O N D O N", 500, 396);
    g.fillText("N E P A L  /  L O N D O N", 500, 708);
  });
}

// A plate texture: flat, with the circuit printed on it, darkened under every wheel (cheap, exact AO).
function plateTexture(renderer: WebGLRenderer, size: number) {
  return canvasTexture(renderer, size, (g) => {
    g.scale(size / 808, size / 808);
    g.translate(404, 404);
    g.fillStyle = "#55595c"; g.fillRect(-404, -404, 808, 808); // bead-blasted: flat, no stripes
    // printed circuit: traces from the chip and the sensor to the cell, and one bus out to the centre (data units, y down)
    const route = (pts: [number, number][], color: string, alpha = 1) => {
      g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = 4; g.lineJoin = "round";
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
      g.fillStyle = "#c9cccd"; g.globalAlpha = 1;
      for (const [x, y] of [pts[0]!, pts[pts.length - 1]!]) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI * 2); g.fill(); }
    };
    const [chip, sensor] = MODULES;
    for (const [i, dx] of [-10, 0, 10].entries()) route([[chip.x + dx, chip.y + chip.h / 2 + 4], [chip.x + dx, BATTERY.y - BATTERY.r - 6]], i === 1 ? ACCENT : "#3a3d3f");
    for (const [i, dx] of [-10, 0, 10].entries()) route([[sensor.x + dx, sensor.y - sensor.h / 2 - 4], [sensor.x + dx, BATTERY.y + BATTERY.r + 6]], i === 1 ? ACCENT : "#3a3d3f");
    route([[chip.x + chip.w / 2 + 4, chip.y - 10], [-200, chip.y - 10], [-150, chip.y - 60]], "#3a3d3f");
    route([[chip.x + chip.w / 2 + 4, chip.y + 10], [-200, chip.y + 10], [-150, chip.y - 40]], "#3a3d3f");
    for (const w of MECHANISM) {
      const r = pitchRadius(w.teeth, w.m);
      const ao = g.createRadialGradient(w.x, w.y, r * 0.2, w.x, w.y, r * 1.15);
      ao.addColorStop(0, "rgba(0,0,0,0.22)"); ao.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = ao; g.beginPath(); g.arc(w.x, w.y, r * 1.15, 0, Math.PI * 2); g.fill();
    }
  });
}

const zOf = (slab: Slab) => SLAB_Z[slab].z[0];

export type Built = ReturnType<typeof build>;

export function build(renderer: WebGLRenderer, m: Mats, tier: Tier) {
  const q = quality(tier);
  const root = new Group();
  root.scale.setScalar(0.01);

  // ---------- case, bezel, crown, caseback ----------
  const profile = [[404, -104], [446, -102], [470, -84], [472, -10], [460, 6], [444, 10]].map(([r, z]) => new Vector2(r!, z!));
  const kase = new Mesh(new LatheGeometry(profile, q.seg), m.kase);
  kase.rotation.x = Math.PI / 2;
  const bezelShape = new Shape(gearPoints(144, 438, 8).map(([x, y]) => new Vector2(x, y)));
  const hole = new Path(); hole.absarc(0, 0, 406, 0, Math.PI * 2, true); bezelShape.holes.push(hole);
  const bezel = new Mesh(extrude(bezelShape, 14, q, q.seg / 2), m.bezel);
  // a rounded, polished slope just inside the teeth: the flat face alone mirrors the dark room
  const chamfer = new Mesh(new LatheGeometry([[433, 15], [428, 25], [421, 25], [414, 21], [408, 15]].map(([r, z]) => new Vector2(r!, z!)), q.seg).rotateX(Math.PI / 2), m.chamfer);
  const crown = new Group();
  const crownWheelShape = new Shape(gearPoints(24, 30, 8).map(([x, y]) => new Vector2(x, y)));
  const crownMesh = new Mesh(extrude(crownWheelShape, 40, q), m.polished);
  crownMesh.rotation.y = Math.PI / 2; crownMesh.position.set(478, 0, -46);
  const stem = new Mesh(new CylinderGeometry(7, 7, 80, 16), m.dark); stem.rotation.z = Math.PI / 2; stem.position.set(440, 0, -46);
  crown.add(crownMesh, stem);
  const caseback = new Group();
  m.back.map = blank();
  m.back.bumpMap = blank();
  m.back.bumpScale = 3;
  const backDisc = new Mesh(new CircleGeometry(470, q.seg), m.back);
  backDisc.rotation.y = Math.PI; // faces out of the back; readable once the watch turns over
  backDisc.position.z = -106;
  const backRim = new Mesh(new TorusGeometry(468, 4, 8, q.seg), m.chamfer); // a polished edge, so the back has an outline
  backRim.position.z = -106;
  caseback.add(backDisc, backRim);
  const caseGroup = new Group(); caseGroup.add(kase, bezel, chamfer, crown, caseback);

  // ---------- the movement ----------
  const movement = new Group();
  const plate = new Mesh(new CylinderGeometry(404, 404, 10, q.seg), m.plate);
  m.plate.map = plateTexture(renderer, q.tex / 2);
  plate.rotation.x = Math.PI / 2; plate.position.z = -55;
  // neon edges: the plate's rim and the dial's, thin lines of light
  const neonRing = (r: number, z: number) => { const o = new Mesh(new TorusGeometry(r, 1.6, 6, q.seg), m.neon); o.position.z = z; return o; };
  movement.add(plate, neonRing(406, -49));

  // one group per layer, so the Mechanism stage can fan them out without breaking a mesh
  const slabs = {} as Record<Slab, Group>;
  for (const k of Object.keys(SLAB_Z) as Slab[]) { slabs[k] = new Group(); movement.add(slabs[k]); }

  const wheels = MECHANISM.map((g, i) => {
    const grp = new Group();
    const mesh = wheel(g, i % 2 ? m.frosted : m.polished, q);
    const arbor = new Mesh(new CylinderGeometry(8, 8, 26, 16), m.dark);
    arbor.rotation.x = Math.PI / 2; arbor.position.z = 3;
    grp.add(mesh, arbor);
    grp.position.set(g.x, -g.y, zOf(g.slab!));
    slabs[g.slab!].add(grp);
    return { grp, g, still: STILL_WHEELS.has(g.id) };
  });
  // winding pinion on the stem, meeting the crown wheel
  const windingPinion = new Mesh(new CylinderGeometry(10, 10, 26, 16), m.polished);
  windingPinion.rotation.z = Math.PI / 2; windingPinion.position.set(380, 0, zOf("K") + 2);
  slabs.K.add(windingPinion);

  // bridges: barrel bridge, train bridge, balance cock with its regulator arm
  const bridgeShape = (pts: [number, number][]) => { const s = new Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y))); s.closePath(); return s; };
  const barrelBridge = new Shape(); barrelBridge.absarc(0, 198, 150, deg(200), deg(-20), false); barrelBridge.lineTo(60, 60); barrelBridge.lineTo(-60, 60); barrelBridge.closePath();
  const trainBridge = bridgeShape([[-20, -26], [210, 120], [250, 190], [210, 220], [80, 240], [40, 190], [150, 150], [-26, 26]]);
  const cockShape = new Shape(); cockShape.absarc(BALANCE.x, -BALANCE.y, COCK.r, 0, Math.PI * 2, false);
  const cockArm = bridgeShape(COCK.arm);
  m.bridge.bumpMap = stripes(renderer);
  for (const s of [barrelBridge, trainBridge, cockShape, cockArm]) {
    const b = new Mesh(extrude(s, 6, q, s === barrelBridge || s === cockShape ? q.seg / 2 : q.curve), m.bridge);
    b.position.z = zOf("BR");
    slabs.BR.add(b);
  }
  const regulator = new Mesh(extrude(bridgeShape([[0, -4], [120, -2], [124, 0], [120, 2], [0, 4]]), 3, q), m.dark);
  regulator.position.set(BALANCE.x, -BALANCE.y, zOf("BR") + 8); regulator.rotation.z = deg(160);
  slabs.BR.add(regulator);

  // screws on the bridges: a polished head with a dark slot
  const screwAt: [number, number][] = [[-120, 220], [120, 220], [0, 90], [200, 150], [230, 210], [70, 235], [BALANCE.x - 200, BALANCE.y - 10], [BALANCE.x + 40, BALANCE.y + 40], [-40, 0], [-150, 170]];
  const heads = new InstancedMesh(new CylinderGeometry(10, 10, 5, 20), m.polished, screwAt.length);
  const slots = new InstancedMesh(new BoxGeometry(16, 3, 2), m.dark, screwAt.length);
  const mx = new Matrix4();
  screwAt.forEach(([x, y], i) => {
    mx.makeRotationX(Math.PI / 2).setPosition(x, -y, zOf("BR") + 9); heads.setMatrixAt(i, mx);
    mx.makeRotationZ((i * 37 * Math.PI) / 180).setPosition(x, -y, zOf("BR") + 12); slots.setMatrixAt(i, mx);
  });
  slabs.BR.add(heads, slots);

  // escapement: balance wheel with its hairspring, and the pallet fork
  const balance = new Group();
  balance.add(new Mesh(new TorusGeometry(BALANCE.r, 6, 10, q.seg / 2), m.polished));
  for (let k = 0; k < 3; k++) { const spoke = new Mesh(new BoxGeometry(6, BALANCE.r * 2, 4), m.frosted); spoke.rotation.z = (k * Math.PI) / 3; balance.add(spoke); }
  const spiral: Vector3[] = [];
  for (let a = 0; a < Math.PI * 12; a += 0.12) spiral.push(new Vector3(Math.cos(a) * (10 + a * 1.2), Math.sin(a) * (10 + a * 1.2), 3));
  balance.add(new Line(new BufferGeometry().setFromPoints(spiral), new LineBasicMaterial({ color: "#4b4f52" })));
  balance.position.set(BALANCE.x, -BALANCE.y, zOf("T") + 2);
  slabs.T.add(balance);
  const esc = MECHANISM.find((g) => g.id === "escape")!;
  const pivot = new Vector2((esc.x + BALANCE.x) / 2, -(esc.y + BALANCE.y) / 2);
  const forkShape = new Shape();
  forkShape.moveTo(-70, -5); forkShape.lineTo(70, -5); forkShape.lineTo(70, 5); forkShape.lineTo(8, 5); forkShape.lineTo(0, 40); forkShape.lineTo(-8, 5); forkShape.lineTo(-70, 5); forkShape.closePath();
  const fork = new Mesh(extrude(forkShape, 4, q), m.accent);
  fork.position.set(pivot.x, pivot.y, zOf("T") + 4);
  const forkBase = Math.atan2(-esc.y + BALANCE.y, esc.x - BALANCE.x);
  slabs.T.add(fork);

  // jewels on the arbors (featured projects): centre, third, fourth, escape, balance, pallet
  const jewelAt = [...["centre", "third", "fourth", "escape"].map((id) => { const g = MECHANISM.find((w) => w.id === id)!; return new Vector3(g.x, -g.y, 0); }), new Vector3(BALANCE.x, -BALANCE.y, 0), new Vector3(pivot.x, pivot.y, 0)];
  const jewels = new InstancedMesh(new CylinderGeometry(13, 13, 6, 24), m.jewel, jewelAt.length);
  // polished settings that ride on the jewels' own matrices, so they follow every rise and scale
  const settings = new InstancedMesh(new TorusGeometry(15, 2.5, 8, 32).rotateX(Math.PI / 2), m.setting, jewelAt.length);
  settings.instanceMatrix = jewels.instanceMatrix;
  movement.add(jewels, settings);

  // rotor, behind the plate
  const rotorShape = new Shape();
  rotorShape.absarc(0, 0, 380, 0, Math.PI, false);
  rotorShape.absarc(0, 0, 90, Math.PI, 0, true);
  const rotor = new Mesh(extrude(rotorShape, 8, q, q.seg / 2), m.rotor);
  const rotorPivot = new Group(); rotorPivot.add(rotor); rotorPivot.position.z = -80;
  movement.add(rotorPivot);

  // electronics on the plate: a control chip with pins, and a sensor with an orange eye (static, no glow)
  const [chipDef, sensorDef] = MODULES;
  const chipMesh = new Mesh(new BoxGeometry(chipDef.w, chipDef.h, 6), m.dark); chipMesh.position.set(chipDef.x, -chipDef.y, -47);
  const sensorMesh = new Mesh(new BoxGeometry(sensorDef.w, sensorDef.h, 5), m.dark); sensorMesh.position.set(sensorDef.x, -sensorDef.y, -47.5);
  const eye = new Mesh(new CylinderGeometry(5, 5, 2, 20), m.accent); eye.rotation.x = Math.PI / 2; eye.position.set(sensorDef.x, -sensorDef.y, -44);
  const pins = new InstancedMesh(new BoxGeometry(4, 10, 2), m.polished, 12);
  const pm = new Matrix4();
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    pm.setPosition(chipDef.x - chipDef.w / 2 + 10 + i * ((chipDef.w - 20) / 5), -chipDef.y + s * (chipDef.h / 2 + 4), -49);
    pins.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), pm);
  }
  slabs.P.add(chipMesh, sensorMesh, eye, pins);

  // the battery cell (Run & Debug): a machined coin cell in a clamp, + and − tabs
  const cell = new Group();
  const can = [[0, -16], [84, -16], [90, -10], [90, 12], [86, 16], [0, 16]].map(([r, z]) => new Vector2(r!, z!));
  const cellBody = new Mesh(new LatheGeometry(can, q.seg / 2), m.dark); cellBody.rotation.x = Math.PI / 2;
  // the energy core: the rim and the face glow orange, scaled by glow(k); nothing else on the watch does
  const glowMat = new MeshStandardMaterial({ color: "#2B2E30", emissive: ACCENT, emissiveIntensity: 0.2, metalness: 0.4, roughness: 0.4 });
  const gasket = new Mesh(new TorusGeometry(87, 2.4, 8, q.seg / 2), glowMat); gasket.position.z = -12;
  const topMat = new MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.2, metalness: 0.35, roughness: 0.35 });
  const cellTop = new Mesh(new CircleGeometry(80, q.seg / 2), topMat);
  cellTop.position.z = 16.5;
  const halo = new Mesh(new PlaneGeometry(300, 300), new MeshBasicMaterial({
    map: canvasTexture(renderer, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(241,90,36,0.9)"); r.addColorStop(0.55, "rgba(241,90,36,0.25)"); r.addColorStop(1, "rgba(241,90,36,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); }),
    transparent: true, depthWrite: false, opacity: 0,
  }));
  halo.position.z = -18;
  // 0 = resting in the movement, 1 = raised and facing you: scroll-driven, never a loop
  const glow = (k: number) => { glowMat.emissiveIntensity = topMat.emissiveIntensity = 0.2 + 0.8 * k; (halo.material as MeshBasicMaterial).opacity = 0.6 * k; halo.visible = k > 0.001; };
  glow(0);
  // two clamp jaws at the rim, clear of the engraving
  const clamp = new Group();
  for (const x of [-96, 96]) { const jaw = new Mesh(new BoxGeometry(26, 60, 10), m.bridge); jaw.position.set(x, 0, 14); clamp.add(jaw); }
  const tabPlus = new Mesh(new BoxGeometry(18, 70, 2), m.polished); tabPlus.position.set(110, 0, 18);
  const tabMinus = new Mesh(new BoxGeometry(18, 70, 2), m.dark); tabMinus.position.set(-110, 0, -18);
  cell.add(halo, cellBody, gasket, cellTop, clamp, tabPlus, tabMinus);
  const cellRest = new Vector3(BATTERY.x, -BATTERY.y, -28);
  cell.position.copy(cellRest);
  movement.add(cell);

  // ---------- dial and hands: the layer that lifts first ----------
  const dialGroup = new Group();
  const dial = new Mesh(new CircleGeometry(404, q.seg), new MeshStandardMaterial({ map: dialTexture(renderer, q.tex), metalness: 0, roughness: 1, envMapIntensity: 0.55 }));
  dial.position.z = 2;
  const indices = new InstancedMesh(marker(), m.handSteel, 8);
  let n = 0;
  for (let h = 0; h < 12; h++) {
    if (h % 3 === 0) continue;
    const a = deg(90 - h * 30);
    mx.makeRotationZ(a - Math.PI / 2).setPosition(Math.cos(a) * 386, Math.sin(a) * 386, 2);
    indices.setMatrixAt(n++, mx);
  }
  const hour = new Mesh(leafHand(250, 28, 50, q), m.hand); hour.position.z = 10;
  const minute = new Mesh(leafHand(372, 20, 60, q), m.handSteel); minute.position.z = 14;
  const second = new Group();
  const sBar = new Mesh(new BoxGeometry(4, 490, 2), m.accent); sBar.position.y = 145;
  const sWeight = new Mesh(new CylinderGeometry(15, 15, 3, 32), m.accent); sWeight.rotation.x = Math.PI / 2; sWeight.position.y = -72;
  second.add(sBar, sWeight); second.position.z = 18;
  const cap = new Mesh(new CylinderGeometry(20, 20, 8, 32), m.polished); cap.rotation.x = Math.PI / 2; cap.position.z = 22;
  // the chapter ring, in two arcs (degrees anticlockwise from three): it stops at the LCD frame, which it
  // would otherwise cross in front of the screen, and at the HUD's orange arc, which it would split in two
  const atFrame = Math.asin((HUD.window.y - FRAME - 500) / CHAPTER) / deg(1);
  const chapter = [[-atFrame, 90], [120, 180 + atFrame]].map(([from, to]) => {
    const arc = new Mesh(new TorusGeometry(CHAPTER, 1.5, 8, q.seg / 2, deg(to! - from!)), m.polished);
    arc.position.z = 3; arc.rotation.z = deg(from!);
    return arc;
  });
  const lcdFrame = new Mesh(windowFrame(q), m.polished); lcdFrame.position.z = 2;
  const crystal = new Mesh(dome(q.seg), m.crystal);
  dialGroup.add(dial, indices, ...chapter, lcdFrame, hour, minute, second, cap, neonRing(404, 3), crystal);

  // ---------- Mechanism stage: the watch as a system diagram ----------
  // Each layer gets a thin orange leader and a label on the left, clear of the case; the hobbies are
  // modules round the other side, each turning its own wheel, wired to the movement.
  const boxLine = new LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, toneMapped: false });
  const boxFill = new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const labelMats: MeshBasicMaterial[] = [];
  const labels: Mesh[] = []; // for the test hook that measures them on screen
  const fonts = pageFonts();
  const frame = (w: number, h: number, d: number) => {
    const geo = new BoxGeometry(w, h, d);
    const grp = new Group();
    grp.add(new LineSegments(new EdgesGeometry(geo), boxLine), new Mesh(geo, boxFill));
    return grp;
  };
  const wire = (...pts: [number, number][]) => new Line(new BufferGeometry().setFromPoints(pts.map(([x, y]) => new Vector3(x, y, 0))), boxLine);
  /** The plane hugs its ink, so its box is the label's box; `w` is the width a full 512 px canvas would span. */
  const label = (tag: string, text: string, w: number) => {
    let ink = 512;
    const map = canvasTexture(renderer, 512, (g) => {
      g.textBaseline = "middle";
      g.fillStyle = ACCENT; g.font = `500 30px ${fonts.mono}`; g.fillText(tag, 6, 28);
      const x = tag ? 6 + g.measureText(tag).width + 22 : 6;
      g.fillStyle = INK; g.font = `700 44px ${fonts.sans}`; g.fillText(text, x, 28, 506 - x);
      ink = Math.min(512, Math.ceil(x + g.measureText(text).width) + 6);
    }, 56); // LABEL_H, short: fanned-out layers are barely 37 units apart on screen
    map.repeat.x = ink / 512;
    const mat = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false, map });
    labelMats.push(mat);
    const mesh = new Mesh(new PlaneGeometry((w * ink) / 512, (w * LABEL_H) / LABEL_W), mat);
    labels.push(mesh);
    return mesh;
  };
  const diagram: Group[] = [];
  const names: Object3D[] = []; // every label and leader: too small to read on a phone
  layerLabels().forEach((l) => {
    const grp = new Group();
    grp.position.set(0, -l.y, SLAB_Z[l.slab].z[1] + 4); // just above the layer, or its own wheel hides the leader's end
    const tag = label("", l.label, LABEL_W);
    tag.position.x = LABEL_X - tag.geometry.parameters.width / 2; // right-aligned, against its leader
    grp.add(tag, wire([LABEL_X + 8, 0], [l.target.x, 0], [l.target.x, l.y - l.target.y]));
    names.push(grp);
    slabs[l.slab].add(grp); // rides with its layer as the movement fans out
    diagram.push(grp);
  });
  const hobbies = new Group();
  const hobbyWheels: Mesh[] = [];
  HOBBIES.forEach((h, i) => {
    const grp = new Group(); grp.position.set(HOBBY_X, -h.y, 0);
    const wh = wheel({ id: h.id, teeth: 18, x: 0, y: 0, rotation: 0, dir: 1, period: 1, m: 4 }, m.frosted, q);
    wh.position.z = -3;
    hobbyWheels.push(wh);
    const tag = label(`M${i + 1}`, h.name.toUpperCase(), 240);
    names.push(tag);
    tag.position.set(0, HOBBY_SIZE / 2 + 16, 20); // above the module, clear of the section dial
    // a bus wire from the module's inner face straight across to the case rim
    const rim = Math.sqrt(CASE_R ** 2 - h.y ** 2) - HOBBY_X;
    grp.add(frame(HOBBY_SIZE, HOBBY_SIZE, 40), wh, tag, wire([-HOBBY_SIZE / 2, 0], [rim, 0]));
    hobbies.add(grp);
  });
  movement.add(hobbies);
  diagram.push(hobbies);
  /** 0 = hidden, 1 = the full diagram; `S` turns the hobby wheels (0 holds them still). */
  const modules = (k: number, S: number, named: boolean) => {
    const on = k > 0.001;
    for (const g of diagram) g.visible = on;
    for (const o of names) o.visible = on && named;
    if (!on) return;
    boxLine.opacity = 0.75 * k; boxFill.opacity = 0.04 * k;
    for (const l of labelMats) l.opacity = k;
    hobbies.position.z = 80 * k;
    hobbyWheels.forEach((w, i) => { w.rotation.z = (i % 2 ? 1 : -1) * S * 0.6; });
  };
  modules(0, 0, false);

  root.add(caseGroup, movement, dialGroup);

  // shadows (only used when the renderer has them on)
  for (const o of [dial, hour, minute, sBar, cap, ...wheels.map((w) => w.grp), balance, cell, rotor]) o.traverse((x: Object3D) => { x.castShadow = true; });
  for (const o of [dial, plate, ...slabs.BR.children]) o.receiveShadow = true;
  halo.castShadow = false; // a glow, not an object

  // textures that need the page fonts, painted once the scene is up
  const paintArt = () => {
    const fonts = pageFonts();
    return {
      caseback: (quote: Quote) => {
        // the same art is its relief: the engraving and the dark turned steps sit low
        m.back.map = m.back.bumpMap = canvasTexture(renderer, q.tex, (g) => drawCaseback(g, q.tex, quote, fonts));
      },
      battery: () => {
        topMat.map = topMat.emissiveMap = canvasTexture(renderer, q.tex / 2, (g) => drawBattery(g, q.tex / 2, fonts));
      },
    };
  };

  return { root, caseGroup, dial, bezel, movement, modules, labels, slabs, wheels, balance, fork, forkBase, jewels, jewelAt, rotorPivot, cell, cellRest, glow, dialGroup, hour, minute, second, paintArt };
}
