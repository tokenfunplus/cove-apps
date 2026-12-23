import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../apps/cove/fluff-factory/versions/0.9.0/package/three.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { makeSewn, disposeObject } from '../../apps/cove/fluff-factory/versions/0.9.0/package/sewn.js';
import { Motion } from '../../apps/cove/fluff-factory/versions/0.9.0/package/motion.js';
import { packShelf, readShelf, capacity, pinLimit } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';

const eye = { kind: 'eye', x: 0.31, y: 0.12, scale: 1 };
const defaultToy = { color: '#fff2de', stuffing: 71, name: 'Mochi', fluffy: true, sound: false };

test('a reshaped toy retains its print, secondary color and angled accessories', () => {
  const handmade = {
    ...defaultToy,
    strokes: [examplePath('bunny')],
    print: 'dots',
    accent: '#cf9867',
    features: [{ kind: 'bow', x: 0.35, y: -0.22, scale: 1.35, angle: -15 }],
  };
  const saved = packShelf([defaultToy, handmade], 1, false);
  assert.deepEqual(readShelf(JSON.parse(JSON.stringify(saved))).toys[1], handmade);
  const toy = makeSewn(makePattern(handmade.strokes), handmade.features, { fibers: 120 });
  const start = toy.attachments[0].quaternion.clone();
  toy.dress([{ ...handmade.features[0], angle: 0 }]);
  assert.ok(Math.abs(start.angleTo(toy.attachments[0].quaternion) - Math.PI / 12) < 1e-6);
  disposeObject(toy.root);
});

test('existing bunny preferences survive the move to a toy box', () => {
  const { toys, active } = readShelf(defaultToy);
  assert.deepEqual(toys, [defaultToy]);
  assert.equal(active, 0);
});

test('a full toy box round-trips inside the encoded SQL row limit', () => {
  const path = Array.from({ length: 3000 }, (_, i) => [i / 10000, 1]);
  const custom = {
    ...defaultToy,
    strokes: [path],
    features: Array(pinLimit).fill({ ...eye, x: 1 / 3, y: 1 / 7 }),
  };
  const toys = [defaultToy, ...Array(capacity).fill(custom)];
  const serialized = packShelf(toys, capacity, false);
  const bytes = Buffer.byteLength(JSON.stringify([{ body: JSON.stringify(serialized) }]));
  assert.ok(bytes < 256 * 1024);
  const restored = readShelf(serialized);
  assert.deepEqual(restored.toys, toys);
  assert.equal(restored.active, capacity);
});

test('all patterns accept a pin at the broadest point and settle on their own outline', () => {
  for (const kind of ['heart', 'star', 'cat', 'bean']) {
    const pattern = makePattern([examplePath(kind)]);
    const [x, y] = pattern.anchor;
    const toy = makeSewn(pattern, [{ ...eye, x, y }]);
    const motion = new Motion(toy.shape);
    const pin = toy.attachments[0];
    assert.ok(pin.visible);
    for (const stuffing of [0, 25, 70, 100]) {
      toy.pose(motion, 0.3, stuffing);
      const point = new T.Vector3(x, y, pattern.surface(x, y).z).multiply(toy.parts[0].scale);
      assert.ok(pin.position.distanceTo(point) < 1e-6);
      assert.equal(pin.scale.z, 1);
    }
    motion.drop();
    for (let i = 0; i < 250; i++) {
      motion.step(1 / 60, 70, 0.3);
      assert.ok(motion.position.y >= motion.floor(0.3) - 1e-5);
    }
    assert.ok(Math.abs(motion.position.y - pattern.height / 2) < 1e-5);
    disposeObject(toy.root);
  }
});

test('brushing at a front seam keeps the back clean and survives changing the face', () => {
  const toy = makeSewn(makePattern([examplePath('cat')]), [eye]);
  const mesh = toy.parts[0];
  const { nap, radius } = mesh.userData;
  nap.paint(
    new T.Vector2(0.48, 0.5),
    new T.Vector3(),
    new T.Vector3(0.1, 0, 0),
    new T.Vector3(0, 0, 1),
    radius
  );
  const marked = nap.data.slice();
  assert.ok(marked.some((x) => x > 0));
  for (let i = 3; i < marked.length; i += 4) if ((i / 4) % 128 >= 64) assert.equal(marked[i], 0);
  toy.dress([{ kind: 'nose', x: 0, y: 0, scale: 1.3 }]);
  assert.deepEqual(nap.data, marked);
  toy.resetNap();
  assert.ok(nap.data.every((v) => !v));
  disposeObject(toy.root);
});
