import assert from 'node:assert/strict';
import test from 'node:test';
import { parseNotices } from '../apps/cove/rendezvous/versions/0.6.3/package/notices.js';
import { quickTicket } from '../apps/cove/rendezvous/versions/0.6.3/package/quick-ticket.js';

const now = new Date(2026, 11, 26, 14);
const concert = 'Concert, tomorrow. Meet at East Gate at 18:40.';
const live = '\u661f\u5149\u97f3\u4e50\u4f1a\uff0c\u660e\u665a\u4e03\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c\u516b\u70b9\u5f00\u6f14\u3002';

function held(text) {
  const result = quickTicket(text, now);
  assert.ok(result.reason, text);
  assert.equal(result.fields, undefined, text);
}

test('a retracted venue stays on hold through unrelated changes and acknowledgments', () => {
  for (const reply of [
    "Don't meet at East Gate.",
    'No longer meeting at East Gate.',
    'Actually, not East Gate.',
    'The East Gate is closed due to construction.',
    'Venue changed due to rain.',
    'The location changed.',
    'East Gate is closed. The meeting time moved to 19:30.',
    'East Gate is closed. Meet at East Gate instead.',
  ]) held(concert + '\n' + reply + '\nThanks!');
  for (const reply of [
    '\u4e0d\u8981\u53bb\u4e1c\u95e8\u4e86\u3002',
    '\u4e1c\u95e8\u4e0d\u8ba9\u8fdb\u3002',
    '\u4e1c\u95e8\u5c01\u4e86\uff0c\u7b49\u6211\u901a\u77e5\u3002',
    '\u4e1c\u95e8\u6b63\u5728\u7ef4\u4fee\u3002\n\u96c6\u5408\u63a8\u8fdf30\u5206\u949f\u3002',
    '\u6539\u5728\u5357\u95e8\u96c6\u5408\u3002\u5357\u95e8\u4e5f\u7ef4\u4fee\u3002',
  ]) held(live + '\n' + reply + '\n\u6536\u5230\uff01');
});

test('an explicit replacement of a closed gate can still issue in either language', () => {
  const scan = [
    '\u540c\u57ce\u770b\u6f14\u51fa (6)', '10:36', '\u5c0f\u6797', live, '\u5c0f\u8bb8', '\u4e1c\u95e8\u6b63\u5728\u7ef4\u4fee\u3002',
    '\u5c0f\u6797', '\u96c6\u5408\u63a8\u8fdf30\u5206\u949f\uff0c\u6539\u5728\u5357\u95e8\u96c6\u5408\uff0c\u6f14\u51fa\u65f6\u95f4\u4e0d\u53d8\u3002',
  ].join('\n');
  const { fields } = quickTicket(scan, now);
  assert.equal(fields.place, '\u5357\u95e8');
  assert.equal(fields.meet, '19:30');
  assert.equal(fields.start, '20:00');
  const moved = quickTicket(concert + "\nDon't meet at East Gate. Meet at North Gate instead.", now);
  assert.equal(moved.fields.place, 'North Gate');
  assert.equal(moved.fields.meet, '18:40');
});

test('a time correction never replaces the meeting point with residual words', () => {
  for (const reply of [
    'Actually the meeting time moved to 19:30.',
    'The meeting time changed to 19:30.',
    'Meeting time has been moved to 19:30.',
  ]) {
    const { fields } = quickTicket(concert + '\n' + reply, now);
    assert.equal(fields.place, 'East Gate', reply);
    assert.equal(fields.meet, '19:30', reply);
  }
  const changed = quickTicket(live + '\n\u96c6\u5408\u65f6\u95f4\u6539\u4e3a19:30\u3002', now);
  assert.equal(changed.fields.place, '\u4e1c\u95e8');
  assert.equal(changed.fields.meet, '19:30');
});

test('a postponement without a specific replacement never silently uses the old plan', () => {
  for (const reply of [
    'Concert postponed to next week.',
    'Moved to a later date.',
    'Moved to another location.',
    'The time is wrong.',
    'Actually, not 18:40.',
    'We should meet 15 minutes earlier.',
    'Change of plans.',
    'Meeting delayed due to rain.',
  ]) held(concert + '\n' + reply);
  for (const reply of [
    '\u6f14\u5531\u4f1a\u5ef6\u671f\u4e86\uff0c\u7b49\u6211\u901a\u77e5\u3002',
    '\u6539\u5230\u4e0b\u5468\u3002',
    '\u6539\u5230\u4e0b\u4e2a\u6708\u3002',
    '\u6539\u5929\u5427\u3002',
    '\u65f6\u95f4\u9519\u4e86\u3002',
    '\u4e0d\u662f\u4e03\u70b9\u3002',
    '\u65f6\u95f4\u53d8\u4e86\u3002',
    '\u660e\u5929\u7684\u97f3\u4e50\u4f1a\u4e0d\u529e\u4e86\u3002',
  ]) held(live + '\n' + reply);
});

test('a personal early arrival is not a group change in the composer or a pasted update', () => {
  for (const [notice, reply] of [
    [live, '\u6211\u63d0\u524d\u534a\u5c0f\u65f6\u5230\u3002'],
    [live, '\u5c0f\u6797\uff1a\u6211\u4f1a\u63d0\u524d10\u5206\u949f\u5230\u3002'],
    [live, '\u6211\u63d0\u524d\u534a\u5c0f\u65f6\u51fa\u95e8\u3002'],
    [concert, 'I will be there 10 minutes earlier.'],
    [concert, "Lee: I'll arrive 20 minutes early."],
  ]) {
    const original = parseNotices(notice, {}, now).fields;
    const text = notice + '\n' + reply;
    held(text);
    assert.deepEqual(parseNotices(text, {}, now).fields, original, reply);
    assert.deepEqual(parseNotices(reply, original, now).fields, original, reply);
  }
  assert.equal(quickTicket(live + '\n\u6211\u4eec\u63d0\u524d\u534a\u5c0f\u65f6\u5230\u3002', now).fields.meet, '18:30');
  assert.equal(quickTicket(concert + '\nMeet 10 minutes earlier.', now).fields.meet, '18:30');
});

test('short chat updates change the meeting time and gate without moving the show', () => {
  const original = parseNotices(live, {}, now).fields;
  const change = '\u665a\u534a\u5c0f\u65f6\uff0c\u6539\u5357\u95e8\u3002';
  for (const update of [change, '\u300c' + change + '\u300d']) {
    const { fields } = parseNotices(update, original, now);
    assert.equal(fields.meet, '19:30');
    assert.equal(fields.start, '20:00');
    assert.equal(fields.place, '\u5357\u95e8');
    assert.equal(quickTicket(live + '\n' + update, now).fields?.place, '\u5357\u95e8');
  }
  const base = { ...original, place: 'East Gate' };
  for (const update of ['Half an hour later. South Gate.', '\u201cHalf an hour later. South Gate.\u201d']) {
    const { fields } = parseNotices(update, base, now);
    assert.equal(fields.meet, '19:30');
    assert.equal(fields.start, '20:00');
    assert.equal(fields.place, 'South Gate');
  }
  assert.equal(parseNotices('I will be half an hour late.', base, now).fields.meet, '19:00');
});
