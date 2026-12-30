import assert from 'node:assert/strict';
import test from 'node:test';
import { Scene } from '../apps/cove/vale/versions/0.1.17/package/three.js';
import { spells } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { makeBodies, hasBody } from '../apps/cove/vale/versions/0.1.17/package/spell-bodies.js';
import { spellDuration } from '../apps/cove/vale/versions/0.1.17/package/spells-fx.js';

function event(effect, radius = 4) {
  return Object.freeze({
    kind: 'spell',
    effect,
    color: '#fff0a6',
    start: 3,
    duration: spellDuration(effect),
    x: 8,
    z: 7,
    radius,
  });
}
function snapshot(scene) {
  return scene.children.filter((m) => m.isInstancedMesh && m.visible).map((mesh) => {
    assert.ok(mesh.count > 0 && mesh.count <= mesh.instanceMatrix.count);
    const transforms = mesh.instanceMatrix.array.slice(0, mesh.count * 16);
    assert.ok(transforms.every(Number.isFinite));
    return transforms;
  });
}

test('Spell props keep finite transforms and release their lights and meshes', () => {
  const scene = new Scene();
  const paint = makeBodies(scene, 0.743);
  for (const { effect, radius } of spells.flat()) {
    const f = event(effect, radius);
    for (let i = 0; i < 12; i++) {
      paint([f], f.start + (f.duration * i) / 12);
      snapshot(scene);
    }
    assert.ok(hasBody(f), effect);
  }
  paint([], 5);
  assert.deepEqual(snapshot(scene), []);
  assert.ok(scene.children.filter((m) => m.isLight).every((m) => m.intensity === 0));
  paint.dispose();
  assert.equal(scene.children.length, 0);
});

test('Replaying a cast after peak load restores the same pose without stale instances', () => {
  const scene = new Scene();
  const paint = makeBodies(scene, 0.743, true);
  const casts = ['judgment', 'whirlwind', 'starfall', 'maelstrom', 'polarstorm', 'skyspikes', 'cleave'].map(
    (effect) => event(effect),
  );
  for (const f of casts) {
    paint([f], 3.45);
    const pose = snapshot(scene);
    assert.ok(pose.length, f.effect);
    paint(Array(12).fill(casts).flat(), 3.85);
    snapshot(scene);
    paint([f], 3.45);
    assert.deepEqual(snapshot(scene), pose);
    paint([f], f.start + f.duration + 1);
    assert.deepEqual(snapshot(scene), []);
  }
  paint.dispose();
});
