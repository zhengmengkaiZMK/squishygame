import { ContactAudio } from './contact-audio';
import { materials } from './materials';
import type { Toy } from './catalog';
export class SquishSound {
  private ctx?: AudioContext;
  private output?: GainNode;
  private noise?: AudioBuffer;
  private contact?: ContactAudio;
  private muted = false;
  mute(value: boolean) {
    this.muted = value;
    if (this.ctx && this.output)
      this.output.gain.setTargetAtTime(
        value ? 0 : 0.52,
        this.ctx.currentTime,
        0.012
      );
  }
  private setup() {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext();
    this.ctx = ctx;
    const out = ctx.createGain();
    this.output = out;
    out.gain.value = this.muted ? 0 : 0.52;
    out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    this.noise = noise;
    return ctx;
  }
  private bubble(
    from: number,
    to: number,
    length: number,
    volume: number,
    delay = 0
  ) {
    const c = this.ctx;
    if (!c || !this.output) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator(),
      gain = c.createGain();
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(this.output);
    osc.start(t);
    osc.stop(t + length + 0.01);
  }
  private fizz(duration: number, hz: number, level: number) {
    const c = this.ctx;
    if (!c || !this.output || !this.noise) return;
    const t = c.currentTime;
    const source = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      g = c.createGain();
    source.buffer = this.noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = 0.65;
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(150, t + duration);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, t + 0.032);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.connect(filter).connect(g).connect(this.output);
    source.start(t, Math.random());
    source.stop(t + duration);
    return g;
  }
  press(toy: Toy, x = 0) {
    this.cancel();
    if (!window.AudioContext || this.muted) return;
    try {
      const ctx = this.setup();
      void ctx.resume();
      this.contact = new ContactAudio(
        ctx,
        this.output!,
        this.noise!,
        materials[toy.id],
        x
      );
    } catch {
      /* The toy can still be played with audio disabled. */
    }
  }
  motion(depth: number, speed: number, x: number, work: number) {
    this.contact?.move(depth, speed, x, work);
  }
  release(burst: boolean) {
    if (!burst) this.contact?.lift();
    this.cancel();
  }
  pop() {
    this.contact?.burst();
  }
  cancel() {
    this.contact?.stop();
    this.contact = undefined;
  }
  reward(step: 'start' | 'shake' | 'win' | 'miss') {
    if (this.muted || !window.AudioContext) return;
    try {
      void this.setup().resume();
    } catch {
      return;
    }
    if (step === 'shake') {
      for (let i = 0; i < 8; i++)
        this.bubble(130 + i * 34, 62 + i * 17, 0.09, 0.29, i * 0.095);
      this.fizz(0.62, 600, 0.2);
      return;
    }
    const notes =
      step === 'start'
        ? [392, 523, 659]
        : step === 'win'
          ? [523, 659, 784, 1047, 1319, 1568, 2093]
          : [392, 294, 262];
    if (step !== 'start') {
      this.bubble(390, 65, 0.35, 0.66);
      this.fizz(0.49, 3200, 0.33);
    }
    notes.forEach((hz, i) => {
      const delay = i * (step === 'win' ? 0.082 : 0.126);
      this.bubble(hz * 0.984, hz, 0.59, 0.265, delay);
      this.bubble(hz * 2, hz * 2, 0.28, 0.078, delay);
    });
  }
  dispose() {
    this.cancel();
    void this.ctx?.close();
    this.ctx = undefined;
    this.output = undefined;
    this.noise = undefined;
  }
}
