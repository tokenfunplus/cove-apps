import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pour/versions/1.0.0/package/flavors.js";

const { read } = globalThis.PourFlavors;
const empty = { tastes: [], issues: [] };
const note = (notes) => read({ notes });

test("explicit tags and repeated observations produce one signal per attribute", () => {
  const brew = Object.freeze({
    tags: Object.freeze([
      "Sweet",
      "Balanced",
      "bright",
      "Floral",
      "Clean",
      "Rich",
      "Sour",
      "Bitter",
      "Dry",
      "Sweet",
    ]),
    notes: "Sweet, BRIGHT, balanced, dry and bitter. \u751c\uff0c\u56de\u7518\uff0c\u82b1\u9999\u3002",
  });
  assert.deepEqual(read(brew), {
    tastes: ["balanced", "sweet", "bright", "floral", "rich", "clean"],
    issues: ["sour", "bitter", "dry"],
  });
  assert.deepEqual(read({ tags: ["Sweet"], notes: "not sweet" }).tastes, ["sweet"]);
});

test("aroma labels, unrelated fields and unknown data never imply a preference", () => {
  for (const brew of [null, {}, { tags: "Sweet", notes: 1 }, { tags: [null, 2, "__proto__"] }]) {
    assert.deepEqual(read(brew), empty);
  }
  assert.deepEqual(
    read({
      tags: ["Citrus", "Berry", "Honey", "Chocolate", "Nutty"],
      name: "Bright Origami",
      bean: "Floral",
      next: "More sweetness and a clean finish",
      rating: 5,
    }),
    empty,
  );
  assert.deepEqual(read({ rating: 0, notes: "clean" }), { tastes: ["clean"], issues: [] });
});

test("English notes distinguish bright acidity from sourness and avoid partial matches", () => {
  assert.deepEqual(note("Well-balanced, bright acidity, floral, sweet, full-bodied and clean."), {
    tastes: ["balanced", "sweet", "bright", "floral", "rich", "clean"],
    issues: [],
  });
  assert.deepEqual(note("Too acidic. Bitter and drying."), { tastes: [], issues: ["sour", "bitter", "dry"] });
  assert.deepEqual(read({ tags: ["Sour"] }), { tastes: [], issues: ["sour"] });
  assert.deepEqual(note("acidity, unbalanced, unsweetened, bittersweet, cleaning, dry process"), empty);
});

test("negated and reduced sensations do not spill into adjacent English observations", () => {
  for (const text of [
    "Not sweet, less bitter, no floral notes, not too acidic",
    "Neither bitter nor sour. No sweetness or brightness.",
    "The sweetness is missing. Isn't clean. It wasn\u2019t very rich.",
  ])
    assert.deepEqual(note(text), empty, text);
  assert.deepEqual(note("Less bitter but sweet with a clean finish, not dry."), {
    tastes: ["sweet", "clean"],
    issues: [],
  });
  assert.deepEqual(note("Sweet and not bitter, yet astringent."), { tastes: ["sweet"], issues: ["dry"] });
  assert.deepEqual(note("not sweet / too acidic / less bitter"), { tastes: [], issues: ["sour"] });
});

test("Chinese notes keep explicit observations on both sides of a contrast", () => {
  assert.deepEqual(
    note("\u592a\u9178\uff0c\u4e0d\u591f\u751c\uff0c\u6ca1\u6709\u82b1\u9999\uff0c\u4e0d\u82e6\u3002"),
    { tastes: [], issues: ["sour"] },
  );
  assert.deepEqual(
    note(
      "\u9178\u8d28\u660e\u4eae\uff0c\u82b1\u9999\u6e05\u6670\uff0c\u751c\u611f\u548c\u9178\u8d28\u5e73\u8861\uff0c\u53e3\u611f\u9187\u539a\uff0c\u5c3e\u97f5\u5e72\u51c0\u3002",
    ),
    {
      tastes: ["balanced", "sweet", "bright", "floral", "rich", "clean"],
      issues: [],
    },
  );
  assert.deepEqual(
    note(
      "\u6709\u70b9\u504f\u9178\uff0c\u4f46\u662f\u4e0d\u82e6\u4e0d\u6da9\uff0c\u56de\u7518\u660e\u663e\u3002",
    ),
    { tastes: ["sweet"], issues: ["sour"] },
  );
  assert.deepEqual(note("\u6ca1\u6709\u82b1\u9999\u4f46\u5f88\u751c\uff0c\u5c3e\u97f5\u82e6\u6da9\u3002"), {
    tastes: ["sweet"],
    issues: ["bitter", "dry"],
  });
  assert.deepEqual(
    note(
      "\u751c\u5ea6\u4e0d\u8db3\uff0c\u82b1\u9999\u4e0d\u660e\u663e\uff0c\u9178\u5ea6\u9002\u4e2d\uff0c\u4e0d\u5e72\u6da9\u3002",
    ),
    empty,
  );
  assert.deepEqual(note("\u6ca1\u4ec0\u4e48\u82b1\u9999\uff0c\u4e0d\u82e6\u6da9\u3002"), empty);
});

test("Negation and weak sensations do not become evidence in either language", () => {
  for (const text of [
    "\u4e0d\u662f\u5f88\u9178\uff0c\u5e76\u4e0d\u662f\u5f88\u82e6\uff0c\u82e6\u5473\u51e0\u4e4e\u6ca1\u6709\uff0c\u82e6\u5473\u4e0d\u5927",
    "\u751c\u611f\u8fd8\u4e0d\u591f\uff0c\u751c\u5ea6\u6709\u70b9\u4e0d\u8db3\uff0c\u82b1\u9999\u5f88\u5f31",
    "Sweetness was not noticeable. Floral notes were absent.",
    "The sourness is no longer there. Bitterness is very low.",
    "The bitterness isn't there. Sweetness wasn't obvious.",
    "\u751c\u611f\u6709\u70b9\u5f31\uff0c\u82e6\u5473\u5c11\u4e86",
  ])
    assert.deepEqual(note(text), empty, text);
  assert.deepEqual(
    note(
      "\u8fd9\u6b21\u8fc7\u9178\uff0c\u82e6\u5473\u51e0\u4e4e\u6ca1\u6709\uff0c\u4f46\u82b1\u9999\u5f88\u660e\u663e\u3002",
    ),
    {
      tastes: ["floral"],
      issues: ["sour"],
    },
  );
  assert.deepEqual(note("The sweetness is low, but bright and clean."), {
    tastes: ["bright", "clean"],
    issues: [],
  });
});
