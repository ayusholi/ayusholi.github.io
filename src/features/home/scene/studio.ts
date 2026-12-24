import { BackSide, BoxGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from "three";

/** The room it's photographed in: dim grey, lit evenly, so matte surfaces take no streaks. */
export function studio() {
  const s = new Scene();
  s.add(new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: "#2b2d2e", side: BackSide })));
  const light = (w: number, h: number, x: number, y: number, z: number, power: number, tint = "#ffffff") => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  light(34, 26, -2, 18, 6, 2.6, "#f6f8fa"); // one ceiling of even light
  light(14, 24, -18, 3, 6, 1.1, "#f0f3f6"); // a fill from the left, so the sides don't go flat
  return s;
}
