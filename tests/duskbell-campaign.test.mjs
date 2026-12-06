import assert from "node:assert/strict";
import test from "node:test";
import {
  ARCHER_POSTS, DEFENSES, MONSTERS, aimAt, castFrost, defenseCount,
  drawBow, isPhased, loose, newRun, purchase, startWave, tick,
} from "../apps/cove/duskbell-keep/versions/1.3.3/package/engine.js";
import { soundscape } from "../apps/cove/duskbell-keep/versions/1.3.3/package/sound.js";

const frame = 1 / 60;
function advance(run, seconds) {
  for (let i = 0; i < Math.round(seconds / frame); i++) tick(run, frame);
}

function camp() {
  return Object.assign(newRun(), { phase: "camp", coins: 200 });
}

function enemy(kind, x, extras = {}) {
  const spec = MONSTERS[kind];
  return { ...spec, kind, id: -1, x, maxHp: spec.hp, slow: 0, flash: 0, attackWait: 0, abilityWait: 0, ...extras };
}

test("the armory charges once, caps each defense, and places exactly three archers on separate posts", () => {
  const run = camp();
  run.coins = 500;
  for (const [kind, {limit, cost}] of Object.entries(DEFENSES)) {
    const oldCoins = run.coins;
    for (let i = 0; i < limit; i++) assert.ok(purchase(run, kind));
    assert.equal(purchase(run, kind), false);
    assert.equal(defenseCount(run, kind), limit);
    assert.equal(run.coins, oldCoins - cost * limit);
  }
  const posts = run.defenses.filter(unit => unit.kind === "archer").map(unit => unit.x);
  assert.equal(new Set(posts).size, 3);
  assert.ok(posts.every(x => x > 414));
  startWave(run);
  assert.equal(purchase(run, "bow"), false);
  assert.equal(purchase(run, "infantry"), false);
  const empty = camp();
  empty.coins = 0;
  assert.equal(purchase(empty, "archer"), false);
  assert.equal(purchase(empty, "toString"), false);
});

test("all three wall archers release together with the player and fly on different paths", () => {
  const run = camp();
  for (let i = 0; i < 3; i++) assert.ok(purchase(run, "archer"));
  startWave(run);
  run.enemies = [enemy("moss", 340, { speed: 0 })];
  advance(run, 2.2);
  assert.equal(run.arrows.length, 0);
  assert.equal(run.kills, 0);

  aimAt(run, 150, 164);
  assert.ok(drawBow(run));
  advance(run, .6);
  assert.equal(run.arrows.length, 0);
  loose(run);
  assert.equal(run.arrows.length, 4);
  assert.equal(run.shots, 1);
  const volley = run.arrows.filter(arrow => arrow.source === "garrison");
  assert.deepEqual(volley.map(({x, y}) => ({x, y})), ARCHER_POSTS.map(({x, y}) => ({x, y})));
  assert.equal(new Set(volley.map(({vx}) => vx)).size, 3);
  assert.equal(new Set(volley.map(({vy}) => vy)).size, 3);
  loose(run);
  assert.equal(run.arrows.length, 4);
  advance(run, 1);
  assert.ok(run.hits <= run.shots);
});

test("the catapult hits groups and barricades block ground enemies", () => {
  const siege = camp();
  assert.ok(purchase(siege, "catapult"));
  startWave(siege);
  const first = enemy("shell", 305, { speed: 0 });
  const second = enemy("shell", 325, { speed: 0 });
  const air = enemy("drake", 323, { speed: 0 });
  siege.enemies = [first, second, air];
  advance(siege, .7);
  assert.equal(siege.kills, 2);
  assert.equal(air.hp, MONSTERS.drake.hp);

  const barriers = camp();
  assert.ok(purchase(barriers, "barricade"));
  startWave(barriers);
  const blocker = barriers.defenses[0];
  const ground = enemy("golem", blocker.x - 12);
  const flying = enemy("drake", blocker.x - 12);
  barriers.enemies = [ground, flying];
  advance(barriers, .25);
  assert.equal(ground.x, blocker.x - 12);
  assert.ok(flying.x > ground.x);
  assert.ok(blocker.hp < blocker.maxHp);

});

test("distinct monsters split, phase, burn barricades, heal, and summon", () => {
  const run = camp();
  purchase(run, "barricade");
  startWave(run);
  const brood = enemy("briar", 110, { hp: 1 });
  const wisp = enemy("wisp", 114, { id: 0 });
  run.enemies = [brood, wisp];
  assert.ok(isPhased(wisp, run.time));
  aimAt(run, 110, 148);
  assert.ok(castFrost(run));
  assert.equal(isPhased(wisp, run.time), false);
  assert.equal(run.enemies.filter(monster => monster.kind === "moss").length, 2);
  assert.equal(run.enemies.find(monster => monster.kind === "moss").loot, 0);

  const blocker = run.defenses[0];
  const imp = enemy("bombling", blocker.x - 8);
  const ally = enemy("shell", 205, { hp: 2 });
  const hexer = enemy("hexer", 220);
  const crone = enemy("crone", 245);
  run.enemies = [imp, ally, hexer, crone];
  tick(run, frame);
  assert.equal(defenseCount(run, "barricade"), 0);
  assert.equal(imp.hp, 0);
  assert.equal(ally.hp, 5);
  assert.equal(crone.summons, 2);
  assert.ok(run.enemies.some(monster => monster.kind === "moss" && monster.loot === 0));

  const reserve = run.coins;
  run.phase = "camp";
  assert.ok(purchase(run, "barricade"));
  assert.equal(run.coins, reserve - DEFENSES.barricade.cost);
  assert.equal(run.defenses[0].post, blocker.post);
});

test("music starts on unlock, switches with battle, and mutes independently of effects", () => {
  const notes = [];
  const param = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  let contexts = 0;
  const context = {
    state: "running", currentTime: 1, destination: {},
    createGain: () => ({ gain: param, connect() {}, disconnect() {} }),
    createOscillator: () => {
      const note = { frequency: param, stops: 0, connect() {}, disconnect() {}, start() {}, stop() { this.stops++; } };
      notes.push(note);
      return note;
    },
  };
  const audio = soundscape(() => { contexts++; return context; });
  audio.updateMusic("ready", 0);
  assert.equal(contexts, 0);
  audio.unlock();
  audio.updateMusic("ready", 0);
  assert.equal(notes.length, 3);
  audio.updateMusic("battle", 7);
  assert.equal(notes.length, 7);
  assert.ok(notes.slice(0, 3).every(note => note.stops === 2));
  audio.setEffects(false);
  audio.play("watch");
  assert.equal(notes.length, 7);
  assert.ok(notes.slice(3).every(note => note.stops === 1));
  audio.setMusic(false);
  assert.ok(notes.every(note => note.stops === 2));
  audio.setEffects(true);
  audio.play("watch");
  assert.equal(notes.length, 9);
  audio.setMusic(true);
  audio.updateMusic("paused", 7);
  assert.equal(notes.length, 9);
  audio.updateMusic("battle", 7);
  assert.equal(notes.length, 13);
});
