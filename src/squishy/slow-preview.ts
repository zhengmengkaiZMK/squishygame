import type { Toy } from './catalog';
import { cell, size, type Pressure } from './pressure';

// Low-power fallback using the alpha silhouette from our own rendered mesh.
export async function fallback(
  canvas: HTMLCanvasElement,
  toy: Toy,
  pad: Pressure
) {
  const img = new Image();
  img.src = '/toys/' + toy.id + '.webp';
  await img.decode();
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const width = 512;
  canvas.width = canvas.height = width;
  const half = width / 2,
    scale = width / 3.7;
  ctx.drawImage(
    img,
    half - 1.25 * scale,
    half - 1.25 * scale,
    2.5 * scale,
    2.5 * scale
  );
  const original = ctx.getImageData(0, 0, width, width);
  const layer = ctx.createImageData(width, width);
  const source = original.data,
    target = layer.data;
  const points: number[] = [];
  for (let i = 0; i < source.length; i += 4) {
    if (source[i + 3] < 2) continue;
    const x = (((i / 4) % width) - half) / scale,
      y = (half - Math.floor(i / 4 / width)) / scale;
    const k = Math.round(cell(x)) + size * Math.round(cell(y));
    pad.cover(k);
    points.push(i, k);
  }
  return (explosion: number) => {
    if (explosion > 0.01) {
      ctx.clearRect(0, 0, width, width);
      ctx.globalAlpha = 1 - explosion;
      ctx.drawImage(
        img,
        half - 1.25 * scale,
        half - 1.25 * scale,
        2.5 * scale,
        2.5 * scale
      );
      ctx.globalAlpha = 1;
      return;
    }
    const h = pad.dent;
    for (let j = 0; j < points.length; j += 2) {
      const i = points[j],
        k = points[j + 1];
      const gradX = h[k + 1] - h[k - 1],
        gradY = h[k + size] - h[k - size];
      const shade = 1 - h[k] * 0.23 + gradY * 1.7 - gradX * 1.24;
      const offset =
        i +
        4 *
          (Math.round(gradX * 43 - pad.slideX[k] * scale) -
            width * Math.round(gradY * 43 - pad.slideY[k] * scale));
      for (let c = 0; c < 3; c++) target[i + c] = source[offset + c] * shade;
      target[i + 3] = source[offset + 3];
    }
    ctx.putImageData(layer, 0, 0);
  };
}
