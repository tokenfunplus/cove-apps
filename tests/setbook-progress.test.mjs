import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const base = new URL('../apps/cove/setbook/versions/0.5.0/package/', import.meta.url);
const date = '2026-12-24';
function mount(rows = {}, language = 'en') {
  const listeners = {},
    handlers = new Map(),
    view = {};
  const document = {
    addEventListener: (kind, listener) => {
      listeners[kind] = listener;
    },
    getElementById: () => null,
  };
  const ctx = createContext({ document, navigator: { language }, crypto, window: {} });
  const load = (file) => runInContext(readFileSync(new URL(file, base), 'utf8'), ctx, { filename: file });
  load('core.js');
  const SB = runInContext('SB', ctx);
  Object.assign(SB, {
    today: () => date,
    records: (type) => rows[type] || [],
    get: (type, id) => rows[type]?.find((r) => r.id === id),
    modal: (title, html) => Object.assign(view, { title, html }),
    render: () => {},
    on: (key, fn) => handlers.set(key, fn),
  });
  ['exercises.js', 'muscle.js', 'progress.js', 'body.js', 'analyze.js'].forEach(load);
  return {
    SB,
    view,
    ctx,
    change: (target) => listeners.change({ target }),
    click: (name, key, extra = {}) => handlers.get(name)({ dataset: { key, ...extra } }),
  };
}
const set = (kg, reps, rpe = null, kind = 'work', done = true) => ({ kg, reps, rpe, kind, done });
const exercise = (exerciseId, ...sets) => ({ exerciseId, sets });
const row = (id, day, ...items) => ({ id, name: `Session ${id}`, day, started: 1000, ended: 1801000, items });
const serial = (value) => JSON.parse(JSON.stringify(value));

test('Setbook groups repeated exercises within a workout, excluding warmups and unfinished sets', () => {
  const { SB } = mount();
  const data = [
    row(
      'A',
      date,
      exercise('bench', set(90, 9, 9, 'warm'), set(60, 8, 8), set(120, 6, 8, 'work', false)),
      exercise('bench', set(50, 10, 7, 'drop'), set(45, 11)),
    ),
  ];
  const result = SB.progressStats(data);
  assert.deepEqual(serial(result.totals), { sessions: 1, sets: 3, volume: 1475, minutes: 30 });
  assert.deepEqual(serial(result.muscles), { chest: 3 });
  const bench = result.exercises.get('bench');
  assert.equal(bench.length, 1);
  assert.equal(bench[0].e1rm, 76);
  assert.equal(bench[0].rpe, 7.5);
  assert.equal(bench[0].reps, 11);
  assert.equal(bench[0].kg, 60);
});

test('Setbook uses actual singles, excludes high reps from estimates, and never treats assistance as load', () => {
  const { SB } = mount();
  const { exercises, totals } = SB.progressStats([
    row('A', date, exercise('bench', set(82, 1)), exercise('assisted-pullup', set(22, 8), set(12, 4))),
    row(
      'B',
      date,
      exercise('bench', set(50, 12)),
      exercise('swim', { done: true, km: 0.4, seconds: 510 }, { done: true, km: 0.2, seconds: 190 }),
    ),
  ]);
  assert.equal(exercises.get('bench')[0].e1rm, 82);
  assert.equal(exercises.get('bench')[1].e1rm, undefined);
  assert.equal(exercises.get('assisted-pullup')[0].assistance, 12);
  assert.equal(exercises.get('assisted-pullup')[0].e1rm, undefined);
  assert.equal(totals.volume, 682);
  assert.equal(exercises.get('swim')[0].seconds, 700);
  assert.ok(Math.abs(exercises.get('swim')[0].km - 0.6) < 0.001);
});

test('Setbook awards distance and same-distance speed separately, keeping the longest timed holds', () => {
  const split = (km, seconds, kind = 'work') => ({ km, seconds, kind, done: true });
  const hold = (seconds) => exercise('plank', { seconds, done: true });
  const session = [
    row('first', '2026-12-20', exercise('run', split(5, 1500)), hold(40)),
    row('slow', '2026-12-21', exercise('run', split(5, 1800)), hold(60)),
    row('short', '2026-12-22', exercise('run', split(1, 260)), hold(45)),
    row('far', '2026-12-23', exercise('run', split(10, 3400))),
    row('fast', date, exercise('run', split(1, 450, 'warm'), split(3, 820)), exercise('run', split(2, 580))),
  ];
  const { SB, view, change, click } = mount({ session });
  const stats = SB.progressStats(session).exercises;
  const runs = stats.get('run');
  const records = (points, i) => serial(SB.newBests(points.slice(0, i), points[i]));
  assert.deepEqual(records(runs, 1), []);
  assert.deepEqual(serial(SB.newBests(runs.slice(0, 2), { ...runs[0], seconds: 1600 })), []);
  assert.deepEqual(records(runs, 2), []);
  assert.deepEqual(records(runs, 3), ['Distance 10 km']);
  assert.deepEqual(records(runs, 4), ['Fastest 5 km 1,400 s']);
  assert.deepEqual(records(stats.get('plank'), 1), ['Time 60 s']);
  assert.deepEqual(records(stats.get('plank'), 2), []);
  SB.trend('run');
  assert.match(view.html, /Best<\/small><b>10 km<\/b>/);
  click('pr-select-metric', 'run', { metric: 'seconds' });
  assert.match(view.html, /value="5" selected>5 km/);
  assert.match(view.html, /Fastest<\/small><b>1,400 s<\/b>/);
  assert.match(view.html, /Workouts<\/small><b>3<\/b>/);
  assert.doesNotMatch(view.html, /Session (short|far)/);
  change({ id: 'pr-distance', dataset: { id: 'run' }, value: '1' });
  assert.match(view.html, /Fastest<\/small><b>260 s<\/b>/);
  assert.match(view.html, /Workouts<\/small><b>1<\/b>/);
  SB.trend('plank', 'seconds');
  assert.match(view.html, /Best<\/small><b>60 s<\/b>/);
  assert.doesNotMatch(view.html, /pr-distance/);
  const local = mount({ session }, 'zh-CN');
  assert.match(local.SB.newBests(runs.slice(0, 4), runs[4])[0], /5 km \u6700\u5feb\u7528\u65f6/);
});

test('Setbook treats split distances and fractional loads as ties at equal totals', () => {
  const swim = (km, seconds) => ({ km, seconds, done: true });
  const session = [
    row('first', '2026-12-21', exercise('swim', swim(0.3, 240)), exercise('bench', set(0.3, 1))),
    row(
      'tie',
      '2026-12-22',
      exercise('swim', swim(0.1, 80), swim(0.2, 160)),
      exercise('bench', set(0.1, 1), set(0.2, 1)),
    ),
    row('faster', '2026-12-23', exercise('swim', swim(0.1, 75), swim(0.2, 160))),
    row('longer', date, exercise('swim', swim(0.301, 260))),
  ];
  const { SB, view } = mount({ session });
  const stats = SB.progressStats(session).exercises;
  for (const [first, tie] of stats.values()) assert.deepEqual(serial(SB.newBests([first], tie)), []);
  const [first, tie, faster, longer] = stats.get('swim');
  assert.equal(first.km, tie.km);
  assert.deepEqual(serial(SB.newBests([first, tie], faster)), ['Fastest 0.3 km 235 s']);
  assert.deepEqual(serial(SB.newBests([first, tie, faster], longer)), ['Distance 0.301 km']);
  SB.trend('swim', 'seconds');
  assert.match(view.html, /value="0.301" selected>0.301 km/);
});

test('Setbook progress handles empty states and ties the calendar, muscle map, PR and session detail together', () => {
  const rows = { session: [] };
  const { SB, view, click } = mount(rows);
  assert.match(SB.progress(), /No workouts in this period/);
  rows.session.push(
    row('A', date, exercise('bench', set(60, 8, 8))),
    row('B', '2026-12-17', exercise('bench', set(55, 8, 7))),
  );
  rows.session[0].items[0].note = '<em>private</em>';
  click('pr-span', '7');
  click('pr-muscle', 'chest');
  let html = SB.progress();
  assert.match(html, /Change vs\. the previous 7 days/);
  assert.match(html, /pr-zone pr-z4 pr-active/);
  assert.match(html, /\+40 kg/);
  assert.match(html, /data-action="pr-trend" data-key="bench"/);
  assert.doesNotMatch(html, /private/);
  click('pr-day', date);
  html = SB.progress();
  assert.match(html, /Session A/);
  assert.doesNotMatch(html, /Session B/);
  click('pr-detail', 'A');
  assert.match(view.html, /&lt;em&gt;private&lt;\/em&gt;/);
  assert.match(view.html, /RPE 8/);
  click('pr-trend', 'bench');
  assert.match(view.html, /Epley/);
  click('pr-select-metric', 'bench', { metric: 'rpe' });
  assert.match(view.html, /Mean of recorded/);
  assert.doesNotMatch(view.html, /NaN|Infinity/);
});

test('Setbook keeps custom measurements with different units separate, filters missing days and uses equal daily weights', () => {
  const rows = {
    body: [
      { id: 'b', day: '2026-12-18', kg: 74, custom: [{ name: 'Reach', value: 33, unit: 'cm' }] },
      { id: 'c', day: '2026-12-18', kg: 76, custom: [{ name: 'Reach', value: 14, unit: 'in' }] },
      { id: 'a', day: '2026-12-17', kg: 72 },
      { id: 'd', day: date, kg: 73 },
      { id: 'e', day: date, waist: 85, note: '<b>private</b>' },
    ],
  };
  const { SB } = mount(rows);
  const series = SB.bodySeries(rows.body);
  assert.equal(series.length, 4);
  assert.equal(SB.lastWeight(), 73);
  assert.deepEqual(serial(SB.bodyMeans(series[0].points)), [
    { average: 72, days: 1 },
    { average: 74, days: 2 },
  ]);
  assert.deepEqual(serial(SB.bodyMeans([])), [
    { average: null, days: 0 },
    { average: null, days: 0 },
  ]);
  assert.match(SB.body(), /&lt;b&gt;private&lt;\/b&gt;/);
  assert.match(SB.body(), /2 of 7 days recorded/);
});

test('Setbook honors locale and preferred load unit while keeping weight data in kilograms', () => {
  const { SB, view } = mount(
    { pref: [{ id: 'settings', unit: 'lb' }], body: [{ id: 'a', day: date, kg: 75 }] },
    'zh-CN',
  );
  assert.equal(SB.lastWeight(), 75);
  assert.match(SB.body(), /165\.35 lb/);
  assert.match(SB.progress(), /\u8bad\u7ec3\u5386\u53f2/);
  SB.logBody();
  assert.match(view.html, /data-measure="height"/);
  assert.doesNotMatch(view.html, /data-action="bd-capture"/);
});

test('Setbook reviews use the selected period or the previous occurrence of each exercise without a model', () => {
  const rows = {
    session: [
      row('1', '2026-12-17', exercise('bench', set(40, 8, 6))),
      row('2', '2026-12-18', exercise('bench', set(50, 8, 7))),
      row('3', date, exercise('bench', set(60, 8, 8))),
    ],
  };
  const { click, SB, view } = mount(rows);
  click('pr-span', '7');
  SB.analyze();
  assert.match(view.html, /previous 7 days/);
  assert.match(view.html, /880 kg/);
  assert.match(view.html, /320 kg/);
  assert.doesNotMatch(view.html, /pr-generate/);
  SB.analyze('3');
  assert.match(view.html, /480 kg/);
  assert.match(view.html, /400 kg/);
  assert.doesNotMatch(view.html, /320 kg/);
});

test('Setbook sends aggregate stats only on explicit local request and discards results after cancellation', async () => {
  const workout = row('1', date, exercise('bench', set(60, 8, 8)));
  workout.name = 'private-session-name';
  workout.items[0].note = 'private-note';
  const { SB, view, ctx, click } = mount({
    session: [workout],
    body: [{ id: 'body', photoId: 'private-photo' }],
  });
  let sent = '',
    finish,
    cancelled = false;
  const text = { textContent: '' };
  const output = { isConnected: true, innerHTML: '', querySelector: () => text };
  ctx.document.getElementById = (id) => (id === 'modal' ? { open: true } : output);
  ctx.window.cove = ctx.cove = {
    supports: () => true,
    ai: {
      generateLocal: (message) =>
        new Promise((resolve) => {
          sent = message;
          finish = resolve;
        }),
      cancel: () => {
        cancelled = true;
      },
    },
  };
  SB.analyze('1');
  assert.match(view.html, /pr-generate/);
  assert.equal(sent, '');
  const job = click('pr-generate');
  assert.match(sent, /480 kg/);
  assert.doesNotMatch(sent, /private-/);
  await click('pr-cancel');
  finish('discarded');
  await job;
  assert.equal(cancelled, true);
  assert.equal(text.textContent, '');
  const retry = click('pr-generate');
  finish('<strong>plain text</strong>');
  await retry;
  assert.equal(text.textContent, '<strong>plain text</strong>');
  assert.doesNotMatch(output.innerHTML, /plain text/);
});

test('Setbook tracks volume for a single set, reps at a chosen load and secondary muscles separately', () => {
  const session = [
    row('a', '2026-12-23', exercise('bench', set(65, 8), set(60, 10))),
    row('b', date, exercise('bench', set(90, 6), set(60, 9), set(60, 12, 8, 'warm'))),
  ];
  const { SB, view, click } = mount({ session });
  const stats = SB.progressStats(session);
  assert.deepEqual(serial(stats.secondary), { shoulders: 4, triceps: 4 });
  assert.deepEqual(serial(stats.muscles), { chest: 4 });
  const [first, last] = stats.exercises.get('bench');
  assert.equal(first.setVolume, 600);
  assert.equal(last.byLoad.get(60), 9);
  SB.trend('bench', 'loadReps', 8, 60);
  assert.match(view.html, /Latest<\/small><b>9<\/b>/);
  assert.match(view.html, /Best<\/small><b>10<\/b>/);
  click('pr-layer', 'secondary');
  click('pr-muscle', 'triceps');
  assert.match(SB.progress(), /Barbell bench press · 4 sets/);
  click('pr-span', '365');
  const html = SB.progress();
  assert.match(html, /Dec 25, 2025 – Dec 24, 2026/);
  assert.match(html, /2 days trained/);
  assert.equal((html.match(/class="pr-cell pr-l1" data-action="pr-day"/g) || []).length, 2);
});

const bars = (html) =>
  [...html.matchAll(/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g)].map(
    ([, x, y, width, height]) => ({ center: +x + +width / 2, y: +y, height: +height }),
  );

test('Setbook highlights only an actual rep record at the same load against all earlier workouts', () => {
  const session = [
    row('near', '2026-12-17', exercise('bench', set(60, 6))),
    row('old', '2026-10-01', exercise('bench', set(60, 10))),
    row(
      'tie',
      '2026-12-18',
      exercise('bench', set(60, 10), set(60, 18, 5, 'warm'), set(60, 15, 7, 'work', false)),
      exercise('bench', set(70, 11)),
    ),
    row('assisted', date, exercise('assisted-pullup', set(60, 20))),
  ];
  const { click, SB, view } = mount({ session });
  click('pr-span', '7');
  assert.doesNotMatch(SB.progress(), /data-action="pr-record"/);
  session.unshift(
    row('first', '2026-12-19', exercise('bench', set(60, 11))),
    row('latest', date, exercise('bench', set(60, 12)), exercise('bench', set(60, 14))),
  );
  const html = SB.progress();
  assert.match(html, /data-action="pr-record" data-key="bench" data-load="60"/);
  assert.match(html, /3 more reps at this load/);
  assert.match(html, /<strong>14<\/strong> reps/);
  click('pr-record', 'bench', { load: '60' });
  assert.match(view.html, /value="60" selected>60 kg/);
  assert.match(view.html, /Best<\/small><b>14<\/b>/);
  assert.match(view.html, /Workouts<\/small><b>5<\/b>/);
  assert.match(view.html, /data-metric="kg" data-load="60"/);
  click('pr-select-metric', 'bench', { metric: 'kg', load: '60' });
  assert.match(view.html, /data-metric="loadReps" data-load="60"/);
  click('pr-range', '-1');
  assert.doesNotMatch(SB.progress(), /data-action="pr-record"/);
});

test('Setbook selects the latest exercise record within both inclusive period boundaries', () => {
  const { SB, click } = mount({
    session: [
      row('b', '2026-12-17', exercise('squat', set(80, 5)), exercise('bench', set(60, 8))),
      row('start', '2026-12-18', exercise('bench', set(60, 10))),
      row('end', date, exercise('squat', set(80, 6))),
      row('a', '2026-12-09', exercise('bench', set(60, 7))),
    ],
  });
  click('pr-span', '7');
  assert.match(SB.progress(), /data-action="pr-record" data-key="squat" data-load="80"/);
  click('pr-range', '-1');
  const prior = SB.progress();
  assert.match(prior, /data-action="pr-record" data-key="bench" data-load="60"/);
  assert.match(prior, /1 more rep at this load/);
  click('pr-range', '-1');
  assert.doesNotMatch(SB.progress(), /data-action="pr-record"/);
});

test('Setbook scales daily bars from zero, combines workouts on the same day and respects the selected units', () => {
  const { SB, click, view } = mount({
    pref: [{ id: 'settings', unit: 'lb' }],
    session: [
      row('prev', '2026-12-17', exercise('bench', set(100, 8))),
      row('a', '2026-12-18', exercise('bench', set(60, 2), set(100, 6, 8, 'warm'))),
      row('b', '2026-12-18', exercise('bench', set(60, 2))),
      row('c', date, exercise('bench', set(60, 8))),
    ],
  });
  click('pr-span', '7');
  const html = SB.progress();
  assert.match(html, /Daily · Volume/);
  assert.match(html, /Dec 24, 2026 · 1,058\.2 lb/);
  assert.match(html, /-176\.4 lb/);
  const series = bars(html);
  assert.equal(series.length, 7);
  assert.ok(Math.abs(series[0].height - 43.5) < 0.01);
  assert.ok(Math.abs(series[6].height - 87) < 0.01);
  for (const [i, bar] of series.entries()) {
    assert.ok(Math.abs(bar.center - ((i + 0.5) * 100) / 7) < 0.01);
    assert.equal(bar.y + bar.height, 97);
  }
  click('pr-metric', 'sessions');
  assert.deepEqual(bars(SB.progress()).map((bar) => bar.height), [87, 0, 0, 0, 0, 0, 43.5]);
  click('pr-detail', 'c');
  assert.match(view.html, /132\.28 lb/);
  click('pr-record', 'bench', { load: '60' });
  assert.match(view.html, /value="60" selected>132\.28 lb/);
});

test('Setbook keeps zero-volume weeks flat and includes partial months in the 365-day chart', () => {
  const session = [
    row('outside', '2025-12-24', exercise('bench', set(100, 3))),
    row('start', '2025-12-25', exercise('bench', set(100, 3))),
    row('first', '2025-12-31', exercise('bench', set(100, 3))),
    row('mid', '2026-01-01', exercise('bench', set(100, 3))),
    row('last', date, exercise('swim', { done: true, seconds: 420, km: 0.3 })),
  ];
  const { SB, click } = mount({ session });
  click('pr-span', '84');
  const zero = SB.progress();
  assert.doesNotMatch(zero, /NaN|Infinity/);
  assert.deepEqual(bars(zero).map((bar) => bar.height), Array(12).fill(0));
  click('pr-span', '365');
  click('pr-metric', 'sessions');
  const year = SB.progress();
  assert.match(year, /Monthly · Workouts/);
  assert.match(year, /4 days trained/);
  assert.deepEqual(bars(year).map((bar) => bar.height), [87, 43.5, ...Array(10).fill(0), 43.5]);
});
