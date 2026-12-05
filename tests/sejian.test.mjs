import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access } from 'node:fs/promises';
import {
  catalogue,
  byName,
  groups,
  search,
  measure,
  ink,
  artFor,
  nearest,
  recommend,
  modelSelection,
  snapItem,
  familyItem,
  decodeSnapshot,
} from '../apps/cove/sejian/versions/1.2.2/package/palette.js';

test('Sejian retains every reference name, value, family and source order', async () => {
  const swatches = catalogue.map((c) => [c.group, c.id, c.name, c.hex].join('|')).join('\n');
  assert.equal(
    createHash('sha256').update(swatches).digest('hex'),
    '066d95a02f2685609ecc8ded794f97641148b02666527dc2ff022362b8a4bf4c',
  );
  assert.deepEqual(
    groups.map((g) => catalogue.filter((c) => c.group === g).length),
    [28, 28, 32, 25, 6, 7, 14, 15, 6],
  );
  assert.equal(catalogue.length, 161);
  const assets = new Set(catalogue.map((c) => artFor(c).file));
  assert.equal(assets.size, 18);
  await Promise.all(
    [...assets].map((file) =>
      access(
        new URL(
          '../apps/cove/sejian/versions/1.2.2/package/assets/' + file + '.webp',
          import.meta.url,
        ),
      ),
    ),
  );
});
test('Ink remains readable on the exact published sRGB samples', () => {
  for (const c of catalogue) {
    const foreground = measure(ink(c)).Y;
    const contrast = (Math.max(foreground, c.Y) + 0.05) / (Math.min(foreground, c.Y) + 0.05);
    assert.ok(contrast >= 4.5, c.name + ' ' + contrast);
  }
});
test('Search preserves catalogue identity across pinyin, HEX and craft names', () => {
  for (const q of ['竹青', 'zh u qing', 'zhúqīng', '#789262', '789262'])
    assert.ok(search(q).includes(byName.get('竹青')), q);
  assert.ok(search('青花瓷').includes(byName.get('群青')));
  const c = byName.get('竹青'),
    rows = nearest(c);
  assert.equal(rows.length, 6);
  const distances = rows.map((x) => (x.L - c.L) ** 2 + (x.a - c.a) ** 2 + (x.b - c.b) ** 2);
  assert.ok(rows.every((x) => x.hex !== c.hex));
  assert.deepEqual(
    distances,
    [...distances].sort((a, b) => a - b),
  );
});
test('Design briefs distinguish palette roles, cool muted greens, and material names', () => {
  const tea = recommend('春茶包装，偏灰的浅青绿，不要发黄');
  assert.equal(tea.length, 3);
  assert.equal(new Set(tea.map((r) => r.reason)).size, 3);
  assert.ok(tea.every(({ color: c }) => c.C < 0.09 && c.h > 135 && c.h < 200 && c.L > 0.72));
  assert.ok(recommend('深一点的红色').every(({ color: c }) => c.group === '红'));
  assert.ok(recommend('紫砂').every(({ color: c }) => artFor(c).file === 'clay-pot'));
  assert.deepEqual(
    recommend('#9D2933').map((r) => r.color.name),
    ['胭脂'],
  );
  assert.deepEqual(recommend(''), []);
});
test('AI selects numbered candidates and the app supplies the names and values', () => {
  const candidates = ['水色', '水绿', '艾绿'].map((name) => byName.get(name));
  const results = modelSelection('[1,3]', candidates);
  assert.deepEqual(
    results.map((r) => r.color),
    [candidates[0], candidates[2]],
  );
  assert.ok(results.every((r) => r.reason));
  for (const bad of [
    '[]',
    '[0]',
    '[4]',
    '[1,1]',
    '[1,2,3,4]',
    '[{"name":"杜撰"}]',
    '[1.1]',
    '[2] unrelated',
  ]) {
    assert.throws(() => modelSelection(bad, candidates));
  }
});

test('Reviewed records remain readable as text and render entirely from the saved snapshot', () => {
  const color = byName.get('蟹壳青'),
    sample = snapItem(color, '用于分区底纹。');
  assert.match(sample.content, /蟹壳青 #BBCDC5\n用于分区底纹。/);
  assert.ok(sample.content.endsWith('Oklab lightness (0–100): ' + (100 * color.L).toFixed(2)));
  const family = familyItem(color.group);
  const rows = decodeSnapshot({ items: [sample, family] });
  assert.equal(rows.length, catalogue.filter((x) => x.group === color.group).length);
  assert.deepEqual(rows[0], {
    name: color.name,
    hex: color.hex,
    group: color.group,
    reason: '用于分区底纹。',
  });
  const historical = {
    label: '历史样张',
    detail: '水系 · #123456',
    content: '历史样张 #123456\n旧版记录',
  };
  assert.equal(decodeSnapshot({ items: [historical] })[0].hex, '#123456');
  assert.deepEqual(decodeSnapshot({ items: [{ label: '错误', content: '错误 #XYZ' }] }), []);
});
