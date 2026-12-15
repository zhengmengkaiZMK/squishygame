export const toys = [
  {
    id: 'dumpling',
    name: 'Dumpling',
    tile: '#ffda49',
    tint: 0xffeccb,
  },
  {
    id: 'berry',
    name: 'Strawberry',
    tile: '#ffb9d7',
    tint: 0xff4666,
  },
  { id: 'cat', name: 'Kitty', tile: '#c4b5ff', tint: 0xc3a7ff },
  { id: 'duck', name: 'Ducky', tile: '#ffe8ac', tint: 0xffce27 },
  { id: 'frog', name: 'Froggy', tile: '#a7f3da', tint: 0x8be865 },
  { id: 'donut', name: 'Donut', tile: '#ffbfcd', tint: 0xff8dbe },
  { id: 'bunny', name: 'Bunny', tile: '#a8ddff', tint: 0xffebec },
  { id: 'peach', name: 'Peach', tile: '#ffd5bc', tint: 0xff9568 },
  { id: 'soap', name: 'Crunchy Soap', tile: '#a8f6eb', tint: 0x47dfd8 },
  { id: 'butter', name: 'Jumbo Butter', tile: '#ffdcc0', tint: 0xffe368 },
  { id: 'egg', name: 'Crackle Egg', tile: '#ffc897', tint: 0xfff7e9 },
  { id: 'capy', name: 'Capybara', tile: '#c8edac', tint: 0xd39563 },
  { id: 'paw', name: 'Kitty Paw', tile: '#ffbadb', tint: 0xfff4e9 },
  { id: 'goldcube', name: 'Golden Cube', tile: '#ffe698', tint: 0xffbf27 },
  { id: 'crystal', name: 'Crystal Kitty', tile: '#bbceff', tint: 0x7ceafb },
  { id: 'magma', name: 'Magma Ball', tile: '#ffa47c', tint: 0xff5729 },
  { id: 'puff', name: 'Mystery Puff', tile: '#c6b1ff', tint: 0xaa77ff },
  { id: 'drop', name: 'Galaxy Drop', tile: '#a1a2ff', tint: 0x5552e8 },
  { id: 'mysterybao', name: 'Mystery Bao', tile: '#fbc1fe', tint: 0xff9fd5 },
] as const;
export const passCents = 499;
export const freeToys = toys.slice(0, 3);
export const passToys = toys.slice(freeToys.length);
export const needsPass = (toy: Toy) => passToys.some((t) => t.id === toy.id);
export const rares = [
  {
    id: 'royal',
    jewel: 1,
    weight: 847,
    tier: 'Rare',
    blurb: 'A tiny jeweled crown sits on golden folds of slow-rising dough.',
    wrap: 'steamer',
    label: 'Bamboo steamer',
    name: 'Royal Bao',
    tile: '#ffe5a9',
    tint: 0xffcb42,
  },
  {
    id: 'prism',
    jewel: 2,
    weight: 940,
    tier: 'Rare',
    blurb: 'A spiral horn and tiny wings frame this pearly rainbow pony.',
    wrap: 'chest',
    label: 'Purple treasure chest',
    name: 'Prism Pony',
    tile: '#c4e8ff',
    tint: 0x9aeaff,
  },
  {
    id: 'nova',
    jewel: 3,
    weight: 750,
    tier: 'Rare',
    blurb: 'A gold orbit circles a sunset star filled with crackly beads.',
    wrap: 'christmas',
    label: 'Christmas present',
    name: 'Nova Star',
    tile: '#ffcae6',
    tint: 0xff77be,
  },
  {
    id: 'eclipse',
    wrap: 'steamer',
    label: 'Bamboo steamer',
    name: 'Eclipse Bao',
    jewel: 4,
    weight: 3,
    tier: 'Mythic',
    tile: '#b7afff',
    tint: 0x6952ea,
    blurb:
      'A crescent cradles a star above midnight folds. Tiny wings frame a galaxy of shifting light.',
  },
  {
    id: 'noel',
    wrap: 'christmas',
    label: 'Christmas present',
    name: 'Noel Belle',
    jewel: 5,
    weight: 15,
    tier: 'Legendary',
    tile: '#ffbbca',
    tint: 0xf32650,
    blurb:
      'A velvet bow, gold stars and a ribbon of light turn this ruby bauble into a little holiday gift.',
  },
  {
    id: 'aurora',
    wrap: 'chest',
    label: 'Purple treasure chest',
    name: 'Aurora Dragon',
    jewel: 6,
    weight: 60,
    tier: 'Epic',
    tile: '#abf2eb',
    tint: 0x56e5c9,
    blurb:
      'A mint dragon with curled horns and lilac fins. Its jelly belly shimmers like the northern lights.',
  },
  {
    id: 'sakura',
    wrap: 'steamer',
    label: 'Bamboo steamer',
    name: 'Sakura Bao',
    jewel: 7,
    weight: 150,
    tier: 'Super Rare',
    tile: '#ffd0e1',
    tint: 0xff91bc,
    blurb:
      'A cherry blossom nestles between two kitten ears on a soft pink dumpling.',
  },
  {
    id: 'holly',
    wrap: 'christmas',
    label: 'Christmas present',
    name: 'Holly Pudding',
    jewel: 8,
    weight: 235,
    tier: 'Super Rare',
    tile: '#ffe2ad',
    tint: 0xba5725,
    blurb:
      'A bouncy caramel pudding in a snowy icing cap, topped with holly and bright red berries.',
  },
] as const;
export type RareToy = (typeof rares)[number];
export const gifts = [...toys, ...rares] as const;
export type Toy = (typeof gifts)[number];
export const rareCents = 990;
export function isRare(toy: Toy): toy is RareToy {
  return rares.some((r) => r.id === toy.id);
}
export function priceOf(toy: Toy) {
  return isRare(toy) ? rareCents : cents;
}
export function usd(amount: number) {
  return '$' + (amount / 100).toFixed(2);
}

export const doors = 12;
export const cents = 199;
export const base = (
  import.meta.env.VITE_BASE_URL || 'http://localhost:3001'
).replace(/\/$/, '');
