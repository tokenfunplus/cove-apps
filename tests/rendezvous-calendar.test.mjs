import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calendarEvent,
  calendarFile,
  reminderOptions,
  revisionWarning,
  saveCalendar,
  suggestedReminder,
} from '../apps/cove/rendezvous/versions/0.6.3/package/calendar.js';

const now = Date.parse('2028-02-01T06:00:00Z') / 1000;
const record = {
  id: 'db5ede70-1be7-4d68-b212-c855203176ac',
  version: 1,
  issuedAt: '2028-02-01T05:59:00Z',
  fields: {
    title: 'Concert',
    status: 'scheduled',
    date: '2028-02-29',
    meet: '00:00',
    zone: 'Asia/Shanghai',
    place: 'Gate B',
    start: '00:30',
    bring: 'Water',
    notes: 'Private note: 4021',
  },
  notices: ['Access code: 4419'],
  dispatch: { custom: { 0: 'Secret edit' } },
};
const revise = (fields) => ({ ...record, fields: { ...record.fields, ...fields } });
const event = (fields = {}, minutes = 30) => calendarEvent(revise(fields), minutes, now);
const future = { ...revise({ date: '2092-02-29' }), version: 2 };

test('calendar copies meeting fields, keeps the show time separate and excludes private details', () => {
  const start = Date.parse('2028-02-28T16:00:00Z') / 1000;
  assert.deepEqual(event(), {
    ticketId: record.id, title: 'Concert', version: 1, place: 'Gate B', start, end: start + 3600,
    zone: 'Asia/Shanghai', minutes: 30, notes: 'Starts at: 00:30\nBring: Water',
  });
  const text = calendarFile(event(), now);
  assert.match(text, /DTSTAMP:20280201T060000Z\r\nDTSTART:20280228T160000Z\r\nDTEND:20280228T170000Z/);
  assert.match(text, /DESCRIPTION:Starts at: 00:30\\nBring: Water\r\n/);
  assert.doesNotMatch(text, /Private|4021|4419|Secret|notices|draft|dispatch|ATTENDEE|ORGANIZER/);
  for (const field of [{ title: 'Private: code' }, { place: 'Door code 9731' }, { bring: 'Phone: 555-222-1234' }])
    assert.throws(() => event(field), /private details/);
});

test('blank zone follows the device and named or fractional zones use the meeting date', () => {
  assert.equal(event({ zone: '' }).start, new Date(2028, 1, 29, 0, 0).getTime() / 1000);
  const zones = [
    ['UTC', '2028-02-29T00:00:00Z'],
    ['UTC+08:00', '2028-02-28T16:00:00Z'],
    ['asia/shanghai', '2028-02-28T16:00:00Z'],
    ['America/New_York', '2028-02-29T05:00:00Z'],
    ['UTC+0545', '2028-02-28T18:15:00Z'],
    ['Asia/Kathmandu', '2028-02-28T18:15:00Z'],
    ['GMT-03:30', '2028-02-29T03:30:00Z'],
    ['UTC+14:00', '2028-02-28T10:00:00Z'],
  ];
  for (const [zone, expected] of zones) assert.equal(event({ zone }).start, Date.parse(expected) / 1000, zone);
  for (const zone of ['UTC-14:01', 'GMT+09:60', 'CST', 'America/Missing', 'UTC+3.5'])
    assert.throws(() => event({ zone }), /time zone/, zone);
});

test('skipped or repeated local times require user intervention instead of a guessed instant', () => {
  const ny = (date, meet) => event({ date, meet, start: '', zone: 'America/New_York' });
  assert.throws(() => ny('2028-03-12', '02:30'), /does not exist/);
  assert.throws(() => ny('2028-11-05', '01:30'), /twice/);
  assert.equal(ny('2028-03-12', '03:15').start, Date.parse('2028-03-12T07:15:00Z') / 1000);
  assert.equal(ny('2028-11-05', '02:15').start, Date.parse('2028-11-05T07:15:00Z') / 1000);
});

test('drafts, cancelled, invalid, malformed and past records cannot be exported', () => {
  for (const update of [
    { issued: false }, { example: true }, { version: 0 }, { version: 1.5 },
    { id: 'fake\r\nATTENDEE:test' }, { id: '00000000-0000-0000-0000-000000000000' },
  ]) assert.throws(() => calendarEvent({ ...record, ...update }, 30, now), /valid ticket/);
  for (const fields of [
    { meet: '25:00' }, { date: '2029-02-29' }, { place: '' }, { title: '\nNew' }, { start: '##' },
    { meet: '18:20', start: '18:00' }, { bring: 'x\r\nBEGIN:VALARM' }, { status: null },
  ]) assert.throws(() => event(fields), /valid ticket/);
  assert.throws(() => event({ status: 'cancelled' }), /cancelled/);
  assert.throws(() => event({ date: '2027-12-25' }), /passed/);
  assert.throws(() => event({}, '30'), /valid reminder/);
  assert.throws(() => event({}, 90), /valid reminder/);
});

test('default alert shortens near the meeting and an expired selection is rechecked on click', async () => {
  const { start } = event();
  for (const [seconds, minutes] of [[1801, 30], [1800, 15], [900, 10], [600, 5], [300, 0], [1, 0]])
    assert.equal(suggestedReminder(record, start - seconds), minutes);
  assert.throws(() => suggestedReminder(record, start), /passed/);
  assert.throws(() => calendarEvent(record, 30, start - 1800), /shorter reminder/);
  const old = revise({ date: '2000-01-01' });
  await assert.rejects(saveCalendar(undefined, old, 30), /passed/);
});

test('calendar files have a stable UID and one display alert or none across revisions', () => {
  const revised = { ...revise({ meet: '00:15', place: 'New Gate' }), version: 2 };
  const previous = calendarFile(event(), now);
  const next = calendarFile(calendarEvent(revised, 30, now), now);
  assert.equal(previous.match(/UID:.*/)[0], next.match(/UID:.*/)[0]);
  assert.match(next, /SEQUENCE:2\r\n/);
  assert.match(next, /LOCATION:New Gate\r\n/);
  assert.match(revisionWarning, /duplicate/);
  assert.deepEqual(reminderOptions.map((o) => o.minutes), [-1, 0, 5, 10, 15, 30, 60, 120, 1440]);
  for (const { minutes } of reminderOptions) {
    const text = calendarFile(event({ start: '', bring: '' }, minutes), now);
    assert.equal(text.match(/BEGIN:VALARM/g)?.length ?? 0, minutes < 0 ? 0 : 1);
    if (minutes < 0) assert.doesNotMatch(text, /TRIGGER|DESCRIPTION|VALARM/);
    else {
      assert.ok(text.includes('ACTION:DISPLAY\r\n'));
      assert.ok(text.includes(minutes ? 'TRIGGER:-PT' + minutes + 'M\r\n' : 'TRIGGER:PT0S\r\n'));
    }
  }
});

test('RFC 5545 text escaping and UTF-8 folding survive emoji and long place names', () => {
  const title = 'Night, Moon; Path\\Road';
  const place = '\u5317\u95e8\u{1f319}'.repeat(36);
  const text = calendarFile(event({ title, place }), now);
  assert.ok(text.includes('SUMMARY:Night\\, Moon\\; Path\\\\Road\r\n'));
  assert.ok(text.replaceAll('\r\n ', '').includes('LOCATION:' + place + '\r\n'));
  assert.ok(text.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'));
  for (const line of text.split('\r\n')) {
    assert.ok(Buffer.byteLength(line) <= 75);
    assert.doesNotMatch(line, /[\r\n\ufffd]/);
  }
});

test('stock Cove reviews text, uses an allowed extension and makes the rename step explicit', async () => {
  const calls = [];
  const sdk = {
    supports: (method) => method === 'files.save',
    files: { save: async (options) => { calls.push(options); return { downloaded: true }; } },
  };
  const saved = await saveCalendar(sdk, future, 15);
  assert.ok(saved.downloaded && saved.rename);
  assert.match(saved.message, /Remove \.txt/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, 'Rendezvous-2092-02-29-v2.ics.txt');
  assert.match(calls[0].text, /TRIGGER:-PT15M\r\n/);
  assert.doesNotMatch(calls[0].text, /4021|4419|Secret/);
  sdk.files.save = async () => ({ downloaded: false });
  const cancelled = await saveCalendar(sdk, future, -1);
  assert.equal(cancelled.downloaded, false);
  assert.match(cancelled.message, /cancelled/);
  sdk.files.save = async () => { throw new Error('Internal host message'); };
  await assert.rejects(saveCalendar(sdk, future, 30), /Allow file saving/);
  await assert.rejects(saveCalendar({ supports: () => false }, future, 30), /Allow file saving/);
});
