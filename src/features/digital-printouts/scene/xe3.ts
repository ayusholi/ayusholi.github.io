// The camera itself: a Fujifilm X-E3 with its 35 mm f/1.4, modelled from photographs and built
// from primitives (no model files). One unit is 17.3 mm, so the 121 mm body is 7 wide. Seen from
// the front, the dials and grip are on the left. The lens axis is x = 0, y = 0.
import {
  AdditiveBlending, BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group,
  LatheGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, RepeatWrapping, Scene, Shape,
  ShapeGeometry, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, type Material, type MeshStandardMaterialParameters,
} from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { STOPS, irisBlades } from "../optics";

const TAU = Math.PI * 2;
const PAINT = "#F0EEE7", ORANGE = "#F07A3A"; // engraving paint: white, and Fujifilm's orange "A"

export const SPEEDS = ["A", "4000", "2000", "1000", "500", "250", "180x", "125", "60", "30", "15", "8", "4", "2", "1", "T", "B"];
export const EVS = ["0", "+1", "+2", "+3", "C", "-3", "-2", "-1"];

/** The room it's photographed in: black, with softboxes. Metal and glass are only as good as what they reflect. */
export function studio() {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: "#15171a", side: BackSide })));
  const light = (w: number, h: number, x: number, y: number, z: number, power: number, tint = "#ffffff") => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  light(16, 9, -5, 15, 7, 7, "#fff6ea"); // the key, overhead
  light(3, 18, -16, 3, 8, 9, "#fff8f0"); // a tall strip on the left
  light(2, 16, 17, 2, 4, 7, "#eaf0f6"); // a cooler one on the right
  light(16, 9, 5, 4, 19, 1.7); // low fill from behind the viewer
  light(18, 4, 0, -14, 8, 0.8, "#cfd6dc"); // the table's bounce
  return s;
}

const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Rounded rectangle, w × d, centred: the camera's outline from above. */
const rounded = (w: number, h: number, r: number) => {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.absarc(x - r, y - r, r, 0, TAU / 4, false); s.absarc(r - x, y - r, r, TAU / 4, TAU / 2, false);
  s.absarc(r - x, r - y, r, TAU / 2, TAU * 0.75, false); s.absarc(x - r, r - y, r, TAU * 0.75, TAU, false);
  s.closePath();
  return s;
};

/** A cylinder whose wall is cut into n ribs: real edges, so they catch the light as it turns. */
const ribbed = (r: number, h: number, n: number, depth: number) => {
  const g = new CylinderGeometry(r, r, h, n * 4, 1, true), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const k = (i % (n * 4 + 1)) % 4 < 2 ? 1 : 1 - depth / r;
    p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k);
  }
  const creased = toCreasedNormals(g, 0.3);
  g.dispose();
  return creased;
};

export function buildCamera(lite: boolean) {
  const seg = lite ? 64 : 128;
  // every material goes through here with a map (plain white if it has none), so they share a few shaders instead of
  // compiling one each: shaders are most of the wait before the camera appears
  const white = paint(1, 1, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 1, 1); });
  const std = (p: MeshStandardMaterialParameters) => new MeshStandardMaterial({ map: white, ...p });
  const sans = getComputedStyle(document.body).fontFamily;
  const font = (weight: number, px: number) => `${weight} ${px}px ${sans}`;

  // pebbled leatherette: a height map of overlapping grains, tiling both ways
  const grain = paint(512, 512, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const x = Math.random() * 512, y = Math.random() * 512, r = 5 + Math.random() * 6, a = Math.random() * 3, v = 110 + Math.random() * 130;
      for (const [dx, dy] of [[0, 0], [-512, 0], [0, -512], [-512, -512]] as const) {
        const f = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        f.addColorStop(0, `rgba(${v},${v},${v},1)`); f.addColorStop(0.7, `rgba(${v * 0.8},${v * 0.8},${v * 0.8},.9)`); f.addColorStop(1, "rgba(0,0,0,.75)");
        g.fillStyle = f; g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.72, a, 0, TAU); g.fill();
      }
    }
  });
  grain.wrapS = grain.wrapT = RepeatWrapping;
  grain.repeat.set(1.5, 1.5);

  const silver = std({ color: "#bec1c3", metalness: 0.9, roughness: 0.36 }); // satin-painted magnesium
  const machined = std({ color: "#d3d5d6", metalness: 1, roughness: 0.24 });
  const leather = std({ color: "#26272a", roughness: 0.58, bumpMap: grain, bumpScale: 0.9 });
  const black = std({ color: "#2b2d30", metalness: 0.6, roughness: 0.36 }); // the lens barrel
  const rubber = std({ color: "#141516", roughness: 0.7 });
  const matt = std({ color: "#060607", roughness: 0.85 }); // baffles inside the lens
  const blade = std({ color: "#4a4d51", metalness: 0.6, roughness: 0.5 });

  const root = new Group(), cam = new Group();
  root.add(cam);
  const add = <T extends Mesh>(m: T, x: number, y: number, z: number, to: Group = cam) => { m.position.set(x, y, z); to.add(m); return m; };
  const box = (w: number, h: number, d: number, m: Material) => new Mesh(new BoxGeometry(w, h, d), m);
  const disc = (r: number, h: number, m: Material, r2 = r) => new Mesh(new CylinderGeometry(r, r2, h, 40), m);
  /** A slab with softened edges, extruded along +z (or stood up along +y). */
  const slab = (s: Shape, depth: number, bevel: number, m: Material, up = false) => {
    const raw: BufferGeometry = new ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: lite ? 2 : 5, curveSegments: lite ? 10 : 24 });
    raw.translate(0, 0, bevel);
    if (up) raw.rotateX(-Math.PI / 2);
    const g = toCreasedNormals(raw, 0.6);
    raw.dispose();
    return new Mesh(g, m);
  };
  /** Flat lettering laid on a surface. */
  const decal = (w: number, h: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void) => {
    const W = Math.round(w * 400), H = Math.round(h * 400);
    const m = new Mesh(new PlaneGeometry(w, h), std({ map: paint(W, H, (g) => { g.textAlign = "center"; g.textBaseline = "middle"; draw(g, W, H); }), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.userData.flat = true;
    return m;
  };
  /** Deck lettering reads from behind the camera, where the photographer is. */
  const onDeck = (m: Mesh, x: number, y: number, z: number) => { m.rotation.set(-Math.PI / 2, 0, Math.PI); return add(m, x, y, z); };

  // ---------- body: leatherette under a satin silver top plate, whose middle stands a step proud of the dials ----------
  const BX = -0.35, D = 1.85, CZ = -D / 2, SPLIT = 0.98, DECK = 1.82, HIGH = 1.93; // the mount sits right of the body's middle
  add(slab(rounded(6.98, D - 0.02, 0.62), 2.96, 0.05, leather, true), BX, -1.98, CZ);
  add(slab(rounded(6.9, D - 0.1, 0.6), 0.1, 0.03, rubber, true), BX, -2.05, CZ); // base plate
  add(slab(rounded(7.02, D + 0.02, 0.63), DECK - SPLIT, 0.07, silver, true), BX, SPLIT, CZ);
  add(slab(rounded(4.42, D + 0.02, 0.63), HIGH - SPLIT, 0.07, silver, true), 0.95, SPLIT, CZ);
  add(slab(rounded(1.5, 0.5, 0.12), 0.8, 0.08, rubber, true), 2.2, 1.18, -D - 0.12); // the finder's eyepiece, behind
  // the grip: a shallow leather-covered swell with a slanted inner edge
  const g0 = new Shape();
  g0.moveTo(-3.62, 0.72); g0.lineTo(-2.42, 0.72); g0.quadraticCurveTo(-2.22, 0.72, -2.18, 0.5); g0.lineTo(-1.98, -1.5); g0.quadraticCurveTo(-1.96, -1.86, -2.3, -1.86);
  g0.lineTo(-3.3, -1.86); g0.quadraticCurveTo(-3.68, -1.86, -3.68, -1.5); g0.lineTo(-3.72, 0.6); g0.quadraticCurveTo(-3.72, 0.72, -3.62, 0.72);
  add(slab(g0, 0.5, 0.17, leather), 0, 0, -0.2);

  // ---------- top deck ----------
  const spun = (g: CanvasRenderingContext2D, n: number) => { // turned metal: fine concentric tool marks
    g.fillStyle = "#c3c6c8"; g.fillRect(0, 0, n, n);
    for (let r = 2; r < n / 2; r += 2) { g.strokeStyle = `rgba(${r % 4 ? 255 : 90},${r % 4 ? 255 : 95},${r % 4 ? 255 : 100},.16)`; g.beginPath(); g.arc(n / 2, n / 2, r, 0, TAU); g.stroke(); }
  };
  /** A machined dial: ribbed edge, engraved face with black figures (and an orange A). */
  const dial = (x: number, z: number, r: number, h: number, y: number, labels: string[], px: number) => {
    const d = new Group(), n = 1024;
    const face = paint(n, n, (g) => {
      spun(g, n);
      g.textAlign = "right"; g.textBaseline = "middle"; g.font = font(700, px);
      labels.forEach((l, i) => {
        g.save(); g.translate(n / 2, n / 2); g.rotate((i / labels.length) * TAU - TAU / 4);
        g.fillStyle = l === "A" ? "#D8481C" : "#17181a"; g.fillText(l, n * 0.455, 0); g.restore();
      });
    });
    const wall = new Mesh(ribbed(r, h - 0.05, lite ? 48 : 84, 0.022), machined); wall.position.y = (h - 0.05) / 2;
    const lip = new Mesh(new CylinderGeometry(r - 0.045, r - 0.012, 0.05, seg), machined); lip.position.y = h - 0.025;
    const top = new Mesh(new CircleGeometry(r - 0.045, seg), std({ map: face, metalness: 0.75, roughness: 0.34 }));
    top.rotation.x = -Math.PI / 2; top.position.y = h + 0.001;
    d.add(wall, lip, top); d.position.set(x, y, z); cam.add(d);
    return d;
  };
  const ev = dial(-3.2, -1.2, 0.5, 0.26, DECK, EVS, 120);
  const shutter = dial(-1.5, -1.0, 0.66, 0.3, DECK, SPEEDS, 84);
  add(disc(0.72, 0.05, machined), -1.5, DECK + 0.025, -1.0); // the AUTO lever's collar, and the lever
  const auto = box(0.3, 0.1, 0.17, machined); auto.rotation.y = 0.5; add(auto, -2.16, DECK + 0.07, -1.32);
  // shutter release: the power switch turns round it, and the button takes a threaded cable
  add(disc(0.36, 0.15, machined, 0.38), -2.46, DECK + 0.075, -0.52);
  add(box(0.2, 0.13, 0.26, machined), -2.46, DECK + 0.075, -0.22);
  const release = new Group(); release.position.set(-2.46, DECK + 0.15, -0.52); cam.add(release);
  add(disc(0.23, 0.14, machined, 0.25), 0, 0.07, 0, release);
  add(disc(0.075, 0.005, rubber), 0, 0.142, 0, release);
  const ring = new Mesh(new TorusGeometry(0.09, 0.018, 8, 32), machined); ring.rotation.x = Math.PI / 2; add(ring, 0, 0.142, 0, release);
  add(disc(0.14, 0.05, machined), -3.28, DECK + 0.02, -0.42); // Fn
  onDeck(decal(0.5, 0.14, (g, W, H) => { g.fillStyle = "#17181a"; g.font = font(700, H * 0.75); g.fillText("ON OFF", W / 2, H / 2); }), -2.46, DECK + 0.004, -0.98);
  onDeck(decal(1.5, 0.26, (g, W, H) => { g.fillStyle = "#17181a"; g.font = font(900, H * 0.8); g.fillText("AYUSH OLI", W / 2, H / 2, W); }), 2.15, HIGH + 0.004, -0.95);
  // hot shoe: a black well with contacts between two folded rails
  const SX = 0.3, SZ = -1.02;
  add(box(0.98, 0.03, 0.96, rubber), SX, HIGH + 0.012, SZ);
  for (const s of [-1, 1]) { add(box(0.07, 0.17, 0.96, machined), SX + s * 0.52, HIGH + 0.085, SZ); add(box(0.2, 0.045, 0.96, machined), SX + s * 0.45, HIGH + 0.165, SZ); }

  // ---------- a small flip-up flash, folded over the shoe until it's asked for ----------
  const flash = new Group(); flash.position.set(SX, HIGH + 0.04, SZ);
  add(box(0.66, 0.22, 0.84, rubber), 0, 0.11, 0, flash);
  const head = new Group(); head.position.set(0, 0.24, -0.18); flash.add(head); // hinged at the back
  add(slab(rounded(1.36, 0.98, 0.12), 0.32, 0.05, black, true), 0, 0, 0.32, head);
  const diffuser = std({ color: "#e4e3dc", roughness: 0.35, emissive: "#ffffff", emissiveIntensity: 0 });
  const panel = new Mesh(new PlaneGeometry(1.08, 0.5), diffuser); panel.rotation.x = Math.PI / 2; add(panel, 0, -0.004, 0.47, head);
  const fresnel = std({ color: "#a9a9a4", roughness: 0.4 });
  for (let i = 0; i < 7; i++) add(box(1.08, 0.008, 0.012, fresnel), 0, -0.008, 0.26 + i * 0.07, head);
  const flashLight = new PointLight("#ffffff", 0, 14); add(flashLight as unknown as Mesh, 0, -0.9, 0.6, head);
  cam.add(flash);

  // ---------- front ----------
  // AF-assist lamp, set in the top plate just left of the lens
  const lampRim = new Mesh(new TorusGeometry(0.115, 0.022, 10, 36), machined); add(lampRim, -0.95, 1.42, 0.012);
  const lamp = disc(0.11, 0.03, std({ color: "#2a2115", roughness: 0.08 })); lamp.rotation.x = Math.PI / 2; add(lamp, -0.95, 1.42, 0.002);
  add(decal(1.4, 0.26, (g, W, H) => { g.fillStyle = "#1b1c1e"; g.font = font(900, H * 0.92); g.fillText("FUJIFILM", W / 2, H * 0.54, W); }), 1.86, 1.42, 0.013);
  // front command dial, tucked under the top plate
  const cmd = new Mesh(ribbed(0.34, 0.15, 44, 0.03), machined); add(cmd, -2.62, 0.89, -0.2);
  // the S/C/M focus selector, lower right of the mount; the lens release, lower left
  const mcs = new Group(); mcs.position.set(2.0, -1.12, 0); mcs.rotation.x = Math.PI / 2; cam.add(mcs);
  add(disc(0.36, 0.05, rubber), 0, 0.025, 0, mcs); add(disc(0.26, 0.1, black), 0, 0.07, 0, mcs); add(box(0.13, 0.1, 0.5, black), 0, 0.15, 0, mcs);
  add(box(0.03, 0.01, 0.14, std({ color: PAINT })), 0, 0.203, -0.16, mcs);
  add(decal(0.8, 0.2, (g, W, H) => { g.fillStyle = PAINT; g.font = font(600, H * 0.8); ["S", "C", "M"].forEach((l, i) => g.fillText(l, W * (0.2 + i * 0.3), H * (i === 1 ? 0.42 : 0.6))); }), 2.0, -0.66, 0.02);
  const unlock = disc(0.17, 0.12, black); unlock.rotation.x = Math.PI / 2; add(unlock, -1.42, -1.42, 0.05);
  for (const s of [-1, 1]) { // strap eyelets
    const post = disc(0.09, 0.14, machined); post.rotation.z = Math.PI / 2; add(post, BX + s * 3.55, 1.3, -0.72);
    const eye = new Mesh(new TorusGeometry(0.13, 0.04, 12, 32), machined); add(eye, BX + s * 3.7, 1.27, -0.72);
  }

  // ---------- lens: turned on a lathe from the mount out, ribs cut into the grips ----------
  const lens = new Group(); cam.add(lens);
  const turned = (pts: [number, number][], m: Material) => { const o = new Mesh(toCreasedNormals(new LatheGeometry(pts.map(([r, z]) => new Vector2(r, z)), seg), 0.5), m); o.rotation.x = Math.PI / 2; lens.add(o); return o; };
  turned([[1.78, 0], [1.78, 0.05], [1.74, 0.09], [1.5, 0.09]], machined); // the bayonet
  turned([[1.52, 0.05], [1.52, 0.34], [1.57, 0.38], [1.57, 0.42]], black);
  turned([[1.57, 0.86], [1.6, 0.88], [1.6, 1.02], [1.53, 1.04]], black);
  turned([[1.53, 1.96], [1.6, 1.98], [1.6, 2.02]], black);
  turned([[1.605, 2.02], [1.605, 2.06]], machined); // one bright line round the nose
  turned([[1.6, 2.06], [1.6, 2.3], [1.57, 2.35], [1.5, 2.36], [1.47, 2.33], [1.47, 2.24]], black);
  /** A ring engraved with a scale, the figures twice round so some always face you; canvas in the ring's own proportions. */
  const scaleRing = (r: number, width: number, z: number, labels: readonly string[]) => {
    const h = 160, w = Math.min(8192, Math.round((h * TAU * r) / width));
    const map = paint(w, h, (g) => {
      g.fillStyle = "#101112"; g.fillRect(0, 0, w, h);
      g.font = font(700, h * 0.46); g.textAlign = "center"; g.textBaseline = "middle";
      const n = labels.length * 2;
      for (let i = 0; i < n; i++) {
        const x = (w * (i + 0.5)) / n, l = labels[i % labels.length]!;
        g.fillStyle = l === "A" ? ORANGE : PAINT; g.fillText(l, x, h * 0.6); g.fillRect(x - 2, h * 0.08, 4, h * 0.18);
      }
    });
    const m = new Mesh(new CylinderGeometry(r, r, width, seg, 1, true), std({ map, metalness: 0.4, roughness: 0.4 }));
    m.rotation.x = Math.PI / 2; m.position.z = z; lens.add(m);
    return m;
  };
  const grip = (r: number, width: number, z: number, n: number) => { const m = new Mesh(ribbed(r, width, n, 0.045), black); m.rotation.x = Math.PI / 2; m.position.z = z; lens.add(m); return m; };
  const apRing = scaleRing(1.585, 0.3, 0.57, ["A", ...STOPS.map(String)]);
  const apGrip = grip(1.63, 0.15, 0.79, lite ? 60 : 96);
  const focusRing = grip(1.625, 0.92, 1.5, lite ? 72 : 120);

  // the name ring: a shallow cone falling in towards the glass
  const N = { r0: 1.06, r1: 1.47 };
  const nameMap = paint(4096, 256, (g) => {
    g.fillStyle = "#0c0d0e"; g.fillRect(0, 0, 4096, 256);
    g.textBaseline = "middle"; g.textAlign = "center"; g.fillStyle = PAINT; g.font = font(600, 104);
    /** Letter by letter, centred on u, so the tracking stays even round the ring. */
    const run = (parts: [string, string][], u: number, flip: boolean) => {
      const gap = 15, all = parts.flatMap(([t, c]) => [...t].map((l) => [l, c] as const));
      const widths = all.map(([l]) => g.measureText(l).width + gap);
      let x = 4096 * u + ((flip ? 1 : -1) * widths.reduce((a, b) => a + b, 0)) / 2;
      all.forEach(([l, c], i) => {
        const half = widths[i]! / 2; x += flip ? -half : half;
        g.save(); g.translate(x, 128); if (flip) g.rotate(Math.PI); g.fillStyle = c; g.fillText(l, 0, 0); g.restore();
        x += flip ? -half : half;
      });
    };
    run([["AYUSH OLI", PAINT]], 0.25, false);
    run([["XF", ORANGE], [" 35mm 1:1.4 R  Ø52", PAINT]], 0.75, true);
  });
  const nameGeo = new LatheGeometry([new Vector2(N.r1, 2.26), new Vector2(N.r0, 2.1)], seg);
  nameGeo.rotateX(Math.PI / 2);
  // the lathe starts at the bottom and runs anticlockwise; turn u so 0.25 is the top, reading clockwise, and v so 0 is the inner edge
  const nuv = nameGeo.attributes.uv!;
  for (let i = 0; i < nuv.count; i++) nuv.setXY(i, 0.75 - nuv.getX(i), 1 - nuv.getY(i));
  const name = new Mesh(nameGeo, std({ map: nameMap, roughness: 0.5, metalness: 0.2 }));
  nameMap.wrapS = RepeatWrapping;
  lens.add(name);

  // down the barrel: stepped matt baffles, the iris, and coated elements that only add reflections
  turned([[1.06, 2.1], [1.0, 2.02], [1.0, 1.9], [0.95, 1.9], [0.95, 1.78], [0.9, 1.78], [0.9, 0.9]], matt);
  const back = new Mesh(new CircleGeometry(0.95, seg), std({ color: "#000000", roughness: 1 })); back.position.z = 0.9; lens.add(back);
  /** A lens element: a spherical cap of radius r bulging by `sag`, tinted by its coating. */
  const element = (r: number, sag: number, z: number, tint: string, strength: number) => {
    const R = (r * r + sag * sag) / (2 * sag);
    const m = new Mesh(new SphereGeometry(R, seg, 24, 0, TAU, 0, Math.asin(r / R)), std({
      // a faint tinted mirror: metal's colour is its reflection, so this is glass's 10% in the coating's hue
      color: new Color(tint).multiplyScalar(0.1 * strength), metalness: 1, roughness: 0.02, blending: AdditiveBlending, transparent: true, depthWrite: false,
    }));
    m.rotation.x = Math.PI / 2; m.position.z = z + sag - R; m.userData.flat = true; lens.add(m);
    return m;
  };
  element(0.8, 0.1, 1.25, "#ffc49a", 0.8);
  element(0.88, 0.42, 1.55, "#a99be8", 0.7);
  element(1.0, 0.24, 1.92, "#a8dccb", 0.8);
  const irisGroup = new Group(); irisGroup.position.z = 1.52; lens.add(irisGroup);
  const blades = Array.from({ length: 7 }, (_, i) => { const m = new Mesh<ShapeGeometry, Material>(new ShapeGeometry(new Shape()), blade); m.position.z = i * 0.002; irisGroup.add(m); return m; });

  // the blades at 49 openings, each built once on first use and then reused while you scroll
  const STEPS = 48, cache = new Map<number, ShapeGeometry[]>();
  let lastStep = -1;
  const setIris = (open: number) => {
    const k = Math.round(Math.min(1, Math.max(0, open)) * STEPS);
    if (k === lastStep) return;
    lastStep = k;
    if (!cache.has(k)) cache.set(k, irisBlades(7, 0.12 + (0.88 * k) / STEPS).map((pts) => new ShapeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x * 0.9, -y * 0.9))))));
    cache.get(k)!.forEach((g, i) => { blades[i]!.geometry = g; });
  };
  const disposeIris = () => { for (const gs of cache.values()) for (const g of gs) g.dispose(); };

  cam.traverse((o) => { if (o instanceof Mesh && !o.userData.flat) o.castShadow = o.receiveShadow = true; });
  return { root, setIris, disposeIris, focusRing, apRing, apGrip, shutter, ev, cmd, release, flash, head, diffuser, flashLight, grain };
}
