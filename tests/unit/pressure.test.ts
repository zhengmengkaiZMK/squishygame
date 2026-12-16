import { describe, it, expect } from 'vitest';
import { Pressure, cell, size } from '@/squishy/pressure';
import { materials } from '@/squishy/materials';
import { gifts } from '@/squishy/catalog';

function surface() {
  const p = new Pressure(materials.dumpling);
  p.surface(
    [-0.88, -0.78, 0, 0.88, -0.78, 0, 0.88, 0.78, 0, -0.88, 0.78, 0],
    [0, 1, 2, 0, 2, 3]
  );
  return p;
}
const index = (x: number, y = 0) =>
  Math.round(cell(x)) + size * Math.round(cell(y));
function hold(p: Pressure, x: number, y: number, steps: number) {
  for (let i = 0; i < steps; i++) p.step(0.025, true, x, y);
}
describe('Slow press', () => {
  it('rejects empty regions of the projected mesh', () => {
    const p = new Pressure(materials.donut);
    p.surface(
      [-0.8, 0, 0, -0.2, 0, 0, -0.5, 0.8, 0, 0.8, 0, 0, 0.2, 0, 0, 0.5, 0.8, 0],
      [0, 1, 2, 3, 4, 5]
    );
    expect(p.hit(0.5, 0.21)).toBe(true);
    expect(p.hit(-0.5, 0.21)).toBe(true);
    expect(p.hit(0, 0.21)).toBe(false);
    hold(p, 0, 0.21, 4);
    expect(p.load).toBe(0);
  });
  it('deepens a local imprint and recovers in two phases', () => {
    const p = surface();
    const k = index(0.35);
    hold(p, 0.35, 0, 3);
    const tap = p.dent[k];
    expect(tap).toBeGreaterThan(0);
    hold(p, 0.35, 0, 40);
    expect(p.dent[k]).toBeGreaterThan(tap);
    expect(p.dent[index(-0.35)]).toBe(0);
    const deep = p.dent[k];
    p.step(1, false, 0, 0);
    expect(p.dent[k]).toBeGreaterThan(deep * 0.7);
    p.step(10, false, 0, 0);
    expect(p.dent[k]).toBeLessThan(deep * 0.7);
    expect(p.load).toBeGreaterThan(0);
    p.step(14, false, 0, 0);
    expect(p.load).toBe(0);
  });
  it('requires different contacts to burst and reset keeps the same toy', () => {
    const p = surface();
    hold(p, 0, 0, 400);
    expect(p.load).toBeLessThan(1);
    const knead = () => {
      for (const x of [-0.6, 0, 0.6])
        for (const y of [-0.45, 0.45]) {
          p.step(0, false, 0, 0);
          hold(p, x, y, 50);
        }
    };
    knead();
    expect(p.load).toBeLessThan(1);
    const first = p.load;
    knead();
    expect(p.load).toBeGreaterThan(first);
    knead();
    expect(p.load).toBe(1);
    p.reset();
    expect(p.load).toBe(0);
    expect(p.dent.some(Boolean)).toBe(false);
    expect(p.hit(0, 0)).toBe(true);
  });
  it.each([
    false,
    true,
  ])('paces continuous strokes with paired grip %s', (pair) => {
    const p = surface();
    p.pair = pair;
    // Alternate smooth motion with batched moves from a slower pointer.
    for (let step = 1; step <= 640; step++) {
      const time = step <= 240 ? step / 40 : Math.floor(step / 4) / 10;
      p.step(0.025, true, 0.64 * Math.sin(3 * time), 0.44 * Math.sin(6 * time));
      if (step === 200) {
        expect(p.load).toBeGreaterThan(0.2);
        expect(p.load).toBeLessThan(0.5);
      }
      if (step === 400) expect(p.load).toBeLessThan(1);
    }
    expect(p.load).toBe(1);
  });
  it('drags material with the stroke and relaxes sideways movement first', () => {
    const p = surface();
    hold(p, -0.4, 0, 10);
    for (let i = 1; i <= 16; i++) p.step(0.02, true, -0.4 + i * 0.05, 0);
    expect(p.slideX[index(0)]).toBeGreaterThan(0);
    expect(p.speed).toBeGreaterThan(0);
    p.step(2, false, 0, 0);
    expect(p.slideX[index(0)]).toBeLessThan(0.01);
    expect(p.imprint[index(0)]).toBeGreaterThan(0.05);
  });
  it('assigns every toy a different sound profile', () => {
    const profiles = gifts.map(({ id }) => {
      const { filling, friction, resonance, grainHz, release } = materials[id];
      return [filling, friction, resonance, grainHz, release].join('-');
    });
    expect(new Set(profiles).size).toBe(gifts.length);
  });
});
it('two opposing thumbs compress both sides without filling the middle', () => {
  const p = surface();
  p.pair = true;
  hold(p, -0.57, 0, 32);
  expect(p.dent[index(0.57)]).toBeGreaterThan(0.5);
  expect(p.dent[index(-0.57)]).toBeCloseTo(p.dent[index(0.57)]);
  expect(p.dent[index(0)]).toBe(0);
});
it('rebuilds the hit mask for the current view', () => {
  const p = surface();
  p.clearSurface();
  p.surface(
    [0, -0.6, -0.6, 0, -0.6, 0.6, 0, 0.6, 0],
    [0, 1, 2],
    [0, 0, -1, 0, 1, 0, 1, 0, 0]
  );
  expect(p.hit(0, 0)).toBe(true);
  expect(p.hit(0.7, 0)).toBe(false);
});

it('keeps pressure when the next contact is at a new angle and releases both surfaces', () => {
  const p = surface();
  hold(p, 0.42, 0, 24);
  const first = p.load;
  p.keepLoad();
  expect(p.load).toBe(first);
  expect(p.dent.some(Boolean)).toBe(false);
  hold(p, 0, 0, 24);
  expect(p.load).toBeGreaterThan(first);
  p.step(26, false, 0, 0);
  expect(p.memory).toBe(0);
  expect(p.load).toBe(0);
});
