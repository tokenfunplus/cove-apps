import { worn, weapons } from './wardrobe.js';

// Blade poses follow the socket convention in sword.js. Time the hit to
// the middle of each cut, even if a frame spans more than one beat.
const sliceL = [
  [-25, -50, 6, 82, 2, 43, 106, 16, 42, 47, 0.094],
  [19, 42, 12, -56, -10, 21, -97, -8, 37, -45, 0.122],
];
const sliceR = [
  [22, 46, 15, -69, -15, 55, -101, -13, -37, -40, 0.126],
  [-24, -48, 4, 75, 8, 22, 102, 19, -32, 43, 0.073],
];
const thrust = [
  [-26, -42, 7, 36, -22, 99, 12, -12, 80, 41, 0.134],
  [22, 38, 19, -12, 4, 7, -6, 3, 85, -72, 0.189],
];
const cleave = [
  [-17, -38, -11, 25, 68, 59, 18, 107, 82, 51, 0.046],
  [18, 30, 32, -17, -30, 19, -15, -33, 75, -48, 0.203],
];
const lift = [
  [18, 38, 26, -41, -43, 38, -52, -44, -64, -35, 0.192],
  [-18, -39, -12, 48, 46, 22, 38, 77, -64, 45, 0.063],
];
const hew = [
  [-32, -68, 13, 89, 19, 63, 139, 15, 19, 54, 0.166],
  [30, 70, 20, -78, -17, 17, -133, -12, 16, -58, 0.182],
];
const backswing = [
  [29, 67, 23, -76, -27, 34, -127, -14, -16, -47, 0.18],
  [-31, -69, 5, 77, 22, 43, 128, 31, -21, 64, 0.085],
];
const slam = [
  [-13, -21, -19, 11, 78, 51, 3, 119, 87, 63, 0.033],
  [16, 22, 42, -17, -44, 27, -14, -48, 80, -58, 0.244],
];
export const moves = {
  briar: {
    normal: [sliceL, sliceR, thrust],
    tempo: [0.32, 0.35, 0.46],
    name: 'Briar rush',
    cooldown: 6,
    duration: 1.02,
    cuts: [sliceL, sliceR, thrust],
    hits: [0.2, 0.465, 0.756],
    arc: 1.28,
    radius: 3.8,
    power: 1,
    detail: 'Two quick cuts and a lunging thrust.',
  },
  rime: {
    normal: [cleave, lift, slam],
    tempo: [0.58, 0.59, 0.75],
    name: 'Icefall',
    cooldown: 10,
    duration: 1.04,
    cuts: [cleave],
    hits: [0.49],
    arc: 0.58,
    radius: 8,
    power: 3,
    detail: 'Ice strikes ahead for 8 m and freezes lesser guards for 2 s.',
  },
  cinder: {
    normal: [hew, backswing, slam],
    tempo: [0.68, 0.74, 0.94],
    name: 'Groundbreak',
    cooldown: 12,
    duration: 1.18,
    cuts: [slam],
    hits: [0.54],
    arc: Math.PI,
    radius: 5,
    power: 5,
    detail: 'Slam the ground to hit every foe within 5 m.',
  },
};
export const perks = {
  ranger: 'Fireflies lead to chests within 45 m. With the lamp, they can scout 150 m.',
  polar: 'Climb steep mountain slopes on foot with half the usual uphill penalty.',
  raven: 'Glide 25% faster with the feather when pushing forward outside updrafts.',
};
export const equippedBlade = (p) => worn(p, weapons);
export function techniqueText(id, t, touch) {
  const art = moves[id];
  if (!art) return perks[id] ? t(perks[id]) : '';
  return (
    t(art.name) +
    '  ·  ' +
    (touch ? t('Tap the skill icon') : 'X') +
    '  ·  ' +
    t('{n} s', { n: art.cooldown }) +
    '\n' +
    t(art.detail)
  );
}
export function motion(c, id) {
  const move = moves[id];
  if (!move) return;
  if (!c.art) return { curve: move.normal[c.combo], phase: c.progress };
  const i = id !== 'briar' ? 0 : c.progress < 0.333 ? 0 : c.progress < 0.61 ? 1 : 2;
  return { curve: move.cuts[i], phase: (c.progress - move.hits[i]) / (id === 'briar' ? 0.242 : 0.51) + 0.5 };
}
