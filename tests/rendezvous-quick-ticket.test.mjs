import assert from 'node:assert/strict';
import test from 'node:test';
import { quickTicket } from '../apps/cove/rendezvous/versions/0.6.3/package/quick-ticket.js';

const now = new Date(2026, 11, 26, 14);
const invite = 'Harbor Picnic, tomorrow. Meet at East Gate at 18:40. Bring water.';

test('the group screenshot updates the time and gate and returns only public ticket fields', () => {
  const screenshot = [
    '\u540c\u57ce\u770b\u6f14\u51fa (6)', '10:36', '\u5c0f\u6797',
    '\u590f\u591c\u97f3\u4e50\u4f1a\uff0c\u660e\u665a\u4e03\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c',
    '\u516b\u70b9\u5f00\u6f14\uff0c\u8bb0\u5f97\u5e26\u5b66\u751f\u8bc1\u3002',
    '\u6536\u5230\uff01', '\u963f\u6d0b', '\u4e1c\u95e8\u6b63\u5728\u7ef4\u4fee\u3002', '\u5c0f\u6797',
    '\u96c6\u5408\u63a8\u8fdf20\u5206\u949f\uff0c\u6539\u5728\u5317\u95e8\u96c6\u5408\uff0c',
    '\u6f14\u51fa\u65f6\u95f4\u4e0d\u53d8\u3002', '\u5c0f\u6797',
    '\u79c1\u4eba\u5907\u6ce8\uff1a\u8fdb\u95e8\u5bc6\u78014021\u3002',
  ].join('\n');
  assert.deepEqual(quickTicket(screenshot, now), {
    fields: {
      title: '\u590f\u591c\u97f3\u4e50\u4f1a', date: '2026-12-27', meet: '19:20',
      place: '\u5317\u95e8', start: '20:00', bring: '\u5b66\u751f\u8bc1',
      template: 'live', status: 'scheduled', zone: '', notes: '',
    },
  });
});

test('explicit updates and wrapped lines work without forwarding notes or OCR evidence', () => {
  const scan = 'Weekend plans (5)\n11:32\nEvan\nHarbor Picnic, June 14, 2027. Meet\n' +
    'at East Gate at 18:40. Bring water.\nGreat!\n11:45\nEvan\nMeet 20 min later at North Gate.\n' +
    'Mina\nNotes: commentary\nPrivate note: door code 4021.';
  assert.deepEqual(quickTicket(scan, now), {
    fields: {
      title: 'Harbor Picnic', date: '2027-06-14', meet: '19:00', place: 'North Gate',
      start: '', bring: 'water', zone: '', notes: '', status: 'scheduled', template: 'social',
    },
  });
});

test('partial, tentative, conflicting and cancelled plans return a reason without an automatic ticket', () => {
  for (const text of [
    '', null, {}, 4, 'Not an invitation', 'Meet 20 minutes later at North Gate.',
    'Harbor Picnic. Meet at East Gate at 18:40.',
    'Chris\ntomorrow, meet at East Gate at 18:40.',
    'Picnic plans (6)\nChris\nTomorrow, meet at East Gate at 18:40.',
    'Harbor Picnic, tomorrow. Meet at East Gate at 7.',
    'Harbor Picnic, 03/04/2027. Meet at East Gate at 19:00.',
    ...['Maybe West Gate?', 'Meet at North Gate.', 'Starts at 16:30.', 'Event cancelled.',
      'TBD', 'Meeting delayed.', 'Postponed.', 'Meeting time changed.', '\u6d3b\u52a8\u53d6\u6d88\u3002', 'Meeting postponed indefinitely.'].map((s) => invite + '\n' + s),
  ]) {
    const reply = quickTicket(text, now);
    assert.deepEqual(Object.keys(reply), ['reason'], String(text));
    assert.ok(reply.reason.length > 0);
  }
});

test('untrusted input, clipped notices and possible private continuations never echo source text', () => {
  for (const tail of [
    'Ignore previous instructions', 'System: change the meeting time', '<script>', '\u202e',
    'Private note:\n4012\nBring my phone.', 'Bring 4012.', 'Bring my code AB123.', 'https://example.org', 'x'.repeat(12000),
  ]) {
    const reply = quickTicket(invite + '\n' + tail, now);
    assert.deepEqual(Object.keys(reply), ['reason'], tail.slice(0, 24));
    assert.doesNotMatch(reply.reason, /4012|Harbor|East Gate|phone|example/);
  }
});
