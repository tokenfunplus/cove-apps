import assert from 'node:assert/strict';
import test from 'node:test';
import { parseNotices } from '../apps/cove/rendezvous/versions/0.6.3/package/notices.js';
import { extractionPrompt, reviewExtraction } from '../apps/cove/rendezvous/versions/0.6.3/package/assist.js';
import { cleanNotice } from '../apps/cove/rendezvous/versions/0.6.3/package/privacy.js';
import {
  handoffTickets,
  snapshotText,
  ticketFrom,
} from '../apps/cove/rendezvous/versions/0.6.3/package/snapshot.js';

const now = new Date(2026, 11, 26, 14);
test('the model cannot override dayparts, event timing, venue or cancellation', () => {
  const { text } = cleanNotice(
    '\u660e\u665a\u805a\u9910\uff0c\u4e03\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c\u4e03\u70b9\u534a\u5f00\u59cb\u3002\nDoor code: 4321',
  );
  assert.doesNotMatch(extractionPrompt(text), /4321/);
  const plan = parseNotices(text, {}, now);
  assert.equal(plan.fields.meet, '19:00');
  assert.equal(plan.fields.date, '2026-12-27');
  const before = structuredClone(plan);
  reviewExtraction(
    plan,
    text,
    JSON.stringify({
      meet: '20:00',
      date: '2026-12-26',
      place: 'West Gate',
      status: 'cancelled',
      notes: 'secret',
      bring: 'none',
    }),
    false,
  );
  assert.deepEqual(plan, before);
});

test('an AI-only phrase must be quoted and individually approved', () => {
  const text = 'Sunday Sketch, March 14 2027. Meet at 17:30. We will be by the blue fountain. Pack a sketchbook.';
  const result = parseNotices(text, {}, now);
  assert.equal(result.fields.title, 'Sunday Sketch');
  reviewExtraction(
    result,
    text,
    JSON.stringify({ place: 'the blue fountain', bring: 'a sketchbook', title: 'Fake' }),
    false,
  );
  assert.deepEqual(
    result.proposals.filter((p) => p.pending).map((p) => p.value),
    ['the blue fountain', 'a sketchbook'],
  );
  assert.equal(result.fields.place, undefined);
  assert.equal(result.fields.bring, undefined);
});

test('malformed responses, personal messages and invented details leave the original review intact', () => {
  const text = 'I will be late at the blue fountain.';
  for (const reply of [
    '{}',
    'not JSON',
    '{"title":"Fake","place":"the blue fountain"}',
    '{"place":"Red Square","bring":"passport"}',
  ]) {
    const result = parseNotices(text, {}, now);
    const before = structuredClone(result);
    reviewExtraction(result, text, reply, true);
    assert.deepEqual(result, before);
  }
});

test('an evening talk after a gathering has a separate start time', () => {
  const { fields } = parseNotices(
    '\u4e0b\u5468\u4e8c\u6709\u4e2a\u8bbe\u8ba1\u5206\u4eab\u4f1a\uff0c\u5927\u5bb618:20\u5728\u9752\u5c71\u5927\u53a6\u4e8c\u697c\u5927\u5385\u78b0\u5934\uff0c\u4e03\u70b9\u6b63\u5f0f\u5f00\u8bb2\u3002',
    {},
    now,
  );
  assert.equal(fields.title, '\u8bbe\u8ba1\u5206\u4eab\u4f1a');
  assert.equal(fields.date, '2026-12-29');
  assert.equal(fields.meet, '18:20');
  assert.equal(fields.start, '19:00');
});

test('human readable Chat tickets, historic JSON and multiple reviewed selections round trip safely', () => {
  const first = {
    id: 'a',
    version: 1,
    fields: {
      title: 'Meetup',
      date: '2027-12-20',
      meet: '19:00',
      start: '19:15',
      zone: 'CST',
      place: 'The park',
      bring: '',
      notes: 'One\nTicket V2\n  Event: Two\n',
      template: 'live',
      status: 'scheduled',
    },
  };
  const second = { ...first, id: 'b', version: 3, fields: { ...first.fields, status: 'cancelled' } };
  const snapshot = { items: [{ content: snapshotText(first) }, { content: JSON.stringify(second) }] };
  assert.match(snapshot.items[0].content, /Meeting point: The park/);
  assert.deepEqual(ticketFrom(snapshot.items[0]), first);
  assert.deepEqual(handoffTickets({ snapshot }), [first, second]);
  assert.deepEqual(handoffTickets({ snapshot, text: JSON.stringify({ id: 'b', version: 3 }) }), [second]);
  assert.deepEqual(handoffTickets({ snapshot, text: '{"id":"a","version":9}' }), []);
  assert.equal(ticketFrom({ content: snapshotText(first) + '\nEvent: Overwrite' }), null);
});
