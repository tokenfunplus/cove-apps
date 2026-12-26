import test from "node:test";
import assert from "node:assert/strict";
import {
  estimate,
  plan,
  kitchen,
  pauseOrResume,
} from "../apps/cove/sizzle/versions/0.1.12/package/schedule.js";
import { recipes } from "../apps/cove/sizzle/versions/0.1.12/package/recipes.js";
import { plannerPantry } from "../apps/cove/sizzle/versions/0.1.12/package/planner.js";
import { restoreCooking } from "../apps/cove/sizzle/versions/0.1.12/package/cooking.js";

const minute = 60_000;
const dish = (...steps) => ({
  steps: steps.map(([minutes, tool, passive = false]) => ({ minutes, tool, passive })),
});
const roast = dish([2, "pan"], [10, "pan", true], [1, "pan"]);
const rice = dish([1, "pot"], [7, "pot", true], [1, "none"]);
const greens = dish([2, "board"], [4, "pan"]);
const progress = () => ({
  running: [{ dish: 0, step: 1, id: "0:1", until: 12 * minute }],
  completed: ["0:0"],
  pausedAt: 0,
  startedAt: 0,
});

test("updating a pantry replaces changed amounts and leaves unrelated stock intact", () => {
  const saved = [
    { key: "tomato", qty: 1, unit: "pc" },
    { key: "garlic", qty: 2, unit: "clove" },
  ];
  const read = [
    { key: "tomato", qty: 3, unit: "pc" },
    { key: "egg", qty: 2, unit: "pc" },
  ];
  assert.deepEqual(plannerPantry(saved, read, "update"), [...read, saved[1]]);
  assert.deepEqual(plannerPantry(saved, read, "replace"), read);
  assert.deepEqual(plannerPantry(saved, read, "keep"), saved);
  assert.equal(saved[0].qty, 1);
  assert.equal(read.length, 2);
});

test("hot food keeps the pan between steps while other tools are available", () => {
  assert.deepEqual(
    plan([roast, greens]).map(({ id, start, end }) => [id, start, end]),
    [
      ["0:0", 0, 2],
      ["0:1", 2, 12],
      ["1:0", 2, 4],
      ["0:2", 12, 13],
      ["1:1", 13, 17],
    ],
  );
  assert.equal(estimate([roast, rice]), 13);
  assert.equal(estimate([]), 0);
});

test("interleaving never skips a prerequisite or releases a timer automatically", () => {
  const state = progress();
  const later = dish([2, "pan"], [3, "none"]);
  for (const time of [4, 12, 99]) {
    const view = kitchen([roast, later], state, time * minute);
    assert.equal(view.first.id, "0:1");
    assert.deepEqual(
      view.queue.map((s) => s.id),
      ["0:2", "1:0", "1:1"],
    );
  }
  state.running = [];
  state.completed.push("0:1");
  assert.equal(kitchen([roast, later], state, 13 * minute).first.id, "0:2");
});

test("a simmer and an independent task can run together; changes update the forecast", () => {
  const state = progress();
  const view = kitchen([roast, greens], state, 3 * minute);
  assert.deepEqual(
    view.parallel.map((s) => s.id),
    ["0:1"],
  );
  assert.equal(view.first.id, "1:0");
  assert.equal(view.remaining, 14);
  state.running[0].until += minute;
  const later = kitchen([roast, greens], state, 3 * minute);
  assert.equal(later.remaining, 15);
  assert.deepEqual(state.completed, ["0:0"]);
});

test("the next timer to expire comes forward without releasing either tool", () => {
  const state = progress();
  state.completed.push("1:0");
  state.running.push({ dish: 1, step: 1, id: "1:1", until: 9 * minute });
  const view = kitchen([roast, rice], state, 9 * minute);
  assert.equal(view.first.id, "1:1");
  assert.equal(view.first.end, 0);
  assert.equal(view.parallel[0].id, "0:1");
  assert.equal(view.parallel[0].end, 3);
  assert.deepEqual(state.completed, ["0:0", "1:0"]);
});

test("pause survives a JSON round trip and shifts elapsed and remaining time together", () => {
  const state = progress();
  state.running.push({ dish: 1, step: 0, id: "1:0", until: 4 * minute });
  pauseOrResume(state, 3 * minute);
  const restored = JSON.parse(JSON.stringify(state));
  assert.equal(kitchen([roast, greens], restored, 102 * minute).remaining, 14);
  pauseOrResume(restored, 104 * minute);
  assert.equal(restored.pausedAt, 0);
  assert.equal(restored.startedAt, 101 * minute);
  assert.deepEqual(
    restored.running.map((s) => s.until),
    [113 * minute, 105 * minute],
  );
  assert.equal(kitchen([roast, greens], restored, 104 * minute).remaining, 14);
});

test("pairs of built-in recipes preserve dish order, tool exclusivity and one active cook", () => {
  for (const first of recipes)
    for (const second of recipes) {
      const dishes = [first, second];
      const slots = plan(dishes);
      const next = [0, 0];
      const until = [0, 0];
      const tools = new Map();
      let cookFree = 0;
      for (const slot of slots) {
        const { dish, step, start, end } = slot;
        const part = dishes[dish].steps[step];
        assert.equal(step, next[dish]++);
        assert.ok(start >= until[dish]);
        until[dish] = end;
        assert.equal(end - start, part.minutes);
        if (part.tool !== "none") {
          assert.ok(start >= (tools.get(part.tool) || 0));
          tools.set(part.tool, end);
        }
        if (!part.passive) {
          assert.ok(start >= cookFree);
          cookFree = end;
        }
      }
      assert.deepEqual(
        next,
        dishes.map((r) => r.steps.length),
      );
    }
});

const pair = (...ids) => ids.map((id) => recipes.find((r) => r.id === id));
const braise = pair("braised-pork", "garlic-lettuce");
const simmering = () => ({
  running: [{ dish: 0, step: 3, id: "0:3", until: 56 * minute }],
  completed: ["0:0", "0:1", "0:2", "1:0"],
  pausedAt: 0,
  startedAt: 0,
});

test("prep happens during the braise, but lettuce is fried only minutes before serving", () => {
  const slots = plan(braise);
  assert.deepEqual(
    slots.filter((s) => s.dish === 1).map((s) => [s.start, s.end]),
    [
      [16, 20],
      [52, 54],
      [54, 56],
    ],
  );
  assert.equal(estimate(braise), 60);
  const sample = plan(pair("tomato-egg", "cucumber"));
  assert.ok(sample.find((s) => s.id === "1:0").end <= sample.find((s) => s.id === "0:1").start);
  assert.equal(sample.at(-1).end, 20);
});

test("a delayed start counts down, follows a timer extension and never delays a dish started manually", () => {
  const session = simmering();
  const before = kitchen(braise, session, 20 * minute);
  assert.equal(before.first.id, "0:3");
  assert.equal(before.upcoming.id, "1:1");
  assert.equal(before.upcoming.start, 32);
  assert.equal(kitchen(braise, session, 51 * minute).upcoming.start, 1);
  session.running[0].until += minute;
  assert.equal(kitchen(braise, session, 52 * minute).upcoming.start, 1);
  const ready = kitchen(braise, session, 53 * minute);
  assert.equal(ready.first.id, "1:1");
  assert.equal(ready.upcoming, null);
  assert.equal(ready.parallel[0].id, "0:3");
  session.completed.push("1:1");
  const early = kitchen(braise, session, 23 * minute);
  assert.equal(early.first.id, "1:2");
  assert.equal(early.first.start, 0);
});

test("legacy shopping checks are tied to ingredients after a change to stock, timers remain intact", () => {
  const empty = restoreCooking(braise, 2, []);
  const legacy = JSON.parse(empty.signature);
  legacy.push([
    ["carrot", "pc", 1.5, false, 0, 1.5],
    ["garlic", "clove", 2, false, 0, 2],
  ]);
  const session = {
    ...simmering(),
    phase: "run",
    checked: [1],
    bought: [0],
    signature: JSON.stringify(legacy),
  };
  const shopping = [
    { key: "garlic", unit: "clove", qty: 2, optional: false, have: 1, need: 1 },
    { key: "carrot", unit: "pc", qty: 1.5, optional: false, have: 1, need: 0.5 },
  ];
  const restored = restoreCooking(braise, 2, shopping, session);
  assert.equal(restored.phase, "run");
  assert.deepEqual(restored.running, session.running);
  assert.deepEqual(restored.completed, session.completed);
  assert.deepEqual(restored.bought, [{ key: "carrot", unit: "pc", qty: 2 }]);
  assert.equal(restored.checked.length, 1);
  assert.match(restored.checked[0], /garlic/);
  assert.deepEqual(restoreCooking(braise, 2, shopping.toReversed(), restored), restored);
  assert.equal(restoreCooking(braise, 3, shopping, restored).phase, "prep");
  assert.equal(restoreCooking(braise.toReversed(), 2, shopping, restored).phase, "prep");
});

test("following the live timers matches the estimate for every built-in recipe pair", () => {
  for (const a of recipes)
    for (const b of recipes) {
      const menu = [a, b],
        state = { running: [], completed: [] };
      const count = a.steps.length + b.steps.length;
      let time = 0;
      for (let i = 0; i < 3 * count && state.completed.length < count; i++) {
        const { first, upcoming } = kitchen(menu, state, time);
        const { id, dish, step, until } = first;
        if (until === undefined) {
          state.running.push({ id, dish, step, until: time + menu[dish].steps[step].minutes * minute });
        } else if (upcoming && time + upcoming.start * minute < until) {
          time += upcoming.start * minute;
        } else {
          time = Math.max(time, until);
          state.running = state.running.filter((slot) => slot.id !== id);
          state.completed.push(id);
        }
      }
      assert.equal(state.completed.length, count);
      assert.equal(time, estimate(menu) * minute, a.id + " + " + b.id);
    }
});

import { forServings, batchLabel } from "../apps/cove/sizzle/versions/0.1.12/package/schedule.js";

test("portion-aware prep, timers and hot sequences share one schedule", () => {
  const fried = recipes.find((d) => d.id === "fried-rice");
  const unchanged = structuredClone(fried);
  assert.deepEqual(
    [2, 3, 4, 12].map((n) => estimate([fried], n)),
    [10, 13, 19, 49],
  );
  const large = forServings(fried, 4);
  assert.deepEqual(
    large.steps.map((s) => s.batch || 0),
    [0, 1, 1, 2, 2],
  );
  assert.equal(batchLabel(large.steps[3], "en"), "Batch 2/2 · ");
  assert.equal(estimate([large]), estimate([fried], 4));
  const stew = forServings({ ...rice, servings: 2 }, 6);
  assert.equal(stew.steps[1].minutes, 7);
  assert.equal(stew.batches, 1);
  assert.equal(forServings({ ...rice, servings: 2 }, 7).batches, 2);
  assert.deepEqual(fried, unchanged);
});

test("scaled schedules cover every step for all built-in recipes at every supported yield", () => {
  for (const recipe of recipes) {
    for (let servings = 1; servings <= 12; servings++) {
      const scaled = forServings(recipe, servings);
      const slots = plan([scaled]);
      assert.equal(slots.length, scaled.steps.length, recipe.id);
      assert.equal(estimate([recipe], servings), slots.at(-1).end, recipe.id);
      assert.equal(new Set(slots.map((s) => s.id)).size, slots.length);
      assert.ok(slots.every((s) => s.end > s.start));
    }
  }
});

import { batchIngredients } from "../apps/cove/sizzle/versions/0.1.12/package/cooking.js";
import { clockStatus } from "../apps/cove/sizzle/versions/0.1.12/package/timer.js";
test("per-batch amounts add up, with whole eggs, and the compact timer follows the second batch", () => {
  const fried = recipes.find((d) => d.id === "fried-rice");
  const steps = forServings(fried, 5).steps;
  const amounts = [steps[1], steps[3]].map((step) => batchIngredients(fried, 5, step));
  assert.deepEqual(
    amounts.map((rows) => rows.find((r) => r.key === "egg").qty),
    [3, 2],
  );
  assert.deepEqual(
    amounts.map((rows) => rows.find((r) => r.key === "rice").qty),
    [375, 375],
  );
  const run = {
    phase: "run",
    batchTiming: true,
    completed: ["0:0", "0:1", "0:2"],
    running: [{ id: "0:3", dish: 0, step: 3, until: 9000 }],
  };
  assert.equal(clockStatus([fried], run, 1000, 5).ms, 8000);
});
