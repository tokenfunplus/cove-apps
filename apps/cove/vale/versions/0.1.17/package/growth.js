// Keep spent points on the side, not the current body. Level supplies the
// budget, so restoring an older save or reviving cannot grant points twice.
export const attributes = ['strength', 'agility', 'intelligence'];
const unlock = [1, 2, 3, 4, 6];
const earned = (level) => (Number.isInteger(level) ? Math.max(0, Math.min(10, level) - 1) : 0);
const total = (values) => values.reduce((a, b) => a + b, 0);
function record(side) {
  return (side.growth ??= { strength: 0, agility: 0, intelligence: 0, skills: [0, 0, 0, 0, 0] });
}

export function growth(side, level) {
  const paid = record(side),
    points = earned(level);
  const attributesLeft = 3 * points - total(attributes.map((key) => paid[key]));
  const skillsLeft = points - total(paid.skills);
  const skills = unlock.map((required, slot) => (level >= required ? 1 + paid.skills[slot] : 0));
  const canRank = skills.map((rank, slot) => {
    if (!rank || skillsLeft <= 0) return false;
    if (slot === 4) return rank === 1 && level >= 9;
    return (rank === 1 && level >= 2) || (rank === 2 && level >= 6);
  });
  return {
    strength: paid.strength,
    agility: paid.agility,
    intelligence: paid.intelligence,
    skills,
    attributesLeft,
    skillsLeft,
    canRank,
  };
}

export function spend(side, level, key) {
  const current = growth(side, level);
  if (attributes.includes(key)) {
    if (current.attributesLeft <= 0) return false;
    side.growth[key]++;
  } else {
    if (!Number.isInteger(key) || !current.canRank[key]) return false;
    side.growth.skills[key]++;
  }
  return true;
}

// Run after base stats are rebuilt, before the inventory caps current mana.
// Preserve damage already taken and never refill mana on a gear change.
export function applyGrowth(side, h) {
  if (!side.growth) return;
  const { strength, agility, intelligence } = side.growth;
  h.maxHp += 20 * strength;
  h.hp += 20 * strength;
  h.damage += agility;
  h.maxMana += 12 * intelligence;
}

// Derived casting values only. A rank-up does not change ongoing cooldowns,
// the global spell definitions or a different hero's copy of the ability.
export function rankedSpell(side, level, slot, baseSpell) {
  const extra = side.growth?.skills[slot] ?? 0;
  if (!extra || level < unlock[slot]) return baseSpell;
  return {
    ...baseSpell,
    cd: Math.max(1, Math.round(baseSpell.cd * (1 - 0.08 * extra) * 100) / 100),
    mana: Math.round(baseSpell.mana * (1 - 0.05 * extra)),
  };
}

export function develop(side, level, difficulty) {
  // Easy spends gradually. Other rivals use the same full budget as the player.
  const budget = earned(level);
  const plan =
    difficulty === 0
      ? [0, 2, 1]
      : difficulty === 1
        ? [0, 1, 2]
        : [2, 3, 6, 7, 19].includes(side.hero)
          ? [2, 0, 2, 1, 0]
          : [0, 1, 1, 0, 2];
  const current = growth(side, level);
  const cap = difficulty === 0 ? budget * 2 : budget * 3;
  for (let i = budget * 3 - current.attributesLeft; i < cap; i++)
    spend(side, level, attributes[plan[i % plan.length]]);
  const priorities = [4, 0, 3, 1, 2];
  const skillCap = difficulty === 0 ? Math.floor(budget * 0.65) : budget;
  for (let i = budget - current.skillsLeft; i < skillCap; i++) {
    const { canRank } = growth(side, level);
    const slot = priorities.find((n) => canRank[n]);
    if (slot === undefined || !spend(side, level, slot)) break;
  }
}
