import * as T from 'three';
type Point = [number, number, number];

// One rig, mirrored at the wrist. Knuckles curl behind the toy while the
// opposable thumb rolls over the front contact patch.
export function makeHands() {
  const group = new T.Group();
  const skin = new T.MeshStandardMaterial({ color: 0xffba91, roughness: 0.62 });
  const nail = new T.MeshStandardMaterial({ color: 0xffded1, roughness: 0.34 });
  const wool = new T.MeshStandardMaterial({ color: 0xa287f4, roughness: 0.82 });
  const trim = new T.MeshStandardMaterial({ color: 0xdfceff, roughness: 0.85 });
  const sphere = new T.SphereGeometry(1, 32, 20);
  function oval(parent: T.Group, center: Point, scale: Point, material = skin) {
    const m = new T.Mesh(sphere, material);
    m.position.set(...center);
    m.scale.set(...scale);
    parent.add(m);
    return m;
  }
  function finger(parent: T.Group, path: Point[], radius: number) {
    const curve = new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v)));
    const segments = 32,
      rings = 16;
    const geo = new T.TubeGeometry(curve, segments, 1, rings, false);
    const attr = geo.attributes.position,
      vertex = new T.Vector3();
    const length = curve.getLength();
    for (let j = 0; j <= segments; j++) {
      const u = j / segments;
      const c = curve.getPointAt(u);
      const cap = Math.max(0, 1 - (length * (1 - u)) / (radius * 0.9));
      const width =
        radius *
        (1.04 - u * 0.18 + 0.04 * Math.cos(u * Math.PI * 4)) *
        Math.sqrt(Math.max(0.00001, 1 - cap * cap));
      for (let i = 0; i <= rings; i++) {
        const k = j * (rings + 1) + i;
        vertex.fromBufferAttribute(attr, k).sub(c).multiplyScalar(width).add(c);
        attr.setXYZ(k, vertex.x, vertex.y, vertex.z);
      }
    }
    geo.computeVertexNormals();
    parent.add(new T.Mesh(geo, skin));
  }
  const hand = new T.Group();
  oval(hand, [0.017, -0.105, -0.02], [0.322, 0.49, 0.327]).rotation.z = 0.24;
  oval(hand, [0.165, -0.42, 0.053], [0.267, 0.366, 0.264]).rotation.z = 0.62;
  const cuff = new T.Group();
  cuff.position.set(0.286, -0.612, 0.085);
  cuff.rotation.z = 0.59;
  hand.add(cuff);
  oval(cuff, [0, -0.105, 0], [0.363, 0.29, 0.36], wool);
  oval(cuff, [0, 0.025, 0], [0.35, 0.17, 0.341], trim);
  oval(cuff, [0, -0.012, 0], [0.356, 0.15, 0.351], wool);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    oval(
      cuff,
      [Math.cos(a) * 0.314, -0.075, Math.sin(a) * 0.314],
      [0.05, 0.145, 0.05],
      wool
    );
  }
  for (let i = 0; i < 4; i++) {
    const joint = new T.Group();
    joint.name = 'digit' + i;
    joint.position.set(0.055 + 0.028 * i, 0.225 - 0.186 * i, -0.09);
    hand.add(joint);
    const h = [0.44, 0.361, 0.248, 0.124][i];
    finger(
      joint,
      [
        [0, -0.12, 0],
        [0.074, 0.065, -0.068],
        [-0.02, h * 0.72, -0.224],
        [-0.295, h, -0.401],
        [-0.61, h - 0.143, -0.555],
      ],
      0.121 - i * 0.005
    );
  }
  const thumb = new T.Group();
  thumb.name = 'thumb';
  thumb.position.set(0.035, -0.26, 0.132);
  hand.add(thumb);
  finger(
    thumb,
    [
      [0.042, -0.074, -0.033],
      [-0.036, 0.051, 0.153],
      [-0.202, 0.179, 0.37],
      [-0.385, 0.31, 0.536],
      [-0.549, 0.474, 0.61],
    ],
    0.18
  );
  const tip = oval(thumb, [-0.456, 0.385, 0.705], [0.097, 0.119, 0.037], nail);
  tip.rotation.set(0.34, 0.12, -0.82);
  const rigs = [-1, 1].map((side) => {
    const root = side === 1 ? hand : hand.clone();
    root.scale.x = side;
    group.add(root);
    return {
      side,
      root,
      thumb: root.getObjectByName('thumb')!,
      fingers: Array.from(
        { length: 4 },
        (_, i) => root.getObjectByName('digit' + i)!
      ),
    };
  });
  function pose(
    force: number,
    x: number,
    y: number,
    reach: number,
    slow: boolean,
    explode: number
  ) {
    const s = Math.max(0, Math.min(1, force)) * (1 - explode);
    const spread = reach + (1 - s) * 0.19 - s * (slow ? 0.2 : 0.419);
    for (const rig of rigs) {
      const { root, side } = rig;
      root.position.set(
        side * (spread + 0.106 + explode * 0.07),
        -0.092 +
          s * (0.05 + Math.min(0.51, Math.max(-0.42, y)) * 0.68) -
          explode * 0.31,
        0.075
      );
      root.rotation.z = side * (-0.21 + 0.24 * s);
      rig.thumb.position.z = 0.177 + s * (slow ? 0.285 : 0.153);
      rig.thumb.rotation.set(
        0.01 + 0.07 * s,
        0.09 * (1 - s) +
          s * (slow ? Math.max(-0.19, (Math.abs(x) - 0.5) * 0.78) : -0.082),
        -0.18 + 0.31 * s
      );
      rig.fingers.forEach((joint, i) => {
        joint.rotation.set(
          0.2 - 0.48 * s,
          -0.32 + 0.59 * s,
          0.096 - s * (0.4 + i * 0.05)
        );
      });
    }
  }
  return {
    group,
    pose,
    dispose() {
      const geometries = new Set<T.BufferGeometry>();
      group.traverse((o) => {
        if (o instanceof T.Mesh) geometries.add(o.geometry);
      });
      for (const geo of geometries) geo.dispose();
      for (const m of [skin, nail, wool, trim]) m.dispose();
    },
  };
}
