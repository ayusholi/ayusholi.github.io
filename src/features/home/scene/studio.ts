import { BackSide, BoxGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from "three";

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
