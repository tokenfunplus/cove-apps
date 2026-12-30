import assert from 'node:assert/strict';
import test from 'node:test';
import { createGame, step, campDelay } from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { camps, starts } from '../apps/cove/vale/versions/0.1.17/package/map.js';
import { captureGuide, captureTime, omens } from '../apps/cove/vale/versions/0.1.17/package/omens.js';

function field(omen) {
  const g = createGame({ map: 'reach', omen });
  g.ai.next = 10000;
  g.entities = g.entities.filter((e) => ['keep', 'hero'].includes(e.kind) || e.camp === 0);
  for (const e of g.entities) e.stun = 10000;
  return g;
}
function find(g, team, kind = 'hero') {
  return g.entities.find((e) => e.team === team && e.kind === kind);
}
function place(u, p) {
  u.x = p.x;
  u.z = p.z;
}
const save = (g) => JSON.parse(JSON.stringify(g));

test('classic is the fallback, surprise draws a new rule once and persists the actual result', () => {
  assert.equal(createGame().omen, 'classic');
  assert.equal(createGame({ omen: 'typo' }).omen, 'classic');
  const legacy = field('classic');
  delete legacy.omen;
  assert.equal(captureTime(legacy), 8);
  assert.equal(campDelay(1, legacy), 90);
  assert.equal(captureGuide(legacy), captureGuide({ omen: 'classic' }));
  for (const previousOmen of Object.keys(omens)) {
    const g = createGame({ omen: 'random', previousOmen });
    assert.ok(['swift', 'hunt', 'siege'].includes(g.omen));
    assert.notEqual(g.omen, previousOmen);
    const resumed = save(g);
    step(resumed, 0.1);
    assert.equal(resumed.omen, g.omen);
  }
});

test('crosswinds needs five seconds per phase for either army, with unchanged payouts', () => {
  const g = field('swift');
  const site = g.objectives.sites[0];
  const left = find(g, 0),
    right = find(g, 1);
  const { gold, wood } = g.sides[0];
  place(left, site);
  step(g, 4.9);
  assert.equal(site.owner, null);
  step(g, 0.1);
  assert.equal(site.owner, 0);
  step(g, 14.9);
  assert.equal(g.sides[0].gold, gold);
  step(g, 0.1);
  assert.equal(g.sides[0].gold, gold + 12);
  assert.equal(g.sides[0].wood, wood + 6);
  place(right, site);
  step(g, 6);
  assert.equal(site.owner, 0);
  place(left, starts[0]);
  step(g, 4.9);
  assert.equal(site.owner, 0);
  step(g, 0.1);
  assert.equal(site.owner, null);
  step(g, 4.9);
  assert.equal(site.owner, null);
  step(g, 0.1);
  assert.equal(site.owner, 1);
});

function shot(g, team, target, unit = 'archer', damage = 100) {
  const shooter = find(g, team);
  // Resolve a ranged attack on the next tick, even if the shooter has since moved.
  g.flights.push({
    kind: 'shot',
    start: g.time,
    duration: 1 / 30,
    weapon: 'arrow',
    source: { team, kind: unit, id: shooter.id, damage, x: shooter.x, z: shooter.z },
    target: target.id,
  });
}

for (const team of [0, 1]) {
  test('wild hunt boosts ordinary camps for team ' + team + ' without changing relics or the boss', () => {
    let g = field('hunt');
    assert.deepEqual(
      [1, 2, 3].map((t) => campDelay(t, g)),
      [63, 95, 126],
    );
    const h = find(g, team);
    place(h, camps[0]);
    for (const e of g.entities.filter((e) => e.camp === 0)) shot(g, team, e, 'archer', 10000);
    step(g, 1 / 30);
    assert.deepEqual([h.level, h.xp], [2, 26]);
    assert.equal(g.sides[team].relics.length, 1);
    assert.ok(Math.abs(g.campCycles[0].at - g.time - 63) < 1e-6);
    place(h, starts[team]);
    g = save(g);
    step(g, 62.9);
    assert.ok(!g.entities.some((e) => e.camp === 0));
    step(g, 0.1);
    assert.equal(g.entities.filter((e) => e.camp === 0).length, 2);
    const resumed = find(g, team);
    place(resumed, camps[0]);
    for (const e of g.entities.filter((e) => e.camp === 0)) shot(g, team, e, 'archer', 10000);
    step(g, 1 / 30);
    assert.equal(resumed.xp, 26 + 26 + 19);
    assert.equal(g.sides[team].relics.length, 1);
    assert.equal(g.objectives.boss.at, 180);
    step(g, 180 - g.time);
    const dragon = find(g, 2, 'ashwing');
    place(resumed, dragon);
    shot(g, team, dragon, 'archer', 10000);
    step(g, 1 / 30);
    assert.equal(g.objectives.boss.at, g.time + 240);
    assert.deepEqual([resumed.level, resumed.xp], [3, 71 + 140 - 110]);
  });
  test(
    'dusk siege starts at the five minute mark and only boosts army attacks against buildings for team ' +
      team,
    () => {
      function hit(omen, kind, at, source = 'archer') {
        const g = field(omen),
          target = find(g, 1 - team, kind);
        const hp = target.hp;
        g.time = at - 1 / 30;
        shot(g, team, target, source);
        step(g, 1 / 30);
        return Math.round(hp - target.hp);
      }
      assert.equal(hit('siege', 'keep', 299.9), 100);
      assert.equal(hit('classic', 'keep', 300), 100);
      assert.equal(hit('siege', 'keep', 300), 120);
      assert.equal(hit('siege', 'keep', 320, 'siege'), 360);
      assert.equal(hit('siege', 'keep', 320, 'tower'), 100);
      assert.equal(hit('siege', 'hero', 320), 100);
    },
  );
}
