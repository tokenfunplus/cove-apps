import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const base = new URL("../apps/cove/dings-diner/versions/0.1.1/package/", import.meta.url);
const source = ["core", "catalog", "memories"].map((key) => readFileSync(new URL(key + ".js", base), "utf8"));
const { DinerMemories, DinerCore } = vm.runInNewContext(source.join("\n") + "\n({DinerMemories,DinerCore})");
const { capture, recall, suggest } = DinerMemories;
const min = 60000;
const steak = {
  name: "Pan-seared steak",
  kind: "custom",
  station: "Pan B",
  hands: true,
  minutes: 12,
  wait: 6,
  cleanup: 1,
  art: "beef",
};
const complete = (dish) => ({
  phase: "served",
  id: "meal",
  target: 20 * min,
  servedAt: 21 * min,
  dishes: [{ ...dish, id: "d", start: 2 * min, due: 14 * min, end: 20 * min }],
});

test("one completed order becomes a detached recipe without personal IDs, times or extra fields", () => {
  const meal = complete({ ...steak, note: "discard", addedMinutes: 2 });
  const memory = capture(meal);
  assert.deepEqual(structuredClone(memory), { dishes: [{ ...steak, addedMinutes: 2 }] });
  meal.dishes[0].name = "Other";
  const copy = recall(memory);
  assert.deepEqual(structuredClone(copy), [steak]);
  copy[0].minutes = 46;
  assert.equal(memory.dishes[0].minutes, 12);
  assert.equal(suggest(memory, steak), 2);
});

test("the due time can drift without changing the requested increment", () => {
  const meal = { phase: "live", target: 12 * min, dishes: [{ id: "d", ...steak }] };
  const act = (m, type, at, extra = {}) => DinerCore.apply(m, { type, id: "d", ...extra }, at * min);
  const started = act(meal, "start", 0);
  const late = act(started, "extend", 16);
  assert.equal(late.dishes[0].due, 17 * min);
  // The action handler records only the explicit increment on the updated dish.
  late.dishes[0].addedMinutes = 1;
  const corrected = act(late, "correct", 17, { at: min });
  const done = act(corrected, "out", 20);
  assert.equal(capture(done), null);
  assert.equal(suggest(capture(act(done, "serve", 22)), steak), 1);
  assert.equal(suggest(capture(complete(steak)), steak), 0);
});

test("only offer a matching addition, with no replacement of a chosen duration or a running timer", () => {
  const memory = capture(complete({ ...steak, addedMinutes: 2 }));
  assert.equal(suggest(memory, { ...steak, name: "\u725b\u6392" }), 2);
  for (const change of [{ name: "Pepper steak" }, { minutes: 13 }, { station: "Pan A" }, { start: 0 }]) {
    assert.equal(suggest(memory, { ...steak, ...change }), 0);
  }
  const custom = { ...steak, name: "  Lemon  linguine  ", addedMinutes: 3 };
  assert.equal(suggest(capture(complete(custom)), { ...steak, name: "Lemon Linguine" }), 3);
  memory.dishes.push({ ...steak });
  assert.equal(suggest(memory, steak), 0);
});

test("missing or invalid memory does not produce broken orders or overlong timers", () => {
  for (const memory of [undefined, null, {}, { dishes: [null] }, { dishes: Array(5).fill(steak) }]) {
    assert.equal(recall(memory).length, 0);
    assert.equal(suggest(memory, steak), 0);
  }
  for (const bad of [{ name: "" }, { station: " " }, { minutes: 0 }, { hands: "no" }, { kind: {} }]) {
    assert.equal(capture(complete({ ...steak, ...bad })), null);
  }
  for (const addedMinutes of [-1, 1.5, 229, "3"]) {
    const memory = capture(complete({ ...steak, addedMinutes, art: "__proto__" }));
    assert.equal(suggest(memory, steak), 0);
    assert.equal(recall(memory)[0].art, undefined);
  }
});
