import { where } from './frontier.js';
import { precincts } from './trail-sites.js';

// Sequence stones remember a prefix. Other mechanisms retain the physical
// state of their three controls, even after leaving the valley.
const designs = [
  // item, puzzle, initial state, goal, enemy formation, stone, metal, luminous inlay
  ['piton', 'echo', [0], [0, 2, 1, 2], ['warden'], 0x5a4041, 0xf2aa52, 0xffdf65],
  ['lakeglass', 'reflect', [0, 0, 0], [3, 2, 1], ['slinger'], 0x524363, 0xffb98d, 0xff9dd8],
  ['reed', 'notes', [0, 0, 0], [1, 3, 2], ['sentry', 'slinger'], 0x29374b, 0xe3a96c, 0x78f9ff],
  ['fircone', 'links', [1, 0, 1], [1, 1, 1], ['sprinter'], 0x2b4e49, 0xe99c3c, 0xa3ff8b],
  ['icefang', 'thaw', [0], [1, 0, 1, 2, 1], ['warden', 'sprinter'], 0x325683, 0xbeddfb, 0x66eaff],
  ['sandlace', 'sun', [0, 0, 0], [2, 0, 3], ['sprinter', 'sprinter'], 0x833837, 0xfab25e, 0xff9c43],
  ['phial', 'pour', [3, 0, 0], [1, 1, 1], ['warden', 'sentry'], 0xe0ccb0, 0xa67548, 0x47ffe9],
  ['siderite', 'eclipse', [0, 2, 3], [0, 0, 0], ['sprinter', 'slinger'], 0x372b57, 0xb087ef, 0x6bdfff],
  ['tern', 'tides', [0, 0, 0], [2, 1, 2], ['slinger', 'sentry'], 0x174457, 0xef9b51, 0xffce77],
  ['nautilus', 'current', [0, 3, 0], [2, 0, 1], ['slinger', 'warden'], 0x334763, 0xe78c9b, 0x77ffde],
];
export const shrines = designs.map(([id, mode, initial, goal, foes, stone, metal, glow], region) => {
  const [u, v, , bearing] = precincts[region],
    [x, z] = where(region, u, v),
    yaw = -bearing;
  const stones = [
    [-5.7, 1.85],
    [0, -4.85],
    [5.7, 1.85],
  ].map(([a, b], i) => ({
    i,
    x: x + a * Math.cos(yaw) + b * Math.sin(yaw),
    z: z + b * Math.cos(yaw) - a * Math.sin(yaw),
    yaw,
  }));
  return { id, mode, region, x, z, yaw, guard: foes.length, foes, initial, goal, stone, metal, glow, stones };
});
export const sequence = (b) => b.initial.length === 1;
export function complete(box) {
  return sequence(box) ? [box.goal.length] : box.goal.slice();
}
export function solved(p, box) {
  const a = p.trials?.[box.id];
  return !!a && (sequence(box) ? a[0] === box.goal.length : a.every((v, i) => v === box.goal[i]));
}
function valid(box, a) {
  if (!Array.isArray(a) || a.length !== box.initial.length || !a.every(Number.isInteger)) return false;
  if (sequence(box)) return a[0] >= 0 && a[0] <= box.goal.length;
  if (a.some((n) => n < 0 || n > 3)) return false;
  if (['pour', 'current'].includes(box.mode)) return a[0] + a[1] + a[2] === 3;
  if (box.mode === 'tides') return a.every((n) => n <= 2);
  if (box.mode === 'links') return a.every((n) => n <= 1);
  return true;
}
export function restoreTrials(p, record) {
  p.trials = {};
  p.hintTrial = null;
  for (const b of shrines) {
    const a = record?.trials?.[b.id];
    p.trials[b.id] = p.defeated.includes(b.id) ? complete(b) : valid(b, a) ? a.slice() : b.initial.slice();
  }
}
export function advance(b, a, i) {
  if (sequence(b)) {
    const n = a[0];
    if (i === b.goal[n]) return [n + 1];
    return [i === b.goal[0] ? 1 : 0];
  }
  const next = a.slice();
  function turn(j, steps = 1, mod = 4) {
    next[j] = (next[j] + steps) % mod;
  }
  switch (b.mode) {
    case 'links':
      for (let k = 0; k < 3; k++) if (Math.abs(k - i) <= 1) turn(k, 1, 2);
      break;
    case 'tides':
      turn(i, 1, 3);
      turn((i + 1) % 3, 1, 3);
      break;
    case 'reflect':
      turn(i);
      if (i !== 1) turn(1);
      break;
    case 'sun':
      turn(i, i === 1 ? 3 : 1);
      break;
    case 'eclipse':
      turn(i);
      turn((i + 1) % 3, 2);
      break;
    case 'pour':
    case 'current':
      if (a[i]) {
        next[i]--;
        next[(i + (b.mode === 'current' ? 2 : 1)) % 3]++;
      }
      break;
    default:
      turn(i);
  }
  return next;
}
export function nextTouch(b, values) {
  // At most 64 states. Also used to rescue an interrupted puzzle.
  const q = [[values, -1]],
    visited = new Set();
  for (let k = 0; k < q.length; k++) {
    const [a, move] = q[k],
      key = a.join();
    if (visited.has(key)) continue;
    visited.add(key);
    if (key === complete(b).join()) return move;
    for (let i = 0; i < 3; i++) q.push([advance(b, a, i), move < 0 ? i : move]);
  }
  return -1;
}
export function touchTrial(p, box, i) {
  if (solved(p, box)) return 'guard';
  const a = p.trials[box.id],
    next = i < 0 ? a : advance(box, a, i);
  p.trials[box.id] = next;
  const wrong = sequence(box) && i !== box.goal[a[0]];
  const effect =
    i < 0 ? 'read' : solved(p, box) ? 'unlock' : wrong || next.join() === a.join() ? 'miss' : 'light';
  const { x, z } = i < 0 ? box : box.stones[i];
  p.hintTrial = i < 0 ? nextTouch(box, a) : null;
  p.runePulse = { id: box.id, i, x, z, effect, time: p.time, focus: false, trial: true };
  return effect;
}
