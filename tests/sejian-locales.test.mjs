import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  catalogue,
  recommend,
  search,
  decodeSnapshot,
  snapItem,
  familyItem,
} from '../apps/cove/sejian/versions/1.2.2/package/palette.js';
import { messages, traditionalNames } from '../apps/cove/sejian/versions/1.2.2/package/messages.js';
import { glosses } from '../apps/cove/sejian/versions/1.2.2/package/glosses.js';
import {
  setLanguage,
  t,
  translatedReason,
  languageNames,
} from '../apps/cove/sejian/versions/1.2.2/package/locale.js';

test('All five interfaces cover every message and the spring tea brief consistently', () => {
  assert.equal(t('board'), 'Palette');
  const expected = ['青白', '艾绿', '蟹壳青'];
  for (const locale of Object.keys(languageNames)) {
    assert.deepEqual(Object.keys(messages[locale]).sort(), Object.keys(messages.en).sort());
    setLanguage(locale);
    const picks = recommend(t('tea'));
    assert.deepEqual(
      picks.map((item) => item.color.name),
      expected,
    );
    assert.equal(translatedReason(picks[0].reason), messages[locale].lightest);
  }
  setLanguage('en');
});
test('Every original color can be found by its English gloss and both Chinese scripts', () => {
  for (const color of catalogue) {
    assert.ok(glosses[color.name]);
    assert.equal(search(glosses[color.name])[0].name, color.name);
    assert.ok(search(traditionalNames[color.name]).includes(color));
  }
  assert.ok(search('céladon').length);
  assert.ok(search('青磁').length);
});
test('Translated category titles and original 1.0 snapshots both decode', () => {
  const g = '绿',
    oldFamily = familyItem(g);
  const snapshotSize = catalogue.filter((c) => c.group === g).length;
  for (const locale of Object.keys(languageNames)) {
    setLanguage(locale);
    const localized = { ...oldFamily, label: t('familyTitle', { group: t(g) }), detail: locale };
    const rows = decodeSnapshot({ items: [localized] });
    assert.equal(rows.length, snapshotSize);
    assert.ok(rows.every((r) => r.group === g));
  }
  const captured = snapItem(catalogue[0], 'Frozen note');
  assert.equal(decodeSnapshot({ items: [captured] })[0].reason, 'Frozen note');
  setLanguage('en');
});
