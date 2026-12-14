import { expect, it } from 'vitest';
import type { Mesh } from 'three';
import { makeHands } from '@/squishy/hands';

it('flexes digits progressively and relaxes the grip without losing thumbnail alignment', () => {
  const hands = makeHands();
  const flex = (name: string) =>
    (hands.group.getObjectByName(name) as Mesh).morphTargetInfluences![0];
  try {
    for (const slow of [true, false]) {
      hands.pose(0, 0, 0, 1, slow, 0);
      const initial = hands.contacts.clone();
      hands.pose(0.46, 0, 0, 1, slow, 0);
      const partial = flex('digit0');
      expect(partial).toBeGreaterThan(0);
      expect(partial).toBeLessThan(flex('digit3'));
      expect(flex('thumb')).toBe(flex('nail'));
      hands.pose(1, 0, 0, 1, slow, 0);
      expect(flex('digit0')).toBeGreaterThan(partial);
      expect(hands.contacts.x).toBeGreaterThan(initial.x);
      expect(hands.contacts.z).toBeLessThan(initial.z);
      hands.pose(0, 0, 0, 1, slow, 0);
      expect(hands.contacts.equals(initial)).toBe(true);
      expect(flex('digit3')).toBe(0);
    }
  } finally {
    hands.dispose();
  }
});
