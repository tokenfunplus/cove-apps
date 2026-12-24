import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const folder = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const source = (name) => readFileSync(new URL(name, folder), "utf8");
const module = { exports: {} };
runInNewContext(source("language.js") + "\n" + source("logic.js"), { module });
const b = module.exports;
const copy = (x) => JSON.parse(JSON.stringify(x));
test("Bay keeps an exact door arc including hinge, outside corner and tangent", () => {
  const plan = { ...b.example(), door: 80, offset: 100, d: 300 };
  const check = (x, y) =>
    b.issues({ ...plan, items: [{ ...b.make("box", 1, x, y), w: 10, d: 10 }] })
      .length;
  assert.equal(check(90, 280), 0);
  assert.equal(check(91, 280), 1);
  assert.equal(check(159, 240), 1);
  assert.equal(check(170, 220), 0);
  assert.equal(check(180, 280), 0);
  assert.equal(check(148, 226), 0);
  assert.equal(check(148, 227), 1);
  // A 20 by 99 triangle touches the 101 cm swing exactly.
  plan.door = 101;
  assert.equal(check(120, 191), 0);
  assert.equal(check(120, 192), 1);
});
test("Bay rotates footprints, flags wall and solid overlap and permits rugs and touching edges", () => {
  const p = b.example();
  assert.equal(b.issues(p).length, 0);
  const a = b.make("desk", 1, 1, 1),
    z = b.make("box", 2, 131, 2);
  p.items = [a, z, b.make("rug", 3, 0, 0)];
  assert.equal(b.issues(p).length, 0);
  z.x--;
  assert.equal(b.issues(p).length, 1);
  b.turn(a, p);
  assert.equal(b.issues(p).length, 0);
  assert.deepEqual(copy(b.footprint(a)), { w: 65, d: 130 });
  z.x = 390;
  assert.match(b.issues(p)[0].msg, /wall/);
});
test("Bay accepts explicit units, rejects ambiguous triples, fractions and bare sizes", () => {
  for (const [s, result] of [
    ["Width: 1300 mm Depth: 0.65 m", [130, 65]],
    ["90 × 72 cm", [90, 72]],
    ['10" x 20"', [25, 51]],
    ["2.3m x 89cm", [230, 89]],
    ["18 x 16", []],
    ["120 x 45 x 78 cm", []],
    ["18 1/2 x 10 in", []],
    ["1,5 x 2 m", []],
  ])
    assert.deepEqual(copy(b.parseSize(s)), result, s);
});
test("Bay projection and placement round-trip integer floor positions", () => {
  const project = runInNewContext(source("view.js") + "\nprojection", {
    range: (x, a, b) => Math.max(a, Math.min(x, b)),
  });
  const room = b.example();
  for (const mode of [true, false]) {
    const p = project(room, mode),
      o = p.at(0, 0);
    for (const [x, y] of [
      [0, 0],
      [120, 30],
      [310, 225],
    ]) {
      const q = p.at(x, y);
      assert.deepEqual(
        copy(p.shift(q[0] - o[0], q[1] - o[1]).map(Math.round)),
        [x, y],
      );
    }
  }
  const item = b.make("lamp", 8, 0, 0);
  b.place(room, item);
  assert.equal(b.issues({ ...room, items: [...room.items, item] }).length, 0);
});
test("Bay rejects invalid imports and model changes outside the furniture contract", () => {
  const room = b.example(),
    json = b.packRoom(room);
  assert.deepEqual(copy(b.unpackRoom(json)), copy(room));
  const positions = room.items.map(({ id, x, y, r }) => ({ id, x, y, r }));
  assert.deepEqual(
    copy(b.proposed(room, JSON.stringify(positions))),
    copy(room),
  );
  assert.throws(() => b.proposed(room, "[]"));
  positions[1].x = -1;
  assert.throws(() => b.proposed(room, JSON.stringify(positions)));
  positions[1].x = 20;
  positions[1].y = 120;
  assert.throws(() => b.proposed(room, JSON.stringify(positions)));
  room.items[0].tone = '"><script>';
  assert.throws(() => b.verify(room));
  room.items[0].tone = "#aaccee";
  room.items.push(room.items[1]);
  assert.throws(() => b.verify(room));
});

test("Bay finds the nearest clear whole-centimetre spot at an inward door, even between furniture", () => {
  const { make, relocate, issues } = b;
  const plan = {
    ...b.example(),
    w: 150,
    d: 150,
    offset: 45,
    door: 65,
    win: 0,
    window: 0,
  };
  const moved = { ...make("table", 4, 69, 118), w: 33, d: 28 };
  plan.items = [
    { ...make("desk", 2, 1, 0), w: 44, d: 110 },
    { ...make("box", 3, 110, 78), w: 39, d: 40 },
    moved,
  ];
  assert.deepEqual(copy(issues(plan).map((conflict) => conflict.ids)), [
    [moved.id],
  ]);
  let best = Infinity;
  const from = { ...moved };
  for (let y = 0; y <= plan.d - moved.d; y++)
    for (let x = 0; x <= plan.w - moved.w; x++) {
      moved.x = x;
      moved.y = y;
      if (!issues(plan).length)
        best = Math.min(best, (from.x - x) ** 2 + (from.y - y) ** 2);
    }
  Object.assign(moved, from);
  assert.ok(relocate(plan, moved));
  assert.equal(issues(plan).length, 0);
  assert.equal((from.x - moved.x) ** 2 + (from.y - moved.y) ** 2, best);
});
test("Bay leaves an impossible placement unchanged and respects rug overlaps", () => {
  const room = b.example(),
    piece = b.make("lamp", 5, 130, 95);
  room.items = [piece, { ...b.make("bed", 6, 0, 0), w: room.w, d: room.d }];
  const before = copy(room);
  assert.equal(b.relocate(room, piece), false);
  assert.deepEqual(copy(room), before);
  room.items[1].type = "rug";
  assert.ok(b.relocate(room, piece));
  assert.equal(b.issues(room).length, 0);
});
test("Bay keeps paint references independent for two views and a shelf in the same document", () => {
  const { scene, example, furnitureThumb, kit } = runInNewContext(
    ["language.js", "logic.js", "view.js"].map(source).join("\n") +
      "\n;({scene,example,furnitureThumb,kit})",
    { esc: String },
  );
  const svg = [
    scene(example(), true, 2, true, { showMeasures: true }),
    scene(example(), true),
    scene(example(), false),
    ...Object.keys(kit).map((k) => furnitureThumb(k)),
    furnitureThumb("sofa", "#b41237"),
  ];
  const unique = new Set();
  assert.ok(svg[0].includes("97 cm"));
  for (const layer of svg) {
    assert.doesNotMatch(layer, /NaN|undefined|Infinity/);
    const ids = new Set(
      [...layer.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]),
    );
    for (const id of ids) {
      assert.ok(!unique.has(id));
      unique.add(id);
    }
    for (const [, id] of layer.matchAll(/url\(#([^)]+)\)/g))
      assert.ok(ids.has(id));
  }
  assert.ok(unique.size > 10);
});
