import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appStrings } from '../../apps/cove/fluff-factory/versions/0.9.0/package/app-strings.js';
import { careStrings } from '../../apps/cove/fluff-factory/versions/0.9.0/package/care-strings.js';
import { craneStrings } from '../../apps/cove/fluff-factory/versions/0.9.0/package/crane-strings.js';
import { editorStrings } from '../../apps/cove/fluff-factory/versions/0.9.0/package/editor-strings.js';
import { uiStrings } from '../../apps/cove/fluff-factory/versions/0.9.0/package/ui-strings.js';
import { language, onLanguage, personality, setLanguage, t } from '../../apps/cove/fluff-factory/versions/0.9.0/package/i18n.js';
import { printCopy } from '../../apps/cove/fluff-factory/versions/0.9.0/package/print-copy.js';
import { personalities } from '../../apps/cove/fluff-factory/versions/0.9.0/package/registry.js';
import { packShelf, readShelf } from '../../apps/cove/fluff-factory/versions/0.9.0/package/shelf.js';

const codes = ['en', 'zh', 'ja', 'ko'];

test('the app starts in English, including for an old or unknown saved preference', () => {
  assert.equal(language, 'en');
  const recorded = [];
  const unbind = onLanguage((code) => recorded.push(code));
  const old = { name: 'Mint', stuffing: 80 };
  for (const preference of [old.language, 'fr', 'ko', 'ja', 'zh', 'en']) {
    setLanguage(preference);
    const data = packShelf(readShelf(old).toys, 0, false, language);
    assert.equal(data.language, language);
    assert.equal(readShelf(data).toys[0].name, old.name);
  }
  unbind();
  setLanguage('en');
  assert.deepEqual(recorded, ['en', 'en', 'ko', 'ja', 'zh', 'en']);
  assert.equal(t('Draw a plush'), 'Draw a plush');
  assert.equal(printCopy().title, printCopy('en').title);
});

test('translations cover the labels, all three locales and every replacement field', () => {
  const keys = new Set();
  const slots = (s) => (s.match(/\{\w+\}/g) || []).sort();
  for (const table of [appStrings, uiStrings, editorStrings, careStrings, craneStrings]) {
    for (const [key, row] of Object.entries(table)) {
      assert.ok(!keys.has(key), 'duplicate key: ' + key);
      keys.add(key);
      assert.equal(row.length, codes.length - 1, key);
      for (const copy of row) {
        assert.ok(copy.trim(), key);
        assert.deepEqual(slots(copy), slots(key), key);
      }
    }
  }
  const html = readFileSync(new URL('../../apps/cove/fluff-factory/versions/0.9.0/package/index.html', import.meta.url), 'utf8');
  const labels = [...html.matchAll(/(?:aria-label|placeholder|title|alt)="([^"]+)"/g)].map((m) => m[1]);
  const body = html.replace(/<(option|script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '');
  labels.push(...body.split(/<[^>]+>/).map((x) => x.trim().replace(/\s+/g, ' ')));
  for (const label of labels) {
    if (!/[a-zA-Z]/.test(label) || ['EN', 'English', 'Puff', 'Mochi'].includes(label)) continue;
    assert.ok(keys.has(label), 'missing translation: ' + label);
  }
});

test('names stay literal and printing in another language leaves the app unchanged', () => {
  const name = 'Mint {name} $& \u3046\u3055\u304e';
  const noteCount = personalities.length;
  for (const code of codes) {
    setLanguage(code);
    assert.ok(t('Rename {name}', { name }).includes(name));
    assert.equal(new Set(personalities.map((_, i) => personality(i))).size, noteCount);
    for (const cardLanguage of codes) {
      const copy = printCopy(cardLanguage);
      assert.equal(new Set(copy.notes).size, noteCount);
      assert.equal(personality(0, cardLanguage) === personalities[0], cardLanguage === 'en');
      assert.equal(language, code);
    }
  }
  setLanguage('en');
});
