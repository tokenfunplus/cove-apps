import assert from 'node:assert/strict';
import { test } from 'node:test';
import { atlas, simulate } from '../apps/cove/cloudworks/versions/1.0.0/package/climate.js';
import {
  example,
  groups,
  settingsPanel,
  archivePage,
  nameLabel,
  dossier,
} from '../apps/cove/cloudworks/versions/1.0.0/package/folio.js';
import { validate } from '../apps/cove/cloudworks/versions/1.0.0/package/memory.js';

test('Every field guide experiment can really be discovered and restored as a free-play pair', () => {
  assert.deepEqual(
    groups.flat(),
    Array.from({ length: 12 }, (_, i) => i),
  );
  for (const [h, entries] of groups.entries()) {
    for (const i of entries) {
      const run = example(i);
      assert.equal(run.m, -1);
      assert.equal(run.b.habitat, h);
      assert.equal(run.a.habitat, h);
      assert.notDeepEqual(run.a, run.b);
      assert.equal(run.pin, true);
      assert.equal(atlas[i].discover(run.b, simulate(run.b)), true);
      assert.deepEqual(validate(run).b, run.b);
    }
  }
});
test('Instrument scales, labels and saved names remain localized and safe across chapters', () => {
  const title = '<img onerror="foo">&';
  for (const lang of ['en', 'zh', 'ja', 'ko']) {
    for (const h of [0, 1, 2, 3]) {
      const run = example(groups[h][0]);
      const section = archivePage(h, lang, new Set(), []);
      const sample =
        nameLabel(run.b, lang, title) + dossier({ title, state: run, created: Date.UTC(2025, 1, 1) }, lang);
      assert.ok(section.includes('island' + h + '.webp'));
      assert.equal((section.match(/<details/g) || []).length, groups[h].length);
      assert.ok(!sample.includes(title));
      assert.match(sample, /&lt;img/);
      assert.ok(sample.includes('island' + h + '.webp'));
      const levels = settingsPanel({ lang, mute: false, music: 0, fx: 100, reduce: true, big: true }, false);
      assert.match(levels, /rotate\(-56deg\)/);
      assert.match(levels, /rotate\(56(\.0+1[0-9]*)?deg\)/);
      assert.doesNotMatch(sample + section + levels, /undefined|NaN|openTrial|systemMotion/);
    }
  }
});
