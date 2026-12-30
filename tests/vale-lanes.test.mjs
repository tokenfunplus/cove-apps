import { createLanes } from '../apps/cove/vale/versions/0.1.17/package/lanes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, command, step, eliteKinds } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import {
  W,
  H,
  starts,
  riverX,
  bridges,
  walkable,
  shops,
} from '../apps/cove/vale/versions/0.1.17/package/map.js';

const game = (overrides = {}) => createGame({ mode: 'lanes', ...overrides });
const byTeam = (g, team, kind) => g.entities.filter((e) => e.hp > 0 && e.team === team && e.kind === kind);
const hero = (g, team = 0) => byTeam(g, team, 'hero')[0];
const copy = (g) => JSON.parse(JSON.stringify(g));
const pos = (p) => [p.x, p.z];
const lanes = [0, 1, 2];
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);

for (const map of ['vale', 'reach', 'frost', 'cinder']) {
  test(
    map + ' has three symmetric routes and six towers. Each unopposed wave reaches its own target',
    () => {
      const g = game({ map });
      assert.equal(g.mode, 'lanes');
      assert.equal(g.map, map);
      const { paths, towers } = g.lanes;
      assert.deepEqual(towers, [3, 3]);
      assert.equal(paths.length, 3);
      const crossing = [bridges[0], bridges[Math.floor(bridges.length / 2)], bridges.at(-1)];
      for (const i of lanes) {
        assert.deepEqual(pos(paths[i][0]), pos(starts[0]));
        assert.deepEqual(pos(paths[i].at(-1)), pos(starts[1]));
        assert.ok(paths[i].some((p) => p.z === crossing[i] && p.x === riverX(p.z)));
        paths[i].forEach((p, k) => {
          const q = paths[2 - i].at(-1 - k);
          assert.ok(walkable(p.x, p.z, 0.4));
          assert.ok(Math.abs(p.x + q.x - W) + Math.abs(p.z + q.z - H) < 1e-5);
        });
        const a = byTeam(g, 0, 'tower').find((t) => t.lane === i);
        const b = byTeam(g, 1, 'tower').find((t) => t.lane === 2 - i);
        assert.ok(walkable(a.x, a.z, a.r) && walkable(b.x, b.z, b.r));
        assert.equal(a.x + b.x, W);
        assert.equal(a.z + b.z, H);
        assert.ok(shops.every((p) => distance(a, p) > 5));
      }
      assert.equal(
        g.entities.some((e) => ['mine', 'worker', 'barracks'].includes(e.kind)),
        false,
      );
      g.lanes.ai.next = 999;
      for (const team of [0, 1]) hero(g, team).order = 'hold';
      step(g, 2.9);
      assert.equal(g.lanes.wave, 0);
      step(g, 0.1);
      assert.equal(g.lanes.wave, 1);
      const wave = g.entities.filter((e) => e.wave);
      assert.equal(wave.length, 18);
      for (const team of [0, 1])
        for (const lane of lanes)
          assert.equal(wave.filter((e) => e.lane === lane && e.team === team).length, 3);
      g.lanes.next = 999;
      // Remove only the defending wave. Lane troops must cross the assigned
      // bridge without stopping to chase wolves or razing a different lane.
      for (const u of wave) if (u.team) u.hp = 0;
      const camps = g.entities.filter((e) => e.camp != null);
      step(g, 43);
      assert.ok(byTeam(g, 1, 'tower').every((t) => t.hp < t.maxHp));
      assert.ok(camps.every((e) => e.hp === e.maxHp));
    },
  );
}

test('hero-only orders, supplies, shopping and saves remain consistent across active maps', () => {
  const g = game({ map: 'frost' });
  step(g, 3);
  const h = hero(g),
    m = g.entities.find((e) => e.wave && e.team === 0);
  assert.ok(command(g, [m.id], 'move', starts[1]));
  assert.ok(command(g, [h.id], 'build', { kind: 'tower', x: 30, z: 40 }));
  assert.ok(command(g, [byTeam(g, 0, 'keep')[0].id], 'train', 'worker'));
  assert.equal(command(g, [m.id, h.id], 'hold'), null);
  assert.equal(h.order, 'hold');
  assert.equal(m.order, 'attackMove');
  Object.assign(h, shops[0]);
  const gold = g.sides[0].gold;
  assert.equal(command(g, [h.id], 'buyItem', 'ring'), null);
  step(g, 5);
  assert.equal(g.sides[0].gold, gold - 130 + 12);
  assert.equal(h.xp, 9);
  const b = copy(g);
  step(g, 22);
  game({ map: 'vale' });
  step(b, 5);
  step(b, 17);
  assert.deepEqual(g.lanes, b.lanes);
  assert.deepEqual(copy(g.entities), copy(b.entities));
  assert.deepEqual(g.sides, b.sides);
});

test('hero damage needs an escort and taking any one tower opens the keep', () => {
  const g = game();
  g.lanes.ai.next = 999;
  step(g, 3);
  const heroUnit = hero(g),
    keep = byTeam(g, 1, 'keep')[0],
    tower = byTeam(g, 1, 'tower')[0];
  const escort = g.entities.find((e) => e.wave && e.team === 0);
  for (const e of g.entities)
    if (e !== heroUnit) {
      if (e.speed) e.stun = 999;
      else e.damage = 0;
    }
  function hit(t) {
    Object.assign(heroUnit, { x: t.x - t.r - heroUnit.r - 0.1, z: t.z, attackTime: -100, damage: 80 });
    assert.equal(command(g, [heroUnit.id], 'target', t.id), null);
    const hp = t.hp;
    step(g, 0.5);
    return hp - t.hp;
  }
  assert.equal(hit(keep), 0);
  assert.equal(hit(tower), 20);
  Object.assign(escort, { x: tower.x + 4, z: tower.z });
  assert.equal(hit(tower), 80);
  tower.hp = 80;
  const gold = g.sides[0].gold;
  hit(tower);
  assert.deepEqual(g.lanes.towers, [3, 2]);
  assert.equal(g.lanes.stats[0].towers, 1);
  assert.equal(g.sides[0].gold, gold + 85);
  assert.equal(hit(keep), 20);
  Object.assign(escort, { x: keep.x + 4, z: keep.z });
  keep.hp = 80;
  hit(keep);
  assert.equal(g.winner, 0);
});

test('resting near home restores both resources and deaths retain carried equipment', () => {
  const g = game({ difficulty: 0 });
  const h = hero(g);
  g.lanes.ai.next = g.lanes.next = 999;
  h.order = 'hold';
  h.hp = 100;
  h.mana = 0;
  step(g, 3);
  assert.ok(h.hp > 200 && h.mana > 45);
  Object.assign(h, shops[0]);
  assert.equal(command(g, [h.id], 'buyItem', 'ring'), null);
  const tower = byTeam(g, 1, 'tower')[0];
  Object.assign(h, { x: tower.x - 3, z: tower.z, hp: 2, stun: 30 });
  step(g, 1.2);
  assert.equal(hero(g), undefined);
  assert.ok(g.sides[0].respawn > 5 && g.sides[0].respawn < 7);
  assert.equal(g.lanes.stats[1].heroKills, 1);
  assert.equal(g.lanes.stats[1].gold, 60);
  step(g, 7);
  assert.notEqual(hero(g).id, h.id);
  assert.ok(distance(hero(g), starts[0]) < 8);
  assert.equal(hero(g).maxHp, h.maxHp);
  assert.ok(g.sides[0].inventory.includes('ring'));
});

test('third and fourth waves add siege and faction elites. The live troop cap protects late reinforcements', () => {
  const g = game({ race: 3 });
  g.lanes.ai.next = 999;
  step(g, 51);
  assert.equal(g.lanes.wave, 3);
  assert.equal(g.entities.filter((u) => u.wave === 3 && u.kind === 'siege').length, 6);
  step(g, 24);
  for (const team of [0, 1]) {
    const kind = eliteKinds[g.sides[team].race];
    assert.equal(byTeam(g, team, kind).filter((u) => u.wave === 4).length, 3);
  }
  // Simulate a blocked road, not a fast-forward through 7 minutes of combat.
  g.time = 420;
  for (let i = 0; i < 6; i++) {
    for (const e of g.entities) e.stun = 999;
    g.lanes.next = g.time;
    step(g, 1 / 30);
  }
  assert.equal(g.lanes.interval, 15);
  for (const team of [0, 1])
    for (const lane of lanes) {
      const wave = g.entities.filter((u) => u.wave && u.team === team && u.lane === lane);
      assert.equal(wave.length, 8);
      assert.ok(wave.some((u) => u.kind === 'siege'));
    }
});

test('rival equips, casts, takes lane fights and rotates using the regular economy', () => {
  const g = game();
  const h = hero(g, 1);
  const start = pos(h);
  let casts = 0;
  const visited = new Set();
  for (let i = 0; i < 100; i++) {
    step(g, 1);
    if (hero(g, 1)?.cooldowns.some((t) => t > 0)) casts++;
    visited.add(g.lanes.ai.lane);
    assert.ok(g.sides[1].gold >= 0);
  }
  assert.ok(casts > 0);
  assert.ok(visited.size > 1);
  assert.notDeepEqual(start, pos(h));
  assert.ok(g.lanes.stats[1].kills > 0);
  assert.ok(g.sides[1].inventory.some(Boolean));
  assert.equal(g.ai.waves, 0);
  assert.equal(g.winner, null);
});

test('late artillery shifts flanks, splashes real enemies and leaves friendly units unharmed', () => {
  const g = game();
  g.lanes.ai.next = 999;
  g.lanes.wave = 16;
  g.time = 365;
  step(g, 1 / 30);
  const guns = (team, lane, n) => byTeam(g, team, 'siege').filter((t) => t.lane === lane && t.wave === n);
  for (const team of [0, 1]) {
    assert.equal(guns(team, team ? 0 : 2, 17).length, 2);
    assert.equal(guns(team, team ? 2 : 0, 17).length, 0);
    assert.equal(guns(team, 1, 17).length, 1);
  }
  const gun = guns(0, 1, 17)[0],
    [a, b] = byTeam(g, 1, 'guard'),
    ally = byTeam(g, 0, 'guard')[0];
  for (const e of g.entities) if (e !== gun) e.stun = 999;
  Object.assign(gun, { x: 21, z: 51, focus: a.id });
  Object.assign(a, { x: 27, z: 51 });
  Object.assign(b, { x: 27, z: 53 });
  Object.assign(ally, { x: 27, z: 49 });
  step(g, 0.9);
  assert.ok(a.hp < a.maxHp);
  assert.equal(b.maxHp - b.hp, Math.round(gun.damage * 0.6));
  assert.equal(ally.hp, ally.maxHp);
  // Pause ordinary combat and remove the existing waves to inspect the swap.
  for (let i = 0; i < 3; i++) {
    g.entities = g.entities.filter((e) => !e.wave);
    g.lanes.next = g.time;
    step(g, 1 / 30);
  }
  assert.equal(guns(0, 0, 20).length, 2);
  assert.equal(guns(1, 2, 20).length, 2);
});

test('nearby lane casualties grant sustain, experience or income, not all three', () => {
  const g = game(),
    h = hero(g),
    s = g.sides[0];
  const battle = createLanes({ findKind: () => h, fx() {}, experience: (_, u, n) => (u.xp += n) });
  const kill = (lane, x = h.x) => battle.kill(g, { kind: 'guard', lane, team: 1, x, z: h.z }, h);
  h.hp -= 50;
  const hp = h.hp,
    xp = h.xp,
    gold = s.gold;
  kill(0);
  assert.deepEqual([h.hp, h.xp, s.gold], [hp + 20, xp, gold + 13]);
  kill(1);
  assert.deepEqual([h.hp, h.xp, s.gold], [hp + 20, xp + 5, gold + 26]);
  kill(2);
  assert.deepEqual([h.hp, h.xp, s.gold], [hp + 20, xp + 5, gold + 43]);
  kill(0, h.x + 20);
  kill(1, h.x + 20);
  kill(2, h.x + 20);
  assert.deepEqual([h.hp, h.xp, s.gold], [hp + 20, xp + 5, gold + 58]);
});
test('fountains heal allied heroes only after they leave combat', () => {
  const g = game();
  for (const team of [0, 1]) {
    const h = hero(g, team),
      keep = byTeam(g, team, 'keep')[0];
    assert.equal(keep.fountain, true);
    h.hp = h.mana = 1;
    h.hitTime = 0;
    h.order = 'hold';
  }
  g.lanes.ai.next = 999;
  step(g, 2.9);
  const before = [hero(g).hp, hero(g).mana];
  assert.ok(before[0] < 32 && before[1] < 21);
  step(g, 1.1);
  assert.ok(hero(g).hp > before[0] + 65);
  assert.ok(hero(g).mana > before[1] + 18);
});
