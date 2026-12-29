import assert from 'node:assert/strict';
import test from 'node:test';
import {
  habitats,
  missions,
  atlas,
  simulate,
  explain,
  modelNotes,
} from '../apps/cove/cloudworks/versions/1.0.0/package/climate.js';

const languages = ['en', 'zh', 'ja', 'ko'];
const water = (site) => site.rain + site.snow;
const clear = { rain: 0, snow: 0, fog: 0, cloud: 0 };

// A walkthrough also checks that every puzzle is solvable using coarse steps.
// No answer is packaged with the application.
const edits = [
  { wind: -1 },
  { height: 400 },
  { height: 300 },
  { speed: 11 },
  { speed: 3 },
  { speed: 8 },
  { height: 100 },
  { temp: 24, height: 150 },
  { temp: -4 },
  { temp: 2, speed: 11 },
  { humidity: 100, height: 650 },
  { height: 350 },
  { evaporation: 95 },
  { height: 350, speed: 4 },
  { evaporation: 95, height: 700, speed: 12 },
  { wind: 1, speed: 2, humidity: 95 },
];
const solutions = missions.map(({ start }, i) => ({ ...start, ...edits[i] }));
const walkthrough = missions.flatMap(({ start }, i) => [start, solutions[i]]);

function checkInput(c) {
  const ranges = {
    habitat: [0, 3],
    speed: [1, 12],
    humidity: [20, 100],
    evaporation: [0, 100],
    height: [100, 700],
    temp: [-12, 32],
  };
  assert.ok(c.wind === -1 || c.wind === 1);
  for (const [key, [min, max]] of Object.entries(ranges)) {
    assert.ok(Number.isInteger(c[key]) && c[key] >= min && c[key] <= max, key);
  }
}

test('The first reversal trades rain for clear sky, then a lower ridge removes the shower', () => {
  const m = missions[0];
  const wet = { ...clear, cloud: 100, rain: 2 };
  const initial = Object.freeze({ ...m.start });
  assert.deepEqual(simulate(initial), { west: wet, east: clear });
  assert.equal(m.won(simulate(initial)), false);
  const reversed = Object.freeze({ ...initial, wind: -1 });
  assert.deepEqual(simulate(reversed), { west: clear, east: wet });
  assert.equal(m.won(simulate(reversed)), true);
  const lowered = simulate({ ...reversed, height: 300 });
  assert.equal(lowered.east.rain, 0);
  assert.ok(lowered.east.cloud > 0);
  assert.equal(m.won(lowered), false);
  assert.deepEqual(simulate(initial), { west: wet, east: clear });
});

test('All four habitats have four playable missions and their route reveals the whole atlas', () => {
  assert.equal(habitats.length, 4);
  assert.equal(missions.length, edits.length);
  assert.equal(atlas.length, 12);
  for (const h of habitats.keys()) assert.equal(missions.filter((m) => m.habitat === h).length, 4);
  for (const [i, m] of missions.entries()) {
    checkInput(m.start);
    checkInput(solutions[i]);
    assert.equal(m.start.habitat, m.habitat);
    assert.equal(m.won(simulate(m.start)), false, m.title('en'));
    assert.equal(m.won(simulate(solutions[i])), true, m.title('en'));
  }
  for (const entry of atlas) {
    const visits = walkthrough.map((c) => entry.discover(c, simulate(c)));
    assert.ok(visits.includes(true), entry.title('en'));
    assert.ok(visits.includes(false), entry.title('en'));
    assert.ok(visits.every((v) => typeof v === 'boolean'));
  }
});

test('Goals use inclusive displayed limits and do not count snow as rain', () => {
  const first = missions[0];
  const goal = { west: clear, east: { ...clear, rain: 1.5 } };
  assert.equal(first.won(goal), true);
  assert.equal(first.won({ ...goal, east: { ...clear, rain: 1.4 } }), false);
  assert.equal(first.won({ ...goal, east: { ...clear, snow: 2 } }), false);
  assert.equal(first.won({ ...goal, west: { ...clear, snow: 0.1 } }), false);
  assert.equal(missions[1].won({ ...goal, east: { ...clear, rain: 1.6 } }), false);
  assert.equal(missions[1].won(goal), true);
  const horn = { west: { ...clear, fog: 65, rain: 0.5 }, east: { ...clear, fog: 65 } };
  assert.equal(missions[7].won(horn), true);
  assert.equal(missions[7].won({ ...horn, west: { ...clear, fog: 65, snow: 0.6 } }), false);
  assert.equal(missions[7].won({ ...horn, east: { ...clear, fog: 64 } }), false);
});

test('Each visible parameter changes a result without changing the previous inputs', () => {
  const cases = [
    [0, 'wind', -1],
    [3, 'speed', 11],
    [0, 'humidity', 65],
    [12, 'evaporation', 95],
    [0, 'height', 300],
    [8, 'temp', -4],
  ];
  for (const [i, key, value] of cases) {
    const before = Object.freeze({ ...missions[i].start });
    const original = simulate(before);
    assert.notDeepEqual(simulate({ ...before, [key]: value }), original, key);
    assert.deepEqual(simulate(before), original);
  }
});

test('Surface mixing clears coastal fog without removing all cloud', () => {
  const c = missions[5].start;
  let fog = 100;
  for (let speed = 1; speed <= 12; speed++) {
    const { east } = simulate({ ...c, speed });
    assert.ok(east.fog <= fog);
    assert.ok(east.cloud > 0);
    if (speed <= 3) assert.ok(east.fog >= 70);
    if (speed >= 8) assert.equal(east.fog, 0);
    fog = east.fog;
  }
});

test('At 625 m the lodge freezes at a station temperature of 3 degrees', () => {
  const setup = { ...solutions[9], height: 625, humidity: 100 };
  const cold = simulate({ ...setup, temp: 0 });
  const mixed = simulate({ ...setup, temp: 3 });
  const warm = simulate({ ...setup, temp: 4 });
  assert.ok(cold.west.snow > 0 && cold.east.snow > 0);
  assert.ok(mixed.west.rain > 0 && mixed.east.snow > 0);
  assert.ok(warm.west.rain > 0 && warm.east.rain > 0);
  for (const side of ['west', 'east']) {
    assert.equal(water(cold[side]), water(mixed[side]));
    assert.equal(water(mixed[side]), water(warm[side]));
  }
});

test('More vapor never reduces coverage or precipitation with terrain and temperature fixed', () => {
  for (const c of walkthrough) {
    for (const [key, low] of [
      ['humidity', 20],
      ['evaporation', 0],
    ]) {
      let previous = { west: clear, east: clear };
      for (let value = low; value <= 100; value++) {
        const result = simulate({ ...c, [key]: value });
        for (const side of ['west', 'east']) {
          for (const reading of Object.keys(clear)) {
            assert.ok(result[side][reading] >= previous[side][reading], reading);
          }
        }
        previous = result;
      }
    }
  }
});

test('Wind reverses the water balance and all gauges stay bounded across extreme weather', () => {
  for (const habitat of habitats.keys())
    for (const height of [100, 300, 550, 625, 700])
      for (const humidity of [20, 72, 90, 100])
        for (const temp of [-12, 0, 2, 17, 32])
          for (const evaporation of [0, 50, 100])
            for (let speed = 1; speed <= 12; speed++) {
              const c = { habitat, height, humidity, temp, evaporation, speed, wind: 1 };
              const eastbound = simulate(c);
              const westbound = simulate({ ...c, wind: -1 });
              assert.ok(water(eastbound.west) >= water(eastbound.east));
              assert.ok(eastbound.west.fog >= eastbound.east.fog);
              if (speed <= 3) assert.equal(water(eastbound.east), 0);
              for (const [side, other] of [
                ['west', 'east'],
                ['east', 'west'],
              ]) {
                const a = eastbound[side],
                  b = westbound[other];
                assert.equal(water(a), water(b));
                assert.equal(a.cloud, b.cloud);
                assert.equal(a.fog, b.fog);
                for (const x of [a, b]) {
                  assert.ok(x.rain >= 0 && x.snow >= 0 && x.rain * x.snow === 0);
                  assert.ok(Number.isInteger(10 * water(x)));
                  for (const n of [x.cloud, x.fog]) assert.ok(Number.isInteger(n) && n >= 0 && n <= 100);
                  assert.ok(water(x) === 0 || x.cloud > 0);
                }
              }
            }
});

test('Every site, puzzle, clue, atlas note and feedback path has four language versions', () => {
  const check = (property) => {
    const texts = languages.map(property);
    for (const text of texts) {
      assert.ok(typeof text === 'string' && text.trim() && !/undefined|NaN|\{[^}]*\}/.test(text), text);
    }
    assert.equal(new Set(texts).size, languages.length, texts[0]);
    assert.equal(property('other'), texts[0]);
  };
  check(modelNotes);
  for (const h of habitats) [h.name, h.west, h.east].forEach(check);
  for (const m of missions) [m.title, m.goal, m.hint].forEach(check);
  for (const a of atlas) [a.title, a.body].forEach(check);
  for (const c of [
    ...walkthrough,
    { ...missions[0].start, humidity: 20, evaporation: 0 },
    { ...missions[8].start, humidity: 100, speed: 1 },
  ])
    check((lang) => explain(c, lang));
  for (const lang of languages) {
    assert.equal(new Set(missions.map((m) => m.title(lang))).size, missions.length);
    assert.equal(new Set(atlas.map((a) => a.title(lang))).size, atlas.length);
  }
});
