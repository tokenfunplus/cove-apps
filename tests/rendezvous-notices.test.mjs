import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNotices, validateEvent } from '../apps/cove/rendezvous/versions/0.6.3/package/notices.js';

const today = new Date(2025, 5, 1, 12);
const original = Object.freeze({
  status: 'scheduled',
  title: 'Summer Live',
  date: '2027-06-14',
  meet: '18:40',
  place: 'East Gate',
  start: '19:30',
  bring: 'student ID',
});
const live = 'Summer Live, Jun 14 2027, meet at East Gate at 18:40. Showtime 19:30. Bring student ID.';
const chinese =
  '\u5468\u516d\u665a\u4e0a\u53bb\u770b Summer Live\uff0c6 \u6708 14 \u65e5\uff0c18:40 \u4e1c\u95e8\u96c6\u5408\uff0c19:30 \u5f00\u6f14\uff0c\u8bb0\u5f97\u5e26\u5b66\u751f\u8bc1\u3002';

test('the concert example retains evidence for every extracted field', () => {
  const result = parseNotices(live, {}, today);
  assert.deepEqual(result.fields, original);
  assert.deepEqual(result.warnings, []);
  assert.deepEqual(validateEvent(result.fields), []);
  assert.equal(result.proposals.length, 6);
  for (const p of result.proposals) {
    assert.ok(p.source && live.includes(p.source));
    assert.equal(p.value, result.fields[p.key]);
    assert.equal(p.previous, '');
    assert.equal(p.pending, false);
    assert.equal(p.reason, '');
  }
});

test('explicit changes use the same base and never mutate a prior ticket', () => {
  const result = parseNotices('Meet 20 min later at North Gate.', original, today);
  assert.deepEqual(result.fields, { ...original, meet: '19:00', place: 'North Gate' });
  assert.deepEqual(
    result.proposals.map((p) => [p.key, p.previous, p.value]),
    [
      ['meet', '18:40', '19:00'],
      ['place', 'East Gate', 'North Gate'],
    ],
  );
  for (const notice of [
    'East Gate to North Gate',
    'Change from East Gate to North Gate.',
    'Meet at North Gate instead.',
  ]) {
    assert.equal(parseNotices(notice, original).fields.place, 'North Gate');
  }
  assert.deepEqual(parseNotices('Meeting moved from 18:40 to 19:00.', original).fields, {
    ...original,
    meet: '19:00',
  });
  assert.deepEqual(parseNotices('Meeting delayed by 10 minutes.', original).fields, {
    ...original,
    meet: '18:50',
  });
  assert.equal(parseNotices('Show starts 15 min earlier.', original).fields.start, '19:15');
  assert.equal(parseNotices('Meet 1 hour earlier.', original).fields.meet, '17:40');
});

test('Chinese group chat distinguishes a confirmed move, an unchanged start and a question', () => {
  const event = parseNotices(chinese, {}, today);
  assert.deepEqual(event.fields, {
    ...original,
    date: '2025-06-14',
    place: '\u4e1c\u95e8',
    bring: '\u5b66\u751f\u8bc1',
  });
  const change =
    '\u96c6\u5408\u63a8\u8fdf 20 \u5206\u949f\uff0c\u6539\u5728\u5317\u95e8\u96c6\u5408\uff0c\u6f14\u51fa\u65f6\u95f4\u4e0d\u53d8\u3002';
  const revised = parseNotices(change, event.fields, today);
  assert.deepEqual(revised.fields, { ...event.fields, meet: '19:00', place: '\u5317\u95e8' });
  const idea = '\u8981\u4e0d\u6211\u4eec\u6539\u6210\u897f\u95e8\u96c6\u5408\uff1f';
  const later = parseNotices(idea, revised.fields, today);
  assert.deepEqual(later.fields, revised.fields);
  assert.deepEqual(
    later.proposals.map((p) => [p.key, p.value, p.source, p.pending]),
    [['place', '\u897f\u95e8', idea, true]],
  );
  assert.ok(later.proposals[0].reason);
  const thread = parseNotices([chinese, change, idea].join('\n'), {}, today);
  assert.deepEqual(thread.fields, revised.fields);
  assert.equal(thread.proposals.filter((p) => p.pending).length, 1);
});

test('weekday disagreement, ambiguous numeric dates and invalid dates require review', () => {
  const mismatch = parseNotices(chinese, {}, new Date(2026, 11, 26));
  assert.equal(mismatch.fields.date, undefined);
  assert.ok(mismatch.proposals.some((p) => p.key === 'date' && p.value === '2027-06-14' && p.pending));
  assert.match(mismatch.warnings.join(' '), /weekday/i);
  const ambiguous = parseNotices('Meet on 04/05/2027.', original, today);
  assert.equal(ambiguous.fields.date, original.date);
  assert.deepEqual(
    ambiguous.proposals.filter((p) => p.pending).map((p) => p.value),
    ['2027-04-05', '2027-05-04'],
  );
  const invalid = parseNotices('February 29, 2027. Meet at 25:00.', original);
  assert.deepEqual(invalid.fields, original);
  assert.equal(invalid.warnings.length, 2);
});

test('local calendar calculations handle year rollovers and leap days', () => {
  const lastDay = new Date(2026, 11, 31, 23);
  for (const [text, expected] of [
    ['Dec 31', '2026-12-31'],
    ['January 1', '2027-01-01'],
    ['Tomorrow', '2027-01-01'],
    ['Day after tomorrow', '2027-01-02'],
    ['Next Tuesday', '2027-01-05'],
    ['Monday', '2027-01-04'],
    ['29 Feb 2028', '2028-02-29'],
    ['Jun 14, 2027', '2027-06-14'],
    ['14/06/2027', '2027-06-14'],
    ['2027/6/14', '2027-06-14'],
    ['6/14', '2027-06-14'],
    ['2027\u5e746\u670814\u65e5', '2027-06-14'],
    ['\u660e\u5929', '2027-01-01'],
    ['\u4e0b\u5468\u4e8c', '2027-01-05'],
  ])
    assert.equal(parseNotices(text, {}, lastDay).fields.date, expected, text);
});

test('time formats, explicit zone and list fields preserve user content', () => {
  const text =
    'Title: Night Picnic\nDate: 2027-06-14\nMeet at 6:40 PM at East Gate and show starts 7:30 pm.\nBring: student ID, water, snacks\nNotes: Seats 7 and 8, no photos\nTime zone: Asia/Shanghai';
  assert.deepEqual(parseNotices(text).fields, {
    ...original,
    title: 'Night Picnic',
    bring: 'student ID, water, snacks',
    notes: 'Seats 7 and 8, no photos',
    zone: 'Asia/Shanghai',
  });
  for (const [text, expected] of [
    ['Meet at 12 AM.', '00:00'],
    ['Meet at 12 pm.', '12:00'],
    ['Meet at 7:40 p.m.', '19:40'],
    ['\u4e0b\u53486\u70b9\u534a\u96c6\u5408', '18:30'],
    ['\u665a\u4e0a7\u70b915\u5206', '19:15'],
    ['\u96c6\u5408\u63d0\u524d\u534a\u5c0f\u65f6', '18:10'],
    ['\u96c6\u5408\u63a8\u8fdf\u4e8c\u5341\u5206\u949f', '19:00'],
  ])
    assert.equal(parseNotices(text, original).fields.meet, expected, text);
});

test('time shifts without a reference or crossing a day boundary are not silently applied', () => {
  const missing = parseNotices('Meet 20 minutes later.');
  assert.equal(missing.fields.meet, undefined);
  assert.match(missing.warnings.join(' '), /existing/i);
  const shift = parseNotices('Meet 20 minutes later.', { ...original, meet: '23:50', start: '' });
  assert.equal(shift.fields.meet, '23:50');
  assert.equal(shift.proposals[0].value, '00:10');
  assert.equal(shift.proposals[0].pending, true);
  assert.match(shift.warnings.join(' '), /midnight/i);
});

test('paste preserves local times, explicit zones and bracketed chat evidence', () => {
  const chat = '[20:50] Sam: Meet at 7:15 PM at North Gate UTC+5:30.';
  const proposal = parseNotices(chat, original);
  assert.deepEqual(proposal.fields, { ...original, meet: '19:15', place: 'North Gate', zone: 'UTC+05:30' });
  assert.ok(proposal.proposals.every((p) => p.source === chat));
  const local = parseNotices(
    '\u5317\u4eac\u65f6\u95f4\u665a\u4e0a\u516b\u70b9\u4e8c\u5341\u5206\u96c6\u5408\u4e8e\u5317\u95e8',
    original,
  );
  assert.deepEqual(local.fields, { ...original, meet: '20:20', zone: 'Asia/Shanghai', place: '\u5317\u95e8' });
  const invalid = parseNotices('Time zone: UTC+27:15.', original);
  assert.ok(invalid.proposals.some((p) => p.key === 'zone' && p.pending));
  assert.deepEqual(invalid.fields, original);
});

test('questions and conflicting values remain suggestions until a correction', () => {
  const question = parseNotices('How about we meet at West Gate instead?', original);
  assert.deepEqual(question.fields, original);
  assert.equal(question.proposals[0].value, 'West Gate');
  assert.equal(question.proposals[0].pending, true);
  const mixed = 'Meet at 18:00. Meet at 19:00. Meet at 19:15.';
  const conflict = parseNotices(mixed, original);
  assert.deepEqual(conflict.fields, original);
  assert.equal(conflict.proposals.length, 3);
  assert.ok(conflict.proposals.every((p) => p.pending));
  const fixed = parseNotices(mixed + ' Correction: Meet at 19:05.', original);
  assert.equal(fixed.fields.meet, '19:05');
  assert.deepEqual(fixed.warnings, []);
  assert.deepEqual(parseNotices('Meet at East Gate or West Gate.', original).fields, original);
});

test('cancellation is distinct from an unconfirmed or negated cancellation', () => {
  for (const text of ['The event is cancelled.', 'Meeting canceled.', '\u6d3b\u52a8\u53d6\u6d88\u4e86']) {
    const cancelled = parseNotices(text, original).fields;
    assert.deepEqual(cancelled, { ...original, status: 'cancelled' });
    assert.deepEqual(parseNotices('The event is back on.', cancelled).fields, original);
  }
  for (const text of [
    'Is the event cancelled?',
    'Not cancelled.',
    'No change.',
    'Do not meet at West Gate.',
    '\u6d3b\u52a8\u4e0d\u4f1a\u53d6\u6d88',
  ]) {
    assert.deepEqual(parseNotices(text, original).fields, original, text);
  }
});

test('validation blocks missing and inconsistent fields without requiring optional details', () => {
  assert.equal(validateEvent({}).length, 4);
  assert.deepEqual(validateEvent({ status: 'cancelled' }), []);
  assert.deepEqual(validateEvent({ title: 'Visit', date: '2028-02-29', meet: '00:00', place: 'Office' }), []);
  assert.deepEqual(validateEvent({ ...original, meet: original.start }), []);
  for (const fields of [
    { title: '   ' },
    { place: '' },
    { meet: '7:00' },
    { meet: '24:00' },
    { start: '00:60' },
    { start: '18:39' },
    { date: '2027-02-29' },
    { date: '2027-04-31' },
    { date: '2027-13-01' },
    { date: '27/06/14' },
    { status: 'unknown' },
  ])
    assert.ok(validateEvent({ ...original, ...fields }).length, JSON.stringify(fields));
});
test('evening and afternoon context follows the event across phrases, not just the nearest number', () => {
  for (const [text, meet, start, place] of [
    [
      '\u660e\u665a\u805a\u9910\uff0c\u4e03\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c\u4e03\u70b9\u534a\u5f00\u59cb\u3002',
      '19:00',
      '19:30',
      '\u4e1c\u95e8',
    ],
    [
      '\u660e\u665a7\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c7\u70b9\u534a\u5f00\u59cb\u3002',
      '19:00',
      '19:30',
      '\u4e1c\u95e8',
    ],
    [
      '\u7535\u5f71\u4e4b\u591c\uff0c2027\u5e741\u67089\u65e5\uff0c\u665a\u4e0a7\u70b9\u5728\u5f71\u9662\u5927\u5802\u96c6\u5408\uff0c7\u70b9\u534a\u5f00\u59cb\u3002',
      '19:00',
      '19:30',
      '\u5f71\u9662\u5927\u5802',
    ],
    [
      '\u660e\u5929\u665a\u4e0a\u6211\u4eec\u4e03\u70b9\u5728\u4e07\u8fbe\u5e7f\u573a\u5357\u95e8\u96c6\u5408\uff0c\u8bb0\u5f97\u5e26\u8eab\u4efd\u8bc1\u3002',
      '19:00',
      undefined,
      '\u4e07\u8fbe\u5e7f\u573a\u5357\u95e8',
    ],
    [
      '\u5468\u516d\u4e0b\u5348\u4e00\u8d77\u770b\u5c55\uff0c\u4e09\u70b9\u5728\u7f8e\u672f\u9986\u5357\u95e8\u96c6\u5408\u3002',
      '15:00',
      undefined,
      '\u7f8e\u672f\u9986\u5357\u95e8',
    ],
    [
      '\u660e\u665a\u4e00\u8d77\u5403\u706b\u9505\uff0c7\u70b9\u5728\u5730\u94c1\u7ad9A\u53e3\u96c6\u5408\u3002',
      '19:00',
      undefined,
      '\u5730\u94c1\u7ad9A\u53e3',
    ],
    ['Meet at East Gate tomorrow evening at 7. Starts at 7:30.', '19:00', '19:30', 'East Gate'],
    ['Meet at East Gate at 7 PM. Starts at 7:30.', '19:00', '19:30', 'East Gate'],
    [
      '\u4e0b\u5348\u4e24\u70b9\u5728\u56fe\u4e66\u9986\u96c6\u5408\uff0c\u4e0b\u5348\u4e09\u70b9\u534a\u5f00\u573a\u3002',
      '14:00',
      '15:30',
      '\u56fe\u4e66\u9986',
    ],
    [
      '\u5468\u672b\u770b\u5c55\uff0c\u660e\u5929\u4e0a\u534810\u70b9\u535a\u7269\u9986\u5357\u95e8\u96c6\u5408\uff0c10:30\u5f00\u59cb\u3002\u8bb0\u5f97\u5e26\u8eab\u4efd\u8bc1\u3002',
      '10:00',
      '10:30',
      '\u535a\u7269\u9986\u5357\u95e8',
    ],
  ]) {
    const result = parseNotices(text, {}, today);
    assert.deepEqual([result.fields.meet, result.fields.start, result.fields.place], [meet, start, place], text);
  }
  const early = parseNotices(
    '\u6668\u8dd1\uff0c\u660e\u65e9\u516d\u70b9\u534a\u5728\u516c\u56ed\u5357\u95e8\u96c6\u5408\u3002',
    {},
    today,
  );
  assert.equal(early.fields.date, '2025-06-02');
  assert.equal(early.fields.meet, '06:30');
  assert.equal(early.fields.place, '\u516c\u56ed\u5357\u95e8');
  const noon = parseNotices(
    '\u805a\u9910\uff0c\u4eca\u5929\u4e2d\u5348\u5341\u4e8c\u70b9\u5728\u5317\u95e8\u89c1\u3002',
    {},
    today,
  );
  assert.equal(noon.fields.meet, '12:00');
});

test('ambiguous clocks and conflicting dayparts require confirmation', () => {
  for (const text of [
    '\u4e03\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\u3002',
    'Meet at 7 at East Gate.',
    '\u665a\u4e0a07:00\u96c6\u5408\u3002',
  ]) {
    const result = parseNotices(text, {}, today);
    assert.equal(result.fields.meet, undefined, text);
    assert.deepEqual(
      result.proposals
        .filter((p) => p.key === 'meet' && p.pending)
        .map((p) => p.value)
        .sort(),
      ['07:00', '19:00'],
      text,
    );
  }
});

test('personal delays in a pasted conversation do not reschedule the group', () => {
  for (const msg of [
    '\u6211\u4f1a\u665a20\u5206\u949f\uff0c\u4f60\u4eec\u5148\u8fdb\u53bb\u3002',
    '\u738b\u54e5\uff1a\u6211\u4f1a\u665a20\u5206\u949f\uff0c\u4f60\u4eec\u5148\u8fdb\u53bb\u3002',
    '\u6211\u8fdf\u5230\u5341\u5206\u949f\uff0c\u4e0d\u7528\u7b49\u6211\u3002',
    'Sam: I will be 20 minutes late. Go ahead.',
    "I'm running 20 min late.",
    'I will arrive at 7:25 pm.',
  ]) {
    const update = parseNotices(msg, original, today);
    assert.deepEqual(update.fields, original, msg);
    assert.ok(!update.proposals.some((p) => p.key === 'meet'), msg);
    const combined = parseNotices([live, msg].join('\n'), {}, today);
    assert.deepEqual(combined.fields, original, msg);
  }
  const group = parseNotices(
    '\u8de8\u5e74\u805a\u9910\uff0c12\u670831\u65e5\u665a\u4e0a6\u70b9\u534a\u5728\u897f\u95e8\u96c6\u5408\uff0c\u665a\u4e0a\u4e03\u70b9\u5f00\u59cb\u3002\u8bb0\u5f97\u5e26\u8eab\u4efd\u8bc1\u3002\n\u674e\u59d0\uff1a\u6536\u5230\uff01\n\u738b\u54e5\uff1a\u6211\u4f1a\u665a20\u5206\u949f\uff0c\u4f60\u4eec\u5148\u8fdb\u53bb\u3002',
    {},
    today,
  );
  assert.equal(group.fields.meet, '18:30');
  assert.equal(group.fields.start, '19:00');
  assert.equal(group.fields.bring, '\u8eab\u4efd\u8bc1');
  assert.equal(parseNotices('\u96c6\u5408\u665a\u4e00\u523b\u949f\u3002', original, today).fields.meet, '18:55');
  assert.equal(
    parseNotices('\u738b\u54e5\uff1a\u96c6\u5408\u63a8\u8fdf20\u5206\u949f\u3002', original, today).fields.meet,
    '19:00',
  );
});

test('cancellation and reinstatement support conversational messages and refuse negations', () => {
  const dinner = { ...original, title: '\u805a\u9910' };
  for (const msg of [
    '\u805a\u9910\u53d6\u6d88\u4e86\u3002',
    '\u6d3b\u52a8\u53d6\u6d88\uff0c\u4e0d\u7528\u6765\u4e86\u3002',
    '\u521a\u521a\u63a5\u5230\u901a\u77e5\uff0c\u4eca\u665a\u7684\u4f1a\u53d6\u6d88\u4e86\u3002',
    '\u4e34\u65f6\u53d6\u6d88\u3002',
    '\u53d6\u6d88\u4eca\u665a\u7684\u805a\u9910\u3002',
    'Dinner is canceled.',
    'Cancel the event.',
  ]) {
    const update = parseNotices(msg, dinner, today);
    assert.equal(update.fields.status, 'cancelled', msg);
    assert.equal(update.fields.date, dinner.date, msg);
    const reset = parseNotices(
      '\u805a\u9910\u6062\u590d\uff0c\u7167\u5e38\u4e3e\u884c\u3002',
      update.fields,
      today,
    );
    assert.equal(reset.fields.status, 'scheduled', msg);
  }
  for (const msg of [
    '\u805a\u9910\u53d6\u6d88\u4e86\u5417\uff1f',
    '\u805a\u9910\u6ca1\u53d6\u6d88\u3002',
    '\u6d3b\u52a8\u4e0d\u4f1a\u53d6\u6d88\u3002',
    '\u4e0d\u662f\u53d6\u6d88\u3002',
    '\u6211\u53d6\u6d88\u4e86\u62a5\u540d\u3002',
    'Do not cancel the meeting.',
    'I cancelled my ticket.',
    'Is the dinner cancelled?',
  ]) {
    assert.equal(parseNotices(msg, dinner, today).fields.status, 'scheduled', msg);
  }
  const thread = parseNotices(live + ' The concert was cancelled. It is back on.', {}, today);
  assert.equal(thread.fields.status, 'scheduled');
  assert.equal(thread.proposals.find((p) => p.key === 'status')?.pending, false);
});

test('packing reminders append, deduplicate, remove and explicitly replace', () => {
  const id = { ...original, bring: '\u8eab\u4efd\u8bc1' };
  const both = parseNotices(
    '\u96c6\u5408\u65f6\u95f4\u548c\u5730\u70b9\u90fd\u4e0d\u53d8\uff0c\u8bb0\u5f97\u5e26\u4f1e\u3002',
    id,
    today,
  ).fields;
  assert.equal(both.bring, '\u8eab\u4efd\u8bc1\u3001\u4f1e');
  assert.equal(parseNotices('\u53e6\u5916\u8bb0\u5f97\u5e26\u4f1e\u3002', both, today).fields.bring, both.bring);
  assert.equal(
    parseNotices('\u8eab\u4efd\u8bc1\u4e0d\u7528\u5e26\u4e86\u3002', both, today).fields.bring,
    '\u4f1e',
  );
  assert.equal(
    parseNotices(
      '\u4e0d\u7528\u5e26\u8eab\u4efd\u8bc1\u4e86\uff0c\u95e8\u53e3\u62a5\u540d\u5b57\u3002',
      id,
      today,
    ).fields.bring,
    '',
  );
  assert.equal(parseNotices('\u6539\u5e26\u62a4\u7167\u3002', id, today).fields.bring, '\u62a4\u7167');
  assert.equal(parseNotices('Bring water too.', original, today).fields.bring, 'student ID, water');
  assert.equal(parseNotices('Also bring snacks.', original, today).fields.bring, 'student ID, snacks');
  assert.equal(parseNotices('No need to bring student ID.', original, today).fields.bring, '');
  assert.equal(parseNotices(live + ' Bring water too.', {}, today).fields.bring, 'student ID, water');
  assert.equal(
    parseNotices('\u5e26\u4e0a\u5b66\u751f\u8bc1\u3002\n\u53e6\u5916\u8bb0\u5f97\u5e26\u6c34\u3002', {}, today)
      .fields.bring,
    '\u5b66\u751f\u8bc1\u3001\u6c34',
  );
});

test('private suffixes do not become printable packing instructions', () => {
  assert.equal(
    parseNotices(
      '\u8bb0\u5f97\u5e26\u6c34\uff0c\u79c1\u4eba\u5907\u6ce8\uff1a\u8fdb\u95e8\u5bc6\u7801 4321\u3002',
      {},
      today,
    ).fields.bring,
    '\u6c34',
  );
  assert.equal(parseNotices('Bring a sweater, private note: code 3000.', {}, today).fields.bring, 'a sweater');
});

test('another event has an explicit identity conflict without mutating the base', () => {
  for (const text of [
    'Study Club, Jun 21 2027, meet at West Gate at 18:30.',
    '\u5468\u672b\u770b\u5c55\uff0c\u660e\u5929\u4e0a\u534810\u70b9\u535a\u7269\u9986\u5357\u95e8\u96c6\u5408\uff0c10:30\u5f00\u59cb\u3002',
    'Title: New event',
  ]) {
    assert.equal(parseNotices(text, original, today).differentEvent, true, text);
  }
  for (const text of [
    live,
    'Meet 20 minutes later at North Gate.',
    'Meet at 7:15 PM tomorrow at East Gate.',
    '\u6539\u52301\u67083\u53f7\uff0c\u65f6\u95f4\u5730\u70b9\u4e0d\u53d8\u3002',
    '\u96c6\u5408\u65f6\u95f4\u665a20\u5206\u949f\u3002',
  ]) {
    assert.equal(parseNotices(text, original, today).differentEvent, false, text);
  }
});

test('follow-up details preserve event identity, clear a negated gate and support fractional hours', () => {
  for (const msg of [
    '\u660e\u5929\u665a\u4e0a7\u70b9\u5f00\u573a\u3002',
    'The start time is now 8:00 PM.',
    'Meeting is at 6 PM instead.',
  ]) {
    const event = parseNotices(msg, original, today);
    assert.equal(event.differentEvent, false, msg);
    assert.equal(event.fields.place, original.place, msg);
  }
  for (const msg of [
    '\u4e0d\u662f\u897f\u95e8\uff0c\u662f\u4e1c\u95e8\u3002',
    '\u4e0d\u5728\u897f\u95e8\uff0c\u5728\u4e1c\u95e8\u3002',
    '\u96c6\u5408\u6539\u5230\u4e1c\u95e8\u3002',
  ]) {
    assert.equal(parseNotices(msg, original, today).fields.place, '\u4e1c\u95e8', msg);
  }
  assert.equal(
    parseNotices('\u96c6\u5408\u5ef6\u540e\u534a\u4e2a\u5c0f\u65f6\u3002', original, today).fields.meet,
    '19:10',
  );
  assert.equal(
    parseNotices('\u51cc\u6668\u5341\u4e8c\u70b9\u5728\u95e8\u53e3\u96c6\u5408\u3002', {}, today).fields.meet,
    '00:00',
  );
  const proposed = parseNotices(
    '\u5f20\u4e09\uff1a\u5468\u516d\u4e0b\u5348\u4e09\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c\u4e00\u8d77\u53bb\u770b\u5c55\u3002\n\u674e\u56db\uff1a\u6539\u5230\u897f\u95e8\u5427\u3002',
    {},
    today,
  );
  assert.equal(proposed.fields.meet, '15:00');
  assert.equal(proposed.fields.title, '\u770b\u5c55');
  assert.equal(proposed.fields.place, '\u4e1c\u95e8');
  assert.ok(proposed.proposals.some((p) => p.key === 'place' && p.value === '\u897f\u95e8' && p.pending));
});

test('a recent month and day without a year cannot silently become next year', () => {
  const result = parseNotices('Christmas, Dec 25, meet at 18:40.', {}, new Date(2026, 11, 26));
  assert.ok(!result.fields.date);
  assert.ok(result.proposals.some((p) => p.key === 'date' && p.value === '2027-12-25' && p.pending));
  assert.match(result.warnings.join(' '), /year/);
});

test('late events keep a stated daypart for two-digit times', () => {
  const event = parseNotices(
    '\u660e\u665a\u805a\u9910\uff0c10:00\u5728\u4e1c\u95e8\u96c6\u5408\uff0c10:30\u5f00\u59cb\u3002',
    {},
    today,
  );
  assert.deepEqual([event.fields.meet, event.fields.start], ['22:00', '22:30']);
});
