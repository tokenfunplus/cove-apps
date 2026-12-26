import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanNotice, privateFields } from '../apps/cove/rendezvous/versions/0.6.3/package/privacy.js';
test('private notes are separated before extraction even after an item in a packing list', () => {
  const bring = '\u8bb0\u5f97\u5e26\u5b66\u751f\u8bc1';
  for (const [text, expected] of [
    [bring + '\uff0c\u79c1\u4eba\u5907\u6ce8\uff1a\u95e8\u7981\u7801 4321\u3002', bring],
    ['Bring water, private note: code 3000.', 'Bring water'],
    [
      'Bring ID. Do not forward: phone 123-456-7890.\nMeet at East Gate',
      'Bring ID. \nMeet at East Gate'.replace('. ', '.'),
    ],
    ['Bring water, password: abc, def, ghi', 'Bring water'],
    ['Private note:\nmy address\nMeet at 10:00', 'Meet at 10:00'],
  ])
    assert.deepEqual(cleanNotice(text), { text: expected, removed: true });
});
test('credential labels, phone numbers and identity numbers are blocked from public fields', () => {
  for (const text of [
    '\u8fdb\u95e8\u5bc6\u7801 4321',
    '\u8eab\u4efd\u8bc1\u53f7\uff1a12345678901012345X',
    '\u624b\u673a\u53f7 138 1111 2222',
    'Door code 1234',
    'Private-note: code 123',
    'Access: 3435',
    'PIN number 4938',
    'Private note: do not print',
    'Passcode 4321',
    'Account number: 123456',
    'phone 415-555-0100',
    'test@example.com',
    'ID A123456',
    'Gate PIN 1234',
    '+1 (415) 555-0100',
    'p\u200bassword:abc',
  ]) {
    assert.deepEqual(privateFields({ title: 'Friday', bring: text, place: text }), ['bring', 'place'], text);
    assert.deepEqual(cleanNotice(text), { text: '', removed: true });
  }
});
test('normal notices and packing lists retain exactly the original characters', () => {
  for (const text of [
    'Bring water, passport, ID and student ID.',
    'Gate 3, Friday, 2027-06-14 19:00 UTC+08:00',
    '\u5e26\u4e0a\u5b66\u751f\u8bc1\u3001\u8eab\u4efd\u8bc1\u548c\u624b\u673a',
    'Bridge Club, private room 213',
    'Bring ID badge',
    '\tMeet at 10:00\nBring your boarding pass.\n',
  ]) {
    assert.deepEqual(cleanNotice(text), { text, removed: false });
    assert.deepEqual(privateFields({ bring: text }), []);
  }
});
