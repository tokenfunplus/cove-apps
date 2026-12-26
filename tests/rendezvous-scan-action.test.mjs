import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { registerScanAction } from '../apps/cove/rendezvous/versions/0.6.3/package/scan-action.js';
import { ticketFrom } from '../apps/cove/rendezvous/versions/0.6.3/package/snapshot.js';
import { createStore } from '../apps/cove/rendezvous/versions/0.6.3/package/store.js';

const text = 'Harbor Picnic, June 14, 2030. Meet at East Gate at 18:40. Bring water.\nPrivate note: door code 4092.';
const action = 'tickets.scan';

async function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const context = { surface: 'panel', composerAction: action };
  const actions = new Map();
  const sdk = {
    ui: { getContext: () => context },
    actions: { register: (name, handler) => actions.set(name, handler) },
    sql: {
      migrate: (steps) => steps.flat().forEach(({ sql, params }) => db.prepare(sql).run(...params)),
      execute: (sql, params) => db.prepare(sql).run(...params),
      query: (sql, params) => db.prepare(sql).all(...params),
    },
  };
  const store = await createStore(sdk);
  registerScanAction(sdk, store);
  return { store, scan: actions.get(action), context, requestId: crypto.randomUUID() };
}

test('the scan action declares bounded inputs and leaves the manual list action in place', () => {
  const file = new URL('../apps/cove/rendezvous/versions/0.6.3/package/manifest.json', import.meta.url);
  const manifest = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(manifest.assistant.contextAction, 'tickets.list');
  const { inputSchema } = manifest.actions.find((entry) => entry.name === action);
  assert.deepEqual(inputSchema.required, ['text', 'requestId']);
  assert.equal(inputSchema.properties.text.maxLength, 12000);
  assert.equal(inputSchema.additionalProperties, false);
});

test('concurrent delivery and retry issue one public card without reading or changing a draft', async (t) => {
  const { scan, store, requestId } = await setup(t);
  const draft = { raw: 'Other private draft' };
  await store.saveDraft(draft);
  const [result, retry] = await Promise.all([scan({ text, requestId }), scan({ text, requestId })]);
  assert.deepEqual(result, retry);
  assert.equal(result.items.length, 1);
  const ticket = ticketFrom(result.items[0]);
  assert.equal(ticket.id, requestId);
  assert.equal(ticket.version, 1);
  assert.equal(ticket.fields.place, 'East Gate');
  assert.equal(ticket.fields.meet, '18:40');
  const records = await store.list();
  assert.equal(records.length, 1);
  assert.deepEqual(records[0].notices, []);
  assert.doesNotMatch(JSON.stringify([records, result]), /4092|private|Other|door code/i);
  assert.deepEqual(await store.getDraft(), draft);
});

test('a replay cannot use the same request for a different ticket or return an older edition', async (t) => {
  const { scan, store, requestId } = await setup(t);
  const { items } = await scan({ text, requestId });
  await assert.rejects(scan({ text: text.replace('East Gate', 'West Gate'), requestId }), /changed/);
  const { fields } = ticketFrom(items[0]);
  await store.issue({ id: requestId, fields: { ...fields, meet: '19:00' }, version: 1 });
  await assert.rejects(scan({ text, requestId }), /changed/);
  assert.equal((await store.versions(requestId)).length, 2);
});

test('unresolved input and invalid or invalidated requests cannot write a ticket', async (t) => {
  const { scan, store, requestId, context } = await setup(t);
  const reply = await scan({ text: 'Private note: door code 4092.', requestId });
  assert.ok(reply.text);
  assert.doesNotMatch(reply.text, /4092|door code/);
  assert.equal(reply.items, undefined);
  await assert.rejects(scan({ text, requestId: 'a'.repeat(36) }), /Start a new scan/);
  context.composerAction = undefined;
  await assert.rejects(scan({ text, requestId }), /Start a new scan/);
  assert.deepEqual(await store.list(), []);
});

test('ordinary panels, inline views and paired phones do not register automatic ticket issuance', () => {
  const register = () => assert.fail('Unexpected registration');
  for (const ctx of [{ composerAction: undefined }, { surface: 'inline' }, { phone: true }, { readOnly: true }]) {
    const getContext = () => ({ surface: 'panel', composerAction: action, ...ctx });
    registerScanAction({ ui: { getContext }, actions: { register } });
  }
});
