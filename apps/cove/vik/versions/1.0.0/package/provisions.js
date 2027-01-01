import { nextHour } from './climate.js';

const ingredients = ['rye', 'milk', 'berries'];
const specialties = { bakery: 'roll', herbs: 'tea', trade: 'trout' };
export const goods = {
  rye: { cost: 1, staple: true },
  milk: { cost: 2, staple: true },
  berries: { cost: 2, staple: true },
  roll: { cost: 3, sprint: 3 },
  tea: { cost: 3, jump: 3 },
  trout: { cost: 4, sprint: 2, jump: 2 },
  porridge: { recipe: ['rye', 'milk'], sprint: 4 },
  skyr: { recipe: ['milk', 'berries'], jump: 4 },
  bun: { recipe: ['rye', 'berries'], sprint: 3, jump: 3 },
  stay: { cost: 6, sprint: 8, jump: 8 },
  stew: { cost: 4, sprint: 4 },
  cake: { cost: 4, jump: 4 },
};
export const provisionsLimit = 20;
export const rewardDistance = 180;
export const letterWage = 8;
export const sprintPercent = 18;
export const jumpPercent = 12;
export const coinLimit = 9999;

export function offerings(house, type) {
  if (type === 'cook') return ['porridge', 'skyr', 'bun'];
  if (type === 'shop' && house.kind === 'shop') return [specialties[house.theme] || 'trout', ...ingredients];
  if (type === 'inn' && house.kind === 'inn') return ['stay', 'stew', 'cake'];
  return [];
}

export function restoreProvisions(p, ledger) {
  const now = p.climate.minutes;
  function amount(key, max, fallback = 0) {
    const n = ledger?.[key];
    return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : fallback;
  }
  function expiry(key) {
    const until = amount(key, now + 8 * 60);
    return until > now ? until : 0;
  }
  p.provisions = {
    coins: Math.floor(amount('coins', coinLimit, 16)),
    metres: amount('metres', rewardDistance) % rewardDistance,
    paid: Math.floor(amount('paid', p.post?.total ?? 0, p.post?.total ?? 0)),
    sprint: expiry('sprint'),
    jump: expiry('jump'),
  };
  for (const id of ingredients) {
    p.provisions[id] = Math.floor(amount(id, provisionsLimit, 1));
  }
}

// Use accumulated ground speed so teleporting, loading and advancing the
// clock never pay for distance not actually travelled on the trail.
export function tickProvisions(p, dt) {
  const state = p.provisions;
  const delivered = p.post?.total ?? 0;
  let earned = Math.max(0, delivered - state.paid) * letterWage;
  state.paid = delivered;
  if (
    !p.room &&
    !p.inVault &&
    !p.island &&
    !p.speaker &&
    !p.onLake &&
    p.grounded &&
    p.speed > 0.4 &&
    dt > 0 &&
    dt < 1
  ) {
    state.metres += Math.min(28, p.speed) * dt;
    if (state.metres >= rewardDistance) {
      state.metres -= rewardDistance;
      earned++;
    }
  }
  if (earned) state.coins = Math.min(coinLimit, state.coins + earned * (p.equipped?.includes('purse') ? 2 : 1));
}

export function sprintFactor(p) {
  return p.provisions?.sprint > p.climate.minutes ? 1 + sprintPercent / 100 : 1;
}

export function jumpFactor(p) {
  return p.provisions?.jump > p.climate.minutes ? 1 + jumpPercent / 100 : 1;
}

export function unavailable(p, house, type, id) {
  if (!house || p.room?.id !== house.id || !offerings(house, type).includes(id)) return 'away';
  const item = goods[id];
  const state = p.provisions;
  if (item.staple && state[id] >= provisionsLimit) return 'full';
  if (item.recipe?.some((key) => !state[key])) return 'missing';
  if (
    !item.staple &&
    id !== 'stay' &&
    (!item.sprint || state.sprint >= p.climate.minutes + item.sprint * 60) &&
    (!item.jump || state.jump >= p.climate.minutes + item.jump * 60)
  )
    return 'enough';
  if (state.coins < (item.cost || 0)) return 'poor';
  return '';
}

// Failed rests and missing ingredients never consume money or stock.
// Dishes refresh the relevant effect without shortening another meal.
export function serve(walker, house, type, id) {
  const p = walker.p;
  const reason = unavailable(p, house, type, id);
  if (reason) return reason;
  const item = goods[id];
  if (id === 'stay' && !walker.waitUntil(nextHour(p.climate, 7))) return 'busy';
  const state = p.provisions;
  if (item.cost) state.coins -= item.cost;
  if (item.staple) state[id]++;
  if (item.recipe) for (const key of item.recipe) state[key]--;
  for (const key of ['sprint', 'jump']) {
    if (item[key]) state[key] = Math.max(state[key], p.climate.minutes + item[key] * 60);
  }
  return '';
}
