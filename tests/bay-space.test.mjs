import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const folder = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const src = [
  "language",
  "words",
  "trace-words",
  "space-words",
  "logic",
  "navigation",
  "samples",
  "space",
]
  .map((name) => readFileSync(new URL(name + ".js", folder), "utf8"))
  .join("\n");
const {
  sampleHomes,
  bayRooms,
  bayRoomAt,
  bayClearances,
  bayRoute,
  footprint,
  bayWallBetween,
  locale,
} = runInNewContext(
  src +
    "\n;({sampleHomes,bayRooms,bayRoomAt,bayClearances,bayRoute,footprint,bayWallBetween,locale:value=>bayLanguage=value})",
  { structuredClone },
);

test("Each furnished sample has unobstructed camera stops, with bedrooms and bathrooms distinguished", () => {
  for (const [i, { layout }] of sampleHomes().entries()) {
    const route = bayRoute(layout),
      before = JSON.stringify(layout),
      rooms = bayRooms(layout);
    assert.equal(rooms.length, [5, 5, 6, 6, 8, 1][i]);
    assert.equal(new Set(rooms.map((r) => r.name)).size, rooms.length);
    for (const s of rooms) {
      const { x, z } = s.pos;
      assert.ok(route.clear(x, z));
      assert.ok(Number.isFinite(s.pitch + s.yaw) && s.pitch < 0);
      const item = layout.items.find((o) => "piece-" + o.id === s.id);
      assert.ok(item);
      const { w, d } = footprint(item),
        target = { x: item.x + w / 2, z: item.y + d / 2 };
      assert.equal(bayWallBetween(s.pos, target, layout.partitions), false);
      assert.equal(s.yaw, Math.atan2(target.x - x, z - target.z));
      assert.equal(bayRoomAt(layout, target.x, target.z).id, s.id);
    }
    assert.equal(JSON.stringify(layout), before);
    const empty = { ...layout, items: [] };
    assert.equal(bayRooms(empty).length, [2, 3, 4, 4, 6, 1][i]);
  }
});

test("Light groups follow partitions, language and edits, even without furniture", () => {
  const plan = {
    w: 500,
    d: 350,
    items: [],
    partitions: [{ x: 250, y: 0, w: 1, d: 260 }],
  };
  assert.equal(bayRooms(plan).length, 2);
  assert.notEqual(bayRoomAt(plan, 245, 200).id, bayRoomAt(plan, 255, 200).id);
  for (const language of ["zh-Hans", "ko", "ja"]) {
    locale(language);
    assert.doesNotMatch(bayRoomAt(plan, 245, 200).name, /Room/);
  }
  locale("en");
  plan.partitions = [];
  assert.equal(bayRooms(plan).length, 1);
  plan.items = [{ x: 0, y: 0, w: 500, d: 350, r: 1, type: "rug" }];
  assert.equal(bayRooms(plan).length, 1);
  plan.items = [{ x: 0, y: 0, w: 500, d: 350, r: 0, type: "box", id: 1 }];
  assert.equal(bayRooms(plan).length, 0);
  assert.equal(bayRoomAt(plan, 1, 1), null);
});

test("Studio measures 46 cm between bed and rotated shelf using the selected strict threshold", () => {
  const { layout } = sampleHomes()[0];
  const bedAndShelf = (g) => g.ids.includes(5) && g.ids.includes(6);
  const gap = bayClearances(layout).find(bedAndShelf);
  assert.equal(gap.width, 46);
  assert.equal(gap.to.x - gap.from.x, 46);
  assert.equal(bayClearances(layout, 46).some(bedAndShelf), false);
  assert.ok(bayClearances(layout, 47).some(bedAndShelf));
  layout.items.push({
    id: 12,
    name: "Divider",
    type: "box",
    x: 310,
    y: 9,
    r: 0,
    w: 30,
    d: 154,
  });
  assert.equal(bayClearances(layout).some(bedAndShelf), false);
  layout.items.at(-1).d = 75;
  assert.ok(bayClearances(layout).find(bedAndShelf).from.z > 84);
});

test("Measure dining access, entry widths and thin wall gaps. Carpets do not consume walking space", () => {
  const plan = {
    w: 500,
    d: 400,
    offset: 60,
    door: 58,
    partitions: [
      { x: 260, y: 0, w: 1, d: 200 },
      { x: 260, y: 242, w: 1, d: 158 },
    ],
    items: [
      {
        id: 1,
        name: "Table",
        type: "dining",
        x: 40,
        y: 80,
        r: 1,
        w: 150,
        d: 170,
      },
      { id: 2, name: "Rug", type: "rug", x: 0, y: 0, w: 500, d: 400, r: 0 },
    ],
  };
  assert.deepEqual(
    Array.from(bayClearances(plan), (g) => g.width),
    [40, 42, 50, 58],
  );
  assert.ok(!bayClearances(plan).some((g) => g.ids.includes(2)));
});
