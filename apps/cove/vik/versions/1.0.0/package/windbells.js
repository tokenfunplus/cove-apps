import { discoveries, regions } from './frontier.js';

// A bell listens for an outcome near its bowl, not a prescribed sequence of inputs.
export const songs = {
  steam: ['Faint lines inside the bowl curl upward like mist.', ['water', 'fire']],
  charge: ['A forked scar runs from the waterline to the copper rim.', ['water', 'spark']],
  frost: ['A six-pointed crystal is etched below the waterline.', ['water', 'ice']],
  carry: ['Soot streaks the rim on the downwind side.', ['fire', 'wind']],
  thaw: ['A trail of drops runs from a frost mark to the clapper.', ['ice', 'fire']],
};
const tunes = ['carry', 'frost', 'charge', 'steam', 'thaw', 'carry', 'steam', 'charge', 'thaw', 'frost'];
export const bells = [
  { x: -11, z: -33, tune: 'steam', site: 'High Pasture' },
  ...discoveries.map(([site, x, z], i) => {
    // The lee of the dune drops too steeply to carry a flame. Use the flat
    // hollow beyond its crest instead.
    if (i === 5) return { x: 1965, z: 894, tune: tunes[i], site };
    const yaw = regions[i][3],
      d = i === 3 || i === 6 ? 6 : 10;
    return { x: x - d * Math.cos(yaw), z: z - d * Math.sin(yaw), tune: tunes[i], site };
  }),
];
const near = (a, b, d) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < d * d;
export function bellInReach(p, range = 12) {
  if (!p.grounded || p.room || p.inVault || p.island || p.onLake || p.combat.active) return -1;
  return bells.findIndex((b, i) => near(b, p, range) && !p.elements.rung.includes(i));
}
export function carvingInView(p, yaw) {
  const i = bellInReach(p, 2.8);
  if (i < 0 || p.neighbor) return -1;
  const dx = bells[i].x - p.x, dz = bells[i].z - p.z;
  const forward = dx * Math.sin(yaw) - dz * Math.cos(yaw);
  return forward >= 0.6 * Math.hypot(dx, dz) ? i : -1;
}
export function ring(p, point, tune, r = 3.9) {
  const field = p.elements;
  const i = bells.findIndex((b) => b.tune === tune && near(b, point, r));
  if (i < 0 || field.rung.includes(i)) return;
  field.rung.push(i);
  field.lastBell = i;
  field.bellTime = p.time;
  p.combat.events.push({ kind: 'stone-unlock', x: bells[i].x, y: p.y, z: bells[i].z, bell: true });
}
