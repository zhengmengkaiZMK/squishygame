import { tr } from '@/squishy/language';
import { useEffect, useRef, useState } from 'react';
import { IconRotateClockwise } from '@tabler/icons-react';
import { orbit, type PlayerProps } from './view';
import { materials } from './materials';
import { Pressure } from './pressure';

export function SlowPlay({ toy, sound, view }: PlayerProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const reset = useRef<HTMLButtonElement>(null);
  const gauge = useRef<HTMLProgressElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = ref.current!,
      canvas = el.querySelector('canvas')!,
      meter = gauge.current!,
      resetButton = reset.current!;
    const pad = new Pressure(materials[toy.id]);
    let active = true,
      draw: ((explosion: number, age: number) => void) | undefined,
      dispose: (() => void) | undefined;
    let align: (() => void) | undefined;
    import('./scene')
      .then(({ scene }) => {
        if (!active) return;
        const stage = scene(canvas, toy, view, pad);
        align = stage.align;
        view.onSupport?.(true);
        draw = (explosion, age) =>
          stage.draw(0, x, y, 0, 0, 0, explosion, age, 0, 0, grip);
        dispose = stage.dispose;
        setReady(true);
      })
      .catch(async () => {
        if (!active) return;
        view.onSupport?.(false);
        const { fallback } = await import('./slow-preview');
        const paint = await fallback(canvas, toy, pad);
        if (active) {
          draw = paint;
          setReady(true);
        }
      })
      .catch(() => {
        if (active) setReady(false);
      });
    const percent = meter.nextElementSibling!;
    let frame = 0,
      last = 0,
      burst = 0;
    let pointer: number | null = null;
    let x = 0,
      y = toy.id === 'donut' ? -0.62 : 0,
      tx = x,
      ty = y;
    let grip = 0;
    let force = 1,
      releaseTime = 0;
    function render(explosion = 0, age = 0) {
      const value = burst ? 100 : Math.min(99, Math.ceil(pad.load * 100));
      if (meter.value !== value) {
        meter.value = value;
        percent.textContent = value + '%';
      }
      el.style.setProperty('--pop', String(explosion));
      el.style.setProperty('--p', String(pad.load * 0.5));
      draw?.(explosion, age);
    }
    function clear() {
      cancelAnimationFrame(frame);
      frame = last = burst = 0;
      sound.cancel();
      pointer = null;
      pad.reset();
      grip = 0;
      el.dataset.state = 'idle';
      render();
    }
    function checkBurst(time: number) {
      if (pad.load < 1 || burst) return;
      burst = time;
      sound.pop();
      navigator.vibrate?.(22);
      el.dataset.state = 'burst';
    }
    function tick(time: number) {
      frame = 0;
      const down = pointer !== null;
      const elapsed = Math.max(0.001, (time - last) / 1000);
      if (!down && !burst && time - releaseTime > 450 && elapsed < 0.063) {
        frame = requestAnimationFrame(tick);
        return;
      }
      last = time;
      const target =
        down && view.dual && !burst && pad.hit(tx, ty)
          ? Math.min(1, 0.24 + 0.82 * pad.intensity)
          : 0;
      grip += (target - grip) * (1 - Math.exp(-elapsed * 12));
      if (!burst) {
        // Interpolate strokes through the pressure field, including on slower GPUs.
        const dt = down ? Math.min(0.22, elapsed) : elapsed;
        const steps = down
          ? Math.min(
              14,
              Math.max(
                Math.ceil(dt / 0.03),
                Math.ceil(Math.hypot(tx - x, ty - y) / 0.075)
              )
            )
          : 1;
        const dx = (tx - x) / steps,
          dy = (ty - y) / steps;
        for (let i = 0; i < steps; i++) {
          x += dx;
          y += dy;
          pad.step(dt / steps, down, x, y, force);
        }
        if (down) sound.motion(pad.intensity, pad.speed, x, pad.work);
        checkBurst(time);
      }
      const age = burst ? (time - burst) / 1000 : 0;
      if (burst && age >= 1.55) {
        clear();
        return;
      }
      if (burst && age > 0.23 && pad.load > 0) pad.reset();
      if (!burst && !down && pad.load < 0.00012) {
        clear();
        return;
      }
      const explosion = burst
        ? Math.max(0, Math.min(1, age * 5.8, (1.55 - age) * 2.2))
        : 0;
      render(explosion, age);
      frame = requestAnimationFrame(tick);
    }
    function position(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      return [
        ((e.clientX - r.left - r.width / 2) * 3.7) / r.height,
        (0.5 - (e.clientY - r.top) / r.height) * 3.7,
      ] as const;
    }
    function begin(id: number, a: number, b: number, p = 1) {
      if (!draw || burst || pointer !== null) return false;
      align?.();
      pad.pair = view.dual;
      if (!pad.hit(a, b)) return false;
      x = tx = a;
      y = ty = b;
      pointer = id;
      force = p;
      el.dataset.state = 'pressing';
      last = performance.now();
      pad.step(0.06, true, x, y, force);
      sound.press(toy, x);
      checkBurst(last);
      render();
      if (!frame) frame = requestAnimationFrame(tick);
      return true;
    }
    function strength(e: PointerEvent) {
      return e.pointerType === 'pen' ? 0.55 + e.pressure * 0.83 : 1;
    }
    function press(e: PointerEvent) {
      if (e.button !== 0) return;
      if (begin(e.pointerId, ...position(e), strength(e)))
        el.setPointerCapture(e.pointerId);
    }
    function move(e: PointerEvent) {
      if (pointer !== e.pointerId || burst) return;
      [tx, ty] = position(e);
      force = strength(e);
    }
    function end(e?: PointerEvent) {
      if (pointer === null || (e && pointer !== e.pointerId)) return;
      pointer = null;
      releaseTime = performance.now();
      if (!burst) {
        pad.step(0, false, x, y);
        el.dataset.state = 'recovering';
        sound.release(false);
      }
    }
    function stop() {
      end();
    }
    function key(e: KeyboardEvent) {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        if (e.type === 'keyup') {
          if (pointer === -1) end();
        } else if (!e.repeat && !begin(-1, tx, ty))
          begin(-1, 0, toy.id === 'donut' ? -0.62 : 0);
      } else if (
        e.type === 'keydown' &&
        e.code.startsWith('Arrow') &&
        pointer === -1
      ) {
        e.preventDefault();
        const limit = (v: number) => Math.max(-1.12, Math.min(1.12, v));
        tx = limit(
          tx +
            (e.code === 'ArrowLeft'
              ? -0.085
              : e.code === 'ArrowRight'
                ? 0.085
                : 0)
        );
        ty = limit(
          ty +
            (e.code === 'ArrowDown' ? -0.085 : e.code === 'ArrowUp' ? 0.085 : 0)
        );
      }
    }
    const unbind = orbit(el, view, () => {
      if (!burst) render();
    });
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointermove', move);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('blur', stop);
    el.addEventListener('keyup', key);
    el.addEventListener('keydown', key);
    window.addEventListener('blur', stop);
    resetButton.addEventListener('click', clear);
    return () => {
      active = false;
      unbind();
      cancelAnimationFrame(frame);
      sound.cancel();
      dispose?.();
      el.removeEventListener('pointerdown', press);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('lostpointercapture', end);
      el.removeEventListener('blur', stop);
      el.removeEventListener('keyup', key);
      el.removeEventListener('keydown', key);
      window.removeEventListener('blur', stop);
      resetButton.removeEventListener('click', clear);
    };
  }, [toy, sound, view]);
  return (
    <>
      <button
        ref={ref}
        className="squeeze slow-toy"
        type="button"
        data-testid="toy"
        data-ready={ready}
        data-state="idle"
        aria-label={tr('Press and drag to knead') + ' ' + tr(toy.name)}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="shadow" />
        <canvas style={{ opacity: ready ? 1 : 0 }} />
        {!ready && <img src={'/toys/' + toy.id + '.webp'} alt="" />}
        <span className="pops">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ rotate: i * 30 + 'deg' }} />
          ))}
        </span>
      </button>
      <div className="pressure-meter">
        <progress
          ref={gauge}
          aria-label={tr('Overall pressure')}
          max={100}
          value={0}
        />
        <span>0%</span>
        <button
          ref={reset}
          type="button"
          aria-label={tr('Reset squishy')}
          title={tr('Reset squishy')}
        >
          <IconRotateClockwise />
        </button>
      </div>
    </>
  );
}
