import test from 'node:test';
import assert from 'node:assert/strict';
import { makeLitter, simpleFace } from '../../apps/cove/fluff-factory/versions/0.9.0/package/litter.js';
import { featureSize } from '../../apps/cove/fluff-factory/versions/0.9.0/package/features.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { coats } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pile.js';
import { palette, pinLimit } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';

function seeded(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}

test('a box remixes six unique plushies and leaves the original draft untouched', () => {
  const draft = {
    name: 'Original',
    strokes: [examplePath('bunny')],
    features: [{ kind: 'glasses', x: 0, y: 0, scale: 1 }],
    birthday: '2021-04-12',
    serial: 'OLD',
    stuffing: 0,
    persona: 5,
  };
  const saved = structuredClone(draft);
  const pattern = makePattern(draft.strokes);
  const random = seeded(12);
  const batch = makeLitter(draft, pattern, random);
  assert.equal(batch.length, 6);
  for (const key of ['name', 'color', 'persona']) {
    assert.equal(new Set(batch.map((toy) => toy[key])).size, 6);
  }
  assert.equal(new Set(batch.map((toy) => toy.fluffy)).size, 2);
  assert.deepEqual(new Set(batch.map((toy) => toy.print)), new Set(coats));
  assert.equal(new Set(batch.map((toy) => toy.features.at(-1).kind)).size, 6);
  assert.equal(new Set(batch.map((toy) => JSON.stringify(toy.features.slice(0, -1)))).size, 6);
  for (const toy of batch) {
    assert.deepEqual(toy.strokes, draft.strokes);
    assert.notEqual(toy.name, draft.name);
    assert.ok(!('birthday' in toy) && !('serial' in toy));
    assert.ok(Number.isInteger(toy.persona) && toy.persona >= 0 && toy.persona <= 7);
    assert.ok(Number.isInteger(toy.stuffing) && toy.stuffing >= 55 && toy.stuffing <= 100);
    assert.ok([...palette.values()].includes(toy.color));
    assert.ok([...palette.values()].includes(toy.accent));
    assert.notEqual(toy.color, toy.accent);
    assert.ok(!toy.features.some((p) => p.kind === 'glasses'));
  }
  assert.deepEqual(batch, makeLitter(draft, pattern, seeded(12)));
  const next = makeLitter(draft, pattern, random);
  assert.notDeepEqual(
    batch.map((toy) => toy.name),
    next.map((toy) => toy.name)
  );
  batch[0].strokes[0][0][0] = 0;
  batch[0].features.length = 0;
  assert.deepEqual(batch[1].strokes, saved.strokes);
  assert.deepEqual(draft, saved);
  pattern.geometry.dispose();
});

test('pins stay on the shell and keep clear of the face, even for a skinny sketch', () => {
  const ribbon = [
    [0.1, 0.1],
    [0.13, 0.1],
    [0.13, 0.9],
    [0.1, 0.9],
  ];
  const paths = ['bunny', 'heart', 'cloud', 'cat', 'star', 'bean'].map(examplePath);
  paths.push(
    ribbon,
    ribbon.map(([x, y]) => [y, x])
  );
  for (const path of paths) {
    const strokes = [path];
    const pattern = makePattern(strokes);
    for (const random of [() => 0, () => 0.9999]) {
      for (const { features } of makeLitter({ strokes }, pattern, random)) {
        assert.ok(features.length >= 4 && features.length <= pinLimit);
        for (const p of features) {
          assert.ok(pattern.surface(p.x, p.y));
          assert.ok(p.scale >= 0.2 && p.scale <= 2);
        }
        const pin = features.at(-1);
        for (const part of features.slice(0, -1)) {
          const separation = Math.hypot(pin.x - part.x, pin.y - part.y);
          const minimum =
            Math.max(...featureSize[pin.kind]) * pin.scale +
            Math.max(...featureSize[part.kind]) * part.scale;
          assert.ok(separation > minimum);
        }
      }
    }
    pattern.geometry.dispose();
  }
});

test('the manual Quick face choices keep their original order', () => {
  const shape = makePattern([examplePath('bunny')]);
  const moods = Array.from({ length: 5 }, (_, i) =>
    simpleFace(shape, i)
      .map((p) => p.kind)
      .join(' ')
  );
  assert.deepEqual(moods, [
    'eye eye blush blush smile',
    'wink eye blush blush cat',
    'button button blush blush smile',
    'eye eye blush blush nose cat',
    'wink wink blush blush nose smile',
  ]);
  shape.geometry.dispose();
});
