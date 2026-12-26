import assert from 'node:assert/strict';
import test from 'node:test';
import { joinScanLines, suggestedArtwork } from '../apps/cove/rendezvous/versions/0.6.3/package/scan.js';
import { parseNotices } from '../apps/cove/rendezvous/versions/0.6.3/package/notices.js';
import { cleanNotice } from '../apps/cove/rendezvous/versions/0.6.3/package/privacy.js';

test('a soft wrap before a museum gate retains the full meeting point', () => {
  const raw =
    '\u535a\u7269\u9986\u7279\u522b\u5c55\u89c8\uff0c\u660e\u5929\u4e0a\u5348\u5341\u70b9\u5728\u535a\u7269\u9986\n\u5357\u95e8\u96c6\u5408\uff0c\u5341\u70b9\u534a\u5f00\u59cb\uff0c\u8bb0\u5f97\u5e26\u5b66\u751f\u8bc1\u3002';
  const scan = joinScanLines(raw);
  assert.equal(scan, raw.replace('\n', ''));
  const { fields } = parseNotices(scan);
  assert.equal(fields.place, '\u535a\u7269\u9986\u5357\u95e8');
  assert.equal(fields.meet, '10:00');
  assert.equal(fields.start, '10:30');
});

test('a wrapped English invitation retains the venue and packing list', () => {
  const raw = 'Book Club, June 14 2027. Meet at the\nlibrary north entrance at 7:30 PM. Bring\nyour ID.';
  const scan = joinScanLines(raw);
  assert.equal(scan, raw.replaceAll('\n', ' '));
  const { fields, warnings } = parseNotices(scan);
  assert.equal(fields.place, 'the library north entrance');
  assert.equal(fields.meet, '19:30');
  assert.equal(fields.bring, 'your ID');
  assert.deepEqual(warnings, []);
  assert.equal(
    joinScanLines('Meet at \r\n  North Gate.\r\nBring\r\nyour badge.'),
    'Meet at North Gate.\r\nBring your badge.',
  );
});

test('scans keep separate chat messages, paragraphs and complete fields intact', () => {
  for (const raw of [
    '',
    '  ',
    'Meet at East Gate\nWest Gate instead.',
    'Bring\nSam: your ID.',
    'Bring\n[18:22] your ID.',
    'Bring\n\nyour ID.',
    'Meet at\nMeet at West Gate at 7:30 PM.',
    'Meet at\nI prefer West Gate.',
    'Summer Concert\nJune 14, 2027\nMeet at West Gate at 7:00 PM\nShow starts at 7:30 PM',
    '\u5728\u4e1c\u95e8\n\u5357\u95e8\u96c6\u5408',
    '\u5728\u535a\u7269\u9986\n\u674e\u59d0\uff1a\u5357\u95e8\u96c6\u5408',
    '\u6211\u5728\u535a\u7269\u9986\n\u5357\u95e8\u96c6\u5408',
  ])
    assert.equal(joinScanLines(raw), raw);
});

test('joining scanned text never folds a sensitive line into a public field', () => {
  for (const raw of [
    'Private note: Meet at the\nWest Gate.',
    'Bring\nyour ID. Door code 4321.',
    'Meet at\nWest Gate. Private note: room 10',
    '\u79c1\u4eba\u5907\u6ce8\uff1a\u5728\u535a\u7269\u9986\n\u5357\u95e8\u96c6\u5408',
  ]) {
    assert.equal(joinScanLines(raw), raw);
    assert.equal(cleanNotice(joinScanLines(raw)).removed, true);
  }
});

test('a group header, timestamp and sender must not override meeting changes', () => {
  const zh = '\u540c\u57ce\u770b\u6f14\u51fa (6)\n10:36\n\u5c0f\u6797\n\u590f\u591c\u97f3\u4e50\u4f1a\uff0c\u660e\u665a\u4e03\u70b9\u5728\u4e1c\u95e8\u96c6\u5408\uff0c\n\u516b\u70b9\u5f00\u6f14\uff0c\u8bb0\u5f97\u5e26\u5b66\u751f\u8bc1\u3002\n\u6536\u5230\uff01\n\u5c0f\u6797\n\u96c6\u5408\u63a8\u8fdf20\u5206\u949f\uff0c\u6539\u5728\u5317\u95e8\u96c6\u5408\uff0c\n\u6f14\u51fa\u65f6\u95f4\u4e0d\u53d8\u3002\n\u79c1\u4eba\u5907\u6ce8\uff1a\u8fdb\u95e8\u5bc6\u78014021\u3002';
  const {fields, warnings} = parseNotices(joinScanLines(zh));
  assert.equal(fields.title, '\u590f\u591c\u97f3\u4e50\u4f1a');
  assert.equal(fields.meet, '19:20');
  assert.equal(fields.place, '\u5317\u95e8');
  assert.equal(fields.start, '20:00');
  assert.equal(fields.bring, '\u5b66\u751f\u8bc1');
  assert.equal(suggestedArtwork(fields.title), 'live');
  assert.doesNotMatch(JSON.stringify(fields), /4021|10:36/);
  assert.deepEqual(warnings, []);
  const en = 'Weekend plans (5)\n11:32\nEvan\nHarbor Picnic, June 14, 2027. Meet\nat East Gate at 18:40. Bring water.\nGreat!\n11:45\nEvan\nMeet 20 min later at North Gate.\nMina\nPrivate note: door code 4021.';
  const picnic = parseNotices(joinScanLines(en));
  assert.equal(picnic.fields.title, 'Harbor Picnic');
  assert.equal(picnic.fields.meet, '19:00');
  assert.equal(picnic.fields.place, 'North Gate');
  assert.equal(suggestedArtwork(picnic.fields.title), 'social');
  assert.deepEqual(picnic.warnings, []);
});

test('standalone event times and ambiguous names remain available for review', () => {
  for (const text of ['Museum visit\n10:36\nAlan\nMeet at the gate', 'Club (6)\n17:45\nMeet us at the library', '10:36\nTomorrow\nMeet at Gate A']) {
    assert.equal(joinScanLines(text), text);
  }
});
