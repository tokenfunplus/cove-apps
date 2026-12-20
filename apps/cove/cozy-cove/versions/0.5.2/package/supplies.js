export const crops = [
  { name: 'Carrot', icon: 'carrot', days: 1, cost: 0, price: 5 },
  { name: 'Strawberry', icon: 'berry', days: 2, cost: 4, price: 19 },
  { name: 'Sunflower', icon: 'flower', days: 3, cost: 8, price: 36 },
];
export const fish = [
  { name: 'Silver sprat', icon: 'fish', price: 6 },
  { name: 'Coral bream', icon: 'bream', price: 10 },
  { name: 'Sunfin', icon: 'fin', price: 15 },
  { name: 'Moon ray', icon: 'ray', price: 24 },
];
export const items = [...crops, ...fish];
export function availableFish(s) {
  // A full day's fishing always includes a common catch and a rarer one.
  return [
    [0, 1, 2],
    [1, 0, 3],
    [0, 2, 1],
    [2, 1, 3],
  ][(s.day - 1) % 4][s.caught];
}

const mira = 'Mira, lighthouse keeper';
const teo = 'Teo, harbor cook';
const nell = 'Nell, ferry painter';
const letters = [
  {
    from: mira,
    index: 0,
    text: 'Could you spare a carrot for my soup? It gets chilly up in the lighthouse.',
  },
  { from: teo, cast: 1, text: 'The grill is hot! Can you bring me a {fish} for the ferry captain?' },
  { from: teo, index: 1, text: 'I baked a little cake for Nell. May I have a strawberry for the top?' },
  {
    from: nell,
    cast: 2,
    text: 'Could I sketch a {fish} from your catch? I need a new design for the ferry.',
  },
  {
    from: mira,
    index: 2,
    text: 'I found a blue bottle on the beach. Could I have a sunflower to put in it?',
  },
  { from: teo, cast: 0, text: 'The crew is coming home early. Can you bring a {fish} for my chowder?' },
  {
    from: nell,
    cast: 1,
    text: 'My niece is making a book of sea life. Could we draw a {fish} together?',
  },
];

export function request(s) {
  // The weekly letters follow the four-day tide, even after the last cast.
  const { from, index: crop, cast, text } = letters[(s.day - 1) % letters.length];
  const index = crop ?? crops.length + availableFish({ day: s.day, caught: cast });
  return {
    from,
    index,
    text: text.replace('{fish}', items[index].name.toLowerCase()),
    reward: items[index].price + 7,
  };
}

// Protect one unit of today's request until delivery or explicit release for the day.
export function reserved(s, i) {
  return !s.delivered && s.releaseDay !== s.day && s.bag[i] > 0 && request(s).index === i ? 1 : 0;
}
export const spare = (s, i) => s.bag[i] - reserved(s, i);
export const saleValue = (s) => items.reduce((v, item, i) => v + item.price * spare(s, i), 0);
export const firstFish = (s) => s.bag.findIndex((q, i) => i >= 3 && q > 0 && spare(s, i) > 0);
