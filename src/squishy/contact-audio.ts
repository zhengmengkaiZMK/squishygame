import type { Feel } from './materials';
const between = (a: number, b: number) => a + Math.random() * (b - a);

// Separate the sustained contact from individual pore collapses and friction.
// All times here are audio-clock times, independent of rendering frame rate.
export class ContactAudio {
  private pan: StereoPannerNode;
  private source: AudioBufferSourceNode;
  private filter: BiquadFilterNode;
  private rub: GainNode;
  private next = 0;
  private stopped = false;
  private pressure = 0;
  constructor(
    private ctx: AudioContext,
    output: GainNode,
    private noise: AudioBuffer,
    private f: Feel,
    x: number
  ) {
    this.pan = ctx.createStereoPanner();
    this.pan.pan.value = x * 0.46;
    this.pan.connect(output);
    this.source = ctx.createBufferSource();
    this.source.buffer = noise;
    this.source.loop = true;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'bandpass';
    this.filter.Q.value = f.filling === 'plush' ? 0.48 : 0.92;
    this.filter.frequency.value = f.friction;
    this.rub = ctx.createGain();
    this.rub.gain.value = 0;
    this.source.connect(this.filter).connect(this.rub).connect(this.pan);
    this.source.start(0, Math.random());
    const t = ctx.currentTime;
    const soft = f.filling === 'plush' || f.filling === 'foam';
    this.tone(
      t,
      f.resonance * 1.6,
      f.resonance * 0.55,
      0.108,
      soft ? 0.045 : 0.156
    );
    this.grit(t, f.friction, 0.105, 0.205);
    if (f.filling === 'rubber') this.squeak(t + 0.034, 1);
    if (f.filling === 'dough') this.grit(t + 0.044, f.grainHz, 0.13, 0.25);
    if (f.filling === 'beads' && f.grainHz > 4500) {
      for (const offset of [0, 0.017, 0.051, 0.103]) {
        this.grit(
          t + offset,
          f.grainHz * between(0.68, 1.25),
          0.035,
          0.28,
          1.8
        );
      }
    }
    this.next = t + 0.06;
  }
  private grit(
    t: number,
    hz: number,
    duration: number,
    level: number,
    q = 0.95
  ) {
    const s = this.ctx.createBufferSource(),
      filter = this.ctx.createBiquadFilter(),
      g = this.ctx.createGain();
    s.buffer = this.noise;
    s.loop = true;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(hz * 0.51, t + duration);
    filter.Q.value = q;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + Math.min(0.008, duration * 0.12));
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    s.connect(filter).connect(g).connect(this.pan);
    s.start(t, Math.random());
    s.stop(t + duration);
  }
  private tone(
    t: number,
    from: number,
    to: number,
    length: number,
    level: number
  ) {
    const s = this.ctx.createOscillator(),
      g = this.ctx.createGain();
    s.frequency.setValueAtTime(from, t);
    s.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    s.connect(g).connect(this.pan);
    s.start(t);
    s.stop(t + length);
  }
  private squeak(t: number, pressure: number) {
    const hz = this.f.resonance * between(1.48, 1.88);
    this.tone(t, hz, hz * 1.57, 0.138, 0.068 * pressure);
    this.tone(t + 0.004, hz * 2.02, hz * 2.85, 0.095, 0.027 * pressure);
    this.grit(t, hz * 3, 0.133, 0.135, 2.6);
  }
  private grain(t: number, power: number) {
    const f = this.f;
    const hz = f.grainHz * between(0.6, 1.55);
    const a = between(0.62, 1.15) * power;
    switch (f.filling) {
      case 'dough':
        this.grit(t, hz, 0.055, 0.33 * a);
        this.tone(t, hz * 0.28, hz * 0.072, 0.062, 0.116 * a);
        break;
      case 'plush':
        this.grit(t, hz, 0.09, 0.141 * a, 0.74);
        break;
      case 'foam':
        this.grit(t, hz, between(0.012, 0.065), 0.32 * a, 1.7);
        if (Math.random() < 0.32)
          this.tone(t, hz * 0.29, hz * 0.09, 0.026, 0.064 * a);
        break;
      case 'gel':
        this.tone(t, hz * 0.23, hz * 0.59, 0.078, 0.128 * a);
        this.tone(t + 0.016, hz * 0.29, hz * 0.09, 0.092, 0.116 * a);
        this.grit(t, hz, 0.061, 0.23 * a);
        break;
      case 'rubber':
        this.grit(t, hz, 0.085, 0.18 * a);
        if (Math.random() < 0.42) this.squeak(t, a);
        break;
      case 'beads':
        this.grit(t, hz, between(0.016, 0.041), 0.38 * a, 2.25);
        this.tone(t, hz * 0.34, hz * 0.18, 0.022, 0.085 * a);
        if (Math.random() < 0.46)
          this.grit(t + 0.009, hz * 1.13, 0.023, 0.29 * a);
    }
  }
  move(pressure: number, speed: number, x: number, work: number) {
    if (this.stopped) return;
    const t = this.ctx.currentTime;
    const f = this.f;
    this.pressure = pressure;
    this.pan.pan.setTargetAtTime(
      Math.min(0.75, Math.max(-0.75, x * 0.52)),
      t,
      0.045
    );
    const action = Math.min(1, work * 0.94 + speed * 0.92);
    this.filter.frequency.setTargetAtTime(
      f.friction * (1.18 - pressure * 0.59 + speed * 0.74),
      t,
      0.039
    );
    const amount =
      f.filling === 'plush' ? 0.17 : f.filling === 'gel' ? 0.185 : 0.29;
    this.rub.gain.setTargetAtTime(amount * action, t, 0.033);
    // Schedule several tiny events on a slow frame without accumulating a backlog.
    if (action < 0.02) {
      this.next = t;
      return;
    }
    this.next = Math.min(Math.max(this.next, t), t + 1 / (f.grains * action));
    while (this.next < t + 0.029) {
      this.grain(this.next, (0.57 + pressure * 0.42) * Math.sqrt(action));
      this.next += between(0.48, 1.52) / (f.grains * action);
    }
  }
  stop() {
    if (this.stopped) return;
    this.stopped = true;
    const t = this.ctx.currentTime;
    this.rub.gain.cancelScheduledValues(t);
    this.rub.gain.setTargetAtTime(0, t, 0.012);
    this.source.stop(t + 0.095);
  }
  lift() {
    if (this.stopped) return;
    this.stop();
    const f = this.f,
      t = this.ctx.currentTime;
    const a = 0.52 + this.pressure * 0.48;
    this.grit(
      t,
      f.friction * 1.27,
      f.release,
      (f.filling === 'plush' ? 0.16 : 0.3) * a,
      0.54
    );
    if (f.filling === 'gel' || f.filling === 'dough') {
      this.tone(t, f.resonance * 1.38, f.resonance * 4.6, 0.121, 0.205 * a);
      this.grain(t + 0.038, a * 0.76);
    } else if (f.filling === 'rubber') this.squeak(t, a);
    else
      for (let i = 0; i < 6; i++)
        this.grain(t + f.release * 0.075 * i, a * (1 - i / 6) * 0.68);
  }
  burst() {
    if (this.stopped) return;
    this.stop();
    const t = this.ctx.currentTime,
      f = this.f;
    this.tone(t, f.resonance * 2.8, 44, 0.32, 0.57);
    this.grit(t, f.grainHz, 0.42, 0.72, 0.85);
    for (let i = 0; i < 18; i++) this.grain(t + 0.013 * i, 1.22 - i * 0.051);
  }
}
