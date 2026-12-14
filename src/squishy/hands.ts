import * as T from 'three';

// Cross sections along a bone chain: centre, half-width and half-depth.
type Section = [number, number, number, number, number?];
const { sin, cos, PI } = Math;

// Build the resting and flexed surfaces once. The GPU interpolates the matching
// rings, including normals. A thumbnail uses the same surface coordinates.
function surface(sections: Section[], partName: string) {
  const nail = partName === 'nail',
    cuff = partName === 'cuff';
  const path = new T.CatmullRomCurve3(
    sections.map(([x, y, z]) => new T.Vector3(x, y, z)),
    false,
    'catmullrom',
    0.45
  );
  const profile = new T.CatmullRomCurve3(
    sections.map(([, , , w, d = w]) => new T.Vector3(w, d, 0)),
    false,
    'catmullrom',
    0.4
  );
  const geo = new T.BufferGeometry();
  const positions = [],
    colors = [],
    indices = [];
  const rows = nail ? 14 : (sections.length - 1) * 4;
  const count = nail ? 13 : cuff ? 72 : 20;
  const center = new T.Vector3(),
    width = new T.Vector3(),
    depth = new T.Vector3();
  const tangent = new T.Vector3(),
    size = new T.Vector3(),
    v = new T.Vector3();
  for (let j = 0; j <= rows; j++) {
    const u = j / rows;
    const t = nail ? 0.645 + 0.263 * u : u;
    path.getPoint(t, center);
    profile.getPoint(t, size);
    path.getTangent(t, tangent);
    width.set(tangent.y, -tangent.x, 0).normalize();
    depth.crossVectors(width, tangent);
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1);
      const a = nail
        ? (f - 0.5) * 1.48 * Math.max(0.001, 1 - (2 * u - 1) ** 4) ** 0.32
        : (2 * PI * i) / count;
      const rib = cuff ? 1 + 0.025 * cos(18 * a) * sin(PI * t) : 1;
      const relief = nail ? 0.002 + 0.009 * sin(PI * u) * sin(PI * f) : 0;
      v.copy(center)
        .addScaledVector(width, sin(a) * size.x * rib)
        .addScaledVector(depth, cos(a) * (size.y * rib + relief));
      positions.push(v.x, v.y, v.z);
      const flush = T.MathUtils.smoothstep(t, 0.58, 0.94);
      const fold =
        cuff || partName === 'palm'
          ? 0
          : Math.exp(-(((t - 0.59) * 54) ** 2)) * Math.max(0, cos(a));
      const light = 0.95 + 0.05 * Math.min(1, t * 3) - fold * 0.09;
      if (cuff) colors.push(rib, rib, rib);
      else if (nail)
        colors.push(
          1,
          0.58 + 0.21 * Number(j >= rows - 2),
          0.53 + 0.18 * Number(j >= rows - 2)
        );
      else
        colors.push(
          light,
          light * (0.54 - 0.125 * flush - 0.07 * fold),
          light * (0.346 - 0.048 * flush)
        );
      if (j > 0 && (!nail || i < count - 1)) {
        const k = (j - 1) * count + i,
          next = (j - 1) * count + ((i + 1) % count);
        indices.push(k, next, k + count, next, next + count, k + count);
      }
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  // Blend the base into the palm so the pad doesn't cast a hard seam at the wrist.
  if (partName === 'thumb') {
    const { position, normal } = geo.attributes;
    const radial = new T.Vector3();
    for (let i = 0; i < normal.count; i++) {
      const t = Math.floor(i / count) / rows;
      if (t >= 0.31) break;
      radial
        .set(
          position.getX(i) - (0.22 - 0.55 * t),
          0.45 * (position.getY(i) + 0.36),
          position.getZ(i) - 0.05
        )
        .normalize();
      v.fromBufferAttribute(normal, i)
        .lerp(radial, 1 - T.MathUtils.smoothstep(t, 0.08, 0.31))
        .normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
    }
  }
  return geo;
}

export function makeHands() {
  const group = new T.Group(),
    hand = new T.Group();
  const skin = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.65,
  });
  const nail = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.31,
  });
  const wool = new T.MeshStandardMaterial({
    color: 0xa287f4,
    vertexColors: true,
    roughness: 0.86,
  });
  function part(
    name: string,
    rest: Section[],
    closed?: Section[],
    material = skin
  ) {
    const geometry = surface(rest, name);
    if (closed) {
      const target = surface(closed, name);
      geometry.morphAttributes.position = [target.attributes.position];
      geometry.morphAttributes.normal = [target.attributes.normal];
    }
    const mesh = new T.Mesh(geometry, material);
    mesh.name = name;
    hand.add(mesh);
    return mesh;
  }
  // Heel of the hand tapers into the wrist, with a raised web below the index.
  part('palm', [
    [0.32, -0.76, 0.07, 0.23, 0.23],
    [0.256, -0.59, 0.06, 0.234, 0.23],
    [0.172, -0.43, 0.046, 0.247, 0.25],
    [0.115, -0.29, 0.022, 0.285, 0.31],
    [0.073, -0.09, -0.018, 0.284, 0.336],
    [0.047, 0.104, -0.06, 0.235, 0.296],
    [0.04, 0.23, -0.089, 0.187, 0.231],
    [0.031, 0.32, -0.1, 0.12, 0.16],
    [0.03, 0.369, -0.11, 0.003],
  ]);
  const sleeve = part(
    'cuff',
    [
      [0, -0.305, 0, 0.001],
      [0, -0.277, 0, 0.21],
      [0, -0.21, 0, 0.317],
      [0, -0.12, 0, 0.348],
      [0, 0.045, 0, 0.342],
      [0, 0.092, 0, 0.326],
      [0, 0.109, 0, 0.276],
      [0, 0.08, 0, 0.218],
    ],
    undefined,
    wool
  );
  sleeve.position.set(0.285, -0.662, 0.065);
  sleeve.rotation.z = 0.48;
  // Radial spread, proximal knuckle, middle joint, distal joint and fingertip.
  for (let i = 0; i < 4; i++) {
    const y = 0.223 - i * 0.19,
      x = i * 0.041;
    const length = [0.94, 1, 0.925, 0.76][i];
    const r = [0.106, 0.109, 0.103, 0.09][i];
    function digit(bend: number): Section[] {
      const rise = (0.56 - 0.088 * i) * length;
      const curl = bend * (1 + 0.05 * i);
      const points: Section[] = [
        [x + 0.013, y - 0.114, -0.086, r * 0.97],
        [x + 0.126, y + 0.018, -0.145, r * 1.14],
        [x + 0.171 + 0.012 * curl, y + rise * 0.46, -0.248, r * 0.97],
        [
          x + 0.128 - 0.042 * curl,
          y + rise * 0.81 - 0.052 * curl,
          -0.358,
          r * 1.03,
        ],
        [x + 0.022 - 0.12 * curl, y + rise - 0.125 * curl, -0.45, r * 0.93],
        [
          x - 0.152 * length - 0.19 * curl,
          y + rise * 1.09 - 0.18 * curl,
          -0.55,
          r * 0.94,
        ],
        [
          x - 0.26 * length - 0.23 * curl,
          y + rise * 1.035 - 0.27 * curl,
          -0.617 + 0.056 * curl,
          r * 0.84,
        ],
        [
          x - 0.343 * length - 0.214 * curl,
          y + rise * 0.97 - 0.32 * curl,
          -0.64 + 0.093 * curl,
          r * 0.59,
        ],
        [
          x - 0.371 * length - 0.207 * curl,
          y + rise * 0.898 - 0.34 * curl,
          -0.644 + 0.113 * curl,
          0.002,
        ],
      ];
      return points;
    }
    part('digit' + i, digit(0), digit(1));
  }
  // The thenar pad leads the thumb. Its last joint rolls in towards the bun.
  function thumb(b: number): Section[] {
    return [
      [0.214, -0.551, 0.059, 0.165, 0.17],
      [0.149, -0.384, 0.136, 0.219, 0.173],
      [0.09, -0.236, 0.261, 0.222, 0.195],
      [0.025, -0.103 - 0.064 * b, 0.452, 0.18, 0.165],
      [-0.031 - 0.081 * b, 0.012 - 0.119 * b, 0.574 + 0.067 * b, 0.148, 0.14],
      [-0.089 - 0.186 * b, 0.124 - 0.173 * b, 0.665 + 0.158 * b, 0.129, 0.122],
      [-0.132 - 0.245 * b, 0.19 - 0.17 * b, 0.708 + 0.204 * b, 0.139, 0.126],
      [-0.177 - 0.306 * b, 0.278 - 0.174 * b, 0.746 + 0.207 * b, 0.14, 0.121],
      [-0.215 - 0.333 * b, 0.347 - 0.177 * b, 0.759 + 0.189 * b, 0.122, 0.105],
      [-0.245 - 0.341 * b, 0.391 - 0.171 * b, 0.764 + 0.166 * b, 0.081, 0.071],
      [-0.262 - 0.34 * b, 0.416 - 0.165 * b, 0.768 + 0.157 * b, 0.002],
    ];
  }
  const openThumb = thumb(0),
    bentThumb = thumb(1);
  part('thumb', openThumb, bentThumb);
  part('nail', openThumb, bentThumb, nail);
  const rigs = [-1, 1].map((side) => {
    const root = side === 1 ? hand : hand.clone();
    group.add(root);
    const influence = (name: string) =>
      (root.getObjectByName(name) as T.Mesh).morphTargetInfluences!;
    return {
      side,
      root,
      thumb: influence('thumb'),
      nail: influence('nail'),
      digits: [0, 1, 2, 3].map((i) => influence('digit' + i)),
    };
  });
  // Project each distal pad into the same orthographic space as the toy.
  const contacts = new T.Vector4();
  const padCenter = new T.Vector3();
  const from = new T.Vector3(...openThumb[8].slice(0, 3));
  const to = new T.Vector3(...bentThumb[8].slice(0, 3));
  function pose(
    force: number,
    x: number,
    y: number,
    reach: number,
    slow: boolean,
    explode: number
  ) {
    const s = T.MathUtils.clamp(force, 0, 1) * (1 - explode);
    const size = 0.66 + 0.34 * reach;
    for (const { root, side, thumb, nail, digits } of rigs) {
      const pressure = s * (1 + 0.08 * side * T.MathUtils.clamp(x, -1, 1));
      const lift = T.MathUtils.clamp(y, -0.45, 0.54);
      const spread =
        reach * (1 - s * (slow ? 0.238 : 0.48)) +
        0.255 -
        0.129 * s * Math.min(1, reach) +
        0.12 * explode;
      root.scale.set(side * size, size, 1);
      root.position.set(
        side * spread,
        -0.117 + s * (lift * 0.63 + 0.029 * side * x) - 0.27 * explode,
        0.078 + 0.086 * s
      );
      root.rotation.z = side * (-0.094 + 0.18 * s + 0.07 * s * lift);
      const roll = T.MathUtils.smoothstep(pressure, 0.035, 1.04);
      nail[0] = thumb[0] = roll * (slow ? 1 : 0.82) * Math.min(1, reach + 0.13);
      root.updateMatrix();
      padCenter.lerpVectors(from, to, thumb[0]).applyMatrix4(root.matrix);
      const index = side === -1 ? 0 : 2;
      contacts.setComponent(index, padCenter.x);
      contacts.setComponent(index + 1, padCenter.y);
      digits.forEach((digit, i) => {
        const delay = 0.076 * (3 - i);
        digit[0] = T.MathUtils.smoothstep(
          pressure + lift * s * (i - 1.5) * 0.16,
          delay,
          0.78 + delay
        );
      });
    }
  }
  return {
    group,
    contacts,
    pose,
    dispose() {
      for (const child of hand.children) (child as T.Mesh).geometry.dispose();
      for (const m of [skin, nail, wool]) m.dispose();
    },
  };
}
