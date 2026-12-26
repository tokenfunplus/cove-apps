import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/hourwire/versions/0.6.1/package/time.js";

const { parts, resolve, nextValid, addDays, check, windows } = globalThis.HourTime;
const MIN = 60000;
const ny = "America/New_York", london = "Europe/London", tokyo = "Asia/Tokyo";
const june = "2027-06-12", spring = "2027-03-14", fall = "2027-11-07";
const t = Date.parse("2027-06-12T12:00Z");
const group = [
  { zone: ny, hours: [480, 630] },
  { zone: london, hours: [720, 840] },
  { zone: tokyo, hours: [1140, 1290] },
];
const minutes = (ms, n) => ms + n * MIN;
const span = (ms, first, last) => [minutes(ms, first), minutes(ms, last)];

test("the same instant keeps local dates and fractional offsets in each reference city", () => {
  assert.deepEqual(parts(t, ny), { date: june, minute: 480, offset: -240 });
  assert.deepEqual(parts(t + 59999, london), { date: june, minute: 780, offset: 60 });
  assert.deepEqual(parts(t, tokyo), { date: june, minute: 1260, offset: 540 });
  assert.deepEqual(parts(t, "Asia/Kathmandu"), { date: june, minute: 1065, offset: 345 });
  assert.deepEqual(resolve(june, 1065, "Asia/Kathmandu"), [t]);
  const [midnight] = resolve("2027-06-13", 0, tokyo);
  assert.deepEqual(parts(midnight, ny), { date: june, minute: 660, offset: -240 });
  assert.deepEqual(parts(-1, "UTC"), { date: "1969-12-31", minute: 1439, offset: 0 });
});

test("changing the reference date preserves wall time across independent clock changes", () => {
  const dates = ["2027-03-13", "2027-03-20", "2027-04-03"];
  const result = dates.map(day => {
    const [instant] = resolve(day, 1260, tokyo);
    return [ny, london, tokyo].map(zone => parts(instant, zone).minute);
  });
  assert.deepEqual(result, [[420, 720, 1260], [480, 720, 1260], [480, 780, 1260]]);
  assert.equal(addDays("2028-03-01", -1), "2028-02-29");
  assert.equal(addDays("2027-12-31", 1), "2028-01-01");
});

test("the June example has one 30-minute start, a range for 15 and a shorter repair for 45", () => {
  assert.deepEqual(windows(june, tokyo, 30, group), { ranges: [[t, t]], longest: 30, at: t });
  assert.deepEqual(windows(june, tokyo, 15, group), { ranges: [span(t, 0, 15)], longest: 15, at: t });
  assert.deepEqual(windows(june, tokyo, 45, group), { ranges: [], longest: 30, at: t });
  assert.deepEqual(windows("2027-01-09", tokyo, 30, group), { ranges: [], longest: 0, at: null });
  assert.deepEqual(check(t, 30, group), { set: 3, conflicts: [], shorter: 30 });
  assert.deepEqual(check(minutes(t, 15), 30, group),
    { set: 3, conflicts: [{ index: 2, early: 0, late: 15 }], shorter: 15 });
  assert.deepEqual(check(minutes(t, -15), 30, group),
    { set: 3, conflicts: [{ index: 0, early: 15, late: 0 }], shorter: 0 });
});

test("unknown hours and changed preferences never inherit a stale fit", () => {
  const edited = structuredClone(group);
  edited[2].hours = null;
  assert.deepEqual(windows(june, tokyo, 30, edited).ranges, [span(t, 0, 30)]);
  assert.deepEqual(check(minutes(t, 30), 30, edited), { set: 2, conflicts: [], shorter: 30 });
  edited[2].hours = [1140, 1300];
  assert.deepEqual(windows(june, tokyo, 30, edited).ranges, [span(t, 0, 10)]);
  edited[0].hours[0] += 20;
  assert.deepEqual(windows(june, tokyo, 30, edited), { ranges: [], longest: 20, at: minutes(t, 20) });
  assert.deepEqual(check(minutes(t, 15), 30, edited), { set: 3, shorter: 0, conflicts: [
    { index: 0, early: 5, late: 0 }, { index: 2, early: 0, late: 5 },
  ] });
  assert.deepEqual(check(t, 30, [{ zone: ny }, { zone: tokyo, hours: null }]),
    { set: 0, conflicts: [], shorter: 30 });
});

test("a call may end tomorrow and may end at closing time", () => {
  const midnight = Date.parse("2027-06-12T00:00Z");
  const night = [{ zone: "UTC", hours: [1390, 65] }];
  assert.deepEqual(windows(june, "UTC", 35, night).ranges, [span(midnight, 0, 30), span(midnight, 1390, 1439)]);
  assert.deepEqual(check(minutes(midnight, 1439), 66, night).conflicts, []);
  assert.equal(check(minutes(midnight, 1439), 67, night).shorter, 66);
  assert.deepEqual(windows(june, "UTC", 115, night).ranges, [span(midnight, 1390, 1390)]);
  assert.deepEqual(windows(june, "UTC", 116, night), { ranges: [], longest: 115, at: minutes(midnight, 1390) });
});

test("missing and repeated minutes are explicit, including a half-hour offset change", () => {
  assert.deepEqual(resolve(spring, 135, ny), []);
  assert.equal(nextValid(spring, 135, ny), Date.parse("2027-03-14T07:00Z"));
  assert.equal(parts(nextValid(spring, 135, ny), ny).minute, 180);
  const repeat = resolve(fall, 90, ny);
  assert.deepEqual(repeat, [Date.parse("2027-11-07T05:30Z"), Date.parse("2027-11-07T06:30Z")]);
  assert.deepEqual(repeat.map(ms => parts(ms, ny).offset), [-240, -300]);
  assert.deepEqual(repeat.map(ms => parts(ms, tokyo).minute), [870, 930]);
  const lordHowe = "Australia/Lord_Howe";
  assert.deepEqual(resolve("2027-10-03", 135, lordHowe), []);
  assert.equal(parts(nextValid("2027-10-03", 135, lordHowe), lordHowe).minute, 150);
  const [first, last] = resolve("2027-04-04", 105, lordHowe);
  assert.equal(last - first, 30 * MIN);
});

test("an unconstrained date includes every local minute and handles a skipped date", () => {
  for (const [date, count] of [[spring, 1380], [fall, 1500], [june, 1440]]) {
    const [a] = resolve(date, 0, ny);
    assert.deepEqual(windows(date, ny, 180, []).ranges, [span(a, 0, count - 1)]);
  }
  const skipped = "2011-12-30", apia = "Pacific/Apia";
  assert.deepEqual(windows(skipped, apia, 30, []), { ranges: [], longest: 0, at: null });
  assert.equal(nextValid(skipped, 100, apia), Date.parse("2011-12-30T10:00Z"));
});

test("elapsed duration crosses DST only if every occupied minute is allowed", () => {
  const at = Date.parse("2027-03-14T06:30Z");
  const springHours = [{ zone: ny, hours: [90, 210] }];
  assert.deepEqual(windows(spring, ny, 60, springHours).ranges, [[at, at]]);
  assert.equal(check(at, 61, springHours).shorter, 60);
  const foldHours = [{ zone: ny, hours: [70, 110] }];
  const first = Date.parse("2027-11-07T05:10Z");
  assert.deepEqual(windows(fall, ny, 40, foldHours).ranges, [span(first, 0, 0), span(first, 60, 60)]);
  // Both endpoints read 01:10, with a real gap in the allowed minutes in between.
  assert.deepEqual(check(first, 60, foldHours),
    { set: 1, shorter: 40, conflicts: [{ index: 0, early: 0, late: 20 }] });
  const fullFold = [{ zone: ny, hours: [30, 150] }];
  assert.deepEqual(windows(fall, ny, 180, fullFold).ranges, [span(first, -40, -40)]);
});

test("invalid dates, wall minutes, zones and equal call-hour endpoints are rejected", () => {
  assert.throws(() => resolve("2027-02-29", 0, ny), RangeError);
  assert.throws(() => resolve(june, 1440, tokyo), RangeError);
  assert.throws(() => parts(t, "Unknown/City"), RangeError);
  assert.throws(() => check(t, 15, [{ zone: ny, hours: [500, 500] }]), RangeError);
});
