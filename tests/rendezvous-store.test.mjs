import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { ticketFrom } from '../apps/cove/rendezvous/versions/0.6.3/package/snapshot.js';
import { createStore, ticketText } from '../apps/cove/rendezvous/versions/0.6.3/package/store.js';
import { createStore as createV1 } from './fixtures/rendezvous-v1-store.mjs';

const manifest = JSON.parse(
  readFileSync(new URL('../apps/cove/rendezvous/versions/0.6.3/package/manifest.json', import.meta.url), 'utf8'),
);
const fields = {
  title: 'Friday show',
  date: '2027-01-15',
  meet: '18:10',
  start: '19:00',
  place: 'Exit B \u5317\u53e3',
  bring: 'ID and water',
  notes: 'Meet outside',
  zone: 'Asia/Shanghai',
  status: 'scheduled',
  template: 'live',
};
const delivery = { id: crypto.randomUUID(), text: 'Original invite', domain: 'example.com' };

function database(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  let installed = [];
  function transaction(statements) {
    db.exec('BEGIN');
    try {
      for (const { sql, params } of statements) db.prepare(sql).run(...params);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  const sql = {
    async migrate(steps) {
      assert.deepEqual(steps.slice(0, installed.length), installed);
      for (const step of steps.slice(installed.length)) transaction(step);
      installed = steps;
    },
    async execute(text, params) {
      return db.prepare(text).run(...params);
    },
    async transaction(statements) {
      transaction(statements);
    },
    async query(text, params = []) {
      const rows = db.prepare(text).all(...params);
      assert.ok(rows.length <= 500);
      assert.ok(wireBytes(rows) <= 256 * 1024);
      return rows;
    },
  };
  return async function view(factory = createStore) {
    const ctx = { surface: 'panel' },
      actions = {};
    const sdk = {
      ui: { getContext: () => ctx },
      actions: {
        register(name, handler) {
          assert.ok(installed.length);
          actions[name] = handler;
        },
      },
      sql: { ...sql },
    };
    const store = await factory(sdk);
    return { store, sdk, ctx, review: actions[manifest.assistant.contextAction] };
  };
}

function wireBytes(obj) {
  return Buffer.byteLength(JSON.stringify(obj).replace(/[<>&\u2028\u2029]/g, '......'));
}

test('issue immutable versions, reject stale and deleted edits, forget sources across all editions', async (t) => {
  const open = database(t);
  const { store: a } = await open();
  const { store: b } = await open();
  const notices = ['Private invitation'];
  const first = await a.issue({ fields, notices });
  notices.push('After saving');
  assert.deepEqual(first.notices, ['Private invitation']);
  assert.ok(Object.isFrozen(first) && Object.isFrozen(first.fields) && Object.isFrozen(first.notices));
  assert.equal(first.version, 1);
  assert.equal(first.favorite, false);
  await assert.rejects(b.issue({ ...first, notices: ['Different source only'] }), { code: 'unchanged' });
  await b.favorite(first.id, true);
  const second = await a.issue({ ...first, fields: { ...fields, place: 'Exit C' } });
  assert.equal(second.favorite, true);
  assert.deepEqual(await b.list(), [second]);
  assert.deepEqual(await a.versions(first.id), [second, { ...first, favorite: true }]);
  await assert.rejects(b.issue(first), { code: 'conflict' });
  await assert.rejects(b.issue({ id: first.id, fields }), { code: 'conflict' });
  await a.forgetSources(first.id);
  assert.deepEqual(
    (await b.versions(first.id)).map((ticket) => ticket.notices),
    [[], []],
  );
  await b.remove(first.id);
  assert.deepEqual(await a.versions(first.id), []);
  await assert.rejects(a.issue(second), { code: 'conflict' });
});

test('draft and preferences survive reopening, with atomic, replay-safe browser delivery', async (t) => {
  const open = database(t);
  const { store, sdk } = await open();
  assert.equal(await store.getDraft(), null);
  assert.deepEqual(await store.getPrefs(), {});
  await store.savePrefs({ sound: false });
  const draft = { fields, notices: [delivery.text] };
  assert.equal(await store.receive(delivery, draft), true);
  const { store: sibling } = await open();
  assert.deepEqual(await sibling.getDraft(), draft);
  assert.deepEqual(await sibling.getPrefs(), { sound: false });
  await sibling.saveDraft({ edited: true });
  assert.equal(await store.receive(delivery, draft), false);
  assert.deepEqual(await store.getDraft(), { edited: true });
  const other = { ...delivery, id: crypto.randomUUID() };
  const tx = sdk.sql.transaction;
  sdk.sql.transaction = (entries) => tx([...entries, { sql: 'SELECT nonexistent', params: [] }]);
  await assert.rejects(store.receive(other, draft));
  assert.deepEqual(await sibling.getDraft(), { edited: true });
  sdk.sql.transaction = tx;
  assert.equal(await store.receive(other, draft), true);
  await sibling.saveDraft(null);
  assert.equal(await store.receive(other, draft), false);
  assert.equal(await store.getDraft(), null);
});

test('review and forwarding public fields exclude raw sources, drafts and preferences', async (t) => {
  const { store, review } = await database(t)();
  assert.equal(manifest.actions[0].name, 'tickets.list');
  assert.deepEqual(await review(), { items: [] });
  const ticket = await store.issue({ fields: { ...fields, secret: 'private' }, notices: ['private'] });
  await store.saveDraft({ text: 'private' });
  await store.savePrefs({ text: 'private' });
  const previous = await review();
  const [item] = previous.items;
  assert.deepEqual(ticketFrom(item), { id: ticket.id, version: 1, fields });
  assert.ok(item.detail.includes(fields.meet));
  assert.doesNotMatch(JSON.stringify(previous), /private|notices|favorite/);
  const text = ticketText(ticket);
  for (const key of ['title', 'date', 'meet', 'start', 'zone', 'place', 'bring', 'notes'])
    assert.ok(text.includes(fields[key]));
  assert.ok(!text.includes(ticket.id) && !text.includes('private'));
  const cancelled = await store.issue({ ...ticket, fields: { ...fields, status: 'cancelled' } });
  assert.match(ticketText(cancelled), /^CANCELLED/);
  const next = await review();
  assert.equal(next.items.length, 1);
  assert.match(next.items[0].label, /^Cancelled/);
  assert.equal(ticketFrom(item).fields.status, 'scheduled');
  assert.equal(ticketFrom(next.items[0]).version, 2);
});

test('long notices and many tickets stay inside query and Chat budgets', async (t) => {
  const { store, review } = await database(t)();
  const notices = ['<&>'.repeat(4000)];
  for (let i = 0; i < 56; i++) {
    await store.issue({ fields: { ...fields, notes: '\u5317'.repeat(1000) }, notices });
  }
  assert.equal((await store.list()).length, 56);
  const result = await review();
  assert.ok(result.items.length > 1);
  assert.ok(wireBytes(result) <= 60 * 1024);
  for (const item of result.items) assert.ok(wireBytes({ items: [item] }) <= 16 * 1024);
  await assert.rejects(store.issue({ fields, notices: ['x'.repeat(240000)] }), { code: 'capacity' });
});

test('no writes from read-only or disconnected views and no host fallback on SQL failure', async (t) => {
  const { store, sdk, ctx } = await database(t)();
  ctx.readOnly = true;
  await assert.rejects(store.issue({ fields }), { code: 'unavailable' });
  await assert.rejects(store.parkDraft({ fields }), { code: 'unavailable' });
  await assert.rejects(store.deleteDraft('id'), { code: 'unavailable' });
  ctx.readOnly = false;
  ctx.phone = true;
  ctx.connected = false;
  ctx.phoneCanEdit = true;
  await assert.rejects(store.saveDraft({ fields }), { code: 'unavailable' });
  ctx.connected = true;
  ctx.phoneCanEdit = false;
  await assert.rejects(store.receive(delivery, {}), { code: 'unavailable' });
  sdk.sql.migrate = async () => {
    throw new Error('Unavailable');
  };
  await assert.rejects(createStore(sdk), /Unavailable/);
  assert.deepEqual(await store.list(), []);
});

function browserStorage(t) {
  const saved = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      setItem: (key, value) => saved.set(key, value),
      getItem: (key) => saved.get(key) || null,
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  });
  return saved;
}

for (const mode of ['installed', 'standalone']) {
  test(`${mode} forgets and deletes a matching active draft across views without touching other drafts`, async (t) => {
    const saved = mode === 'standalone' ? browserStorage(t) : null;
    const open = saved ? async () => ({ store: await createStore() }) : database(t);
    const { store: a } = await open();
    const { store: b } = await open();
    const first = await a.issue({ fields, notices: ['Private invitation'] });
    const other = await a.issue({ fields, notices: ['Different invitation'] });
    const sources = {
      raw: 'Private input',
      notices: first.notices,
      proposals: [{ text: 'Private proposal' }],
      warnings: ['Private warning'],
    };
    const active = { ...first, ...sources, issued: true, recovery: { fields, ...sources } };
    await a.receive(delivery, active);
    await a.saveDraft(active);
    await b.forgetSources(other.id);
    await b.remove(other.id);
    assert.deepEqual(await a.getDraft(), active);
    await b.forgetSources(first.id);
    const cleared = { raw: '', notices: [], proposals: [], warnings: [] };
    const { store: reopened } = await open();
    assert.deepEqual(await reopened.getDraft(), { ...active, ...cleared, recovery: { fields, ...cleared } });
    if (saved) assert.doesNotMatch(JSON.stringify([...saved.values()]), /Private/);
    await b.remove(first.id);
    assert.equal(await a.getDraft(), null);
    assert.equal(await reopened.receive(delivery, active), false);
    assert.equal(await reopened.getDraft(), null);
  });
}

test('forgetting and deleting active and parked drafts roll back with the ticket', async (t) => {
  const open = database(t);
  const { store, sdk } = await open();
  const first = await store.issue({ fields, notices: ['Private invitation'] });
  await store.saveDraft(first);
  await store.parkDraft(first);
  const tx = sdk.sql.transaction;
  sdk.sql.transaction = (entries) => tx([...entries, { sql: 'SELECT nonexistent', params: [] }]);
  for (const action of ['forgetSources', 'remove']) {
    await assert.rejects(store[action](first.id));
    assert.deepEqual(await store.list(), [first]);
    assert.deepEqual(await store.getDraft(), first);
    assert.deepEqual((await store.parkedDrafts())[0].value, first);
  }
});

test('standalone can forget and delete an active draft before its first post-upgrade edit', async (t) => {
  const saved = browserStorage(t);
  const original = await createV1();
  const first = await original.issue({ fields, notices: ['Private invitation'] });
  await original.receive(delivery, { ...first, issued: true });
  const upgraded = await createStore();
  await upgraded.forgetSources(first.id);
  assert.deepEqual((await upgraded.getDraft()).notices, []);
  assert.doesNotMatch(JSON.stringify([...saved.values()]), /Private/);
  await upgraded.remove(first.id);
  assert.equal(await upgraded.getDraft(), null);
  assert.equal(await upgraded.receive(delivery, first), false);
});

test('standalone demo preserves versions and drafts in browser storage', async (t) => {
  browserStorage(t);
  const old = await createV1();
  const originalDelivery = { id: crypto.randomUUID() };
  await old.receive(originalDelivery, { raw: 'Old text' });
  const a = await createStore(),
    b = await createStore();
  assert.deepEqual(await a.getDraft(), { raw: 'Old text' });
  // Simulate a page reload initiated synchronously after the input is closed.
  // Waiting on saveDraft here would miss a delayed lock acquisition.
  const pending = a.saveDraft({ raw: 'Latest edit' });
  const afterReload = b.getDraft();
  assert.deepEqual(await afterReload, { raw: 'Latest edit' });
  await pending;
  assert.equal(await b.receive(originalDelivery, { raw: 'Old text' }), false);
  await b.saveDraft(null);
  assert.equal(await a.getDraft(), null);
  const first = await a.issue({ fields, notices: ['invitation'] });
  await a.favorite(first.id, true);
  await assert.rejects(b.issue(first), { code: 'unchanged' });
  const second = await b.issue({ ...first, fields: { ...fields, notes: 'Different' } });
  assert.equal(second.favorite, true);
  await assert.rejects(a.issue(first), { code: 'conflict' });
  assert.deepEqual(await a.list(), [second]);
  assert.equal((await a.versions(first.id)).length, 2);
  const revision = await b.parkDraft({ ...second, raw: 'Unsent' });
  const other = await b.parkDraft({ fields, raw: 'Different' });
  assert.deepEqual(
    (await a.parkedDrafts()).map((entry) => entry.id),
    [other, revision],
  );
  await b.forgetSources(first.id);
  assert.deepEqual((await a.list())[0].notices, []);
  assert.deepEqual(
    (await a.parkedDrafts()).map((entry) => entry.value.raw),
    ['Different', ''],
  );
  await a.remove(first.id);
  assert.deepEqual(await b.list(), []);
  assert.deepEqual(
    (await b.parkedDrafts()).map((entry) => entry.id),
    [other],
  );
  await a.deleteDraft(other);
  assert.deepEqual(await b.parkedDrafts(), []);
  await a.receive(delivery, { arrival: 1 });
  await b.saveDraft({ arrival: 2 });
  assert.equal(await a.receive(delivery, {}), false);
  assert.deepEqual(await a.getDraft(), { arrival: 2 });
  const originalTicket = await a.issue({ fields });
  const attempts = await Promise.allSettled([
    a.issue({ ...originalTicket, fields: { ...fields, place: 'A' } }),
    b.issue({ ...originalTicket, fields: { ...fields, place: 'B' } }),
    a.saveDraft({ raw: 'Independent edit' }),
  ]);
  assert.equal(attempts.filter((x) => x.status === 'rejected').length, 1);
  assert.equal(attempts.find((x) => x.status === 'rejected').reason.code, 'conflict');
  assert.equal((await b.versions(originalTicket.id)).length, 2);
  assert.deepEqual(await b.getDraft(), { raw: 'Independent edit' });
});

test('upgrading preserves drafts and history, but blocks sensitive old fields from Chat and reissue', async (t) => {
  const open = database(t);
  const { store: old } = await open(createV1);
  const first = await old.issue({ fields });
  const unsafe = await old.issue({ fields: { ...fields, bring: 'ID, private note: door code 4321' } });
  await old.saveDraft({ fields, raw: 'Draft' });
  const { store, review } = await open();
  assert.deepEqual(await store.getDraft(), { fields, raw: 'Draft' });
  assert.deepEqual(await store.list(), [unsafe, first]);
  assert.deepEqual(
    (await review()).items.map((item) => ticketFrom(item).id),
    [first.id],
  );
  await assert.rejects(store.issue(unsafe), { code: 'private' });
  await assert.rejects(store.issue({ fields: { ...fields, notes: 'PIN: 9876' } }), { code: 'private' });
  const safe = await store.issue({ ...unsafe, fields });
  assert.equal(safe.version, 2);
  assert.equal((await review()).items.length, 2);
  assert.doesNotMatch(JSON.stringify(await review()), /4321/);
});

test('parked drafts survive other views, large batches, forgetting sources and deletion', async (t) => {
  const open = database(t);
  const { store } = await open();
  const original = await store.issue({ fields });
  await store.saveDraft({ active: true });
  const retained = await store.parkDraft({ fields });
  const recent = await store.parkDraft({
    ...original,
    raw: 'Unsent',
    notices: ['Sensitive'],
    recovery: { fields, notices: ['Sensitive'] },
  });
  assert.notEqual(retained, recent);
  const { store: b } = await open();
  assert.deepEqual(await b.getDraft(), { active: true });
  assert.deepEqual(
    (await b.parkedDrafts()).map((d) => d.id),
    [recent, retained],
  );
  await b.forgetSources(original.id);
  const [entry] = await store.parkedDrafts();
  assert.ok(Number.isFinite(Date.parse(entry.updatedAt)));
  assert.deepEqual(entry.value.fields, fields);
  assert.doesNotMatch(JSON.stringify(entry.value), /Sensitive|Unsent/);
  await store.remove(original.id);
  assert.deepEqual(
    (await b.parkedDrafts()).map((d) => d.id),
    [retained],
  );
  await b.deleteDraft(retained);
  assert.deepEqual(await store.parkedDrafts(), []);
  await assert.rejects(store.parkDraft({ raw: 'x'.repeat(250000) }), { code: 'capacity' });
  const ids = [];
  for (let i = 0; i < 8; i++) ids.unshift(await store.parkDraft({ fields, raw: '<'.repeat(20000) }));
  assert.deepEqual(
    (await b.parkedDrafts()).map((d) => d.id),
    ids,
  );
});

test('two simultaneously saved revisions can never overwrite each other', async (t) => {
  const open = database(t);
  const { store: a } = await open();
  const { store: b } = await open();
  const initial = await a.issue({ fields });
  const results = await Promise.allSettled([
    a.issue({ ...initial, fields: { ...fields, place: 'B' } }),
    b.issue({ ...initial, fields: { ...fields, place: 'C' } }),
  ]);
  assert.equal(results.filter((x) => x.status === 'fulfilled').length, 1);
  assert.equal(results.find((x) => x.status === 'rejected').reason.code, 'conflict');
  assert.equal((await a.versions(initial.id)).length, 2);
});
