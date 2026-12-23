import test from 'node:test';
import assert from 'node:assert/strict';
import { createTug, nearestEdge, movePins, paperFrame } from '../../apps/cove/fluff-factory/versions/0.9.0/package/tug.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';

const box = [
  [0.1, 0.3],
  [0.9, 0.3],
  [0.9, 0.9],
  [0.1, 0.9],
];

test('the face stays in place on the paper and a near-tip pin travels with the ear', () => {
  const old = [examplePath('bunny')];
  const hit = nearestEdge(old, [0.33, 0.19], 0.01);
  const changed = createTug(old, hit)(-0.05, -0.13);
  const tip = [hit.point[0] - 0.05, hit.point[1] - 0.13];
  const { forward, reverse } = movePins(old, changed, hit.point, tip, 0.24);
  const oldFrame = paperFrame(old),
    newFrame = paperFrame(changed);
  const pin = (x, y) => ({
    x: (x - oldFrame.cx) * oldFrame.unit,
    y: (oldFrame.cy - y) * oldFrame.unit,
    scale: 1,
    angle: 30,
  });
  const eye = pin(0.48, 0.62);
  const flower = pin(0.335, 0.23);
  const mapped = forward(eye),
    lifted = forward(flower);
  assert.ok(Math.abs(mapped.x / newFrame.unit + newFrame.cx - 0.48) < 1e-8);
  assert.ok(Math.abs(newFrame.cy - mapped.y / newFrame.unit - 0.62) < 1e-8);
  assert.ok(newFrame.cy - lifted.y / newFrame.unit < 0.14);
  assert.deepEqual(reverse(mapped), eye);
  assert.deepEqual(reverse(lifted), flower);
  assert.ok(makePattern(changed).surface(lifted.x, lifted.y));
});

test('picking projects onto the closing edge and respects tolerance and stroke order', () => {
  assert.equal(nearestEdge([box], [0.5, 0.5], 0.04), null);
  assert.equal(nearestEdge([], [0, 0], 0.05), null);
  const hit = nearestEdge([box, box], [0.09, 0.6], 0.02);
  assert.equal(hit.index, 1);
  assert.equal(hit.segment, 3);
  assert.ok(Math.abs(hit.t - 0.5) < 1e-8);
  const [untouched, pulled] = createTug([box, box], hit)(-0.07, 0.05);
  assert.equal(untouched, box);
  assert.ok(pulled.some(([x, y]) => x === 0.03 && y === 0.65));
});

test('a sparse edge follows the pointer with a curved shoulder and no cumulative drift', () => {
  const strokes = [box];
  const start = structuredClone(strokes);
  const pull = createTug(strokes, nearestEdge(strokes, [0.5, 0.31], 0.02), 0.24);
  const [line] = pull(0, -0.15);
  for (const corner of box) assert.ok(line.includes(corner));
  const peak = line.findIndex(([x, y]) => x === 0.5 && y === 0.15);
  assert.ok(peak > 1 && peak < line.length - 2);
  assert.ok(line[peak + 1][1] - line[peak][1] < 0.001);
  assert.equal(line[peak + 1][1], line[peak - 1][1]);
  const middle = line.find(([x]) => x === 0.38);
  assert.equal(middle[1], 0.225);
  pull(0.2, 0.11);
  assert.deepEqual(pull(0, -0.15), [line]);
  assert.equal(pull(0, 0), strokes);
  assert.deepEqual(strokes, start);
});

test('pulling one ear across the start of a closed outline leaves its neighbor alone', () => {
  const bunny = [
    [0.41, 0.21],
    [0.46, 0.24],
    [0.47, 0.49],
    [0.53, 0.49],
    [0.54, 0.24],
    [0.59, 0.21],
    [0.64, 0.24],
    [0.65, 0.48],
    [0.82, 0.61],
    [0.76, 0.89],
    [0.24, 0.89],
    [0.18, 0.61],
    [0.35, 0.48],
    [0.36, 0.24],
  ];
  const strokes = [bunny];
  const hit = nearestEdge(strokes, bunny[0], 0.03);
  const result = createTug(strokes, hit, 0.24)(0, -0.16);
  const [line] = result;
  assert.deepEqual(line[0], [0.41, 0.05]);
  assert.ok(line[1][1] < 0.1 && line.at(-1)[1] < 0.1);
  for (const point of bunny.slice(2, -1)) assert.ok(line.includes(point));
  for (const drawing of [true, false]) {
    const before = makePattern(strokes, { drawing });
    const after = makePattern(result, { drawing });
    assert.ok(after.height / after.width > before.height / before.width + 0.15);
    before.geometry.dispose();
    after.geometry.dispose();
  }
});

test('tugs respect the pad and point budget, even with a full drawing', () => {
  for (const free of [0, 1, 16, 500]) {
    const other = Array.from({ length: 3000 - box.length - free }, () => [0.8, 0.8]);
    const strokes = [box, other];
    const hit = nearestEdge(strokes, [0.5, 0.3], 0.02);
    const [line, rest] = createTug(strokes, hit)(2, -1);
    assert.equal(rest, other);
    assert.ok(line.length + rest.length <= 3000);
    assert.ok(line.some(([, y]) => y === 0));
    for (const v of line.flat()) {
      assert.ok(v >= 0 && v <= 1);
      assert.equal(v, Math.round(v * 10000) / 10000);
    }
  }
});

test('repeated edits reuse the points added around the grab', () => {
  let strokes = [box];
  for (let i = 0; i < 80; i++) {
    const hit = nearestEdge(strokes, [0.5, 0.3], 0.05);
    assert.ok(hit);
    strokes = createTug(strokes, hit)(0, i % 2 ? 0.025 : -0.025);
  }
  assert.ok(strokes[0].length < 80);
});
