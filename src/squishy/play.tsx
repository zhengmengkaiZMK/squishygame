import { tr } from '@/squishy/language';
import { useEffect, useRef, useState } from 'react';
import { orbit, type PlayerProps } from './view';
import type { scene } from './scene';

export function Play({ toy, sound, view }: PlayerProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const canvas = el.querySelector('canvas')!;
    let mesh: ReturnType<typeof scene> | undefined;
    let active = true;
    import('./scene')
      .then(({ scene }) => {
        if (active) {
          mesh = scene(canvas, toy, view);
          view.onSupport?.(true);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) view.onSupport?.(false);
        /* Flat preview remains playable without WebGL. */
      });
    let frame = 0,
      pointer: number | null = null,
      started = 0,
      last = 0,
      s = 0,
      v = 0,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      tx = 0,
      ty = 0,
      burst = 0,
      explosion = 0,
      lookX = 0,
      lookY = 0,
      aimX = 0,
      aimY = 0;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (n: number, max = 1) => Math.min(max, Math.max(-max, n));
    function tick(time: number) {
      const dt = Math.min(0.033, Math.max(0.001, (time - last) / 1000));
      last = time;
      const down = pointer !== null;
      const age = Math.max(0, (time - started) / 1000);
      const target = down
        ? Math.min(
            1,
            0.32 + 0.47 * (1 - Math.exp(-3 * age)) + (0.22 * age) / 1.6
          )
        : 0;
      if (down && !burst && age > 1.58) {
        burst = time;
        sound.pop();
        el.dataset.state = 'burst';
        navigator.vibrate?.(24);
      }
      if (down && !burst)
        sound.motion(
          s,
          Math.min(1, Math.hypot(tx - dx, ty - dy) * 5),
          x + dx,
          Math.max(0.29, 1 - age * 0.43)
        );
      // Damped spring, subdivided to stay stable on slower devices.
      for (let i = 0; i < 4; i++) {
        v +=
          (((target - s) * (down ? 192 : 118) -
            v * (down ? 21 : reduced ? 22 : 10)) *
            dt) /
          4;
        s += (v * dt) / 4;
      }
      dx += ((down ? tx : 0) - dx) * dt * 16;
      dy += ((down ? ty : 0) - dy) * dt * 16;
      const duration = burst ? Math.max(0, (time - burst) / 1000) : 0;
      explosion = Math.min(
        1,
        Math.max(
          0,
          explosion + (burst && (down || duration < 0.16) ? dt * 6 : -dt * 4.5)
        )
      );
      const wave = reduced ? 0 : Math.sin(age * 23) * (0.008 * s + 0.006 * v);
      lookX += (aimX - lookX) * dt * 12;
      lookY += (aimY - lookY) * dt * 12;
      mesh?.draw(s, x, y, dx, dy, wave, explosion, duration, lookX, lookY);
      el.style.setProperty('--p', String(s));
      el.style.setProperty('--pop', String(explosion));
      if (
        !down &&
        Math.abs(s) +
          Math.abs(v) +
          explosion +
          Math.abs(lookX - aimX) +
          Math.abs(lookY - aimY) <
          0.004
      ) {
        mesh?.draw(0, 0, 0, 0, 0, 0, 0, 0, aimX, aimY);
        frame = 0;
        el.dataset.state = 'idle';
        return;
      }
      if (down && duration > 1.6) {
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    function pos(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      return [
        ((e.clientX - r.left - r.width / 2) * 3.7) / r.height,
        ((r.top + r.height / 2 - e.clientY) * 3.7) / r.height,
      ];
    }
    function begin(id: number, a = 0, b = 0) {
      if (pointer !== null) return;
      pointer = id;
      aimX = aimY = 0;
      started = last = performance.now();
      x = clamp(a, 0.89);
      y = clamp(b, 0.69);
      burst = explosion = tx = ty = 0;

      el.dataset.state = 'pressing';
      v += 2.2;
      if (!frame) frame = requestAnimationFrame(tick);
      sound.press(toy, x);
    }
    function press(e: PointerEvent) {
      if (e.button !== 0 || pointer !== null) return;
      el.setPointerCapture(e.pointerId);
      begin(e.pointerId, ...pos(e));
    }
    function gaze(a = 0, b = 0) {
      aimX = clamp(a) * 0.13;
      aimY = clamp(b) * 0.09;
      if (!frame && pointer === null) frame = requestAnimationFrame(tick);
    }
    const leave = () => gaze();
    function move(e: PointerEvent) {
      if (
        !view.dual &&
        !reduced &&
        pointer === null &&
        e.pointerType === 'mouse'
      ) {
        gaze(...pos(e));
        return;
      }
      if (e.pointerId !== pointer) return;
      const [a, b] = pos(e);
      tx = clamp(a - x, 0.54);
      ty = clamp(b - y, 0.47);
    }
    function end(e?: PointerEvent) {
      if (pointer === null || (e && e.pointerId !== pointer)) return;
      pointer = null;
      sound.release(!!burst);
      el.dataset.state = 'released';
      if (!frame) frame = requestAnimationFrame(tick);
    }
    const stop = () => end();
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (e.type === 'keyup') end();
        else if (!e.repeat) begin(-1);
      }
    };
    const unbind = orbit(el, view, () => {
      if (view.rotate || view.dual) aimX = aimY = lookX = lookY = 0;
      if (!frame) mesh?.draw(0, 0, 0, 0, 0, 0, 0, 0);
    });
    el.dataset.ready = 'true';
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('keydown', key);
    el.addEventListener('keyup', key);
    el.addEventListener('blur', stop);
    window.addEventListener('blur', stop);
    return () => {
      active = false;
      unbind();
      sound.cancel();
      cancelAnimationFrame(frame);
      mesh?.dispose();
      el.removeEventListener('pointerdown', press);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('lostpointercapture', end);
      el.removeEventListener('keydown', key);
      el.removeEventListener('keyup', key);
      el.removeEventListener('blur', stop);
      window.removeEventListener('blur', stop);
    };
  }, [toy, sound, view]);
  return (
    <button
      type="button"
      className="squeeze"
      ref={ref}
      data-testid="toy"
      data-state="idle"
      aria-label={tr('Press and hold to squish') + ' ' + tr(toy.name)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="shadow" />
      <canvas style={{ opacity: ready ? 1 : 0 }} />
      {!ready && (
        <img
          draggable={false}
          fetchPriority="high"
          src={'/toys/' + toy.id + '.webp'}
          alt={tr(toy.name) + ' squishy'}
        />
      )}
      <span className="pops">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ rotate: i * 30 + 'deg' }} />
        ))}
      </span>
    </button>
  );
}
