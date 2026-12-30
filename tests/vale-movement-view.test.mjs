import test from 'node:test';
import assert from 'node:assert/strict';
import { command, createGame, step, tickRate } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { createMovementView } from '../apps/cove/vale/versions/0.1.17/package/movement-view.js';

function lanePush() {
  const game = createGame({ mode: 'lanes', brawl: true, map: 'cinder', hero: 3, difficulty: 0 });
  const hero = game.entities.find((e) => e.kind === 'hero' && !e.team && !e.companion);
  assert.equal(command(game, [hero.id], 'attackMove', game.lanes.paths[1][1]), null);
  return { game, hero };
}

test('Orsa advances smoothly with her escorts on the Cinder middle lane at variable refresh rates', () => {
  for (const fps of [24, 30, 60, 90, 120, 144]) {
    const { game, hero } = lanePush();
    const motion = createMovementView();
    let last;
    for (let i = 0; i < fps; i++) {
      step(game, 1 / fps, motion.capture);
      const time = motion.present(game);
      const { x, z } = motion.position(hero);
      if (last && time > 0.16) {
        const distance = Math.hypot(x - last.x, z - last.z);
        assert.ok(Math.abs(distance - hero.speed / fps) < 1e-7, fps + ' Hz at ' + time + 's');
      }
      last = { x, z };
    }
  }
});

test('Sampling the last tick of a slow frame does not change combat state or save data', () => {
  const { game } = lanePush();
  const other = structuredClone(game);
  const motion = createMovementView();
  for (const interval of [0.015, 0.17, 0.4, 0.0005, 1.22, 0.07]) {
    step(game, interval, motion.capture);
    motion.present(game);
    for (const e of game.entities) motion.position(e);
    step(other, interval);
    assert.deepEqual(game, other);
  }
});

test('A teleport, respawn or loaded match is never interpolated from a previous location', () => {
  const { game, hero } = lanePush();
  const motion = createMovementView();
  step(game, 1.5 / tickRate, motion.capture);
  motion.present(game);
  assert.notEqual(motion.position(hero).x, hero.x);
  const revived = { ...hero };
  assert.equal(motion.position(revived), revived);
  hero.x += 6;
  assert.equal(motion.position(hero), hero);
  const restored = structuredClone(game);
  const unit = restored.entities.find((e) => e.id === hero.id);
  motion.present(restored);
  assert.equal(motion.position(unit), unit);
});
