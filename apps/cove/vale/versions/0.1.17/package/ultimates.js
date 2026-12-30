export { ultimates } from './disciplines.js';

// Live strike offsets are shared by the simulation, flash frames and sound.
export const bloodCuts = [0.2, 0.62, 1.04, 1.46];
export const bloodDuration = 2.1;

// Animation beats and pre-0.1.9 saves use these older sequences. New casts
// resolve from the live battlefield in legend-actions.js.
const repeat = (delays, power, extra = {}) => delays.map((delay) => ({ delay, power, ...extra }));
export const impacts = {
  skyspikes: [
    { delay: 1.2, power: 180, ward: 150 },
    { delay: 2.1, power: 180 },
  ],
  stormwings: repeat([0.6, 1.4, 2.2], 105, { pull: 2 }),
  forestwake: [{ delay: 0.6, power: 65, summon: 'sapling' }, ...repeat([1.2, 1.8, 2.4], 65)],
  hydra: [...repeat([0.4, 1.2], 90), { delay: 2.2, power: 90, poison: 20 }],
  whirlwind: repeat([0.4, 0.8, 1.2, 1.6, 2, 2.4], 55, { drain: 14 }),
  wolfpack: [{ delay: 0.6, power: 60, summon: 'wolf' }, ...repeat([1.2, 1.8, 2.4], 60)],
  polarstorm: [
    { delay: 0.6, power: 65, stun: 4 },
    { delay: 2.4, power: 280 },
  ],
  mountain: [
    { delay: 0.6, power: 95, pull: 5 },
    { delay: 2.4, power: 225, stun: 3 },
  ],
  deathweb: [
    { delay: 0.5, power: 50, root: 5, summon: 'spider' },
    ...repeat([0.9, 1.3, 1.7, 2.1, 2.5], 50),
  ],
  deathcrown: [...repeat([0.4, 1.2], 90), { delay: 2.2, power: 90, summon: 'skeleton' }],
  judgment: [
    { delay: 1.2, power: 240, stun: 3 },
    { delay: 2.1, power: 100 },
  ],
  wildhunt: [{ delay: 0.6, power: 75, slow: 5 }, ...repeat([1.2, 1.8, 2.4], 100)],
  singularity: [...repeat([0.4, 1.2], 35, { pull: 3 }), { delay: 2.2, power: 260 }],
  icepalace: [
    { delay: 0.6, power: 55, stun: 4 },
    { delay: 2.4, power: 245, shatter: 80 },
  ],
  thunderlord: repeat([0.6, 1.4, 2.2], 110, { stun: 0.6 }),
  cataclysm: repeat([0.8, 1.6, 2.4], 120, { drain: 30 }),
  apotheosis: [
    { delay: 0.4, heal: 60, cleanse: true, shield: 165 },
    ...[1.2, 2, 2.8].map((delay) => ({ delay, heal: 60 })),
  ],
  starfall: repeat([0.6, 1.1, 1.6, 2.1, 2.6], 80, { siege: 0.7 }),
  maelstrom: [
    { delay: 0.4, power: 55, slow: 2, ward: 190 },
    ...repeat([0.8, 1.2, 1.6, 2, 2.4], 55, { slow: 2 }),
  ],
  bloodmoon: [...repeat([0.5, 0.9, 1.3, 1.7, 2.1], 45), { delay: 2.5, power: 125, execute: 100 }],
};
