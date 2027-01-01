import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeField, walkingSurface } from '../apps/cove/vik/versions/1.0.0/package/valley.js';
import { createWalker, collisions } from '../apps/cove/vik/versions/1.0.0/package/movement.js';
import { keepsakes } from '../apps/cove/vik/versions/1.0.0/package/journey.js';
import { fireLift, createElements } from '../apps/cove/vik/versions/1.0.0/package/elements.js';
import { breezeAt } from '../apps/cove/vik/versions/1.0.0/package/weather.js';
import {
  weatherAt,
  advanceClimate,
  firstMorning,
  dayLength,
  canWait,
  nextWeather,
  nextHour,
  clockText,
} from '../apps/cove/vik/versions/1.0.0/package/climate.js';

const terrain = walkingSurface(makeField().height);
function play(minutes, save = {}) {
  const walker = createWalker(terrain, collisions());
  walker.reset({ minutes, tilt: 0.24, ...save });
  return walker;
}
function run(w, seconds) {
  for (let i = 0; i < seconds * 60; i++) w.tick(1 / 60, { forward: 0, right: 0 });
}
const kinds = (p) => p.elements.patches.map((q) => q.kind);

test('a complete day runs in 24 minutes, with dawn, dusk, early morning and a reproducible forecast', () => {
  const { p } = play(NaN);
  assert.equal(p.climate.minutes, firstMorning);
  const morning = { ...p.climate };
  assert.equal(morning.sky, 'Clear skies');
  assert.equal(clockText(morning.minutes), '08:40');
  assert.equal(clockText(1440), '00:00');
  const seen = new Set();
  for (let i = 0; i < dayLength; i++) {
    advanceClimate(p, 1);
    seen.add(p.climate.sky);
  }
  assert.equal(p.climate.day, 2);
  assert.equal(p.climate.hour, morning.hour);
  assert.deepEqual([...seen].sort(), ['Clear skies', 'Gale', 'Overcast', 'Rain', 'Thunderstorm']);
  assert.ok(weatherAt(354).dawn > 0.99);
  assert.ok(weatherAt(1119).dusk > 0.99);
  assert.ok(weatherAt(1340).night > 0.99);
  assert.ok(weatherAt(840).night < 0.01);
  const forecast = weatherAt(9851);
  for (let i = 0; i < 60; i++) weatherAt(i * 1440 + 527);
  assert.deepEqual(weatherAt(9851), forecast);
  assert.equal(nextHour(morning, 6.1), 1806);
  assert.ok(breezeAt(0, weatherAt(660)).gust > breezeAt(0, morning).gust + 0.45);
});

test('waiting, saving and loading preserve weather and reject unsafe skips', () => {
  const w = play(),
    p = w.p;
  const rain = nextWeather(p.climate, 'rain');
  assert.ok(canWait(p));
  assert.ok(!w.waitUntil(0) && !w.waitUntil(Infinity) && !w.waitUntil(1e10));
  assert.ok(w.waitUntil(rain));
  assert.equal(p.climate.sky, 'Rain');
  run(w, 1);
  assert.ok(Math.abs(p.climate.minutes - rain - 1) < 1e-5);
  const reloaded = play(null, JSON.parse(JSON.stringify(keepsakes(p))));
  assert.deepEqual(reloaded.p.climate, p.climate);
  p.combat.active = true;
  assert.ok(!w.waitUntil(1400));
  p.combat.active = false;
  p.inVault = true;
  assert.ok(!w.waitUntil(1400));
  advanceClimate(p, 1);
  assert.equal(p.rain, 0);
  assert.equal(p.climate.flash, 0);
  p.inVault = false;
  advanceClimate(p, 1);
  assert.ok(p.rain > 0.7);
});

test('the first drops end a burning updraft, wet turf resists further casts and then dries', () => {
  const w = play(719),
    p = w.p;
  assert.ok(w.castElement('fire') && fireLift(p));
  run(w, 3);
  assert.ok(p.rain > 0);
  assert.ok(!kinds(p).includes('fire'));
  assert.ok(!fireLift(p));
  assert.ok(w.castElement('fire'));
  assert.ok(p.elements.bursts.at(-1).quenched);
  assert.ok(!fireLift(p));
  assert.ok(w.waitUntil(982));
  assert.ok(!p.rain && p.climate.damp);
  assert.ok(w.castElement('fire'));
  assert.ok(!fireLift(p));
  assert.ok(w.waitUntil(1007));
  assert.ok(!p.climate.damp);
  assert.ok(w.castElement('fire') && fireLift(p));
});

test('rain conducts sparks to distant enemies, broadens ice and still allows thawing', () => {
  const { p } = play(790);
  const effects = createElements(p, terrain, collisions());
  effects.reset();
  const hits = [];
  const enemy = { x: p.x + 4.9, z: p.z - 5.12, y: p.y, hp: 10, state: 'hunt' };
  p.combat.enemies = [enemy];
  p.combat.active = true;
  const combat = { element: (target, kind, wet) => hits.push([target === enemy, kind, wet]) };
  assert.ok(effects.cast('spark', 0, 0, combat));
  assert.deepEqual(hits, [[true, 'spark', true]]);
  assert.ok(p.elements.bursts.at(-1).charged);
  assert.ok(!kinds(p).includes('fire'));
  effects.step(1.6, combat);
  effects.cast('ice', 0, 0, combat);
  const plate = p.elements.patches.find((q) => q.kind === 'ice');
  assert.ok(plate.frozenWet && plate.r > 3 && plate.life > 20);
  effects.step(0.9, combat);
  effects.cast('fire', 0, 0, combat);
  assert.ok(kinds(p).includes('steam') && !kinds(p).includes('fire'));
});

test('the same rain front is snow in the ice field, freezing water and slowing thaw', () => {
  const w = play(775, { x: 1259, z: 941 }),
    p = w.p;
  assert.ok(p.climate.snow > 0.6);
  assert.equal(p.climate.sky, 'Snow');
  assert.ok(w.castElement('water'));
  const ice = p.elements.patches.find((q) => q.kind === 'ice');
  assert.ok(ice && !kinds(p).includes('wet'));
  run(w, 1);
  assert.ok(ice.age > 0 && ice.age < 0.8);
});

test('the sky darkens before a shower, and each weather shortcut reaches the promised front', () => {
  assert.ok(weatherAt(719).cloud > weatherAt(680).cloud);
  assert.ok(!weatherAt(719).damp);
  assert.equal(weatherAt(722).sky, 'Rain');
  for (let minute = 0; minute < 12 * dayLength; minute += 37) {
    const c = weatherAt(minute);
    for (const [key, label] of [
      ['rain', 'Rain'],
      ['clear', 'Clear skies'],
      ['wind', 'Gale'],
      ['storm', 'Thunderstorm'],
    ]) {
      const at = nextWeather(c, key);
      assert.ok(at > minute && at - minute < 2 * dayLength);
      assert.equal(weatherAt(at).sky, label);
      if (key === 'clear') assert.equal(weatherAt(at).damp, false);
      if (key === 'storm') assert.equal(weatherAt(at, 1).sky, 'Blizzard');
    }
  }
});
