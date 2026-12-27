import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

// Run the shipped browser sources as classic scripts, without a DOM or host.
const packagePath = new URL('../versions/2.1.0/package/', import.meta.url);
const world = createContext({ Math, Object, Number, Set });
for (const filename of ['book.js', 'physics.js']) {
  runInContext(readFileSync(new URL(filename, packagePath), 'utf8'), world, {filename});
}
const { League, Arena } = runInContext('({League, Arena})', world);
const { setup, act, shoot, tick, speed, aim, plan, guide } = Arena;
const { fighters, tracks, modes, cards, threats, daily } = League;

function advance(state, until, steps = 740) {
  for (let i = 0; i < steps; i++) {
    if (until(state)) return;
    tick(state);
  }
  assert.ok(until(state), 'simulation did not reach the expected state in ' + steps + ' ticks');
}

function settle(state) {
  advance(state, s => s.phase !== 'flight');
}

function after(state, time) {
  advance(state, s => s.flight >= time);
}

function isolated(options = {}) {
  const state = setup({mode: 1, seed: 705, ...options});
  state.lots = [];
  return state;
}

function block(k, x, y = 360) {
  return { k, x, y, r: 35, hit: 0, alive: true, solid: k >= 8 && k <= 10 };
}

function near(actual, expected, tolerance = 1e-5) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' differs from ' + expected);
}

function levels(...ids) {
  const ranks = Array(cards.length).fill(0);
  ids.forEach(id => ranks[id]++);
  return ranks;
}

function shotEvents(state, kind) {
  return state.events.filter(e => e.kind === kind);
}

function finiteState(s) {
  for (const obj of [...s.people, ...s.lots, ...s.bolts, ...s.mines]) {
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value), 'invalid ' + key);
    }
  }
  for (const p of s.people) {
    assert.ok(p.hp >= 0 && p.hp <= p.max && p.shield >= 0);
    if (p.hp > 0 && s.phase !== 'flight') {
      const {l, r, t, b} = Arena.box;
      assert.ok(p.x >= l && p.x <= r && p.y >= t && p.y <= b);
    }
  }
}

test('the roster, league rule book, maps and upgrades have three localized labels', () => {
  assert.equal(modes.length, 7);
  assert.equal(tracks.length, 16);
  assert.equal(threats.length, 4);
  assert.equal(cards.length, 20);
  assert.equal(new Set(fighters.slice(0, 12).map(f => f.move)).size, 12);
  assert.equal(new Set(tracks.map(t => t.layout)).size, tracks.length);
  const labels = [
    ...modes.flat(), ...threats,
    ...tracks.flatMap(t => [t.name, t.lore]),
    ...fighters.flatMap(f => [f.name, f.move, f.hint]),
    ...cards.flatMap(c => c.slice(0, 2))
  ];
  for (const text of labels) {
    const all = text.split('|');
    assert.equal(all.length, 3, text);
    assert.ok(all.every(s => s.trim()), text);
  }
});

for (const track of tracks) {
  test('map ' + track.id + ' has a valid layout, obstacles and opponent', () => {
    const rows = track.layout.split('/');
    assert.equal(rows.length, 5);
    assert.ok(rows.every(row => row.length === 9));
    assert.ok(threats[track.risk]);
    const s = setup({stage: track.id});
    assert.equal(s.people[1].id, track.foe);
    assert.equal(s.people[1].giant, track.boss);
    assert.equal(s.lots.length, rows.join('').replaceAll('.', '').length);
    assert.ok([0, 2].includes(s.lots.filter(b => b.k === 9).length));
    assert.ok(s.lots.some(b => !b.solid));
    for (const b of s.lots) {
      assert.ok(Number.isInteger(b.k) && b.k >= 0 && b.k <= 15);
      for (const p of s.people) assert.ok(Arena.gap(p, b) >= b.r + p.r);
    }
    finiteState(s);
  });
}

test('aim guides and CPU deliberation never change the game or consume its random state', () => {
  for (const stage of [0, 5, 10, 15]) {
    const s = setup({stage, hero: 2, level: stage % 3, seed: 937});
    const before = JSON.stringify(s);
    const angle = plan(s);
    assert.ok(Number.isFinite(angle));
    assert.equal(plan(s), angle);
    const dots = guide(s, angle, .95);
    assert.ok(dots.length);
    assert.equal(JSON.stringify(s), before);
    assert.ok(shoot(s, angle, .95));
    for (const [i, xy] of dots.entries()) {
      if (i) tick(s);
      tick(s);
      near(s.people[s.active].x, xy[0]);
      near(s.people[s.active].y, xy[1]);
    }
  }
});

test('invalid shots, duplicate launches and overdrawn in-flight commands are rejected', () => {
  const s = isolated();
  assert.equal(shoot(s, NaN, .4), false);
  assert.equal(shoot(s, .8, Infinity), false);
  assert.equal(act(s, 'boost'), false);
  assert.ok(shoot(s, 0, 20));
  const max = isolated();
  shoot(max, 0, 1);
  near(speed(s.people[0]), speed(max.people[0]));
  assert.equal(shoot(s, .2), false);
  assert.ok(act(s, 'boost', Math.PI / 2));
  assert.ok(s.people[0].vy > 0);
  near(s.people[0].vx, 0);
  assert.equal(act(s, 'boost'), false);
  assert.ok(act(s, 'brake'));
  assert.ok(speed(s.people[0]) < 40 && s.people[0].shield > 0);
  assert.equal(act(s, 'brake'), false);
  settle(s);
  assert.equal(s.phase, 'ready');
  assert.equal(s.side, 1);
  assert.equal(s.active, 1);
  assert.equal(s.brake, 1);
});

const powerTests = [
  s => assert.ok(shotEvents(s, 'boom').length && s.people[1].hp < s.people[1].max),
  s => assert.ok(s.ice > 0 && s.people[1].cold),
  s => assert.ok(s.ghost > 0 && speed(s.people[0]) > 1500),
  s => assert.ok(s.people[0].r > s.people[0].base && s.people[0].shield > 0),
  s => assert.ok(shotEvents(s, 'arc').length && s.people[1].hp < s.people[1].max),
  s => assert.ok(s.after > 0 && s.people[0].vx > 0),
  s => assert.equal(s.bolts.filter(b => b.kind === 1).length, 2),
  s => {
    assert.ok(s.magnet > 0);
    tick(s);
    assert.ok(s.people[1].vx < 0);
    after(s, .71);
    assert.ok(shotEvents(s, 'boom').length);
  },
  s => { after(s, .19); assert.ok(s.mines.length); },
  s => { near(s.people[1].x, 175); near(s.people[0].x, 337); },
  s => { after(s, .55); assert.equal(shotEvents(s, 'boom').length, 3); },
  s => assert.equal(s.bolts.filter(b => b.kind === 2).length, 5)
];

for (const [hero, checkPower] of powerTests.entries()) {
  test(fighters[hero].move.split('|')[0] + ' has a distinct effect and limited uses', () => {
    const s = isolated({hero});
    s.people[1].x = 337;
    shoot(s, Math.PI / 2);
    assert.ok(act(s, 'skill'));
    checkPower(s);
    assert.equal(act(s, 'skill'), false);
    assert.equal(shotEvents(s, 'special').length, 1);
    settle(s);
    finiteState(s);
  });
}

test('all eight giants use their own moves and get the same map in Tour and Boss Hunt', () => {
  const bosses = new Set();
  for (const {id: stage, foe} of tracks.filter(t => t.boss)) {
    bosses.add(foe);
    const s = setup({mode: 3, stage, level: 1});
    const rival = s.people[1];
    assert.ok(rival.giant && rival.r > s.people[0].r);
    assert.equal(rival.id, setup({stage}).people[1].id);
    shoot(s, Math.PI, .1);
    settle(s);
    assert.equal(s.side, 1);
    assert.ok(shoot(s, aim(s)) && act(s, 'skill'));
    assert.equal(shotEvents(s, 'special').at(-1).v, foe);
    if (foe === 12) assert.equal(s.mines.length, 2);
    if (foe === 13) assert.equal(shotEvents(s, 'beam').length, 1);
    if (foe === 14) assert.equal(s.bolts.filter(b => b.kind === 3).length, 2);
    settle(s);
    finiteState(s);
  }
  assert.equal(bosses.size, 8);
});

test('wall banks, solid bumpers and portal pairs redirect the ball', () => {
  const bank = isolated();
  shoot(bank, Math.PI);
  advance(bank, s => s.bumps > 0);
  assert.ok(bank.people[0].vx > 0 && bank.score > 0);
  const bumper = isolated();
  bumper.lots = [block(8, 310)];
  shoot(bumper, 0);
  advance(bumper, s => s.bumps > 0);
  assert.ok(bumper.people[0].vx < 0 && bumper.lots[0].alive);
  const tunnel = isolated();
  tunnel.lots = [block(9, 328), block(9, 951, 290)];
  shoot(tunnel, 0);
  advance(tunnel, s => s.people[0].portal > 0);
  assert.ok(tunnel.people[0].x > 900);
  tick(tunnel);
  assert.equal(shotEvents(tunnel, 'port').length, 2);
});

test('wrecked buildings throw debris and fuel cascades damage only the opposing team', () => {
  const s = isolated();
  s.lots = [block(0, 284), block(5, 380, 405), block(4, 492, 405), block(15, 602, 405), block(8, 602, 302)];
  s.people[1].x = 740;
  shoot(s, 0);
  advance(s, game => game.bolts.length > 0);
  assert.equal(s.bolts.length, 2);
  advance(s, game => game.wrecks === 4);
  assert.equal(shotEvents(s, 'boom').length, 3);
  assert.equal(s.lots[4].alive, true);
  assert.equal(s.people[0].hp, s.people[0].max);
  assert.ok(s.people[1].hp < s.people[1].max);
  assert.ok(s.best >= 4 && s.score > 0);
});

test('an ally can pass momentum into a rival without friendly fire in a squad', () => {
  const s = isolated({mode: 2, squad: [0, 1, 4], rival: 7});
  const [striker, ally, reserve, rival] = s.people;
  assert.equal(s.people.length, 6);
  assert.deepEqual(Array.from(s.people, p => p.id), [0, 1, 4, ...Arena.squad(7)]);
  ally.x = 300;
  ally.y = striker.y;
  rival.x = 485;
  shoot(s, 0);
  advance(s, () => ally.vx > 0);
  assert.equal(striker.hp, striker.max);
  assert.equal(ally.hp, ally.max);
  assert.equal(s.hits, 0);
  advance(s, () => rival.hp < rival.max);
  assert.equal(reserve.hp, reserve.max);
  assert.equal(s.hits, 1);
  settle(s);
  assert.equal(s.side, 1);
  assert.equal(s.active, 3);
  assert.equal(s.people[s.active], rival);
});

test('a knocked-out fighter is skipped and the last survivor decides the result', () => {
  const s = isolated({mode: 2, squad: [4, 2, 5]});
  s.people[3].hp = 1;
  shoot(s, Math.PI);
  act(s, 'skill');
  settle(s);
  assert.equal(s.phase, 'ready');
  assert.equal(s.people[3].hp, 0);
  assert.equal(s.people[4].hp, s.people[4].max - 18);
  assert.equal(s.people[5].hp, s.people[5].max - 18);
  assert.equal(s.active, 4);
  s.people[0].hp = s.people[1].hp = 0;
  const target = s.people[2];
  target.hp = 1;
  target.x = s.people[s.active].x - 95;
  target.y = s.people[s.active].y;
  shoot(s, Math.PI);
  settle(s);
  assert.equal(s.phase, 'result');
  assert.equal(s.won, false);
  assert.equal(target.hp, 0);
  assert.ok(shotEvents(s, 'ko').length >= 2);
  assert.equal(shoot(s, 0), false);
});

for (let type = 0; type < threats.length; type++) {
  test(threats[type].split('|')[0] + ' telegraphs once per round, resolves and clears', () => {
    const stage = tracks.findIndex(t => t.risk === type);
    const s = isolated({stage});
    shoot(s, Math.PI, 0);
    settle(s);
    assert.equal(s.side, 1);
    assert.ok(s.warning && !s.hazard);
    assert.equal(shotEvents(s, 'danger').length, 0);
    const player = s.people[0];
    player.x = type === 3 ? s.tell.x : 324;
    player.y = type === 3 ? s.tell.y : s.lane;
    if (type === 1) s.lots.push(block(5, 688, 405));
    shoot(s, 0, 0);
    advance(s, state => !!state.hazard);
    assert.equal(s.hazard.type, type);
    assert.equal(s.warning, false);
    assert.equal(act(s, 'skill'), false);
    assert.equal(shotEvents(s, 'danger').length, 1);
    if (type === 0) {
      advance(s, () => player.hp < player.max);
      assert.ok(player.vx > 0);
      assert.equal(player.hp, player.max - 14);
    }
    if (type === 1) {
      advance(s, () => player.vx < 0);
      assert.equal(s.lots[0].alive, false);
    }
    if (type === 2) assert.ok(speed(player) > 0);
    if (type === 3) {
      assert.equal(player.hp, player.max - 17);
      assert.equal(shotEvents(s, 'boom').length, 1);
    }
    settle(s);
    assert.equal(s.turn, 2);
    assert.equal(s.side, 0);
    assert.ok(!s.hazard && !s.warning);
    finiteState(s);
  });
}

test('the UTC puzzle changes at midnight and is solvable in three launches on every map', () => {
  const first = Date.UTC(2026, 11, 27);
  assert.equal(daily(first - 1), daily(first) - 1);
  assert.equal(daily(first), daily(first + 86_399_999));
  const stages = new Set();
  for (let day = 0; day < 32; day++) {
    const seed = daily(first) + day;
    const options = {mode: 4, seed, stage: seed % tracks.length, hero: 9};
    const s = setup(options);
    stages.add(s.stage);
    assert.deepEqual(setup({...options, hero: 0}).lots, s.lots);
    const vaults = s.lots.filter(b => b.k === 11);
    assert.equal(s.ammo, 3);
    assert.equal(vaults.length, 3);
    assert.deepEqual([...new Set(vaults.map(b => Math.floor((b.x - 255) / 288.75)))].sort(), [0, 1, 2]);
    // Use legal shots and Ink Shift to reach a live vault even behind a bumper.
    for (let i = 0; i < 3 && s.phase !== 'result'; i++) {
      const count = vaults.filter(b => b.alive).length;
      assert.ok(shoot(s, aim(s), .55));
      after(s, .12);
      assert.ok(act(s, 'skill'));
      settle(s);
      assert.equal(s.ammo, 2 - i);
      assert.ok(vaults.filter(b => b.alive).length < count);
    }
    assert.ok(s.won && s.phase === 'result');
    assert.equal(shotEvents(s, 'danger').length, 0);
  }
  assert.equal(stages.size, tracks.length);
});

test('a missed daily puzzle consumes the third shot, without a fourth attempt', () => {
  const s = setup({mode: 4, seed: 12, stage: 0});
  for (let i = 0; i < 3; i++) {
    shoot(s, Math.PI, .1);
    act(s, 'brake');
    settle(s);
  }
  assert.equal(s.ammo, 0);
  assert.equal(s.phase, 'result');
  assert.equal(s.won, false);
  assert.equal(shoot(s, 0), false);
});

test('Wreck Wave changes rubble between waves, carries score and grants victory on the final shot', () => {
  const opt = {mode: 5, seed: 731, wave: 2, score: 720, ammo: 8};
  const s = setup(opt);
  assert.deepEqual(s.lots, setup(opt).lots);
  assert.notDeepEqual(s.lots, setup({...opt, wave: 3}).lots);
  assert.equal(s.ammo, 8);
  assert.equal(s.score, 720);
  const final = isolated({...opt, ammo: 1});
  final.lots = [block(0, 300), block(8, 640)];
  shoot(final, 0);
  settle(final);
  assert.ok(final.won && final.phase === 'result');
  assert.equal(final.ammo, 0);
  assert.equal(final.wrecks, 1);
  assert.ok(final.score > s.score);
  assert.ok(final.lots[1].alive);
  const miss = setup({...opt, ammo: 1});
  shoot(miss, Math.PI, 0);
  act(miss, 'brake');
  settle(miss);
  assert.equal(miss.won, false);
  assert.equal(miss.phase, 'result');
});

test('three upgrade tiers stack on the player, leaving couch and daily modes fair', () => {
  const all = Array(cards.length).fill(3);
  const s = isolated({mode: 0, cards: all});
  const base = isolated({mode: 0});
  const p = s.people[0];
  assert.equal(p.max - base.people[0].max, 36);
  assert.equal(p.shield, 27);
  assert.equal(s.people[1].shield, 0);
  assert.equal(s.people[1].max, base.people[1].max);
  assert.deepEqual([s.boost, s.skill, s.pierces], [4, 4, 3]);
  assert.ok(guide(s, 0, .6).length > guide(base, 0, .6).length);
  shoot(s, 0, .35);
  shoot(base, 0, .35);
  near(speed(p) / speed(base.people[0]), 1.18);
  act(s, 'boost', Math.PI);
  act(base, 'boost', Math.PI);
  near(speed(p) / speed(base.people[0]), 1.36);
  settle(s);
  assert.deepEqual([s.boost, s.skill, s.pierces], [1, 1, 0]);
  for (const mode of [1, 2, 3, 4]) {
    const game = setup({mode, cards: all});
    assert.equal(game.people[0].max, setup({mode}).people[0].max);
    assert.equal(game.people[0].shield, 0);
    assert.equal(game.boost, 1);
    assert.equal(game.skill, 1);
  }
});

test('rebound, longer glide, piercing, scrap income and smash healing change real trajectories', () => {
  const compare = ranks => {
    const s = isolated({mode: 0, cards: ranks});
    const p = s.people[0];
    p.hp -= 20;
    shoot(s, Math.PI, .45);
    advance(s, game => game.bumps > 0);
    const rebound = p.vx;
    s.lots.push(block(7, 236));
    advance(s, game => game.wrecks > 0);
    return {rebound, vx: p.vx, score: s.score, hp: p.hp};
  };
  const base = compare([]);
  const buffed = compare(levels(3, 4, 5, 14));
  assert.ok(buffed.rebound > base.rebound && buffed.vx > base.vx);
  assert.equal(buffed.score - base.score, 90);
  assert.equal(buffed.hp - base.hp, 2);
  const glide = ranks => {
    const s = isolated({mode: 0, cards: ranks});
    shoot(s, 0, .36);
    after(s, .6);
    return s.people[0].x;
  };
  assert.ok(glide(levels(12, 12)) > glide([]));
});

test('radius and damage upgrades amplify area attacks separately', () => {
  const blast = (distance, ...ids) => {
    const s = isolated({mode: 0, cards: levels(...ids)});
    const foe = s.people[1];
    foe.x = s.people[0].x + distance;
    shoot(s, 0);
    act(s, 'skill');
    return foe.max - foe.hp;
  };
  assert.equal(blast(250), 0);
  assert.ok(blast(250, 8) > 0);
  assert.ok(blast(125, 15) > blast(125));
});

test('direct hit, ambush, bank shot, life steal, med kit and counterattack apply at the right time', () => {
  function bank(...ids) {
    const s = isolated({mode: 0, cards: levels(...ids)});
    const [p, foe] = s.people;
    p.hp -= 50;
    foe.x = 333;
    shoot(s, Math.PI, .50);
    advance(s, game => game.hits === 1);
    const damage = foe.max - foe.hp;
    const hp = p.hp;
    return {s, hp, damage};
  }
  const base = bank();
  assert.ok(bank(0).damage > base.damage);
  assert.equal(bank(6).damage, base.damage + 6);
  assert.equal(bank(10).damage, base.damage + 2);
  const {s, hp} = bank(9, 11, 19);
  assert.equal(hp, base.hp + 3);
  settle(s);
  const [p, foe] = s.people;
  assert.equal(p.hp, hp + 4);
  assert.equal(s.side, 1);
  const foeLife = foe.hp;
  foe.x = p.x + 120;
  foe.y = p.y;
  shoot(s, Math.PI);
  advance(s, game => game.hits > 0);
  assert.ok(foe.hp < foeLife);
});

test('AI can plan and connect on an unobstructed target at every difficulty', () => {
  for (const level of [0, 1, 2]) {
    const s = isolated({mode: 0, level, seed: 37});
    shoot(s, Math.PI, .1);
    settle(s);
    s.people[0].x = 725;
    assert.equal(s.side, 1);
    const score = s.score;
    const prediction = plan(s);
    assert.ok(shoot(s, prediction, .89));
    advance(s, state => state.hits > 0);
    assert.ok(s.people[0].hp < s.people[0].max);
    assert.equal(s.score, score);
  }
});

test('a timed decision compares remaining health fractions, not unequal starting HP', () => {
  const s = isolated({mode: 1, hero: 3, rival: 2});
  const [a, b] = s.people;
  a.hp = Math.floor(a.max * .7);
  b.hp = Math.floor(b.max * .8);
  assert.ok(a.hp > b.hp);
  s.turn = 29;
  shoot(s, 0, .1);
  act(s, 'brake');
  settle(s);
  assert.equal(s.phase, 'result');
  assert.equal(s.won, false);
});

// Exercise actual matches, including lots, shots after a knockout, off-axis
// boosts, giant powers, consecutive waves, and the CPU's bounded simulations.
test('seeded matches settle safely and reproduce the same result in all seven modes', () => {
  function play(mode, i) {
    const stage = mode === 3 ? i * 2 + 1 : (i * 7 + mode) % 16;
    const options = {
      mode, stage, seed: 7309 + i, hero: (i * 5 + mode) % 12, level: i % 3,
      wave: i, rival: (i + 1) % 12, cards: levels(i, 16, 19)
    };
    const s = setup(options);
    const rng = League.random(options.seed);
    while (s.phase !== 'result') {
      assert.ok(s.turn < 30);
      const p = s.people[s.active];
      assert.ok(p.hp > 0 && p.side === s.side);
      const cpu = s.side && mode !== 1;
      const angle = cpu ? plan(s) : aim(s) + (rng() - .5) * .45;
      assert.ok(shoot(s, angle, cpu ? .89 : .6 + .4 * rng()));
      after(s, .28);
      act(s, 'skill', angle);
      if (speed(p) < 600) act(s, 'boost', aim(s));
      settle(s);
      finiteState(s);
      assert.ok(Number.isSafeInteger(s.score) && s.score >= 0);
      assert.ok(s.events.every(e => Number.isFinite(e.x) && Number.isFinite(e.y)));
    }
    const snapshot = JSON.stringify(s);
    tick(s);
    assert.equal(JSON.stringify(s), snapshot);
    return snapshot;
  }
  for (let mode = 0; mode < 7; mode++) {
    for (let i = 0; i < 3; i++) assert.equal(play(mode, i), play(mode, i));
  }
});

test('a frozen opponent starts the following turn slower and thaws on launch', () => {
  const frozen = isolated({hero: 1});
  const baseline = isolated({hero: 1});
  for (const match of [frozen, baseline]) {
    shoot(match, Math.PI, .1);
    if (match === frozen) act(match, 'skill');
    act(match, 'brake');
    settle(match);
    assert.equal(match.active, 1);
  }
  assert.ok(frozen.people[1].cold && !baseline.people[1].cold);
  shoot(frozen, Math.PI);
  shoot(baseline, Math.PI);
  assert.ok(speed(frozen.people[1]) < speed(baseline.people[1]));
  assert.equal(frozen.people[1].cold, 0);
});

test('unused armor persists into the opponent turn and absorbs a real contact', () => {
  const s = isolated({mode: 0, cards: levels(13, 13, 13)});
  const [p, q] = s.people;
  shoot(s, 0);
  act(s, 'brake');
  settle(s);
  const shield = p.shield;
  assert.equal(shield, 33);
  q.x = p.x + 110;
  shoot(s, Math.PI, .25);
  advance(s, game => game.hits > 0);
  assert.equal(p.hp, p.max);
  assert.ok(p.shield > 0 && p.shield < shield);
});

test('relay layouts reserve the landing area, keep portal pairs and award 48 stars',()=>{
  const routes=League.relays;
  assert.equal(routes.length,tracks.length);
  assert.equal(new Set(routes.map(r=>JSON.stringify(r.rings))).size,tracks.length);
  for(const [stage,{rings,par}] of routes.entries()){
    const s=setup({mode:6,stage});
    assert.equal(s.ammo,par+2);
    assert.ok(s.solo&&rings.length>=3&&rings.length<=7);
    assert.ok([0,2].includes(s.lots.filter(b=>b.k===9).length));
    for(const r of rings)assert.ok(s.lots.every(b=>Arena.gap(b,r)>=84));
    assert.equal(League.starsFor(stage,par),3);
    assert.equal(League.starsFor(stage,par+1),2);
    assert.equal(League.starsFor(stage,par+2),1);
    assert.equal(League.starsFor(stage,0),0);
  }
  assert.equal(League.relayStars(routes.map(r=>r.par)),48);
  for(const [stars,n] of [[0,3],[3,4],[12,5],[24,6],[48,7]]){
    assert.equal(League.paletteCount(routes.map(({par},i)=>i<stars/3?par:0)),n);
  }
});

for(let stage=0;stage<League.relays.length;stage++){
  test('relay '+(stage+1)+' can be completed at par on the original layout',()=>{
    const s=setup({mode:6,hero:0,stage});
    while(s.phase!=='result'){
      assert.ok(shoot(s,aim(s),.89));
      let gate=s.gate,last=-100;
      for(let i=1;i<=690&&s.phase==='flight';i++){
        if(i===1&&[9,10,15].includes(stage))act(s,'skill');
        if(i===1&&[7,13].includes(stage)||i-last===6)act(s,'boost');
        tick(s);
        if(gate!==s.gate){last=i;gate=s.gate}
      }
      assert.notEqual(s.phase,'flight');
    }
    assert.equal(s.won,true);
    assert.equal(s.gate,s.rings.length);
    assert.equal(League.starsFor(stage,s.turn+1),3);
    assert.deepEqual([...s.events.filter(e=>e.kind==='ring').map(e=>e.v)],Array.from({length:s.gate},(_,i)=>i+1));
  })
}

test('the relay needs the correct ring, a real crossing and a fresh boost',()=>{
  const s=setup({mode:6,stage:1}),p=s.people[0];
  const snapshot=JSON.stringify(s);
  assert.ok(guide(s,aim(s),.9).length>1);assert.equal(JSON.stringify(s),snapshot);
  Object.assign(p,s.rings[1]);shoot(s,0,.5);act(s,'boost',0);tick(s);
  assert.equal(s.gate,0);assert.equal(s.boost,0);
  Object.assign(p,s.rings[0]);tick(s);
  assert.equal(s.gate,1);assert.equal(s.boost,1);
  const angle=aim(s);
  assert.ok(act(s,'boost'));near(Math.atan2(p.vy,p.vx),angle);
  assert.ok(!act(s,'boost'));
});

test('the relay fails after two shots over par, even with all buildings destroyed',()=>{
  const s=setup({mode:6,stage:15});
  s.lots=[];
  while(s.phase!=='result'){
    shoot(s,Math.PI,.2);act(s,'brake');settle(s)
  }
  assert.equal(s.ammo,0);assert.equal(s.turn+1,s.par+2);assert.equal(s.won,false)
});

test('Phase works for every fighter without collecting remote rings or touching portals',()=>{
  for(let hero=0;hero<12;hero++){
    const s=setup({mode:6,hero,stage:3});
    shoot(s,0,.93);assert.ok(act(s,'skill'));assert.ok(!act(s,'skill'));
    after(s,.44);
    assert.ok(s.phaseStep>0);assert.ok(!s.events.some(e=>e.kind==='port'||e.kind==='special'));
    after(s,.73);assert.equal(s.phaseStep,0)
  }
});

test('a timely boost earns 500 points and pierces one extra building, while a late one does neither',()=>{
  for(const early of [true,false]){
    const s=isolated();
    shoot(s,-Math.PI/2,.62);
    advance(s,g=>g.bank>0);
    if(!early)advance(s,g=>g.bank===0);
    const score=s.score;
    assert.ok(act(s,'boost',0));
    assert.equal(s.score-score,early?500:0);
    assert.equal(s.pierces,Number(early));assert.equal(s.bank,0);
    assert.equal(s.events.some(e=>e.kind==='perfect'),early);
    settle(s);assert.equal(s.bank,0);assert.equal(s.hot,0)
  }
});
