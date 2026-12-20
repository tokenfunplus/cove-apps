import { season } from './almanac.js';
import { firstFish, spare, items } from './supplies.js';
import { resources } from './journey.js';

// Six lots, read left to right across the two rows. Each shared edge counts once.
const edges = [
  [0, 1],
  [1, 2],
  [3, 4],
  [4, 5],
  [0, 3],
  [1, 4],
  [2, 5],
];
// Each season offers seven pairings that can all be made at once. Different
// neighbors, not just different seasonal totals, encourage a new arrangement.
const routes = [
  ['bakery', 'cafe', 'inn', 'florist', 'park', 'fish'],
  ['florist', 'park', 'inn', 'bakery', 'cafe', 'fish'],
  ['inn', 'bakery', 'park', 'fish', 'florist', 'cafe'],
  ['florist', 'inn', 'fish', 'park', 'bakery', 'cafe'],
];
const pairings = routes.map((order) => edges.map(([a, b]) => [order[a], order[b]]));
export const shops = {
  cafe: { cost: 0, rank: 1, season: 2, material: 'wood' },
  park: { cost: 14, rank: 1, season: 0, material: 'shell' },
  bakery: { cost: 22, rank: 1, season: 3, material: 'ore' },
  florist: { cost: 38, rank: 2, season: 0, material: 'wool' },
  fish: { cost: 52, rank: 3, season: 1, material: 'pearl' },
  inn: { cost: 76, rank: 4, season: 3, material: 'gem' },
};
export function buildLock(s, shop) {
  if (shops[shop].rank > s.street.rank) return 'rank';
  if (shop === 'fish' && !s.street.specials) return 'food';
  if (shop === 'inn' && !s.voyage.album.length) return 'letter';
  return null;
}
export function renovation(s, lot) {
  const shop = s.street.lots[lot],
    current = s.street.upgrades[lot];
  if (!shop || current >= 2) return null;
  const level = current + 1;
  const cost = level === 1 ? 60 : 150;
  const rank = level * 2;
  const material = level === 2 ? shops[shop].material : null;
  const ready = s.coins >= cost && s.street.rank >= rank && (!material || s.trip.stock[material] > 0);
  return { level, cost, rank, material, ready };
}
export const menus = ['plain', 'carrot', 'berry', 'fish', 'apple'];
const specials = ['carrot', 'berry', 'apple', 'fish'];
const thresholds = [0, 10, 30, 60];
const rankFor = (visitors) => thresholds.filter((n) => visitors >= n).length;
const count = (n) => Number.isSafeInteger(n) && n >= 0;
const slot = (n) => count(n) && n < 6;
const known = (shop) => typeof shop === 'string' && Object.hasOwn(shops, shop);

export function freshStreet() {
  return {
    lots: [null, 'cafe', null, null, null, null],
    upgrades: Array(6).fill(0),
    specials: 0,
    visitors: 0,
    rank: 1,
    lastOpen: 0,
    lastVisitors: 0,
    lastCoins: 0,
  };
}

// Preserve every occupied lot, including builds from before specials were tracked.
export function upgradeStreet(street) {
  if (!street || typeof street !== 'object' || 'upgrades' in street || 'specials' in street)
    return street;
  return { ...street, upgrades: Array(6).fill(0), specials: 0 };
}

export function validStreet(street) {
  if (!Array.isArray(street?.lots) || street.lots.length !== 6) return false;
  const { lots, visitors, rank, lastOpen, lastVisitors, lastCoins, upgrades, specials } = street;
  if (!Array.isArray(upgrades) || upgrades.length !== 6 || !count(specials) || specials > lastOpen)
    return false;
  if (![visitors, lastOpen, lastVisitors, lastCoins].every(count) || rank !== rankFor(visitors))
    return false;
  const seen = new Set();
  for (const [i, shop] of lots.entries()) {
    const level = upgrades[i];
    if (!count(level) || level > 2 || (level > 0 && (shop === null || rank < 2 * level))) return false;
    if (shop === null) continue;
    if (!known(shop) || seen.has(shop) || shops[shop].rank > rank) return false;
    seen.add(shop);
  }
  if (!seen.has('cafe')) return false;
  if (!lastOpen) return visitors === 0 && lastVisitors === 0 && lastCoins === 0;
  return lastVisitors > 0 && lastVisitors <= visitors && lastCoins >= lastVisitors;
}

// Protect the item set aside for today's letter. The kitchen and the mail
// boat use the same catch order, so their previews agree with this menu.
function ingredient(s, menu) {
  if (menu === 'apple')
    return {
      source: s.trip.stock,
      key: 'apple',
      price: resources.apple.price,
      stock: s.trip.stock.apple,
    };
  if (menu === 'fish') {
    const key = firstFish(s);
    const stock = s.bag.slice(3).reduce((total, _, i) => total + spare(s, i + 3), 0);
    return {
      source: s.bag,
      key,
      stock,
      price: items[key]?.price,
      held: !stock && s.bag.slice(3).some(Boolean),
    };
  }
  const key = ['carrot', 'berry'].indexOf(menu);
  if (key < 0) return null;
  const stock = spare(s, key);
  return { source: s.bag, key, stock, price: items[key].price, held: !stock && s.bag[key] > 0 };
}

export function previewStreet(s, menu = 'plain') {
  const { lots, rank, lastOpen } = s.street;
  const current = season(s.day);
  const featured = specials[current];
  const base = lots.filter(Boolean).length;
  const pairs = pairings[current];
  const links = edges.filter(([a, b]) =>
    pairs.some((pair) => pair.includes(lots[a]) && pair.includes(lots[b])),
  );
  const upgradeBonus = s.street.upgrades.reduce((n, level) => n + [0, 1, 3][level], 0);
  const seasonal = lots.flatMap((shop, i) => (shops[shop]?.season === current ? [i] : []));
  const tourists = Math.min(lots.includes('inn') ? 6 : 3, new Set(s.voyage.album).size);
  const festival = s.day % 7 === 0;
  const item = ingredient(s, menu);
  const stock = item?.stock ?? 0;
  const held = !!item?.held;
  const available = menu === 'plain' || (menus.includes(menu) && stock > 0);
  const menuBonus = item && available ? (menu === featured ? 2 : 1) : 0;
  const bonus =
    links.length * 2 + seasonal.length + tourists + upgradeBonus + menuBonus + (festival ? 3 : 0);
  const visitors = base + bonus;
  const coins = menuBonus ? visitors * 2 + item.price : visitors;
  return {
    base,
    visitors,
    coins,
    bonus,
    links,
    pairs,
    held,
    upgradeBonus,
    seasonal,
    tourists,
    festival,
    season: current,
    featured,
    menuBonus,
    stock,
    available,
    ready: available && lastOpen < s.day,
    nextRank: thresholds[rank] ?? null,
  };
}

// The caller passes a cloned island. Rejected actions leave even that copy unchanged.
export function runStreet(s, action, value) {
  const street = s?.street;
  if (!validStreet(street) || !count(s.coins) || !count(s.day) || s.day < 1 || street.lastOpen > s.day)
    return false;
  const { lots } = street;
  if (action === 'build') {
    const { lot, shop } = value ?? {};
    if (!slot(lot) || lots[lot] !== null || !known(shop) || lots.includes(shop)) return false;
    const { cost } = shops[shop];
    if (s.coins < cost || buildLock(s, shop)) return false;
    s.coins -= cost;
    lots[lot] = shop;
    return true;
  }
  if (action === 'upgrade') {
    const { lot, level } = value ?? {};
    if (!slot(lot)) return false;
    const offer = renovation(s, lot);
    if (!offer?.ready || level !== offer.level) return false;
    if (offer.material) s.trip.stock[offer.material]--;
    s.coins -= offer.cost;
    street.upgrades[lot] = level;
    return true;
  }
  if (action === 'move') {
    const { from, to } = value ?? {};
    if (!slot(from) || !slot(to) || lots[from] === lots[to]) return false;
    [lots[from], lots[to]] = [lots[to], lots[from]];
    const levels = street.upgrades;
    [levels[from], levels[to]] = [levels[to], levels[from]];
    return true;
  }
  if (action !== 'open') return false;
  const { ready, coins, visitors } = previewStreet(s, value);
  if (!ready || !count(s.coins + coins) || !count(s.sold + coins) || !count(street.visitors + visitors))
    return false;
  const item = ingredient(s, value);
  if (item) {
    item.source[item.key]--;
    street.specials++;
  }
  s.coins += coins;
  s.sold += coins;
  street.visitors += visitors;
  street.rank = rankFor(street.visitors);
  street.lastOpen = s.day;
  street.lastVisitors = visitors;
  street.lastCoins = coins;
  return true;
}
