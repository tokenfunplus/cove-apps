export const MONSTERS = {
  royalShade: { hp: 6, speed: 16, radius: 10, points: 0, loot: 0, strike: 9 },
  moss: { hp: 2, speed: 12, radius: 8, points: 100, loot: 2, strike: 8 },
  moth: { hp: 2, speed: 20, radius: 8, points: 140, loot: 3, strike: 6, altitude: 128 },
  shell: { hp: 5, speed: 11, radius: 11, points: 220, loot: 4, strike: 12 },
  king: { hp: 24, speed: 8, radius: 17, points: 900, loot: 12, strike: 24, boss: true },
  briar: { hp: 4, speed: 16, radius: 9, points: 260, loot: 4, strike: 9 },
  wisp: { hp: 4, speed: 21, radius: 8, points: 270, loot: 4, strike: 9, altitude: 114 },
  wolf: { hp: 6, speed: 22, radius: 10, points: 310, loot: 4, strike: 11 },
  sentinel: { hp: 10, speed: 13, radius: 12, points: 440, loot: 5, strike: 14, armor: 2 },
  bombling: { hp: 5, speed: 23, radius: 8, points: 300, loot: 5, strike: 13 },
  hexer: { hp: 8, speed: 13, radius: 9, points: 410, loot: 5, strike: 10, ability: 4, magic: { range: 99, damage: 4, radius: 15, rate: 6.8 } },
  golem: { hp: 19, speed: 9, radius: 14, points: 620, loot: 7, strike: 23, armor: 1 },
  drake: { hp: 11, speed: 23, radius: 12, points: 530, loot: 6, strike: 15, altitude: 139, frostWeak: true },
  crone: { hp: 12, speed: 11, radius: 10, points: 650, loot: 7, strike: 13, ability: 5, summons: 3 },
  wyrm: { hp: 102, speed: 9, radius: 21, points: 2600, loot: 18, strike: 36, boss: true, armor: 1 },
  acolyte: { hp: 6, speed: 15, radius: 10, points: 340, loot: 5, strike: 10, magic: { range: 110, damage: 5, radius: 16, rate: 5.6 } },
  colossus: { hp: 31, speed: 8, radius: 18, points: 760, loot: 8, strike: 25, armor: 2, large: true, magic: { range: 49, damage: 10, radius: 25, rate: 5 } },
  herald: { hp: 54, speed: 10, radius: 18, points: 1250, loot: 12, strike: 25, boss: true },
  titan: { hp: 76, speed: 8, radius: 23, points: 1800, loot: 15, strike: 32, boss: true, armor: 1 },
};

export const LEVELS = [
  { roster: ["moss", "moss", "moss", "moss", "moss"] },
  { roster: ["moss", "moth", "moss", "moth", "moss", "moth"] },
  { roster: ["moss", "shell", "moth", "moss", "shell", "moss", "moth"] },
  { threat: "acolyte", roster: ["moth", "moth", "shell", "acolyte", "shell", "moth", "moss", "shell"] },
  { roster: ["shell", "moss", "moth", "shell", "moth", "shell", "moss", "moth", "shell"] },
  { threat: "king", roster: ["moss", "shell", "moth", "moss", "king", "moth", "shell", "moss", "moth", "shell"] },
  { monster: "briar", gap: 1.65, roster: ["briar", "moss", "briar", "shell", "briar", "moth", "briar", "briar"] },
  { monster: "wisp", gap: 1.5, roster: ["wisp", "briar", "wisp", "moth", "shell", "wisp", "acolyte", "wisp", "wisp"] },
  { monster: "wolf", threat: "colossus", gap: 1.4, roster: ["wolf", "briar", "wolf", "colossus", "wolf", "wisp", "wolf", "moss", "wolf"] },
  { monster: "sentinel", threat: "herald", gap: 1.52, roster: ["sentinel", "wolf", "sentinel", "wisp", "herald", "sentinel", "acolyte", "sentinel", "sentinel"] },
  { monster: "bombling", gap: 1.32, roster: ["bombling", "sentinel", "bombling", "wolf", "briar", "bombling", "sentinel", "bombling", "wolf", "bombling"] },
  { monster: "hexer", gap: 1.42, roster: ["hexer", "sentinel", "briar", "hexer", "wolf", "sentinel", "hexer", "bombling", "briar", "hexer"] },
  { monster: "golem", gap: 1.53, roster: ["golem", "bombling", "hexer", "golem", "sentinel", "wisp", "golem", "wolf", "colossus", "hexer", "sentinel", "golem"] },
  { monster: "drake", gap: 1.28, roster: ["drake", "wisp", "drake", "golem", "drake", "moth", "sentinel", "drake", "wolf", "drake", "drake", "wisp", "drake"] },
  { monster: "crone", threat: "titan", gap: 1.42, roster: ["crone", "sentinel", "hexer", "crone", "drake", "titan", "wolf", "crone", "wisp", "crone", "bombling", "colossus", "crone"] },
  { monster: "wyrm", threat: "wyrm", gap: 1.37, roster: ["sentinel", "drake", "bombling", "golem", "wyrm", "hexer", "wolf", "crone", "drake", "sentinel", "golem", "bombling", "drake", "golem"] },
];


const BATTLEFIELDS = ["crossing", "fen", "ridge", "cinder"];

export function battlefieldFor(wave) {
  const chapter = Math.floor((Math.max(1, wave) - 1) / 5);
  return BATTLEFIELDS[Math.min(chapter, BATTLEFIELDS.length - 1)];
}
