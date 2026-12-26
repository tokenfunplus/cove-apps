import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createContext, runInContext } from 'node:vm';

const root = new URL('../apps/cove/hourwire/versions/0.6.1/package/', import.meta.url);
const file = name => readFileSync(new URL(name, root), 'utf8');
const manifest = JSON.parse(file('manifest.json'));
const cycle = () => new Promise(resolve => setTimeout(resolve, 1));
const clean = value => JSON.parse(JSON.stringify(value));

function load(bindings = {}) {
  const page = createContext({ setTimeout, TextEncoder, ...bindings });
  for (const name of ['time.js', 'cities.js', 'host.js']) runInContext(file(name), page, { filename: name });
  return page;
}

function sample(page, changes = {}) {
  return {
    ms: Date.parse('2027-06-12T12:00Z'), duration: 30, anchor: 2, lang: 'en', h12: false,
    cities: ['new-york', 'london', 'tokyo'].map(id => ({
      ...page.HourCities.get(id), hours: [555, 777], label: 'private label'
    })),
    privateDraft: 'private draft', ...changes
  };
}

function installed(initial = { surface: 'page' }) {
  const db = new DatabaseSync(':memory:');
  let context = initial, listener, migrated = false;
  const actions = new Map(), history = [];
  const methods = new Set(['chat.addToDraft', 'ui.reviewContext']);
  const sql = {
    async migrate(steps) {
      if (migrated) return 1;
      for (const step of steps) for (const row of step) db.prepare(row.sql).run(...(row.params || []));
      migrated = true;
      return steps.length;
    },
    async query(statement) { return db.prepare(statement).all(); },
    async execute(statement, params) { return db.prepare(statement).run(...params); }
  };
  const cove = {
    sql, ready: Promise.resolve(), supports: m => methods.has(m),
    actions: { register(name, fn) { assert.equal(migrated, true); actions.set(name, fn); } },
    chat: { async addToDraft(text) { history.push(text); return { ok: true }; } },
    ui: {
      getContext: () => context,
      onContextChange(fn) { listener = fn; fn(context); },
      async reviewContext() { history.push('review'); return { ok: true }; }
    }
  };
  const page = load({ cove });
  return {
    page, db, methods, history, host: page.HourHost,
    emit(ctx) { context = ctx; listener(ctx); },
    snapshot() { return actions.get(manifest.assistant.contextAction)({}); }
  };
}

test('Hourwire manages per-copy state in SQLite and rejects stale writes', async t => {
  const { host, db, emit, page } = installed();
  t.after(() => db.close());
  assert.equal(await host.init({}), null);
  const state = { user: "O'Reilly", active: 1 };
  const first = host.save(state);
  state.active = 2;
  await Promise.all([first, host.save(state)]);
  await host.save(state);
  const read = () => db.prepare('SELECT revision,state FROM workspace').get();
  assert.deepEqual(JSON.parse(read().state), state);
  assert.equal(read().revision, 2);
  emit({ surface: 'page', readOnly: true });
  await assert.rejects(host.save({ active: 3 }), /cannot save/);
  emit({ surface: 'page' });
  const restored = load({ cove: page.cove }).HourHost;
  assert.deepEqual(clean(await restored.init({})), state);
  await restored.save({ active: 9 });
  await assert.rejects(host.save({ active: 4 }), { code: 'stale' });
  assert.deepEqual(JSON.parse(read().state), { active: 9 });
});

test('Hourwire uses browser storage only when Cove is absent', async () => {
  const storage = new Map();
  const localStorage = { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) };
  const host = load({ localStorage }).HourHost;
  assert.equal(await host.init({}), null);
  assert.equal(host.context().surface, 'page');
  await host.save({ basic: 1 });
  assert.equal((await load({ localStorage }).HourHost.init({})).basic, 1);
  assert.equal(host.supports('chat.addToDraft'), false);
  await assert.rejects(host.draft('hello'));
  const cove = { ready: Promise.reject(Error('Host offline')) };
  await assert.rejects(load({ localStorage, cove }).HourHost.init({}), /Host offline/);
  const damaged = load({ localStorage: { getItem: () => 'bad JSON', setItem: () => assert.fail('Saved after error') } }).HourHost;
  await assert.rejects(damaged.init({}));
  await assert.rejects(damaged.save({ basic: 2 }), /Reopen Hourwire/);
});

test('Hourwire separates draft and card review, omitting private fields', async t => {
  const { page, db, host, snapshot, history, methods } = installed();
  t.after(() => db.close());
  assert.deepEqual(manifest.capabilities, ['chat.attach', 'ai.generate']);
  assert.deepEqual(manifest.views.accepts, ['text/plain']);
  assert.ok(manifest.actions.some(a => a.name === manifest.assistant.contextAction));
  await host.init({ getSnapshot: () => sample(page) });
  const saved = snapshot();
  assert.doesNotMatch(JSON.stringify(saved), /private|hours|555|777/);
  assert.match(saved.items[0].detail, /New York 08:00–08:30/);
  assert.match(saved.items[0].detail, /London 13:00–13:30/);
  assert.match(saved.items[0].detail, /Tokyo 21:00–21:30/);
  const original = host.readProposal(saved);
  assert.equal(original.ms, sample(page).ms);
  assert.equal(original.cities[0].start, '2027-06-12T08:00-04:00');
  assert.equal(original.cities[2].end, '2027-06-12T21:30+09:00');
  assert.deepEqual(history, []);
  await host.review();
  await host.draft('Talk on Saturday?');
  methods.clear();
  await assert.rejects(host.draft('Another draft'));
  await assert.rejects(host.review());
  methods.add('chat.addToDraft');
  await assert.rejects(host.draft('\u2605'.repeat(6000)));
  assert.deepEqual(history, ['review', 'Talk on Saturday?']);
});

test('Hourwire panels preview each activation once and discard invalid trials', async t => {
  const src = installed();
  t.after(() => src.db.close());
  await src.host.init({ getSnapshot: () => sample(src.page) });
  const snapshot = src.snapshot();
  const handoff = { id: 1, snapshot, text: JSON.stringify({ version: 1, shift: 15 }) };
  const dest = installed({ surface: 'panel', handoff });
  t.after(() => dest.db.close());
  const requests = [], errors = [];
  await dest.host.init({ onHandoff: p => requests.push(p), onError: message => errors.push(message) });
  assert.equal(requests.length, 0);
  dest.emit({ surface: 'panel', handoff, width: 320 });
  dest.emit({ surface: 'panel', handoff: { id: 2, snapshot } });
  dest.emit({ surface: 'panel', handoff: { ...handoff, id: 3, text: '{"version":1,"shift":999999}' } });
  dest.emit({ surface: 'panel', handoff: { ...handoff, id: 4, snapshot: { items: [] } } });
  await cycle();
  assert.equal(errors.length, 2);
  assert.deepEqual(requests.map(v => v.ms), [sample(src.page).ms + 900000, sample(src.page).ms]);
  assert.equal(requests[0].cities[0].id, 'new-york');
  assert.equal(dest.db.prepare('SELECT state FROM workspace').get().state, null);
});

test('Hourwire inline trials and reset use the reviewed record with no SQL or Chat access', async t => {
  const src = installed();
  t.after(() => src.db.close());
  await src.host.init({ getSnapshot: () => sample(src.page, { ms: Date.parse('2027-11-07T05:45Z') }) });
  const snapshot = src.snapshot();
  const content = snapshot.items[0].content;
  function element() {
    return {
      children: [], append(...nodes) { this.children.push(...nodes); },
      replaceChildren(...nodes) { this.children = nodes; }
    };
  }
  const ids = {};
  const document = { documentElement: {}, getElementById: id => ids[id] ??= element(), createElement: element };
  const transfers = [];
  const cove = {
    ready: Promise.resolve(),
    supports: method => method === 'ui.openPanelWithDraft',
    ui: {
      getContext: () => ({ surface: 'inline', snapshot }),
      async openPanelWithDraft(text) { transfers.push(JSON.parse(text)); return { ok: true }; }
    }
  };
  const page = load({ cove, document, navigator: { language: 'en' } });
  await runInContext(file('inline.js'), page);
  const row = () => ids.cities.children[0].children[1].children.map(el => el.textContent).join(' ');
  assert.match(row(), /01:45 – 01:15 .*UTC-04:00 → UTC-05:00/);
  ids.later.onclick();
  assert.match(row(), /01:00 – 01:30 .*UTC-05:00/);
  await ids.open.onclick();
  assert.deepEqual(transfers, [{ version: 1, shift: 15 }]);
  ids.reset.onclick();
  assert.match(row(), /01:45 – 01:15/);
  assert.equal(snapshot.items[0].content, content);
  assert.equal(ids.reset.disabled, true);
});
