import { expect, it } from 'vitest';
import { codes, pageUrl } from '@/squishy/language';
import { gifts, rares } from '@/squishy/catalog';
import { products } from '@/squishy/products';
const dictionaries = import.meta.glob<Record<string, string>>(
  '../../src/squishy/translations/*.json',
  { eager: true, import: 'default' }
);
const keys = Object.keys(Object.values(dictionaries)[0]).sort();
const slots = (s: string) => s.match(/\{\d+\}/g)?.sort() ?? [];
for (const code of codes.filter((c) => c !== 'en')) {
  it('keeps all placeholders and toy labels in ' + code, () => {
    const dict =
      dictionaries['../../src/squishy/translations/' + code + '.json'];
    expect(Object.keys(dict).sort()).toEqual(keys);
    for (const key of keys) {
      expect(dict[key].trim()).not.toBe('');
      expect(slots(dict[key]), key).toEqual(slots(key));
    }
    for (const label of [
      ...gifts.map((t) => t.name),
      ...rares.flatMap((t) => [t.label, t.tier, t.blurb]),
      ...products.flatMap((p) => [p.name, p.category]),
    ])
      expect(dict[label], label).toBeTruthy();
    expect(pageUrl('/#advent=abc', code)).toBe('/' + code + '/#advent=abc');
    expect(pageUrl('/code?c=AB12', code)).toBe('/' + code + '/code?c=AB12');
    expect(pageUrl('https://example.org', code)).toBe('https://example.org');
  });
}
