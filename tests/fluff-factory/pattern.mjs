import test from 'node:test';
import assert from 'node:assert/strict';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';

const circle = (cx, cy, radius) =>
  Array.from({ length: 120 }, (_, i) => {
    const angle = (2 * Math.PI * i) / 120;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  });

test('a round outline inflates to a continuous rounded cushion', () => {
  const pattern = makePattern([circle(0.5, 0.5, 0.5)]);
  const { width, height, depth, anchor, radius, surface } = pattern;
  assert.ok(Math.abs(width - 2.92) < 0.001 && Math.abs(height - width) < 0.001);
  assert.ok(depth > 0.8 && depth <= 0.94);
  assert.ok(radius > 1.4 && Math.hypot(...anchor) < 0.03);
  assert.ok(surface(0, 0).normal.z > 0.999);
  for (let i = 0; i <= 13; i++) {
    const x = i / 10;
    const { z, normal } = surface(x, 0);
    assert.ok(Math.abs(z / depth - Math.sqrt(1 - ((2 * x) / width) ** 2)) < 0.01);
    assert.ok(normal.z > 0 && normal.x > -0.01);
  }
  assert.equal(surface(1.5, 0), null);
  assert.equal(surface(NaN, 0), null);
});

test('a U retains its open top and connected base regardless of winding', () => {
  const u = [
    [0, 1],
    [0, 0],
    [0.3, 0],
    [0.3, 0.72],
    [0.7, 0.72],
    [0.7, 0],
    [1, 0],
    [1, 1],
  ];
  const { surface, anchor, radius } = makePattern([u]);
  assert.equal(surface(0, 0), null);
  assert.equal(surface(0, 1), null);
  assert.ok(surface(-1, 1).z > 0 && surface(1, 1).z > 0 && surface(0, -1).z > 0);
  assert.ok(surface(...anchor).z > 0.5 && radius > 0.3);
  const reversed = makePattern([u.toReversed()]);
  assert.equal(reversed.surface(0, 0), null);
  assert.ok(Math.abs(reversed.surface(0, -1).z - surface(0, -1).z) < 0.001);
});

test('overlapping strokes fuse and a narrow ear gets less volume than the body', () => {
  const { surface, height, width } = makePattern([
    circle(0.5, 0.64, 0.36),
    [
      [0.41, 0.44],
      [0.41, 0],
      [0.59, 0],
      [0.59, 0.44],
    ],
  ]);
  assert.ok(Math.abs(height - 3.3) < 0.001 && width < 2.5);
  assert.ok(surface(0, 0.43).z > 0.4);
  assert.ok(surface(0, 1.1).z < surface(0, -0.5).z * 0.6);
  assert.equal(surface(0.88, 1.1), null);
  const separate = makePattern([circle(0.2, 0.5, 0.18), circle(0.8, 0.5, 0.18)]);
  assert.equal(separate.surface(0, 0), null);
  assert.ok(separate.surface(-0.9, 0).z > 0 && separate.surface(0.9, 0).z > 0);
});

test('crossings produce a closed mesh with opposite winding and separate grooming UVs', () => {
  const pattern = makePattern([
    [
      [0, 0],
      [1, 1],
      [0, 1],
      [1, 0],
    ],
  ]);
  const { geometry, frontCount, surface } = pattern;
  const { position, normal, uv } = geometry.attributes;
  assert.equal(position.count, 2 * frontCount);
  const edges = new Map();
  // The seam has separate UVs for the two sides but coincident vertices.
  function weld(i) {
    return position.getZ(i) === 0 ? i % frontCount : i;
  }
  for (let i = 0; i < frontCount; i++) {
    const j = i + frontCount;
    assert.equal(position.getX(i), position.getX(j));
    assert.equal(position.getY(i), position.getY(j));
    assert.equal(position.getZ(i), -position.getZ(j));
    assert.ok(uv.getX(i) < 0.49 && uv.getX(j) > 0.51);
    assert.ok(normal.getZ(i) >= 0 && normal.getZ(j) <= 0);
    assert.ok(Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1) < 1e-5);
  }
  const idx = geometry.index.array;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2];
    const dx = position.getX(b) - position.getX(a),
      dy = position.getY(b) - position.getY(a);
    const area = dx * (position.getY(c) - position.getY(a)) - dy * (position.getX(c) - position.getX(a));
    assert.ok(a < frontCount ? area > 0 : area < 0);
    for (let k = 0; k < 3; k++) {
      const from = weld(idx[i + k]),
        to = weld(idx[i + ((k + 1) % 3)]);
      const key = Math.min(from, to) * position.count + Math.max(from, to);
      edges.set(key, (edges.get(key) ?? 0) + 1);
    }
    // Surface anchors interpolate the same triangle as WebGL.
    if (a < frontCount && i % 99 === 0) {
      const mean = (axis) =>
        (position.getComponent(a, axis) + position.getComponent(b, axis) + position.getComponent(c, axis)) /
        3;
      const hit = surface(mean(0), mean(1));
      assert.ok(Math.abs(hit.z - mean(2)) < 1e-5);
      assert.ok(Math.abs(hit.normal.length() - 1) < 1e-6);
    }
  }
  for (const count of edges.values()) assert.equal(count, 2);
});

test('empty paths and malformed coordinates fail with a drawing hint', () => {
  for (const outline of [
    [],
    [[], [[0.2, 0.8]]],
    [
      [
        [0, 0],
        [0.5, 0.5],
        [1, 1],
      ],
    ],
    [
      [
        [0, 0],
        [NaN, 0.5],
        [1, 1],
      ],
    ],
    [
      [
        [0, 0],
        [1.1, 0.4],
        [0, 1],
      ],
    ],
    [[[0, 0], null, [1, 1]]],
  ])
    assert.throws(() => makePattern(outline), /outline/);
});
