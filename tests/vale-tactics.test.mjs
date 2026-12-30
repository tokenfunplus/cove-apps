import assert from "node:assert/strict";
import test from "node:test";
import { createGame, command, step } from "../apps/cove/vale/versions/0.1.17/package/engine.js";

function duel(hero) {
  const g = createGame({ hero });
  g.ai.next = 120;
  const h = g.entities.find((e) => e.team === 0 && e.kind === "hero");
  const ally = g.entities.find((e) => e.team === 0 && e.kind === "guard");
  const [a, b] = g.entities.filter((e) => e.team === 1 && e.kind === "guard");
  g.entities = [h, ally, a, b];
  for (const e of g.entities)
    Object.assign(e, { x: 20, z: 35, order: "hold", attackTime: 0, period: 99, hp: 600, maxHp: 600 });
  Object.assign(h, { level: 6, mana: 260, maxMana: 260 });
  ally.z = 37;
  a.x = 23;
  b.x = 30;
  function cast(slot, t = a) {
    assert.equal(command(g, [h.id], "cast", { slot, x: t.x, z: t.z }), null);
    step(g, 0.65);
  }
  return { g, h, a, b, ally, cast };
}

test("Brann charges through the first enemy and hits both path and landing exactly once", () => {
  const { h, a, b, cast } = duel(0);
  a.x = 21.4;
  b.x = 26;
  cast(0, b);
  assert.equal(h.x, 26);
  assert.equal(a.hp, 530);
  assert.equal(b.hp, 530);
  assert.equal(h.order, "hold");
});

test("Lyra's spring heals repeatedly and snares an intruder only once", () => {
  const { g, h, a, ally, cast } = duel(1);
  ally.hp = 100;
  a.x = 29;
  cast(2, h);
  step(g, 1);
  assert.equal(ally.hp, 223);
  a.x = 23;
  step(g, 0.1);
  const until = a.stun;
  assert.ok(until > g.time);
  step(g, 5);
  assert.equal(a.stun, until);
  assert.equal(ally.hp, 313);
  assert.equal(g.fields.length, 0);
});

test("Vesper's echo hits late arrivals after the pull, including across a save", () => {
  const { g, h, a, b, cast } = duel(2);
  cast(2, h);
  assert.ok(a.x < 23);
  b.x = 23;
  const copy = JSON.parse(JSON.stringify(g));
  step(copy, 2);
  assert.equal(copy.entities.find((e) => e.id === a.id).hp, 485);
  assert.equal(copy.entities.find((e) => e.id === b.id).hp, 525);
});

test("Orsa's ward releases a single ice nova when attacked", () => {
  const { g, h, a, cast } = duel(3);
  a.x = 21.5;
  cast(2, h);
  a.attackTime = -100;
  step(g, 0.45);
  assert.ok(h.shield < 150);
  assert.ok(a.stun > g.time);
  assert.equal(h.frostWard, 0);
  const frozen = a.stun;
  step(g, 2.1);
  a.attackTime = -100;
  step(g, 0.45);
  assert.equal(a.stun, frozen);
});

test("Rook evades an incoming ranged attack during the backstep", () => {
  const { g, h, a, cast } = duel(4);
  a.range = 10;
  a.attackTime = -100;
  cast(1);
  assert.ok(h.x < 17);
  assert.ok(h.dodge > g.time);
  assert.equal(h.hp, 600);
  step(g, 1);
  a.attackTime = -100;
  step(g, 0.8);
  assert.ok(h.hp < 600);
});

test("Pyra detonates ignited enemies without double hitting a bystander", () => {
  const { a, b, cast } = duel(5);
  b.x = 24;
  cast(2);
  cast(0);
  for (const e of [a, b]) {
    assert.equal(e.hp, 340);
    assert.equal(e.ignited, 0);
  }
});

test("Aurelia summons an independent fighter without supply cost or a kill on expiry", () => {
  const { g, h, a, ally, cast } = duel(6);
  step(g, 1 / 30);
  const used = g.sides[0].used;
  ally.hp = 1;
  cast(3, h);
  const angel = g.entities.find((e) => e.kind === "seraphim");
  assert.equal(angel.team, 0);
  assert.equal(g.sides[0].used, used);
  assert.ok(ally.hp > 23);
  step(g, 2);
  assert.ok(a.hp < 435);
  step(g, 11);
  assert.ok(!g.entities.includes(angel));
  assert.equal(g.sides[1].kills, 0);
});

test("Korr's lingering lava slows and burns late arrivals", () => {
  const { g, b, cast } = duel(7);
  cast(3);
  step(g, 2);
  b.x = 24;
  step(g, 0.1);
  assert.ok(b.slow > g.time);
  step(g, 4);
  assert.equal(b.hp, 540);
  assert.equal(g.fields.length, 0);
});

test("Torv earns an empowered second cleave by landing the hook after Q", () => {
  const { g, h, a, cast } = duel(8);
  cast(0);
  assert.ok(h.cooldowns[0] > 0);
  cast(2);
  assert.equal(h.cooldowns[0], 0);
  assert.ok(h.cleaveReady > g.time);
  cast(0);
  assert.equal(a.hp, 600 - 82 - 60 - 164);
  assert.equal(h.cleaveReady, 0);
});

test("Nyx can blink and recall exactly once with no mana while the veil cools down", () => {
  const { g, h, cast } = duel(9);
  cast(1);
  cast(0);
  assert.ok(h.x >= 23);
  const cooldown = h.cooldowns[1];
  h.mana = 0;
  assert.equal(command(g, [h.id], "cast", { slot: 1 }), null);
  assert.equal(h.x, 20);
  assert.equal(h.mana, 0);
  assert.equal(h.cooldowns[1], cooldown);
  assert.match(command(g, [h.id], "cast", { slot: 1 }), /cooling down/);
});
