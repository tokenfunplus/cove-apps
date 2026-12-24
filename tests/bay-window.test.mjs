import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const pkg = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const source = ["language", "logic", "navigation", "samples"]
  .map((name) => readFileSync(new URL(name + ".js", pkg), "utf8"))
  .join("\n");
const { bayRoute, sampleHomes, example, make } = runInNewContext(
  source + "\n;({bayRoute,sampleHomes,example,make})",
);

test("Window viewpoints are clear, face the glazing and leave the plan unchanged", () => {
  for (const { layout } of sampleHomes()) {
    for (const room of [layout, { ...layout, items: [] }]) {
      const before = JSON.stringify(room);
      const route = bayRoute(room);
      const shot = route.windowView();
      assert.ok(shot, room.title);
      assert.equal(shot.orbit, false);
      assert.equal(shot.yaw, -Math.PI / 2);
      const { x, z } = shot.pos;
      assert.ok(x >= 105 && x <= 140);
      assert.ok(z > room.win && z < room.win + room.window);
      assert.ok(route.clear(x, z));
      for (let i = 16; i < x; i++) assert.ok(route.clear(i, z), room.title);
      shot.pos.x = 0;
      assert.equal(route.windowView().pos.x, x);
      assert.equal(JSON.stringify(room), before);
    }
  }
});

test("An absent or fully blocked window does not offer a viewpoint", () => {
  const room = { ...example(), items: [] };
  assert.equal(bayRoute({ ...room, window: 0 }).windowView(), null);
  const obstruction = { x: 22, y: 0, w: 1, d: room.d };
  assert.equal(
    bayRoute({ ...room, partitions: [obstruction] }).windowView(),
    null,
  );
  const wallShelf = { ...make("shelf", 1, 4, 0, 3), w: room.d };
  assert.equal(bayRoute({ ...room, items: [wallShelf] }).windowView(), null);
  assert.ok(
    bayRoute({ ...room, items: [{ ...wallShelf, type: "rug" }] }).windowView(),
  );
});

test("A partial obstruction moves the camera to clear glass", () => {
  const room = {
    ...example(),
    items: [],
    partitions: [{ x: 10, y: 0, w: 1, d: 159 }],
  };
  const shot = bayRoute(room).windowView();
  assert.ok(shot && shot.pos.z >= 175);
  assert.ok(shot.pos.z < room.win + room.window);
});
