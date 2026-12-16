import type { Feel } from './materials';

// Orthographic contact coordinates across the model. Each cell has a slow
// plastic imprint and a faster elastic response to the finger.
export const size = 96;
export const span = 2.7;
export const unit = span / size;
export const tilt = 0.115;
const area = size * size;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const center = size / 2 - 0.5;
export function cell(x: number) {
  return x / unit + center;
}

export class Pressure {
  readonly mask = new Uint8Array(area);
  readonly imprint = new Float32Array(area);
  readonly dent = new Float32Array(area);
  readonly slideX = new Float32Array(area);
  readonly slideY = new Float32Array(area);
  private elastic = new Float32Array(area);
  private count = 0;
  private elapsed = 0;
  private lastX = 0;
  private lastY = 0;
  private touching = false;
  private strokeSpeed = 0;
  private rest = 0;
  pair = false;
  memory = 0;
  keepLoad() {
    const load = this.load;
    this.reset();
    this.memory = 1;
    this.load = load;
  }
  clearSurface() {
    this.mask.fill(0);
    this.count = 0;
  }
  load = 0;
  intensity = 0;
  speed = 0;
  work = 0;
  constructor(readonly feel: Feel) {}
  // Rasterize the actual indexed triangles once. This preserves concave edges,
  // ears and through-holes without doing ray/triangle tests on every move.
  surface(
    positions: ArrayLike<number>,
    indices: ArrayLike<number>,
    basis?: ArrayLike<number>
  ) {
    const s = Math.sin(tilt),
      c = Math.cos(tilt);
    const n = positions.length / 3;
    const px = new Float32Array(n),
      py = new Float32Array(n);
    for (let j = 0; j < n; j++) {
      const x = positions[j * 3],
        y = positions[j * 3 + 1],
        z = positions[j * 3 + 2];
      px[j] = cell(basis ? basis[0] * x + basis[3] * y + basis[6] * z : x);
      py[j] = cell(
        basis ? basis[1] * x + basis[4] * y + basis[7] * z : y * c - z * s
      );
    }
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        d = indices[i + 2];
      const x0 = px[a],
        y0 = py[a],
        x1 = px[b],
        y1 = py[b],
        x2 = px[d],
        y2 = py[d];
      const vx = x1 - x0,
        vy = y1 - y0,
        wx = x2 - x0,
        wy = y2 - y0;
      const det = vx * wy - vy * wx;
      if (Math.abs(det) < 1e-7) continue;
      const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2))),
        right = Math.min(size - 1, Math.max(x0, x1, x2));
      const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2))),
        bottom = Math.min(size - 1, Math.max(y0, y1, y2));
      for (let y = top; y <= bottom; y++)
        for (let x = left; x <= right; x++) {
          const u = ((x - x0) * wy - (y - y0) * wx) / det;
          const v = ((y - y0) * vx - (x - x0) * vy) / det;
          if (u >= 0 && v >= 0 && u + v <= 1) this.cover(y * size + x);
        }
    }
  }
  cover(i: number) {
    if (!this.mask[i]) {
      this.mask[i] = 1;
      this.count++;
    }
  }
  hit(x: number, y: number) {
    const i = Math.round(cell(x)),
      j = Math.round(cell(y));
    return (
      i >= 0 && i < size && j >= 0 && j < size && !!this.mask[i + j * size]
    );
  }
  reset() {
    for (const a of [
      this.imprint,
      this.elastic,
      this.dent,
      this.slideX,
      this.slideY,
    ])
      a.fill(0);
    this.memory = 0;
    this.touching = false;
    this.elapsed =
      this.strokeSpeed =
      this.load =
      this.rest =
      this.speed =
      this.intensity =
      this.work =
        0;
  }
  step(dt: number, down: boolean, x: number, y: number, force = 1) {
    const touching = down && this.hit(x, y);
    if (!this.touching) {
      this.lastX = x;
      this.lastY = y;
      this.elapsed = 0;
    }
    const dx = x - this.lastX,
      dy = y - this.lastY;
    const distance = Math.hypot(dx, dy);
    this.speed = touching
      ? Math.min(1, (distance / Math.max(0.001, dt)) * 0.29)
      : 0;
    // Smooth pointer travel over 125 ms. A stroke can span several render
    // frames between events, especially with a trackpad or a slow display.
    this.strokeSpeed = touching
      ? this.strokeSpeed * Math.exp(-8 * dt) + 8 * distance
      : 0;
    this.elapsed += dt;
    this.rest = touching ? 0 : this.rest + dt;
    // Let the foam sit for a moment, then recover gradually with a smooth tail.
    const t = clamp((this.rest - 1.35) / this.feel.recovery);
    const oldT = clamp((this.rest - dt - 1.35) / this.feel.recovery);
    const envelope = (x: number) => (1 - x) ** 2 * (1 + 2 * x);
    const recovery = touching
      ? 1
      : envelope(t) / Math.max(1e-8, envelope(oldT));
    const fast = Math.exp(-dt * 9);
    const relax = Math.exp(-dt * 1.6) * recovery;
    const r =
      this.feel.radius *
      (0.78 + 0.22 * Math.min(1, this.elapsed * 2)) *
      Math.sqrt(force);
    // Opposing thumb pads stay separated as the pointer crosses the midline.
    const contact = this.pair ? Math.max(0.27, Math.min(0.76, Math.abs(x))) : x;
    const ix = cell(contact),
      iy = cell(y);
    const rr = (unit * unit) / (r * r);
    let work = 0;
    for (let j = 0; j < size; j++) {
      const by = (j - iy) * (j - iy) * rr;
      for (let i = 0; i < size; i++) {
        const k = j * size + i;
        const mirror = this.pair && i < center;
        const offset = (mirror ? size - 1 - i : i) - ix;
        const dist = by + offset * offset * rr;
        // Compact, rounded fingertip with finite support. The response saturates
        // at one spot, so it takes pressure across the surface to break the toy.
        const w = touching && dist < 2.25 ? (1 - dist / 2.25) ** 3 : 0;
        const p = this.imprint[k] * recovery;
        const delta =
          w *
          Math.max(0, Math.sqrt(Math.sqrt(w)) - p) *
          Math.min(0.95, dt * this.feel.softness * force);
        this.imprint[k] = p + delta;
        this.elastic[k] =
          this.elastic[k] * fast + (1 - fast) * w * 0.34 * force;
        const h = this.imprint[k] + this.elastic[k] * (1 - this.imprint[k]);
        this.dent[k] = h;
        this.slideX[k] = Math.max(
          -0.14,
          Math.min(
            0.14,
            this.slideX[k] * relax +
              w * dx * 0.48 * (this.pair && mirror !== x < 0 ? -1 : 1)
          )
        );
        this.slideY[k] = Math.max(
          -0.14,
          Math.min(0.14, this.slideY[k] * relax + w * dy * 0.48)
        );
        if (this.mask[k]) work += delta;
      }
    }
    this.memory *= recovery;
    // Keep the dents responsive. Count new compression and repeated kneading
    // separately so a saturated patch still responds to another stroke.
    const compression = work / Math.max(1, this.count);
    const effort = touching
      ? Math.max(clamp(this.strokeSpeed * 0.29), Math.exp(-2 * this.elapsed))
      : 0;
    // Limit progress per second even on small toys and with both thumbs.
    const gain = Math.min(dt * 0.09, compression + dt * effort * 0.065);
    this.load = clamp(this.load * recovery + gain);
    this.intensity = touching
      ? this.dent[Math.round(iy) * size + Math.round(ix)]
      : 0;
    this.work = clamp(((work * unit * unit) / Math.max(0.001, dt)) * 3);
    this.lastX = x;
    this.lastY = y;
    this.touching = touching;
  }
}
