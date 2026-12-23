import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../apps/cove/fluff-factory/versions/0.9.0/package/three.js';
import { createLife } from '../../apps/cove/fluff-factory/versions/0.9.0/package/life.js';
import { Motion } from '../../apps/cove/fluff-factory/versions/0.9.0/package/motion.js';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { makeSewn, disposeObject } from '../../apps/cove/fluff-factory/versions/0.9.0/package/sewn.js';
import { personalities } from '../../apps/cove/fluff-factory/versions/0.9.0/package/registry.js';

function drawing() {
  const toy = makeSewn(
    makePattern([examplePath('cat')]),
    [
      { kind: 'eye', x: -0.36, y: 0.18, angle: 12, scale: 1.1 },
      { kind: 'button', x: 0.36, y: 0.18, scale: 0.93 },
    ],
    { fibers: 120 }
  );
  const motion = new Motion(toy.shape);
  const life = createLife(toy);
  const draw = (time, enabled = true, reduced = false) => {
    toy.pose(motion, 0.2, 70);
    const animating = life.apply(time, motion, enabled, reduced);
    toy.root.updateMatrixWorld(true);
    return animating;
  };
  return { toy, motion, life, draw };
}

test('the sewn-on eyelid closes, but a button stays rigid and static views keep the original face', () => {
  const { toy, life, draw } = drawing();
  draw(0);
  const [eye, button] = toy.attachments;
  const [bead, lid] = eye.children;
  const baseline = bead.matrixWorld.clone();
  const buttonMatrix = button.matrix.clone();
  life.look(1, 1);
  assert.ok(draw(16));
  assert.ok(bead.position.x > 0 && bead.position.y > 0);
  life.react('sleep', 0, 20);
  assert.equal(draw(1050), false);
  assert.ok(!bead.visible && lid.visible);
  assert.deepEqual(button.matrix, buttonMatrix);
  assert.equal(draw(1090, false), false);
  assert.ok(bead.visible && !lid.visible);
  assert.deepEqual(bead.matrixWorld, baseline);
  assert.equal(draw(1100, true, true), false);
  assert.ok(lid.visible);
  life.react('wake', 0, 1100);
  assert.equal(draw(1130, true, true), false);
  assert.deepEqual(bead.matrixWorld, baseline);
  assert.ok(bead.visible);
  disposeObject(toy.root);
});

test('each personality moves differently while keeping the shell above the mat and the solver untouched', () => {
  const { toy, motion, life, draw } = drawing();
  const poses = new Set();
  const original = motion.position.clone();
  const lowest = new T.Vector3();
  const body = toy.parts[0],
    pts = body.geometry.attributes.position;
  for (const persona of personalities.keys()) {
    life.react('poke', persona, 0);
    assert.ok(draw(305));
    const pose = toy.root.matrix.clone();
    poses.add(pose.toArray().join(','));
    draw(305);
    assert.deepEqual(toy.root.matrix, pose);
    let floor = Infinity;
    for (let i = 0; i < pts.count; i++) {
      floor = Math.min(floor, lowest.fromBufferAttribute(pts, i).applyMatrix4(body.matrixWorld).y);
    }
    assert.ok(floor >= -0.005, 'Clipped the desk at ' + floor);
    assert.deepEqual(motion.position, original);
    assert.equal(draw(1600), false);
  }
  assert.equal(poses.size, personalities.length);
  motion.grab(motion.position.clone());
  life.react('lift', 5, 2000);
  draw(2340);
  assert.deepEqual(toy.root.position, motion.position);
  assert.deepEqual(toy.root.scale, motion.scale);
  disposeObject(toy.root);
});

test('replacing the pinned eyes while editing still permits an idle blink', () => {
  const { toy, life, draw } = drawing();
  draw(0);
  toy.dress([]);
  draw(200, false);
  toy.dress([{ kind: 'eye', x: 0.23, y: 0.22, scale: 1 }]);
  draw(400);
  assert.ok(draw(2800));
  draw(2890);
  assert.ok(toy.attachments[0].children[1].visible);
  assert.equal(draw(3100), false);
  assert.ok(toy.attachments[0].children[0].visible);
  for (const action of ['wash', 'dry', 'drop', 'celebrate', 'brush']) {
    life.react(action, 2, 3100);
    assert.ok(draw(3400));
    assert.equal(draw(4700), false);
  }
  disposeObject(toy.root);
});
