import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('../apps/cove/ripple/versions/1.1.0/package/', import.meta.url);
const source = (name) => readFileSync(new URL(name, root), 'utf8');
const window = {
  RippleArt: {
    clip(ctx, kind, x, y, size, season) {
      ctx.kind = kind;
      ctx.season = season;
    },
  },
};
const document = {
  createElement(tag) {
    assert.equal(tag, 'canvas');
    return {
      getContext() {
        return {
          drawImage(dest) {
            this.dest = dest;
          },
          getImageData(x, y, w, h) {
            assert.ok(w <= 96 && h <= 96);
            const data = new Uint8ClampedArray(w * h * 4);
            for (let j = 0; j < h; j++) {
              for (let i = 0; i < w; i++) {
                const u = (i + 0.5) / w - 0.5,
                  v = (j + 0.5) / h - 0.5;
                if (this.kind === 'bookmark' ? Math.abs(u) > 0.16 : Math.hypot(u, v) > 0.5) continue;
                data.set([...this.dest(u, v, this.season), 255], (j * w + i) * 4);
              }
            }
            return { data };
          },
        };
      },
    };
  },
};
runInNewContext(source('impressions.js'), { window, document });
const { describe, serialFor } = window.RippleImpressions;
const work = {
  kind: 'fan',
  id: 'sample-1',
  title: 'A personal title',
  created: 1738346400000,
  bath: { colors: ['#18385d', '#8bb8c8', '#d6b067'] },
  stamps: ['AB', ''],
  pair: false,
};
const blue = [24, 56, 93],
  red = [175, 32, 16],
  gold = [222, 165, 54],
  white = [252, 249, 239];
const stripes = (f) => ({ dest: (x, y) => (Math.cos(32 * f(x, y)) < 0 ? white : blue) });
const horizontal = stripes((x, y) => y);
const vertical = stripes((x) => x);
const rising = stripes((x, y) => x + y);
const falling = stripes((x, y) => x - y);
const rings = stripes(Math.hypot);
const flat = (color) => ({ dest: () => color });

test('Impressions use the visible paint rather than the starting palette or title', () => {
  const original = structuredClone(work);
  const indigo = describe(work, [flat(blue)], 0);
  const scarlet = describe(work, [flat(red)], 0);
  assert.match(indigo.motif, /Indigo/);
  assert.match(scarlet.motif, /Vermilion/);
  assert.match(describe(work, [flat(gold)], 0).motif, /Gold/);
  assert.notEqual(indigo.title, scarlet.title);
  assert.notEqual(indigo.verse, scarlet.verse);
  assert.equal(indigo.bond, '');
  assert.deepEqual(work, original);
  assert.deepEqual(indigo, describe({ ...work, title: 'Retitled' }, [flat(blue)], 0));
  assert.deepEqual(indigo, describe(work, [], 0));
});

test('The inscription distinguishes direction, curls and a flat field in the same colors', () => {
  const impressions = [horizontal, vertical, rising, falling, rings, flat(blue)].map((pattern) =>
    describe(work, [pattern], 0),
  );
  assert.match(impressions[0].motif, /Waves/);
  assert.match(impressions[1].motif, /Strands/);
  assert.match(impressions[4].motif, /Rings/);
  for (const field of ['title', 'verse', 'motif']) {
    assert.equal(new Set(impressions.map((i) => i[field])).size, impressions.length);
  }
});

test('Changing only pigment accents and spacing varies both languages within a single motif', () => {
  const jade = [7, 68, 69];
  const results = [];
  for (const accent of [white, gold, blue, red]) {
    for (const frequency of [14, 22, 32, 44]) {
      const stripe = { dest: (x, y) => (Math.cos(frequency * (x - y)) < 0.44 ? jade : accent) };
      results.push([describe(work, [stripe], 0), describe(work, [stripe], 1)]);
    }
  }
  for (const lang of [0, 1]) {
    const samples = results.map((row) => row[lang]);
    assert.equal(new Set(samples.map((s) => s.motif)).size, 1);
    assert.equal(new Set(samples.map((s) => s.serial)).size, 1);
    assert.ok(new Set(samples.map((s) => s.title)).size >= 8);
    assert.ok(new Set(samples.map((s) => s.verse)).size >= 8);
  }
  const names = results.map(([, zh]) => zh.title);
  assert.equal(new Set(names.map((name) => name.slice(0, 2))).size, 4);
  assert.equal(new Set(names.map((name) => name.slice(2))).size, 4);
  for (const [en, zh] of results) {
    // One-to-one translations, even when a motif gets repeated.
    assert.equal(results.find((row) => row[0].title === en.title)[1].verse, zh.verse);
    assert.equal(results.find((row) => row[1].title === zh.title)[0].verse, en.verse);
  }
});

test('Gallery serials preserve existing IDs without influencing the generated name or verse', () => {
  assert.equal(serialFor('sample-1'), 'No. 18U6YZH');
  for (const lang of [0, 1]) {
    const first = describe(work, [falling], lang);
    const copy = describe({ ...work, id: 'copy-2', title: 'Changed' }, [falling], lang);
    assert.equal(copy.serial, serialFor('copy-2'));
    assert.notEqual(first.serial, copy.serial);
    assert.deepEqual({ ...copy, serial: first.serial }, { ...first });
    assert.deepEqual(describe(work, [falling], lang), first);
  }
});

test('Fine gold highlights change the inscription without displacing the dominant pigment', () => {
  const flecks = { dest: (x, y) => (Math.cos(31 * x) * Math.cos(31 * y) > 0.55 ? gold : blue) };
  const info = describe(work, [flecks], 0);
  assert.match(info.motif, /Indigo.*Gold/);
  assert.match(info.verse, /golden/);
});

test('Cropping to a bookmark excludes paint beyond the narrow printable surface', () => {
  // Equal chroma on both sides so only the visible area changes.
  const pattern = { dest: (x) => (Math.abs(x) < 0.17 ? red : [16, 32, 175]) };
  assert.match(describe(work, [pattern], 0).motif, /Indigo/);
  const bookmark = { ...work, kind: 'bookmark', season: 0 };
  assert.match(describe(bookmark, [pattern], 0).motif, /Vermilion/);
});

test('A serial follows the work across languages while a bond responds to both actual fans', () => {
  const pair = { ...work, pair: true };
  const english = describe(pair, [rising, falling], 0);
  const chinese = describe(pair, [rising, falling]);
  assert.deepEqual(Object.keys(english).sort(), ['bond', 'motif', 'serial', 'title', 'verse']);
  for (const field of ['bond', 'motif', 'title', 'verse']) {
    assert.match(chinese[field], /\p{Script=Han}/u);
    assert.match(english[field], /[a-z]/i);
    assert.doesNotMatch(chinese[field] + english[field], /[%\n]/);
  }
  assert.match(english.serial, /^No\. [0-9A-Z]{7}$/);
  assert.equal(chinese.serial, english.serial);
  assert.equal(chinese.serial, describe(work, [horizontal]).serial);
  assert.notEqual(chinese.serial, describe({ ...work, id: 'sample-2' }, [horizontal]).serial);
  assert.equal(chinese.bond, describe(pair, [falling, rising]).bond);
  assert.notEqual(chinese.bond, describe(pair, [rising, rising]).bond);
  assert.notEqual(chinese.bond, describe(pair, [falling, falling]).bond);
});

test('Both poster finishes preserve a custom title, the inscription and seasonal rendering', () => {
  const paints = [],
    texts = [];
  const g = {
    save() {},
    restore() {},
    fillRect() {},
    beginPath() {},
    arc() {},
    fill() {},
    stroke() {},
    drawImage() {},
    translate() {},
    setTransform() {},
    scale() {},
    createLinearGradient() {
      return { addColorStop() {} };
    },
    fillText(value) {
      texts.push(value);
    },
    measureText(value) {
      return { width: value.length * 48 };
    },
  };
  const RipplePrint = {
    object(...args) {
      paints.push(args.at(-1));
    },
  };
  const Recipe = { day: () => '2026-03-17' };
  runInNewContext(source('poster.js'), {
    window,
    RippleImpressions: window.RippleImpressions,
    RipplePrint,
    Recipe,
  });
  const poster = { width: 1440, height: 1920, getContext: () => g };
  const pair = { ...work, pair: true, season: 0 };
  const patterns = [rising, falling];
  const inscription = describe(pair, patterns, 0);
  for (const theme of ['paper', 'ink']) {
    texts.length = paints.length = 0;
    window.RipplePoster.draw(poster, pair, patterns, theme, 0);
    for (const line of [work.title, inscription.serial, inscription.verse])
      assert.ok(texts.includes(line));
    assert.ok(texts.some((line) => line.includes(inscription.bond)));
    assert.ok(texts.includes('2026 . 03 . 17'));
    assert.deepEqual(paints, [0, 0]);
  }
});
