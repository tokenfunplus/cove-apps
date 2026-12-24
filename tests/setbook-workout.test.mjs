import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createContext, runInContext } from 'node:vm';

const base = new URL('../apps/cove/setbook/versions/0.2.2/package/', import.meta.url);
const source = (name) => readFileSync(new URL(name, base), 'utf8');
const startup = JSON.parse(source('cove-startup.json'));

function database(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(startup.steps[0][0].sql);
  return { db, version: 0 };
}

async function fixture(shared) {
  const { db } = shared;
  const context = { phone: true, phoneCanEdit: true, connected: true };
  const state = {
    actions: new Map(),
    reads: [],
    inputs: { 'wk-value': { dataset: {} }, 'wk-invalid': {}, 'wk-journal': { value: '' } },
  };
  const document = {
    addEventListener() {},
    body: { setAttribute() {}, removeAttribute() {} },
    getElementById: (id) => state.inputs[id],
    querySelector: (sel) => (sel.startsWith('dialog') && state.editing) || null,
  };
  const sql = {
    async migrate(migrations) {
      assert.deepEqual(JSON.parse(JSON.stringify(migrations)), startup.steps);
    },
    async dataVersion() {
      return String(shared.version);
    },
    async transaction(ops) {
      db.exec('BEGIN');
      try {
        for (const { sql, params } of ops) db.prepare(sql).run(...params);
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      shared.version++;
      if (state.lostReply) throw Error('Connection dropped after commit');
    },
    async query(query, params) {
      const result = db.prepare(query).all(...params);
      state.reads.push(result.length);
      state.onRead?.();
      return result;
    },
  };
  const cove = { sql, supports: (api) => api === 'sql.dataVersion', ui: { getContext: () => context } };
  const ctx = createContext({
    document,
    navigator: { language: 'en-US' },
    crypto,
    TextEncoder,
    structuredClone,
    cove,
    window: { cove, scrollTo() {} },
  });
  const load = (name) => runInContext(source(name), ctx, { filename: name });
  load('core.js');
  const SB = runInContext('SB', ctx);
  Object.assign(SB, {
    on: (key, fn) => state.actions.set(key, fn),
    modal: (_, markup) => {
      state.markup = markup;
    },
    close() {},
    render() {},
    go() {},
  });
  for (const file of ['storage.js', 'exercises.js', 'plans.js', 'progress.js', 'workout.js']) load(file);
  await SB.initStore();
  const click = (name, i = '', other = {}) =>
    state.actions.get('wk-' + name)({ dataset: { i: String(i), ...other } });
  return { SB, state, context, click };
}
const set = (kg, reps, kind = 'work') => ({ done: true, kg, reps, kind });
const workout = (id, day, ...sets) => ({
  id,
  day,
  started: 1000,
  ended: 121000,
  items: [{ exerciseId: 'bench', sets }],
});

test('Setbook atomically saves the keypad value, completed set and rest timer, and resumes on another surface', async (t) => {
  const db = database(t);
  const { SB, click } = await fixture(db);
  const day = { name: 'Upper', id: 'upper', items: [{ exerciseId: 'bench', sets: 2, reps: 8, rest: 90 }] };
  await SB.start(null, day);
  await click('toggle', 0);
  for (const n of [2, 0]) await click('num', n);
  await click('saveval', 'done');
  assert.equal(db.version, 2);
  const other = await fixture(db);
  const d = other.SB.live();
  assert.equal(d.items[0].sets[0].kg, 20);
  assert.equal(d.items[0].sets[1].kg, 20);
  assert.equal(d.items[0].sets[0].done, true);
  assert.ok(d.until > Date.now());
  await other.click('adjust', '', { s: '15' });
  assert.equal(other.SB.live().until, d.until + 15000);
  await other.click('undo');
  assert.equal(other.SB.live().until, 0);
  assert.equal(other.SB.summary(other.SB.live()).done, 0);
  await other.click('toggle', 0);
  await other.click('commit');
  await SB.sync();
  assert.equal(SB.live(), undefined);
  assert.equal(SB.records('session').length, 1);
  assert.equal(SB.summary(SB.records('session')[0]).volume, 160);
});

test('Setbook prefill skips warm-ups, dropped loads and future sessions, keeping explicit plan targets', async (t) => {
  const { SB } = await fixture(database(t));
  await SB.save(
    'session',
    workout('one', '2026-01-01', set(30, 15, 'warm'), set(50, 12), set(42, 6, 'drop')),
  );
  await SB.save('session', workout('two', '2026-01-03', set(25, 5, 'warm')));
  const prescribed = SB.fromItem({ exerciseId: 'bench', kg: 80, reps: 5, sets: 3 });
  assert.ok(prescribed.sets.every((v) => v.reps === 5 && v.kg === 80));
  const free = SB.fromItem({ exerciseId: 'bench', sets: 2 });
  assert.ok(free.sets.every((v) => v.reps === 12 && v.kg === 50));
  await SB.save('session', workout('later', '2026-02-05', set(100, 5)));
  assert.equal(SB.previous('bench', { day: '2026-02-01', started: 0 })[0].kg, 50);
  assert.equal(SB.previous('bench', 'one').length, 0);
});

test('Setbook backfill applies its date to the first exercise, later additions and replacements', async (t) => {
  const { SB, click } = await fixture(database(t));
  await SB.save('session', workout('early', '2026-01-01', set(50, 8)));
  const later = workout('later', '2026-01-03', set(80, 5));
  later.items.push({ exerciseId: 'squat', sets: [set(100, 5)] });
  await SB.save('session', later);
  await SB.editSession(null, '2026-01-02');
  const picks = ['squat', 'bench', 'squat'];
  SB.pickExercise = (pick) => pick(picks.shift());
  const current = () => {
    const draft = SB.live();
    const { kg, reps } = draft.items[draft.index].sets[0];
    return [kg, reps];
  };
  await click('add');
  assert.deepEqual(current(), [null, 8]);
  await click('add');
  assert.deepEqual(current(), [50, 8]);
  assert.match(SB.workout(), /class="wk-past">50 × 8</);
  await click('swap');
  assert.deepEqual(current(), [null, 8]);
});

test('Setbook refreshes only automatic values when changing the date of a past workout', async (t) => {
  const { SB, click, state } = await fixture(database(t));
  await SB.save('session', workout('early', '2026-01-01', set(50, 8)));
  await SB.save('session', workout('later', '2026-01-03', set(80, 5)));
  await SB.editSession(null, '2026-01-04');
  SB.pickExercise = (pick) => pick('bench');
  await click('add');
  await click('value', 0, { key: 'reps' });
  await click('num', 9);
  await click('saveval');
  const first = () => SB.live().items[0].sets[0];
  assert.deepEqual([first().kg, first().reps], [80, 9]);
  await click('title');
  state.inputs['wk-name'] = { value: 'Backfill' };
  state.inputs['wk-date'] = { value: '2026-01-02', reportValidity: () => true };
  state.inputs['wk-mins'] = { value: '30', reportValidity: () => true };
  await click('savetitle');
  assert.deepEqual([first().kg, first().reps], [50, 9]);
});

test('Setbook keeps warm-up loads out of working sets and leaves the cycle on the same day', async (t) => {
  const { SB, click, state } = await fixture(database(t));
  const days = ['A', 'B'].map((id) => ({ id, name: id, items: [{ exerciseId: 'bench', sets: 3 }] }));
  const plan = { id: 'cycle', mode: 'cycle', days };
  await SB.save('plan', plan);
  await SB.save('pref', { id: 'active', planId: plan.id, index: 0 });
  await SB.start(plan, days[0]);
  await click('type', 0);
  state.inputs.modalBody = {
    querySelector: (selector) => ({ dataset: { i: selector.includes('sb-choices') ? 'warm' : '' } }),
  };
  await click('setdetails', 0);
  await click('toggle', 0);
  for (const digit of '15') await click('num', digit);
  await click('saveval', 'done');
  assert.deepEqual(
    Array.from(SB.live().items[0].sets, (s) => s.kg),
    [15, null, null],
  );
  await click('finish');
  await click('commit');
  const [session] = SB.records('session');
  assert.equal(session.items[0].sets[0].kind, 'warm');
  assert.equal(SB.progressStats([session]).totals.sets, 0);
  assert.equal(SB.get('pref', 'active').index, 0);
  assert.equal(SB.get('pref', 'active').completed, undefined);
});

test('Setbook advances the cycle from plan preview after an elapsed rest day', async (t) => {
  const { SB, click, state } = await fixture(database(t));
  const days = ['A', 'Rest', 'B'].map((id) => ({
    id,
    name: id,
    items: id === 'Rest' ? [] : [{ exerciseId: 'pushup', sets: 1, reps: 8 }],
  }));
  const plan = { id: 'cycle', name: 'AB', mode: 'cycle', days };
  await SB.save('plan', plan);
  const completed = SB.shift(SB.today(), -2);
  await SB.save('pref', { id: 'active', planId: plan.id, index: 1, completed });
  const dataset = { key: plan.id, day: '2' };
  await state.actions.get('pl-preview')({ dataset });
  assert.match(state.markup, /data-day="2"/);
  await state.actions.get('pl-start')({ dataset });
  const draft = SB.live();
  assert.equal(draft.dayId, 'B');
  await click('toggle', 0);
  await click('finish');
  await click('commit');
  assert.equal(SB.get('pref', 'active').index, 0);
  assert.equal(SB.get('pref', 'active').completed, draft.day);
});

test('Setbook compares one volume total per exercise across repeated blocks', async (t) => {
  const { SB, click, state } = await fixture(database(t));
  await SB.save('session', workout('prior', SB.shift(SB.today(), -1), set(50, 8), set(50, 8)));
  const items = [1, 2].map(() => ({ exerciseId: 'bench', sets: 1, kg: 50, reps: 9 }));
  await SB.start(null, { id: 'double', name: 'Double', items });
  assert.equal(SB.live().items.length, 2);
  await click('toggle', 0);
  await click('toggle', 0);
  assert.match(SB.workout(), /Last 800 → <b>900 kg/);
  await click('finish');
  assert.equal((state.markup.match(/\+100 kg/g) || []).length, 1);
  assert.doesNotMatch(state.markup, /-350 kg/);
  await click('commit');
  assert.equal((state.markup.match(/\+100 kg/g) || []).length, 1);
});

test('Setbook matches previous working sets in order without shifting them for drop sets', async (t) => {
  const { SB } = await fixture(database(t));
  await SB.save(
    'session',
    workout('prior', SB.shift(SB.today(), -1), set(60, 8), set(35, 12, 'drop'), set(55, 9)),
  );
  await SB.start(null, { id: 'a', name: 'Bench', items: [{ exerciseId: 'bench', sets: 2 }] });
  assert.deepEqual(
    Array.from(SB.live().items[0].sets, (s) => [s.kg, s.reps]),
    [
      [60, 8],
      [55, 9],
    ],
  );
  assert.deepEqual(
    [...SB.workout().matchAll(/class="wk-past">([^<]+)</g)].map((m) => m[1]),
    ['60 × 8', '55 × 9'],
  );
});

test('Setbook converts completed sets into a plan without losing the load, reps or drop sequence', async (t) => {
  const { SB, click } = await fixture(database(t));
  const session = workout(
    'original',
    SB.shift(SB.today(), -1),
    set(20, 15, 'warm'),
    set(60, 8),
    set(60, 8),
    set(55, 9),
    set(35, 12, 'drop'),
    { ...set(50, 10), done: false },
  );
  session.name = 'Bench';
  await SB.save('session', session);
  let plan;
  SB.editPlan = (value) => {
    plan = value;
  };
  await click('plan', session.id);
  const [day] = plan.days;
  assert.equal(day.items.at(-1).kind, 'drop');
  await SB.start(plan, day);
  const { items } = SB.live();
  assert.equal(items.length, 1);
  assert.deepEqual(
    Array.from(items[0].sets, (s) => [s.kg, s.reps, s.kind, s.done]),
    [
      [60, 8, 'work', false],
      [60, 8, 'work', false],
      [55, 9, 'work', false],
      [35, 12, 'drop', false],
    ],
  );
});

test('Setbook keeps the workout journal when returning from review to logging', async (t) => {
  const { SB, click, state } = await fixture(database(t));
  await SB.start(null, { id: 'a', name: 'Push', items: [{ exerciseId: 'pushup', sets: 1, reps: 8 }] });
  await click('toggle', 0);
  await click('finish');
  state.inputs['wk-journal'].value = 'Tempo < 5 seconds';
  await click('close');
  assert.equal(SB.live().note, 'Tempo < 5 seconds');
  assert.equal(SB.records('session').length, 0);
  state.inputs['wk-journal'].value = '';
  await click('finish');
  assert.match(state.markup, /Tempo &lt; 5 seconds<\/textarea>/);
});

test('Setbook excludes warm-up and assistance from volume and detects reps PRs at an unchanged load', async (t) => {
  const { SB } = await fixture(database(t));
  const one = workout('old', '2026-01-01', set(50, 7));
  const two = workout('new', '2026-01-02', set(10, 12, 'warm'), set(50, 8), set(30, 5, 'drop'));
  two.items.push(
    { exerciseId: 'assisted-pullup', sets: [set(80, 5)] },
    { exerciseId: 'plank', sets: [{ done: true, seconds: 45, kind: 'work' }] },
  );
  assert.deepEqual({ ...SB.summary(two) }, { done: 5, work: 4, total: 5, volume: 550 });
  const [prior, point] = SB.progressStats([one, two]).exercises.get('bench');
  assert.match(SB.newBests([prior], point)[0], /50 kg × 8 \(\+1\)/);
  assert.equal(SB.newBests([point], point).length, 0);
});

test('Setbook alternates superset partners, finishing a drop before switching and resting after the pair', async (t) => {
  const { SB, click } = await fixture(database(t));
  const items = ['pushup', 'bench'].map((exerciseId) => ({
    exerciseId,
    group: 'A',
    sets: 2,
    kg: 25,
    reps: 8,
    rest: 60,
  }));
  await SB.start(null, { id: 'day', items, name: 'Pair' });
  const d = structuredClone(SB.live());
  d.items[0].sets[1].kind = 'drop';
  d.items[0].sets.push({ ...d.items[0].sets[0] });
  await SB.save('draft', d);
  await click('toggle', 0);
  assert.equal(SB.live().index, 0);
  assert.equal(SB.live().until, 0);
  await click('toggle', 1);
  assert.equal(SB.live().index, 1);
  assert.equal(SB.live().until, 0);
  await click('toggle', 0);
  assert.equal(SB.live().index, 0);
  assert.ok(SB.live().until > Date.now());
});

test('Setbook rolls back an entire stale save, recovers lost replies, and blocks disconnected/read-only devices', async (t) => {
  const db = database(t);
  const mac = await fixture(db),
    phone = await fixture(db);
  await mac.SB.save('draft', { id: 'current', value: 3 });
  await assert.rejects(
    phone.SB.batch([
      { type: 'session', id: 's', value: { id: 's' } },
      { type: 'draft', id: 'current', value: null },
    ]),
    /unconfirmed/,
  );
  assert.equal(db.db.prepare("SELECT COUNT(*) AS n FROM entries WHERE kind='session'").get().n, 0);
  assert.ok(phone.SB.isStale());
  await phone.SB.sync();
  assert.equal(phone.SB.live().value, 3);
  phone.state.lostReply = true;
  await phone.SB.save('draft', { id: 'current', value: 4 });
  assert.equal(phone.SB.live().value, 4);
  phone.context.connected = false;
  await assert.rejects(phone.SB.remove('draft', 'current'), /connection/);
  phone.context.connected = true;
  phone.context.phoneCanEdit = false;
  await assert.rejects(phone.SB.remove('draft', 'current'), /connection/);
  await mac.SB.sync();
  assert.equal(mac.SB.live().value, 4);
});

test('Setbook reads only changed rows and never replaces an editor snapshot during a sync', async (t) => {
  const db = database(t);
  const mac = await fixture(db);
  await mac.SB.batch(
    Array.from({ length: 110 }, (_, n) => ({ type: 'session', id: String(n), value: { id: String(n) } })),
  );
  const phone = await fixture(db);
  assert.equal(phone.SB.records('session').length, 110);
  await mac.SB.remove('session', '3');
  phone.state.onRead = () => {
    phone.state.editing = true;
  };
  await phone.SB.sync();
  assert.equal(phone.state.reads.at(-1), 1);
  assert.ok(phone.SB.get('session', '3'));
  phone.state.editing = false;
  phone.state.onRead = null;
  await phone.SB.sync();
  assert.equal(phone.SB.get('session', '3'), undefined);
  assert.equal(phone.SB.records('session').length, 109);
});

test('Setbook can change both columns without committing unfinished keypad edits', async (t) => {
  const db = database(t);
  const { SB, click, state } = await fixture(db);
  await SB.start(null, { id: 'a', name: 'Bench', items: [{ exerciseId: 'bench', sets: 2, reps: 8 }] });
  const before = db.version;
  await click('value', 0, { key: 'reps' });
  await click('inc', 1);
  await click('saveval', 'done');
  assert.match(state.markup, /Enter a valid value for kg/);
  assert.equal(db.version, before);
  for (const n of '22.5') await click('num', n);
  await click('field', 'reps');
  assert.match(state.markup, />9<\/span>/);
  await click('num', '0');
  await click('saveval', 'done');
  assert.match(state.markup, /Enter a valid value for Reps/);
  assert.equal(db.version, before);
  await click('num', '9');
  await click('saveval', 'done');
  assert.equal(db.version, before + 1);
  const [first, second] = SB.live().items[0].sets;
  assert.deepEqual([first.kg, first.reps, first.done], [22.5, 9, true]);
  assert.deepEqual([second.kg, second.reps, second.done], [22.5, 8, false]);
  assert.equal(SB.summary(SB.live()).volume, 202.5);
});

test('Setbook keypad applies distance and time together and preserves the original load when editing reps in pounds', async (t) => {
  const { SB, click } = await fixture(database(t));
  await SB.save('pref', { id: 'settings', unit: 'lb' });
  await SB.start(null, {
    id: 'b',
    name: 'Mixed',
    items: [
      { exerciseId: 'run', sets: 1, km: 2, seconds: 600 },
      { exerciseId: 'bench', sets: 1, kg: 47.5, reps: 8 },
    ],
  });
  await click('value', 0, { key: 'km' });
  await click('inc', 0.1);
  await click('field', 'seconds');
  await click('inc', 5);
  await click('saveval', 'done');
  const run = SB.live().items[0].sets[0];
  assert.deepEqual([run.km, run.seconds, run.done], [2.1, 605, true]);
  await click('value', 0, { key: 'reps' });
  await click('inc', 1);
  await click('saveval');
  const bench = SB.live().items[1].sets[0];
  assert.deepEqual([bench.kg, bench.reps, bench.done], [47.5, 9, false]);
});

test('Setbook realigns automatic loads after inserting a warm-up and a drop inside one exercise', async (t) => {
  const { SB, click, state } = await fixture(database(t));
  await SB.save(
    'session',
    workout('prior', SB.shift(SB.today(), -1), set(60, 8), set(35, 12, 'drop'), set(55, 9)),
  );
  await SB.start(null, { id: 'a', name: 'Bench', items: [{ exerciseId: 'bench', sets: 2 }] });
  const changeKind = async (index, kind) => {
    await click('type', index);
    state.inputs.modalBody = {
      querySelector: (selector) => ({ dataset: { i: selector.includes('sb-choices') ? kind : '' } }),
    };
    await click('setdetails', index);
  };
  await changeKind(0, 'warm');
  await click('addset');
  await changeKind(2, 'drop');
  await click('addset');
  const current = () => Array.from(SB.live().items[0].sets, (set) => [set.kind, set.kg, set.reps]);
  assert.deepEqual(current().slice(1), [
    ['work', 60, 8],
    ['drop', 35, 12],
    ['work', 55, 9],
  ]);
  await click('remove-set', 1);
  assert.deepEqual(current().at(-1), ['work', 60, 8]);
});

test('Setbook does not consume rest days early or advance a cycle when training another day', async (t) => {
  const { SB, click } = await fixture(database(t));
  const days = ['A', 'Rest', 'Rest 2', 'B', 'C'].map((id) => ({
    name: id,
    id,
    items: id.startsWith('Rest') ? [] : [{ exerciseId: 'pushup', sets: 1, reps: 8 }],
  }));
  const plan = { id: 'cycle', mode: 'cycle', days };
  const active = { id: 'active', planId: plan.id, index: 1, completed: SB.shift(SB.today(), -3) };
  await SB.save('plan', plan);
  await SB.save('pref', active);
  for (const [offset, expected] of [
    [1, 1],
    [2, 2],
    [3, 3],
    [30, 3],
  ]) {
    assert.equal(SB.cycleIndex(plan, active, SB.shift(active.completed, offset)), expected);
  }
  await SB.start(plan, days[4]);
  await click('toggle', 0);
  await click('commit');
  assert.deepEqual({ ...SB.get('pref', 'active') }, active);
});
