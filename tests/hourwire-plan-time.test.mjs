import assert from 'node:assert/strict';
import test from 'node:test';
import '../apps/cove/hourwire/versions/0.6.1/package/time.js';
import '../apps/cove/hourwire/versions/0.6.1/package/plan-time.js';

const { day, week, nearest, poll } = globalThis.HourPlanTime;
const MIN = 60000;
const ny = 'America/New_York', tokyo = 'Asia/Tokyo';
const at = Date.parse('2027-06-12T12:00Z');
const cities = [
  { zone: ny, en: 'New York', zh: '\u7ebd\u7ea6', alias: 'Private name', hours: [480, 630] },
  { zone: 'Europe/London', en: 'London', zh: '\u4f26\u6566', hours: [720, 840] },
  { zone: tokyo, en: 'Tokyo', zh: '\u4e1c\u4eac', hours: [1140, 1290] }
];

test('all bands use the reference date and include the last allowed minute', () => {
  const plan = day('2027-06-12', tokyo, 30, cities);
  assert.deepEqual(plan, {
    date: '2027-06-12', start: at - 1260 * MIN, end: at + 180 * MIN, ranges: [[at, at]],
    bands: [[[at, at + 120 * MIN]], [[at - 60 * MIN, at + 30 * MIN]], [[at - 120 * MIN, at]]]
  });
  const short = day('2027-06-12', tokyo, 15, cities);
  assert.deepEqual(short.ranges, [[at, at + 15 * MIN]]);
  assert.deepEqual(day('2027-06-12', tokyo, 45, cities).ranges, []);
});

test('unknown hours and a known interval too small for a call remain distinct', () => {
  const missing = [{ zone: ny }, { zone: tokyo, hours: null }];
  const all = day('2027-06-12', tokyo, 30, missing);
  assert.deepEqual(all.bands, [null, null]);
  assert.deepEqual(all.ranges, []);
  const partial = [...missing, { zone: tokyo, hours: [1340, 30] }];
  const some = day('2027-06-12', tokyo, 30, partial);
  assert.deepEqual(some.ranges, [[some.start, some.start], [at + 80 * MIN, some.end - MIN]]);
  assert.deepEqual(some.bands, [null, null, some.ranges]);
  assert.deepEqual(day('2027-06-12', tokyo, 131, partial).bands, [null, null, []]);
});

test('day length follows clock changes, including an entirely skipped date', () => {
  for (const [date, hours] of [['2027-03-14', 23], ['2027-11-07', 25]]) {
    const plan = day(date, ny, 30, cities);
    assert.equal(plan.end - plan.start, 60 * MIN * hours);
  }
  const skipped = day('2011-12-30', 'Pacific/Apia', 15, cities);
  assert.equal(skipped.start, skipped.end);
  assert.deepEqual(skipped.ranges, []);
  assert.deepEqual(skipped.bands, [[], [], []]);
});

test('weekly previews preserve local time and report a gap without silently moving it', () => {
  const ms = Date.parse('2027-03-07T07:30Z');
  assert.deepEqual(week(ms, ny, 30, cities), [
    { date: '2027-03-07', choices: [ms] },
    { date: '2027-03-14', choices: [] },
    { date: '2027-03-21', choices: [Date.parse('2027-03-21T06:30Z')] },
    { date: '2027-03-28', choices: [Date.parse('2027-03-28T06:30Z')] }
  ]);
});

test('the first occurrence stays selected and a later fold offers both instants', () => {
  const second = Date.parse('2027-11-07T06:30Z');
  assert.deepEqual(week(second, ny, 30, cities)[0].choices, [second]);
  const choices = week(Date.parse('2027-10-24T05:30Z'), ny, 30, cities)[2].choices;
  assert.deepEqual(choices, [second - 60 * MIN, second]);
});

test('nearest prefers later ties, respects closed endpoints and handles no candidates', () => {
  const ranges = [[10, 20], [40, 40]];
  assert.equal(nearest(0, ranges), 10);
  assert.equal(nearest(19, ranges), 19);
  assert.equal(nearest(21, ranges), 20);
  assert.equal(nearest(30, ranges), 40);
  assert.equal(nearest(30, [...ranges].reverse()), 40);
  assert.equal(nearest(100, []), null);
});

test('poll labels preserve input order, display rollover and never include preferences', () => {
  const slots = [{ms: at, duration: 30}, {ms: at + 165 * MIN, duration: 45}, {ms: at - 15 * MIN, duration: 15}];
  const options = { cities, anchor: 2, lang: 'en', h12: false };
  const text = poll(slots, options);
  assert.match(text, /A · 30 min · Sat, Jun 12, 2027/);
  assert.match(text, /B · 45 min\n/);
  assert.match(text, /Tokyo  Sat, Jun 12, 2027 23:45 – Sun, Jun 13, 2027 00:30/);
  assert.match(text, /C · 15 min/);
  assert.doesNotMatch(text, /Private name|10:30|19:00|confirmed|available/i);
  assert.equal(poll([], options), '');
  const zh = poll(slots, { ...options, lang: 'zh', h12: true });
  assert.match(zh, /\u4e1c\u4eac  \u4e0b\u53489:00/);
  assert.match(zh, /\u4e0a\u534812:30/);
  assert.doesNotMatch(zh, /Private name|New York/);
});

test('poll distinguishes repeated hours and displays both offsets for a clock transition', () => {
  const first = Date.parse('2027-11-07T05:15Z');
  const slots = [first, first + 60 * MIN, first + 30 * MIN].map(ms => ({ ms, duration: 30 }));
  const text = poll(slots, { cities, anchor: 0, lang: 'en', h12: true });
  assert.match(text, /1:15 AM UTC−04:00 – 1:45 AM UTC−04:00/);
  assert.match(text, /1:15 AM UTC−05:00 – 1:45 AM UTC−05:00/);
  assert.match(text, /1:45 AM UTC−04:00 – 1:15 AM UTC−05:00/);
});
