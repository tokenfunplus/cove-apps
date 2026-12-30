import assert from "node:assert/strict";
import test from "node:test";
import { canBuild, command, createGame, step } from "../apps/cove/vale/versions/0.1.17/package/engine.js";
import {
  W,
  H,
  bridges,
  camps,
  mapId,
  mapName,
  mapDesc,
  mines,
  riverX,
  shops,
  starts,
  walkable,
  woods,
} from "../apps/cove/vale/versions/0.1.17/package/map.js";
import { choose, tr } from "../apps/cove/vale/versions/0.1.17/package/locale.js";

const hero = (g) => g.entities.find((e) => e.kind === "hero" && e.team === 0);
for (const [map, w, h, count] of [
  ["frost", 116, 96, 16],
  ["cinder", 132, 88, 18],
]) {
  test(map + " mirrors its resource and guard layout across the center", () => {
    const g = createGame({ map });
    assert.deepEqual(
      [mapId, g.map, W, H, camps.length, mines.length, shops.length],
      [map, map, w, h, count, 8, 4],
    );
    const { sites, boss } = g.objectives;
    for (const points of [starts, mines, camps, shops, woods, sites]) {
      for (let i = 0; i < points.length; i += 2) {
        const a = points[i],
          b = points[i + 1];
        assert.deepEqual([a.x + b.x, a.z + b.z, a.tier], [W, H, b.tier]);
        assert.ok(walkable(a.x, a.z) && walkable(b.x, b.z));
      }
    }
    assert.ok(g.entities.every((e) => walkable(e.x, e.z, e.r)));
    assert.deepEqual([boss.x, boss.z], [W / 2, H / 2]);
    assert.ok(walkable(boss.x, boss.z, 1));
    for (let z = 0; z <= H; z += 0.5) assert.ok(Math.abs(riverX(z) + riverX(H - z) - W) < 1e-8);
    for (const lang of ["zh", "ja", "ko"]) {
      choose(lang);
      for (const label of [mapName(map), mapDesc(map), count + " camps"]) assert.notEqual(tr(label), label);
    }
    choose("en");
  });

  test(map + " can be crossed by a hero at each of its three bridges", () => {
    const g = createGame({ map });
    const unit = hero(g);
    // Keep all stationary obstacles but remove combat for the travel test.
    g.entities = g.entities.filter((e) => e === unit || !e.speed);
    g.ai.next = 100;
    assert.equal(bridges.length, 3);
    for (const z of bridges) {
      const x = riverX(z);
      unit.x = x - 7;
      unit.z = z + 4;
      const dest = { x: x + 7, z: z + 4 };
      assert.equal(command(g, [unit.id], "move", dest), null);
      let entered = false;
      for (let i = 0; i < 240 && unit.order === "move"; i++) {
        step(g, 1 / 30);
        assert.ok(walkable(unit.x, unit.z));
        if (Math.abs(unit.x - riverX(unit.z)) < 1) {
          entered = true;
          assert.ok(Math.abs(unit.z - z) < 2.71);
        }
      }
      assert.ok(entered);
      assert.ok(Math.hypot(unit.x - dest.x, unit.z - dest.z) < 1);
    }
  });

  test(map + " allows mine expansion and the rival builds at a cleared mine", () => {
    const g = createGame({ map, difficulty: 1 });
    const probe = structuredClone(g);
    probe.entities = probe.entities.filter((e) => e.camp == null);
    const scout = hero(probe);
    for (const mine of mines.slice(2)) {
      scout.x = mine.x;
      scout.z = mine.z;
      assert.ok(
        Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).some(
          (a) => !canBuild(probe, "outpost", mine.x + 6 * Math.cos(a), mine.z + 6 * Math.sin(a)),
        ),
      );
    }
    step(g, 135);
    assert.ok(g.sides[1].camps > 0);
    assert.ok(
      g.entities.some(
        (e) => e.kind === "outpost" && e.team === 1 && Math.hypot(e.x - mines[3].x, e.z - mines[3].z) < 9,
      ),
    );
  });

  test(map + " has three distinct lane crossings and clear navigation points", () => {
    const g = createGame({ map, mode: "lanes" });
    const paths = g.lanes.paths;
    assert.equal(paths.length, 3);
    for (const [i, path] of paths.entries()) {
      assert.ok(path.some((p) => p.z === bridges[i] && p.x === riverX(p.z)));
      assert.ok(path.every((p) => walkable(p.x, p.z, 0.4)));
    }
  });
}
test("resuming matches in different biomes restores the correct map", () => {
  const games = ["vale", "frost", "reach", "cinder"].map((map) =>
    JSON.parse(JSON.stringify(createGame({ map }))),
  );
  for (const index of [1, 0, 3, 2, 1, 3, 0]) {
    const g = games[index];
    const u = hero(g);
    assert.equal(command(g, [u.id], "move", { x: u.x + 1, z: u.z - 1 }), null);
    assert.equal(mapId, g.map);
    assert.deepEqual([W, H], [g.objectives.boss.x * 2, g.objectives.boss.z * 2]);
  }
});
