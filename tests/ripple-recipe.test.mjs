import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const env = { window: {} };
const root = new URL('../apps/cove/ripple/versions/1.1.0/package/', import.meta.url);
runInNewContext(readFileSync(new URL('recipe.js', root), 'utf8'), env);
const recipe = env.window.Recipe;
function example() {
  const bath = recipe.base(0);
  return {
    id: 'test-1',
    kind: 'fan',
    title: 'Ripple',
    pair: true,
    stamps: ['LU', '\u5c71'],
    created: 1,
    bath,
    ops: [
      [0, 32, 61, 11, 3],
      [3, 30],
      [2, 2, 2, 18, 4],
    ],
    dips: [320, 600].map((x) => ({ x, y: 330, size: 482, turns: Array(101).fill(0) })),
  };
}

test('Ripple refreshes the common daily trio at Beijing midnight', () => {
  const before = recipe.day(Date.UTC(2026, 11, 31, 15, 59, 59));
  const after = recipe.day(Date.UTC(2026, 11, 31, 16));
  assert.equal(before, '2026-12-31');
  assert.equal(after, '2027-01-01');
  assert.deepEqual(recipe.daily(before), recipe.daily(before));
  assert.notDeepEqual(recipe.daily(before), recipe.daily(after));
  assert.equal(recipe.daily(before).length, 3);
  assert.deepEqual(recipe.parseBase(recipe.base(-1)).colors, recipe.daily());
});

test('Imported timestamps must render as four-digit years in Beijing', () => {
  const created = Date.UTC(9999, 11, 31, 15, 59, 59, 999);
  assert.equal(recipe.day(recipe.parse({ ...example(), created }).created), '9999-12-31');
  for (const invalid of [created + 1, 8640000000000000]) {
    assert.throws(() => recipe.parse({ ...example(), created: invalid }));
  }
});

test('Ripple round trips two dips and only accepts a partial pair in draft mode', () => {
  const work = example();
  const copy = recipe.parse(JSON.parse(JSON.stringify(work)));
  assert.deepEqual(JSON.parse(JSON.stringify(copy)), JSON.parse(JSON.stringify(work)));
  work.dips.pop();
  assert.throws(() => recipe.parse(work));
  assert.equal(recipe.parse(work, true).dips.length, 1);
});

test('Ripple bounds replay cost, canvas size, palette indices and turn angles before painting', () => {
  const invalid = [
    (w) => (w.bath.w = 100000),
    (w) => (w.bath.colors = ['blue']),
    (w) => (w.bath.seed = -3),
    (w) => (w.dips[0].turns[8] = 281),
    (w) => w.ops.push([0, 0, 0, 15, 5]),
    (w) => w.ops.push([3, -1]),
    (w) => w.ops.push([3, recipe.maxCost]),
    (w) => w.ops.push([1, 0, 1, 700, 1]),
    (w) => (w.kind = 'constructor'),
    (w) => (w.stamps = ['abcde', '']),
    (w) => (w.kind = 'lantern'),
  ];
  for (const alter of invalid) {
    const work = JSON.parse(JSON.stringify(example()));
    alter(work);
    assert.throws(() => recipe.parse(work));
  }
});

test('Custom baths keep five user pigments in order and own a copy of the chosen colors', () => {
  const colors = ['#073245', '#638799', '#ffeedd', '#b23f1d', '#ad8c25'];
  const bath = recipe.base(-2, 800, 600, false, colors);
  assert.equal(bath.date, '');
  assert.equal(bath.palette, -2);
  assert.deepEqual(bath.colors, colors);
  colors[0] = '#000000';
  assert.equal(bath.colors[0], '#073245');
  const work = {
    ...example(),
    bath,
    dips: [300, 500].map((x) => ({
      x,
      y: 300,
      size: 482,
      turns: Array(101).fill(0),
    })),
  };
  const copy = recipe.parse(work);
  bath.colors[0] = '#112233';
  work.ops[0][1] = 100;
  work.stamps[0] = '';
  work.dips[0].turns[12] = 75;
  assert.equal(copy.bath.colors[0], '#073245');
  assert.equal(copy.ops[0][1], 32);
  assert.equal(copy.stamps[0], 'LU');
  assert.equal(copy.dips[0].turns[12], 0);
  for (const invalid of [
    undefined,
    colors.slice(1),
    [...colors, '#eeeeee'],
    ['#ffffff', '#aabbcc', '#ffffff', '#123456', '#ABCDEF'],
    ['#123', ...colors.slice(1)],
    ['#123456\n', ...colors.slice(1)],
    ['#abcdef12', ...colors.slice(1)],
    [null, ...colors.slice(1)],
  ]) {
    assert.throws(() => recipe.base(-2, 800, 600, false, invalid));
    assert.throws(() => recipe.parseBase({ ...bath, colors: invalid }));
  }
  assert.throws(() => recipe.parseBase({ ...bath, date: '2026-12-01' }));
});

test('Imported work rejects impossible dates, positions, surface history and control characters', () => {
  for (const alter of [
    (w) => (w.title = '\u0000'),
    (w) => (w.title = '   '),
    (w) => (w.stamps[0] = 'A\nB'),
    (w) => (w.dips[0].x = 0),
    (w) => (w.dips[0].y = w.bath.h - 1),
    (w) => (w.ops = [[3, 1]]),
    (w) => w.ops.push([3, 30], [3, 11]),
    (w) => {
      w.bath.empty = true;
      w.ops = [];
    },
    (w) => {
      const date = '2026-02-30';
      w.bath = { ...w.bath, palette: -1, colors: recipe.daily(date), date };
    },
  ]) {
    const work = example();
    alter(work);
    assert.throws(() => recipe.parse(work));
  }
  const draft = { ...example(), bath: recipe.base(-1, 700, 980, true), ops: [], dips: [] };
  assert.equal(recipe.parse(draft, true).bath.empty, true);
});

test('Restore reports monotonic progress, yields to cancellation and never flushes aborted work', async () => {
  let clock = 0,
    starts = 0,
    flushes = 0;
  const context = {
    window: {},
    performance: { now: () => (clock += 30) },
    setTimeout,
    Lacquer: class {
      constructor() {
        starts++;
      }
      drop() {}
      advance() {}
      stroke() {}
      present() {
        flushes++;
      }
    },
  };
  runInNewContext(readFileSync(new URL('recipe.js', root), 'utf8'), context);
  const { build } = context.window.Recipe;
  const progress = [];
  await build(example(), { onProgress: (x) => progress.push(x) });
  assert.deepEqual(progress, [0, 8 / 39, 38 / 39, 1]);
  assert.equal(flushes, 1);

  const controller = new AbortController();
  const { signal } = controller;
  await assert.rejects(
    build(example(), {
      signal,
      onProgress(x) {
        if (x > 0) controller.abort();
      },
    }),
    { name: 'AbortError' },
  );
  await assert.rejects(build(example(), { signal }), { name: 'AbortError' });
  assert.equal(starts, 2);
  assert.equal(flushes, 1);

  const idle = [];
  await build({ ...example(), ops: [] }, { onProgress: (x) => idle.push(x) });
  assert.deepEqual(idle, [0, 1]);
});
