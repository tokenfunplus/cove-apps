import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
const root = new URL('../apps/cove/ripple/versions/1.1.0/package/', import.meta.url);
const window = {};
for (const name of ['recipe', 'calendar', 'optics'])
  runInNewContext(readFileSync(new URL(name + '.js', root), 'utf8'), { window });
const { term, edition, couple, personal } = window.RippleCalendar;
const { parse, base } = window.Recipe;

// First civil day of each term, checked against Hong Kong Observatory calendars.
for (const [year, starts] of [
  [2026, [5, 20, 4, 18, 5, 20, 5, 20, 5, 21, 5, 21, 7, 23, 7, 23, 7, 23, 8, 23, 7, 22, 7, 22]],
  [2027, [5, 20, 4, 19, 6, 21, 5, 20, 6, 21, 6, 21, 7, 23, 8, 23, 8, 23, 8, 23, 7, 22, 7, 22]],
])
  test('Season boundaries in Beijing for ' + year, () => {
    for (let i = 0; i < 24; i++) {
      const d = Date.UTC(year, i >> 1, starts[i]);
      assert.equal(term(new Date(d).toISOString().slice(0, 10)), (22 + i) % 24);
      assert.equal(term(new Date(d - 86400000).toISOString().slice(0, 10)), (21 + i) % 24);
    }
    const sets = starts.map((_, i) => edition(i));
    assert.equal(new Set(sets.map((s) => s.colors.join(','))).size, 24);
    for (const set of sets) assert.equal(base(-2, 1000, 680, false, set.colors).colors.length, 5);
  });

test('Two nicknames yield the same pigments in either order without retaining the names', () => {
  const a = couple(' Jun ', '\u6797\u95f4'),
    b = couple('\u6797\u95f4', 'JUN');
  assert.deepEqual(a, b);
  assert.equal(couple('\u200b', 'Two'), null);
  assert.notDeepEqual(couple('June', '\u6797\u95f4'), b);
  assert.deepEqual(Object.keys(a).sort(), ['colors', 'seed']);
  assert.equal(a.colors.length, 5);
  assert.deepEqual(personal('2026-12-23', 1), personal('2026-12-23', 1));
  assert.notDeepEqual(personal('2026-12-24', 1), personal('2026-12-23', 1));
});

test('New recipes bound seasonal and journal fields and retain complete legacy prints', () => {
  const value = {
    id: 'sample-1',
    created: 1,
    kind: 'fan',
    pair: false,
    title: 'Birch',
    stamps: ['', ''],
    ops: [],
    bath: base(-2, 1000, 680, false, edition(18).colors),
    dips: [{ x: 500, y: 340, size: 420, turns: Array(101).fill(0) }],
  };
  assert.equal(parse(value).season, undefined);
  assert.equal(parse({ ...value, season: 0 }).season, 0);
  assert.equal(parse({ ...value, fortune: '2026-11-11' }).fortune, '2026-11-11');
  assert.equal(parse({ ...value, manualTitle: true }).manualTitle, true);
  for (const fields of [
    { season: 24 },
    { season: -1 },
    { season: 3.5 },
    { season: '3' },
    { fortune: '2026-02-29' },
    { fortune: '2026-03-31', season: 15 },
  ])
    assert.throws(() => parse({ ...value, ...fields }));
});

test('A drop refracts pixels without mutating the recipe surface, even at a corner', () => {
  const width = 110,
    height = 90;
  const source = { width, height, data: new Uint8ClampedArray(width * height * 4).fill(118) };
  const original = source.data.slice();
  let patch;
  const ctx = {
    createImageData: (w, h) => ({ w, h, data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: (result, x, y) => {
      assert(x >= 0 && y >= 0 && x + result.w <= width && y + result.h <= height);
      patch = result.data;
    },
  };
  for (const x of [0, 109])
    for (const y of [0, 89]) {
      window.RippleOptics.refract(ctx, source, x, y, 16, 0.18, 1);
      assert(patch.some((channel, i) => i % 4 === 3 && channel > 0));
      assert.deepEqual(source.data, original);
    }
});
