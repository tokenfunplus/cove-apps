import assert from 'node:assert/strict';
import test from 'node:test';
import {resolveMelee, survivalHint} from '../apps/cove/spire-of-tides/versions/1.0.2/package/combat.js';
import {blades} from '../apps/cove/spire-of-tides/versions/1.0.2/package/equipment.js';

const traveler = {hp:100, atk:16, def:7};
const guard = {hp:72, atk:10, def:8};
const wield = name => ({...traveler, gear:{weapon:{name}}});
const strikes = result => result.hits.filter(hit => hit.side === 'hero');

test('third-hit critical belongs to a single traveler strike, even against an enemy with an opener or double counters', () => {
  const hero = wield(blades[3]);
  for (const trait of ['先手','连击']) {
    const battle = resolveMelee(hero, {...guard, trait});
    assert.deepEqual(battle.hits.filter(hit => hit.weaponEffect).map(hit => [hit.side, hit.round, hit.damage]), [['hero', 3, 12]]);
    assert.equal(strikes(battle)[5].damage, 8);
    assert.deepEqual(battle, resolveMelee(hero, {...guard, trait}));
  }
  assert.ok(resolveMelee(hero, {...guard, hp:16}).hits.every(hit => !hit.weaponEffect));
  assert.ok(resolveMelee({...hero, hp:1}, {...guard, trait:'先手'}).hits.every(hit => !hit.weaponEffect));
});

test('piercing respects glaze and can win a one-hit fight behind otherwise impassable armor', () => {
  const hero = wield(blades[0]);
  const enemy = {...guard, def:17, hp:1, move:'glaze'};
  const battle = resolveMelee(hero, enemy);
  assert.equal(battle.outcome, 'won');
  assert.deepEqual(strikes(battle).map(hit => [hit.weaponEffect, hit.technique, hit.damage]), [['pierce', '釉甲碎裂', 1]]);
  assert.equal(resolveMelee(hero, {...enemy, hp:2}).outcome, 'blocked');
  assert.match(survivalHint(hero, {...enemy, hp:2}), /还差 1 点攻击/);
  const ordinary = strikes(resolveMelee(hero, guard));
  assert.equal(ordinary[0].damage,12);
  assert.ok(ordinary.slice(1).every(hit => !hit.weaponEffect));
});
