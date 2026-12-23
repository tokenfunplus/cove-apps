import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../apps/cove/fluff-factory/versions/0.9.0/package/three.js';
import { makePrize } from '../../apps/cove/fluff-factory/versions/0.9.0/package/crane-toys.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { makeLitter } from '../../apps/cove/fluff-factory/versions/0.9.0/package/litter.js';

function span(balls, key) {
  return Math.max(...balls.map((b) => b[key] + b.r)) - Math.min(...balls.map((b) => b[key] - b.r));
}

test('contact points follow thin and wide patterns and stuffing affects mass and depth', () => {
  const cat = { color: '#fff2de', strokes: [examplePath('cat')] };
  const low = makePrize({ ...cat, stuffing: 25 });
  const high = makePrize({ ...cat, stuffing: 100 });
  const ribbon = makePrize({
    ...cat,
    strokes: [
      [
        [0.05, 0.05],
        [0.1, 0.05],
        [0.1, 0.9],
        [0.05, 0.9],
      ],
    ],
  });
  for (const model of [low, high, ribbon]) {
    assert.ok(model.balls.length >= 6 && model.balls.length <= 15);
    assert.ok(model.balls.every((b) => b.r > 0 && Object.values(b).every(Number.isFinite)));
    assert.ok(model.mass > 0);
  }
  assert.ok(span(ribbon.balls, 'x') < 0.25);
  assert.ok(span(ribbon.balls, 'y') > 1.6);
  assert.ok(span(high.balls, 'x') > 1.5);
  assert.ok(span(high.balls, 'z') > span(low.balls, 'z') * 2);
  assert.ok(high.mass > low.mass && high.mass > ribbon.mass);
  for (const prize of [low, high, ribbon]) prize.dispose();
});

test('a blind box prize keeps its pattern, fabric and pins through grip, impact and disposal', () => {
  const strokes = [examplePath('bunny')];
  const pattern = makePattern(strokes);
  const toy = makeLitter({ strokes }, pattern, () => 0.36)[1];
  pattern.geometry.dispose();
  const saved = structuredClone(toy);
  const prize = makePrize(toy);
  const root = prize.root;
  const scene = new T.Scene();
  scene.add(root);
  const cloth = root.getObjectByName('fabric');
  const hair = cloth.children[0];
  assert.ok(hair.geometry.instanceCount > 10000 && hair.geometry.instanceCount < 30000);
  assert.equal(hair.material.defines.MINIATURE, 1);
  assert.equal(hair.material.uniforms.shag.value, Number(toy.fluffy));
  assert.deepEqual(
    cloth.parent.children.slice(1).map((o) => o.userData.kind),
    toy.features.map((f) => f.kind)
  );
  const p = new T.Vector3(1, 2, 3),
    q = new T.Quaternion().setFromEuler(new T.Euler(-1.4, 0.15, 0.3)),
    v = new T.Vector3(0.2, 0.5, 0.2);
  const state = { p, q, v };
  const unchanged = [...p, ...q, ...v];
  const size = (modifiers) => {
    prize.pose({ ...state, ...modifiers });
    root.updateMatrixWorld(true);
    return new T.Box3()
      .setFromBufferAttribute(cloth.geometry.attributes.position)
      .applyMatrix4(cloth.matrixWorld)
      .getSize(new T.Vector3());
  };
  const normal = size({});
  const held = size({ grip: 1 });
  const landed = size({ squish: 1 });
  assert.ok(held.x < normal.x && held.z < normal.z);
  assert.ok(landed.y < normal.y && landed.x > normal.x);
  assert.ok(size({}).equals(normal));
  assert.ok(root.position.equals(p) && root.quaternion.equals(q));
  assert.deepEqual([...p, ...q, ...v], unchanged);
  let disposed = 0;
  for (const resource of [
    cloth.geometry,
    cloth.material,
    hair.geometry,
    hair.material,
    hair.material.uniforms.nap.value,
    hair.material.uniforms.trimMap.value,
  ])
    resource.addEventListener('dispose', () => disposed++);
  prize.dispose();
  assert.equal(disposed, 6);
  assert.equal(scene.children.length, 0);
  assert.deepEqual(toy, saved);
});
