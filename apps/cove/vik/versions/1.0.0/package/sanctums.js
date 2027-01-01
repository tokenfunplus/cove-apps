// Dungeon entrances live in world space. The rooms use local metres.
export const sanctums = {
  falls: {
    site: 'Under the Falls',
    rooms: ['The Millrace', 'Wheelhouse', 'The Old Mill'],
    keeper: 'Bruni, the Mill Bear',
    item: 'sash',
    enter: 'Slip behind the falls',
    leave: 'Return to the falls',
    x: -228.45,
    z: -444.85,
    r: 3.65,
    yaw: 0.57,
    hint: 'Turn the channels to carry water from the spring to the wheel.',
    start: [0, 2, 3, 1],
    stations: [
      [-4, -8],
      [0, -8],
      [0, -13],
      [4, -13],
    ],
  },
  lake: {
    site: 'Sunken Chapel',
    rooms: ['Tide Clock', 'The Cloister', 'Choir of the Deep'],
    keeper: 'The Bell Crab',
    item: 'pearl',
    enter: 'Dive into the bubbles',
    leave: 'Surface by the boat',
    x: 61,
    z: -98,
    r: 5.1,
    yaw: 0,
    hint: 'Align the three moons at the top. Each wheel also turns the next larger ring.',
    start: [3, 1, 1],
    stations: [
      [-4.2, -9],
      [0, -9],
      [4.2, -9],
    ],
  },
  wood: {
    site: 'Hollow Oak',
    rooms: ['The Root Walk', 'Briar Hollow', 'The High Canopy'],
    keeper: 'Edda, the Lantern Moth',
    item: 'acorn',
    enter: 'Step through the roots',
    leave: 'Return to the birches',
    x: -699,
    z: -169,
    r: 4.3,
    yaw: 1.02,
    hint: 'Walk from seed to flower. Visit every leaf once. Step back to undo.',
    start: [],
    stations: Array.from({ length: 9 }, (_, i) => [((i % 3) - 1) * 3.2, -7 - Math.floor(i / 3) * 3.2]),
  },
};
export const branches = Object.keys(sanctums);
export const channelAngles = [1, 3, 1, 3];
export const reward = (id) => sanctums[id]?.item ?? 'torc';
export function portalStop(id, leave = false) {
  const { x, z, yaw } = sanctums[id];
  if (id === 'lake')
    return {
      x: x - (leave ? 6.75 : 0),
      z,
      afloat: true,
      fromTower: leave,
      yaw: leave ? -1.06 : 1.21,
      bearing: leave ? -1.06 : 1.21,
      tilt: 0.24,
    };
  const d = leave ? (id === 'falls' ? 5.4 : 6) : 0.6;
  return {
    x: x + Math.sin(yaw) * d,
    z: z + Math.cos(yaw) * d,
    yaw: -yaw,
    bearing: -yaw,
    tilt: id === 'falls' ? -0.1 : 0.09,
  };
}
export function nearEntrance(p) {
  for (const id of branches) {
    const { x, z, r, enter } = sanctums[id];
    if (Math.abs(x - p.x) > r || Math.hypot(x - p.x, z - p.z) >= r) continue;
    if (id === 'lake' ? p.boat.mode !== 'rowing' || p.boat.auto : p.onLake || p.island) continue;
    return { id: 'enter', vaultId: id, label: enter };
  }
}
const neighbours = (i, j) =>
  Math.abs((i % 3) - (j % 3)) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) === 1;
export function restoredState(id, v, items) {
  const { start, item } = sanctums[id];
  const boss = items?.includes(item) || v?.boss === true,
    guards = boss || v?.guards === true;
  let state = start.slice();
  const saved = v?.state;
  if (Array.isArray(saved)) {
    if (id === 'wood') {
      if (
        saved.length <= 9 &&
        saved[0] === 0 &&
        new Set(saved).size === saved.length &&
        saved.every(
          (n, i) =>
            Number.isInteger(n) &&
            n >= 0 &&
            n <= 8 &&
            (n !== 8 || i === 8) &&
            (!i || neighbours(saved[i - 1], n)),
        )
      )
        state = saved.slice();
    } else if (saved.length === start.length && saved.every((n) => Number.isInteger(n) && n >= 0 && n < 4))
      state = saved.slice();
  }
  const solved = guards || v?.solved === true || complete(id, state);
  if (solved && !complete(id, state))
    state =
      id === 'falls' ? channelAngles.slice() : id === 'lake' ? [0, 0, 0] : [0, 1, 2, 5, 4, 3, 6, 7, 8];
  return { state, boss, guards, solved };
}
export function connected(state) {
  const gap = state.findIndex((n, i) => n !== channelAngles[i]);
  return gap === -1 ? channelAngles.length : gap;
}
function complete(id, state) {
  if (id === 'falls') return connected(state) === channelAngles.length;
  if (id === 'lake') return state.every((n) => !n);
  return state.length === 9 && state[8] === 8;
}
function station(p, reach) {
  return sanctums[p.vaultId].stations.findIndex(([x, z]) => Math.hypot(x - p.x, z - p.z) < reach);
}
export function mechanism(p) {
  const id = p.vaultId;
  if (id === 'wood') {
    if (p.vault.state.length && p.z < -4.8 && p.z > -16)
      return { id: 'restart', label: 'Start the path again' };
    return;
  }
  const index = station(p, 2.12);
  if (index === -1) return;
  return {
    id: 'adjust',
    index,
    label:
      id === 'falls'
        ? 'Turn the channel'
        : ['Turn the inner ring', 'Turn the middle ring', 'Turn the outer ring'][index],
  };
}
function pulse(p, i, change) {
  const [x, z] = sanctums[p.vaultId].stations[i];
  if (complete(p.vaultId, p.vault.state)) {
    p.vault.solved = true;
    p.gateTime = p.time;
    change = 'unlock';
  }
  p.echo = { i, time: p.time, good: change !== 'miss' };
  if (p.vaultId !== 'wood') p.runePulse = { time: p.time, focus: false, x, z, turn: true };
  return change;
}
export function adjust(p, a) {
  const state = p.vault.state,
    i = a.index;
  if (a.id === 'restart') {
    state.length = 0;
    p.echo = null;
    return 'turn';
  }
  state[i] = (state[i] + 1) % 4;
  if (p.vaultId === 'lake' && i < 2) state[i + 1] = (state[i + 1] + 1) % 4;
  return pulse(p, i, 'turn');
}
// Walking and tapping are separate actions. Crossing a plate on horseback,
// jumping over it or remaining on the same leaf cannot advance the trail.
export function traceRoots(p) {
  if (p.vaultId !== 'wood' || p.vault.solved || !p.grounded || p.z < -16) return;
  const i = station(p, 1.34);
  if (i === p.lastLeaf) return;
  p.lastLeaf = i;
  if (i < 0) return;
  const path = p.vault.state,
    tail = path.at(-1);
  if (i === tail) return;
  let effect = 'light';
  if (!path.length && i === 0) path.push(i);
  else if (i === path.at(-2)) {
    path.pop();
    effect = 'turn';
  } else if (!path.length || path.includes(i) || !neighbours(i, tail) || (i === 8 && path.length !== 8))
    effect = 'miss';
  else path.push(i);
  p.combat.events.push({ kind: 'stone-' + pulse(p, i, effect), roots: true });
}
