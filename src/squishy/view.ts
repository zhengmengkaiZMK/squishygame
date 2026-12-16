import type { Toy } from './catalog';
import type { SquishSound } from './sound';
export type PlayerProps = { toy: Toy; sound: SquishSound; view: ToyView };

// Kept outside React's render loop so a drag only redraws the WebGL scene.
export class ToyView {
  studio?: import('./studio-mesh').StudioMesh;
  yaw = 0;
  pitch = 0;
  rotate = false;
  dual = false;
  redraw?: () => void;
  onSupport?: (supported: boolean) => void;
  reset() {
    this.yaw = this.pitch = 0;
    this.redraw?.();
  }
}

export function orbit(
  el: HTMLButtonElement,
  view: ToyView,
  render: () => void,
  squeeze?: {
    ready: () => boolean;
    press: (e: PointerEvent) => void;
    move: (e: PointerEvent) => void;
    end: (e: PointerEvent) => void;
  }
) {
  let drag: number | null = null,
    px = 0,
    py = 0;
  let pending: PointerEvent | undefined;
  let pressing: number | undefined;
  let timer: number | undefined;
  function update() {
    el.dataset.yaw = String(Math.round((view.yaw * 180) / Math.PI));
    el.dataset.pitch = String(Math.round((view.pitch * 180) / Math.PI));
    el.dataset.grip = view.dual ? 'two' : 'one';
    render();
  }
  view.redraw = update;
  function turn(dx: number, dy: number) {
    view.yaw = (view.yaw + dx) % (2 * Math.PI);
    view.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, view.pitch + dy));
    update();
  }
  // Decide the gesture before applying pressure. A short tap still squeezes
  // once, and a long stroke stays a knead even after moving beyond the toy.
  function hold() {
    if (!pending) return;
    const e = pending;
    pending = undefined;
    clearTimeout(timer);
    pressing = e.pointerId;
    squeeze?.press(e);
  }
  function start(e: PointerEvent) {
    if (e.button !== 0 || drag !== null) return;
    if (pending || pressing !== undefined) {
      if (e.pointerType !== 'touch') return;
      hold();
    }
    el.setPointerCapture(e.pointerId);
    px = e.clientX;
    py = e.clientY;
    if (view.rotate || !squeeze || pressing !== undefined) {
      drag = e.pointerId;
    } else {
      pending = e;
      if (!squeeze.ready() || e.pointerType === 'pen') hold();
      else timer = window.setTimeout(hold, 165);
    }
  }
  function move(e: PointerEvent) {
    if (pending?.pointerId === e.pointerId) {
      const threshold = e.pointerType === 'touch' ? 10 : 6;
      if (Math.hypot(e.clientX - px, e.clientY - py) < threshold) return;
      clearTimeout(timer);
      pending = undefined;
      drag = e.pointerId;
    }
    if (drag === e.pointerId) {
      const gain = (Math.PI * 1.55) / el.clientWidth;
      turn((e.clientX - px) * gain, (e.clientY - py) * gain);
      px = e.clientX;
      py = e.clientY;
    } else if (!view.rotate) squeeze?.move(e);
  }
  function stop(e: PointerEvent) {
    if (pending?.pointerId === e.pointerId) {
      if (e.type === 'pointerup') hold();
      clearTimeout(timer);
      pending = undefined;
    }
    if (drag === e.pointerId) drag = null;
    if (pressing === e.pointerId) {
      pressing = undefined;
      squeeze?.end(e);
    }
  }
  function cancel() {
    clearTimeout(timer);
    pending = pressing = undefined;
    drag = null;
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || (!pending && pressing === undefined) || !squeeze?.ready())
      return;
    e.preventDefault();
    hold();
    const distance = (e.deltaY || e.deltaX) * (e.deltaMode ? 16 : 1);
    turn(Math.max(-0.5, Math.min(0.5, distance * 0.004)), 0);
  }
  function key(e: KeyboardEvent) {
    if (!view.rotate) return;
    e.stopImmediatePropagation();
    if (e.code === 'Home') {
      e.preventDefault();
      view.reset();
      return;
    }
    if (!e.code.startsWith('Arrow')) return;
    e.preventDefault();
    const step = Math.PI / 12;
    turn(
      e.code === 'ArrowLeft' ? -step : e.code === 'ArrowRight' ? step : 0,
      e.code === 'ArrowDown' ? step : e.code === 'ArrowUp' ? -step : 0
    );
  }
  el.addEventListener('pointerdown', start);
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointercancel', stop);
  el.addEventListener('lostpointercapture', stop);
  el.addEventListener('blur', cancel);
  el.addEventListener('wheel', wheel, { passive: false });
  window.addEventListener('blur', cancel);
  el.addEventListener('keydown', key, true);
  update();
  return () => {
    cancel();
    view.redraw = undefined;
    el.removeEventListener('pointerdown', start);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', stop);
    el.removeEventListener('pointercancel', stop);
    el.removeEventListener('lostpointercapture', stop);
    el.removeEventListener('blur', cancel);
    el.removeEventListener('wheel', wheel);
    window.removeEventListener('blur', cancel);
    el.removeEventListener('keydown', key, true);
  };
}
