import { rares, type RareToy } from './catalog';

type Wrap = RareToy['wrap'];
export const themes = rares.filter(
  (toy, i) => rares.findIndex((t) => t.wrap === toy.wrap) === i
);
export const poolFor = (wrap: Wrap) => rares.filter((t) => t.wrap === wrap);
export const ticketCount = (wrap: Wrap) =>
  poolFor(wrap).reduce((sum, t) => sum + t.weight, 0);

// Only a winning box gets a ticket. Published odds include both empty boxes.
export function prizeAt(wrap: Wrap, ticket: number) {
  if (Number.isInteger(ticket) && ticket >= 0) {
    for (const toy of poolFor(wrap)) {
      if (ticket < toy.weight) return toy;
      ticket -= toy.weight;
    }
  }
  throw new RangeError('Invalid prize ticket');
}
function chance(t: RareToy) {
  return t.weight / (3 * ticketCount(t.wrap));
}
export const ranked = [...rares].sort((a, b) => chance(a) - chance(b));
export const rankOf = (t: RareToy) =>
  ranked.findIndex((item) => item.id === t.id) + 1;
export const odds = (t: RareToy) => (chance(t) * 100).toFixed(2) + '%';
