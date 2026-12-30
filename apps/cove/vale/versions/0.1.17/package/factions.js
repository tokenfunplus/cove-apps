// Orders and saves use stable roles. A role's costs, combat stats and displayed
// identity belong to the side that trains it, including when that side is the AI.
const traits = {
  radiance: { note: 'Heal on hit', desc: 'Hitting a troop heals a wounded ally within 5 range for 4 HP.' },
  fork: { note: 'Split shot', desc: 'Shots at troops hit a second enemy within 3 range for 35% damage.' },
  sear: { note: 'Finish wounded foes', desc: 'Deal 50% more damage to troops below half health.' },
  rime: { note: 'Chilling shots', desc: 'Hits slow enemy troops by 50% for 1.5s.' },
  harvest: {
    note: '38% life drain',
    desc: 'Recover 38% of damage dealt to troops as health, including the racial bonus.',
  },
};

// Every forward base is a supply depot with a distinct local effect.
const fields = [
  ['renew', '#ffdd80', 'Field hospital', 'Every 6s, heal allied troops within 7 range for 28 HP.'],
  ['wind', '#a0f685', 'Tailwind camp', 'Every 6s, allies within 7 range gain 45% haste for 3s.'],
  ['cinders', '#ff8b43', 'Flame vent', 'Every 6s, deal 26 damage to rival troops within 7 range.'],
  [
    'ice',
    '#7bebff',
    'Ice barrier',
    'Every 6s, give allied troops within 7 range a 40 point shield for 6s.',
  ],
  ['spirit', '#c793ff', 'Mana spring', 'Every 6s, restore 20 mana to your hero within 7 range.'],
];
const rosters = [
  // Solari hold ground and sustain the front line.
  {
    worker: { name: 'Mason' },
    guard: { name: 'Sun knight', trait: 'radiance' },
    archer: { name: 'Marksman' },
    siege: { name: 'Royal cannon' },
    keep: { name: 'Sun citadel', hp: 2500 },
    barracks: { name: 'Hall of vows', hp: 1150 },
    tower: { name: 'Dawn beacon', trait: 'radiance' },
    forge: { name: 'Sun forge' },
    house: { name: 'Guildhouse' },
    outpost: { name: 'Trade post' },
  },
  // Sylvan defenses have less stone and longer sight lines.
  {
    worker: { name: 'Forager', gold: 60, speed: 3.9, hp: 86 },
    guard: { name: 'Oak sentinel', gold: 80, wood: 15, hp: 215, range: 0.85, period: 1.2, speed: 3.95 },
    archer: {
      name: 'Wind ranger',
      gold: 100,
      wood: 25,
      damage: 18,
      hp: 125,
      range: 7.1,
      speed: 4.1,
      trait: 'fork',
    },
    siege: { name: 'Yew ballista', gold: 150, wood: 105, hp: 215, damage: 38, period: 2.2, speed: 3.2 },
    keep: { name: 'Elder tree', hp: 2210, range: 8, sight: 15, damage: 17 },
    barracks: { name: 'Hunting lodge', gold: 115, wood: 100, time: 17, hp: 975 },
    tower: {
      name: 'Thorn nest',
      gold: 110,
      wood: 100,
      hp: 720,
      damage: 26,
      range: 9.4,
      sight: 15,
      trait: 'fork',
    },
    forge: { name: 'Root forge', gold: 125, wood: 120, time: 16, hp: 815 },
    house: { name: 'Treehouse', gold: 50, wood: 55, time: 10, hp: 450 },
    outpost: { name: 'Trail camp', gold: 75, wood: 70, time: 13, hp: 660, sight: 16 },
  },
  // Ashborn builds quickly, with heavy but slower ranged weapons.
  {
    worker: { name: 'Pit hand', gold: 50, time: 7, speed: 3.4, damage: 9 },
    guard: {
      name: 'Axe raider',
      gold: 90,
      wood: 5,
      time: 9,
      hp: 205,
      damage: 17,
      speed: 3.95,
      trait: 'sear',
    },
    archer: {
      name: 'Javeliner',
      gold: 85,
      wood: 20,
      time: 11,
      damage: 26,
      hp: 155,
      range: 5.7,
      period: 1.45,
    },
    siege: {
      name: 'Fire mortar',
      gold: 175,
      wood: 80,
      hp: 275,
      range: 9.5,
      damage: 59,
      period: 2.95,
      speed: 2.75,
    },
    keep: { name: 'Iron hold', hp: 2440, range: 6.5, damage: 24 },
    barracks: { name: 'War pit', gold: 140, wood: 75, time: 16, hp: 1050 },
    tower: {
      name: 'Pyre tower',
      gold: 125,
      wood: 80,
      time: 16,
      hp: 805,
      range: 8,
      damage: 31,
      trait: 'sear',
    },
    forge: { name: 'Lava forge', gold: 155, wood: 90, time: 14, hp: 950 },
    house: { name: 'Hide tent', gold: 70, wood: 35, time: 9, hp: 460 },
    outpost: { name: 'Iron depot', gold: 105, wood: 45, time: 12, hp: 740 },
  },
  // Frostkin sacrifice mobility and construction speed for staying power.
  {
    worker: { name: 'Ice cutter', gold: 60, speed: 3.35, hp: 120 },
    guard: {
      name: 'Rune shield',
      gold: 95,
      wood: 15,
      time: 11,
      hp: 259,
      speed: 3.35,
      damage: 21,
      period: 1.35,
    },
    archer: {
      name: 'Ice hunter',
      gold: 95,
      wood: 35,
      hp: 140,
      range: 6.5,
      speed: 3.55,
      damage: 20,
      trait: 'rime',
    },
    siege: {
      name: 'Stone hurler',
      gold: 180,
      wood: 80,
      time: 20,
      hp: 325,
      speed: 2.55,
      damage: 53,
      period: 2.85,
    },
    keep: { name: 'Glacier keep', hp: 2720, damage: 18, period: 1.4 },
    barracks: { name: 'Shield hall', gold: 150, wood: 85, time: 21, hp: 1350 },
    tower: {
      name: 'Ice spire',
      gold: 145,
      wood: 75,
      time: 20,
      hp: 985,
      range: 8.4,
      damage: 28,
      trait: 'rime',
    },
    forge: { name: 'Rune forge', gold: 150, wood: 100, time: 19, hp: 1080 },
    house: { name: 'Longhouse', gold: 80, wood: 40, time: 12, hp: 655 },
    outpost: { name: 'Snow fort', gold: 105, wood: 60, time: 16, hp: 890 },
  },
  // Duskveil relies on fast attacks and siphoning health from living targets.
  {
    worker: { name: 'Acolyte', gold: 50, speed: 3.7, hp: 82 },
    guard: {
      name: 'Soul thief',
      gold: 90,
      wood: 15,
      hp: 185,
      damage: 15,
      speed: 4.15,
      period: 0.96,
      trait: 'harvest',
    },
    archer: {
      name: 'Night stalker',
      gold: 95,
      wood: 20,
      time: 10,
      hp: 118,
      damage: 17,
      range: 6.6,
      period: 1,
      sight: 14,
    },
    siege: {
      name: 'Bone catapult',
      gold: 155,
      wood: 95,
      time: 18,
      hp: 225,
      range: 10.4,
      damage: 41,
      period: 2.3,
    },
    keep: { name: 'Black crypt', hp: 2180, range: 7.4, damage: 17, period: 1.05 },
    barracks: { name: 'Catacombs', gold: 135, wood: 80, time: 18, hp: 960 },
    tower: {
      name: 'Soul obelisk',
      gold: 130,
      wood: 85,
      hp: 670,
      damage: 27,
      period: 1.06,
      trait: 'harvest',
    },
    forge: { name: 'Soul forge', gold: 130, wood: 125, time: 16, hp: 835 },
    house: { name: 'Tomb', gold: 60, wood: 50, time: 10, hp: 490 },
    outpost: { name: 'Veil shrine', gold: 85, wood: 65, time: 14, hp: 695, sight: 15 },
  },
];

const lookups = new WeakMap();
export function factionDef(defs, race, kind) {
  if (!rosters[race]?.[kind]) return defs[kind];
  let tables = lookups.get(defs);
  if (!tables) {
    tables = rosters.map((roster, race) => {
      const table = {};
      for (const [role, values] of Object.entries(roster))
        table[role] = { ...defs[role], ...values, ...traits[values.trait] };
      const [field, tint, note, desc] = fields[race];
      Object.assign(table.outpost, {
        field,
        tint,
        note,
        radius: 7,
        desc: defs.outpost.desc + ' · ' + desc,
      });
      return table;
    });
    lookups.set(defs, tables);
  }
  return tables[race][kind];
}
