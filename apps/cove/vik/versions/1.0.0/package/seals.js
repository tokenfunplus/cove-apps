// Each stone's local +Z points at its chest. Clockwise order is in map space.
export const layouts = {
  turn: {
    offsets: [
      [-2.8, -5.9],
      [6.45, 0.7],
      [-3.7, 5.4],
    ],
    start: [3, 1, 2],
    target: 0,
  },
  order: {
    offsets: [
      [-4.7, -3.9],
      [-1.2, 6.1],
      [3.5, -5.2],
    ],
    start: [0, 0, 0],
    target: 1,
  },
};

export function placeStones(box) {
  return layouts[box.puzzle].offsets.map(([x, z], i) => ({
    x: box.x + x,
    z: box.z + z,
    yaw: Math.atan2(-x, -z),
    i,
  }));
}

function valid(kind, values) {
  if (!Array.isArray(values) || values.length !== 3 || !values.every(Number.isInteger)) return false;
  // A turn advances two stones, so odd sums can never occur.
  if (kind === 'turn')
    return values.every((n) => n >= 0 && n <= 3) && values.reduce((x, y) => x + y) % 2 === 0;
  return values.every((n, i) => (n === 0 || n === 1) && (!i || values[i - 1] >= n));
}

export function restoreSeals(p, boxes, save) {
  p.puzzles = {};
  p.runePulse = null;
  p.runeTurns = 0;
  for (const box of boxes) {
    if (!box.puzzle) continue;
    const { start, target } = layouts[box.puzzle];
    const saved = save?.puzzles?.[box.id];
    const done = (box.coins ? p.salvage : p.treasures).includes(box.id);
    // Do not stamp unvisited islands into an older journey.
    if ('coins' in box && !done && !saved) continue;
    p.puzzles[box.id] = done
      ? Array(3).fill(target)
      : valid(box.puzzle, saved)
        ? saved.slice()
        : start.slice();
  }
}

export function sealed(p, box) {
  if (box.guard) return !p.defeated.includes(box.id);
  if (!box.puzzle) return false;
  const state = p.puzzles[box.id] ??= layouts[box.puzzle].start.slice();
  return !state.every(n => n === layouts[box.puzzle].target);
}

export function aligned(p, box, i) {
  const layout = layouts[box.puzzle];
  return (p.puzzles[box.id] ?? layout.start)[i] === layout.target;
}

// Read and manipulate only the physical stone within reach. Repeating an
// already-lit stone keeps the sequence intact; a wrong new one resets it.
export function activate(p, box, i) {
  if (!box.puzzle || !sealed(p, box)) return;
  const values = p.puzzles[box.id];
  let effect = 'read';
  if (i >= 0) {
    if (box.puzzle === 'turn') {
      const next = (i + 1) % 3;
      values[i] = (values[i] + 1) % 4;
      values[next] = (values[next] + 1) % 4;
      p.runeTurns++;
      effect = values[i] === 0 || values[next] === 0 ? 'light' : 'turn';
    } else if (!values[i]) {
      if (i === values.indexOf(0)) {
        values[i] = 1;
        effect = 'light';
      } else {
        values.fill(0);
        effect = 'miss';
      }
    }
  }
  if (!sealed(p, box)) effect = 'unlock';
  const { x, z } = i < 0 ? box : box.stones[i];
  p.runePulse = { id: box.id, i, time: p.time, effect, x, z, turn: box.puzzle === 'turn', focus: true };
  return effect;
}

// On rereading the seal after repeated attempts, a wisp helps with a
// single move. Enumerate the four possible quarter-turn counts per stone.
export function nextStone(values) {
  let cost = Infinity,
    best = -1;
  for (let a = 0; a < 4; a++) {
    const b = (8 - values[1] - a) % 4;
    const c = (8 - values[2] - b) % 4;
    if ((values[0] + a + c) % 4 || a + b + c >= cost) continue;
    cost = a + b + c;
    best = [a, b, c].findIndex((n) => n > 0);
  }
  return best;
}
