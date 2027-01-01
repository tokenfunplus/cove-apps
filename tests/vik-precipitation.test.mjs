import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Scene, PerspectiveCamera } from '../apps/cove/vik/versions/1.0.0/package/three.js';
import { precipitation } from '../apps/cove/vik/versions/1.0.0/package/precipitation.js';
import { hearths } from '../apps/cove/vik/versions/1.0.0/package/hearths.js';

function fixture() {
  const scene = new Scene();
  const camera = new PerspectiveCamera();
  const weather = precipitation(scene, () => -5, {}, camera);
  const group = scene.children[0];
  const p = { climate: { rain: 1, snow: 0, wind: 0.34, night: 0, flash: 0, storm: 0 } };
  const hit = group.children[0].geometry.getAttribute('hit');
  const tick = () => weather(p, 1 / 60, 4);
  return { camera, group, p, hit, tick };
}
test('rain and spray stop underground and beneath the lake, snow has no splash pass', () => {
  const { camera, group, p, hit, tick } = fixture();
  camera.position.set(49, 5, -71);
  tick();
  assert.ok(group.visible && group.children.every((g) => g.visible));
  const initial = hit.version;
  tick();
  assert.equal(hit.version, initial);
  p.climate.rain = 0;
  p.climate.snow = 1;
  tick();
  assert.equal(group.children.filter((g) => g.visible).length, 1);
  p.inVault = true;
  tick();
  assert.equal(group.visible, false);
  p.inVault = false;
  p.depth = 4;
  camera.position.y = -2;
  tick();
  assert.equal(group.visible, false);
  p.depth = 0;
  p.climate.snow = 0;
  camera.position.y = 3;
  tick();
  assert.equal(group.visible, false);
});
test('storm impact points stay fixed while the camera moves, with rain shadows under shelters', () => {
  const { camera, hit, tick } = fixture();
  camera.position.set(49, 5, -71);
  tick();
  const first = hit.array.slice();
  camera.position.x += 1.75;
  tick();
  let unchanged = 0,
    water = 0;
  for (let i = 0; i < hit.count; i++) {
    if (hit.getX(i) === first[i * 4]) unchanged++;
    if (hit.getW(i) === 1) {
      water++;
      assert.equal(hit.getY(i), 0);
    }
  }
  assert.ok(unchanged > hit.count * 0.9 && unchanged < hit.count);
  assert.ok(water > hit.count * 0.6);
  for (const { x, z } of [hearths[0], hearths.find((h) => h.tent)]) {
    camera.position.set(x, 5, z);
    tick();
    let covered = 0;
    for (let i = 0; i < hit.count; i++)
      if (Math.hypot(hit.getX(i) - x, hit.getZ(i) - z) < 1.17) {
        assert.equal(hit.getW(i), -1);
        covered++;
      }
    assert.ok(covered);
  }
});
