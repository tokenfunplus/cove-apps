import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";

const source = new URL("../apps/personal/wobble-club/versions/1.1.0/package/", import.meta.url);
const app = createContext({ structuredClone });
app.window = app;
for (const filename of ["finish.js", "artists.js", "sim.js", "cup.js"]) {
  runInContext(readFileSync(new URL(filename, source), "utf8"), app, { filename });
}
const { Cup, Artists, Meet } = app;
// Use the shipped roster validator, but let headless races measure the vector ink.
app.Artists = { safe: Artists.safe };

function create(seed = 4712, team = Artists.defaults()) {
  return Cup.create({ team, solo: true, difficulty: 1, zh: false }, seed);
}
function pair(event, scores, extra = {}) {
  const players = scores.map((score, i) => ({
    score, finish: score, steps: 39 + i, mistakes: 0, height: 0,
  }));
  return { event, done: true, players, time: Math.max(...scores), cargo: "whole", dents: 0, ...extra };
}
const race = (event, a, b) => Cup.round(pair(event, a), pair(event, b));
const ranks = result => Array.from(result.rows, row => [row.rank, row.points]);

test("a seed fixes the entire three-event cup and freezes the original team", () => {
  const seen = new Set();
  const seenPairs = new Set();
  for (let i = 1; i <= 60; i++) {
    const seed = i * 7193;
    const team = Artists.defaults();
    const cup = create(seed, team);
    assert.deepEqual(cup, create(seed));
    assert.equal(cup.id, seed);
    assert.equal(cup.schedule.length, 3);
    assert.equal(new Set(cup.schedule).size, 3);
    assert.deepEqual(Array.from(cup.schedule, Cup.together), [false, true, false]);
    assert.equal(cup.seeds.length, 3);
    assert.ok(cup.seeds.every(Number.isSafeInteger));
    assert.equal(cup.roster.length, 4);
    assert.notEqual(cup.roster[2].name, cup.roster[3].name);
    assert.ok(cup.roster.every(Artists.safe));
    for (const event of cup.schedule) seen.add(event);
    seenPairs.add(cup.roster.slice(2).map(a => a.name).sort().join("/"));
    team[0].name = "Edited after entry";
    assert.notEqual(team[0].name, cup.roster[0].name);
  }
  assert.deepEqual(seen, new Set(Cup.events));
  assert.equal(seenPairs.size, 6);
});

test("individual ranking uses adjusted scores, shares tied places and gives DNF zero", () => {
  const home = pair("tea", [19, 12]);
  home.players[0].finish = 10;
  const tied = Cup.round(home, pair("tea", [14, 14.0005]));
  assert.deepEqual(ranks(tied), [[4, 1], [1, 5], [2, 3], [2, 3]]);
  const visitors = pair("sprint", [16, 1]);
  visitors.players[1].finish = 0;
  const incomplete = Cup.round(pair("sprint", [16, 18]), visitors);
  assert.deepEqual(ranks(incomplete), [[1, 5], [3, 2], [1, 5], [4, 0]]);
  assert.equal(incomplete.rows[3].score, 0);
  const jump = pair("jump", [87, 121]);
  jump.players[0].height = 213;
  jump.players[0].finish = 22;
  const jumpResult = Cup.round(jump, pair("jump", [122, 123]));
  assert.equal(jumpResult.rows[0].height, 213);
  assert.deepEqual(ranks(jumpResult), [[1, 5], [2, 3], [3, 2], [4, 1]]);
});

test("cake quality outranks speed and co-op points belong to both partners", () => {
  const quality = ["whole", "squashed", "cherry", "empty"];
  for (const home of quality) {
    for (const away of quality) {
      const result = Cup.round(pair("cake", [28, 27], { cargo: home, saves: 2 }),
        pair("cake", [15, 16], { cargo: away }));
      const homeWins = quality.indexOf(home) < quality.indexOf(away);
      const win = [1, 4], lose = [3, 2];
      assert.deepEqual(ranks(result), homeWins ? [win, win, lose, lose] : [lose, lose, win, win]);
      assert.deepEqual(Array.from(result.rows, p => p.score), [28, 28, 16, 16]);
      assert.deepEqual(Array.from(result.rows, p => p.saves), [2, 2, 0, 0]);
    }
  }
  const perfect = pair("cake", [23, 23], { cargo: "whole" });
  assert.ok(Cup.round(perfect, perfect).rows.every(p => p.rank === 1 && p.points === 4));
  const furniture = Cup.round(pair("sofa", [29, 29], { time: 23, dents: 2 }),
    pair("sofa", [26, 26], { time: 26, dents: 0 }));
  assert.deepEqual(ranks(furniture), [[3, 2], [3, 2], [1, 4], [1, 4]]);
  assert.deepEqual(Array.from(furniture.rows, p => p.mistakes), [2, 2, 0, 0]);
});

test("standings aggregate each athlete's results and keep joint champions tied", () => {
  const cup = create();
  cup.rounds.push(race("sprint", [15, 15], [16, 17]));
  cup.rounds.push(Cup.round(pair("cake", [24, 24], { cargo: "whole", saves: 2 }),
    pair("cake", [17, 17], { cargo: "cherry" })));
  cup.rounds.push(race("runway", [18, 18], [20, 19]));
  const standings = Cup.standings(cup);
  assert.deepEqual(Array.from(standings, p => [p.i, p.total, p.wins, p.rank]),
    [[0, 14, 3, 1], [1, 14, 3, 1], [2, 5, 0, 3], [3, 5, 0, 3]]);
  assert.equal(standings[0].steps, 3 * 39);
  assert.equal(standings[1].saves, 2);
  assert.equal(Cup.award(cup, standings[0], false), Cup.award(cup, standings[1], false));
});

test("all eight visitor heats finish on the players' course and replay deterministically", () => {
  const checked = new Set();
  for (let i = 1; i <= 60 && checked.size < 8; i++) {
    const cup = create(i * 7193);
    for (const [n, event] of cup.schedule.entries()) {
      if (!checked.has(event)) {
        const visitors = Cup.heat(cup);
        const home = Meet.create({
          event, seed: cup.seeds[n], team: cup.roster.slice(0, 2), difficulty: cup.difficulty,
        });
        assert.equal(visitors.snapshot().event, event);
        assert.deepEqual(visitors.snapshot().hazards, home.snapshot().hazards);
        for (let j = 0; j < 100; j++) visitors.tick();
        assert.ok(visitors.snapshot().progress > 0);
        const final = visitors.finish();
        assert.ok(final.done && final.time < 100, event);
        assert.equal(final.progress, 1);
        assert.ok(final.players.every(p => p.finish > 0 && p.score > 0), event);
        assert.deepEqual(final, Cup.heat(cup).finish());
        assert.equal(cup.rounds.length, n);
        checked.add(event);
      }
      cup.rounds.push(race(event, [20, 21], [22, 23]));
    }
  }
  assert.equal(checked.size, 8);
});

test("restore accepts a saved round and rejects malformed schedules, athletes and scores", () => {
  const cup = create();
  cup.rounds.push(race(cup.schedule[0], [18, 20], [19, 17]));
  const saved = JSON.parse(JSON.stringify(cup));
  assert.deepEqual(structuredClone(Cup.restore(saved)), saved);
  assert.equal(Cup.restore(null), null);
  const invalid = [
    c => { c.id = 1.5; },
    c => { c.solo = "true"; },
    c => { c.difficulty = 4; },
    c => { c.seeds.pop(); },
    c => { c.seeds[0] = Infinity; },
    c => { c.schedule = ["tea", "cake", "tea"]; },
    c => { c.schedule = ["cake", "jump", "runway"]; },
    c => { c.schedule = ["tea", "jump", "runway"]; },
    c => { c.schedule = ["sprint", "sofa", "unknown"]; },
    c => { c.roster.pop(); },
    c => { c.roster[2].ink[0][2] = 9999; },
    c => { c.rounds = Array(4).fill(c.rounds[0]); },
    c => { c.rounds[0].rows.pop(); },
    c => { c.rounds[0].rows[0].steps = NaN; },
    c => { c.rounds[0].rows[1].rank = 0; },
    c => { c.rounds[0].rows[1].rank = 5; },
    c => { c.rounds[0].rows[2].rank = 1.5; },
    c => { c.rounds[0].rows[3].points = -1; },
    c => { c.rounds[0].rows[3].points = 2.5; },
    c => { c.rounds[0].rows[3].points = 6; },
  ];
  for (const mutate of invalid) {
    const copy = structuredClone(saved);
    mutate(copy);
    assert.equal(Cup.restore(copy), null, mutate.toString());
  }
});
