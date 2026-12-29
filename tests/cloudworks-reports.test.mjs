import test from 'node:test';
import assert from 'node:assert/strict';
import { habitats, missions, simulate } from '../apps/cove/cloudworks/versions/1.0.0/package/climate.js';
import { comparison, item, pair, readPair } from '../apps/cove/cloudworks/versions/1.0.0/package/reports.js';

const first = missions[0].start;
const second = { ...first, wind: -1 };

test('Cloudworks renders and round-trips every habitat in all supported languages', () => {
  for (const lang of ['en', 'zh', 'ja', 'ko']) {
    for (const [i, mission] of missions.entries()) {
      const a = mission.start;
      const b = missions[(i + 1) % missions.length].start;
      const data = pair(a, b, lang);
      const selection = { items: [item(data)] };
      assert.deepEqual(readPair(selection), { a, b, lang, ra: simulate(a), rb: simulate(b) });
      assert.ok(Buffer.byteLength(JSON.stringify(selection)) < 16384);
      const html = comparison(data);
      assert.ok(html.includes(habitats[a.habitat].west(lang)));
      assert.ok(html.includes(habitats[b.habitat].east(lang)));
      assert.doesNotMatch(html, /undefined|NaN/);
    }
  }
});

test('Cloudworks shares only comparison fields and gives a question about the changed variable', () => {
  const data = pair({ ...first, title: 'PRIVATE' }, { ...second, notes: 'PRIVATE' });
  const record = item(data);
  assert.match(record.content, /reversing the wind/);
  assert.doesNotMatch(JSON.stringify(record), /PRIVATE/);
  const summary = [
    'A · Cinema (West) Rain 2.0 mm · Orchard (East) Rain 0.0 mm',
    'B · Cinema (West) Rain 0.0 mm · Orchard (East) Rain 2.0 mm',
  ];
  assert.deepEqual(record.detail.split('\n'), summary);
  assert.deepEqual(record.content.split('\n').slice(1, 3), summary);
  const original = record.content.split('\n').at(-1);
  assert.deepEqual(readPair({ items: [{ content: 'Old report\n' + original }] }), data);
  const trial = { ...second };
  const saved = pair(first, trial);
  trial.wind = 1;
  assert.equal(saved.b.wind, -1);
});

test('Cloudworks keeps old gauge readings independent of future reruns', () => {
  const data = pair(first, second);
  data.ra.west.rain = 1.2;
  const restored = readPair({ items: [item(data)] });
  assert.equal(restored.ra.west.rain, 1.2);
  assert.match(comparison(restored), /1\.2/);
});

test('Cloudworks rejects invalid saved and incoming weather data', () => {
  const record = item(pair(first, second));
  for (const input of [
    null,
    undefined,
    '',
    {},
    { items: [] },
    { items: [record, record] },
    { items: [null] },
  ]) {
    assert.equal(readPair(input), null);
  }
  const [lang, a, b] = JSON.parse(record.content.split('CW1 ')[1]);
  for (const raw of ['CW1 [', 'CW2 []', 'x'.repeat(5000), 'CW1 ' + JSON.stringify(['<img>', a, b])]) {
    assert.equal(readPair({ items: [{ content: raw }] }), null);
  }
  for (const [field, invalid] of [
    [0, 4],
    [1, 0],
    [2, -1],
    [3, '85'],
    [4, 101],
    [5, 900],
    [6, 5.5],
    [7, null],
    [8, 2],
    [9, '61'],
    [10, -1],
    [11, 1.01],
    [12, {}],
    [13, 101],
    [14, '<b>'],
  ]) {
    const bad = [...a];
    bad[field] = invalid;
    const content = 'CW1 ' + JSON.stringify([lang, bad, b]);
    assert.equal(readPair({ items: [{ content }] }), null);
  }
  assert.equal(pair({ ...first, height: null }, second), null);
  assert.equal(pair(first, { ...second, wind: 0 }), null);
});
