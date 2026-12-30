import assert from 'node:assert/strict';
import test from 'node:test';
import {
  command,
  createGame,
  heroes,
  spells,
  step,
  updateStats,
} from '../apps/cove/vale/versions/0.1.17/package/engine.js';
import { modeOf, tagsOf } from '../apps/cove/vale/versions/0.1.17/package/cast-types.js';
import { comboFor } from '../apps/cove/vale/versions/0.1.17/package/combos.js';

import { choose, tr } from '../apps/cove/vale/versions/0.1.17/package/locale.js';

const at = (x, z = 35) => ({ x, z });
const loss = (e) => e.maxHp - e.hp;
const save = (g) => JSON.parse(JSON.stringify(g));
const pets = (g, kind) => g.entities.filter((e) => e.summon === kind && e.hp > 0);

// Keep soldiers stationary until a test requests a real weapon attack.
// Spells still pay their costs and go through wind-up, projectile and impact.
function arena(id) {
  const g = createGame({ hero: id });
  const h = g.entities.find((e) => e.team === 0 && e.kind === 'hero');
  const ally = g.entities.find((e) => e.team === 0 && e.kind === 'guard');
  const [a, b] = g.entities.filter((e) => e.team === 1 && e.kind === 'guard');
  const c = g.entities.find((e) => e.team === 1 && e.kind === 'worker');
  g.entities = [h, ally, a, b, c];
  g.ai.next = 999;
  Object.assign(h, { level: 6, nextXp: 225, hitTime: 0 });
  updateStats(g, h);
  h.mana = h.maxMana;
  for (const [i, e] of g.entities.entries())
    Object.assign(e, at([20, 18, 23, 32, 35][i]), { order: 'hold', attackTime: 0, period: 200 });
  for (const e of [a, b, c]) Object.assign(e, { hp: 3000, maxHp: 3000 });
  const use = (key, arg = {}, dt = 0.5) => {
    const slot = 'QWERT'.indexOf(key);
    assert.equal(command(g, [h.id], 'cast', { slot, ...arg }), null, heroes[id].name + ' ' + key);
    step(g, dt);
  };
  return { g, h, ally, a, b, c, use };
}
function strike(g, attacker, target) {
  Object.assign(attacker, { order: 'attack', target: target.id, attackTime: -500, period: 200 });
  step(g, 0.65);
  attacker.order = 'hold';
  attacker.target = null;
}

test('each suggested sequence fits a level-six mana bar, with a gated T and an active cooldown', () => {
  for (const [id, hero] of heroes.entries()) {
    const { g, h, a, use } = arena(id);
    const { keys, role, hint } = comboFor(id);
    assert.match(keys, /^[QWERT]{2,4}$/);
    assert.equal(keys.split('T').length, 2);
    assert.ok(role && hint);
    h.level = 5;
    assert.match(command(g, [h.id], 'cast', { slot: 4, ...at(23) }), /level/);
    assert.equal(h.mana, h.maxMana);
    h.level = 6;
    for (const key of keys) {
      const spell = spells[id]['QWERT'.indexOf(key)];
      const aimed = ['line', 'area'].includes(modeOf(spell));
      use(key, aimed ? at(a.x, a.z) : {}, 1);
    }
    assert.equal(h.combo?.index, keys.length, hero.name);
    assert.ok(h.cooldowns[4] > 0 && h.mana >= 0, hero.name);
    const mana = h.mana;
    assert.ok(command(g, [h.id], 'cast', { slot: 4, ...at(a.x, a.z) }));
    assert.equal(h.mana, mana);
  }
});

test('ultimate input modes and finder tags match lock, lane, summon and self casts', () => {
  const examples = [
    [0, 'line', 'Dash'],
    [3, 'lock', 'Healing'],
    [4, 'instant', 'Chain hit'],
    [13, 'lock', 'Poison'],
    [15, 'summon', 'Summon'],
    [18, 'area', 'Immobilize'],
  ];
  for (const [id, input, tag] of examples) {
    const spell = spells[id][4];
    assert.equal(modeOf(spell), input);
    assert.ok(tagsOf(spell).includes(tag));
  }
});

test('missed lock casts preserve mana, cooldown and sequence until the chain expires', () => {
  const { g, h, ally, a, use } = arena(1);
  use('Q', at(a.x));
  const mana = h.mana;
  for (const arg of [{ target: ally.id }, at(20, 42)]) {
    assert.ok(command(g, [h.id], 'cast', { slot: 4, ...arg }));
    assert.equal(h.cooldowns[4], 0);
    assert.equal(h.mana, mana);
    assert.equal(h.combo.index, 1);
  }
  step(g, 6);
  use('T', { target: a.id });
  assert.ok(!h.combo);
});

test('an unspent ice ward follows the protected ally across a save and freezes nearby foes on expiry', () => {
  const { g, ally, a, b, use } = arena(3);
  use('T', { target: ally.id });
  ally.x = 30;
  const loaded = save(g);
  const first = loaded.entities.find((e) => e.id === a.id);
  const near = loaded.entities.find((e) => e.id === b.id);
  step(loaded, 5.1);
  assert.ok(!loss(first) && loss(near) > 0 && near.stun > loaded.time);
});

test('Brann in titan form refreshes Q and hits harder along his charge', () => {
  function charge(form) {
    const { g, h, a, use } = arena(0);
    if (form) use('E');
    h.period = 200;
    h.cooldowns[0] = 6;
    use('T', at(29), 1.7);
    assert.ok(h.x > 28 && a.stun > g.time);
    assert.equal(h.cooldowns[0] === 0, form);
    return loss(a);
  }
  assert.ok(charge(true) > charge(false));
});

test('Lyra rewards shots at her marked quarry, with a finite number of arrows', () => {
  const { g, h, a, b, use } = arena(1);
  b.x = 26;
  use('T', { target: b.id });
  assert.ok(b.slow > g.time && !loss(a));
  const shot = (e) => {
    const hp = e.hp;
    strike(g, h, e);
    return hp - e.hp;
  };
  const plain = shot(a);
  const boosted = shot(b);
  assert.ok(boosted > plain);
  for (let n = 0; n < 3; n++) assert.equal(shot(b), boosted);
  assert.ok(shot(b) < boosted);
});

test('Vesper pulls first, then Q collapses the well early without a second explosion', () => {
  const { g, a, use } = arena(2);
  use('T', at(27));
  assert.ok(a.x > 23 && !loss(a));
  const delayed = save(g);
  use('Q', { target: a.id }, 0.7);
  const burst = loss(a);
  assert.ok(burst > 0);
  step(g, 3);
  step(delayed, 3);
  assert.equal(loss(a), burst);
  const regular = loss(delayed.entities.find((e) => e.id === a.id));
  assert.ok(regular > 0 && regular < burst);
});

test('Orsa automatically saves the weakest ally from one lethal blow and freezes the attacker', () => {
  const { g, ally, a, use } = arena(3);
  ally.hp = 1;
  a.x = 16.5;
  a.damage = 1000;
  use('T');
  strike(g, a, ally);
  assert.ok(ally.hp > 1 && a.stun > g.time && loss(a) > 0);
  step(g, 2.2);
  strike(g, a, ally);
  assert.equal(ally.hp, 0);
});

test('Rook chains weapon hits to three targets and Q restores one spent charge', () => {
  const { g, h, a, b, c, use } = arena(4);
  b.x = 25;
  c.x = 27;
  use('T');
  strike(g, h, a);
  assert.ok(loss(b) > 0 && loss(c) > 0);
  strike(g, h, a);
  strike(g, h, a);
  const hp = c.hp;
  strike(g, h, a);
  assert.equal(c.hp, hp);
  use('Q', { target: a.id });
  const after = c.hp;
  strike(g, h, a);
  assert.ok(c.hp < after);
});

test('Pyra carries fire with her and only heals on a connecting pulse', () => {
  const { g, h, a, b, use } = arena(5);
  h.hp -= 200;
  const start = h.hp;
  use('T');
  assert.ok(a.ignited > g.time && h.hp > start && !loss(b));
  const hp = a.hp;
  h.x = 30;
  step(g, 1);
  assert.equal(a.hp, hp);
  assert.ok(b.ignited > g.time && loss(b) > 0);
  h.x = 12;
  const healed = h.hp;
  step(g, 1);
  assert.equal(h.hp, healed);
});

test('Aurelia cleanses, heals and recalls a dead soldier as a temporary spirit', () => {
  const { g, h, a, ally, use } = arena(6);
  a.x = 16.5;
  a.damage = 1000;
  strike(g, a, ally);
  assert.equal(ally.hp, 0);
  h.hp -= 220;
  h.slow = 10;
  const hp = h.hp;
  use('T');
  assert.ok(h.shield > 0 && h.hp > hp && h.slow <= g.time);
  const [spirit] = pets(g, 'spirit');
  assert.equal(spirit.owner, h.id);
  step(g, 13);
  assert.equal(pets(g, 'spirit').length, 0);
});

test('Korr empowers a molten giant caught in the bombardment', () => {
  const { g, a, use } = arena(7);
  use('R', at(24), 1.2);
  const [giant] = pets(g, 'colossus');
  assert.ok(giant && !giant.shield);
  const hp = a.hp;
  use('T', at(24), 1.5);
  assert.ok(giant.shield > 0 && giant.haste > g.time && a.hp < hp);
});

test('Torv counters weapon hits, empowers his next cleave and spends his charges', () => {
  const { g, h, a, use } = arena(8);
  a.x = 21.5;
  use('T');
  assert.ok(h.shield > 0);
  strike(g, a, h);
  assert.ok(a.slow > g.time && loss(a) > 0 && h.cleaveReady > g.time);
  use('Q');
  assert.ok(!h.cleaveReady);
  for (let n = 0; n < 3; n++) strike(g, a, h);
  const hp = a.hp;
  strike(g, a, h);
  assert.equal(a.hp, hp);
});

test('Nyx jumps to a single victim and executes wounded targets with a stronger final cut', () => {
  function cuts(wounded) {
    const { a, b, h, g, use } = arena(9);
    b.x = 26;
    if (wounded) b.hp = b.maxHp * 0.3;
    const hp = b.hp;
    use('T', { target: b.id }, 0.9);
    assert.ok(h.x > 24 && b.hp < hp && !loss(a));
    const before = b.hp;
    step(g, 1.1);
    return before - b.hp;
  }
  assert.ok(cuts(true) > cuts(false));
});

test('Cedric shields and strikes twice around a fixed standard', () => {
  const { g, h, a, b, use } = arena(10);
  use('T', at(22));
  assert.ok(h.shield > 0 && loss(a) > 0);
  h.shield = 0;
  const hp = a.hp;
  a.x = 32;
  b.x = 24;
  step(g, 3);
  assert.ok(h.shield > 0 && a.hp === hp && loss(b) > 0);
});

test('Zephyr sweeps foes along his dash into the landing strike', () => {
  const { g, h, a, use } = arena(11);
  use('T', at(29));
  assert.ok(h.x > 28 && a.x > 25 && loss(a) > 0);
  const hp = a.hp;
  step(g, 1);
  assert.ok(a.hp < hp);
});

test('Rowan grows an elder that roots foes and hastes nearby saplings', () => {
  const { g, a, h, use } = arena(12);
  use('E');
  use('T');
  assert.equal(pets(g, 'elder')[0].owner, h.id);
  assert.ok(a.rooted > g.time);
  const saplings = pets(g, 'sapling');
  assert.ok(saplings.length && saplings.every((e) => e.haste > g.time));
  step(g, 16);
  assert.equal(pets(g, 'elder').length, 0);
});

test('Syth bites a poisoned target harder and jumps to distinct victims', () => {
  const { g, a, b, c, use } = arena(13);
  b.x = 27;
  c.x = 31;
  use('Q', { target: a.id });
  assert.ok(a.venom);
  const hp = a.hp;
  use('T', { target: a.id }, 0.8);
  assert.ok(hp - a.hp > loss(b) && b.venom && !c.venom);
  step(g, 0.7);
  assert.ok(c.venom);
});

test('Drog escapes roots and slows, then deals more spin damage to stunned enemies', () => {
  const { g, a, b, h, use } = arena(14);
  b.x = 17;
  b.z = 37;
  a.stun = 10;
  h.slow = h.rooted = 10;
  use('T');
  assert.ok(!h.slow && !h.rooted && h.spinUntil > g.time);
  step(g, 1);
  assert.ok(loss(a) > loss(b) && loss(b) > 0);
});

test('Fen directs the wolf pack with Q and heals through bites in wolf form', () => {
  const { g, a, h, use } = arena(15);
  use('W');
  h.period = 200;
  h.hp -= 200;
  const hp = h.hp;
  use('T');
  use('Q', { target: a.id });
  const pack = pets(g, 'wolf');
  assert.equal(pack.length, 3);
  assert.ok(pack.every((e) => e.order === 'attack' && e.target === a.id));
  step(g, 2);
  assert.ok(h.hp > hp);
  step(g, 13);
  assert.equal(pets(g, 'wolf').length, 0);
});

test('Skadi leaves a freezing lane that catches later crossings away from the endpoint', () => {
  const { g, a, b, use } = arena(16);
  Object.assign(b, at(26, 39));
  use('T', at(30));
  assert.ok(a.slow > g.time && loss(a) > 0 && !loss(b));
  b.z = 35;
  step(g, 1);
  assert.ok(b.slow > g.time && loss(b) > 0);
});

test('Borin absorbs incoming weapon damage and releases a stronger delayed stun', () => {
  function brace(attacked) {
    const { g, a, h, use } = arena(17);
    a.x = 21.5;
    a.damage = 200;
    use('T');
    if (attacked) strike(g, a, h);
    else step(g, 0.65);
    assert.ok(!loss(a));
    if (attacked) assert.ok(loss(h) > 0 && loss(h) < a.damage * 0.6);
    step(g, 2);
    assert.ok(a.stun > g.time);
    return loss(a);
  }
  assert.ok(brace(true) > brace(false));
});

test('Velka can leave an untriggered nest, reload, then trap exactly once', () => {
  const { g, a, use } = arena(18);
  use('T', at(20, 44));
  assert.equal(pets(g, 'spider').length, 0);
  const resumed = save(g);
  const victim = resumed.entities.find((e) => e.id === a.id);
  Object.assign(victim, at(21, 44));
  step(resumed, 0.2);
  assert.ok(victim.rooted > resumed.time && loss(victim) > 0);
  assert.equal(pets(resumed, 'spider').length, 3);
  step(resumed, 2);
  assert.equal(pets(resumed, 'spider').length, 3);
  step(resumed, 11);
  assert.equal(pets(resumed, 'spider').length, 0);
});

test('Moros trades his own skeletons for more soul bolts and curses the victim', () => {
  function bolts(sacrifice) {
    const { g, a, use } = arena(19);
    if (sacrifice) {
      use('E');
      assert.equal(pets(g, 'skeleton').length, 3);
    }
    const hp = a.hp;
    use('T', {}, 2);
    assert.ok(a.cursed > g.time && a.hp < hp);
    assert.equal(pets(g, 'skeleton').length, 0);
    return hp - a.hp;
  }
  assert.ok(bolts(true) > bolts(false));
});

test('Nyx can echo a cut on a second foe only while the return point is active', () => {
  const { a, b, h, use } = arena(9);
  b.x = 25;
  use('W');
  use('T', { target: a.id }, 0.62);
  assert.ok(loss(b) > 0 && h.anchor);
  const before = loss(b);
  use('W');
  assert.equal(loss(b), before);
});
test('hero control resistance carries across saves and does not shorten troop stuns', () => {
  const { a, b, g, use } = arena(2);
  Object.assign(a, { kind: 'hero', mana: 100, maxMana: 100, cooldowns: [0, 0, 0, 0, 0], level: 6 });
  b.x = 24;
  use('E', at(23), 0.6);
  assert.ok(a.stun <= g.time + 1.4 && b.stun > g.time + 2);
  assert.ok(a.resolveUntil > g.time);
  const loaded = save(g);
  const hero = loaded.entities[0],
    foe = loaded.entities.find((e) => e.id === a.id);
  step(loaded, 1.4);
  assert.equal(command(loaded, [hero.id], 'cast', { slot: 0, target: a.id }), null);
  step(loaded, 0.5);
  assert.ok(foe.silenced > loaded.time && foe.silenced <= loaded.time + 0.45);
});
test('the rival opens a complete chain with full mana but never commits T on easy', () => {
  for (const difficulty of [0, 1]) {
    const g = createGame({ race: 0, difficulty });
    const rival = g.entities.find((e) => e.team === 1 && e.kind === 'hero');
    const hero = g.entities.find((e) => e.team === 0 && e.kind === 'hero');
    Object.assign(rival, { level: 6, x: 25, z: 35, order: 'hold', focus: hero.id });
    updateStats(g, rival);
    rival.mana = rival.maxMana;
    Object.assign(hero, { x: 20, z: 35, order: 'hold', hp: 2500, maxHp: 2500 });
    g.ai.next = 0;
    step(g, 0.1);
    if (difficulty) assert.equal(rival.casting.slot, 0);
    step(g, 4);
    assert.equal(rival.cooldowns[4] > 0, difficulty === 1);
  }
});

test('all hero guides localize and most ultimates have non-area controls', () => {
  const roles = new Set();
  const modes = {};
  for (const [i, book] of spells.entries()) {
    const { role, hint } = comboFor(i);
    roles.add(role);
    const mode = modeOf(book[4]);
    modes[mode] = (modes[mode] ?? 0) + 1;
    try {
      for (const lang of ['ja', 'ko', 'zh']) {
        choose(lang);
        for (const label of [role, hint, 'Play combo', 'Returned spirit', 'Elder guardian'])
          assert.notEqual(tr(label), label);
      }
    } finally {
      choose('en');
    }
  }
  assert.equal(roles.size, 20);
  assert.deepEqual(modes, { area: 4, instant: 7, lock: 4, summon: 2, line: 3 });
});
test('scheduled hits in an older save finish once without starting another cast', () => {
  const { g, a, h } = arena(0);
  g.pulses = [
    {
      key: 'judgment',
      x: a.x,
      z: a.z,
      source: { id: h.id, kind: 'hero', team: 0, x: h.x, z: h.z },
      radius: 6.5,
      phase: 1,
      at: 0.5,
    },
  ];
  const restored = save(g);
  step(restored, 2);
  assert.equal(loss(restored.entities.find((u) => u.id === a.id)), 100);
  assert.equal(restored.pulses.length, 0);
  assert.equal(restored.legends?.length ?? 0, 0);
});

// Combat tuning applies to the actual units present when each hit connects.
test('Aurelia preserves full allied support but receives a smaller heal and shield herself', () => {
  const { g, h, ally, use } = arena(6);
  h.hp -= 220;
  ally.hp = 1;
  const hp = h.hp;
  use('T');
  assert.equal(h.hp - hp, 110);
  assert.equal(h.shield, 60);
  // The priestess's passive heals the weakest unit for 22 before the spell.
  assert.equal(ally.hp, 1 + 22 + 135);
  assert.equal(ally.shield, 90);
  assert.equal(g.graves?.length ?? 0, 0);
});
test('Pyra splits the burn in a crowd and regains single-target damage when a foe leaves', () => {
  const { g, a, b, use } = arena(5);
  Object.assign(b, at(20, 38));
  use('T');
  assert.deepEqual([loss(a), loss(b)], [27, 27]);
  b.x = 30;
  step(g, 1);
  assert.deepEqual([loss(a), loss(b)], [27 + 46, 27]);
});
test('Lyra calls at most three allied shots without increasing her solo burst', () => {
  for (const n of [0, 1, 4]) {
    const { g, a, ally, use } = arena(1);
    ally.x = n ? 18 : 6;
    for (let i = 1; i < n; i++) g.entities.push({ ...ally, id: g.next++, z: 35 + i });
    use('T', { target: a.id });
    assert.equal(loss(a), 70 + 45 * Math.min(3, n));
  }
});
test('Torv protects nearby allies on counterattack without refreshing his own shield', () => {
  const { g, h, ally, a, use } = arena(8);
  a.x = 21.5;
  a.damage = 40;
  use('T');
  assert.ok(!ally.shield);
  strike(g, a, h);
  assert.equal(ally.shield, 30);
  assert.ok(h.shield < 145 && ally.ward > g.time);
  step(g, 2);
  assert.ok(ally.ward <= g.time);
});
test('Moros honors an attack order over a closer target, including after a save', () => {
  const { g, h, a, b, c, use } = arena(19);
  Object.assign(b, at(26));
  Object.assign(c, at(28));
  h.focus = a.id;
  assert.equal(command(g, [h.id], 'target', b.id), null);
  use('T', {}, 0.3);
  assert.deepEqual([loss(a), loss(b), loss(c)], [30, 55, 30]);
  const resumed = save(g);
  step(resumed, 1);
  assert.deepEqual(resumed.entities.filter((e) => e.team === 1).map(loss), [60, 110, 60]);
});
test('Velka gains the stronger nest trigger only against targets rooted before activation', () => {
  const { a, b, use } = arena(18);
  b.x = 25;
  a.rooted = 5;
  use('T', at(24), 0.3);
  assert.deepEqual([loss(a), loss(b)], [150, 100]);
});
test('Zephyr trades single-target impact for group displacement', () => {
  for (const crowd of [false, true]) {
    const { a, b, use } = arena(11);
    if (crowd) b.x = 24;
    use('T', at(26), 0.3);
    assert.equal(loss(a), crowd ? 130 : 210);
    assert.equal(loss(b), crowd ? 130 : 0);
  }
});
test('Vesper rewards collapsing a vortex on an isolated target', () => {
  for (const crowd of [false, true]) {
    const { a, b, use } = arena(2);
    if (crowd) b.x = 25;
    use('T', at(23));
    use('Q', { target: a.id }, 0.7);
    assert.equal(loss(a), 85 + (crowd ? 275 : 315));
  }
});
