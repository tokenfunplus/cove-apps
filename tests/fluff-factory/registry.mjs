import assert from 'node:assert/strict';
import test from 'node:test';
import { register, validBirth } from '../../apps/cove/fluff-factory/versions/0.9.0/package/registry.js';
import { packShelf, readShelf } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';

test('issuing a serial handles collisions and preserves the local birth day and first personality', (t) => {
  t.mock.method(Math, 'random', () => 0.9999991);
  const date = new Date(2026, 0, 4, 0, 1);
  const original = register([], 0, false, date);
  assert.deepEqual(original, { serial: 'FF-999999', day: '2026-01-04', persona: 0, reissued: false });
  const copy = register([{}, { birth: original }], original.persona, false, date);
  assert.deepEqual(copy, { ...original, serial: 'FF-000000' });
});

test('keep old toys without a date until their first registration, then retain it through edits', () => {
  const { toys } = readShelf({ name: 'Mochi', fluffy: true });
  assert.equal(toys[0].birth, undefined);
  toys[0].birth = register(toys, undefined, true);
  const birth = register(toys, 3);
  toys.push({
    ...toys[0],
    name: 'Bea',
    features: [],
    strokes: [
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
    ],
    birth,
  });
  const reload = (toys) => readShelf(JSON.parse(JSON.stringify(packShelf(toys, 1, true)))).toys;
  const edit = reload(toys);
  edit[1].name = 'Bibi';
  edit[1].stuffing = 35;
  assert.equal(edit[0].birth.reissued, true);
  assert.deepEqual(
    reload(edit).map((t) => t.birth),
    toys.map((t) => t.birth)
  );
});

test('ignore damaged birth records without dropping the plush', () => {
  const record = register([], 7);
  for (const bad of [
    { serial: 'wrong' },
    { day: [record.day] },
    { persona: 8 },
    { persona: -1 },
    { persona: 1.5 },
  ]) {
    const birth = { ...record, ...bad };
    assert.equal(validBirth(birth), false);
    const [toy] = readShelf({ toys: [{ name: 'Puff', birth }] }).toys;
    assert.equal(toy.name, 'Puff');
    assert.equal(toy.birth, undefined);
  }
});
