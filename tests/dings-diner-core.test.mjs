import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const path = new URL("../apps/cove/dings-diner/versions/0.1.1/package/core.js", import.meta.url);
const { plan, apply } = vm.runInNewContext(readFileSync(path, "utf8") + "\nDinerCore");
const min = 60000;
const target = Date.UTC(2026, 11, 26, 19);
const t = (offset) => target + offset * min;
const dish = (id, minutes, station, hands, wait = 0, cleanup = 0) =>
  ({ id, kind: id, name: id, minutes, station, hands, wait, cleanup });
const rice = dish("rice", 30, "rice", false, 15);
const eggs = dish("eggs", 9, "pan", true, 5);
const greens = dish("greens", 5, "pan", true);
const draft = (...dishes) => ({ id: "meal", target, phase: "draft", dishes });
const sample = draft(rice, eggs, greens);
const adopt = (meal = sample) => apply(meal, { type: "adopt" }, t(-40));
const act = (meal, type, id, when, args = {}) => apply(meal, { type, id, ...args }, t(when));
const boiled = act(adopt(), "start", "rice", -30);
const cooking = act(boiled, "start", "eggs", -14);
const plate = act(cooking, "swap", "eggs", -5, { nextId: "greens" });
const row = (result, id) => result.rows.find((r) => r.id === id);
const starts = (result) => Array.from(result.rows, (r) => (r.start - target) / min);

test("Ding's Diner schedules the three-dish reference meal without starting anything", () => {
  const meal = adopt();
  const p = plan(meal, t(-40));
  assert.equal(sample.phase, "draft");
  assert.equal(meal.phase, "live");
  assert.equal(p.forecast, target);
  assert.deepEqual(starts(p), [-30, -14, -5]);
  assert.equal(p.next.id, "rice");
  assert.equal(p.next.status, "planned");
  assert.equal(row(p, "eggs").wait, 5);
  assert.equal(row(p, "greens").excess, 0);
  assert.equal(plan(meal, t(-30)).next.status, "ready");
  assert.ok(meal.dishes.every((d) => d.start == null));
  assert.deepEqual(starts(plan(draft(), t(-30))), []);
  assert.equal(plan(draft(), t(-30)).next, null);
});

test("a late launch changes the forecast without inventing an earlier start", () => {
  const p = plan(sample, t(-27));
  assert.deepEqual(starts(p), [-27, -11, -2]);
  assert.equal(p.forecast, t(3));
  assert.equal(p.next.status, "ready");
  assert.equal(sample.target, target);
  assert.equal(row(p, "rice").due - row(p, "rice").start, 30 * min);
});

test("at 18:52 check eggs next, but never move a real pan from elapsed time alone", () => {
  const p = plan(cooking, t(-8));
  assert.equal(p.next.id, "eggs");
  assert.equal(p.next.due - t(-8), 3 * min);
  assert.equal(row(p, "rice").due - t(-8), 8 * min);
  assert.equal(row(p, "greens").status, "blocked");
  assert.deepEqual([...row(p, "greens").blockedBy], ["eggs"]);
  for (const when of [-5, -3, 2]) {
    const late = plan(cooking, t(when));
    assert.equal(late.next.id, "eggs");
    assert.equal(late.next.status, "check");
    assert.equal(row(late, "greens").status, "blocked");
    assert.equal(row(late, "greens").start, t(when));
    assert.equal(late.forecast, t(when + 5));
    assert.throws(() => act(cooking, "start", "greens", when), /busy/);
  }
});

test("a one-minute extension moves the dependent forecast only and an overdue extension bases on now", () => {
  const p = plan(act(cooking, "extend", "eggs", -8), t(-8));
  assert.equal(row(p, "eggs").due, t(-4));
  assert.equal(row(p, "rice").due, target);
  assert.equal(row(p, "greens").start, t(-4));
  assert.equal(p.forecast, t(1));
  assert.equal(plan(cooking, t(-8)).forecast, target);
  const overdue = act(cooking, "extend", "eggs", -3, { minutes: 2 });
  assert.equal(plan(overdue, t(-3)).next.due, t(-1));
});

test("out only and combined handoff have distinct outcomes and require real confirmation", () => {
  const out = act(cooking, "out", "eggs", -5);
  assert.equal(plan(out, t(-5)).next.status, "ready");
  const late = act(out, "start", "greens", -3);
  assert.equal(row(plan(late, t(-3)), "greens").due, t(2));
  assert.equal(plan(late, t(-3)).forecast, t(2));
  assert.equal(plate.dishes[1].end, t(-5));
  assert.equal(plate.dishes[2].start, t(-5));
  assert.equal(plate.dishes[2].due, target);
  assert.throws(() => act(plate, "swap", "eggs", -5, { nextId: "greens" }), /running/);
  assert.throws(() => act(cooking, "swap", "eggs", -5, { nextId: "rice" }), /already/);
  assert.equal(cooking.dishes[1].end, undefined);
});

test("simultaneous checks put the hands-on dish first and serving freezes elapsed time", () => {
  const p = plan(plate, t(0));
  assert.equal(p.next.id, "greens");
  assert.equal(p.rows.filter((r) => r.status === "check").length, 2);
  const first = act(plate, "out", "greens", 0);
  assert.equal(plan(first, t(0)).next.id, "rice");
  assert.throws(() => act(first, "serve", null, 1), /Confirm/);
  const allOut = act(first, "out", "rice", 1);
  assert.equal(plan(allOut, t(1)).next, null);
  const served = act(allOut, "serve", null, 2);
  assert.equal(served.servedAt, t(2));
  assert.equal(plan(served, t(20)).forecast, t(2));
  assert.equal(row(plan(served, t(20)), "greens").wait, 2);
  assert.throws(() => act(served, "target", null, 9, { at: t(40) }), /served/);
});

test("moving rice by seven minutes respects whether the pan has actually started", () => {
  const early = act(boiled, "extend", "rice", -18, { minutes: 7 });
  const late = act(cooking, "extend", "rice", -10, { minutes: 7 });
  assert.deepEqual(starts(plan(early, t(-18))), [-30, -7, 2]);
  assert.deepEqual(starts(plan(late, t(-10))), [-30, -14, 2]);
  assert.equal(row(plan(late, t(-10)), "eggs").wait, 12);
  assert.equal(row(plan(late, t(-10)), "eggs").excess, 7);
  for (const [meal, when] of [[early, -18], [late, -10]]) {
    const separate = act(meal, "target", null, when, { at: t(0), staggered: true });
    const p = plan(separate, t(when));
    assert.deepEqual(starts(p), [-30, -14, -5]);
    assert.equal(row(p, "eggs").excess, 0);
    assert.equal(p.forecast, t(7));
  }
});

test("mandatory cleanup occupies both hands and cookware between uses", () => {
  const meal = adopt(draft(rice, { ...eggs, cleanup: 1 }, greens));
  const p = plan(meal, t(-40));
  assert.deepEqual(starts(p), [-30, -15, -5]);
  assert.equal(row(p, "eggs").wait, 6);
  assert.equal(row(p, "eggs").excess, 1);
  const hot = act(act(meal, "start", "rice", -30), "start", "eggs", -15);
  assert.throws(() => act(hot, "swap", "eggs", -6, { nextId: "greens" }), /busy/);
  assert.equal(hot.dishes[1].end, undefined);
  const cleaning = act(hot, "out", "eggs", -6);
  const now = plan(cleaning, t(-6));
  assert.equal(now.next.id, "greens");
  assert.equal(now.next.start, t(-5));
  assert.equal(now.next.status, "blocked");
  assert.equal(plan(cleaning, t(-5)).next.status, "ready");
  assert.throws(() => act(cleaning, "start", "greens", -5.1), /busy/);
  assert.equal(act(cleaning, "start", "greens", -5).dishes[2].due, t(0));
});

test("different stations share a single cook and cleanup is unnecessary after the last use", () => {
  const soup = dish("soup", 7, "pot", true, 0, 20);
  const pending = adopt(draft({ ...eggs, wait: 7, cleanup: 30 }, soup, rice));
  assert.deepEqual(starts(plan(pending, t(-45))), [-16, -7, -30]);
  const active = act(pending, "start", "eggs", -22);
  assert.throws(() => act(active, "start", "soup", -20), /busy/);
  const both = act(active, "start", "rice", -20);
  assert.deepEqual([...row(plan(both, t(-18)), "soup").blockedBy], ["eggs"]);
  assert.equal(act(both, "swap", "eggs", -13, { nextId: "soup" }).dishes[1].start, t(-13));
});

test("late start reporting and corrections preserve actual constraints and extensions", () => {
  const riceNow = act(adopt(), "start", "rice", -12, { at: t(-25) });
  assert.equal(riceNow.dishes[0].due, t(5));
  const extended = act(riceNow, "extend", "rice", -11, { minutes: 2 });
  const corrected = act(extended, "correct", "rice", -10, { at: t(-30) });
  assert.equal(corrected.dishes[0].due, t(2));
  assert.equal(extended.dishes[0].due, t(7));
  assert.throws(() => act(plate, "correct", "greens", -2, { at: t(-6) }), /station/);
  assert.throws(() => act(plate, "correct", "greens", -2, { at: t(-1) }), /future/);
  assert.throws(() => act(adopt(), "start", "rice", -2, { at: NaN }), /time/);
});

test("the best order may differ from ticket order, but equivalent alternatives remain stable", () => {
  const noWait = { ...greens, wait: 0 };
  const ordered = plan(draft(noWait, eggs), t(-60));
  assert.deepEqual(starts(ordered), [-5, -14]);
  assert.equal(ordered.rows[0].id, "greens");
  const twins = draft(dish("a", 3, "pan", true), dish("b", 3, "pan", true));
  assert.deepEqual(starts(plan(twins, t(-15))), [-6, -3]);
  assert.deepEqual(starts(plan(twins, t(-15))), [-6, -3]);
});

test("draft validation and transition guards reject corrupt or unintended starts", () => {
  for (const bad of [{ minutes: 0 }, { minutes: 241 }, { minutes: 1.5 }, { wait: -1 },
    { cleanup: Infinity }, { station: " " }, { hands: "true" }, { name: "" },
    { start: t(-3), due: t(-2) }, { end: t(0) }]) {
    assert.throws(() => plan(draft({ ...eggs, ...bad }), t(-50)));
  }
  assert.throws(() => plan(draft(eggs, eggs), t(-50)), /unique/);
  assert.throws(() => plan(draft(...Array(5).fill(eggs)), t(-50)), /four/);
  assert.throws(() => adopt(draft()), /draft/);
  assert.throws(() => act(sample, "start", "rice", -20), /plan/);
  assert.throws(() => act(boiled, "extend", "rice", -19, { minutes: -1 }), /whole/);
  assert.throws(() => act(boiled, "start", "missing", -19), /Choose/);
  assert.throws(() => act(boiled, "bogus", "rice", -19), /Unknown/);
});

test("planning and failed handoffs never mutate an accepted meal", () => {
  const original = structuredClone(cooking);
  const frozen = Object.freeze({ ...cooking, dishes: Object.freeze(cooking.dishes.map(Object.freeze)) });
  assert.doesNotThrow(() => plan(frozen, t(-9)));
  assert.throws(() => act(frozen, "swap", "eggs", -6, { nextId: "rice" }));
  assert.equal(act(frozen, "swap", "eggs", -5, { nextId: "greens" }).dishes[2].start, t(-5));
  assert.deepEqual(structuredClone(frozen), original);
});

test("an early serving uses actual finish and serving times even after reopening", () => {
  const early = act(act(adopt(draft(rice)), "start", "rice", -42), "out", "rice", -10);
  assert.throws(() => act(early, "serve", null, -11), /clock/);
  const served = act(early, "serve", null, -8);
  const p = plan(served, t(24 * 60));
  assert.equal(served.target, target);
  assert.equal(p.forecast, t(-8));
  assert.equal(p.next, null);
  assert.equal(p.rows[0].wait, 2);
  assert.equal(p.rows[0].due, t(-10));
  assert.throws(() => plan({ ...served, servedAt: t(-12) }, t(0)), /finish/);
});

test("after a backwards clock change explicit correction can reconcile a future start", () => {
  assert.throws(() => act(boiled, "out", "rice", -35), /clock/);
  const fixed = act(boiled, "correct", "rice", -35, { at: t(-36) });
  assert.equal(fixed.dishes[0].due, t(-6));
  assert.equal(boiled.dishes[0].due, t(0));
});

test("when an appliance finishes during hands-on work its cleanup waits for the cook", () => {
  const soup = dish("soup", 8, "pot", true);
  const cake = dish("cake", 9, "rice", false);
  const meal = adopt(draft({ ...rice, cleanup: 2 }, eggs, soup, cake));
  const busy = act(act(meal, "start", "rice", -40), "start", "eggs", -15);
  const done = act(busy, "out", "rice", -10);
  assert.deepEqual([...row(plan(done, t(-8)), "cake").blockedBy], ["rice"]);
  const corrected = act(done, "correct", "eggs", -9, { at: t(-14) });
  assert.equal(corrected.dishes[1].due, t(-5));
  assert.deepEqual([...row(plan(corrected, t(-9)), "cake").blockedBy], ["rice"]);
  assert.throws(() => act(done, "correct", "eggs", -9, { at: t(-9) }), /busy/);
  const washing = act(done, "out", "eggs", -6);
  assert.throws(() => act(washing, "start", "cake", -5), /busy/);
  assert.throws(() => act(washing, "start", "soup", -5), /busy/);
  assert.throws(() => act(washing, "start", "soup", -4, { at: t(-5) }), /Cleanup/);
  assert.throws(() => act(washing, "start", "cake", -4, { at: t(-5) }), /Cleanup/);
  assert.doesNotThrow(() => act(washing, "start", "soup", -4));
  assert.doesNotThrow(() => act(washing, "start", "cake", -4));
});

test("all 256 four-dish combinations of two stations and hands-on flags can follow their plans", () => {
  for (let mask = 0; mask < 256; mask++) {
    const dishes = [5, 7, 4, 12].map((minutes, i) =>
      dish(String(i), minutes, (mask >> i) & 1 ? "pan" : "pot", !!((mask >> (i + 4)) & 1), i, 1 + i % 2));
    let meal = adopt(draft(...dishes));
    let now = t(-20);
    const initial = plan(meal, now);
    const cook = [];
    const stations = new Map();
    for (const { id, start, due } of [...initial.rows].sort((a, b) => a.start - b.start)) {
      const d = dishes[id];
      assert.ok(start >= now);
      assert.equal(due - start, d.minutes * min);
      const prev = stations.get(d.station);
      if (prev) {
        assert.ok(prev.end <= start);
        cook.push(prev);
      }
      if (d.hands) cook.push({ start, end: due });
      stations.set(d.station, { start: due, end: due + d.cleanup * min });
    }
    cook.sort((a, b) => a.start - b.start);
    for (let i = 1; i < cook.length; i++) assert.ok(cook[i - 1].end <= cook[i].start);

    for (let step = 0; step < 8; step++) {
      const { next, forecast } = plan(meal, now);
      assert.ok(forecast <= initial.forecast);
      const active = ["running", "check"].includes(next.status);
      now = Math.max(now, active ? next.due : next.start);
      meal = apply(meal, { type: active ? "out" : "start", id: next.id }, now);
    }
    assert.ok(meal.dishes.every((d) => d.end <= initial.forecast));
    assert.equal(plan(meal, now).next, null);
  }
});
