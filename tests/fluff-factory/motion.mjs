import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../apps/cove/fluff-factory/versions/0.9.0/package/three.js';
import { Motion } from '../../apps/cove/fluff-factory/versions/0.9.0/package/motion.js';

const up = new T.Vector3(0, 1, 0);

function expectRest(m) {
  assert.equal(m.grabbing, false);
  assert.equal(m.position.y, 1.55);
  assert.equal(m.position.z, 0);
  assert.equal(m.rotation.x, 0);
  assert.equal(m.rotation.z, 0);
  assert.deepEqual(m.scale.toArray(), [1, 1, 1]);
  for (const e of m.ears) assert.equal(e.length(), 0);
}

function settle(m, fill, yaw) {
  for (let i = 0; i < 240; i++) {
    if (!m.step(1 / 60, fill, yaw)) return expectRest(m);
  }
  assert.fail('Did not settle in four seconds');
}

test('the selected ear tuft stays in the grip across yaw, fill and flex', () => {
  for (const yaw of [0, 0.72, -1.25, Math.PI]) {
    for (const fill of [25, 70, 100]) {
      for (const ear of [0, 1]) {
        const m = new Motion();
        assert.equal(m.step(1 / 60, fill, yaw), false);
        const pivot = new T.Vector3(ear - 0.5, 1.06 + (0.087 * (fill - 70)) / 55, 0);
        const tuft = ear ? new T.Vector3(1.12, 0.015, 0.28) : new T.Vector3(-0.3, 1.16, -0.095);
        const point = () =>
          tuft
            .clone()
            .applyEuler(new T.Euler(m.ears[ear].y, 0, m.ears[ear].x))
            .add(pivot)
            .applyAxisAngle(up, yaw)
            .multiply(m.scale)
            .applyEuler(m.rotation)
            .add(m.position);
        const hit = point();
        m.grab(hit, ear, yaw);
        const target = hit.clone().add(new T.Vector3(0.12, 0.94, 0));
        m.drag(target);
        for (let i = 0; i < 70; i++) m.step(1 / 60, fill, yaw);
        assert.ok(point().distanceTo(target) < 0.001);
        assert.ok(m.position.y > 1.77);
        assert.ok(Math.abs(m.ears[ear].x) > 0.09);
        assert.ok(m.scale.y > 1);
        m.release();
        settle(m, fill, yaw);
      }
    }
  }
});

test('loose stuffing compresses more and bounces less on the desk', () => {
  function drop(fill, fps) {
    const m = new Motion();
    m.drop();
    let minY = 1,
      bounce = 0,
      peak = 0,
      bending = 0;
    for (let i = 0; i < 3 * fps; i++) {
      if (!m.step(1 / fps, fill)) break;
      minY = Math.min(minY, m.scale.y);
      peak = Math.max(peak, m.position.y);
      bending = Math.max(bending, Math.abs(m.ears[1].x - m.ears[0].x));
      assert.ok(m.position.y >= m.floor(0) - 0.000001);
      if (minY < 0.99) bounce = Math.max(bounce, m.position.y - m.floor(0));
    }
    expectRest(m);
    assert.ok(peak > 2.5 && peak <= 2.75);
    assert.ok(bending > 0.2);
    return { minY, bounce };
  }
  for (const fps of [24, 60, 120]) {
    const loose = drop(25, fps);
    const packed = drop(100, fps);
    assert.ok(loose.minY < packed.minY - 0.02);
    assert.ok(packed.bounce > loose.bounce + 0.02);
  }
});

test('a moving grab carries momentum on release and respects the mat bounds', () => {
  const m = new Motion();
  m.setBounds(0.83, 2.48);
  m.grab(new T.Vector3(0, 1.8, 0.67));
  m.drag(new T.Vector3(0.36, 2.48, 0.67));
  m.step(0.061);
  const x = m.position.x;
  m.release();
  m.step(0.04);
  assert.ok(m.position.x > x + 0.03);
  for (const step of [0, 0.017, 72, 0.033, 0.083]) {
    m.step(step);
    assert.ok(Math.abs(m.position.x) <= 0.83 && m.position.y <= 2.48);
  }
  settle(m);
  m.grab(m.position.clone());
  m.drag(new T.Vector3(-100, 100, 0));
  m.step(0.09);
  assert.equal(m.position.x, -0.83);
  assert.equal(m.position.y, 2.48);
  m.reset();
  assert.equal(m.position.x, 0);
  expectRest(m);
});

test('downward force compresses against the floor and resets on release', () => {
  const m = new Motion();
  m.grab(new T.Vector3(0, 2.76, 0.2));
  m.drag(new T.Vector3(0, 2.23, 0.2));
  for (let n = 0; n < 30; n++) m.step(1 / 60);
  assert.ok(m.scale.y < 0.86 && m.scale.x > 1);
  assert.ok(Math.abs(m.position.y - m.floor(0)) < 0.001);
  m.release();
  settle(m);
});

test('inspection measures the first rebound relative to the launch height', async () => {
  const { DropTest } = await import('../../apps/cove/fluff-factory/versions/0.9.0/package/slip.js');
  const m = new Motion();
  const result = new DropTest();
  m.setBounds(0.8, 2.68);
  m.drop();
  for (let i = 0; i < 60; i++) m.step(1 / 60, 70, 0, result);
  assert.equal(result.finished, true);
  assert.ok(result.compression > 0.095 && result.compression < 0.105);
  assert.ok(result.rebound > 0.026 && result.rebound < 0.033);
  assert.ok(result.peak > 0.96 && result.peak < 1);
});
