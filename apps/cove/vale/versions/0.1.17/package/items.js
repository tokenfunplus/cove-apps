import { camps, shops } from './map.js';

function item(name, desc, tier, price, active = false) {
  return { name, desc, tier, price, active };
}
export const items = {
  blade: item('Dawnblade', '+8 weapon damage.', 1, 140),
  boots: item('Wayfarer Boots', '+15% movement speed.', 1, 120),
  ring: item('Oakheart Ring', '+100 maximum health.', 1, 130),
  armor: item('Ironbark Plate', 'Take 6 less damage from each weapon hit.', 2, 240),
  crown: item('Astral Crown', '+100 maximum mana and +2 mana per second.', 3, 400),
  bow: item('Windstring', '+20% attack speed.', 2, 260),
  amulet: item('Lifebloom Charm', 'Restore 5 health per second, even in combat.', 2, 220),
  axe: item('Riftcleaver', '+24 weapon damage.', 3, 440),
  bastion: item('Bastion Seal', '+100 maximum health and −3 weapon damage taken per hit.', 2, 260),
  windstep: item('Windstep Greaves', '+15% movement speed and +2 health per second.', 2, 250),
  emberfang: item('Emberfang', '+10 weapon damage and +5% attack speed.', 2, 300),
  health: item('Healing Draught', 'Restore 200 health.', 1, 50, true),
  mana: item('Mana Draught', 'Restore 100 mana.', 1, 40, true),
  barrier: item('Sun Ward', 'Absorb 180 damage for 10s.', 2, 80, true),
  haste: item('Gale Elixir', 'Move and attack 45% faster for 10s.', 2, 70, true),
};
// A recipe consumes two different carried items. The result replaces the first
// ingredient, so crafting is also available to heroes with six full slots.
export const recipes = [
  { key: 'bastion', needs: ['ring', 'health'], cost: 80 },
  { key: 'windstep', needs: ['boots', 'health'], cost: 80 },
  { key: 'emberfang', needs: ['blade', 'haste'], cost: 90 },
  { key: 'crown', needs: ['amulet', 'mana'], cost: 160 },
  { key: 'axe', needs: ['armor', 'haste'], cost: 140 },
];
const upgrades = {
  ring: 'bastion',
  boots: 'windstep',
  blade: 'emberfang',
  bastion: 'ring',
  windstep: 'boots',
  emberfang: 'blade',
};
export function equipped(pack, key) {
  return pack.includes(key) || (!!upgrades[key] && pack.includes(upgrades[key]));
}
export function forgeError(side, recipe) {
  if (!recipe) return 'Unknown recipe.';
  const pack = carried(side);
  if (pack.includes(recipe.key))
    return side.inventory.includes(recipe.key) ? 'Already equipped.' : 'Already in reserve.';
  if (!recipe.needs.every((k) => pack.includes(k))) return 'Missing materials.';
  if (side.gold < recipe.cost) return 'Not enough gold.';
  return null;
}
export const stock = ['health', 'mana', 'barrier', 'haste', 'blade', 'boots', 'ring'];
export const sellPrice = (key) => Math.floor((items[key]?.price ?? 0) / 2);
export const nearShop = (h) => !!h && shops.some((p) => Math.hypot(h.x - p.x, h.z - p.z) <= 5);
export const itemOrders = [
  'pickup',
  'useItem',
  'dropItem',
  'sellItem',
  'buyItem',
  'swapItems',
  'forgeItem',
];
const drops = [[], ['ring', 'boots', 'blade'], ['amulet', 'armor', 'bow'], ['crown', 'axe']];
const colors = { health: '#ff5c66', mana: '#4cacff', barrier: '#ffcc57', haste: '#72f088' };
// Combat reads only inventory. Commands use a single index across belt and reserve.
export const carried = (side) => side.inventory.concat(side.reserve ?? []);
const isSlot = (n) => Number.isInteger(n) && n >= 0 && n < 12;
function setSlot(side, index, key) {
  const target = index < 6 ? side.inventory : side.reserve;
  target[index % 6] = key;
}
export function quantity(side, key) {
  return side.charges?.[key] ?? 1;
}
function addOne(side, pack, key) {
  const index = pack.indexOf(key);
  if (items[key].active && index >= 0) {
    side.charges[key] = quantity(side, key) + 1;
    return index;
  }
  const empty = pack.indexOf(null);
  setSlot(side, empty, key);
  return empty;
}
function removeOne(side, pack, index) {
  const key = pack[index],
    n = quantity(side, key);
  if (n === 1) setSlot(side, index, null);
  else if (n === 2) delete side.charges[key];
  else side.charges[key] = n - 1;
}

export function refillItem(id, tier, clears) {
  const keys = tier === 1 ? ['health', 'mana'] : ['haste', 'barrier'];
  return keys[(Math.floor(id / 2) + clears - 1) % 2];
}

export function prepareInventory(g) {
  for (const side of g.sides) {
    side.inventory ??= Array(6).fill(null);
    side.reserve ??= Array(6).fill(null);
    // In old saves each potion occupied one belt slot. Keep the first shortcut.
    if (!side.charges) {
      side.charges = {};
      const pack = carried(side);
      pack.forEach((key, i) => {
        if (!items[key]?.active || pack.indexOf(key) === i) return;
        side.charges[key] = quantity(side, key) + 1;
        setSlot(side, i, null);
      });
    }
  }
  g.loot ??= [];
  // Separate IDs keep item drops from altering unit IDs, formation order or targeting.
  g.nextLoot ??= g.loot.reduce((n, p) => Math.max(n, p.id + 1), 1000000);
}

export function applyGear(h, pack) {
  if (pack.includes('blade')) h.damage += 8;
  if (pack.includes('axe')) h.damage += 24;
  if (pack.includes('boots')) h.speed *= 1.15;
  if (pack.includes('bow')) h.period /= 1.2;
  if (pack.includes('crown')) h.maxMana += 100;
  h.mana = Math.min(h.mana, h.maxMana);
  h.armor = pack.includes('armor') ? 6 : 0;
  h.healthRegen = pack.includes('amulet') ? 5 : 0;
  h.manaRegen = pack.includes('crown') ? 2 : 0;
  if (pack.includes('bastion')) {
    h.maxHp += 100;
    h.hp += 100;
    h.armor += 3;
  }
  if (pack.includes('windstep')) {
    h.speed *= 1.15;
    h.healthRegen += 2;
  }
  if (pack.includes('emberfang')) {
    h.damage += 10;
    h.period /= 1.05;
  }
}

function space(pack, key) {
  if (!Object.hasOwn(items, key)) return 'Item no longer here.';
  if (items[key].active && pack.includes(key)) return null;
  if (!items[key].active && equipped(pack, key))
    return equipped(pack.slice(0, 6), key) ? 'Already equipped.' : 'Already in reserve.';
  if (!pack.includes(null)) return 'Inventory full.';
  return null;
}

function consume(g, h, key, protect) {
  if (h.stun > g.time) return 'Your hero is stunned.';
  if (key === 'health') {
    if (h.hp >= h.maxHp) return 'Health is full.';
    h.hp = Math.min(h.hp + 200, h.maxHp);
  } else if (key === 'mana') {
    if (h.mana >= h.maxMana) return 'Mana is full.';
    h.mana = Math.min(h.mana + 100, h.maxMana);
  } else if (key === 'barrier') {
    if (h.shield >= 180 && h.ward > g.time) return 'Shield already active.';
    protect(h, 180, g.time, 10);
  } else if (key === 'haste') {
    if (h.haste > g.time) return 'Haste already active.';
    h.haste = g.time + 10;
  } else return 'Equipment works automatically.';
  return null;
}

export function createInventory({ fx, message, updateStats, order, travel, protect, openSpot, distance }) {
  function refreshGear(g, h) {
    // Preserve the health fraction across every transfer, including swaps.
    const ratio = h.hp / h.maxHp;
    updateStats(g, h);
    h.hp = ratio * h.maxHp;
  }
  function changed(g, h, key, verb, index) {
    if (!items[key].active && index < 6) refreshGear(g, h);
    const stored = index >= 6 && ['Bought', 'Picked up', 'Forged'].includes(verb);
    if (!h.team) message(g, verb + ' · ' + items[key].name + (stored ? ' · Reserve' : ''));
    if (verb !== 'Dropped' && verb !== 'Sold')
      fx(g, verb === 'Used' ? 'heal' : 'ring', h, colors[key] ?? '#ffdd73', 1.85, 0.65);
    return null;
  }

  function scatter(g, p) {
    for (let r = 1.65; r < 6; r += 1.5) {
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6 + 0.4;
        const q = openSpot(g, { x: p.x + Math.cos(angle) * r, z: p.z + Math.sin(angle) * r });
        if (distance(q, p) <= r + 0.1 && distance(q, p) > 1 && !g.loot.some((t) => distance(t, q) < 1.45))
          return q;
      }
    }
    return openSpot(g, p);
  }
  function drop(g, team, p, key, manual) {
    const pos = manual || g.loot.some((t) => distance(t, p) < 1.45) ? scatter(g, p) : p;
    g.loot.push({ id: g.nextLoot++, item: key, x: pos.x, z: pos.z, team, created: g.time, manual });
  }
  function clearCamp(g, e, team, tier, clears = 0) {
    if (clears) {
      // Leave at most one unclaimed refill per site. Items dropped by a player are never removed.
      g.loot = g.loot.filter((t) => t.refill !== e.camp);
      drop(g, team, e, refillItem(e.camp, tier, clears), false);
      g.loot.at(-1).refill = e.camp;
      return;
    }
    const choices = drops[tier];
    const index = camps.slice(0, e.camp).filter((c) => c.tier === tier).length;
    const pack = carried(g.sides[team]);
    let key = choices[index % choices.length];
    for (let i = 1; i < choices.length && equipped(pack, key); i++)
      key = choices[(index + i) % choices.length];
    drop(g, team, e, key, false);
    if (tier === 3 || (tier === 1 && index < 2) || (tier === 2 && index % 3 === 0))
      drop(
        g,
        team,
        e,
        tier === 3 ? (index % 2 ? 'barrier' : 'haste') : tier === 2 ? 'mana' : 'health',
        false,
      );
  }
  function take(g, h, t) {
    const side = g.sides[h.team];
    const index = addOne(side, carried(side), t.item);
    g.loot.splice(g.loot.indexOf(t), 1);
    return changed(g, h, t.item, 'Picked up', index);
  }
  function collect(g, h, dt) {
    if (h.order !== 'pickup' && (!g.loot.length || (h.team && !g.difficulty))) return;
    const pack = carried(g.sides[h.team]);
    if (h.order === 'pickup') {
      const t = g.loot.find((t) => t.id === h.target);
      const blocked = t ? space(pack, t.item) : 'Item no longer here.';
      if (blocked) {
        order(h);
        if (!h.team) message(g, blocked);
      } else if (travel(g, h, t, 2, dt)) {
        order(h);
        take(g, h, t);
      }
      return;
    }
    const t = g.loot.find(
      (t) =>
        !t.manual &&
        t.team === h.team &&
        g.time - t.created >= 1.3 - 1e-7 &&
        distance(t, h) <= 3.7 &&
        !space(pack, t.item),
    );
    if (t) take(g, h, t);
  }
  function command(g, h, action, arg) {
    if (!h) return 'Select your hero.';
    const side = g.sides[h.team],
      pack = carried(side);
    if (action === 'forgeItem') {
      const recipe = recipes.find((r) => r.key === arg);
      const error = forgeError(side, recipe);
      if (error) return error;
      const [first, second] = recipe.needs.map((k) => pack.indexOf(k));
      side.gold -= recipe.cost;
      setSlot(side, first, recipe.key);
      removeOne(side, pack, second);
      return changed(g, h, recipe.key, 'Forged', first);
    }
    if (action === 'pickup') {
      const t = g.loot.find((t) => t.id === arg);
      if (!t) return 'Item no longer here.';
      const blocked = space(pack, t.item);
      if (blocked) return blocked;
      if (distance(t, h) <= 2) {
        if (h.order === 'pickup') order(h);
        return take(g, h, t);
      }
      order(h, 'pickup', arg);
      return null;
    }
    if ((action === 'buyItem' || action === 'sellItem') && !nearShop(h)) return 'Move closer to a shop.';
    if (action === 'buyItem') {
      if (!stock.includes(arg)) return 'Not for sale.';
      const blocked = space(pack, arg);
      if (blocked) return blocked;
      if (side.gold < items[arg].price) return 'Not enough gold.';
      side.gold -= items[arg].price;
      return changed(g, h, arg, 'Bought', addOne(side, pack, arg));
    }
    if (action === 'swapItems') {
      const { from, to } = arg ?? {};
      if (!isSlot(from) || !isSlot(to) || !pack[from]) return 'Choose an item.';
      setSlot(side, to, pack[from]);
      setSlot(side, from, pack[to]);
      const crossing = (from < 6 && to >= 6) || (from >= 6 && to < 6);
      if (crossing && [pack[to], pack[from]].some((k) => k && !items[k].active)) refreshGear(g, h);
      return null;
    }
    if (!isSlot(arg) || !pack[arg]) return 'Choose an item.';
    const key = pack[arg];
    if (action === 'sellItem') side.gold += sellPrice(key);
    else if (action === 'dropItem') drop(g, h.team, h, key, true);
    else {
      const error = consume(g, h, key, protect);
      if (error) return error;
    }
    removeOne(side, pack, arg);
    return changed(
      g,
      h,
      key,
      action === 'sellItem' ? 'Sold' : action === 'dropItem' ? 'Dropped' : 'Used',
      arg,
    );
  }
  // Keep the initial economy intact. The rival pays the same fee and uses only
  // its own loot. Avoid trading away defensive gear for a situational epic.
  function forgeForRival(g, h) {
    if (!h || h.team !== 1 || h.hp <= 0 || !g.difficulty || g.time < 60) return;
    const side = g.sides[1];
    const recipe = recipes.find(
      (r) => items[r.key].tier === 2 && side.gold >= r.cost + 250 && !forgeError(side, r),
    );
    if (recipe) command(g, h, 'forgeItem', recipe.key);
  }
  return { collect, command, clearCamp, forgeForRival };
}
