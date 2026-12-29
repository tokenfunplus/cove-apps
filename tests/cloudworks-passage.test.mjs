import assert from 'node:assert/strict';
import test from 'node:test';
import { missions, simulate } from '../apps/cove/cloudworks/versions/1.0.0/package/climate.js';
import { passage, hillside, reading } from '../apps/cove/cloudworks/versions/1.0.0/package/passage.js';

const start = missions[0].start;
const reversed = { ...start, wind: -start.wind };
const fps = 60;

function trace(config) {
  const result = simulate(config);
  return Array.from({ length: 5.2 * fps + 1 }, (_, i) => passage(config, result, i / fps));
}

// Measure distance in the direction of travel so both fan positions use the same crest.
const along = (frame) => frame.wind * frame.x;
const crossing = (frames) => frames.findIndex((frame) => along(frame) >= 0);
const highest = (frames) => Math.max(...frames.map((frame) => frame.y));

test('The cloud climbs visibly, sheds rain upwind and fades as it descends into the rain shadow', () => {
  const frames = trace(reversed);
  const first = frames[0],
    last = frames.at(-1);
  const crest = crossing(frames);
  assert.ok(crest > 0 && crest < frames.length - 1);
  assert.ok(first.x > 0 && last.x < 0, 'A reversed fan sends the cloud from orchard to cinema');
  assert.ok(Math.abs(first.y - 1.8) < 0.35);
  assert.ok(frames[crest].y > 4.5);
  assert.ok(last.y < frames[crest].y - 1);
  assert.equal(first.rain, 0);
  assert.ok(last.opacity < 0.01);
  const rain = frames.filter((frame) => frame.rain > 0.01);
  assert.ok(rain.length >= fps / 2, 'Rain remains visible for at least half a second');
  assert.ok(along(rain[0]) < 0 && rain[0].y > first.y);
  assert.ok(
    rain.every((frame) => frame.opacity > 0),
    'Rain needs a visible parent cloud',
  );
  assert.ok(
    frames.slice(crest).every((frame) => frame.rain === 0),
    'No shower over the cinema',
  );
  assert.ok(frames.slice(0, crest).some((frame) => frame.opacity > 0.1 && frame.y < 3.5));
  assert.ok(frames.slice(crest).some((frame) => frame.opacity > 0.1 && frame.y < frames[crest].y - 0.25));
});

test('Reversing the fan mirrors every visible frame without jumps or invalid opacity', () => {
  const eastbound = trace(start),
    westbound = trace(reversed);
  for (const [i, a] of eastbound.entries()) {
    const b = westbound[i];
    assert.equal(a.wind, 1);
    assert.equal(b.wind, -1);
    assert.ok(Math.abs(a.x + b.x) < 1e-8);
    for (const key of ['y', 'opacity', 'rain']) assert.ok(Math.abs(a[key] - b[key]) < 1e-8);
    assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y));
    for (const key of ['opacity', 'rain']) assert.ok(a[key] >= 0 && a[key] <= 1);
    if (!i) continue;
    const previous = eastbound[i - 1];
    assert.ok(a.x >= previous.x, 'The fan never sends the cloud backwards');
    for (const key of ['x', 'y', 'opacity', 'rain']) {
      assert.ok(Math.abs(a[key] - previous[key]) < 0.15, key + ' jumps at frame ' + i);
    }
  }
});

test('A lower ridge gives cloud without rain and dry incoming air removes the cloud', () => {
  const low = trace({ ...reversed, height: 300 });
  assert.ok(highest(low) < highest(trace(reversed)));
  assert.ok(low.some((frame) => frame.opacity > 0));
  assert.ok(low.every((frame) => frame.rain === 0));
  const dry = trace({ ...reversed, humidity: 20, evaporation: 0 });
  assert.ok(dry.every((frame) => frame.opacity === 0 && frame.rain === 0));
});

test('Faster wind crosses sooner and seeking backwards reproduces the same cloud and rainfall', () => {
  const normal = trace(reversed);
  const fast = crossing(trace({ ...reversed, speed: 12 }));
  assert.ok(fast > 0 && fast < crossing(normal));
  const result = simulate(reversed);
  for (const i of [normal.length - 1, crossing(normal), 60, 0, 115]) {
    assert.deepEqual(passage(reversed, result, i / fps), normal[i]);
  }
});

test('The moving cloud feeds only the new wet slope, including after a quick wind reversal', () => {
  const prior = { c: start, result: simulate(start) };
  const next = simulate(reversed);
  const moments = [0, 0.53, 1.42, 2.65, 4.37, 5.2, 10].map((seconds) =>
    hillside(reversed, next, seconds, prior),
  );
  assert.equal(moments[0].sides[0].remnant, 1);
  assert.ok(moments[1].sides[0].remnant < 1);
  assert.equal(moments[2].sides[0].remnant, 0);
  assert.ok(moments.every((m) => m.sides[0].fall === 0));
  assert.ok(moments[2].sides[1].fall > 0 && moments[2].sides[1].depth < 1);
  assert.ok(moments[3].sides[1].cover === 1 && moments[3].sides[1].fall === 1);
  assert.equal(moments[6].sides[0].shade, 0);
  assert.deepEqual(moments[5].sides, moments[6].sides);
  for (const config of [
    { ...start, height: 300 },
    { ...start, humidity: 20 },
  ]) {
    for (let i = 0; i <= 120; i++)
      assert.ok(hillside(config, simulate(config), i / 20).sides.every((s) => s.fall === 0));
  }
});

test('During an hour, only ground precipitation accumulates, with the same final pair as preview', () => {
  for (const c of [start, reversed, ...missions.map((m) => m.start)]) {
    const r = simulate(c);
    const water = [0, 0];
    for (let frame = 0; frame <= 120; frame++) {
      const p = frame / 120;
      const flow = c.habitat === 0 ? hillside(c, r, p * 5.2) : null;
      for (const [i, station] of [r.west, r.east].entries()) {
        const v = reading(station, i, p, flow);
        if (p <= 0.21) assert.equal(v.water, '0.0');
        assert.ok(+v.water >= water[i]);
        water[i] = +v.water;
        if (p === 1) {
          assert.equal(v.water, (station.snow || station.rain).toFixed(1));
          assert.equal(v.fog, station.fog + '%');
          assert.equal(v.cloud, station.cloud + '%');
        }
      }
    }
  }
});
