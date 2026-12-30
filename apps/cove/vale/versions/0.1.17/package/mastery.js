// Store only talent IDs. Equipment swaps, forms and revivals rebuild bonuses from base stats.
export const milestones = [5, 9];

const vanguard = [
  ['force', 'guard'],
  ['flurry', 'rhythm'],
];
const hunter = [
  ['reach', 'stride'],
  ['flurry', 'focus'],
];
const mystic = [
  ['spring', 'heart'],
  ['focus', 'rhythm'],
];
const raider = [
  ['force', 'stride'],
  ['flurry', 'rhythm'],
];
const keeper = [
  ['spring', 'guard'],
  ['flurry', 'rhythm'],
];

export function paths(hero) {
  if ([1, 4, 11, 13, 16].includes(hero)) return hunter;
  if ([2, 3, 6, 7, 19].includes(hero)) return mystic;
  if ([9, 14, 15].includes(hero)) return raider;
  if ([12, 18].includes(hero)) return keeper;
  return vanguard;
}

export function learn(side, level, tier, key) {
  if (!milestones.includes(tier) || !(level >= tier) || side.mastery?.[tier]) return false;
  if (!paths(side.hero)[milestones.indexOf(tier)].includes(key)) return false;
  side.mastery ??= {};
  side.mastery[tier] = key;
  return true;
}

// A pressured opponent favors defensive talents. No talent bypasses its level requirement.
export function chooseAI(h, side) {
  const options = paths(side.hero);
  const pressured = h.hp < h.maxHp * 0.6;
  for (const [i, tier] of milestones.entries()) learn(side, h.level, tier, options[i][pressured ? 1 : 0]);
}

export function applyMastery(h, side) {
  const first = h.level >= 5 && side.mastery?.[5];
  const second = h.level >= 9 && side.mastery?.[9];
  if (first === 'force') h.damage += 5;
  if (first === 'guard') h.armor += 3;
  if (first === 'reach') h.range += 0.7;
  if (first === 'stride') h.speed *= 1.09;
  if (first === 'spring') h.manaRegen += 1.5;
  if (first === 'heart') {
    h.maxHp += 70;
    h.hp += 70;
  }
  if (second === 'flurry') h.period /= 1.05;
  if (second === 'focus' || second === 'rhythm') h.spellMastery = second;
  else delete h.spellMastery;
}

// Only the next cast uses the reduced cooldown. Learning in combat cannot refresh a spell.
export function masteryCooldown(h, slot, base) {
  if (h.spellMastery === 'focus' && slot === 0) return Math.max(1, base - 1);
  if (h.spellMastery === 'rhythm' && (slot === 1 || slot === 2)) return Math.max(1, base - 2);
  return base;
}
