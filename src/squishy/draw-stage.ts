import * as T from 'three';
import { packageModel, openLid } from './wrapping';
import { lightStage } from './chest';
import type { RareToy } from './catalog';
import { makeToy } from './model';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const spring = (x: number) =>
  1 - Math.exp(-6 * x) * (Math.cos(10 * x) + 0.6 * Math.sin(10 * x));
export type Round = {
  wrap: RareToy['wrap'];
  prize: RareToy | null;
  start: number;
  pick: number;
  pickedAt: number;
  hover: number;
  reduced: boolean;
};

export function drawStage(canvas: HTMLCanvasElement, round: Round) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3.75, 3.75, 2, -2, 0.1, 20);
  camera.position.z = 8;
  lightStage(scene);
  const boxes = Array.from({ length: 3 }, () => packageModel(round.wrap));
  for (const box of boxes) scene.add(box.root);
  let model: ReturnType<typeof makeToy> | undefined;
  const sparks = new T.InstancedMesh(
    new T.BoxGeometry(0.066, 0.145, 0.04),
    new T.MeshBasicMaterial(),
    76
  );
  sparks.frustumCulled = false;
  const dot = new T.Object3D();
  const spray = Array.from({ length: sparks.count }, (_, i) => {
    sparks.setColorAt(
      i,
      new T.Color([0xffdf33, 0xff629d, 0x88fff6, 0xffffff, 0xffad28][i % 5])
    );
    return {
      vx: Math.sin(i * 2.4) * (1.4 + Math.random() * 3.5),
      vy: 2.3 + Math.random() * 4.4,
      delay: Math.random() * 0.19,
    };
  });
  scene.add(sparks);
  const resize = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w && h) {
      const dpr = Math.min(devicePixelRatio, 2, 1550 / w);
      renderer.setSize(Math.floor(w * dpr), Math.floor(h * dpr), false);
      camera.top = (h / w) * 3.75;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      if (round.reduced) renderer.render(scene, camera);
    }
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  let frame = 0,
    last = -Infinity;
  let lastPick = -2;
  const emphasis = [0, 0, 0];
  function animate(now: number) {
    frame = requestAnimationFrame(animate);
    const chosen = round.pick >= 0;
    const won = !!round.prize;
    const time = round.reduced ? 5 : (now - round.start) / 1000;
    const elapsed = chosen
      ? round.reduced
        ? 5
        : Math.max(0, (now - round.pickedAt) / 1000)
      : 0;
    if (now - last < (chosen && elapsed < 2.4 ? 14 : 30)) return;
    if (round.reduced && lastPick === round.pick) return;
    lastPick = round.pick;
    last = now;
    const focus = smooth(elapsed / 0.47);
    const lift = smooth((elapsed - 0.81) / 0.45);
    const chosenWrap = round.wrap;
    const celebrate = won
      ? elapsed - (chosenWrap === 'chest' ? 0.87 : 1.024)
      : -1;
    const prizeBox = boxes[Math.max(0, round.pick)].root;
    if (round.prize && !model) {
      model = makeToy(round.prize);
      scene.add(model.group);
    }
    boxes.forEach(({ root, lid }, i) => {
      const main = i === round.pick;
      const fall = Math.max(0, time - i * 0.115);
      const intro = round.reduced ? 1 : spring(fall * 1.34);
      const wobble = main
        ? Math.sin(elapsed * 49) *
          0.105 *
          smooth(elapsed / 0.42) *
          (1 - smooth((elapsed - 0.7) / 0.21))
        : 0;
      const opening = main ? elapsed - 0.79 : 0;
      const angle = spring(Math.max(0, opening) * 1.27);
      const wrap = round.wrap;
      openLid(
        lid,
        wrap,
        wrap === 'chest'
          ? angle
          : smooth(opening / (wrap === 'steamer' ? 0.43 : 0.36))
      );
      emphasis[i] +=
        ((round.hover === i && !chosen ? 1 : 0) - emphasis[i]) * 0.21;
      const emphasisScale = emphasis[i] * 0.1;
      const serving = main && won && wrap === 'steamer';
      const scale = main
        ? 0.864 + focus * 0.34 - lift * (serving ? 0.16 : won ? 0.61 : 0.33)
        : 0.864 - focus * 0.27;
      const thump = main
        ? Math.sin(Math.PI * smooth((elapsed - 0.58) / 0.31)) * 0.14
        : 0;
      root.scale
        .set(scale + thump * 0.56, scale - thump, scale)
        .multiplyScalar(Math.max(0.001, intro) * (1 + emphasisScale));
      const side = i === (round.pick === 0 ? 1 : 0) ? -1 : 1;
      const x = (i - 1) * 2.37 * (1 - focus) + (main ? 0 : side * 2.42 * focus);
      const y = main
        ? -(serving ? 0.51 : won ? 0.96 : 0.43) * lift
        : -0.77 * focus;
      const bob = round.reduced ? 0 : 0.067 * Math.sin(2.5 * time + i * 1.6);
      root.position.set(
        x,
        y +
          3 * Math.max(0, 1 - intro) +
          (bob + emphasisScale * 1.8) * (1 - focus),
        main ? focus : 0
      );
      root.rotation.set(
        (wrap === 'steamer' ? 0.5 : 0.265) +
          thump +
          (serving ? -0.21 : wrap === 'steamer' ? 0.09 : 0.16) * angle,
        ((1 - i) * (wrap === 'steamer' ? 0.14 : 0.32) +
          Math.sin(time * 1.65 + i) * 0.07) *
          (1 - focus) +
          wobble +
          focus * (main ? 0.11 : -side * 0.25),
        (1 - intro) * 0.6 + wobble
      );
    });
    if (model) model.group.visible = celebrate > 0;
    if (model && celebrate > 0) {
      model.uniforms.clock.value = celebrate;
      const bao = chosenWrap === 'steamer';
      // Damp the final bounce to keep tall crowns and stars clear of the caption.
      const rise = spring(celebrate * (bao ? 0.79 : 1.06));
      const t = rise > 1 ? 1 + (rise - 1) * 0.22 : rise;
      model.group.scale.setScalar(
        Math.max(0.001, t) * (bao ? 0.9 : Math.min(1.14, camera.top * 0.58))
      );
      model.group.rotation.set(
        0.12,
        (bao
          ? 0.36 * Math.sin(celebrate * 8) * Math.exp(-celebrate * 3)
          : Math.PI * 2 * (1 - smooth(celebrate / 0.73))) +
          0.18 * Math.sin(time * 2.3),
        0.055 * Math.cos(time * 2)
      );
      model.group.position.set(
        prizeBox.position.x,
        prizeBox.position.y +
          t * (bao ? 0.95 - 0.46 * smooth((celebrate - 0.34) / 0.49) : 1.3) +
          Math.sin(time * 3) * 0.055,
        bao ? 1 : 1 + smooth(celebrate / 0.46) * 1.36
      );
    }
    sparks.visible = celebrate > 0 && celebrate < 2.1 && !round.reduced;
    if (sparks.visible) {
      spray.forEach(({ vx, vy, delay }, i) => {
        const t = Math.max(0, celebrate - delay);
        dot.position.set(
          prizeBox.position.x + vx * t,
          prizeBox.position.y + vy * t - 4.3 * t * t,
          1.6 + Math.sin(i) * 0.9
        );
        dot.scale.setScalar(smooth(t * 14) * (1 - smooth((t - 1.15) / 0.8)));
        dot.rotation.set(t * i * 0.38, t * 5, i + t * 7);
        dot.updateMatrix();
        sparks.setMatrixAt(i, dot.matrix);
      });
      sparks.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }
  animate(performance.now());
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    if (model) {
      model.dispose();
      scene.remove(model.group);
    }
    scene.traverse((mesh) => {
      if (mesh instanceof T.Mesh) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    });
    sparks.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
