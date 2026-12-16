import * as T from 'three';
import { type Toy, isRare } from './catalog';
import { size, span, unit, tilt, type Pressure } from './pressure';
import { keepDents } from './imprint';
import { makeHands } from './hands';
import type { ToyView } from './view';
import { makeToy } from './model';

export function scene(
  canvas: HTMLCanvasElement,
  toy: Toy,
  view: ToyView,
  pad?: Pressure,
  zoom = 1
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  });
  const camera = new T.OrthographicCamera(-1.85, 1.85, 1.85, -1.85, 0.1, 12);
  camera.position.z = 6;
  camera.zoom = zoom;
  const stage = new T.Scene();
  const data = pad ? new Uint16Array(size * size * 4) : undefined;
  const texture = data
    ? new T.DataTexture(data, size, size, T.RGBAFormat, T.HalfFloatType)
    : undefined;
  if (texture) {
    texture.minFilter = texture.magFilter = T.LinearFilter;
    texture.needsUpdate = true;
  }
  const model = makeToy(
    toy,
    pad && texture ? { texture, span, depth: pad.feel.depth } : undefined,
    view.studio
  );
  const uniforms = model.uniforms;
  const rotation = new T.Matrix4(),
    angles = new T.Euler();
  let yaw = NaN,
    pitch = NaN,
    reach = 1,
    hasPrevious = false;
  function align() {
    if (
      yaw === view.yaw &&
      pitch === view.pitch &&
      hasPrevious === !!pad?.memory
    )
      return;
    if (pad && data && pad.load > 0) {
      for (const mesh of model.group.children as T.Mesh[])
        keepDents(mesh.geometry, data, pad, uniforms.basis.value);
      pad.keepLoad();
    }
    yaw = view.yaw;
    pitch = view.pitch;
    rotation.makeRotationFromEuler(
      angles.set(pitch + (pad ? tilt : 0), yaw, 0)
    );
    uniforms.basis.value.setFromMatrix4(rotation);
    if (pad) {
      hasPrevious = !!pad.memory;
      pad.clearSurface();

      for (const mesh of model.group.children as T.Mesh[]) {
        const geo = mesh.geometry;
        pad.surface(
          geo.getAttribute(pad.memory ? 'pressedPosition' : 'position').array,
          geo.index!.array,
          uniforms.basis.value.elements
        );
      }
    }
    const bounds = new T.Box3();
    for (const mesh of model.group.children as T.Mesh[]) {
      const pos = mesh.geometry.getAttribute('position');
      const v = new T.Vector3();
      for (let j = 0; j < pos.count; j += 3)
        bounds.expandByPoint(
          v.fromBufferAttribute(pos, j).applyMatrix4(rotation)
        );
    }
    reach = Math.max(0.49, Math.min(1.04, (bounds.max.x - bounds.min.x) / 2));
  }
  align();
  let hands: ReturnType<typeof makeHands> | undefined;
  // Convert surface strain to sideways displacement and a small raised lip.
  function imprint() {
    if (!pad || !data || !texture) return;
    const h = pad.dent;
    const half = T.DataUtils.toHalfFloat;
    for (let k = size + 1; k < h.length - size - 1; k++) {
      const slopeX = (h[k - 1] - h[k + 1]) / (2 * unit);
      const slopeY = (h[k - size] - h[k + size]) / (2 * unit);
      const edge = 1 / (1 + 0.035 * (slopeX * slopeX + slopeY * slopeY));
      data[k * 4] = half(h[k]);
      data[k * 4 + 1] = half(pad.slideX[k] + slopeX * 0.023 * edge);
      data[k * 4 + 2] = half(pad.slideY[k] + slopeY * 0.023 * edge);
      data[k * 4 + 3] = half(0.076 * (1 - edge) * (1 - h[k]));
    }
    texture.needsUpdate = true;
  }
  stage.add(model.group);

  const shards = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 2),
    new T.MeshStandardMaterial({ roughness: 0.42 }),
    66
  );
  const dummy = new T.Object3D();
  const beads = Array.from({ length: shards.count }, (_, i) => {
    const a = i * 2.4,
      r = 0.51 + Math.random() * 0.96;
    shards.setColorAt(
      i,
      new T.Color(i % 4 ? toy.tint : [0xff7faf, 0xffdc44, 0xffffff][i % 3])
    );
    return {
      x: Math.sin(a) * r,
      y: Math.cos(a) * r * 0.76 + 0.5,
      z: Math.random() * 2 - 1,
      w: 0.045 + Math.random() ** 2 * 0.23,
    };
  });
  const key = new T.DirectionalLight(0xfff6ee, 2.4);
  key.position.set(-3, 6, 4);
  stage.add(shards, key, new T.HemisphereLight(0xffffff, 0xffcfdd, 1.99));
  const observer = new ResizeObserver(resize);
  function resize() {
    const size = Math.min(
      1280,
      Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2))
    );
    if (size > 0 && canvas.clientHeight > 0) {
      const aspect = canvas.clientWidth / canvas.clientHeight;
      camera.left = -1.85 * aspect;
      camera.right = 1.85 * aspect;
      camera.updateProjectionMatrix();
      renderer.setSize(size, Math.round(size / aspect), false);
      renderer.render(stage, camera);
    }
  }
  function draw(
    s: number,
    x: number,
    y: number,
    dx: number,
    dy: number,
    wave: number,
    explode: number,
    age: number,
    lookX = 0,
    lookY = 0,
    grip = s
  ) {
    if (pad) {
      imprint();
      uniforms.memory.value = pad.memory;
    } else if (view.dual || view.yaw !== yaw || view.pitch !== pitch) align();
    const useHands = view.dual && !view.rotate;
    const force = useHands ? Math.max(0, Math.min(1, grip)) : 0;
    if (useHands && !hands) {
      hands = makeHands();
      uniforms.contacts.value = hands.contacts;
      stage.add(hands.group);
    }
    if (hands) {
      hands.group.visible = useHands && explode < 0.97;
      if (useHands) hands.pose(force, x, y, reach, !!pad, explode);
    }
    uniforms.grip.value = force;
    uniforms.squeeze.value = s;
    uniforms.ripple.value = wave;
    uniforms.finger.value.set(x, y);
    uniforms.pull.value.set(dx, dy);
    uniforms.features.value =
      model.maps[Number(pad ? pad.intensity > 0.57 : s > 0.34)];
    model.group.rotation.set(
      tilt + view.pitch - lookY - dy * 0.4 + 0.1 * s,
      view.yaw + dx * 0.54 + lookX,
      -dx * 0.16 + wave
    );
    model.group.scale.setScalar(1 - explode * 0.999);
    model.group.position.y = -0.42 * explode;
    model.group.visible = explode < 0.99;
    shards.visible = explode > 0.001;
    if (shards.visible) {
      const b = 1 - (1 - explode) ** 2;
      beads.forEach(({ x, y, z, w }, i) => {
        const hop = Math.max(0, age - 0.24);
        const height = -0.48 + y - 3 * hop * hop;
        const floor = -0.91 + w;
        const bounce =
          height < floor
            ? floor +
              0.24 *
                Math.abs(Math.sin((height - floor) * 4)) *
                Math.exp(-hop * 2)
            : height;
        dummy.position.set(x * b, -0.4 + (bounce + 0.4) * b, z * b);
        dummy.rotation.set(i * b, age * 3 + i, age * 4);
        dummy.scale
          .set(w * 1.13, w * 0.85, w)
          .multiplyScalar(Math.min(1, b * 2));
        dummy.updateMatrix();
        shards.setMatrixAt(i, dummy.matrix);
      });
      shards.instanceMatrix.needsUpdate = true;
    }
    renderer.render(stage, camera);
  }
  draw(0, 0, 0, 0, 0, 0, 0, 0);
  resize();
  observer.observe(canvas);
  // Only visible shimmering toys need an idle sparkle pass. Normal play stays event-driven.
  let glints: IntersectionObserver | undefined;
  let timer: number | undefined;
  if (
    (view.studio?.finish === 'Glitter' ||
      isRare(toy) ||
      ['goldcube', 'crystal', 'magma', 'drop', 'mysterybao'].includes(
        toy.id
      )) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    glints = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting)
        timer = window.setInterval(() => {
          if (
            document.hidden ||
            !model.group.visible ||
            (canvas.closest('.room') && document.querySelector('dialog[open]'))
          )
            return;
          uniforms.clock.value = performance.now() / 1000;
          renderer.render(stage, camera);
        }, 50);
    });
    glints.observe(canvas);
  }
  return {
    draw,
    align,
    dispose() {
      hands?.dispose();
      observer.disconnect();
      glints?.disconnect();
      window.clearInterval(timer);
      texture?.dispose();
      model.dispose();
      shards.geometry.dispose();
      shards.material.dispose();
      shards.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
