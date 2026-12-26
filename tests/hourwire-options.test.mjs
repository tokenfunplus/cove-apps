import assert from 'node:assert/strict';
import test from 'node:test';
import '../apps/cove/hourwire/versions/0.6.1/package/cities.js';
import '../apps/cove/hourwire/versions/0.6.1/package/time.js';
import '../apps/cove/hourwire/versions/0.6.1/package/options.js';

const { plan, assess } = globalThis.HourOptions;
const { parts, check } = globalThis.HourTime;
const MIN = 60000;
const city = (id, hours = null, alias = '') => ({ ...HourCities.get(id), hours, alias });
const ms = Date.parse('2027-06-12T12:00Z');
const ctx = {
  ms, now: ms, anchor: 2, duration: 30, lang: 'en',
  cities: [city('new-york', [480, 630]), city('london', [720, 840]), city('tokyo', [1140, 1290], 'Studio')]
};

test('ranks upcoming days and includes an exact closing boundary for the whole group', () => {
  const search = { kind: 'find', days: 7 };
  const result = plan(search, ctx);
  assert.deepEqual(result.slots, [14, 15, 16].map(day => ({
    ms: Date.parse('2027-06-' + day + 'T12:00Z'), duration: 30
  })));
  assert.deepEqual(result, plan(search, ctx));
  assert.equal(result.note, '');
  assert.equal(result.anchor, ctx.anchor);
  assert.equal(assess(result.slots[0].ms, ctx).status, 'fit');
  assert.deepEqual(plan({ ...search, days: 1 }, ctx).slots, [{ ms, duration: 30 }]);
});

test('a narrow overlap shows both dial positions before repeating a time on a third weekday', () => {
  const request = { kind: 'find', days: 7, duration: 15, period: 'evening' };
  const { slots } = plan(request, ctx);
  const local = slots.map(s => parts(s.ms, 'Asia/Tokyo'));
  assert.deepEqual(local.map(p => p.date), ['2027-06-14', '2027-06-15', '2027-06-16']);
  assert.deepEqual(local.map(p => p.minute), [1260, 1275, 1260]);
  for (const s of slots) assert.deepEqual(check(s.ms, s.duration, ctx.cities).conflicts, []);
});

test('a broad overlap spreads dial positions and weekdays while honoring the period and estimates', () => {
  const cities = [city('utc'), city('london'), city('shanghai')];
  const request = { kind: 'find', days: 7, duration: 60, period: 'morning' };
  const { slots } = plan(request, { ...ctx, cities, anchor: 0 });
  const local = slots.map(s => parts(s.ms, 'UTC'));
  assert.deepEqual(local.map(p => p.date), ['2027-06-14', '2027-06-15', '2027-06-16']);
  const minutes = local.map(p => p.minute).sort((a, b) => a - b);
  assert.ok(minutes[1] - minutes[0] >= 45 && minutes[2] - minutes[1] >= 45);
  assert.ok(minutes.every(m => m >= 360 && m < 720));
  const estimated = cities.map(c => ({ ...c, hours: [480, 1320] }));
  for (const s of slots) assert.deepEqual(check(s.ms, s.duration, estimated).conflicts, []);
});

test('estimated hours limit dial alternatives as strictly as saved hours when all cities fit', () => {
  const cities = [...ctx.cities.slice(0, 2), city('tokyo')];
  const { slots } = plan({ kind: 'find', days: 7 }, { ...ctx, cities });
  const minutes = slots.map(s => parts(s.ms, 'Asia/Tokyo').minute);
  assert.deepEqual(minutes.sort((a, b) => a - b), [1260, 1275, 1290]);
});

test('dial edits recheck the whole duration and preserve private labels', () => {
  const [earlier] = plan({ kind: 'shift', minutes: -15 }, ctx).slots;
  const [later] = plan({ kind: 'shift', minutes: 75 }, ctx).slots;
  assert.deepEqual(earlier, { ms: ms - 15 * MIN, duration: 30 });
  assert.deepEqual(later, { ms: ms + 75 * MIN, duration: 30 });
  assert.deepEqual(assess(earlier.ms, ctx), { status: 'conflict', text: 'New York starts 15 min early' });
  assert.deepEqual(assess(later.ms, ctx), { status: 'conflict', text: 'Studio ends 1 h 15 min late' });
  assert.equal(assess(ms, { ...ctx, duration: 45, lang: 'zh' }).text, 'Studio \u665a\u4e86 15 \u5206\u949f');
});

test('an explicit group reuses matching preferences without mutating the active group', () => {
  const before = structuredClone(ctx);
  const result = plan({ kind: 'find', ids: ['tokyo', 'shanghai', 'new-york'], date: '2027-06-14' }, ctx);
  assert.equal(result.anchor, 0);
  assert.deepEqual(result.cities, [ctx.cities[2], city('shanghai'), ctx.cities[0]]);
  assert.match(result.note, /08:00\u201322:00/);
  assert.equal(assess(result.slots[0].ms, { ...ctx, ...result }).status, 'estimate');
  result.cities[0].hours[0] = 1;
  assert.deepEqual(ctx, before);
});

test('a local timestamp adds its source, infers the source date and keeps fractional offsets', () => {
  const result = plan({ kind: 'at', source: 'kathmandu', minute: 35 }, { ...ctx, ms: Date.parse('2027-06-12T19:00Z') });
  assert.equal(result.anchor, 3);
  assert.deepEqual(result.cities.slice(0, 3), ctx.cities);
  assert.deepEqual(result.slots, [{ ms: Date.parse('2027-06-12T18:50Z'), duration: 30 }]);
  assert.throws(() => plan({ kind: 'at', source: 'shanghai', minute: 300 }, { ...ctx, ...result }), /four cities/);
  const direct = plan({ kind: 'at', ids: ['new-york', 'london'], minute: 480 }, ctx);
  assert.equal(direct.anchor, 0);
  assert.deepEqual(direct.slots, [{ ms, duration: 30 }]);
});

test('gap, fold and elapsed shifts respect actual New York transitions', () => {
  const gap = { kind: 'at', source: 'new-york', date: '2027-03-14', minute: 135 };
  assert.throws(() => plan(gap, ctx), /skips 02:15\. Try 03:00/);
  const fold = plan({ ...gap, date: '2027-11-07', minute: 90 }, ctx);
  assert.match(fold.note, /UTC\u221204:00 \/ UTC\u221205:00/);
  assert.deepEqual(fold.slots.map(slot => slot.ms), [Date.parse('2027-11-07T05:30Z'), Date.parse('2027-11-07T06:30Z')]);
  const shifted = plan({ kind: 'shift', minutes: 60 }, { ...ctx, ms: fold.slots[0].ms });
  assert.deepEqual(shifted.slots, [fold.slots[1]]);
});

test('find includes minute-precise, overnight and still available starts', () => {
  const request = { kind: 'find', date: '2027-06-13', duration: 30 };
  const utc = hours => ({ ...ctx, anchor: 0, cities: [city('utc', hours)] });
  const first = Date.parse('2027-06-13T08:07Z');
  assert.deepEqual(plan(request, utc([487, 517])).slots, [{ ms: first, duration: 30 }]);
  const remaining = plan(request, { ...utc([480, 520]), now: first + 5 });
  assert.ok(remaining.slots.every(slot => slot.ms > first && slot.ms <= first + 3 * MIN));
  const overnight = plan({ ...request, period: 'evening' }, utc([1430, 20]));
  assert.deepEqual(overnight.slots, [{ ms: Date.parse('2027-06-13T23:50Z'), duration: 30 }]);
  const now = Date.parse('2027-06-13T11:59Z');
  const last = plan({ ...request, period: 'morning' }, { ...utc([0, 1440]), now });
  assert.deepEqual(last.slots, [{ ms: now, duration: 30 }]);
  assert.throws(() => plan({ ...request, period: 'morning' }, { ...utc([0, 1440]), now: first + 240 * MIN }), /No remaining/);
});

test('a skipped reference day cannot leak starts from the next local date', () => {
  const apia = { ...ctx, cities: [city('zone:Pacific/Apia')], anchor: 0, now: Date.parse('2011-12-29T12:00Z') };
  const date = '2011-12-30';
  assert.throws(() => plan({ kind: 'at', date, minute: 600 }, apia), /2011-12-31 00:00/);
  assert.throws(() => plan({ kind: 'find', date }, apia), /No remaining/);
  const result = plan({ kind: 'find', date, days: 2 }, apia);
  assert.equal(result.slots.length, 3);
  for (const slot of result.slots) assert.equal(parts(slot.ms, 'Pacific/Apia').date, '2011-12-31');
});

test('conflicting group hours yield explicit tradeoffs within the requested period', () => {
  const result = plan({ kind: 'find', date: '2027-06-14', duration: 60, period: 'evening' }, ctx);
  assert.match(result.note, /No shared window/);
  assert.equal(result.slots.length, 3);
  for (const slot of result.slots) {
    const { date, minute } = parts(slot.ms, ctx.cities[ctx.anchor].zone);
    assert.equal(date, '2027-06-14');
    assert.ok(minute >= 1080);
    assert.ok(check(slot.ms, slot.duration, ctx.cities).conflicts.length > 0);
    assert.equal(assess(slot.ms, { ...ctx, duration: slot.duration }).status, 'conflict');
  }
});

test('explicit availability outranks assumed hours and estimates stay visible', () => {
  const local = { ...ctx, h12: true, cities: [city('utc', [300, 360]), city('london')], anchor: 0 };
  const result = plan({ kind: 'find', date: '2027-06-13' }, local);
  assert.match(result.note, /Outside estimated hours/);
  for (const slot of result.slots) {
    assert.deepEqual(check(slot.ms, slot.duration, local.cities).conflicts, []);
    const issue = assess(slot.ms, local);
    assert.equal(issue.status, 'estimate');
    assert.match(issue.text, /London starts early .* AM/);
  }
});

test('bad dates, times, durations, periods and cities never reach the dial', () => {
  for (const intent of [
    { kind: 'at', date: '2027-02-29', minute: 300 }, { kind: 'at', minute: 1440 },
    { kind: 'find', duration: 181 }, { kind: 'shift', minutes: 0.5 }, { kind: 'find', days: 8 },
    { kind: 'find', period: 'constructor' }, { kind: 'find', ids: ['tokyo', 'tokyo'] },
    { kind: 'find', ids: ['missing'] }, { kind: 'pick' }
  ]) assert.throws(() => plan(intent, ctx));
});
