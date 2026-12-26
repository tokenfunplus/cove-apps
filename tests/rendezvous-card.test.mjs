import assert from 'node:assert/strict';
import test from 'node:test';
import { cardImage } from '../apps/cove/rendezvous/versions/0.6.3/package/chat-card.js';

const event = {
  id: 'evt-321abc',
  version: 4,
  fields: {
    title: '\u590f\u591c\u97f3\u4e50\u4f1a',
    template: 'live',
    date: '2027-08-09',
    meet: '19:20',
    place: '\u5317\u95e8',
    start: '20:00',
    bring: 'Student ID',
  },
  notices: ['Do not include the original conversation'],
};

// Record what is printed without adding a browser dependency to the Node suite.
function printer(t) {
  const text = [];
  const ctx = {
    measureText(label) {
      return { width: label.length * 7, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 };
    },
    fillText(label) { text.push(label); },
    createLinearGradient() { return { addColorStop() {} }; },
    clip() {}, scale() {}, fill() {}, fillRect() {}, save() {}, drawImage() {}, restore() {},
  };
  const canvas = {
    getContext: () => ctx,
    toDataURL: (_, quality) => 'data:image/webp;base64,' + Buffer.alloc(Math.floor(quality * 1000)).toString('base64'),
  };
  const mocks = {
    Image: class {
      naturalWidth = 1774;
      naturalHeight = 887;
      async decode() {}
    },
    Path2D: class { rect() {} moveTo() {} arc() {} },
    document: { fonts: { async load() {} }, createElement: () => canvas },
  };
  for (const [key, value] of Object.entries(mocks)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  return { canvas, text };
}

test('The landscape card prints only the public schedule and respects both image limits', async (t) => {
  const { text, canvas } = printer(t);
  const url = await cardImage(event, 800, 700);
  assert.match(url, /^data:image\/webp;base64,/);
  assert.ok(Buffer.from(url.split(',')[1], 'base64').length <= 800);
  assert.deepEqual([canvas.width, canvas.height], [700, 300]);
  for (const field of [event.fields.title, event.fields.place, '19:20', '2027-08-09', 'Starts 20:00', 'Bring Student ID']) {
    assert.ok(text.includes(field));
  }
  assert.match(text.join('\n'), /321ABC .*V4/);
  assert.ok(!text.includes(event.notices[0]));
  assert.equal(await cardImage(event, 10, 840), null);
});

test('Cancellation replaces the schedule and clipped labels leave the saved fields intact', async (t) => {
  const { text } = printer(t);
  const title = 'LONG EVENT '.repeat(12);
  const fields = Object.freeze({ ...event.fields, status: 'cancelled', title });
  assert.ok(await cardImage({ ...event, fields }, 163840, 2560));
  assert.ok(text.includes('CANCELLED') && text.some((label) => label.endsWith('\u2026')));
  assert.doesNotMatch(text.join('\n'), /19:20|20:00|Student ID/);
  assert.equal(fields.title, title);
});
