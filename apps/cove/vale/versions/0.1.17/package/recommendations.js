import { comboFor } from './combos.js';
import { updateStats } from './engine.js';
import { attributes, growth, spend } from './growth.js';

// Weights for strength, agility, intelligence, followed by the priority of
// upgrades within the hero's combo. A level-six start has 15 stat points.
const builds = [
  [[8, 4, 3], 'EQWR'], // Brann
  [[4, 9, 2], 'WQRE'], // Lyra
  [[5, 2, 8], 'QERW'], // Vesper
  [[6, 1, 8], 'EQWR'], // Orsa
  [[4, 8, 3], 'QWER'], // Rook
  [[7, 5, 3], 'QERW'], // Pyra
  [[5, 1, 9], 'WERQ'], // Aurelia
  [[4, 2, 9], 'RQEW'], // Korr
  [[8, 5, 2], 'EQWR'], // Torv
  [[6, 7, 2], 'QWER'], // Nyx
  [[8, 4, 3], 'WREQ'], // Cedric
  [[5, 6, 4], 'ERQW'], // Zephyr
  [[7, 2, 6], 'ERQW'], // Rowan
  [[5, 3, 7], 'REQW'], // Syth
  [[6, 8, 1], 'EWQR'], // Drog
  [[6, 6, 3], 'WQER'], // Fen
  [[5, 4, 6], 'QRWE'], // Skadi
  [[10, 3, 2], 'EWQR'], // Borin
  [[6, 5, 4], 'WREQ'], // Velka
  [[5, 3, 7], 'EQRW'], // Moros
];

export function recommendedRole(hero) {
  return comboFor(hero).role;
}

// Build a preview without allocating a record on an old save. Fill deficits
// one point at a time so a player can switch to manual picks at any level.
export function recommendedGrowth(side, level) {
  const [weights, priority] = builds[side.hero];
  const draft = { growth: side.growth && { ...side.growth, skills: side.growth.skills.slice() } };
  const before = growth(draft, level);
  if (before.attributesLeft <= 0 && before.skillsLeft <= 0) return null;
  const paid = draft.growth;
  let spent = attributes.reduce((n, key) => n + paid[key], 0);
  for (let i = 0; i < before.attributesLeft; i++) {
    spent++;
    const need = (j) => weights[j] * spent - 15 * paid[attributes[j]];
    const index = [0, 1, 2].reduce((a, b) => (need(b) > need(a) ? b : a));
    spend(draft, level, attributes[index]);
  }
  // At level nine the ultimate can be improved. Until then the same
  // canRank gates as manual spending skip locked and capped skills.
  const order = [...('T' + priority)].map((key) => 'QWERT'.indexOf(key));
  for (let i = 0; i < before.skillsLeft; i++) {
    const { canRank } = growth(draft, level);
    const slot = order.find((id) => canRank[id]);
    if (slot === undefined || !spend(draft, level, slot)) break;
  }
  return paid;
}

export function playerHero(g) {
  return g.entities.find((e) => !e.companion && !e.team && e.kind === 'hero' && e.hp > 0);
}

export function applyRecommendations(g) {
  const side = g.sides[0];
  const hero = playerHero(g);
  const level = hero?.level ?? side.fallen?.level ?? 1;
  const plan = recommendedGrowth(side, level);
  if (!plan) return false;
  side.growth = plan;
  if (hero) updateStats(g, hero);
  return true;
}
