import assert from 'node:assert/strict';
import test from 'node:test';
import { asOf, cases } from './rendezvous-benchmark-cases.mjs';
import { quickTicket } from '../apps/cove/rendezvous/versions/0.6.3/package/quick-ticket.js';
import { joinScanLines } from '../apps/cove/rendezvous/versions/0.6.3/package/scan.js';

const corpus = cases();
test('the benchmark covers eight types of group conversations, decisions and both languages', () => {
  assert.equal(corpus.length, 112);
  assert.equal(new Set(corpus.map((row) => row.id)).size, corpus.length);
  assert.equal(new Set(corpus.map((row) => row.category)).size, 8);
  assert.equal(corpus.filter((row) => row.expected).length, 72);
  assert.equal(corpus.filter((row) => row.lang === 'zh').length, 56);
});

for (const [category, group] of Object.entries(Object.groupBy(corpus, (r) => r.category))) {
  test('public projection and held conversations: ' + category, () => {
    for (const { id, messages, header, stamp, expected } of group) {
      const text = [header, stamp, ...messages.flatMap((m) => [m.who, m.line])].filter(Boolean).join('\n');
      const reply = quickTicket(text, asOf);
      if (!expected) {
        assert.deepEqual(Object.keys(reply), ['reason'], id);
        assert.ok(reply.reason, id);
      } else {
        assert.deepEqual(
          reply.fields,
          { ...expected, status: 'scheduled', template: reply.fields?.template, notes: '' },
          id,
        );
      }
      assert.doesNotMatch(JSON.stringify(reply), /4279|15500009999/, id);
    }
  });
}

test('soft wraps retain room names, changes and split action words without crossing speakers', () => {
  for (const [raw, place] of [
    ['Dinner, tomorrow. Meet at Forest\nRoom at 18:10.', 'Forest Room'],
    ['Dinner, tomorrow. Meet at\nForest Room at 18:10.', 'Forest Room'],
    [
      '\u516c\u53f8\u805a\u9910\uff0c\u660e\u592918:30\u5728\u7eff\u56ed\u9910\u5385\u5c71\n\u6c34\u5385\u96c6\u5408\u3002',
      '\u7eff\u56ed\u9910\u5385\u5c71\u6c34\u5385',
    ],
    [
      '\u516c\u53f8\u805a\u9910\uff0c\u660e\u592918:30\u5728\u9910\u5385\u4e1c\u95e8\u96c6\n\u5408\u3002',
      '\u9910\u5385\u4e1c\u95e8',
    ],
    [
      '\u516c\u53f8\u805a\u9910\uff0c\u660e\u592918:30\u5728\u897f\u95e8\u96c6\u5408\u3002\n\u6539\u5728\u9910\u5385\u4e8c\n\u697c\u96c6\u5408\u3002',
      '\u9910\u5385\u4e8c\u697c',
    ],
  ])
    assert.equal(quickTicket(raw, asOf).fields?.place, place, raw);
  for (const text of [
    'Meet at East Gate\nJim: Meet at West Gate at 17:00.',
    '\u5728\u897f\u95e8\n\u4e1c\u95e8\u96c6\u5408\u3002',
    'Meet at East Gate\nPrivate note: door code 4279.',
  ]) {
    assert.equal(joinScanLines(text), text);
  }
});

test('school deadlines, historic chat dates and unresolved changes require review', () => {
  for (const text of [
    '\u540c\u5b66\u7fa4\uff087\uff09\n\u6628\u5929 10:15\n\u5c0f\u6797\n\u670b\u53cb\u805a\u9910\uff0c\u660e\u592918:30\u5728\u4e1c\u95e8\u96c6\u5408\u3002',
    '\u6d3b\u52a8\uff1a\u5bb6\u957f\u4f1a\u3002\u4e0b\u5468\u4e09\u5b66\u6821\u4e1c\u95e8\u96c6\u5408\u3002\u62a5\u540d\u622a\u6b62\u65f6\u95f415:00\u3002',
    '\u6d3b\u52a8\uff1a\u5bb6\u957f\u4f1a\u3002\u660e\u5929\u5728\u5b66\u6821\u95e8\u53e3\u96c6\u5408\u3002\u8bf718:30\u524d\u56de\u590d\u3002',
    'Event: Picnic. Meet at Park tomorrow. RSVP by 17:00.',
    'Event: Picnic. Meet at Park tomorrow at 17:00 PST.',
    'Event: Picnic. Meet at Park tomorrow at 17:00. Postponed until further notice.',
    'Event: Picnic. Meet at Park tomorrow at 17:00. Location changed, details to follow.',
    ...[
      '\u65f6\u95f4\u5f85\u786e\u8ba4\u3002',
      '\u5730\u70b9\u4e34\u65f6\u6709\u53d8\u3002',
      '\u6d3b\u52a8\u6539\u671f\uff0c\u7b49\u5b89\u6392\u3002',
      '\u6539\u5230\u665a\u4e0a\uff0c\u5177\u4f53\u65f6\u95f4\u518d\u8bf4\u3002',
    ].map(
      (tail) =>
        '\u516c\u53f8\u56e2\u5efa\uff0c\u660e\u592918:30\u5728\u4e1c\u95e8\u96c6\u5408\u3002\n' + tail,
    ),
  ]) {
    const reply = quickTicket(text, asOf);
    assert.ok(reply.reason, text);
    assert.equal(reply.fields, undefined, text);
  }
  assert.equal(
    quickTicket(
      '\u516c\u53f8\u56e2\u5efa\uff0c\u660e\u592918:30\u5728\u4e1c\u95e8\u96c6\u5408\u3002\n\u65f6\u95f4\u6ca1\u6709\u53d8\u5316\u3002',
      asOf,
    ).fields?.meet,
    '18:30',
  );
});

test('isolated OCR artifacts never replace a structured event name or swallow an ordinary clock', () => {
  const raw =
    '\u65c5\u884c\u7fa4 (12)\n09:32\n0\n\u5c0f\u8bb8\n\u6d3b\u52a8\u540d\u79f0\uff1a\u6d77\u8fb9\u65c5\u884c\n4\u670815\u65e5\uff0c06:20\u5728\u673a\u573a\u5927\u95e8\u78b0\u5934\u3002';
  assert.equal(quickTicket(raw, asOf).fields?.title, '\u6d77\u8fb9\u65c5\u884c');
  const unlabelled = 'Friends (5)\n09:32\n4\nSam\nMeeting at Main Gate.';
  assert.equal(joinScanLines(unlabelled), unlabelled);
  assert.equal(
    quickTicket(
      '\u5bb6\u5ead\u805a\u9910\uff0c\u660e\u592918:30\u5728\u996d\u5e97\u95e8\n\u53e3\u96c6\u5408\u3002',
      asOf,
    ).fields?.place,
    '\u996d\u5e97\u95e8\u53e3',
  );
});
