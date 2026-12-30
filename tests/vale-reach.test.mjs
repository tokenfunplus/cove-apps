import assert from "node:assert/strict";
import test from "node:test";
import { canBuild, command, createGame, step } from "../apps/cove/vale/versions/0.1.17/package/engine.js";
import {
  W,
  H,
  bridges,
  camps,
  mapId,
  mines,
  riverX,
  starts,
  walkable,
} from "../apps/cove/vale/versions/0.1.17/package/map.js";

const player = (g, kind) => g.entities.find((e) => !e.team && e.kind === kind);
const army = (g) => g.entities.filter((e) => !e.team && e.speed && e.kind !== "worker").map((e) => e.id);
const save = (g) => JSON.parse(JSON.stringify(g));

test("Reach has mirrored resources and camps with all nine kinds of neutral defenders", () => {
  const g = createGame({ map: "reach" });
  assert.deepEqual(
    [g.map, W, H, bridges.length, mines.length, camps.length],
    ["reach", 144, 112, 5, 10, 24],
  );
  for (const points of [starts, mines, camps]) {
    for (let i = 0; i < points.length; i += 2) {
      const a = points[i],
        b = points[i + 1];
      assert.deepEqual([a.x + b.x, a.z + b.z, a.tier], [W, H, b.tier]);
      assert.ok(walkable(a.x, a.z) && walkable(b.x, b.z));
    }
  }
  const pack = (id) =>
    g.entities
      .filter((e) => e.camp === id)
      .map((e) => e.kind)
      .sort();
  const kinds = new Set();
  for (let i = 0; i < camps.length; i += 2) {
    const defenders = pack(i);
    assert.ok(defenders.length >= 2);
    assert.deepEqual(defenders, pack(i + 1));
    for (const kind of defenders) kinds.add(kind);
  }
  assert.deepEqual([...kinds].sort(), ["boar", "golem", "manta", "scarab", "spider", "stag", "titan", "wolf", "wyvern"]);
});

test("all five bridges route a hero to the opposite bank without crossing open water", () => {
  const g = createGame({ map: "reach" });
  // Isolate pathfinding but keep trees, mines and buildings in the navigation grid.
  const h = player(g, "hero");
  g.entities = g.entities.filter((e) => e === h || !e.speed);
  g.ai.next = 100;
  for (const b of bridges) {
    const x = riverX(b);
    Object.assign(h, { x: x - 7, z: b + 4 });
    const destination = { x: x + 7, z: b + 4 };
    assert.equal(command(g, [h.id], "move", destination), null);
    let crossed = false;
    for (let i = 0; i < 180 && h.order === "move"; i++) {
      step(g, 1 / 30);
      assert.ok(walkable(h.x, h.z));
      if (Math.abs(h.x - riverX(h.z)) < 1) {
        assert.ok(Math.abs(h.z - b) <= 2.7);
        crossed = true;
      }
    }
    assert.ok(crossed);
    assert.ok(Math.hypot(h.x - destination.x, h.z - destination.z) < 1);
  }
});

test("alternating a resumed Reach match and a legacy save restores the correct grid for each order", () => {
  const old = save(createGame({ map: "vale" }));
  delete old.map;
  const near = camps[0];
  const fresh = save(createGame({ map: "reach" }));
  const far = camps[0];
  assert.equal(canBuild(old, "house", 14, 46), null);
  assert.deepEqual([mapId, W, H], ["vale", 90, 74]);
  assert.equal(canBuild(fresh, "house", 14, 84), null);
  assert.deepEqual([mapId, W, H], ["reach", 144, 112]);
  assert.equal(command(old, army(old), "attackMove", near), null);
  assert.equal(mapId, "vale");
  assert.equal(command(fresh, army(fresh), "attackMove", far), null);
  assert.equal(mapId, "reach");
  const a = save(old),
    b = save(fresh);
  step(a, 12);
  step(b, 12);
  for (let i = 0; i < 6; i++) {
    step(old, 2);
    step(fresh, 2);
  }
  assert.equal(old.sides[0].camps, 1);
  assert.equal(fresh.sides[0].camps, 1);
  assert.deepEqual(old, a);
  assert.deepEqual(fresh, b);
});

function clear(g, id) {
  const before = g.sides[0].camps;
  assert.equal(command(g, army(g), "attackMove", camps[id]), null);
  for (let i = 0; i < 30 && before === g.sides[0].camps; i++) step(g, 1);
  assert.equal(g.sides[0].camps, before + 1);
  assert.ok(!g.entities.some((e) => e.camp === id));
}

test("Easy gives the player a head start and a route to level six through four nearby camps", () => {
  const normal = createGame({ map: "reach", difficulty: 1 });
  const easy = createGame({ map: "reach", difficulty: 0 });
  for (const [key, extra] of [
    ["gold", 200],
    ["wood", 100],
  ]) {
    assert.equal(easy.sides[0][key], normal.sides[0][key] + extra);
    assert.equal(easy.sides[1][key], normal.sides[1][key]);
  }
  assert.ok(easy.ai.raid > normal.ai.raid);
  for (const g of [easy, normal]) {
    clear(g, 0);
    const h = player(g, "hero");
    assert.equal(h.level, 2);
    assert.equal(h.xp, g === easy ? 90 : 10);
    for (const id of [8, 6, 20]) clear(g, id);
    assert.equal(h.level, g === easy ? 6 : 4);
    assert.equal(g.sides[0].relics.length, 4);
    assert.equal(g.ai.waves, 0);
  }
  assert.equal(command(easy, [player(easy, "hero").id], "cast", { slot: 4, ...camps[20] }), null);
});

test("a normal Reach rival develops, crosses a bridge and threatens the unattended keep", () => {
  const g = createGame({ map: "reach", difficulty: 1 });
  const keep = player(g, "keep");
  step(g, 100);
  assert.equal(g.ai.waves, 0);
  assert.ok(g.sides[1].tier >= 2);
  assert.ok(g.sides[1].camps >= 1);
  let crossed = false;
  // A light first wave may trade with guardians. The hero leads the next assault.
  const deadline = g.ai.raid + 95 + 65;
  let scoutingWave = false;
  while (g.time < deadline && keep.hp === keep.maxHp && g.winner === null) {
    step(g, 0.5);
    if (g.ai.waves === 1 && !scoutingWave) {
      const scouts = g.entities.filter((e) => g.ai.incoming.ids.includes(e.id));
      assert.ok(scouts.length && scouts.length <= 5);
      assert.ok(scouts.every((e) => e.kind !== 'hero' && e.kind !== 'siege'));
      scoutingWave = true;
    }
    if (
      g.entities.some(
        (e) => e.team === 1 && e.speed && e.kind !== "worker" && Math.abs(e.x - riverX(e.z)) < 1.5,
      )
    )
      crossed = true;
  }
  assert.ok(scoutingWave);
  assert.ok(crossed);
  assert.ok(g.ai.waves > 0);
  assert.ok(keep.hp < keep.maxHp);
});
