import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../apps/cove/fluff-factory/versions/0.9.0/package/three.js';
import { plush, clothControls } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pile.js';
import { makeSewn, disposeObject } from '../../apps/cove/fluff-factory/versions/0.9.0/package/sewn.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';

function surface(nap, u, v = 0.5) {
  const { data, width, height } = nap.washMap.value.image;
  const i = 2 * (Math.floor(u * width) + width * Math.floor(v * height));
  return [data[i], data[i + 1]];
}

test('wetness and foam follow the painted panel and leave the existing comb marks alone', () => {
  const toy = makeSewn(makePattern([examplePath('bunny')]), [], { fibers: 50 });
  const body = toy.parts[0];
  const { nap, radius } = body.userData;
  const hit = new T.Vector2(0.25, 0.5);
  nap.paint(hit, new T.Vector3(), new T.Vector3(0.1, 0, 0), new T.Vector3(0, 0, 1), radius);
  const marks = nap.data.slice();
  assert.ok(marks.some(Boolean));
  nap.finishWash('dry');
  assert.equal(nap.washMap.value, null);
  nap.wash(hit, radius, 'water');
  assert.deepEqual(surface(nap, 0.25), [255, 0]);
  assert.deepEqual(surface(nap, 0.25, 0.95), [0, 0]);
  assert.ok(nap.washMap.value.image.data.some((x) => x > 0 && x < 255));
  nap.wash(hit, radius, 'soap');
  assert.deepEqual(surface(nap, 0.25), [255, 255]);
  nap.wash(new T.Vector2(0.48, 0.5), radius, 'soap');
  assert.deepEqual(surface(nap, 0.51), [0, 0]);
  nap.wash(hit, radius, 'rinse');
  assert.deepEqual(surface(nap, 0.25), [255, 0]);
  assert.deepEqual(surface(nap, 0.48), [255, 255]);
  nap.wash(hit, radius, 'dry');
  assert.deepEqual(surface(nap, 0.25), [0, 0]);
  assert.deepEqual(surface(nap, 0.48), [255, 255]);

  const map = nap.washMap.value;
  for (const [tool, expected] of [
    ['water', [255, 0]],
    ['soap', [255, 255]],
    ['rinse', [255, 0]],
    ['dry', [0, 0]],
  ]) {
    nap.finishWash(tool);
    assert.equal(nap.washMap.value, map);
    assert.equal(nap.washing.value, tool !== 'dry');
    assert.deepEqual(surface(nap, 0.25), expected);
    assert.deepEqual(surface(nap, 0.75), expected);
    assert.deepEqual(nap.data, marks);
  }
  let disposed = 0;
  map.addEventListener('dispose', () => disposed++);
  disposeObject(toy.root);
  assert.equal(disposed, 1);
});

test('rounded parts wrap wash strokes individually and share a world-space dryer', () => {
  const root = new T.Group();
  const controls = clothControls();
  const shape = (u, v) => ({ position: new T.Vector3().setFromSphericalCoords(1, Math.PI / 2 - v, u) });
  const parts = ['face', 'tummy'].map((name) =>
    plush(root, controls, { name, shape, count: 50, width: 8, height: 8 })
  );
  const face = parts[0];
  const { nap, radius } = face.userData;
  nap.wash(new T.Vector2(0.99, 0.5), radius, 'soap');
  assert.deepEqual(surface(nap, 0.01), [255, 255]);
  assert.deepEqual(surface(nap, 0.5), [0, 0]);
  for (const part of parts) {
    const local = part.userData.nap;
    assert.equal(local.washing.value, part === face);
    for (const mesh of [part, part.children[0]]) {
      const { uniforms } = mesh.material;
      assert.equal(uniforms.washMap, local.washMap);
      assert.equal(uniforms.washing, local.washing);
      for (const field of ['airAt', 'airDir', 'airPower', 'airTime']) {
        assert.equal(uniforms[field], controls[field]);
      }
    }
  }
  disposeObject(root);
});
