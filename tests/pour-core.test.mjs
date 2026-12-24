import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pour/versions/0.4.2/package/core.js";

const { presets, brewers, validate, scaleStages, spreadStages, fmtTime, parseTime, parseNote } =
  globalThis.PourCore;
const classic = presets[0];
const grams = (recipe) => recipe.stages.map((s) => s.water);
const starts = (recipe) => recipe.stages.map((s) => s.at);
const note = (text, base = classic) => {
  const { recipe, error } = parseNote(text, base);
  assert.equal(error, "", text + " — " + error);
  assert.equal(validate(recipe), "");
  return recipe;
};

test("every starter recipe has a usable schedule and an identifiable dripper", () => {
  assert.equal(new Set(presets.map((p) => p.id)).size, presets.length);
  for (const p of presets) {
    assert.equal(validate(p), "", p.name);
    assert.ok(p.description && p.grind);
    assert.ok(brewers.includes(p.brewer));
    assert.equal(p.count, p.stages.length);
  }
  assert.equal(classic.name, "Classic V60");
  assert.deepEqual([classic.dose, classic.water, classic.temp, classic.duration], [15, 225, 92, 135]);
  assert.deepEqual(grams(classic), [30, 95, 100]);
  assert.deepEqual(starts(classic), [0, 30, 70]);
});

test("count-only records need no guessed stage details and can use decimal coffee and temperature", () => {
  const base = { ...classic, stages: [], temp: 91.5, dose: 14.8 };
  assert.equal(validate(base), "");
  assert.equal(validate({ ...base, count: 1, dose: 1, water: 10, duration: 10, temp: 40 }), "");
  assert.equal(validate({ ...base, count: 12, dose: 200, water: 3000, duration: 3600, temp: 100 }), "");
  const invalid = {
    brewer: [null, " "],
    count: [0, 1.2, 13],
    dose: [0.9, NaN, "15", 200.1],
    temp: [39.9, 100.1, Infinity],
    water: [9, 10.1, 3001],
    duration: [9, 135.3, 3601],
    rating: [-1, 6, 1.5],
    stages: [null, "3"],
  };
  for (const [field, values] of Object.entries(invalid)) {
    for (const value of values) assert.ok(validate({ ...base, [field]: value }), field + " = " + value);
  }
});

test("detailed records check every pour, including the final drawdown and sum", () => {
  for (const stages of [
    classic.stages.slice(1),
    [null, null, null],
    ...[
      [0, { at: 1 }],
      [1, { at: 0 }],
      [1, { at: 1.1 }],
      [1, null],
      [2, { at: 135 }],
      [2, { at: 29 }],
      [2, { water: -1 }],
      [2, { water: 0 }],
      [2, { water: 99 }],
      [2, { water: 99.5 }],
    ].map(([i, change]) => classic.stages.with(i, change && { ...classic.stages[i], ...change })),
  ])
    assert.ok(validate({ ...classic, stages }));
});

test("scaling respects the original proportions, exact gram total, minimum 1 g and stage timing", () => {
  const before = structuredClone(classic);
  const stages = scaleStages(classic.stages, 300);
  assert.deepEqual(grams({ stages }), [40, 127, 133]);
  assert.deepEqual(starts({ stages }), starts(classic));
  assert.deepEqual(scaleStages(classic.stages, 225), classic.stages);
  stages[0].name = "New name";
  assert.deepEqual(classic, before);
  const uneven = [1, 1, 1, 2997].map((water) => ({ water }));
  assert.deepEqual(
    scaleStages(uneven, 10).map((s) => s.water),
    [1, 1, 1, 7],
  );
  for (const invalid of [0, 10.5, NaN, 3001]) assert.deepEqual(scaleStages(classic.stages, invalid), []);
  assert.deepEqual(scaleStages(Array(12).fill({ water: 1 }), 10), []);
  assert.deepEqual(scaleStages([{ water: 0 }], 30), []);
  assert.deepEqual(scaleStages([], 300), []);
});

test("generated schedules stay feasible at all supported counts, including short brews", () => {
  for (let count = 1; count <= 12; count++) {
    for (const water of [10, 11, 12, 227, 3000]) {
      for (const duration of [10, 11, 12, 135, 3600]) {
        const stages = spreadStages(count, water, duration);
        if (count > Math.min(water, duration)) {
          assert.deepEqual(stages, []);
          continue;
        }
        assert.equal(stages.length, count);
        assert.equal(validate({ ...classic, count, stages, water, duration }), "");
        const scaled = scaleStages(stages, 241);
        assert.equal(validate({ ...classic, count, stages: scaled, water: 241, duration }), "");
      }
    }
  }
  for (const count of [0, 2.5, 13, Infinity]) assert.deepEqual(spreadStages(count, 250, 150), []);
});

test("time input handles plain seconds, m:ss and invalid values", () => {
  for (const seconds of [0, 1, 59, 60, 125, 3600]) assert.equal(parseTime(fmtTime(seconds)), seconds);
  assert.equal(parseTime(" 125 "), 125);
  assert.equal(fmtTime(125), "2:05");
  for (const invalid of ["", "-1", "2:", "1:60", "2:5", "2:5s", "1.5", null, NaN]) {
    assert.ok(Number.isNaN(parseTime(invalid)), String(invalid));
  }
});

test("quick entry distinguishes cumulative scale readings from water increments", () => {
  const { recipe, matched, error } = parseNote("V60 15g 92°C 3 pours 30/125/225 2:05");
  assert.equal(error, "");
  assert.deepEqual(matched.sort(), ["brewer", "count", "dose", "duration", "stages", "temp", "water"]);
  assert.deepEqual(grams(recipe), [30, 95, 100]);
  assert.equal(recipe.duration, 125);
  assert.deepEqual(note("v60 15 g 92 C 30g + 95g + 100g 125s"), recipe);
  assert.deepEqual(grams(note("30/90/150/225 4 pours")), [30, 60, 60, 75]);
  assert.deepEqual(grams(note("30+65+65+65", { ...classic, stages: [] })), [30, 65, 65, 65]);
});

test("a written count without details clears the old schedule even for an unchanged count", () => {
  const parsed = note("Origami 18g 90C 4 pours");
  assert.deepEqual(
    [parsed.brewer, parsed.dose, parsed.temp, parsed.count, parsed.stages],
    ["Origami", 18, 90, 4, []],
  );
  const zh = note("V60 15\u514b 92\u5ea6 3\u6bb5 225\u514b\u6c34");
  assert.deepEqual([zh.dose, zh.temp, zh.count, zh.water, zh.stages], [15, 92, 3, 225, []]);
  assert.equal(note("16\u514b\u7c89 \u6c34240\u514b 2\u520605\u79d2").duration, 125);
  assert.equal(note("Kalita Wave 16.5g 264g water 93.5\u2103 2min 5s").temp, 93.5);
});

test("ratios calculate rounded water without treating 1:15 as elapsed time", () => {
  const parsed = note("17.5g 1:15");
  assert.equal(parsed.water, 263);
  assert.equal(parsed.duration, classic.duration);
  assert.equal(note("1:15 2:05").duration, 125);
  assert.equal(note("time 1:15").duration, 75);
  assert.equal(note("1:15.5").water, 233);
  assert.equal(note("ratio 1:21").water, 315);
  assert.equal(note("2:15").water, classic.water);
});

test("bounded quick entry rejects contradictory, malformed and empty data", () => {
  for (const input of [
    "",
    "a lovely cup",
    "15g".repeat(200),
    "30/95/90",
    "30/-10/200",
    "30+0+100",
    "30/100+125",
    "30/125/225 4 pours",
    "30/125/225 250g water",
    "30/125/225 1:16",
    "0 pours",
    "3001g water",
    "V60 Origami",
    "2:60",
    "101C",
    "2.5 pours",
    "30.5+100+100",
    "1:15 1:16",
    "93C 89C",
  ]) {
    assert.ok(parseNote(input).error, input);
    assert.match(parseNote(input, classic, true).error, /\p{Script=Han}/u);
  }
});

test("quick entry leaves the source recipe and personal tags untouched", () => {
  const original = { ...classic, bean: "Daily", tags: ["Sweet"], notes: "Try again." };
  const before = structuredClone(original);
  const changed = note("water 300g", original);
  assert.equal(changed.bean, "Daily");
  assert.equal(changed.notes, "Try again.");
  assert.deepEqual(grams(changed), [40, 127, 133]);
  changed.tags.push("Bright");
  changed.stages[0].water = 50;
  assert.deepEqual(original, before);
});

test("explicit water and coffee labels keep their weights in either order", () => {
  for (const input of [
    "150g water 10g coffee",
    "10g coffee 150g water",
    "water 150g coffee 10g",
    "coffee 10 grams water 150 grams",
    "10g coffee 150g",
    "10g water 150g",
    "150g water 10g",
    "10g \u6c34150g",
    "V60 150\u514b\u6c34 10\u514b\u7c89 90\u5ea6 3\u6bb5 2:00",
    "10\u514b\u7c89150\u514b\u6c34",
    "\u6c34\u91cf\uff1a150g\uff0c\u7c89\u91cf\uff1a10g",
    "\u7c89\u91cf10 \u6c34\u6e2991 \u6c34\u91cf150",
  ]) {
    const r = note(input);
    assert.deepEqual([r.dose, r.water], [10, 150], input);
  }
  for (const input of ["10g coffee 15g coffee", "water 150g water 250g", "150g water 10g coffee 1:16"])
    assert.ok(parseNote(input).error, input);
});

test("quick entry reads minute labels and keeps the method name separate from time", () => {
  for (const [input, seconds] of [
    ["2\u5206", 120],
    ["2\u5206\u949f10\u79d2", 130],
    ["2\u5206\u534a", 150],
    ["\u7528\u65f6\uff1a1:15", 75],
    ["4:6\u6cd5 20g 300g 3:30", 210],
    ["2m", 120],
    ["2min 10s", 130],
  ])
    assert.equal(note(input).duration, seconds, input);
  assert.ok(parseNote("2\u5206\u949f60\u79d2").error);
  assert.ok(parseNote("4:6").error);
});

test("accepted history survives a rename and ignores reassignments and replacements", () => {
  const old = { id: "x", bean: "Batch" };
  const other = { id: "y", bean: "Batch" };
  const legacy = { id: "original", name: "Batch" };
  const renamed = { ...legacy, name: "Winter", claims: [old] };
  const replacement = { id: "new", name: "Batch", claims: [] };
  const lookup = PourCore.bagLookup([renamed, replacement]);
  assert.equal(lookup(old), renamed);
  assert.equal(lookup(other), undefined);
  assert.equal(lookup({ ...old, bean: "Another lot" }), undefined);
  assert.equal(lookup({ ...old, beanId: "deleted" }), undefined);
  assert.equal(lookup({ ...old, beanId: "new" }), replacement);
  assert.equal(PourCore.bagLookup([legacy])(old), legacy);
  assert.equal(PourCore.bagLookup([{ ...legacy, includeUnlinked: false }])(old), undefined);
  assert.equal(PourCore.bagLookup([legacy, renamed])(old), renamed);
});
