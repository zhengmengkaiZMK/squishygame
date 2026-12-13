import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { RareToy } from './catalog';
import { chest } from './chest';

type Point = [number, number, number];
const pi = Math.PI;
const gold = 0xffb52a,
  satin = 0xffd853,
  ruby = 0xc51134,
  pine = 0x008159;
// Batch the stationary pieces of each half, keeping the lid free to animate.
class Parts {
  private parts: T.BufferGeometry[] = [];
  add(geo: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
    geo.translate(x, y, z);
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute('uv');
    const c = new T.Color(color);
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    this.parts.push(g);
    return g;
  }
  bead(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number
  ) {
    this.add(new T.SphereGeometry(1, 20, 12).scale(w, h, d), color, x, y, z);
  }
  block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    r = 0.044
  ) {
    this.add(new RoundedBoxGeometry(w, h, d, 2, r), color, x, y, z);
  }
  tube(points: Point[], radius: number, color: number) {
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(...p))
    );
    this.add(
      new T.TubeGeometry(curve, Math.max(6, points.length * 5), radius, 8),
      color
    );
  }
  mesh(gloss: number) {
    const geometry = mergeGeometries(this.parts);
    for (const part of this.parts) part.dispose();
    return new T.Mesh(
      geometry,
      new T.MeshPhongMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        shininess: gloss,
        specular: gloss > 20 ? 0x523c29 : 0x251809,
      })
    );
  }
}
function assemble(base: Parts, top: Parts, gloss: number) {
  const root = new T.Group(),
    lid = new T.Group();
  root.add(base.mesh(gloss), lid);
  lid.add(top.mesh(gloss));
  return { root, lid };
}

function steamer() {
  const base = new Parts(),
    top = new Parts();
  const honey = 0xdaa05c,
    straw = 0xffcc84,
    toast = 0xae642e;
  // Turned bamboo walls, raised rims and a recessed liner.
  function band(parts: Parts, r: number, y: number, h: number, color: number) {
    const bevel = Math.min(0.018, h * 0.4);
    const profile = [
      [r - 0.075, y],
      [r - 0.018, y],
      [r, y + bevel],
      [r, y + h - bevel],
      [r - 0.016, y + h],
      [r - 0.063, y + h],
      [r - 0.075, y + h - bevel],
      [r - 0.075, y],
    ];
    parts.add(
      new T.LatheGeometry(
        profile.map(([x, y]) => new T.Vector2(x, y)),
        80
      ),
      color
    );
  }
  band(base, 1.024, -0.684, 0.706, honey);
  band(base, 1.036, -0.668, 0.065, toast);
  band(base, 1.035, -0.61, 0.054, straw);
  band(base, 1.033, -0.075, 0.083, straw);
  band(base, 0.958, -0.62, 0.62, toast);
  base.add(new T.CylinderGeometry(0.968, 0.966, 0.095, 80), toast, 0, -0.63);
  base.add(new T.CylinderGeometry(0.886, 0.886, 0.06, 80), 0xffe8b8, 0, -0.558);
  for (const [y, c] of [
    [-0.518, 0xe3a663],
    [-0.499, 0xe6ac6a],
    [-0.16, 0xc08546],
    [-0.144, 0xf3b671],
  ])
    band(base, 1.026, y, 0.009, c);
  band(top, 1.057, 0.015, 0.282, 0xeab06a);
  band(top, 1.062, 0.012, 0.048, toast);
  band(top, 1.064, 0.06, 0.045, 0xffd28e);
  band(top, 1.065, 0.255, 0.065, straw);
  // Each strip follows a dome. Alternate the arch at crossings for an
  // over-under weave, with a darker bamboo core visible through the gaps.
  const core = Array.from({ length: 17 }, (_, i) => {
    const r = 1.012 * (1 - i / 16);
    return new T.Vector2(r, 0.488 - 0.239 * r * r);
  });
  top.add(new T.LatheGeometry(core, 80), toast);
  const pitch = 0.18;
  for (const axis of [0, 1])
    for (let row = -5; row <= 5; row++) {
      const strip = new T.PlaneGeometry(1, 1, 84, 6);
      const pos = strip.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const v = pos.getY(i) * 0.963;
        const across = (row + v) * pitch;
        const along =
          pos.getX(i) * 2 * Math.sqrt(Math.max(0, 1.003 - across * across));
        const radius2 = across * across + along * along;
        const rise = 0.028 * Math.cos(pi * (along / pitch + row + axis));
        const y = 0.288 + 0.239 * (1 - radius2) + rise - 0.026 * v * v;
        pos.setXYZ(i, along, y, across);
      }
      strip.rotateY((axis * pi) / 2 + 0.42);
      strip.computeVertexNormals();
      top.add(
        strip,
        [0xeaae63, 0xf1bf76, 0xffd18c, 0xfac47b][(row + 6 + axis * 3) % 4]
      );
    }
  // Flat bent handle with two darker end bindings.
  const handle = new T.PlaneGeometry(1, 1, 42, 5),
    pos = handle.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) * pi;
    pos.setXYZ(
      i,
      0.29 * Math.sin(a),
      0.495 + 0.204 * Math.cos(a),
      pos.getY(i) * 0.185
    );
  }
  handle.computeVertexNormals();
  top.add(handle, 0xf9b668);
  for (const z of [-0.093, 0.093])
    top.tube(
      [
        [-0.29, 0.49, z],
        [-0.218, 0.632, z],
        [0, 0.7, z],
        [0.218, 0.632, z],
        [0.29, 0.49, z],
      ],
      0.014,
      0xbf7432
    );
  for (const side of [-1, 1])
    top.block(0.285 * side, 0.518, 0, 0.095, 0.078, 0.215, toast);
  // A red paper seal with a little pleated bun on the front.
  base.bead(0, -0.316, 1.01, 0.241, 0.241, 0.034, 0x9a3e1f);
  base.bead(0, -0.316, 1.033, 0.221, 0.221, 0.027, ruby);
  base.add(new T.TorusGeometry(0.198, 0.009, 6, 48), gold, 0, -0.316, 1.052);
  base.bead(0, -0.337, 1.06, 0.131, 0.093, 0.022, 0xffedb7);
  for (const side of [-1, 0, 1])
    base.bead(0.043 * side, -0.269, 1.061, 0.039, 0.05, 0.02, 0xffedb7);
  for (const x of [-0.054, 0.054])
    base.bead(x, -0.338, 1.083, 0.014, 0.019, 0.009, 0x6b2918);
  base.tube(
    [
      [-0.024, -0.353, 1.083],
      [0, -0.371, 1.084],
      [0.024, -0.353, 1.083],
    ],
    0.009,
    0x6b2918
  );
  return assemble(base, top, 11);
}

function christmas() {
  const base = new Parts(),
    top = new Parts();
  // Open box, velvet lining and crossed gold ribbon.
  base.block(0, -0.655, 0, 1.56, 0.13, 1.38, 0x005d43);
  base.block(0, -0.566, 0, 1.42, 0.065, 1.23, 0x64112b);
  for (const s of [-1, 1]) {
    base.block(0, -0.264, 0.637 * s, 1.56, 0.853, 0.11, pine);
    base.block(0.72 * s, -0.264, 0, 0.12, 0.853, 1.25, 0x006444);
    base.block(0, -0.274, 0.7 * s, 0.255, 0.868, 0.033, satin);
    base.block(0.79 * s, -0.274, 0, 0.033, 0.868, 0.253, gold);
    for (const edge of [-1, 1])
      base.block(edge * 0.104, -0.274, 0.717 * s, 0.016, 0.852, 0.005, gold);
    base.block(0, -0.638, 0.699 * s, 1.51, 0.037, 0.012, gold);
  }
  // Snowflakes set into the wrapping paper.
  function snow(x: number, y: number, r: number) {
    for (let j = 0; j < 6; j++) {
      const a = (j * pi) / 3;
      const point = (u: number, v: number): Point => [
        x + r * (u * Math.cos(a) - v * Math.sin(a)),
        y + r * (u * Math.sin(a) + v * Math.cos(a)),
        0.697,
      ];
      base.tube([point(0, 0), point(1, 0)], 0.012, 0xfff8cf);
      base.tube(
        [point(0.81, -0.23), point(0.575, 0), point(0.81, 0.23)],
        0.011,
        0xfff8cf
      );
    }
  }
  for (const s of [-1, 1]) {
    snow(s * 0.459, -0.293, 0.176);
    for (const [x, y] of [
      [0.24, -0.11],
      [0.675, -0.42],
      [0.293, -0.519],
      [0.627, -0.11],
    ])
      base.bead(s * x, y, 0.698, 0.028, 0.028, 0.016, gold);
  }
  top.block(0, 0.297, 0, 1.725, 0.341, 1.536, ruby, 0.074);
  top.block(0, 0.142, 0, 1.72, 0.068, 1.528, 0x930d2b, 0.03);
  top.block(0, 0.176, 0, 1.728, 0.038, 1.54, gold, 0.017);
  top.block(0, 0.302, 0, 0.283, 0.361, 1.552, satin);
  top.block(0, 0.306, 0, 1.741, 0.368, 0.282, satin);
  // Rolled satin loops with a narrow contrasting selvedge on both edges.
  for (const side of [-1, 1]) {
    const bow = new T.CatmullRomCurve3(
      [
        [0.033, 0.545, 0],
        [0.35, 0.844, -0.08],
        [0.563, 0.843, -0.061],
        [0.615, 0.663, 0.012],
        [0.388, 0.529, 0.079],
        [0.024, 0.554, 0.038],
      ].map(([x, y, z]) => new T.Vector3(side * x, y, z))
    );
    const loop = new T.PlaneGeometry(1, 1, 44, 8);
    const pos = loop.attributes.position;
    function point(u: number, v: number) {
      const p = bow.getPoint(u);
      p.z += v * (0.2 + 0.127 * Math.sin(u * pi));
      p.y += 0.057 * v * v + 0.044 * v;
      return p;
    }
    for (let i = 0; i < pos.count; i++) {
      const p = point(pos.getX(i) + 0.5, pos.getY(i));
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    loop.computeVertexNormals();
    top.add(loop, satin);
    for (const edge of [-0.5, 0.5])
      top.tube(
        Array.from({ length: 12 }, (_, i) => point(i / 11, edge).toArray()),
        0.016,
        gold
      );
    top.add(
      new RoundedBoxGeometry(0.17, 0.037, 0.54, 2, 0.016).rotateY(side * 0.67),
      gold,
      side * 0.235,
      0.5,
      0.294
    );
  }
  top.bead(0, 0.617, 0.015, 0.184, 0.151, 0.204, gold);
  // Holly on the front corner of the lid.
  for (const a of [-1.08, 1.12, 0.36]) {
    top.add(
      new T.SphereGeometry(1, 12, 10).scale(0.065, 0.158, 0.039).rotateZ(a),
      0x20a658,
      0.468 - 0.118 * Math.sin(a),
      0.302 + 0.118 * Math.cos(a),
      0.786
    );
  }
  for (const [x, y] of [
    [0.394, 0.3],
    [0.537, 0.322],
    [0.471, 0.218],
  ])
    top.bead(x, y, 0.844, 0.076, 0.077, 0.077, 0xff2041);
  return assemble(base, top, 36);
}

export function packageModel(wrap: RareToy['wrap']) {
  if (wrap === 'chest') return chest(1);
  return wrap === 'steamer' ? steamer() : christmas();
}
export function openLid(lid: T.Group, wrap: RareToy['wrap'], angle: number) {
  if (wrap === 'chest') {
    lid.rotation.x = -2.56 * angle;
    return;
  }
  // The lift-off lids clear the rim before tilting and tumbling behind the box.
  const dir = wrap === 'steamer' ? -1 : 1;
  const t = Math.min(1, angle);
  const arc = Math.max(0, (t - 0.32) / 0.68);
  lid.position.set(dir * 0.69 * arc, 1.21 * t - 0.56 * arc * arc, -1.12 * arc);
  lid.rotation.set(-0.66 * arc, 0.38 * dir * arc, -dir * 0.82 * arc);
  lid.scale.setScalar(1 - 0.999 * arc ** 3);
  lid.visible = t < 1;
}
