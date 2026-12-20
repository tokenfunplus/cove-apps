import { spare, firstFish } from './supplies.js';
// All islands share one calendar and inventory. Game mechanics are deterministic
// so a save can be resumed in the middle of an excursion.
export const areas = {
  mine: {
    name: 'Crystal Ridge',
    x: -17,
    z: -12,
    icon: 'mine',
    hint: 'Strike ore and solve the crystal sequence.',
  },
  pasture: {
    name: 'Clover Hill',
    x: 0,
    z: -12,
    icon: 'wool',
    hint: 'Shear the flock. Bring apples to win their trust.',
  },
  village: {
    name: 'Lantern Port',
    x: 17,
    z: -12,
    icon: 'village',
    hint: 'Cook, craft and restore the lighthouse.',
  },
  forest: {
    name: 'Maple Woods',
    x: -17,
    z: 2,
    icon: 'forest',
    hint: 'Collect fallen wood, apples and mushrooms.',
  },
  farm: { name: 'Cozy Cove', x: 0, z: 0, icon: 'house', hint: 'Plant, fish and rest in your cottage.' },
  beach: {
    name: 'Pearl Bay',
    x: 17,
    z: 2,
    icon: 'beach',
    hint: 'Gather shells and search for buried pearls.',
  },
};
export const locations = Object.keys(areas);
export const resources = {
  wood: { name: 'Timber', price: 4, area: 'forest', count: 3, verb: 'Cut timber' },
  apple: { name: 'Apple', price: 6, area: 'forest', count: 2, verb: 'Pick apples' },
  mushroom: { name: 'Mushroom', price: 7, area: 'forest', count: 2, verb: 'Forage mushrooms' },
  ore: { name: 'Iron', price: 6, area: 'mine', count: 3, verb: 'Mine iron' },
  gem: { name: 'Crystal', price: 12, area: 'mine', count: 2, verb: 'Mine crystal' },
  shell: { name: 'Seashell', price: 5, area: 'beach', count: 3, verb: 'Collect shell' },
  pearl: { name: 'Pearl', price: 18, area: 'beach', count: 3, verb: 'Hunt for treasure' },
  wool: { name: 'Wool', price: 9, area: 'pasture', count: 3, verb: 'Shear sheep' },
};
export const nodes = Object.fromEntries(
  Object.entries(resources).flatMap(([key, r]) =>
    Array.from({ length: r.count }, (_, i) => [(key === 'pearl' ? 'dig' : key) + (i + 1), key]),
  ),
);
export const stalls = {
  kitchen: { name: 'Teo’s kitchen', icon: 'soup' },
  trade: { name: 'Harbor exchange', icon: 'bag' },
  smith: { name: 'Workshop', icon: 'hammer' },
  keeper: { name: 'Lighthouse', icon: 'lighthouse' },
  cave: { name: 'Crystal echo', icon: 'gem' },
  mill: { name: 'Wool mill', icon: 'wool' },
};
export const tools = [
  { icon: 'boots', name: 'Trail boots', cost: { wool: 1, wood: 2 }, detail: 'Move 60% faster on foot.' },
  {
    icon: 'pickaxe',
    name: 'Iron pick',
    cost: { wood: 2, ore: 3 },
    detail: 'Find twice as much iron and crystal.',
  },
  {
    icon: 'sprinkler',
    name: 'Garden sprinkler',
    cost: { ore: 4, wood: 3, shell: 2 },
    detail: 'Waters every bed, including new seeds.',
  },
];
export const dishes = [
  { icon: 'soup', name: 'Woodland soup', cost: { mushroom: 1, carrot: 1 }, pay: 28 },
  { icon: 'pie', name: 'Orchard tart', cost: { apple: 1, berry: 1 }, pay: 47 },
  { icon: 'skewer', name: 'Dockside skewer', cost: { fish: 1, mushroom: 1 }, pay: 38 },
];
export const stages = [
  { icon: 'wood', name: 'Repair the stairs', cost: { wood: 3, ore: 2 } },
  { icon: 'hammer', name: 'Raise the lantern', cost: { ore: 4, wool: 2, shell: 3 } },
  { icon: 'lighthouse', name: 'Polish the lens', cost: { gem: 4, pearl: 2, flower: 1 } },
];
export const fresh = () => ({
  area: 'farm',
  visited: ['farm'],
  stock: Object.fromEntries(Object.keys(resources).map((key) => [key, 0])),
  gathered: [],
  tools: [],
  dishes: [0, 0, 0],
  stage: 0,
  echo: 0,
  dug: [[], [], []],
  fed: [],
  woven: 0,
  daysLit: 0,
});
const int = (n) => Number.isSafeInteger(n) && n >= 0;
const isKey = (table, id) => typeof id === 'string' && Object.hasOwn(table, id);
const subset = (a, keys) =>
  Array.isArray(a) && new Set(a).size === a.length && a.every((k) => keys.includes(k));
export function validTrip(t) {
  return (
    t &&
    locations.includes(t.area) &&
    subset(t.visited, locations) &&
    t.visited.includes('farm') &&
    t.visited.includes(t.area) &&
    t.stock &&
    Object.keys(resources).every((k) => int(t.stock[k])) &&
    subset(t.gathered, Object.keys(nodes)) &&
    subset(
      t.tools,
      tools.map((o) => o.icon),
    ) &&
    Array.isArray(t.dishes) &&
    t.dishes.length === 3 &&
    t.dishes.every(int) &&
    int(t.stage) &&
    t.stage <= stages.length &&
    int(t.echo) &&
    t.echo <= 3 &&
    int(t.woven) &&
    int(t.daysLit) &&
    subset(t.fed, ['wool1', 'wool2', 'wool3']) &&
    Array.isArray(t.dug) &&
    t.dug.length === 3 &&
    t.dug.every((row) =>
      subset(
        row,
        Array.from({ length: 16 }, (_, i) => i),
      ),
    )
  );
}
export function nextMorning(s) {
  const t = s.trip;
  t.area = 'farm';
  t.dug = [[], [], []];
  t.gathered = [];
  t.echo = 0;
  t.fed = [];
  if (t.stage === stages.length) {
    s.coins += 18;
    t.daysLit++;
  }
}
export const available = (s, k) => {
  if (k === 'fish') return s.bag.slice(3).reduce((a, b, i) => a + spare(s, i + 3), 0);
  const index = ['carrot', 'berry', 'flower'].indexOf(k);
  return index >= 0 ? spare(s, index) : s.trip.stock[k];
};
export const affordable = (s, cost) => Object.entries(cost).every(([k, n]) => available(s, k) >= n);
function use(s, cost) {
  if (!affordable(s, cost)) return false;
  for (const [k, n] of Object.entries(cost)) {
    // Cook with the least valuable catch first.
    const i = k === 'fish' ? firstFish(s) : ['carrot', 'berry', 'flower'].indexOf(k);
    if (i >= 0) s.bag[i] -= n;
    else s.trip.stock[k] -= n;
  }
  return true;
}
export function echoNotes(day, level) {
  let n = (day * 179 + level * 23131) % 65521;
  return Array.from({ length: 3 + level }, () => {
    n = (n * 157 + 79) % 65521;
    return n % 4;
  });
}
export function treasure(day, id) {
  return (day * 7 + Number(id.at(-1)) * 11 + Math.floor(day / 4) * 3) % 16;
}
export const distance = (a, b) =>
  Math.abs((a % 4) - (b % 4)) + Math.abs(Math.floor(a / 4) - Math.floor(b / 4));
export function yieldCount(s, key) {
  if (key === 'ore' && s.friends[0].hearts >= 2 && !s.trip.gathered.some((i) => nodes[i] === 'ore'))
    return s.trip.tools.includes('pickaxe') ? 3 : 2;
  return key === 'wood' ||
    key === 'apple' ||
    (s.trip.tools.includes('pickaxe') && ['gem', 'ore'].includes(key))
    ? 2
    : 1;
}
function sale(s, n) {
  s.coins += n;
  s.sold += n;
}
export function conduct(s, event, v) {
  const t = s.trip,
    stock = t.stock;
  if (s.room && event !== 'travel') return false;
  switch (event) {
    case 'travel':
      if (!locations.includes(v)) return false;
      s.room = false;
      t.area = v;
      if (!t.visited.includes(v)) t.visited.push(v);
      return true;
    case 'gather': {
      if (!isKey(nodes, v)) return false;
      const k = nodes[v];
      if (k === 'pearl' || t.gathered.includes(v) || t.area !== resources[k].area) return false;
      stock[k] += yieldCount(s, k);
      t.gathered.push(v);
      return true;
    }
    case 'feed':
      if (
        t.area !== 'pasture' ||
        !isKey(nodes, v) ||
        nodes[v] !== 'wool' ||
        t.fed.includes(v) ||
        !use(s, { apple: 1 })
      )
        return false;
      t.fed.push(v);
      stock.wool++;
      return true;
    case 'weave':
      if (t.area !== 'pasture' || !use(s, { wool: 2 })) return false;
      t.woven++;
      sale(s, 34);
      return true;
    case 'dig': {
      const id = v?.id,
        cell = v?.cell;
      if (
        t.area !== 'beach' ||
        !isKey(nodes, id) ||
        nodes[id] !== 'pearl' ||
        !int(cell) ||
        cell > 15 ||
        t.gathered.includes(id)
      )
        return false;
      const tried = t.dug[+id.at(-1) - 1];
      if (tried.includes(cell)) return false;
      tried.push(cell);
      if (cell === treasure(s.day, id)) {
        stock.pearl++;
        t.gathered.push(id);
        if (tried.length <= 4) sale(s, 8);
      }
      return true;
    }
    case 'echo':
      if (
        t.area !== 'mine' ||
        t.echo >= 3 ||
        !Array.isArray(v) ||
        v.length !== 3 + t.echo ||
        !echoNotes(s.day, t.echo).every((n, i) => v[i] === n)
      )
        return false;
      t.echo++;
      stock.gem += t.echo;
      return true;
    case 'build': {
      const tool = tools[v];
      if (t.area !== 'village' || !int(v) || !tool || t.tools.includes(tool.icon) || !use(s, tool.cost))
        return false;
      t.tools.push(tool.icon);
      if (tool.icon === 'sprinkler') for (const p of s.plots) if (p) p.wet = true;
      return true;
    }
    case 'cook': {
      const recipe = dishes[v];
      if (t.area !== 'village' || !int(v) || !recipe || !use(s, recipe.cost)) return false;
      t.dishes[v]++;
      sale(s, recipe.pay + (s.friends[1].hearts >= 2 ? 5 : 0));
      return true;
    }
    case 'trade':
      if (t.area !== 'village' || !isKey(resources, v) || !stock[v]) return false;
      stock[v]--;
      sale(s, resources[v].price);
      return true;
    case 'repair':
      if (t.area !== 'village' || t.stage !== v || !stages[v] || !use(s, stages[v].cost)) return false;
      t.stage++;
      sale(s, 25 * t.stage);
      return true;
    default:
      return false;
  }
}
