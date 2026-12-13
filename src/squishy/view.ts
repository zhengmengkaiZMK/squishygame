import type { Toy } from './catalog';
import type { SquishSound } from './sound';
export type PlayerProps = { toy: Toy; sound: SquishSound; view: ToyView };

// Kept outside React's render loop so a drag only redraws the WebGL scene.
export class ToyView {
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
  render: () => void
) {
  let drag: number | null = null,
    px = 0,
    py = 0;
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
  function start(e: PointerEvent) {
    if (!view.rotate) return;
    e.stopImmediatePropagation();
    if (drag !== null || e.button !== 0) return;
    drag = e.pointerId;
    px = e.clientX;
    py = e.clientY;
    el.setPointerCapture(drag);
  }
  function move(e: PointerEvent) {
    if (view.rotate) e.stopImmediatePropagation();
    if (drag === null || drag !== e.pointerId) return;
    const gain = (Math.PI * 1.55) / el.clientWidth;
    turn((e.clientX - px) * gain, (e.clientY - py) * gain);
    px = e.clientX;
    py = e.clientY;
  }
  function stop() {
    drag = null;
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
  el.addEventListener('pointerdown', start, true);
  el.addEventListener('pointermove', move, true);
  el.addEventListener('lostpointercapture', stop);
  el.addEventListener('keydown', key, true);
  update();
  return () => {
    view.redraw = undefined;
    el.removeEventListener('pointerdown', start, true);
    el.removeEventListener('pointermove', move, true);
    el.removeEventListener('lostpointercapture', stop);
    el.removeEventListener('keydown', key, true);
  };
}
