import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const colors = [0xf5488d, 0x8742f6, 0x09cbcb];
export function lightStage(scene: T.Scene) {
  const front = new T.DirectionalLight(0xfff6e5, 2.26);
  front.position.set(-3, 6, 4);
  const rim = new T.DirectionalLight(0xffe5ff, 3.4);
  rim.position.set(3, 4, -4);
  const fill = new T.DirectionalLight(0xeadbff, 0.84);
  fill.position.set(2, 1, 4);
  scene.add(front, rim, fill, new T.HemisphereLight(0xfffbff, 0xffc6e6, 1.57));
}

export function chest(index: number) {
  const root = new T.Group(),
    lid = new T.Group();
  root.add(lid);
  lid.position.set(0, 0.028, -0.575);
  const body = colors[index],
    gold = 0xffb723,
    lemon = 0xffe059;
  const dark = [0xb20d58, 0x4c11b4, 0x007592][index];
  function shiny(hex: number) {
    return new T.MeshPhongMaterial({
      color: hex,
      shininess: 46,
      specular: 0x624753,
    });
  }
  function block(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r: number,
    c: number
  ) {
    const mesh = new T.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), shiny(c));
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function gem(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    c: number
  ) {
    const bead = new T.Mesh(new T.SphereGeometry(r, 16, 12), shiny(c));
    bead.position.set(x, y, z);
    parent.add(bead);
  }
  // A hollow chest with a hinge at the back, so the prize can rise through the rim.
  block(root, 0, -0.69, 0, 1.89, 0.22, 1.27, 0.1, gold);
  block(root, 0, -0.55, 0, 1.74, 0.09, 1.16, 0.04, 0x33145e);
  for (const dir of [-1, 1]) {
    block(root, 0, -0.31, dir * 0.51, 1.78, 0.68, 0.19, 0.07, body);
    block(root, dir * 0.794, -0.31, 0, 0.19, 0.68, 1.12, 0.07, dark);
    block(root, dir * 0.721, -0.335, 0, 0.204, 0.69, 1.257, 0.075, gold);
    block(root, dir * 0.721, 0.018, 0, 0.22, 0.106, 1.26, 0.04, lemon);
    block(root, 0, -0.015, dir * 0.573, 1.84, 0.123, 0.126, 0.05, lemon);
    gem(root, dir * 0.721, -0.46, 0.64, 0.052, lemon);
    block(
      root,
      dir * 0.465,
      -0.315,
      0.608,
      0.13,
      0.13,
      0.045,
      0.023,
      lemon
    ).rotation.z = Math.PI / 4;
  }
  block(lid, 0, 0.395, 0.575, 1.82, 0.762, 1.24, 0.31, body);
  block(lid, 0, 0.163, 0.575, 1.838, 0.26, 1.247, 0.086, body);
  for (const dir of [-1, 1]) {
    block(lid, dir * 0.711, 0.396, 0.575, 0.221, 0.802, 1.29, 0.109, gold);
    block(lid, dir * 0.711, 0.25, 0.575, 0.221, 0.39, 1.285, 0.064, gold);
    gem(lid, dir * 0.711, 0.279, 1.223, 0.055, lemon);
  }
  block(lid, 0, 0.095, 0.575, 1.92, 0.15, 1.35, 0.068, gold);
  block(lid, 0, 0.006, 0.575, 1.724, 0.057, 1.101, 0.026, 0x572375);
  // Tufted velvet panel on the underside of the open lid.
  block(lid, 0, -0.026, 0.575, 1.57, 0.095, 0.944, 0.047, dark);
  for (const x of [-0.52, 0, 0.52]) {
    for (const z of [0.35, 0.8]) gem(lid, x, -0.07, z, 0.043, gold);
  }
  // Rounded star-shaped seal and a recessed question mark.
  const shape = new T.Shape();
  const vertices = Array.from({ length: 10 }, (_, i) =>
    new T.Vector2(
      Math.sin((i * Math.PI) / 5),
      Math.cos((i * Math.PI) / 5)
    ).multiplyScalar(i % 2 ? 0.265 : 0.427)
  );
  for (let i = 0; i < 10; i++) {
    const v = vertices[i];
    const prev = v.clone().lerp(vertices[(i + 9) % 10], 0.25);
    const next = v.clone().lerp(vertices[(i + 1) % 10], 0.25);
    if (!i) shape.moveTo(prev.x, prev.y);
    else shape.lineTo(prev.x, prev.y);
    shape.quadraticCurveTo(v.x, v.y, next.x, next.y);
  }
  shape.closePath();
  const badge = new T.Mesh(
    new T.ExtrudeGeometry(shape, {
      depth: 0.079,
      bevelThickness: 0.04,
      bevelSize: 0.048,
      bevelSegments: 5,
      curveSegments: 6,
    }),
    shiny(lemon)
  );
  badge.position.set(0, 0.053, 1.229);
  lid.add(badge);
  const curve = new T.CatmullRomCurve3(
    [
      [-0.098, 0.15],
      [0, 0.209],
      [0.099, 0.132],
      [0.014, 0.04],
      [0.014, 0.012],
    ].map(([x, y]) => new T.Vector3(x, y, 1.358))
  );
  lid.add(
    new T.Mesh(new T.TubeGeometry(curve, 24, 0.037, 9, false), shiny(0x762876))
  );
  gem(lid, -0.098, 0.15, 1.358, 0.037, 0x762876);
  gem(lid, 0.014, -0.089, 1.36, 0.043, 0x762876);
  return { root, lid };
}
