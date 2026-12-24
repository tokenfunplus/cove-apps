import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const pkg = new URL(
  "../apps/cove/bay/versions/1.5.0/package/",
  import.meta.url,
);
const source = [
  "language",
  "logic",
  "navigation",
  "samples",
  "space",
  "arrange",
  "studio",
  "film",
]
  .map((key) => readFileSync(new URL(key + ".js", pkg), "utf8"))
  .join("\n");
const {
  example,
  sampleHomes,
  verify,
  bayRooms,
  bayRoute,
  bayStanding,
  bayShotAt,
  lightingPresets,
  bayPrompt,
  bayLocalLayouts,
  bayAlternatives,
  packRoom,
  unpackRoom,
  issues,
} = runInNewContext(
  source +
    "\n({example,sampleHomes,verify,bayRooms,bayRoute,bayStanding,bayShotAt,lightingPresets,bayPrompt,bayLocalLayouts,bayAlternatives,packRoom,unpackRoom,issues})",
);
function furnished() {
  const p = example();
  p.items[1].locked = true;
  p.environment = "city";
  p.lighting = lightingPresets.Sunset;
  p.lights = {
    7: { level: 95, on: false, kelvin: 2650 },
    "ceiling-1": { level: 110, on: true, kelvin: 3200 },
  };
  p.trace = "data:image/jpeg;base64,/9j/QUJD";
  p.views = [
    {
      name: "Private lens",
      ...bayStanding(bayRooms(p)[0]),
      lighting: p.lighting,
      environment: "forest",
      lights: p.lights,
    },
  ];
  return p;
}
test("Private views round-trip locally, stay out of Chat, and are omitted from model prompts", () => {
  const p = furnished(),
    copy = verify(p);
  assert.deepEqual(structuredClone(copy), structuredClone(p));
  const card = packRoom(p);
  assert.doesNotMatch(card, /Private lens|jpeg;base64|views/);
  assert.match(card, /Gap .+ cm/);
  const back = unpackRoom(card);
  assert.equal(back.items[1].locked, true);
  assert.equal(back.lights["7"].on, false);
  assert.equal(back.environment, "city");
  p.title = "Private title";
  p.items[0].name = "Private rug";
  const prompt = bayPrompt(p, "Host friends", "Keep a reading nook", 75);
  assert.doesNotMatch(prompt, /Private|jpeg|lighting|forest|city/);
  assert.match(prompt, /"fixed":true/);
  assert.match(prompt, /reading nook/);
  assert.match(prompt, /75 cm/);
});
test("An invalid saved camera, light or lock never enters the draft", () => {
  for (const change of [
    (p) => (p.views[0].pos.x = NaN),
    (p) => (p.views[0].pitch = Infinity),
    (p) => (p.views[0].fov = 39),
    (p) => (p.views[0].lighting = { time: 500 }),
    (p) => (p.views = Array(9).fill(p.views[0])),
    (p) => (p.environment = "outdoors"),
    (p) => (p.lights["7"].level = 201),
    (p) => (p.lights["7"].kelvin = 2100),
    (p) => (p.lights["unknown"] = { ...p.lights["7"] }),
    (p) => (p.items[0].locked = "true"),
  ]) {
    const p = furnished();
    change(p);
    assert.throws(() => verify(p));
  }
  const plan = furnished();
  plan.items.pop();
  assert.equal(verify(plan).lights["7"], undefined);
});
test("Review keeps distinct valid AI options, rejects duplicate ids, fixed moves and collisions", () => {
  const p = furnished(),
    json = JSON.stringify(p);
  const move = (id, x, y) => ({ id, x, y, r: 0 });
  const plans = [
    { moves: [move(2, 101, 9)] },
    { moves: [move(4, 122, 146)] },
    { moves: [move(4, 133, 148)] },
  ];
  const options = bayAlternatives(p, JSON.stringify({ plans }));
  assert.equal(options.length, 2);
  assert.equal(options[0].items[3].x, 122);
  assert.equal(options[1].views[0].name, "Private lens");
  assert.equal(
    bayAlternatives(p, JSON.stringify({ plans: [plans[1], plans[1]] })).length,
    1,
  );
  for (const changes of [
    [move(2, 101, 9)],
    [move(4, 135, 45)],
    [move(4, 331, 280)],
    [move(4, 132, 143), move(4, 121, 144)],
    [move(0, 134, 141)],
  ]) {
    assert.throws(() =>
      bayAlternatives(p, JSON.stringify({ plans: [{ moves: changes }] })),
    );
  }
  assert.equal(JSON.stringify(p), json);
});
test("Local arrangement priorities keep fixtures fixed across the six furnished plans", () => {
  for (const { layout } of sampleHomes()) {
    for (const o of layout.items)
      if (["kitchen", "vanity", "bath", "sofa"].includes(o.type))
        o.locked = true;
    for (let n = 0; n < 3; n++) {
      const variants = bayLocalLayouts(layout, n, 60);
      assert.equal(
        new Set(variants.map((p) => JSON.stringify(p.items))).size,
        3,
      );
      for (const p of variants) {
        assert.equal(issues(verify(p)).length, 0);
        for (const [i, o] of layout.items.entries())
          if (o.locked) assert.equal(p.items[i], o);
      }
    }
  }
});
test("Automated room shots stay on clear floor space including cuts and the last frame", () => {
  for (const { layout } of sampleHomes()) {
    const route = bayRoute(layout),
      views = bayRooms(layout).map(bayStanding);
    const before = JSON.stringify(views);
    for (let i = 0; i <= 240; i++) {
      const { v, fade } = bayShotAt(views, route, i / 240);
      assert.ok(route.clear(v.pos.x, v.pos.z));
      assert.ok(fade >= 0 && fade <= 1 && v.fov <= 88 && v.fov >= 42);
    }
    assert.equal(JSON.stringify(views), before);
  }
});
