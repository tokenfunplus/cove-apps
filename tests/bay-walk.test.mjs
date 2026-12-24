import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const pkg = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const source = (file) => readFileSync(new URL(file, pkg), "utf8");
const scripts = ["language.js", "logic.js", "navigation.js"]
  .map(source)
  .join("\n");
const copy = structuredClone;
const {
  bayRoute,
  lightingPresets,
  verify,
  make,
  example,
  packRoom,
  unpackRoom,
  summary,
  issues,
  relocate,
  proposed,
} = runInNewContext(
  scripts +
    "\n;({bayRoute, lightingPresets, verify, make, example, packRoom, unpackRoom, summary, issues, relocate, proposed})",
);
const empty = () => ({ ...example(), items: [], door: 0 });
const divider = { x: 200, y: 0, w: 1, d: 320 };
const image = "data:image/jpeg;base64,/9j/QUJD";
function studio() {
  return {
    ...empty(),
    trace: image,
    partitions: [{ ...divider }],
    lighting: { ...lightingPresets.Daylight },
  };
}

test("Bay moves across a rug, slides along a wall and stays inside all four room boundaries", () => {
  const room = empty();
  room.items.push(make("rug", 1, 24, 44));
  const route = bayRoute(room);
  const pos = { x: 64, z: 100 };
  route.move(pos, 120, 0);
  assert.deepEqual(pos, { x: 184, z: 100 });
  route.move(pos, -320, 80);
  assert.ok(pos.x >= 16 && pos.x <= 20);
  assert.ok(Math.abs(pos.z - 180) < 1e-6);
  assert.ok(route.clear(16, 16));
  assert.ok(route.clear(room.w - 16, room.d - 16));
  for (const xy of [
    [15, 33],
    [33, 15],
    [room.w - 15, 40],
    [40, room.d - 15],
    [NaN, 60],
    [42, Infinity],
  ]) {
    assert.equal(route.clear(...xy), false);
  }
});

test("Bay slides around the actual footprint of a rotated sofa", () => {
  const route = bayRoute({ ...empty(), items: [make("sofa", 1, 100, 40, 1)] });
  assert.ok(route.clear(230, 75));
  assert.equal(route.clear(142, 220), false);
  assert.ok(route.clear(204, 220));
  assert.equal(route.clear(203, 220), false);
  const pos = { x: 40, z: 110 };
  route.move(pos, 220, 55);
  assert.ok(pos.x >= 80 && pos.x <= 84);
  assert.ok(Math.abs(pos.z - 165) < 1e-6);
  route.move(pos, 0, 112);
  route.move(pos, 180, 0);
  assert.ok(pos.x >= 260 && pos.x <= 264);
  assert.ok(Math.abs(pos.z - 277) < 1e-6);
});

test("Bay stops a long diagonal step at a thin wall but permits map placement on both sides", () => {
  const route = bayRoute(studio());
  const left = route.find(60, 70);
  assert.deepEqual(copy(left), { x: 60, z: 70 });
  route.move(left, 320, 160);
  assert.ok(left.x >= 180 && left.x <= 184);
  assert.ok(Math.abs(left.z - 230) < 1e-6);
  const right = route.find(350, 170);
  assert.deepEqual(copy(right), { x: 350, z: 170 });
  route.move(right, -320, 0);
  assert.ok(right.x >= 217 && right.x <= 220);
  assert.ok(route.clear(right.x, right.z));
  assert.equal(route.find(200, 140, 8), null);
  const nearby = route.find(200, 140, 30);
  assert.ok(route.clear(nearby.x, nearby.z));
  assert.ok(Math.hypot(nearby.x - 200, nearby.z - 140) <= 30);
});

test("Bay can walk through an opening but cannot squeeze through a 30 cm gap", () => {
  for (const gap of [30, 48]) {
    const route = bayRoute({
      ...empty(),
      partitions: [
        { ...divider, d: 100 },
        { ...divider, y: 100 + gap, d: 220 - gap },
      ],
    });
    const pos = { x: 60, z: 100 + gap / 2 };
    route.move(pos, 280, 0);
    assert.ok(route.clear(pos.x, pos.z));
    if (gap === 30) assert.ok(pos.x >= 184 && pos.x < 200);
    else assert.equal(pos.x, 340);
  }
});

test("Bay chooses a clear entry and reports when the whole floor is blocked", () => {
  const room = example(),
    route = bayRoute(room);
  const entry = route.find();
  assert.ok(route.clear(entry.x, entry.z));
  assert.ok(entry.x >= room.offset && entry.x <= room.offset + room.door);
  const blocked = bayRoute({
    ...empty(),
    partitions: [{ x: 0, y: 0, w: room.w, d: room.d }],
  });
  assert.equal(blocked.find(), null);
});

test("Bay accepts every built-in light and rejects corrupt or incomplete settings", () => {
  for (const lighting of Object.values(lightingPresets)) {
    assert.deepEqual(
      copy(verify({ ...empty(), lighting }).lighting),
      copy(lighting),
    );
  }
  const room = studio();
  for (const [key, value] of Object.entries({
    time: 1261,
    azimuth: -66,
    sun: 201,
    fill: -1,
    lamp: 202,
    warmth: 2199,
    exposure: 39,
    softness: 101,
  })) {
    for (const invalid of [
      value,
      String(room.lighting[key]),
      null,
      undefined,
      NaN,
      room.lighting[key] + 0.1,
    ]) {
      assert.throws(
        () =>
          verify({ ...room, lighting: { ...room.lighting, [key]: invalid } }),
        /light/i,
      );
    }
  }
  assert.throws(() => verify({ ...room, lighting: null }));
});

test("Bay validates a bounded JPEG reference and partitions before updating the draft", () => {
  const room = studio();
  assert.deepEqual(copy(verify(room)), copy(room));
  for (const trace of [
    null,
    1,
    "",
    "https://example.invalid/plan.jpg",
    "data:image/svg+xml;base64,/9j/QUJD",
    "data:image/jpeg;base64,bad",
    image + "<",
    image + "A".repeat(125000),
  ]) {
    assert.throws(() => verify({ ...room, trace }));
  }
  const walls = Array.from({ length: 24 }, (_, i) => ({
    ...divider,
    x: i * 4,
  }));
  assert.equal(verify({ ...room, partitions: walls }).partitions.length, 24);
  for (const partitions of [
    null,
    {},
    [null],
    [...walls, divider],
    ...[
      { x: -1 },
      { x: 3.2 },
      { w: 0 },
      { d: -1 },
      { y: 1 },
      { x: 420 },
      { w: 221 },
      { y: "0" },
    ].map((fields) => [{ ...divider, ...fields }]),
  ]) {
    assert.throws(() => verify({ ...room, partitions }));
  }
});

test("Bay preserves private plan images locally but never packs or restores one through Chat", () => {
  const room = studio();
  room.items.push(make("chair", 2, 30, 66));
  const packed = packRoom(room);
  assert.equal(room.trace, image);
  assert.doesNotMatch(packed + summary(room), /trace|data:image|QUJD/);
  assert.match(packed, /Partition 1 × 320/);
  const expected = { ...room };
  delete expected.trace;
  assert.deepEqual(copy(unpackRoom(packed)), copy(expected));
  const forged = packed.replace(/}$/, ',"trace":"' + image + '"}');
  assert.deepEqual(copy(unpackRoom(forged)), copy(expected));
  assert.equal(verify(JSON.parse(JSON.stringify(room))).trace, image);
});

test("Bay flags rugs and rotated furniture crossing partitions, then finds the nearest legal edge", () => {
  const room = studio();
  const rug = { ...make("rug", 1, 180, 60), w: 40, d: 80 };
  const shelf = make("shelf", 2, 188, 60, 1);
  room.items = [rug, shelf];
  assert.deepEqual(copy(issues(room).map((issue) => issue.ids)), [[1], [2]]);
  assert.ok(relocate(room, rug));
  assert.deepEqual([rug.x, rug.y], [160, 60]);
  assert.ok(relocate(room, shelf));
  assert.deepEqual([shelf.x, shelf.y, shelf.r], [201, 60, 1]);
  assert.equal(issues(room).length, 0);
  const blocked = { ...make("rug", 3, 0, 0), w: room.w, d: room.d };
  const before = copy(blocked);
  assert.equal(relocate(room, blocked), false);
  assert.deepEqual(copy(blocked), before);
});

test("Bay checks a wall against the door arc and rejects model proposals through walls", () => {
  const room = studio();
  room.door = 80;
  room.offset = 100;
  const part = { x: 148, y: 246, w: 1, d: 10 };
  room.partitions = [part];
  assert.equal(issues(room).length, 0);
  part.y++;
  assert.match(issues(room)[0].msg, /door/);
  part.y--;
  room.items = [make("chair", 1, 0, 0)];
  const before = copy(room);
  assert.throws(
    () => proposed(room, JSON.stringify([{ id: 1, x: 130, y: 200, r: 0 }])),
    /partition/i,
  );
  assert.deepEqual(copy(room), before);
});

test("Bay can undo and redo a traced plan without changing a legacy draft or losing the reference", () => {
  // Exercise the actual editor history while isolating DOM painting and host persistence.
  const editor = runInNewContext(
    scripts +
      "\n" +
      source("app.js") +
      "\n;paint=remember=()=>{}; ({usePlan,historyStep,current:()=>room})",
    {
      document: { addEventListener() {} },
      guard: (fn) => fn,
      requireEditable() {},
      say() {},
      structuredClone,
    },
  );
  const old = copy(editor.current());
  assert.deepEqual(copy(unpackRoom(packRoom(old))), old);
  const plan = studio();
  editor.usePlan(plan);
  const checkpoint = copy(editor.current());
  assert.deepEqual(checkpoint, copy(plan));
  plan.partitions[0].x = 90;
  plan.lighting.sun = 0;
  assert.throws(() => editor.usePlan({ ...plan, trace: "invalid" }));
  editor.historyStep(false);
  assert.deepEqual(copy(editor.current()), old);
  editor.historyStep(true);
  assert.deepEqual(copy(editor.current()), checkpoint);
});

test("Bay finds the only clear camera centre in an off-grid 32 cm aisle", () => {
  const route = bayRoute({
    ...empty(),
    partitions: [
      { x: 0, y: 0, w: 144, d: 320 },
      { x: 176, y: 0, w: 244, d: 320 },
    ],
  });
  assert.ok(route.clear(160, 70));
  const start = route.find();
  assert.ok(start && route.clear(start.x, start.z));
  assert.equal(start.x, 160);
});
