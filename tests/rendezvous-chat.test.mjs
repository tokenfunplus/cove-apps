import assert from 'node:assert/strict';
import test from 'node:test';
import { createStore, ticketCard } from '../apps/cove/rendezvous/versions/0.6.3/package/store.js';

const records = Array.from({ length: 7 }, (_, i) => ({
  serial: 7 - i,
  id: 'event-' + i,
  version: 1,
  issuedAt: '2027-01-01T12:00:00Z',
  fields: JSON.stringify({
    title: 'Meeting ' + i,
    date: '2027-01-03',
    place: i ? 'Reception' : 'Door code 8032',
    meet: '18:00',
    hidden: 'Do not share this',
  }),
  notices: JSON.stringify(['Draft notice']),
}));

async function capture(limits, render) {
  let review;
  const sdk = {
    sql: {
      async migrate() {},
      async query(statement, [before]) {
        return records.filter((row) => row.serial < before);
      },
    },
    actions: {
      thumbnailLimits: limits,
      register(name, callback) {
        if (name === 'tickets.list') review = callback;
      },
    },
  };
  await createStore(sdk, render);
  return (await review()).items;
}

test('Chat keeps public ticket text when sharing previews and caps the combined data URLs', async () => {
  const limits = { maxBytes: 1024, maxSide: 256, totalURLBytes: 2048 };
  const rendered = [];
  const items = await capture(limits, async (record, bytes, side) => {
    rendered.push({ record, bytes, side });
    return 'data:image/webp;base64,' + Buffer.alloc(bytes).toString('base64');
  });
  assert.equal(items.length, 6);
  assert.deepEqual(
    rendered.map(({ record }) => record.id),
    ['event-1', 'event-2', 'event-3', 'event-4'],
  );
  assert.ok(rendered.every(({ side, bytes }) => side === limits.maxSide && bytes <= limits.maxBytes));
  assert.doesNotMatch(JSON.stringify(rendered), /8032|hidden|notices|Draft notice/);
  const previews = items.map((item) => item.thumbnail).filter(Boolean);
  assert.equal(previews.length, 4);
  assert.ok(previews.join('').length <= limits.totalURLBytes);
  assert.ok(items.every((item) => item.content.includes('Reception')));
});

test('No Chat previews are required when an older host, rendering error or oversize image prevents them', async () => {
  const plain = await capture(undefined, () => 'data:image/png;base64,AQID');
  assert.ok(plain.every((item) => !item.thumbnail));
  const fallback = await capture({ maxBytes: 3, maxSide: 256, totalURLBytes: 1024 }, (record) => {
    if (record.id === 'event-1') throw new Error('Image unavailable');
    if (record.id === 'event-2') return null;
    if (record.id === 'event-3') return 'data:image/png;base64,AQIDBA==';
    return 'https://example.invalid/image.png';
  });
  assert.deepEqual(fallback, plain);
});

test('an individual card exposes only its issued edition and survives missing image support', async () => {
  const record = {
    id: 'event-6', version: 3, fields: JSON.parse(records[1].fields),
    raw: 'Private raw text', notices: ['Draft notice'], recovery: { title: 'Private edit' },
  };
  const card = await ticketCard(record);
  assert.equal(card.label, 'Meeting 1');
  assert.match(card.content, /Ticket V3 .*event-6/);
  assert.doesNotMatch(JSON.stringify(card), /Private|Draft notice|hidden|Do not share/);
  await assert.rejects(ticketCard({ ...record, version: 0 }));
  await assert.rejects(ticketCard({ ...record, fields: JSON.parse(records[0].fields) }), { code: 'private' });
});
