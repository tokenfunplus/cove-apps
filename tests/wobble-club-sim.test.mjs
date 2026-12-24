import assert from "node:assert/strict";
import { test } from "node:test";
import "../apps/personal/wobble-club/versions/1.1.0/package/sim.js";

const team = [{ type: "bean", leg: 0.16 }, { type: "rabbit", leg: 0.85 }];
const create = (options = {}) => globalThis.Meet.create({ team, ...options });
const tick = (sim, frames = 1) => {
  for (let frame = 0; frame < frames; frame++) sim.tick(1 / 60);
};
const tap = (sim, frame, player, cycle = 33, hold = 4) => {
  if (frame % cycle === 0) sim.press(player);
  if (frame % cycle === hold) sim.release(player);
};
const pair = (sim, frame) => {
  tap(sim, frame, 0);
  tap(sim, frame, 1);
};

function race(options, input = pair) {
  const sim = create(options);
  const events = [];
  const poses = [];
  let state = sim.snapshot();
  for (let frame = 0; !state.done && frame < 60 * 60; frame++) {
    input(sim, frame, state);
    tick(sim);
    const next = sim.snapshot();
    assert.ok(next.progress >= state.progress && next.progress <= 1);
    if (frame % 60 === 0) poses.push(next);
    state = next;
    events.push(...sim.drain());
  }
  assert.ok(state.done);
  assert.equal(state.progress, 1);
  assert.equal(events.at(-1).type, "finish");
  assert.equal(events.filter(e => e.type === "finish").length, 1);
  pair(sim, 0);
  tick(sim, 15);
  assert.deepEqual(sim.snapshot(), state);
  assert.deepEqual(sim.drain(), []);
  return { state, events, poses };
}

test("crouching lowers one grip, cancel releases without a step and old poses stay still", () => {
  const sim = create();
  const initial = sim.snapshot();
  const previous = structuredClone(initial);
  for (let i = 0; i < 30; i++) {
    sim.press(1);
    tick(sim);
  }
  assert.ok(sim.snapshot().board.angle > 0.1);
  sim.cancel();
  sim.release(1);
  tick(sim, 60);
  assert.equal(sim.snapshot().progress, 0);
  assert.equal(sim.snapshot().players[1].down, false);
  assert.deepEqual(initial, previous);
});

test("airborne taps cannot stockpile steps, but one tap near landing is buffered", () => {
  const sim = create({ event: "sprint" });
  const step = () => { sim.press(0); sim.release(0); };
  step();
  tick(sim, 5);
  step();
  assert.equal(sim.snapshot().players[0].ready, false);
  tick(sim, 11);
  assert.ok(sim.snapshot().players[0].ready);
  for (let i = 0; i < 20; i++) step();
  tick(sim, 60);
  assert.deepEqual(sim.drain().map(e => e.type), ["step", "land", "step", "land"]);
  assert.equal(sim.snapshot().players[0].steps, 2);
});

test("co-op crossing is deterministic, with one reward per settled danger episode", () => {
  const easy = race({ difficulty: 0 });
  assert.deepEqual(easy, race({ difficulty: 0 }));
  assert.equal(easy.state.cargo, "whole");
  assert.ok(easy.state.saves > 0);
  assert.deepEqual(easy.events.filter(e => e.type === "bounce").map(e => e.i), [1, 0]);
  const episodes = easy.events.filter(e => ["tip", "save"].includes(e.type));
  assert.equal(episodes.length, 2 * easy.state.saves);
  episodes.forEach((e, index) => assert.equal(e.type, index % 2 ? "save" : "tip"));
  assert.equal(race({ difficulty: 1 }).state.cargo, "squashed");
});

test("a dropped cake can leave frosting and a cherry, or an empty tray that still finishes", () => {
  const hard = race({ difficulty: 2 });
  assert.equal(hard.state.cargo, "cherry");
  assert.ok(hard.state.players[hard.state.cake.target].cream);
  assert.deepEqual(hard.events.filter(e => ["drop", "smash"].includes(e.type)).map(e => e.type),
    ["drop", "smash"]);
  const empty = race({ difficulty: 2 }, (sim, frame) => {
    tap(sim, frame, 0);
    if (frame === 550) sim.press(1);
    if (frame < 550 || frame > 850) tap(sim, frame, 1);
  });
  assert.equal(empty.state.cargo, "empty");
  assert.equal(empty.events.filter(e => e.type === "cherry").length, 1);
  assert.ok(empty.state.players.every(p => p.progress === 1));
});

test("one or two players can rescue the cake by holding the high end down", () => {
  for (const solo of [false, true]) {
    const options = { difficulty: 2, solo };
    const steady = race(options, (sim, frame, { players }) => {
      for (let i = 0; i < (solo ? 1 : 2); i++) {
        if (frame % 33 === 0) sim.press(i);
        if (frame % 33 === 3 && players[i].y >= players[1 - i].y) sim.release(i);
        if (frame % 33 === 25) sim.release(i);
      }
    });
    assert.equal(race(options).state.cargo, "cherry");
    assert.equal(steady.state.cargo, "whole");
    assert.ok(steady.state.saves > 0);
  }
});

test("solo partner follows only accepted steps and catches up with extreme leg lengths", () => {
  const solo = { solo: true, team: [{ leg: 0 }, { leg: 1 }] };
  const sim = create(solo);
  sim.press(1);
  sim.release(1);
  tick(sim, 120);
  assert.equal(sim.snapshot().progress, 0);
  const { state } = race(solo, (sim, frame) => tap(sim, frame, 0, 19));
  assert.ok(state.players.every(p => p.finish && p.progress === 1));
});

test("equally matched sprinters tie and a runner with an idle rival still finishes", () => {
  const sprint = { event: "sprint", team: [team[0], team[0]] };
  const tie = race(sprint);
  assert.equal(tie.state.winner, -1);
  const { state } = race(sprint, (sim, frame) => tap(sim, frame, 0));
  assert.equal(state.winner, 0);
  assert.equal(state.players[1].finish, 0);
  assert.ok(Math.abs(state.time - state.players[0].finish - 4) < 0.01);
});

test("sprint rewards timing and offers three beatable CPU speeds", () => {
  const times = [0, 1, 2].map(difficulty =>
    race({ event: "sprint", solo: true, difficulty }, () => {}).state.players[1].finish);
  assert.ok(times[0] > times[1] && times[1] > times[2]);
  const sprint = { event: "sprint", solo: true, difficulty: 2 };
  const rhythm = race(sprint, (sim, frame) => tap(sim, frame, 0, 20, 2));
  const spam = race(sprint, (sim, frame) => tap(sim, frame, 0, 3, 2));
  assert.equal(rhythm.state.winner, 0);
  assert.ok(rhythm.state.players[0].finish < spam.state.players[0].finish);
});

test("a fast solo finish leaves the CPU time to post a score, but human timeouts still apply", () => {
  for (const event of ["sprint", "tea"]) {
    for (const difficulty of [0, 1, 2]) {
      const options = { event, difficulty, solo: true };
      const fast = race(options, (sim, frame) => tap(sim, frame, 0, 20, event === "tea" ? 18 : 4));
      const [human, cpu] = fast.state.players;
      assert.ok(human.finish && cpu.finish > human.finish);
      assert.ok(cpu.finish - human.finish <= 20);
      assert.equal(fast.state.winner, 0);
      const idle = race(options, () => {}).state;
      assert.equal(idle.players[1].score, cpu.score);
      assert.equal(idle.players[0].finish, 0);
      assert.ok(Math.abs(idle.time - idle.players[1].finish - 4) < 0.01);
    }
  }
});

test("a slower full cup can beat a spilled cup by more than the normal grace period", () => {
  const { state, events } = race({ event: "tea" }, (sim, frame) => {
    tap(sim, frame, 0, 19, 4);
    tap(sim, frame, 1, 36, 10);
  });
  const [fast, careful] = state.players;
  assert.ok(events.some(e => e.type === "spill" && e.i === 0));
  assert.ok(careful.finish > fast.finish + 4);
  assert.ok(Math.abs(fast.score - fast.finish - 15 * (1 - fast.tea)) < 0.002);
  assert.equal(careful.tea, 1);
  assert.ok(careful.score < fast.score);
  assert.equal(state.winner, 1);
});

test("holding to steady the cup beats the fastest CPU at the same step cadence", () => {
  const options = { event: "tea", solo: true, difficulty: 2 };
  const quick = race(options, (sim, frame) => tap(sim, frame, 0, 28, 5));
  const steady = race(options, (sim, frame) => tap(sim, frame, 0, 28, 20));
  assert.equal(quick.state.winner, 1);
  assert.equal(steady.state.winner, 0);
  assert.ok(steady.state.players[0].tea > quick.state.players[0].tea);
});

test("both lanes start level, reflect overtakes, and finish on the same vertical line", () => {
  for (const event of ["sprint", "tea"]) {
    const sim = create({ event });
    let state = sim.snapshot();
    assert.equal(state.lanes, true);
    assert.deepEqual(state.players.map(p => p.x), [800, 800]);
    const ahead = new Set();
    for (let frame = 0; frame < 3600 && !state.done; frame++) {
      tap(sim, frame, 0, 35, 12);
      if (frame >= 100) tap(sim, frame - 100, 1, 29, 12);
      tick(sim);
      const next = sim.snapshot();
      const [a, b] = next.players;
      const sign = Math.sign(a.progress - b.progress);
      assert.equal(Math.sign(a.x - b.x), sign);
      if (sign) ahead.add(sign);
      assert.ok(next.scroll >= state.scroll);
      assert.ok(a.x >= 416 && a.x <= 1184 && b.x >= 416 && b.x <= 1184);
      for (const p of next.players) {
        if (p.finish) assert.ok(Math.abs(p.x - next.finishX) < 0.001);
      }
      state = next;
    }
    assert.ok(state.done);
    assert.equal(ahead.size, 2);
  }
});

test("matching the loaners' cadence stays competitive across easy and brisk rhythms", () => {
  for (const cycle of [12, 19, 21, 27, 30, 33, 36, 42]) {
    const { state } = race({ event: "sprint" }, (sim, frame) => {
      tap(sim, frame, 0, cycle);
      tap(sim, frame, 1, cycle);
    });
    const [a, b] = state.players;
    assert.ok(a.finish && b.finish, "both finish at " + cycle + " frames per tap");
    assert.ok(Math.abs(a.finish - b.finish) < 1.5);
  }
});

test("an early press cannot change the tea charge in a buffered step", () => {
  const sim = create({ event: "tea", team: [team[0], team[0]] });
  for (const i of [0, 1]) {
    sim.press(i);
    sim.release(i);
    sim.press(i);
  }
  tick(sim, 16);
  sim.release(0);
  sim.release(1);
  sim.press(0);
  tick(sim, 21);
  const [a, b] = sim.snapshot().players;
  assert.equal(a.steps, 2);
  assert.equal(a.slosh, b.slosh);
  assert.equal(a.tea, b.tea);
});

test("a deliberate hold in response to the warning can save a classic cake", () => {
  let hold = null, at = null;
  const { state } = race({ difficulty: 1 }, (sim, frame, s) => {
    if (s.cake.warning && s.board.angle * s.cake.offset > 0 && Math.abs(s.board.angle) > 0.06) {
      at ??= frame + 18; // Allow a 300 ms reaction time.
      if (frame >= at) {
        hold = s.board.angle > 0 ? 0 : 1;
        sim.press(hold);
      }
    } else {
      if (hold !== null) sim.release(hold);
      hold = at = null;
    }
    for (const i of [0, 1]) if (i !== hold) tap(sim, frame, i);
  });
  assert.ok(state.saves > 0);
  assert.equal(state.cargo, "whole");
});

test("wide and tall drawings change sway without changing speed or score", () => {
  const wide = { type: "custom", leg: 0.5, ink: [[1, 8, 12, 108, 442, 110]] };
  const tall = { type: "custom", leg: 0.5, ink: [[1, 8, 240, 20, 241, 293]] };
  const { state, poses } = race({ event: "sprint", team: [wide, tall] });
  assert.equal(state.winner, -1);
  assert.equal(state.players[0].score, state.players[1].score);
  assert.ok(poses.some(({ players: [a, b] }) => Math.abs(a.lean - b.lean) > 0.05));
});

const custom = (leg, ...points) => ({type: "custom", leg, ink: [[1, 6, ...points]]});
const wide = custom(0.4, 100, 20, 440, 20);
const noodle = custom(0.35, 210, 20, 214, 290);
const topHeavy = custom(0.5, 100, 20, 420, 20, 260, 270, 100, 20);
const roundBody = custom(0.5, 40, 150, 95, 24, 220, 26, 290, 115, 260, 210, 95, 252, 40, 150);

const stride = (cycle, hold) => (sim, frame) => {
  tap(sim, frame, 0, cycle, hold);
  tap(sim, frame, 1, cycle, hold);
};

test("shape profiles influence balance, flexibility, slip recovery and overstriding", () => {
  assert.deepEqual([topHeavy, noodle, wide, roundBody, team[1]].map(a => globalThis.Meet.profile(a).kind),
    ["top", "noodle", "wide", "round", "legs"]);
  const options = { event: "sprint", team: [topHeavy, noodle] };
  const quick = race(options, stride(20, 4));
  assert.ok(quick.events.some(e => e.type === "stumble" && e.i === 0));
  assert.ok(quick.poses.some(s => Math.abs(s.players[1].lean) > 0.25));
  assert.ok(!race(options).events.some(e => e.type === "stumble"));
  const slips = race({ event: "sprint", team: [roundBody, team[1]], seed: 1 });
  assert.ok(slips.events.some(e => e.type === "roll" && e.i === 0));
  assert.ok(slips.events.some(e => e.type === "split" && e.i === 1));
});

test("a small opening in an unfilled circle still rolls, without mistaking a cross for a circle", () => {
  const original = globalThis.Artists;
  const arc = Array.from({ length: 37 }, (_, i) => [
    Math.round(235 + 120 * Math.cos(i * Math.PI / 20)),
    Math.round(158 + 120 * Math.sin(i * Math.PI / 20)),
  ]).flat();
  try {
    // Dimensions measured from the visible body after rendering its thin outline.
    globalThis.Artists = { measure: () => ({
      width: 280, height: 280, fill: 0.07, spanFill: 0.54, centroidY: 0.49, spanCentroidY: 0.46,
    }) };
    assert.equal(globalThis.Meet.profile(custom(0.5, ...arc)).kind, "round");
    const cross = custom(0.5, 111, 50, 336, 266);
    cross.ink.push([0, 8, 340, 52, 108, 263]);
    assert.equal(globalThis.Meet.profile(cross).kind, "plain");
  } finally {
    if (original === undefined) delete globalThis.Artists;
    else globalThis.Artists = original;
  }
});

test("a race seed fixes two or three different encounters for both lanes", () => {
  assert.deepEqual(create().snapshot().hazards, []);
  const types = new Set();
  for (let seed = 0; seed < 40; seed++) {
    const options = { event: "sprint", seed };
    const { hazards } = create(options).snapshot();
    assert.ok(hazards.length === 2 || hazards.length === 3);
    assert.equal(new Set(hazards.map(h => h.type)).size, hazards.length);
    assert.deepEqual(create({ ...options, cpu: [true, true] }).snapshot().hazards, hazards);
    for (const h of hazards) {
      assert.equal(h.x, h.x2);
      types.add(h.type);
    }
  }
  assert.deepEqual([...types].sort(), ["banana", "belt", "fan", "gate", "jelly", "rain"]);
  const options = { event: "sprint", seed: 1 };
  const repeat = race(options);
  assert.deepEqual(repeat, race(options));
  const braced = race(options, stride(29, 18));
  assert.ok(repeat.events.some(e => e.type === "hazard" && !e.ok));
  assert.equal(braced.events.filter(e => e.type === "hazard" && e.ok).length,
    braced.state.hazards.length * 2);
});

test("clearing both turnstiles can turn a missed train into a successful catch", () => {
  const hurried = race({ event: "metro" });
  const vaulted = race({ event: "metro" }, stride(33, 16));
  for (const p of hurried.state.players) {
    assert.equal(p.mistakes, 2);
    assert.equal(p.caught, false);
    assert.ok(Math.abs(p.score - p.finish - 4) < 0.001);
  }
  assert.equal(vaulted.events.filter(e => e.type === "leap").length, 4);
  assert.ok(vaulted.state.players.every(p => p.caught && p.score === p.finish));
});

test("a wide sofa mover needs a deeper duck and the partners share every dent", () => {
  const options = { event: "sofa", team: [team[0], wide] };
  assert.equal(race({ event: "sofa" }, stride(33, 14)).state.dents, 0);
  const bumped = race(options, stride(33, 14)).state;
  assert.equal(bumped.dents, 3);
  for (const p of bumped.players) assert.ok(Math.abs(p.score - bumped.time - 9) < 0.001);
  for (const solo of [true, false]) {
    const clean = race({ ...options, solo }, stride(33, 20));
    assert.equal(clean.events.filter(e => e.type === "clear").length, 3);
    assert.equal(clean.state.dents, 0);
  }
});

test("hotpot hops are charged per plate, with a one-second cost per splash", () => {
  for (const hold of [4, 16, 28]) {
    const { state, events } = race({ event: "hotpot" }, stride(54, hold));
    const [a] = state.players;
    assert.equal(a.steps, 26);
    assert.equal(a.mistakes, hold === 16 ? 0 : 26);
    assert.equal(events.filter(e => e.type === "splash" && e.i === 0).length, a.mistakes);
    assert.ok(Math.abs(a.score - a.finish - a.mistakes) < 0.001);
  }
});

test("high jump waits at the mark for a fresh release and rewards timed charge", () => {
  const heights = [9, 24, 48].map(hold => {
    const marked = [null, null];
    const { state, events } = race({ event: "jump" }, (sim, frame, s) => {
      for (const [i, p] of s.players.entries()) {
        if (p.hint === "bar" && marked[i] == null) {
          marked[i] = frame;
          sim.press(i);
        }
        if (marked[i] == null) tap(sim, frame, i, 33, 4);
        else if (frame === marked[i] + hold) sim.release(i);
      }
    });
    assert.equal(events.filter(e => e.type === "takeoff").length, 2);
    assert.equal(events.filter(e => e.type === "leap").length, 2);
    for (const p of state.players) assert.ok(p.score > 0 && p.score === 300 - p.height);
    assert.equal(state.winner, state.players[0].height > state.players[1].height ? 0 : 1);
    return state.players[0].height;
  });
  assert.ok(heights[1] > Math.max(heights[0], heights[2]) + 80);
});

test("runway rewards steady steps and repeated rushed landings cost 1.5 seconds each", () => {
  const { state } = race({ event: "runway" }, (sim, frame) => {
    tap(sim, frame, 0, 33, 4);
    tap(sim, frame, 1, 22, 4);
  });
  const [steady, rushed] = state.players;
  assert.equal(steady.mistakes, 0);
  assert.ok(rushed.mistakes > 0 && rushed.finish);
  assert.ok(Math.abs(rushed.score - rushed.finish - 1.5 * rushed.mistakes) < 0.001);
  assert.equal(state.winner, 0);
});

test("two running taps cannot waste the jump, and repeated taps can still finish", () => {
  const options = { event: "jump", seed: 1009 };
  const sim = create(options);
  let frame = 0;
  while (sim.snapshot().players[0].hint !== "bar" && frame < 1500) {
    tap(sim, frame++, 0, 24, 4);
    tick(sim);
  }
  sim.release(0);
  for (let i = 0; i < 2; i++) {
    sim.press(0);
    tick(sim, 5);
    sim.release(0);
    tick(sim);
    const p = sim.snapshot().players[0];
    assert.equal(p.hint, "bar");
    assert.equal(p.height, 0);
  }
  sim.press(0);
  tick(sim, 24);
  sim.release(0);
  tick(sim, 70);
  assert.ok(sim.snapshot().players[0].height > 170);
  assert.ok(race(options, stride(24, 4)).state.players.every(p => p.finish));
});

test("the two computer visitors finish their own reproducible tournament heat", () => {
  for (const event of ["sprint", "tea", "metro", "jump", "hotpot", "runway"]) {
    const options = { event, seed: 64921, cpu: [true, true], team: [noodle, topHeavy] };
    const heat = race(options, () => {});
    assert.ok(heat.state.players.every(p => p.finish && p.score > 0));
    assert.deepEqual(heat, race(options, stride(18, 4)));
  }
});

test("a tournament visitor has its own pace on the same course as the solo CPU", () => {
  const settings = { event: "sprint", seed: 37377 };
  const solo = race({ ...settings, solo: true }, () => {});
  const visitors = race({ ...settings, cpu: [true, true] }, () => {});
  assert.deepEqual(solo.poses[0].hazards, visitors.poses[0].hazards);
  assert.notEqual(solo.state.players[1].finish, visitors.state.players[1].finish);
});
