import { survey, dispatch } from './scouting.js';
import { applyGrowth, rankedSpell, develop } from './growth.js';
import { campAware, campLeash } from './camps.js';
import { defenderXP, forestUnits, keeperSkills } from './den-keepers.js';
import { updateChains } from './chains.js';
import { createBrawl } from './brawl.js';
import { createLanes } from './lanes.js';
import { chapters, createJourney } from './journey.js';
import { resolveOmen, campXP } from './omens.js';
import { prepareFront, createFront, reserved } from './objectives.js';
import { applyMastery, chooseAI, masteryCooldown } from './mastery.js';
import { campLoot, campSystem } from './camps.js';
export { campLoot, campDelay } from './camps.js';
import { disable } from './control.js';
import { createLegends } from './legend-actions.js';
import { comboFor, recordStep } from './combos.js';
import { modeOf, lockTarget } from './cast-types.js';
import { wildHeroes, wildBooks, createWild } from './wild.js';
import { createTactics, tacticText } from './tactics.js';
import { ultimates, impacts } from './ultimates.js';
import { trees, advanced } from './advancement.js';
import { createPowers } from './powers.js';
import { factionDef } from './factions.js';
import { spellColor, spellDuration } from './spells-fx.js';
import { createInventory, applyGear, itemOrders, prepareInventory } from './items.js';
import { W, H, starts, shops, mines, woods, camps, walkable, selectMap, mapId, mapSeed } from './map.js';
export { trees, prepareInventory };

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const closest = (source, items) => {
  let best,
    min = Infinity;
  for (const item of items) {
    const d = distance(source, item);
    if (d < min) {
      min = d;
      best = item;
    }
  }
  return best;
};
const point = (x, z) => ({ x, z });
const offset = (p, x, z) => point(p.x + x, p.z + z);
const resource = (e) => e.kind === 'mine' || e.kind === 'wood';

// The passability cache is disposable. Saved games only need the actual waypoints.
const grids = new WeakMap();
let terrain, steps, search, parent, navMap;
export function activateMap(id = 'vale', seed = 1) {
  if (mapId !== id || (id === 'wilds' && mapSeed !== seed >>> 0)) selectMap(id, seed);
  const key = mapId === 'wilds' ? mapId + mapSeed : mapId;
  if (navMap === key && terrain) return;
  navMap = key;
  terrain = new Uint8Array(W * H);
  for (let i = 0; i < terrain.length; i++) terrain[i] = walkable(i % W, Math.floor(i / W), 0.5) ? 1 : 0;
  search = new Int32Array(W * H);
  parent = new Int32Array(W * H);
  steps = [1, -1, W, -W, W + 1, W - 1, 1 - W, -W - 1];
}
const cell = (p) => clamp(Math.round(p.z), 0, H - 1) * W + clamp(Math.round(p.x), 0, W - 1);
const center = (i) => point(i % W, Math.floor(i / W));

export const races = [
  { name: 'Humans', desc: 'All troops have 15% more health.' },
  { name: 'Elves', desc: 'Ranged troops deal 20% more damage and gain 1 range.' },
  { name: 'Orcs', desc: 'Melee troops deal 25% more damage.' },
  { name: 'Frostborn', desc: 'Troops shrug off 3 damage from each weapon hit.' },
  { name: 'Undead', desc: 'Troops regain 16% of weapon damage dealt to living foes.' },
];
export const eliteKinds = ['warden', 'thorn', 'reaver', 'frostguard', 'wraith'];
// Stable hero identifiers keep existing campaigns and portraits intact.
export const heroPools = [
  [0, 6, 10, 11],
  [1, 4, 12, 13],
  [5, 7, 14, 15],
  [3, 8, 16, 17],
  [2, 9, 18, 19],
];
export const heroes = [
  { name: 'Brann', desc: 'A hammer knight who holds the line and protects nearby allies.' },
  { name: 'Lyra', desc: 'A longbow scout who slows foes and inspires her archers.' },
  { name: 'Vesper', desc: 'A sorcerer who drains life and traps enemies in the void.' },
  { name: 'Orsa', desc: 'Frost mage · Freezes foes and shields allies in ice.' },
  { name: 'Rook', desc: 'Storm archer · Calls lightning and cages enemy troops.' },
  { name: 'Pyra', desc: 'Axe fighter · Heals her warband and erupts in flame.' },
  { name: 'Aurelia', desc: 'Sun priestess · Heals her allies and calls down radiant wings.' },
  { name: 'Korr', desc: 'Volcanic warlock · Burns enemies with successive eruptions.' },
  { name: 'Torv', desc: 'Glacier knight · Pulls enemies in and cleaves them with an ice axe.' },
  { name: 'Nyx', desc: 'Shadowblade · Blinks into the fray and draws foes into a vortex.' },
];
const specialties = [
  [540, 33, 0.9, 'hammer', 'Hammer strikes against stunned enemies deal 50% more damage.'],
  [395, 28, 7.6, 'arrow', 'Arrows against slowed enemies deal 40% more damage.'],
  [422, 32, 6.35, 'bolt', 'Recover 8 mana for each enemy troop hit by Life Draw.'],
  [416, 30, 6.6, 'bolt', 'Ice Lance freezes already slowed enemies for 2s.'],
  [387, 29, 7.8, 'arrow', 'Stormshot chains to two additional foes for 40 damage each.'],
  [525, 35, 1.05, 'blade', 'Cinder Axe restores 25 health per enemy troop hit.'],
  [398, 28, 7.2, 'bolt', 'Each spell restores 22 health to the most injured nearby ally.'],
  [432, 31, 6.9, 'bolt', 'Magma deals 35 extra damage to stunned troops.'],
  [560, 34, 1.1, 'blade', 'Hitting a slowed troop grants a 35 point shield for 4s.'],
  [425, 36, 0.92, 'blade', 'Blink refreshes when Nyx kills an enemy troop.'],
];
heroes.forEach((h, i) => {
  const [hp, damage, range, weapon, talent] = specialties[i];
  Object.assign(h, { hp, damage, range, weapon, talent });
});
heroes.push(...wildHeroes);
// Attack recovery is part of the weapon profile. Archers rely on
// landing multiple attacks between casts, heavy weapons need a longer swing.
// Columns: attack interval multiplier, vitality through level 6, then damage and vitality per level.
// Late scaling accounts for on-hit bonuses and gives slower heroes time for a second cast.
const progression = [
  [1.18, 93, 4, 90], // Brann
  [0.83, 90, 3, 85], // Lyra
  [0.95, 105, 5, 98], // Vesper
  [0.82, 108, 6, 118], // Orsa
  [0.82, 95, 5, 95], // Rook
  [1.05, 96, 2, 86], // Pyra
  [0.97, 75, 8, 95], // Aurelia
  [1.28, 61, 3, 58], // Korr
  [1.24, 74, 6, 78], // Torv
  [1.02, 100, 5, 100], // Nyx
  [1, 96, 5, 96], // Cedric
  [1.04, 88, 3, 76], // Zephyr
  [0.84, 99, 7, 126], // Rowan
  [0.89, 102, 4, 102], // Syth
  [1.22, 72, 4, 73], // Drog
  [0.99, 96, 5, 92], // Fen
  [1, 97, 6, 100], // Skadi
  [1.2, 77, 6, 100], // Borin
  [0.8, 113, 6, 113], // Velka
  [0.88, 104, 8, 124], // Moros
];
heroes.forEach((hero, i) => {
  [hero.tempo, hero.vitality, hero.lateDamage, hero.lateVitality] = progression[i];
});
function spell(name, desc, level, mana, cd, range, radius, effect) {
  return { name, desc, level, mana, cd, range, radius, effect };
}
export const spells = [
  [
    spell('Hammerfall', tacticText.slam, 1, 25, 6, 6, 3, 'slam'),
    spell('Second Dawn', 'Restore 120 health to nearby allies.', 2, 42, 16, 0, 7, 'heal'),
    spell(
      'Titan Oath',
      'Transform for 6s. Gain 18 damage, 50% cleave and 15% spell resistance. Shield allies for 70 for 9s.',
      3,
      48,
      26,
      0,
      5,
      'shield',
    ),
    spell('Earthsplitter', 'Break the ground for 170 damage and stun for 3s.', 4, 80, 38, 8, 5, 'quake'),
  ],
  [
    spell('Briar Volley', 'Deal 58 damage and slow enemies for 4s.', 1, 24, 5, 11, 3.8, 'volley'),
    spell('Tailwind', 'Nearby allies move and attack 45% faster for 10s.', 2, 35, 19, 0, 7, 'haste'),
    spell('Wildspring', tacticText.spring, 3, 45, 16, 10, 5, 'spring'),
    spell('Star Rain', 'Three arrow waves deal 75, 70 and 70 damage over 2s.', 4, 80, 35, 13, 5.5, 'rain'),
  ],
  [
    spell('Nightfire', 'Strike for 85 damage. Silence enemy heroes for 3s.', 1, 28, 5, 10, 3.1, 'fire'),
    spell('Life Draw', 'Deal 60 damage and steal 40 health per foe.', 2, 36, 12, 0, 6, 'drain'),
    spell('Stillness', tacticText.trap, 3, 40, 15, 10, 4.5, 'trap'),
    spell('Dark Sun', 'Blast for 195 damage and slow enemies for 6s.', 4, 88, 38, 12, 5, 'nova'),
  ],
  [
    spell('Ice Lance', '65 damage and a 4s slow.', 1, 24, 5, 10, 3.3, 'frost'),
    spell('Whiteout', 'Freeze enemies for 2s and deal 45 damage.', 2, 36, 13, 10, 4.6, 'blizzard'),
    spell('Crystal Aegis', tacticText.aegis, 3, 40, 15, 10, 5, 'aegis'),
    spell('Glacier', 'Erupt for 175 damage and freeze foes for 3s.', 4, 84, 36, 11, 5.3, 'glacier'),
  ],
  [
    spell('Stormshot', 'Strike for 78 lightning damage.', 1, 26, 5, 12, 3, 'spark'),
    spell('Slipstream', tacticText.surge, 2, 32, 16, 0, 7, 'surge'),
    spell('Static Cage', 'Shock foes for 50 damage and trap them for 2.5s.', 3, 42, 14, 11, 4, 'snare'),
    spell('Tempest', 'Deal 200 damage and stun for 1.5s.', 4, 85, 36, 13, 5.6, 'tempest'),
  ],
  [
    spell('Cinder Axe', 'Scorch nearby enemies for 90 damage.', 1, 24, 5, 0, 4.25, 'flame'),
    spell('Forgeheart', 'Heal allies for 80 and grant 45% haste for 5s.', 2, 40, 16, 0, 6, 'forge'),
    spell('Meteor', tacticText.embers, 3, 43, 12, 9, 3.6, 'embers'),
    spell('Inferno', 'Erupt for 235 damage in a wide area.', 4, 88, 39, 8, 5.9, 'inferno'),
  ],
  [
    spell('Solar Lance', 'Pierce the target area with light for 70 damage.', 1, 23, 5, 11, 3.3, 'sunray'),
    spell('Radiant Halo', 'Heal nearby allies for 95 and cleanse slows and stuns.', 2, 39, 14, 0, 7, 'halo'),
    spell('Seal of Noon', 'Bind enemies for 2s and deal 55 damage.', 3, 37, 13, 10, 4, 'brand'),
    spell('Seraph Wings', tacticText.seraph, 4, 84, 36, 12, 5.6, 'seraph'),
  ],
  [
    spell('Magma', 'Lob a molten orb for 72 damage.', 1, 24, 5, 11, 3.2, 'magma'),
    spell(
      'Blood Pact',
      'Nearby allies gain 45% haste and 30% weapon life drain for 7s.',
      2,
      38,
      18,
      0,
      6.5,
      'bloodpact',
    ),
    spell('Fissure', 'Fracture the ground for 75 damage and stun for 2s.', 3, 43, 13, 10, 4.3, 'fissure'),
    spell(
      'Cinderfall',
      'Erupt 3 times for 90, slow and burn. Stun for 1.5s on landing and summon a molten giant for 18s.',
      4,
      95,
      44,
      12,
      5.7,
      'caldera',
    ),
  ],
  [
    spell('Ice Cleave', 'Sweep nearby enemies for 82 damage and slow for 3s.', 1, 24, 5, 0, 4.3, 'cleave'),
    spell('Rime Armor', 'Shield nearby allies for 95 for 9s and cleanse slows.', 2, 35, 15, 0, 6, 'rime'),
    spell('Glacial Hook', tacticText.harpoon, 3, 36, 12, 11, 3.5, 'harpoon'),
    spell('Avalanche', 'Freeze foes for 2s. Four waves deal 55 damage each.', 4, 82, 34, 9, 5.4, 'avalanche'),
  ],
  [
    spell(
      'Blink Slash',
      'Blink to open ground and slash nearby enemies for 75 damage.',
      1,
      25,
      6,
      9,
      3.6,
      'blink',
    ),
    spell(
      'Night Veil',
      'Leave a fighting shade for 5s. Gain 45% haste and halve damage. Press W to return.',
      2,
      35,
      14,
      0,
      2.4,
      'veil',
    ),
    spell('Soul Siphon', 'Drain 65 health and recover 45 per enemy troop hit.', 3, 41, 13, 0, 5.3, 'siphon'),
    spell(
      'Eclipse',
      'Draw troops inward for 55 damage, then implode for 160 after 1.2s.',
      4,
      85,
      37,
      11,
      5.6,
      'eclipse',
    ),
  ],
];
spells.forEach((book, id) => book.push(ultimates[id]));
spells.push(...wildBooks);

const unit = (name, desc, gold, wood, supply, time, hp, r, speed, damage, range, period, sight) => ({
  name,
  desc,
  gold,
  wood,
  supply,
  time,
  hp,
  r,
  speed,
  damage,
  range,
  period,
  sight,
});
const building = (name, desc, gold, wood, time, hp, r, cap = 0, damage = 0, range = 0) => ({
  ...unit(name, desc, gold, wood, 0, time, hp, r, 0, damage, range, 1.25, 13),
  building: true,
  cap,
});
export const defs = {
  ...advanced,
  keep: building(
    'Keep',
    'Train workers and drop off resources. Protect this stronghold.',
    0,
    0,
    0,
    2400,
    2.7,
    16,
    20,
    7,
  ),
  barracks: building('Barracks', 'Train troops. A forge unlocks your elite unit.', 130, 90, 19, 1120, 2),
  house: building('House', 'Increase supply by 8.', 65, 45, 11, 520, 1.35, 8),
  tower: building('Watchtower', 'Fires arrows at nearby enemies.', 120, 85, 18, 820, 1.2, 0, 33, 8.5),
  forge: building('Forge', 'Unlock your elite unit and research stronger weapons.', 140, 110, 17, 910, 1.6),
  outpost: building('Outpost', 'Drop off gold and timber here. Adds 4 supply.', 90, 65, 15, 780, 1.55, 4),
  upgrade: {
    name: 'Tempered arms',
    desc: 'All troops deal 15% more base damage per rank. Three ranks.',
    gold: 145,
    wood: 95,
    supply: 0,
    time: 24,
  },
  worker: unit(
    'Worker',
    'Gather resources, construct and repair buildings.',
    55,
    0,
    1,
    8,
    98,
    0.43,
    3.55,
    6,
    0.45,
    1.3,
    9,
  ),
  guard: unit(
    'Guard',
    'Armored melee infantry. Absorbs enemy fire.',
    85,
    10,
    2,
    10,
    230,
    0.55,
    3.8,
    18,
    0.6,
    1.15,
    10,
  ),
  archer: unit(
    'Archer',
    'Long-range support. Keep behind the front line.',
    90,
    30,
    2,
    12,
    135,
    0.48,
    3.7,
    21,
    6.8,
    1.25,
    12,
  ),
  siege: unit(
    'Siege engine',
    'Heavy shot deals triple damage to buildings.',
    165,
    90,
    4,
    19,
    260,
    0.8,
    2.9,
    48,
    10,
    2.6,
    13,
  ),
  warden: unit(
    'Warden',
    'Requires a forge. Restores 24 HP to nearby allies every 6s.',
    145,
    55,
    3,
    16,
    300,
    0.63,
    3.55,
    24,
    0.78,
    1.3,
    11,
  ),
  thorn: unit(
    'Thorn',
    'Requires a forge. Longbow arrows slow enemy troops by 50% for 2s.',
    145,
    55,
    3,
    16,
    165,
    0.52,
    3.8,
    29,
    7.6,
    1.35,
    13,
  ),
  reaver: unit(
    'Reaver',
    'Requires a forge. Twin axes cleave up to two nearby foes for half damage.',
    145,
    55,
    3,
    16,
    265,
    0.6,
    3.95,
    23,
    0.72,
    1.05,
    10,
  ),
  frostguard: unit(
    'Frostguard',
    'Requires a forge. Heavy blows slow enemies for 2s.',
    145,
    65,
    3,
    17,
    350,
    0.66,
    3.25,
    32,
    0.84,
    1.42,
    11,
  ),
  wraith: unit(
    'Wraith',
    'Requires a forge. Drains 30% of its damage as health.',
    150,
    65,
    3,
    17,
    190,
    0.53,
    3.9,
    33,
    6.3,
    1.38,
    12,
  ),
  hero: unit(
    'Champion',
    'Gain experience from nearby kills. Revives at the keep.',
    0,
    0,
    3,
    0,
    540,
    0.66,
    4.2,
    33,
    0.9,
    1.05,
    14,
  ),
  ...forestUnits(unit),
  spider: unit('Silkfang', 'Venom slows its prey.', 0, 0, 0, 0, 155, 0.57, 3.7, 15, 4.3, 1.6, 7),
  boar: unit(
    'Thornback',
    'A charging boar that knocks its quarry back.',
    0,
    0,
    0,
    0,
    235,
    0.73,
    4.2,
    19,
    0.75,
    1.36,
    7,
  ),
  ashwing: unit(
    'Ashwing',
    'Interrupt the blast to expose Ashwing for 3s.',
    0,
    0,
    0,
    0,
    2800,
    1.65,
    2.2,
    61,
    1.9,
    1.62,
    12,
  ),
  titan: unit(
    'Crown titan',
    'A huge guardian whose blows shake the ground.',
    0,
    0,
    0,
    0,
    740,
    1.08,
    2.67,
    41,
    1.37,
    1.81,
    8,
  ),
  wolf: unit(
    'Thornwolf',
    'A fierce pack hunter defending its den.',
    0,
    0,
    0,
    0,
    135,
    0.51,
    3.85,
    12,
    0.55,
    1.18,
    7,
  ),
  golem: unit('Stonebound', 'A stone guardian of the old vale.', 0, 0, 0, 0, 370, 0.85, 2.95, 30, 1, 1.55, 8),
  mine: unit('Gold mine', 'Send workers here to collect gold.', 0, 0, 0, 0, 10000, 2, 0, 0, 0, 1, 0),
  wood: unit('Grove', 'Send workers here to gather timber.', 0, 0, 0, 0, 850, 1.25, 0, 0, 0, 1, 0),
};
export function definition(race, kind) {
  return factionDef(defs, race, kind);
}
const get = (g, id) => g.entities.find((e) => e.id === id && e.hp > 0);
const alive = (g, team) => g.entities.filter((e) => e.team === team && e.hp > 0);
const heroId = (g, e) => e.champion ?? g.sides[e.team].hero;
const findKind = (g, team, kind) =>
  g.entities.find((e) => e.team === team && e.kind === kind && !e.companion && e.hp > 0);
const mobile = (e) => e.speed > 0;
const isBuilding = (e) => !!defs[e.kind].building;
const ready = (e) => e.progress === 1;
const troop = (e) => mobile(e) && e.kind !== 'worker';
const message = (g, text) => {
  g.messages.push({ text, time: g.time });
  if (g.messages.length > 12) g.messages.shift();
};
function fx(g, kind, p, color, radius, duration = 0.55, to = null) {
  const f = { kind, x: p.x, z: p.z, color, radius, start: g.time, duration };
  if (to) {
    f.toX = to.x;
    f.toZ = to.z;
  }
  g.fx.push(f);
  return f;
}
const teamColor = ['#6ed5ff', '#ff714a', '#ffa539'];
const side = (race, hero) => ({
  race,
  hero,
  tier: 1,
  tech: {},
  gold: 365,
  wood: 215,
  used: 0,
  cap: 0,
  upgrade: 0,
  kills: 0,
  camps: 0,
  relics: [],
  respawn: 0,
});
// There is one source of prerequisite checks for commands, AI and the tree.
// Finished research persists even after its original building falls.
export function techReason(g, team, kind) {
  const s = g.sides[team],
    d = advanced[kind];
  if (!d) return '';
  if (d.race !== s.race) return 'This unit belongs to a different race.';
  const owned = alive(g, team);
  const done = (k) =>
    defs[k]?.age
      ? (s.tier ?? 1) >= defs[k].age
      : defs[k]?.research
        ? !!s.tech?.[k]
        : owned.some((e) => e.kind === k && ready(e));
  if (d.research) {
    if (done(kind)) return 'Completed';
    if (owned.some((e) => e.queue.some((q) => q.kind === kind))) return 'In progress';
  }
  const missing = d.requires.find((k) => !done(k)) || (d.producer && !done(d.producer) ? d.producer : null);
  return missing ? 'Requires · ' + definition(s.race, missing).name : '';
}
const tactics = createTactics({
  damage,
  fx,
  spawn,
  openSpot,
  order,
  distance,
  drawIn,
  canStand: (g, p, r) => grid(g)[cell(p)] && walkable(p.x, p.z, r),
});
const powers = createPowers({ damage, fx, protect, get, distance, definition });
const inventory = createInventory({ fx, message, updateStats, order, travel, protect, openSpot, distance });
const wild = createWild({
  get,
  damage,
  protect,
  drawIn,
  fx,
  openSpot,
  spawn,
  order,
  distance,
  tactics,
  updateStats,
});
const legends = createLegends({
  get,
  fx,
  damage,
  drawIn,
  tactics,
  protect,
  spawn,
  order,
  openSpot,
  wild,
  distance,
  isBuilding,
  spellColor,
});
export function updateStats(g, e) {
  const s = e.loadout ?? g.sides[e.team],
    d = definition(s.race, e.kind);
  const hero = e.kind === 'hero';
  const level = hero ? e.level - 1 : 0;
  const profile = hero ? heroes[s.hero] : d;
  const ranged = profile.range > 2;
  const early = Math.min(level, 5);
  const late = level - early;
  const health = profile.hp + (hero ? profile.vitality * early + profile.lateVitality * late : 0);
  const damage = profile.damage + (hero ? 6 * early + profile.lateDamage * late : 0);
  const bonus = ranged ? (s.race === 1 ? 1.2 : 1) : s.race === 2 ? 1.25 : 1;
  const max =
    Math.round(health * (s.race === 0 ? 1.15 : 1)) + (hero && s.inventory.includes('ring') ? 100 : 0);
  e.hp += max - e.maxHp;
  e.maxHp = max;
  e.damage = Math.round(damage * bonus * (1 + 0.15 * s.upgrade));
  e.range = profile.range + (ranged && s.race === 1 ? 1 : 0);
  if (hero) {
    e.maxMana = 150 + level * 22;
    e.speed = d.speed;
    e.period = d.period * (profile.tempo ?? 1);
    applyGrowth(s, e);
    applyGear(e, s.inventory);
    applyMastery(e, s);
    if (e.form === 'titan') {
      e.damage += 18;
      e.range = 1.65;
    }
    if (e.form === 'wolf') {
      e.damage += 20;
      e.speed *= 1.35;
      e.range = 1.2;
    }
  }
}
function spawn(g, kind, team, p) {
  const d = definition(g.sides[team]?.race, kind);
  const e = {
    id: g.next++,
    kind,
    team,
    x: p.x,
    z: p.z,
    r: d.r,
    hp: d.hp,
    maxHp: d.hp,
    angle: team === 0 ? 0.53 : -0.53,
    moving: false,
    attackTime: -100,
    damage: d.damage,
    range: d.range,
    period: d.period,
    sight: d.sight,
    speed: d.speed,
    order: 'idle',
    target: null,
    dest: null,
    progress: 1,
    queue: [],
  };
  if (kind === 'hero')
    Object.assign(e, {
      level: 1,
      xp: 0,
      nextXp: 70,
      mana: 150,
      cooldowns: spells[g.sides[team].hero].map(() => 0),
    });
  if (kind === 'worker') Object.assign(e, { cargo: 0, goods: null, work: 0 });
  if (team < 2 && mobile(e)) updateStats(g, e);
  if (!mobile(e)) {
    grids.delete(g);
    g.revision++;
  }
  g.entities.push(e);
  return e;
}
function supply(g) {
  for (const s of g.sides) {
    s.used = s.respawn > 0 ? defs.hero.supply : 0;
    s.cap = 0;
  }
  for (const e of g.entities)
    if (e.team < 2 && e.hp > 0) {
      const s = g.sides[e.team],
        d = definition(s.race, e.kind);
      if (!e.expiresAt) s.used += d.supply;
      for (const q of e.queue) s.used += definition(s.race, q.kind).supply;
      if (d.cap && ready(e)) {
        const bonus = e.kind === 'keep' ? ((s.tier ?? 1) - 1) * 6 : 0;
        s.cap = Math.min(72, s.cap + d.cap + bonus);
      }
    }
}

export function visible(g, x, z) {
  for (const e of g.entities) {
    if (e.team === 0 && e.hp > 0 && (e.x - x) ** 2 + (e.z - z) ** 2 <= (ready(e) ? e.sight : 5) ** 2)
      return true;
  }
  return false;
}

function grid(g) {
  if (grids.has(g)) return grids.get(g);
  const free = terrain.slice();
  for (const e of g.entities)
    if (!mobile(e) && e.hp > 0) {
      const r = e.r + 0.45;
      for (let z = Math.max(0, Math.ceil(e.z - r)); z <= Math.min(H - 1, e.z + r); z++)
        for (let x = Math.max(0, Math.ceil(e.x - r)); x <= Math.min(W - 1, e.x + r); x++)
          if ((x - e.x) ** 2 + (z - e.z) ** 2 < r * r) free[z * W + x] = 0;
    }
  grids.set(g, free);
  return free;
}
function clear(free, p, q) {
  const n = Math.ceil(distance(p, q) * 2);
  for (let k = 1; k <= n; k++) {
    const x = Math.round(p.x + ((q.x - p.x) * k) / n),
      z = Math.round(p.z + ((q.z - p.z) * k) / n);
    if (!free[z * W + x]) return false;
  }
  return true;
}

// Find the nearest reachable square, including destinations inside a building.
// Collapse straight runs so movement on open land isn't locked to eight directions.
function route(g, p, q, reach) {
  const free = grid(g);
  if (clear(free, p, q)) return [point(q.x, q.z)];
  const origin = cell(p);
  let best = origin,
    remaining = Infinity,
    end = 1;
  search[0] = origin;
  parent.fill(-1);
  parent[origin] = origin;
  for (let i = 0; i < end; i++) {
    const pos = search[i],
      x = pos % W,
      z = Math.floor(pos / W);
    const d = (q.x - x) ** 2 + (q.z - z) ** 2;
    if (d < remaining) {
      best = pos;
      remaining = d;
      if (d <= Math.max(0.52, reach ** 2)) break;
    }
    for (const step of steps) {
      const j = pos + step;
      if (parent[j] !== -1 || !free[j] || Math.abs(x - (j % W)) > 1) continue;
      if (Math.abs(step) > 1 && Math.abs(step) !== W && (!free[pos - x + (j % W)] || !free[j - (j % W) + x]))
        continue;
      parent[j] = pos;
      search[end++] = j;
    }
  }
  const path = [];
  while (best !== origin) {
    const b = center(best);
    path.unshift(b);
    if (clear(free, p, b)) break;
    best = parent[best];
    while (best !== origin && clear(free, b, center(parent[best]))) best = parent[best];
  }
  return path;
}
function travel(g, e, q, reach, dt) {
  if (!(e.spinUntil > g.time) && e.rooted > g.time) return false;
  const d = distance(e, q);
  if (d <= reach) {
    e.path = null;
    return true;
  }
  if (
    !e.path ||
    e.revision !== g.revision ||
    distance(q, e.goal) > 1 ||
    (e.repath < g.time && !e.path.length)
  ) {
    e.goal = point(q.x, q.z);
    e.path = route(g, e, q, reach * 0.95);
    e.revision = g.revision;
    e.repath = g.time + 1;
  }
  // Units may be nudged sideways by their neighbors. Bypass a corner once
  // the next leg is clear, instead of making a whole formation touch one point.
  if (e.path.length > 1 && (distance(e, e.path[0]) < 0.72 || clear(grid(g), e, e.path[1]))) e.path.shift();
  // Approach the exact interaction radius on the last leg.
  const p = e.path[0] || (d < reach + 1.25 ? q : null);
  if (!p) return false;
  const length = distance(e, p);
  const speed =
    e.speed *
    (e.haste > g.time || e.gallop > g.time ? 1.45 : 1) *
    (!(e.spinUntil > g.time) && e.slow > g.time ? 0.5 : 1);
  const step = Math.min(length, speed * dt, d - reach + 0.01);
  if (length > 0.001) {
    e.angle = Math.atan2(p.x - e.x, p.z - e.z);
    e.x += ((p.x - e.x) * step) / length;
    e.z += ((p.z - e.z) * step) / length;
    e.moving = true;
  }
  if (length <= step + 0.001) e.path.shift();
  return false;
}
function openSpot(g, p) {
  const free = grid(g);
  if (free[cell(p)] && walkable(p.x, p.z, 0.4)) return point(p.x, p.z);
  for (let r = 1; r < Math.max(W, H); r++) {
    for (let z = -r; z <= r; z++)
      for (let x = -r; x <= r; x++) {
        if (Math.max(Math.abs(z), Math.abs(x)) !== r) continue;
        const q = offset(p, x, z);
        if (q.x >= 0 && q.z >= 0 && q.x < W && q.z < H && free[cell(q)]) return center(cell(q));
      }
  }
  return p;
}
function order(e, action = 'idle', target = null, dest = null) {
  e.resumeNode = null;
  e.order = action;
  if (e.clearing != null) delete e.clearing;
  e.target = target;
  e.dest = dest;
  e.path = null;
  e.focus = null;
  e.work = 0;
}
function gather(e, node) {
  order(e, 'gather', node.id);
  e.source = node.kind;
}
function group(g, units, action, p) {
  const n = units.length;
  // Leave room for tools and selection circles when staging a crew. Gathering
  // and repair orders still send everyone within reach of the same target.
  if (action === 'move' && n > 1 && units.every((e) => e.kind === 'worker')) {
    const columns = Math.ceil(Math.sqrt(n));
    const rows = Math.ceil(n / columns);
    units.forEach((e, i) => {
      const row = Math.floor(i / columns);
      const count = Math.min(columns, n - row * columns);
      const x = ((i % columns) - (count - 1) / 2) * 2.08;
      const z = (row - (rows - 1) / 2) * 2.28;
      order(e, action, null, openSpot(g, offset(p, x, z)));
    });
    return;
  }
  units.forEach((e, i) => {
    const a = i * 2.4,
      radius = n === 1 ? 0 : 1.04 * Math.sqrt(i);
    order(e, action, null, openSpot(g, offset(p, radius * Math.cos(a), radius * Math.sin(a))));
  });
}
const front = createFront({
  spawn,
  fx,
  message,
  damage,
  experience,
  distance,
  order,
  group,
  combat,
  release,
  get,
});
const wilderness = campSystem({ spawn, openSpot, fx, distance });
const keepers = keeperSkills({ get, distance, damage, fx });
const scenarioTools = {
  damage,
  spawn,
  order,
  openSpot,
  distance,
  fx,
  message,
  experience,
  aiMagic,
  findKind,
  get,
  updateStats,
  protect,
  inventory,
  eliteKinds,
  chooseAI,
};
const lanes = createLanes(scenarioTools);
const journey = createJourney(scenarioTools);

export function prepareScenario(g) {
  if (g.story) journey.restore(g);
  if (g.lanes) for (const e of g.entities) if (e.kind === 'keep') e.fountain = true;
}

export function storyChoice(g, index) {
  const dialog = g.story?.dialog;
  if (!dialog || !Number.isInteger(index) || index < 0 || index >= dialog.choices.length || g.winner !== null)
    return null;
  activateMap(g.map, g.seed);
  return journey.choose(g, index);
}

export function createGame({
  mode = 'classic',
  brawl = false,
  carry,
  race,
  hero,
  difficulty = 1,
  map = 'vale',
  seed,
  omen = 'classic',
  previousOmen,
} = {}) {
  if (mode !== 'lanes' && mode !== 'story') mode = 'classic';
  if (mode === 'story') {
    map = chapters[carry?.chapter ?? 0].map;
    omen = 'classic';
  }
  if (map === 'wilds' && mode !== 'classic') map = 'reach';
  activateMap(map, seed ?? (map === 'wilds' ? Math.floor(Math.random() * 4294967296) : 0));
  if (!Number.isInteger(race) || !heroPools[race])
    race = Math.max(
      0,
      heroPools.findIndex((ids) => ids.includes(hero)),
    );
  if (!heroPools[race].includes(hero)) hero = heroPools[race][0];
  const rival = (race + 1) % races.length;
  const opponentHero = heroPools[rival][heroPools[race].indexOf(hero)];
  const g = {
    time: 0,
    remainder: 0,
    difficulty,
    mode,
    map: mapId,
    ...(mapId === 'wilds' ? { seed: mapSeed } : {}),
    omen: resolveOmen(omen, previousOmen),
    winner: null,
    entities: [],
    messages: [],
    fx: [],
    flights: [],
    revision: 0,
    next: 1,
    sides: [side(race, hero), side(rival, opponentHero)],
    ai: { next: 1, raid: [240, 165, 88][difficulty], waves: 0, trained: 0, scout: false },
  };
  if (difficulty === 0) {
    g.sides[0].gold += 200;
    g.sides[0].wood += 100;
  }
  prepareFront(g);
  prepareInventory(g);
  if (mode === 'classic') for (const p of mines) spawn(g, 'mine', 2, p);
  for (const p of woods) spawn(g, 'wood', 2, p);
  g.campCycles = {};
  for (const id of camps.keys()) wilderness.populate(g, id);
  for (const [team, p] of starts.entries()) {
    const sign = team ? -1 : 1;
    const spot = (x, z) => openSpot(g, offset(p, sign * x, sign * z));
    if (mode === 'story' && team) continue;
    if (mode !== 'story') spawn(g, 'keep', team, p);
    if (mode === 'classic') spawn(g, 'barracks', team, spot(6, 3));
    // Leave a clear strip between the guard line and the tower roofs.
    spawn(g, 'hero', team, spot(5.64, -2.41)).angle = -0.32 * sign;
    if (mode !== 'classic') continue;
    spawn(g, 'guard', team, spot(3.59, -4.05));
    spawn(g, 'guard', team, spot(8.02, -1.49)).angle = -0.59 * sign;
    for (let i = 0; i < 5; i++) {
      const worker = spawn(
        g,
        'worker',
        team,
        spot(
          ...[
            [-3, -2],
            [-4, -1],
            [-1.5, -3.7],
            [-2, 3.2],
            [-4, 1.55],
          ][i],
        ),
      );
      const node = closest(
        worker,
        g.entities.filter((e) => e.kind === (i < 3 ? 'mine' : 'wood')),
      );
      if (node) gather(worker, node);
    }
  }
  if (mode === 'story') journey.init(g, carry);
  if (mode === 'lanes') {
    lanes.init(g);
    if (brawl) brawls.init(g);
  }
  survey(g, order, message);
  supply(g);
  return g;
}

const costError = (s, d) =>
  s.gold < d.gold ? 'Not enough gold.' : s.wood < d.wood ? 'Not enough timber.' : null;
function pay(s, d) {
  s.gold -= d.gold;
  s.wood -= d.wood;
}
function placement(g, team, kind, x, z) {
  const s = g.sides[team],
    d = definition(s.race, kind);
  if (!d?.building || kind === 'keep') return 'Choose a structure.';
  const blocked = techReason(g, team, kind);
  if (blocked) return blocked;
  if (kind === 'house' && s.cap >= 72) return 'Maximum supply reached.';
  if (costError(s, d)) return costError(s, d);
  if (!Number.isFinite(x) || !Number.isFinite(z) || !walkable(x, z, d.r + 0.25)) return 'Choose open ground.';
  if (team === 0 && !visible(g, x, z)) return 'Build within sight.';
  if (reserved(g, { x, z }, d.r)) return 'That ground is occupied.';
  if (shops.some((shop) => distance(shop, { x, z }) < d.r + 1.75)) return 'That ground is occupied.';
  for (const e of g.entities) {
    if (e.hp <= 0 || (mobile(e) && e.team === team)) continue;
    if (distance(e, { x, z }) < e.r + d.r + 1.05) return 'That ground is occupied.';
  }
  return null;
}
export function canBuild(g, kind, x, z) {
  activateMap(g.map, g.seed);
  return placement(g, 0, kind, x, z);
}
function construct(g, worker, kind, x, z) {
  const error = placement(g, worker.team, kind, x, z);
  if (error) return error;
  pay(g.sides[worker.team], definition(g.sides[worker.team].race, kind));
  const b = spawn(g, kind, worker.team, { x, z });
  b.progress = 0;
  b.hp = b.maxHp * 0.1;
  for (const u of g.entities) if (mobile(u) && distance(b, u) < b.r + u.r) Object.assign(u, openSpot(g, u));
  order(worker, 'build', b.id);
  return null;
}
function train(g, e, kind) {
  const s = g.sides[e.team],
    d = definition(s.race, kind);
  if (!ready(e)) return 'Construction is incomplete.';
  const blocked = techReason(g, e.team, kind);
  if (blocked) return blocked;
  const elite = eliteKinds.includes(kind);
  if (elite && eliteKinds[s.race] !== kind) return 'This unit belongs to a different race.';
  if (elite && !g.entities.some((a) => a.team === e.team && a.kind === 'forge' && a.hp > 0 && ready(a)))
    return 'Complete a forge first.';
  if (
    !(
      (e.kind === 'barracks' && (elite || ['guard', 'archer', 'siege'].includes(kind))) ||
      (e.kind === 'keep' && kind === 'worker') ||
      (e.kind === 'forge' && kind === 'upgrade') ||
      d?.producer === e.kind
    )
  )
    return 'Select the right building.';
  if (e.queue.length >= 5) return 'Training queue is full.';
  if (
    kind === 'upgrade' &&
    s.upgrade +
      alive(g, e.team)
        .filter((b) => b.kind === 'forge')
        .reduce((n, b) => n + b.queue.length, 0) >=
      3
  )
    return 'All ranks researched or queued.';
  if (d.supply && s.used + d.supply > s.cap) return 'Build a house for more supply.';
  if (costError(s, d)) return costError(s, d);
  pay(s, d);
  e.queue.push({ kind, progress: 0 });
  s.used += d.supply;
  return null;
}
function production(g, e, dt) {
  const q = e.queue[0];
  if (!q || !ready(e)) return;
  q.progress += dt / definition(g.sides[e.team].race, q.kind).time;
  if (q.progress < 1 - 1e-8) return;
  e.queue.shift();
  const d = advanced[q.kind];
  if (d?.research) {
    const s = g.sides[e.team];
    if (d.age) {
      s.tier = d.age;
      const bonus = d.age === 2 ? 450 : 650;
      e.maxHp += bonus;
      e.hp += bonus;
      e.damage += d.age === 2 ? 6 : 8;
      e.sight += 1;
    } else {
      s.tech ??= {};
      s.tech[q.kind] = true;
    }
    fx(g, 'heal', e, ['#ffd670', '#9eff83', '#ff8136', '#69edff', '#dc93ff'][s.race], e.r * 1.6, 1.2);
    if (!e.team) message(g, 'Completed · ' + d.name);
  } else if (q.kind === 'upgrade') {
    const s = g.sides[e.team];
    s.upgrade++;
    for (const a of alive(g, e.team)) if (mobile(a) && !a.summon) updateStats(g, a);
    if (!e.team) message(g, 'Tempered arms reached rank ' + s.upgrade + '.');
  } else {
    const u = spawn(g, q.kind, e.team, openSpot(g, offset(e, 0, (e.team ? 1 : -1) * (e.r + 1.4))));
    powers.onTrain(g, u, e);
    if (e.team === 1 && advanced[q.kind]) {
      g.ai.deployed ??= {};
      g.ai.deployed[q.kind] = true;
    }
    if (e.rally) group(g, [u], 'attackMove', e.rally);
    else if (u.kind === 'worker') {
      const node = closest(
        u,
        g.entities.filter((a) => a.kind === 'mine' && a.hp > 0),
      );
      if (node) gather(u, node);
    }
    if (!e.team) message(g, definition(g.sides[e.team].race, u.kind).name + ' ready.');
  }
}

// Give miners separate places to swing their tools. Keep the same approach
// on each return trip, and fall back to normal pathfinding at crowded mines.
function miningSpot(g, worker, mine) {
  const free = grid(g);
  const taken = g.entities.filter(
    (e) => e !== worker && e.order === 'gather' && e.target === mine.id && e.dest,
  );
  let best = null,
    cost = Infinity;
  for (let i = 0; i < 12; i++) {
    const angle = ((i + 0.5) * Math.PI) / 6;
    const r = mine.r + 0.88;
    const spot = offset(mine, Math.cos(angle) * r, Math.sin(angle) * r);
    const d = distance(spot, worker);
    if (d >= cost || !free[cell(spot)] || taken.some((e) => distance(e.dest, spot) < 1.3)) continue;
    if (!clear(free, worker, spot)) continue;
    best = spot;
    cost = d;
  }
  return best;
}
function finishBuild(g, e) {
  const node = e.resumeNode && get(g, e.resumeNode);
  if (node) gather(e, node);
  else order(e);
}
function work(g, e, dt) {
  let t = get(g, e.target);
  const s = g.sides[e.team];
  if (e.order === 'build') {
    if (!t || (t.hp >= t.maxHp && ready(t))) return finishBuild(g, e);
    if (!travel(g, e, t, t.r + 1.1, dt)) return;
    e.angle = Math.atan2(t.x - e.x, t.z - e.z);
    if (g.time - e.attackTime > 0.7) e.attackTime = g.time;
    if (ready(t)) {
      t.hp = Math.min(t.maxHp, t.hp + dt * 31);
      if (t.hp >= t.maxHp) finishBuild(g, e);
      return;
    }
    const fraction = Math.min(1 - t.progress, dt / definition(g.sides[e.team].race, t.kind).time);
    t.progress += fraction;
    t.hp = Math.min(t.maxHp, t.hp + t.maxHp * fraction * 0.9);
    if (t.progress >= 1 - 1e-8) {
      t.progress = 1;
      t.hp = Math.min(t.maxHp, Math.round(t.hp));
      if (!e.team) message(g, definition(g.sides[e.team].race, t.kind).name + ' complete.');
      fx(g, 'ring', t, teamColor[t.team], t.r + 1);
      finishBuild(g, e);
    }
    return;
  }
  if (e.cargo > 0) {
    const depot = closest(
      e,
      alive(g, e.team).filter((a) => ready(a) && (a.kind === 'keep' || a.kind === 'outpost')),
    );
    if (depot && travel(g, e, depot, depot.r + 1, dt)) {
      const dividend =
        (s.tier ?? 1) >= 2
          ? s.race === 0 && e.goods === 'gold'
            ? 2
            : s.race === 1 && e.goods === 'wood'
              ? 4
              : 0
          : 0;
      s[e.goods] += e.cargo + dividend;
      e.cargo = 0;
      e.goods = null;
    }
    return;
  }
  if (!t) {
    t = closest(
      e,
      g.entities.filter((a) => a.kind === e.source && a.hp > 0),
    );
    if (!t) return order(e);
    gather(e, t);
  }
  if (t.kind === 'mine' && distance(e, t) < t.r + 3.8 && (!e.dest || !grid(g)[cell(e.dest)])) {
    e.dest = miningSpot(g, e, t);
    if (e.dest) e.path = null;
  }
  if (!travel(g, e, e.dest || t, e.dest ? 0.21 : t.r + 1.1, dt)) return;
  e.angle = Math.atan2(t.x - e.x, t.z - e.z);
  // Vary tool cadence, leaving time to stow the last swing before hauling.
  const beat = 0.84 + ((e.id * 7) % 5) * 0.037;
  if (e.work < 2.3 && g.time - e.attackTime > beat) e.attackTime = g.time;
  e.work += dt;
  if (e.work >= 2.9) {
    e.cargo = Math.min(13, t.hp);
    e.goods = e.source === 'mine' ? 'gold' : 'wood';
    t.hp -= e.cargo;
    e.work = 0;
    if (t.hp === 0) {
      g.revision++;
      grids.delete(g);
    }
  }
}

// Early ability unlocks remain accessible. Late levels take several objectives.
const xpSteps = [0, 70, 110, 145, 180, 235, 350, 510, 660, 820];
export const levelCap = xpSteps.length;
const brawls = createBrawl({ ...scenarioTools, cast, develop, heroPools, spells, xpSteps });
function experience(g, h, amount) {
  if (h.level >= levelCap) return;
  h.xp += g.difficulty === 0 && h.team === 0 ? amount * 2 : amount;
  while (h.level < levelCap && h.xp >= h.nextXp) {
    h.level++;
    h.xp -= h.nextXp;
    h.nextXp = xpSteps[h.level] ?? 0;
    if (h.level === levelCap) h.xp = 0;
    if (h.team) {
      chooseAI(h, g.sides[h.team]);
      develop(g.sides[h.team], h.level, g.difficulty);
    }
    updateStats(g, h);
    h.mana = Math.min(h.maxMana, h.mana + 55);
    h.hp = Math.min(h.maxHp, h.hp + 95);
    fx(g, 'ring', h, '#ffdf70', 3, 1);
    if (!h.team) {
      const slot = spells[heroId(g, h)].find((a) => a.level === h.level);
      message(
        g,
        heroes[heroId(g, h)].name +
          ' reached level ' +
          h.level +
          '.' +
          (slot ? ' ' + slot.name + ' unlocked.' : ''),
      );
    }
  }
}
function kill(g, e, killer) {
  e.hp = 0;
  if (g.sides[e.team]?.hero === 6 && !e.expiresAt && mobile(e) && !['hero', 'worker'].includes(e.kind)) {
    (g.graves ??= []).push({ x: e.x, z: e.z, kind: e.kind, team: e.team, until: g.time + 12 });
  }
  // Corpses leave the simulation immediately. Only the presentation keeps
  // their last pose so they cannot be targeted, give sight or block the road.
  if (mobile(e)) {
    const fall = fx(g, 'fall', e, '#b89161', e.r, 2.65);
    Object.assign(fall, {
      unit: e.kind,
      force: e.hitForce,
      body: {
        id: e.id,
        kind: e.kind,
        team: e.team,
        ...(e.loadout && { champion: e.champion, loadout: { race: e.loadout.race } }),
        x: e.x,
        z: e.z,
        r: e.r,
        speed: e.speed,
        progress: 1,
        angle: e.angle,
        attackTime: e.attackTime,
        hitTime: g.time,
        hitAngle: e.hitAngle,
        hitForce: e.hitForce,
        deathTime: g.time,
        form: e.form ?? null,
        summon: e.summon ?? null,
        caravan: e.caravan,
        castTime: e.castTime ?? null,
        castEffect: e.castEffect ?? null,
        order: e.order,
        source: e.source ?? null,
        cargo: e.cargo || 0,
        goods: e.goods ?? null,
      },
    });
  } else fx(g, 'burst', e, '#ffac58', e.r * 1.8);
  if (isBuilding(e)) {
    g.revision++;
    grids.delete(g);
  }
  if (e.kind === 'keep') g.winner = 1 - e.team;
  if (e.companion && g.lanes?.brawl) brawls.fallen(g, e);
  else if (e.kind === 'hero') {
    const s = g.sides[e.team];
    s.heroDeaths = (s.heroDeaths ?? 0) + 1;
    s.respawn = 17 + e.level * 3 - (s.race === 4 && s.tier >= 2 ? 8 : 0);
    s.fallen = { level: e.level, xp: e.xp, nextXp: e.nextXp };
    message(g, heroes[s.hero].name + (e.team ? ' of the rival army' : '') + ' has fallen.');
  }
  if (mobile(e) && !e.expiresAt)
    for (const [team, s] of g.sides.entries()) {
      if (s.hero !== 19 || team === e.team) continue;
      const lich = findKind(g, team, 'hero');
      if (lich && distance(lich, e) <= 9) lich.mana = Math.min(lich.maxMana, lich.mana + 18);
    }
  if (g.lanes) lanes.kill(g, e, killer);
  if (g.story) journey.kill(g, e, killer);
  if (e.kind === 'ashwing') return front.slay(g, e, killer);
  if (killer.team === 2 || e.expiresAt) return;
  const s = g.sides[killer.team];
  s.kills++;
  if (s.race === 2 && s.tier >= 2 && e.team !== 2 && mobile(e)) s.gold += 18;
  if (killer.kind === 'hero' && heroId(g, killer) === 9 && mobile(e)) {
    const blade = get(g, killer.id);
    if (blade) blade.cooldowns[0] = 0;
  }
  const h = findKind(g, killer.team, 'hero');
  const clears = g.campCycles?.[e.camp]?.clears || 0;
  if (h && distance(h, e) <= 16) {
    const base =
      defenderXP[e.kind] ||
      { hero: 90, golem: 80, wolf: 40, spider: 45, boar: 55, titan: 150, worker: 12 }[e.kind] ||
      25;
    const multiplier = e.team === 2 && e.camp != null ? campXP(g) : 1;
    experience(g, h, Math.round(base * multiplier * (clears ? 0.4 : 1)));
  }
  if (e.team === 2 && e.camp != null && !g.entities.some((other) => other.camp === e.camp && other.hp > 0)) {
    const tier = camps[e.camp].tier;
    const { gold, wood, relic } = campLoot(tier, clears);
    wilderness.cleared(g, e.camp);
    s.camps++;
    s.gold += gold;
    if (!g.lanes && !g.story) s.wood += wood;
    inventory.clearCamp(g, e, killer.team, tier, clears);
    if (relic) {
      s.relics.push(relic);
      if (h) {
        h.hp = Math.min(h.maxHp, h.hp + 90 * tier);
        h.mana = h.maxMana;
      }
    }
    fx(g, 'ring', e, '#fadb76', 3, 1);
    if (!killer.team && (g.lanes || g.story))
      message(
        g,
        relic
          ? relic + ' recovered. +' + gold + ' gold. Hero restored.'
          : 'Patrol defeated. +' + gold + ' gold.',
      );
    else if (!killer.team)
      message(
        g,
        relic
          ? relic + ' recovered. +' + gold + ' gold, +' + wood + ' timber. Hero restored.'
          : 'Patrol defeated. +' + gold + ' gold, +' + wood + ' timber.',
      );
  }
}
function damage(g, e, attacker, amount, weapon, effect) {
  if (e.boundDragon) return;
  if (e.hp <= 0 || g.winner !== null) return;
  if (g.lanes && isBuilding(e)) {
    amount *= lanes.structureFactor(g, e, attacker);
    if (amount <= 0) return;
  }
  const side = e.loadout ?? g.sides[e.team];
  if (e.kind === 'ashwing' && e.exposed > g.time) amount *= 1.25;
  if (!effect && mobile(e) && g.objectives?.boon[attacker.team] > g.time) amount *= 1.1;
  // Check at impact, including ranged shots whose source may no longer be alive.
  if (
    !effect &&
    g.omen === 'siege' &&
    g.time + 1e-7 >= 300 &&
    attacker.team < 2 &&
    isBuilding(e) &&
    !isBuilding(attacker)
  )
    amount *= 1.2;
  amount = powers.amplify(g, attacker, e, amount, weapon, effect);
  if (!effect && mobile(e) && side?.race === 3) amount = Math.max(1, amount - 3);
  if (!effect && e.cursed > g.time) amount *= 1.25;
  if (!effect && e.kind === 'hero' && side.hero === 17 && e.hp < e.maxHp / 2)
    amount = Math.max(1, amount - 6);
  if (!effect && e.armor) amount = Math.max(1, amount - e.armor);
  if (!effect && e.shellUntil > g.time) {
    amount *= 0.4;
    e.blockTime = g.time;
  }
  if (e.veil > g.time) amount *= 0.5;
  else if (e.form === 'titan' && effect) amount *= 0.85;
  amount = legends.defend(g, e, attacker, amount, effect);
  const shield = e.shield > 0 && e.ward > g.time;
  if (shield) {
    if (!effect && e.frostWard > g.time) tactics.ward(g, e);
    const block = Math.min(amount, e.shield);
    amount -= block;
    e.shield -= block;
    e.blockTime = g.time;
  }
  if (amount >= e.hp && legends.rescue(g, e)) return;
  const lost = Math.min(e.hp, amount);
  if (e.kind === 'ashwing') front.credit(g, e, attacker, lost);
  if (!effect && mobile(e) && attacker.team < 2) {
    const source = get(g, attacker.id);
    const race = source?.loadout?.race ?? g.sides[attacker.team].race;
    if (source) {
      const drain =
        race !== 4
          ? 0
          : definition(race, source.kind).trait === 'harvest'
            ? 0.38
            : source.kind === 'wraith'
              ? 0.3
              : 0.16;
      const fury = g.sides[attacker.team].tech?.frenzy && ['guard', 'brute'].includes(source.kind);
      const rate = drain + (source.pact > g.time ? 0.3 : 0) + (fury ? 0.25 : 0);
      if (rate) source.hp = Math.min(source.maxHp, source.hp + lost * rate);
    }
  }
  e.hp -= amount;
  if (e.kind === 'scarab') keepers.shell(g, e);
  if (g.lanes && !effect && attacker.kind === 'siege') lanes.splash(g, e, attacker);
  e.hitLoss = lost + (g.time - e.hitTime < 0.16 ? e.hitLoss || 0 : 0);
  e.hitTime = g.time;
  e.hitAngle = Math.atan2(attacker.x - e.x, attacker.z - e.z);
  e.hitForce = clamp(0.15 + amount / 64, 0.15, 1);
  const surface = shield
    ? 'shield'
    : e.kind === 'golem' || isBuilding(e)
      ? 'stone'
      : e.kind === 'siege'
        ? 'wood'
        : ['worker', 'archer', 'wolf', 'thorn', 'wraith'].includes(e.kind)
          ? 'flesh'
          : 'armor';
  const spark = fx(g, 'impact', e, shield ? '#83edff' : effect ? spellColor(effect) : '#ffbd61', e.r, 0.38);
  Object.assign(spark, {
    weapon,
    force: e.hitForce,
    angle: e.hitAngle,
    surface,
    unit: e.kind,
    target: e.id,
  });
  // A longbow can outrange idle acquisition. Alert nearby defenders so
  // an entire army cannot be picked off while waiting for orders.
  if (e.team === 2 && !e.returning) e.focus = attacker.id;
  if (e.team !== 2 && attacker.team !== 2) {
    for (const ally of g.entities) {
      if (ally.team !== e.team || !troop(ally) || ally.focus || ally.hp <= 0) continue;
      if (ally.order !== 'idle' && ally.order !== 'attackMove' && ally.order !== 'follow') continue;
      if (distance(ally, e) < 7 && distance(ally, attacker) <= ally.sight + 3) ally.focus = attacker.id;
    }
  }
  if (e.hp <= 0) kill(g, e, attacker);
  else if (e.team === 0 && isBuilding(e) && (g.alertTime ?? -30) < g.time - 12) {
    message(
      g,
      e.fountain
        ? 'Fountain under attack'
        : 'Your ' + definition(side.race, e.kind).name + ' is under attack!',
    );
    g.alertTime = g.time;
  }
}
export function cast(g, h, { slot, x, z, target }) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= spells[heroId(g, h)].length) return 'Choose a spell.';
  const a = rankedSpell(h.loadout ?? g.sides[h.team], h.level, slot, spells[heroId(g, h)][slot]);
  if (!a || a.level > h.level) return 'Gain a level to unlock this spell.';
  if (h.stun > g.time) return 'Your hero is stunned.';
  if (h.silenced > g.time) return 'Your hero is silenced.';
  if (a.effect === 'veil' && h.anchor?.until > g.time && g.time >= h.anchor.ready) {
    if (h.casting) return 'Finishing the current spell.';
    recordStep(g, h, slot);
    tactics.recall(g, h);
    return null;
  }
  if (h.cooldowns[slot] > 0) return 'Spell is cooling down.';
  if (h.mana < a.mana) return 'Not enough mana.';
  const mode = modeOf(a);
  const auto = x == null && z == null;
  let p = a.range ? { x, z } : h;
  let tracked;
  if (mode === 'lock' && (auto || target != null || slot === 4)) {
    if (slot === 4 && !auto && target == null) {
      const ally = a.effect === 'icepalace';
      const nearest = closest(
        p,
        g.entities.filter(
          (e) => e.speed && e.hp > 0 && (e.team === h.team) === ally && distance(h, e) <= a.range,
        ),
      );
      if (!nearest || !(distance(nearest, p) <= nearest.r + 1)) return 'Choose a valid unit.';
      target = nearest.id;
    }
    tracked = lockTarget(g, h, a, target);
    if (!tracked) return target != null ? 'Choose a valid unit.' : 'No enemy in range.';
    p = tracked;
  } else if (mode === 'summon' && auto) {
    p = h;
  }
  if (!Number.isFinite(p.x + p.z) || distance(h, p) > a.range) return 'Target is out of range.';
  if (h.casting) return 'Finishing the current spell.';
  recordStep(g, h, slot);
  h.cooldowns[slot] = masteryCooldown(h, slot, a.cd);
  h.mana -= a.mana;
  const effect = a.effect;
  // Casting occupies the wind-up, without restarting weapon recovery.
  h.castTime = g.time;
  h.castEffect = effect;
  h.strike = null;
  h.moving = false;
  if (a.range && distance(h, p) > 0.01) h.angle = Math.atan2(p.x - h.x, p.z - h.z);
  h.casting = { slot, x: p.x, z: p.z, ...(tracked && { target: tracked.id }) };
  Object.assign(fx(g, 'cast', h, spellColor(effect), h.r, 0.27, p), {
    effect,
    unit: 'hero',
    actor: h.id,
    force: slot >= 3 ? 1 : 0.62,
  });
  return null;
}
const spellsPower = {
  slam: 70,
  quake: 170,
  volley: 58,
  rain: 75,
  fire: 85,
  drain: 60,
  trap: 40,
  nova: 195,
  frost: 65,
  blizzard: 45,
  glacier: 175,
  spark: 78,
  snare: 50,
  tempest: 200,
  flame: 90,
  embers: 110,
  inferno: 235,
  sunray: 70,
  brand: 55,
  seraph: 165,
  magma: 72,
  fissure: 75,
  caldera: 90,
  cleave: 82,
  harpoon: 60,
  avalanche: 55,
  blink: 75,
  siphon: 65,
  eclipse: 55,
};
const freeze = {
  brand: 2,
  fissure: 2,
  avalanche: 2,
  slam: 1.5,
  quake: 3,
  trap: 3,
  blizzard: 2,
  glacier: 3,
  snare: 2.5,
  tempest: 1.5,
};
const slow = { cleave: 3, harpoon: 4, volley: 4, nova: 6, frost: 4, embers: 3 };
const healing = { halo: 95, heal: 120, spring: 105, forge: 80 };
const shielding = { seraph: 145, rime: 95, spring: 50, shield: 70, aegis: 150 };
const haste = { bloodpact: 7, veil: 5, haste: 10, surge: 9, forge: 5 };
function protect(e, amount, now, duration = 9) {
  if (e.ward > now && e.shield > amount) return;
  e.shield = amount;
  e.ward = now + duration;
}
function mendWeakest(g, source, range, amount) {
  let weak;
  for (const e of g.entities) {
    if (e.team !== source.team || !mobile(e) || e.hp <= 0 || e.hp >= e.maxHp || distance(e, source) > range)
      continue;
    if (!weak || e.hp / e.maxHp < weak.hp / weak.maxHp) weak = e;
  }
  if (weak) {
    weak.hp = Math.min(weak.maxHp, weak.hp + amount);
    fx(g, 'heal', weak, '#ffe6a4', weak.r + 0.7, 0.48);
  }
}
// Pulls stop at terrain and occupied building footprints, never across rivers.
function drawIn(g, e, p, max) {
  const d = distance(e, p);
  const reach = Math.min(max, d - e.r - 0.75);
  for (let travel = 0.3; travel <= reach; travel += 0.3) {
    const q = offset(e, ((p.x - e.x) * 0.3) / distance(e, p), ((p.z - e.z) * 0.3) / distance(e, p));
    if (!grid(g)[cell(q)] || !walkable(q.x, q.z, e.r)) break;
    Object.assign(e, q);
    e.path = null;
  }
}
// Delayed hits are real game events. Re-evaluate who is standing in the
// area at each hit, even if the caster dies or a saved game is resumed.
const pulses = {
  rain: [
    [1, 70],
    [2, 70],
  ],
  trap: [[1.5, 75]],
  caldera: [
    [0.6, 90],
    [1.2, 90],
  ],
  avalanche: [
    [0.43, 55],
    [0.86, 55],
    [1.29, 55],
  ],
  eclipse: [[1.2, 160]],
};
function ultimateHit(g, w) {
  const hit = impacts[w.key][w.phase];
  const caster = get(g, w.source.id);
  if (hit.summon) wild.summon(g, w.source, w, hit.summon);
  if (hit.ward && caster) protect(caster, hit.ward, g.time);
  for (const e of g.entities) {
    if (e.hp <= 0 || resource(e) || distance(e, w) > w.radius + e.r) continue;
    const friend = e.team === w.source.team;
    if (hit.heal) {
      if (friend && mobile(e)) {
        if (hit.cleanse) e.slow = e.stun = e.weak = 0;
        if (hit.shield) protect(e, hit.shield, g.time);
        e.hp = Math.min(e.maxHp, e.hp + hit.heal);
      }
      continue;
    }
    if (friend) continue;
    let power = hit.power;
    if (isBuilding(e)) power *= hit.siege ?? 0.35;
    else if (hit.shatter && e.stun > g.time) power += hit.shatter;
    else if (hit.execute && e.hp < e.maxHp * 0.4) power += hit.execute;
    damage(g, e, w.source, power, 'spell', w.key);
    if (!mobile(e)) continue;
    if (hit.drain && caster) caster.hp = Math.min(caster.maxHp, caster.hp + hit.drain);
    if (e.hp <= 0) continue;
    if (hit.poison) wild.poison(g, e, w.source, hit.poison);
    if (hit.root) e.rooted = Math.max(e.rooted || 0, g.time + hit.root);
    if (hit.pull) drawIn(g, e, w, hit.pull);
    if (hit.stun) disable(g, e, hit.stun);
    if (hit.slow) e.slow = Math.max(e.slow || 0, g.time + hit.slow);
  }
}
function delayedHits(g) {
  if (!g.pulses?.length) return;
  g.pulses = g.pulses.filter((w) => {
    if (g.time + 1e-7 < w.at) return true;
    if (w.key === 'rain')
      Object.assign(fx(g, 'spell', w, spellColor('rain'), w.radius, 1.03), {
        effect: 'rain',
        from: w.source,
        targets: [],
        weapon: 'spell',
        force: 0.46,
      });
    if (w.landing) wild.summon(g, w.source, w, 'colossus');
    if (w.key === 'trap') fx(g, 'burst', w, spellColor('trap'), w.radius, 0.62);
    if (w.phase !== undefined) {
      ultimateHit(g, w);
      return false;
    }
    for (const e of g.entities) {
      if (e.hp > 0 && e.team !== w.source.team && !resource(e) && distance(e, w) <= w.radius + e.r) {
        if (w.landing && mobile(e)) disable(g, e, 1.5);
        damage(g, e, w.source, isBuilding(e) ? w.power * 0.35 : w.power, 'spell', w.key);
      }
    }
    return false;
  });
}
function resolveSpell(g, h, p, a) {
  const key = a.effect,
    caster = get(g, h.id);
  let power = spellsPower[key];
  if (key === 'cleave' && caster?.cleaveReady > g.time) {
    power *= 2;
    caster.cleaveReady = 0;
  }
  const marks = key === 'flame' ? [] : null;
  const from = point(h.x, h.z);
  if (caster && key === 'slam') p = tactics.dash(g, caster, p);
  if (caster && key === 'surge') tactics.backstep(g, caster);
  if (key === 'blink') {
    p = openSpot(g, p);
    if (caster) {
      Object.assign(caster, p);
      order(caster);
    }
  }
  const area = fx(g, 'spell', p, spellColor(key), a.radius, spellDuration(key));
  Object.assign(area, {
    effect: key,
    from,
    targets: [],
    weapon: 'spell',
    force: a.level >= 4 ? 1 : 0.64,
  });
  if (a.level === 6) {
    if (key === 'apotheosis') mendWeakest(g, h, 8, 22);
    return legends.start(g, h, p, a, area);
  }
  legends.basic(g, h, p, key);
  if (pulses[key]) {
    const source = {
      ...from,
      id: h.id,
      team: h.team,
      kind: 'hero',
      ...(h.companion && { champion: h.champion }),
    };
    const origin = { source, key, x: p.x, z: p.z, radius: a.radius };
    g.pulses ??= [];
    for (const [delay, n] of pulses[key])
      g.pulses.push({
        ...origin,
        at: g.time + delay,
        power: n,
        ...(key === 'caldera' && delay === 0.6 && { landing: true }),
      });
  }
  if (key === 'shield' && caster) {
    caster.form = 'titan';
    caster.formUntil = g.time + 6;
    updateStats(g, caster);
  }
  if (key === 'veil' && caster) wild.summon(g, caster, caster, 'shade');
  if (heroId(g, h) >= 10) return wild.resolve(g, h, p, a, area);
  if (caster && heroId(g, h) === 6) mendWeakest(g, caster, 8, 22);
  for (const e of g.entities) {
    if (e.hp <= 0 || resource(e)) continue;
    if (
      distance(e, p) > a.radius + e.r &&
      !((key === 'slam' || key === 'sunray') && tactics.alongCharge(e, from, p))
    )
      continue;
    const friend = e.team === h.team;
    if (friend ? !mobile(e) || (power && key !== 'seraph') || (key === 'veil' && e.id !== h.id) : !power)
      continue;
    if (mobile(e) && area.targets.length < 10) area.targets.push({ x: e.x, z: e.z, id: e.id });
    if (friend) {
      if (haste[key]) e.haste = Math.max(e.haste || 0, g.time + haste[key]);
      if (shielding[key]) protect(e, shielding[key], g.time);
      if (healing[key]) e.hp = Math.min(e.maxHp, e.hp + healing[key]);
      if (key === 'bloodpact') e.pact = g.time + 7;
      if (key === 'veil') {
        e.veil = g.time + 5;
        e.anchor = { x: e.x, z: e.z, ready: g.time + 0.45, until: e.veil };
      }
      if (key === 'aegis') e.frostWard = g.time + 9;
      if (key === 'halo' || key === 'rime') e.slow = 0;
      if (key === 'halo') e.stun = 0;
    } else {
      if (marks && e.ignited > g.time) marks.push(e);
      const n = key === 'magma' && e.stun > g.time ? power + 35 : power;
      damage(g, e, h, isBuilding(e) ? n * 0.35 : n, 'spell', key);
      if (!mobile(e)) continue;
      if (caster && caster.hp > 0) {
        const gain = { drain: 40, siphon: 45, flame: 25 }[key];
        if (gain) caster.hp = Math.min(caster.maxHp, caster.hp + gain);
        if (key === 'drain') caster.mana = Math.min(caster.maxMana, caster.mana + 8);
      }
      if (e.hp <= 0) continue;
      tactics.affect(g, key, e, p, caster);
      if (key === 'fire' && e.kind === 'hero') disable(g, e, 3, 'silenced');
      if (key === 'harpoon') drawIn(g, e, from, 8);
      if (key === 'eclipse') drawIn(g, e, p, 5.5);
      const stun = key === 'frost' && e.slow > g.time ? 2 : freeze[key];
      if (stun) disable(g, e, stun);
      if (slow[key]) e.slow = Math.max(e.slow || 0, g.time + slow[key]);
    }
  }
  if (marks?.length) tactics.detonate(g, h, marks);
  tactics.place(g, key, p, a.radius, h);
  if (key === 'spark' && area.targets.length) {
    let prev = closest(p, area.targets);
    for (let i = 0; i < 2; i++) {
      const next = closest(
        prev,
        g.entities.filter(
          (e) =>
            e.team !== h.team &&
            mobile(e) &&
            e.hp > 0 &&
            distance(prev, e) <= 5.5 &&
            distance(p, e) > a.radius + e.r &&
            !area.targets.some((t) => t.id === e.id),
        ),
      );
      if (!next) break;
      const pos = { id: next.id, x: next.x, z: next.z };
      area.targets.push(pos);
      Object.assign(fx(g, 'spell', pos, area.color, 1.1, 0.52), {
        effect: key,
        from: point(prev.x, prev.z),
        targets: [pos],
        weapon: 'spell',
        force: 0.38,
      });
      damage(g, next, h, 40, 'spell', key);
      prev = pos;
    }
  }
}
export function command(g, ids, action, arg = {}) {
  activateMap(g.map, g.seed);
  if (g.winner !== null) return 'The battle is over.';
  if (action === 'scout' && g.survey) return dispatch(g, order);
  const solo = g.lanes || g.story;
  if (g.story?.dialog) return 'Finish the conversation first.';
  if (solo && ['train', 'upgrade', 'research', 'rally', 'build'].includes(action))
    return 'Hero control only.';
  const units = alive(g, 0).filter((e) => !e.companion && ids.includes(e.id) && (!solo || e.kind === 'hero'));
  if (!units.length) return 'Select a unit.';
  prepareInventory(g);
  if (itemOrders.includes(action))
    return inventory.command(
      g,
      units.find((e) => e.kind === 'hero'),
      action,
      arg,
    );
  const mobiles = units.filter(mobile);
  if (action === 'train' || action === 'upgrade' || action === 'research') {
    const kind = action === 'upgrade' ? 'upgrade' : arg;
    const d = advanced[kind];
    if (!!d?.research !== (action === 'research')) return 'Select the right building.';
    const blocked = techReason(g, 0, kind);
    if (blocked) return blocked;
    const type = d?.producer ?? (kind === 'upgrade' ? 'forge' : kind === 'worker' ? 'keep' : 'barracks');
    const b = units
      .filter((e) => e.kind === type)
      .sort((a, b) => b.progress - a.progress || a.queue.length - b.queue.length)[0];
    return b
      ? train(g, b, kind)
      : d
        ? 'Requires · ' + definition(g.sides[0].race, type).name
        : 'Select a ' + type + '.';
  }
  if (action === 'rally') {
    if (!Number.isFinite(arg.x + arg.z)) return 'Choose a rally point.';
    const b = units.filter((e) => e.kind === 'keep' || e.kind === 'barracks' || advanced[e.kind]?.building);
    if (!b.length) return 'Select a keep or barracks.';
    for (const e of b) e.rally = openSpot(g, arg);
    return null;
  }
  if (!mobiles.length) return 'Select a unit.';
  if (action === 'build') {
    const e = closest(
      arg,
      mobiles.filter((a) => a.kind === 'worker'),
    );
    return e ? construct(g, e, arg.kind, arg.x, arg.z) : 'Select a worker.';
  }
  if (action === 'cast') {
    const h = mobiles.find((e) => e.kind === 'hero');
    if (!h) return 'Select your hero.';
    return cast(g, h, arg);
  }
  if (action === 'objective') {
    prepareFront(g);
    const force = mobiles.filter(troop);
    if (!force.length) return 'Select a unit.';
    return front.dispatch(g, force, arg);
  }
  if (action === 'defend') {
    const army = mobiles.filter(troop);
    const keep = findKind(g, 0, 'keep');
    if (!keep || !army.length) return 'Select a unit.';
    group(g, army, 'defend', offset(keep, 5, -3));
    return null;
  }
  if (action === 'move' || action === 'attackMove') {
    if (!Number.isFinite(arg.x + arg.z)) return 'Choose a destination.';
    group(g, mobiles, action, arg);
  } else if (action === 'stop' || action === 'hold') {
    for (const e of mobiles) order(e, action === 'hold' ? 'hold' : 'idle');
  } else if (action === 'target') {
    let t = get(g, arg);
    if (t?.boundDragon) t = get(g, g.story.enemies[0]);
    if (!t) return 'Choose a target.';
    if (resource(t) || (t.team === 0 && isBuilding(t) && (t.hp < t.maxHp || !ready(t)))) {
      const workers = mobiles.filter((e) => e.kind === 'worker');
      if (!workers.length) return 'Select a worker.';
      for (const e of workers) resource(t) ? gather(e, t) : order(e, 'build', t.id);
    } else if (t.team === 0) {
      for (const e of mobiles) if (e !== t) order(e, 'follow', t.id);
    } else {
      for (const e of mobiles) {
        order(e, 'attack', t.id);
        if (t.camp != null && troop(e)) e.clearing = t.camp;
      }
    }
  } else return 'Unknown order.';
  return null;
}

function acquire(g, e) {
  const radius =
    e.order === 'hold' || !mobile(e) ? e.range : e.team === 2 ? e.sight - 1 : Math.max(7.4, e.range);
  let best = null,
    min = Infinity;
  for (const t of g.entities) {
    if (t.boundDragon || t.team === e.team || t.hp <= 0 || resource(t)) continue;
    if ((e.camp != null || t.camp != null) && !campAware(g, e, t)) continue;
    if (g.lanes && ((e.lane != null && t.team === 2) || (e.team === 2 && t.lane != null))) continue;
    if (t.kind === 'ashwing' && !g.objectives.boss.damage[e.team]) continue;
    if (e.team === 2 && (!mobile(t) || distance(t, e.home) > 10)) continue;
    const d = distance(e, t) - e.r - t.r;
    if (d > radius) continue;
    const score = d + (isBuilding(t) && e.kind !== 'siege' ? 4 : 0);
    if (score < min) {
      min = score;
      best = t;
    }
  }
  return best;
}
function healingPulse(g, warden) {
  let healed = false;
  for (const ally of g.entities) {
    if (
      ally === warden ||
      ally.team !== warden.team ||
      !mobile(ally) ||
      ally.hp <= 0 ||
      ally.hp >= ally.maxHp
    )
      continue;
    // Overlapping auras cannot repeatedly heal the same ally.
    if (ally.nextPulse > g.time || distance(warden, ally) > 5.5) continue;
    ally.nextPulse = g.time + 6;
    ally.hp = Math.min(ally.maxHp, ally.hp + 24);
    healed = true;
  }
  if (healed) fx(g, 'heal', warden, '#ffde74', 5.5, 0.7);
  warden.pulseAt = g.time + (healed ? 6 : 0.4);
}
function weaponFor(g, e) {
  if (e.summon === 'colossus') return 'hammer';
  if (e.kind === 'hero') return e.form === 'wolf' ? 'claw' : heroes[heroId(g, e)].weapon;
  return (
    {
      foundry: 'stone',
      lancer: 'blade',
      lynx: 'claw',
      brute: 'hammer',
      oracle: 'bolt',
      weaver: 'bolt',
      seraphim: 'bolt',
      drake: 'bolt',
      juggernaut: 'hammer',
      colossus: 'hammer',
      revenant: 'blade',
      manta: 'bolt',
      wyvern: 'bolt',
      scarab: 'claw',
      stag: 'claw',
      boar: 'claw',
      spider: 'thorn',
      ashwing: 'claw',
      titan: 'hammer',
      wolf: 'claw',
      golem: 'hammer',
      warden: 'hammer',
      frostguard: 'hammer',
      thorn: 'thorn',
      wraith: 'bolt',
      siege: 'stone',
    }[e.kind] || (e.range > 2 ? 'arrow' : 'blade')
  );
}
function strikeTarget(g, e, t, weapon) {
  if (t.dodge > g.time) {
    fx(g, 'ring', t, '#65deff', 1.1, 0.36);
    return;
  }
  const side = e.loadout ?? g.sides[e.team],
    id = e.kind === 'hero' ? side.hero : null;
  const trait = mobile(t) && definition(side?.race, e.kind).trait;
  let power = e.damage;
  if (e.kind === 'siege' && isBuilding(t)) power *= 3;
  if ((trait === 'sear' && t.hp < t.maxHp / 2) || (id === 0 && t.stun > g.time))
    power = Math.round(power * 1.5);
  if (id === 1 && t.slow > g.time) power = Math.round(power * 1.4);
  if (id === 8 && t.slow > g.time) protect(e, 35, g.time, 4);
  if (id >= 10) power = wild.strike(g, e, t, id, power);
  damage(g, t, e, power, weapon);
  legends.strike(g, e, t);
  if (e.form === 'titan') {
    for (const u of g.entities)
      if (u !== t && u.hp > 0 && mobile(u) && u.team !== e.team && distance(u, t) <= 2.6 + u.r)
        damage(g, u, e, Math.round(power * 0.5), 'hammer', 'slam');
    fx(g, 'burst', t, '#ffdb66', 2.6, 0.42);
  }
  if (defenderXP[e.kind]) keepers.strike(g, e, t);
  if (e.kind === 'spider' && mobile(t)) t.slow = Math.max(t.slow || 0, g.time + 1.4);
  if ((e.kind === 'boar' || e.kind === 'titan') && !(e.nextRoar > g.time)) {
    e.nextRoar = g.time + 6;
    if (e.kind === 'boar' && mobile(t) && t.hp > 0) {
      const angle = Math.atan2(t.x - e.x, t.z - e.z);
      for (let i = 0; i < 6; i++) {
        const p = offset(t, Math.sin(angle) * 0.3, Math.cos(angle) * 0.3);
        if (!grid(g)[cell(p)] || !walkable(p.x, p.z, t.r)) break;
        Object.assign(t, p);
        t.path = null;
      }
      fx(g, 'burst', t, '#eac16b', 1.45, 0.45);
    }
    if (e.kind === 'titan') {
      // Telegraph a fixed impact point. Moving away or interrupting the titan averts the hit.
      e.tremor = { x: t.x, z: t.z, radius: 3.35, start: g.time, at: g.time + 1.45 };
    }
  }
  powers.onHit(g, e, t, weapon);
  if (trait === 'radiance') mendWeakest(g, e, 5, 4);
  if (trait === 'fork') {
    const extra = closest(
      t,
      g.entities.filter((a) => a !== t && a.team !== e.team && mobile(a) && a.hp > 0 && distance(a, t) <= 3),
    );
    if (extra) {
      damage(g, extra, e, Math.round(power * 0.35), weapon);
      fx(g, 'ring', extra, '#9bfd80', 1.1, 0.3);
    }
  }
  if (trait === 'rime') t.slow = Math.max(t.slow || 0, g.time + 1.5);
  if ((e.kind === 'thorn' || e.kind === 'frostguard') && mobile(t))
    t.slow = Math.max(t.slow || 0, g.time + 2);
}
// Projectiles carry a launch snapshot, so killing the shooter cannot erase
// an arrow in flight. No live object references are required in a saved game.
function launch(g, e, t, weapon, slot = null) {
  const effect = slot === null ? null : spells[heroId(g, e)][slot].effect;
  const duration = clamp(distance(e, t) / (effect ? 34 : 25), 0.13, weapon === 'stone' ? 0.53 : 0.39);
  const color = effect
    ? spellColor(effect)
    : weapon === 'thorn'
      ? '#91ed56'
      : weapon === 'bolt'
        ? {
            manta: '#82e5ff',
            wyvern: '#ff7927',
            drake: '#8cf150',
            seraphim: '#ffdd6c',
            oracle: '#79eaff',
            weaver: '#e07aff',
          }[e.kind] ||
          { 3: '#66ecff', 6: '#ffe470', 7: '#ff7e32' }[heroId(g, e)] ||
          '#cd80ff'
        : teamColor[e.team];
  g.flights.push({
    kind: 'shot',
    start: g.time,
    duration,
    color,
    weapon,
    effect,
    slot,
    unit: e.kind,
    x: e.x,
    z: e.z,
    toX: t.x,
    toZ: t.z,
    target: t.id ?? null,
    force: weapon === 'stone' ? 1 : 0.55,
    source: {
      x: e.x,
      z: e.z,
      id: e.id,
      team: e.team,
      kind: e.kind,
      ...(e.companion && { champion: e.champion }),
      damage: e.damage,
      ...(e.form && { form: e.form }),
      powerAt: e.powerAt ?? 0,
      weak: e.weak ?? 0,
    },
  });
}
function advanceFlights(g) {
  g.flights = (g.flights || []).filter((f) => {
    const t = f.target && get(g, f.target);
    if (t) {
      f.toX = t.x;
      f.toZ = t.z;
    }
    if (g.time + 1e-7 < f.start + f.duration) return true;
    if (f.effect && f.target && !t) return false;
    if (f.effect) resolveSpell(g, f.source, point(f.toX, f.toZ), spells[heroId(g, f.source)][f.slot]);
    else if (t) strikeTarget(g, f.source, t, f.weapon);
    return false;
  });
}
function combat(g, e, t, dt) {
  const reach = e.range + e.r + t.r;
  if (distance(e, t) > reach) {
    if (mobile(e) && (e.order !== 'hold' || e.taunt)) travel(g, e, t, reach - 0.12, dt);
    return;
  }
  e.angle = Math.atan2(t.x - e.x, t.z - e.z);
  if (e.castTime > g.time - 0.34) return;
  if (g.time - e.attackTime < e.period / (e.haste > g.time ? 1.45 : 1)) return;
  e.attackTime = g.time;
  const weapon = weaponFor(g, e);
  e.strike = { target: t.id, weapon };
  if (e.range <= 2) {
    Object.assign(fx(g, 'swing', e, teamColor[e.team], e.r, e.kind === 'reaver' ? 0.56 : 0.38, t), {
      actor: e.id,
      unit: e.kind,
      weapon,
      force: clamp(e.damage / 38, 0.3, 1),
    });
  }
}
function release(g, e) {
  if (e.casting) {
    if (g.time - e.castTime < 0.23) return;
    const p = e.casting;
    e.casting = null;
    if (p.target != null) {
      const target = get(g, p.target);
      if (!target) return;
      Object.assign(p, { x: target.x, z: target.z, id: target.id });
    }
    const a = spells[heroId(g, e)][p.slot];
    if (a.level === 6 || wild.leaps.has(a.effect) || a.effect === 'slam' || !a.range || distance(p, e) < 0.9)
      resolveSpell(g, e, p, a);
    else launch(g, e, p, 'spell', p.slot);
    return;
  }
  const { target, weapon, cleave } = e.strike;
  const ranged = e.range > 2;
  if (g.time - e.attackTime < (cleave ? 0.44 : ranged ? 0.26 : 0.23)) return;
  e.strike = null;
  if (cleave) {
    let hits = 0;
    for (const other of g.entities) {
      if (other.id === target || other.team === e.team || !mobile(other) || other.hp <= 0) continue;
      if (distance(other, cleave) > 2.1 || distance(e, other) > 2.8) continue;
      damage(g, other, e, Math.round(e.damage * 0.5), weapon);
      if (++hits === 2) break;
    }
    return;
  }
  const t = get(g, target);
  if (!t || distance(e, t) > e.range + e.r + t.r + (ranged ? 1.8 : 0.8)) return;
  if (ranged) launch(g, e, t, weapon);
  else {
    strikeTarget(g, e, t, weapon);
    if (e.kind === 'reaver' && mobile(t)) e.strike = { target, weapon, cleave: point(t.x, t.z) };
  }
}
// Limit overlapping camps to one pulse per recipient every six seconds.
function fieldPulse(g, post) {
  const d = definition(g.sides[post.team].race, post.kind);
  const hostile = d.field === 'cinders';
  let active = false;
  for (const unit of g.entities) {
    if (
      !mobile(unit) ||
      unit.hp <= 0 ||
      unit.team !== (hostile ? 1 - post.team : post.team) ||
      distance(unit, post) > d.radius
    )
      continue;
    const timer = hostile ? 'scorchedUntil' : 'suppliedUntil';
    if (unit[timer] > g.time + 1e-7) continue;
    switch (d.field) {
      case 'renew':
        if (unit.hp >= unit.maxHp) continue;
        unit.hp = Math.min(unit.maxHp, unit.hp + 28);
        break;
      case 'wind':
        unit.haste = Math.max(unit.haste || 0, g.time + 3);
        break;
      case 'cinders':
        damage(g, unit, post, 26, 'spell', 'flame');
        break;
      case 'ice':
        protect(unit, 40, g.time, 6);
        break;
      case 'spirit':
        if (unit.kind !== 'hero' || unit.mana >= unit.maxMana) continue;
        unit.mana = Math.min(unit.maxMana, unit.mana + 20);
        break;
    }
    unit[timer] = g.time + 6;
    active = true;
  }
  if (active) fx(g, hostile ? 'burst' : 'heal', post, d.tint, d.radius, 0.9);
  post.nextField = g.time + 6;
}
function think(g, e, dt) {
  if (e.chainAnchor || e.boundDragon) return;
  if (e.hp <= 0 || resource(e)) return;
  e.moving = false;
  if (isBuilding(e)) {
    if (!ready(e)) return;
    production(g, e, dt);
    const s = g.sides[e.team];
    if (advanced[e.kind]?.building) powers.stepSite(g, e);
    if (s.race === 3 && s.tier >= 2 && e.hp < e.maxHp) e.hp = Math.min(e.maxHp, e.hp + 3 * dt);
    if (e.kind === 'outpost' && !(e.nextField > g.time + 1e-7)) fieldPulse(g, e);
    if (!e.damage) return;
  }
  if (e.kind === 'hero') {
    if (e.anchor?.until <= g.time) delete e.anchor;
    e.mana = Math.min(e.maxMana, e.mana + dt * (2.1 + (e.manaRegen || 0)));
    if (e.healthRegen) e.hp = Math.min(e.maxHp, e.hp + dt * e.healthRegen);
    // Saves from 0.1.5 have only four cooldowns. Preserve those timers.
    for (let i = 0; i < spells[heroId(g, e)].length; i++)
      e.cooldowns[i] = Math.max(0, (e.cooldowns[i] ?? 0) - dt);
    if (e.hitTime == null || g.time - e.hitTime > 6) e.hp = Math.min(e.maxHp, e.hp + dt * 3.5);
  }
  if (e.kind === 'ashwing') return front.dragon(g, e);
  if (e.tremor && e.kind === 'wyvern') return keepers.breath(g, e);
  if (e.tremor) {
    const mark = e.tremor;
    if (e.stun > g.time || e.silenced > g.time) delete e.tremor;
    else if (g.time + 1e-7 < mark.at) return;
    else {
      delete e.tremor;
      for (const foe of g.entities) {
        if (foe.team === 2 || !mobile(foe) || foe.hp <= 0 || distance(mark, foe) > mark.radius) continue;
        damage(g, foe, e, 52, 'spell', 'quake');
        foe.slow = Math.max(foe.slow || 0, g.time + 1.8);
      }
      fx(g, 'burst', mark, '#ffab56', mark.radius, 0.69);
    }
  }
  if (e.casting) return release(g, e);
  if (e.stun > g.time) {
    e.strike = null;
    return;
  }
  if (e.kind === 'hero' && !e.companion) {
    if (e.order === 'pickup' && !e.strike && !e.taunt) return inventory.collect(g, e, dt);
    if (e.order !== 'pickup') inventory.collect(g, e, dt);
  }
  if (mobile(e)) powers.stepUnit(g, e, dt);
  if (e.strike) return release(g, e);
  if (e.taunt) {
    const bear = get(g, e.taunt.id);
    if (bear && e.taunt.until > g.time) return combat(g, e, bear, dt);
    delete e.taunt;
    e.path = null;
  }
  if (e.kind === 'warden' && !(e.pulseAt > g.time)) healingPulse(g, e);
  if (e.order === 'build' || e.order === 'gather') return work(g, e, dt);
  if (e.order === 'secure') {
    const post = g.objectives.sites[e.post];
    const raider = closest(
      e,
      g.entities.filter(
        (t) =>
          t.hp > 0 &&
          t.camp != null &&
          !t.returning &&
          distance(t, e) <= Math.max(4.6, e.range + e.r + t.r) &&
          (t.focus || t.strike),
      ),
    );
    if (raider && !post.contested) {
      e.focus = raider.id;
      return combat(g, e, raider, dt);
    }
    if (distance(e, post) > 3.8) {
      if (travel(g, e, e.dest, 0.45, dt)) order(e, 'attackMove', null, point(post.x, post.z));
      return;
    }
    // Guard the ring while capturing. Do not chase a passer-by into another camp.
    if (post.owner === e.team && !post.contested) {
      order(e, 'hold');
      return;
    }
    const rival = closest(
      e,
      g.entities.filter((t) => t.team === 1 - e.team && t.hp > 0 && mobile(t) && distance(t, post) <= 4.5),
    );
    if (rival) {
      e.focus = rival.id;
      return combat(g, e, rival, dt);
    }
    e.focus = null;
    return;
  }
  // Bypass distractions on the way back. Once in sight of home, intercept attackers normally.
  if (e.order === 'defend') {
    if (distance(e, starts[e.team]) < 13) order(e, 'attackMove', null, e.dest);
    else {
      if (travel(g, e, e.dest, 0.55, dt)) order(e);
      return;
    }
  }
  if (e.order === 'scout') {
    travel(g, e, e.dest, 0.6, dt);
    return;
  }
  if (e.order === 'move') {
    if (travel(g, e, e.dest, 0.42, dt)) order(e);
    return;
  }
  if (e.order === 'attack') {
    let t = get(g, e.target);
    // A direct attack continues within one pack. A new order, a long
    // retreat or an empty camp ends it, even if that camp respawns later.
    if (!t && e.clearing != null && camps[e.clearing] && distance(e, camps[e.clearing]) <= 10) {
      t = closest(
        e,
        g.entities.filter((other) => other.camp === e.clearing && other.hp > 0 && !other.returning),
      );
      if (t) {
        e.target = t.id;
        e.path = null;
      }
    }
    if (t) return combat(g, e, t, dt);
    order(e);
  }
  if (e.team === 2 && (e.returning || campLeash(g, e))) {
    e.focus = null;
    e.returning = !travel(g, e, e.home, 0.55, dt);
    e.hp = Math.min(e.maxHp, e.hp + dt * 16);
    return;
  }
  let t = e.focus && get(g, e.focus);
  if (
    !t ||
    distance(t, e) > e.sight + 3 ||
    ((!mobile(e) || e.order === 'hold') && distance(t, e) > e.range + e.r + t.r)
  ) {
    t = acquire(g, e);
    e.focus = t?.id ?? null;
  }
  if (t) return combat(g, e, t, dt);
  if (e.order === 'attackMove') {
    if (travel(g, e, e.dest, 0.45, dt)) order(e);
  } else if (e.order === 'follow') {
    const ally = get(g, e.target);
    if (ally) travel(g, e, ally, e.r + ally.r + 1.1, dt);
    else order(e);
  } else if (e.team === 2 && distance(e, e.home) > 1.5) {
    travel(g, e, e.home, 0.55, dt);
  }
}
function separate(g) {
  const units = g.entities.filter((e) => mobile(e) && e.hp > 0),
    free = grid(g);
  function shift(e, x, z) {
    if (e.order === 'hold' || e.kind === 'ashwing') return;
    const p = offset(e, x, z);
    if (free[cell(p)] && walkable(p.x, p.z, 0.36)) Object.assign(e, p);
  }
  for (let i = 0; i < units.length; i++)
    for (let j = i + 1; j < units.length; j++) {
      const a = units[i],
        b = units[j];
      if (Math.abs(a.x - b.x) > 1.8 || Math.abs(a.z - b.z) > 1.8) continue;
      // Loaded workers can pass workers heading out. Otherwise two streams
      // can permanently block each other at the mouth of a mine.
      if (a.kind === 'ashwing' || b.kind === 'ashwing') continue;
      if (a.order === 'gather' && b.order === 'gather' && !!a.cargo !== !!b.cargo) continue;
      const d = distance(a, b),
        gap = (a.r + b.r) * 0.94 - d;
      if (gap <= 0) continue;
      const dx = d ? (a.x - b.x) / d : 1,
        dz = d ? (a.z - b.z) / d : 0;
      // Let a builder finish its approach even if a friendly guard is
      // standing on the last waypoint. Enemies can still body-block it.
      if (a.team !== b.team || a.order !== 'build') shift(a, dx * gap * 0.45, dz * gap * 0.45);
      if (a.team !== b.team || b.order !== 'build') shift(b, -dx * gap * 0.45, -dz * gap * 0.45);
    }
}
function revive(g, team, dt) {
  const s = g.sides[team];
  if (s.respawn <= 0) return;
  s.respawn = Math.max(0, s.respawn - dt);
  if (!s.respawn) {
    const h = spawn(g, 'hero', team, openSpot(g, offset(starts[team], team ? -4 : 4, 0)));
    Object.assign(h, s.fallen);
    updateStats(g, h);
    h.mana = h.maxMana;
    fx(g, 'heal', h, '#94ffe8', 3);
    // A short, breakable ward gives both sides time to command a newly revived hero.
    protect(h, Math.ceil(h.maxHp * 0.25), g.time, 5);
    if (!team) message(g, heroes[s.hero].name + ' has returned.');
  }
}

function aiMagic(g, h) {
  const t = get(g, h.focus);
  if (!t || resource(t)) return;
  const near = alive(g, t.team).filter((a) => !resource(a) && distance(a, t) < 4).length;
  const raceHero = g.sides[1].hero;
  const castAt = (slot, p) =>
    cast(g, h, modeOf(spells[raceHero][slot]) === 'lock' ? { slot } : { slot, x: p.x, z: p.z }) === null;
  const ultimate = ultimates[raceHero];
  if (g.difficulty > 0 && h.level >= ultimate.level && h.combo?.until > g.time) {
    const key = comboFor(raceHero).keys[h.combo.index];
    if (key && castAt('QWERT'.indexOf(key), t)) return;
  }
  if (g.difficulty > 0 && h.level >= ultimate.level && !h.cooldowns[4] && h.mana >= ultimate.mana) {
    const nearby = distance(t, h);
    const range = ultimate.range || Math.max(6, ultimate.radius) + t.r;
    const worthwhile =
      ultimate.effect === 'apotheosis'
        ? alive(g, 1).some((e) => mobile(e) && distance(e, h) <= ultimate.radius && e.hp < e.maxHp * 0.72) ||
          g.graves?.some((b) => b.team === 1 && b.until > g.time && distance(h, b) <= ultimate.radius)
        : nearby <= range &&
          (near >= 2 || t.kind === 'hero' || t.kind === 'ashwing' || (t.kind === 'keep' && raceHero === 7));
    if (worthwhile) {
      const plan = [...new Set(comboFor(raceHero).keys)].map((k) => 'QWERT'.indexOf(k));
      const cost = plan.reduce((n, i) => n + spells[raceHero][i].mana, 0);
      if (h.mana >= cost + spells[raceHero][0].mana && plan[0] !== 4 && castAt(plan[0], t)) return;
      if (castAt(4, t)) return;
    }
  }
  if (raceHero >= 10) {
    const distanceToTarget = distance(h, t);
    const attempt = (slot) => {
      const a = spells[raceHero][slot];
      if (
        !a.range &&
        ['twinaxe', 'paw', 'mandible', 'stomp', 'bash', 'roar', 'leech'].includes(a.effect) &&
        distanceToTarget > a.radius + t.r
      )
        return false;
      if (
        ['bloom', 'bark', 'mist', 'wolfshape', 'snowguard', 'wall'].includes(a.effect) &&
        h.hp > h.maxHp * 0.8 &&
        distanceToTarget > 5
      )
        return false;
      return castAt(slot, t);
    };
    if (g.difficulty > 0 && (near >= 2 || h.hp < h.maxHp * 0.5) && attempt(3)) return;
    if (attempt(2) || attempt(1)) return;
    attempt(0);
    return;
  }
  if (g.difficulty > 0 && near >= 2 && castAt(3, t)) return;
  if (
    (![0, 6].includes(raceHero) ||
      h.hp < h.maxHp * 0.78 ||
      g.entities.some((e) => e.team === 1 && mobile(e) && e.hp < e.maxHp * 0.72 && distance(e, h) < 7)) &&
    (raceHero !== 2 || distance(h, t) < 6) &&
    castAt(1, raceHero === 3 ? t : h)
  )
    return;
  const offensive = [2, 4, 5, 6, 7, 8, 9].includes(raceHero);
  if (raceHero === 9 && distance(h, t) > 5) {
    castAt(0, t);
    return;
  }
  if ((offensive || h.hp < h.maxHp * 0.8) && castAt(2, offensive ? t : h)) return;
  if (![5, 8].includes(raceHero) || distance(h, t) < 4.5) castAt(0, t);
}

// Follow the actual prerequisite graph rather than scripting a fixed build
// order. Replan if a required facility is destroyed while saving for a tier.
function nextAdvance(g, own, s) {
  const tree = trees[s.race];
  const have = (k) => own.some((e) => e.kind === k);
  const waiting = (k) => own.some((e) => e.queue.some((q) => q.kind === k));
  const complete = (k) =>
    defs[k].age ? (s.tier ?? 1) >= defs[k].age : defs[k].research ? s.tech?.[k] : have(k);
  function need(k) {
    if (complete(k) || waiting(k)) return null;
    const d = defs[k];
    for (const parent of [...(d.requires || []), d.producer].filter(Boolean)) {
      if (!complete(parent)) return need(parent);
    }
    return k;
  }
  for (let i = 0; i < 2; i++) {
    const branch = [tree.ages[i], tree.buildings[i], tree.units[i], tree.studies[i]];
    for (const k of branch) {
      if (!defs[k].research && !defs[k].building && g.ai.deployed?.[k]) continue;
      if (!complete(k)) return need(k);
    }
  }
  // Sustain an advanced contingent once the research program is complete.
  for (const k of [...tree.units].reverse())
    if (own.filter((e) => e.kind === k).length < 2 && !waiting(k)) return need(k) || k;
  return null;
}
// The rival issues the same paid orders as the player. Difficulty controls
// planning frequency, economy targets and how long it waits before attacking.
function opponent(g) {
  const { ai, difficulty: d } = g,
    s = g.sides[1],
    home = starts[1];
  ai.next = g.time + [2.8, 1.65, 1.1][d];
  const own = alive(g, 1),
    all = (kind) => own.filter((e) => e.kind === kind);
  const workers = all('worker'),
    army = own.filter(troop),
    h = all('hero')[0];
  const outpost = all('outpost').find((e) => distance(e, mines[3]) < 10);
  const mine = closest(
    mines[3],
    g.entities.filter((e) => e.kind === 'mine' && e.hp > 0),
  );
  const hasVein = mine && distance(mine, mines[3]) < 1;
  const keep = all('keep')[0];
  if (!keep) return;
  if (h) aiMagic(g, h);
  const project =
    g.time > [130, 27, 18][d] && (d > 0 || (s.tier ?? 1) < 2 || g.time > 350) ? nextAdvance(g, own, s) : null;
  const plan = project && definition(s.race, project);
  const unfinished = own.find((e) => !ready(e));
  const spare = workers.find((e) => e.order === 'idle') || workers.find((e) => e.order === 'gather');
  if (unfinished && spare && !workers.some((e) => e.order === 'build' && e.target === unfinished.id))
    order(spare, 'build', unfinished.id);
  if (!unfinished && spare) {
    let kind;
    if (!all('barracks').length) kind = 'barracks';
    else if (s.cap - s.used < 5 && s.cap < 72) kind = 'house';
    else if (g.time > 31 && !all('tower').length) kind = 'tower';
    else if (ai.secured && hasVein && !outpost) kind = 'outpost';
    else if (plan?.building) kind = project;
    else if (g.time > 58 && !all('forge').length && !project) kind = 'forge';
    else if (g.time > 130 && all('barracks').length < 2 && d > 0) kind = 'barracks';
    else if (g.time > 190 && all('tower').length < 2) kind = 'tower';
    if (kind === 'outpost' && hasVein && ai.secured) {
      construct(g, spare, kind, mine.x - 3, mine.z - 6);
      kind = null;
    }
    if (kind && !costError(s, definition(s.race, kind))) {
      const sites =
        kind === 'tower'
          ? [
              [-7, 4],
              [-3, 7],
              [-10, 1],
              [1, 8],
            ]
          : [
              [-1, -6],
              [5, -3],
              [5, -7],
              [-7, -8],
              [-11, -4],
              [0, -10],
              [-11, 6],
              [6, 9],
              [-9, 11],
              [-14, -2],
              [4, -11],
              [-14, 4],
            ];
      let built = sites.some(([x, z]) => !construct(g, spare, kind, home.x + x, home.z + z));
      if (!built && !techReason(g, 1, kind)) {
        for (let r = 6; r <= 17 && !built; r += 2) {
          for (let i = 0; i < 28 && !built; i++) {
            const a = (i * Math.PI) / 14;
            built = !construct(
              g,
              spare,
              kind,
              Math.round(home.x + r * Math.cos(a)),
              Math.round(home.z + r * Math.sin(a)),
            );
          }
        }
      }
    }
  }
  const workerTarget = [5, 8, 10][d];
  if (workers.length < workerTarget && !keep.queue.length) train(g, keep, 'worker');
  let goldCount = workers.filter((e) => e.order === 'gather' && e.source === 'mine').length;
  for (const worker of workers) {
    if (
      worker.order !== 'idle' &&
      !(worker.order === 'gather' && worker.source === 'mine' && goldCount > Math.ceil(workerTarget * 0.62))
    )
      continue;
    const mine = goldCount < Math.ceil(workerTarget * 0.62);
    const node = closest(
      worker,
      g.entities.filter((e) => e.hp > 0 && e.kind === (mine ? 'mine' : 'wood')),
    );
    if (node) {
      if (worker.order === 'gather') goldCount--;
      gather(worker, node);
      if (mine) goldCount++;
    }
  }
  if (hasVein && outpost && ready(outpost)) {
    const miners = workers.filter((e) => e.order === 'gather' && e.source === 'mine');
    const local = miners.filter((e) => e.target === mine.id);
    const remote = miners.filter((e) => e.target !== mine.id);
    if (local.length < 2 && remote.length > 1) gather(closest(outpost, remote), mine);
  }
  let saving = !!project;
  if (plan && !plan.building) {
    const producer = all(plan.producer).find((e) => ready(e) && !e.queue.length);
    if (producer && !train(g, producer, project)) {
      saving = false;
    }
  }
  const reserve = (k) => {
    if (!saving || army.length < 5) return true;
    const d = definition(s.race, k);
    return s.gold - d.gold >= plan.gold && s.wood - d.wood >= plan.wood;
  };
  const forge = all('forge')[0];
  const elite = eliteKinds[s.race];
  if (
    forge &&
    reserve('upgrade') &&
    !forge.queue.length &&
    (all(elite).length || s.upgrade > 0) &&
    g.time > 80 + s.upgrade * 62
  )
    train(g, forge, 'upgrade');
  for (const b of all('barracks')) {
    if (b.queue.length || army.length >= [6, 18, 24][d]) continue;
    const queued = all('barracks').some((a) => a.queue.some((q) => q.kind === elite));
    const recruit = forge && ready(forge) && !queued && (all(elite).length === 0 || ai.trained % 4 === 0);
    const kind = recruit
      ? elite
      : (s.race === 1 || s.race === 3
          ? ['archer', 'guard', 'archer', 'archer', 'siege', 'guard', 'archer']
          : ['guard', 'archer', 'guard', 'archer', 'siege', 'guard', 'guard'])[ai.trained % 7];
    if (reserve(kind) && !train(g, b, kind)) ai.trained++;
  }
  if (h) inventory.forgeForRival(g, h);
  const threat = closest(
    home,
    alive(g, 0).filter((e) => distance(e, home) < 15),
  );
  if (threat) {
    front.mission(g, army, true);
    for (const u of army)
      if (!u.focus && distance(u, home) < 29) order(u, 'attackMove', null, point(threat.x, threat.z));
    return;
  }
  if (!ai.scout && g.time > (d === 0 ? 75 : 10) && h && army.length >= 3) {
    ai.scout = true;
    group(g, army, 'attackMove', camps[1]);
  }
  // Clear the southern camp before sending a worker to its unguarded mine.
  if (
    !ai.expedition &&
    hasVein &&
    g.time > [175, 45, 31][d] &&
    h &&
    distance(h, home) < 13 &&
    army.length >= 4
  ) {
    ai.expedition = army.slice(0, 5).map((e) => e.id);
    group(g, army.slice(0, 5), 'attackMove', camps[3]);
  }
  if (ai.expedition && !ai.secured && hasVein) {
    const escort = army.filter((e) => ai.expedition.includes(e.id));
    if (!escort.length) ai.expedition = null;
    else if (
      escort.some((e) => distance(e, camps[3]) < 9) &&
      !g.entities.some((e) => e.camp === 3 && e.hp > 0)
    ) {
      ai.secured = true;
      group(g, escort, 'attackMove', offset(home, -6, 1));
    }
  }
  if (
    ai.scout &&
    g.time < ai.raid &&
    h &&
    distance(h, home) < 23 &&
    !h.focus &&
    h.order === 'idle' &&
    distance(h, home) > 10
  ) {
    group(
      g,
      army.filter((e) => distance(e, home) < 23),
      'attackMove',
      offset(home, -6, 1),
    );
  }
  front.mission(g, army);
  const deployable = ai.mission ? army.filter((u) => !ai.mission.ids.includes(u.id)) : army;
  if (g.time >= ai.raid && deployable.length >= [5, 6, 5][d]) {
    ai.waves++;
    ai.raid = g.time + (d === 2 && ai.waves === 1 ? 93 : [140, 95, 56][d]);
    // Keep a reserve at home. Later waves grow if the economy survives.
    const strength = d === 0 ? Math.min(5, ai.waves + 2) : d === 1 ? 3 + ai.waves * 2 : 7 + ai.waves * 3;
    // Send newly unlocked troops to the front instead of leaving the
    // newest units permanently at the back of the creation-order list.
    const priority = (u) => (u.kind === 'hero' ? 3 : trees[s.race].units.indexOf(u.kind) + 1);
    const wave =
      (d === 0 && ai.waves <= 2) || (d > 0 && ai.waves === 1)
        ? deployable
            .filter((u) => u.kind !== 'hero' && !advanced[u.kind] && (d === 0 || u.kind !== 'siege'))
            .slice(0, d === 2 ? 6 : strength)
        : deployable.sort((a, b) => priority(b) - priority(a)).slice(0, strength);
    if (wave.length) {
      group(g, wave, 'attackMove', starts[0]);
      ai.incoming = { ids: wave.map((u) => u.id), until: g.time + 60 };
      message(g, 'Enemy troops are marching on your keep!');
    }
  }
  for (const u of deployable) {
    if (
      u.order === 'idle' &&
      !u.focus &&
      ai.waves > 0 &&
      distance(u, home) > 27 &&
      (ai.secured || !ai.expedition?.includes(u.id))
    )
      order(u, 'attackMove', null, point(starts[0].x, starts[0].z));
  }
}
function finishDeaths(g) {
  g.entities = g.entities.filter((e) => e.hp > 0);
  supply(g);
}
function tick(g, dt) {
  g.time += dt;
  if (g.survey) survey(g, order, message);
  g.fx = g.fx.filter((f) => g.time < f.start + f.duration);
  for (const e of g.entities)
    if (e.expiresAt <= g.time + 1e-7) {
      e.hp = 0;
      fx(g, 'ring', e, '#ffe9a5', 1.7, 0.6);
    }
  advanceFlights(g);
  delayedHits(g);
  tactics.fields(g);
  wild.tick(g);
  legends.tick(g);
  if (g.winner !== null) return finishDeaths(g);
  wilderness.tick(g);
  if (!g.story) front.tick(g, dt);
  revive(g, 0, dt);
  if (!g.story) revive(g, 1, dt);
  if (g.story?.chains) updateChains(g, scenarioTools);
  if (g.story) journey.tick(g, dt);
  else if (g.lanes) {
    lanes.tick(g, dt);
    if (g.lanes.brawl) brawls.tick(g);
  } else if (g.time >= g.ai.next) opponent(g);
  if (g.story?.dialog || g.winner !== null) return finishDeaths(g);
  for (const e of g.entities) {
    think(g, e, dt);
    if (g.winner !== null) break;
  }
  finishDeaths(g);
  separate(g);
}
export const tickRate = 30;
export function step(g, dt, beforeLastTick) {
  activateMap(g.map, g.seed);
  if (!Number.isFinite(dt) || dt <= 0 || g.winner !== null || g.story?.dialog) return;
  prepareInventory(g);
  wilderness.restore(g);
  prepareFront(g);
  // Keep pathing, combat and the computer's economy independent of frame rate.
  const elapsed = (g.remainder ?? 0) + dt * tickRate;
  const ticks = Math.floor(elapsed + 1e-8);
  g.remainder = Math.max(0, elapsed - ticks);
  for (let i = 0; i < ticks && g.winner === null && !g.story?.dialog; i++) {
    // A slow frame can contain several ticks. Only the final pair is drawn.
    if (i === ticks - 1) beforeLastTick?.(g);
    tick(g, 1 / tickRate);
  }
}
