import * as T from 'three';
import { cell, size, type Pressure } from './pressure';

// Before pressing a different face, transfer the old screen-space pressure
// field to the mesh. One pair of buffers suffices for any number of turns.
export function keepDents(
  geometry: T.BufferGeometry,
  field: Uint16Array,
  pad: Pressure,
  basis: T.Matrix3
) {
  const rest = geometry.getAttribute('position');
  const stored = geometry.getAttribute('pressedPosition') as T.BufferAttribute;
  const normal = geometry.getAttribute('pressedNormal') as T.BufferAttribute;
  const point = new T.Vector3(),
    prior = new T.Vector3();
  const inverse = basis.clone().transpose();
  const half = T.DataUtils.fromHalfFloat;
  for (let i = 0; i < rest.count; i++) {
    prior.fromBufferAttribute(stored, i);
    point
      .fromBufferAttribute(rest, i)
      .lerp(prior, pad.memory)
      .applyMatrix3(basis);
    const x = cell(point.x),
      y = cell(point.y);
    if (x >= 0 && x < size - 1 && y >= 0 && y < size - 1) {
      const u = x % 1,
        v = y % 1;
      const offset = (Math.floor(x) + Math.floor(y) * size) * 4;
      const read = (channel: number) => {
        const a = offset + channel,
          b = a + size * 4;
        return (
          (1 - v) * ((1 - u) * half(field[a]) + u * half(field[a + 4])) +
          v * ((1 - u) * half(field[b]) + u * half(field[b + 4]))
        );
      };
      // Same displacement as the slow-press shader, without active hand force.
      const front = T.MathUtils.smoothstep(point.z, -0.32, 0.42);
      const outer = 1 - T.MathUtils.smoothstep(Math.abs(point.z), 0.04, 0.77);
      const h = read(0);
      point.x += read(1) * (0.35 + 0.65 * front);
      point.y += read(2) * (0.35 + 0.65 * front);
      point.x *= 1 - h * outer * 0.26;
      point.y *= 1 - h * outer * 0.26;
      point.z -= (h * pad.feel.depth - read(3)) * (0.19 + 0.81 * front);
    }
    point.applyMatrix3(inverse);
    stored.setXYZ(i, point.x, point.y, point.z);
  }
  const pressed = new T.BufferGeometry();
  pressed.setAttribute('position', stored);
  pressed.setAttribute('normal', normal);
  pressed.setIndex(geometry.index);
  pressed.computeVertexNormals();
  stored.needsUpdate = true;
}
