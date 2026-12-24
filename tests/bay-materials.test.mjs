import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const pkg = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const read = (name) => readFileSync(new URL(name + ".js", pkg), "utf8");
const T = runInNewContext(read("engine") + "\n;BayEngine", { AbortController });
// Only a 2D pixel buffer is required to inspect the generated PBR maps.
const document = {
  createElement(tag) {
    assert.equal(tag, "canvas");
    const canvas = {};
    canvas.getContext = () => ({
      canvas,
      fillRect() {},
      createImageData: (w, h) => ({ data: new Uint8ClampedArray(4 * w * h) }),
      putImageData: (im) => {
        canvas.pixels = im.data;
      },
    });
    return canvas;
  },
};
const {
  example,
  verify,
  packRoom,
  unpackRoom,
  bayStock,
  bayRecipe,
  baySurface,
  make,
  furnishBay,
} = runInNewContext(
  ["language", "logic", "navigation", "materials", "furniture"]
    .map(read)
    .join("\n") +
    "\n;({example,verify,packRoom,unpackRoom,bayStock,bayRecipe,baySurface,make,furnishBay})",
  { document, structuredClone, Math },
);

test("Original layouts keep their finishes and custom materials survive a Chat round trip", () => {
  const room = example();
  assert.deepEqual(verify(room), room);
  room.finish = bayRecipe("marble");
  for (const [i, kind] of Object.keys(bayStock).entries()) {
    room.items[i].finish = {
      ...bayRecipe(kind),
      gloss: i * 25,
      scale: 25 + i * 65,
    };
  }
  assert.deepEqual(
    structuredClone(unpackRoom(packRoom(room))),
    structuredClone(room),
  );
  for (const invalid of [
    { material: "glass" },
    { gloss: -1 },
    { gloss: 101 },
    { scale: 24 },
    { scale: 301 },
    { scale: 1.5 },
    { scale: "100" },
  ]) {
    const finish = { ...room.finish, ...invalid };
    assert.throws(() => verify({ ...room, finish }));
    assert.throws(() =>
      verify({ ...room, items: [{ ...room.items[0], finish }] }),
    );
  }
});
test("Independent texture scales and gloss use the actual material maps", () => {
  for (const kind of ["wood", "linen", "leather", "marble", "concrete"]) {
    const sample = (overrides) =>
      baySurface(T, { ...bayRecipe(kind), ...overrides }, "#a47760", "wood");
    const a = sample({ scale: 50, gloss: 20 }),
      b = sample({ scale: 100, gloss: 80 });
    assert.ok(a.roughness > b.roughness);
    assert.equal(a.map.repeat.x, 2 * b.map.repeat.x);
    assert.equal(a.map.repeat.y, 2 * b.map.repeat.y);
    assert.notEqual(a.map, b.map);
    assert.equal(a.map.source, b.map.source);
    assert.equal(a.bumpMap, a.roughnessMap);
    assert.equal(a.bumpMap.repeat.x, a.map.repeat.x);
    assert.notEqual(a.map.image, a.bumpMap.image);
    for (const [texture, channel] of [
      [a.map, 0],
      [a.bumpMap, 0],
      [a.roughnessMap, 1],
    ]) {
      const pixels = texture.image.pixels;
      assert.ok(
        pixels.some((v, i) => i % 4 === channel && v !== pixels[channel]),
        kind,
      );
    }
  }
});
test("Ganged cabinet doors rotate independently at custom sizes and close exactly", () => {
  const room = example();
  room.items = [
    make("box", 10, 10, 10),
    { ...make("box", 11, 115, 55, 1), w: 125, d: 25 },
    make("lamp", 12, 33, 55),
    make("lamp", 13, 180, 65),
  ];
  for (const item of room.items) item.finish = bayRecipe("wood");
  const scene = new T.Scene();
  const { actions, bulbs } = furnishBay(T, room, scene);
  scene.updateMatrixWorld(true);
  assert.deepEqual(
    Array.from(bulbs, (b) => b.id),
    ["12", "13"],
  );
  assert.notEqual(bulbs[0].material, bulbs[1].material);
  assert.deepEqual(
    Array.from(actions, (a) => a.id),
    ["cabinet-10", "cabinet-11"],
  );
  const positions = (action) =>
    Array.from(action.targets, (m) => m.matrixWorld.toArray());
  const start = actions.map(positions);
  actions[1].set(1);
  assert.deepEqual(positions(actions[0]), start[0]);
  assert.notDeepEqual(positions(actions[1]), start[1]);
  // Non-uniform scaling must never shorten a door as it swings forward.
  const length = (matrix) => Math.hypot(...matrix.slice(0, 3));
  positions(actions[1]).forEach((matrix, i) =>
    assert.ok(Math.abs(length(matrix) - length(start[1][i])) < 1e-6),
  );
  actions[1].set(0);
  assert.deepEqual(actions.map(positions), start);
});
