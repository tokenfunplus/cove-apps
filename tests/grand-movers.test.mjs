import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const source = new URL("../apps/cove/grand-movers/versions/2.5.1/package/", import.meta.url);
const read = (name) => readFileSync(new URL(name, source), "utf8");
const context = { structuredClone };
runInNewContext(read("motor.js"), context);
const { Motor } = context;

test("Anything Wheels keeps the four dictionaries aligned", () => {
  const rows = read("words.js").split("`")[1].split("\n");
  assert.ok(rows.length > 400);
  for (const row of rows) {
    const fields = row.split("|");
    assert.equal(fields.length, 5, fields[0]);
    assert.ok(fields.every((field) => field.trim()), fields[0]);
  }
});

test("Challenge cards preserve the rear axle, pod and links across all courses", () => {
  const vehicles = [Motor.stock(0), Motor.machine(11), Motor.machine(13)];
  assert.equal(Motor.tracks.length, 28);
  for (const d of vehicles) {
    for (let track = 0; track < Motor.tracks.length; track++) {
      const encoded = Motor.code(d, track);
      const saved = Motor.parse(encoded);
      assert.equal(saved.track, track);
      assert.deepEqual(saved.d, d);
      assert.equal(Motor.code(saved.d, saved.track, saved.road), encoded);
    }
  }
  const invalid = Motor.machine(13);
  invalid.lines[0][1] = 9;
  assert.equal(Motor.valid(invalid), false);
  assert.ok(!Motor.parse("AW7-" + "Z".repeat(801)));
});

test("A drive belt, piston and free chassis have distinct trajectories", () => {
  function distance(change) {
    const build = Motor.machine(13);
    change(build);
    const car = Motor.practice(build);
    for (let i = 0; i < 440; i++) Motor.step(car, { gas: 1, aux: i < 220, fire: i % 200 > 100 });
    assert.ok(Number.isFinite(car.x));
    return Math.round(car.x * 1000);
  }
  const outcomes = [
    distance(() => {}),
    distance((build) => { delete build.lines; }),
    distance((build) => { build.lines[1][0] = 3; }),
  ];
  assert.equal(new Set(outcomes).size, outcomes.length);
});

test("The driver can survive a roll and finish on one wheel", () => {
  const car = Motor.spawn(Motor.stock(1), 0);
  for (let i = 0; i < 2000 && !car.sos && !car.done; i++) {
    Motor.step(car, { live: 1, gas: 1, turn: 1 });
  }
  assert.equal(car.pending, "flip");
  for (let i = 0; i < 5000 && !car.done; i++) {
    Motor.step(car, { gas: 1, live: 1, eject: !!car.sos });
  }
  assert.equal(car.done, "win");
  assert.equal(Motor.score(car), 3);
});

test("A roadside repair consumes one salvaged part without resetting the run", () => {
  const car = Motor.spawn(Motor.machine(11), 22);
  for (let i = 0; i < 2200 && !car.done; i++) {
    if (car.x > 1380 && car.pilot && !car.built) {
      const bag = [...car.bag];
      const slot = bag.findIndex(item => item.kind === "p" && item.v[0] === 0);
      if (slot >= 0) {
        const [recovered] = bag.splice(slot, 1);
        const saved = [car.x, car.time, car.tokens, car.bag.length - 1];
        const build = structuredClone(car.d);
        build.parts.push([recovered.v[0], -28, 0, 0]);
        Motor.refit(car, build, bag);
        assert.deepEqual([car.x, car.time, car.tokens, car.bag.length], saved);
        assert.ok(car.salvaged);
      }
    }
    Motor.step(car, { gas: true, skill: car.x >= 1780 && car.x < 1813 });
  }
  assert.equal(car.built, 1);
  assert.equal(car.done, "win");
  assert.equal(Motor.score(car), 3);
});
