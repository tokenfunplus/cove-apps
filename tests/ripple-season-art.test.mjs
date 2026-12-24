import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const root = new URL('../apps/cove/ripple/versions/1.1.0/package/', import.meta.url);
const source = (name) => readFileSync(new URL(name + '.js', root), 'utf8');

// Record the actual supplied clip paths. A reference comparison catches a guide
// that accidentally falls back to a classic silhouette during an edition dip.
class Path2D {
  constructor(path) {
    this.parts = [path];
  }
  addPath(path, matrix) {
    this.parts.push([path, matrix]);
  }
}
for (const key of [
  'arc',
  'ellipse',
  'roundRect',
  'moveTo',
  'lineTo',
  'rect',
  'closePath',
  'bezierCurveTo',
  'quadraticCurveTo',
])
  Path2D.prototype[key] = function (...coords) {
    assert.ok(coords.flat().every(Number.isFinite), key);
    this.parts.push([key, ...coords]);
  };
class DOMMatrix {
  translate(x, y) {
    this.origin = [x, y];
    return this;
  }
  scale(s) {
    this.factor = s;
    return this;
  }
}

function recordingContext() {
  const masks = [],
    strokes = [],
    colors = [],
    images = [];
  const gradient = () => ({
    addColorStop(_stop, color) {
      colors.push(color);
    },
  });
  return {
    masks,
    strokes,
    colors,
    images,
    globalAlpha: 1,
    canvas: { width: 1000, height: 1400 },
    save() {},
    restore() {},
    scale() {},
    rotate() {},
    translate() {},
    resetTransform() {},
    getTransform() {
      return { a: 1, b: 0 };
    },
    clip(path, rule) {
      if (path) masks.push({ path, rule });
    },
    stroke(path) {
      if (path) strokes.push(path);
    },
    drawImage(image) {
      images.push(image);
    },
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    beginPath() {},
    rect() {},
    clearRect() {},
    fill() {},
    fillRect() {},
    fillText() {},
    moveTo() {},
    lineTo() {},
    isPointInPath() {
      return true;
    },
  };
}

const window = {};
runInNewContext(source('objects'), { window, Path2D, DOMMatrix });
const { RippleArt } = window;
const paper = { width: 64, height: 64 };

for (const kind of ['fan', 'lantern', 'pin', 'bookmark', 'case']) {
  test(`Each seasonal ${kind} uses a single mask for dipping and printing`, () => {
    const finishes = new Set();
    let previous;
    for (const season of [undefined, 0, 5, 6, 11, 12, 17, 18, 23]) {
      const print = recordingContext();
      RippleArt.draw(print, kind, paper, 'LU', 0.12, season);
      assert.equal(print.images.length, 1);
      assert.equal(print.images[0], paper);
      const face = print.masks[0].path;
      const guide = recordingContext();
      RippleArt.clip(guide, kind, 335, 451, 530, season);
      RippleArt.guide(guide, kind, 335, 451, 530, season);
      const { path, rule } = guide.masks[0];
      assert.equal(rule, 'evenodd');
      assert.equal(print.masks[0].rule, rule);
      assert.deepEqual(guide.strokes[0], path);
      const [actual, matrix] = path.parts[1];
      assert.equal(actual, face);
      assert.deepEqual(matrix.origin, [335, 451]);
      assert.equal(matrix.factor, 0.53);
      const finish = JSON.stringify(print.colors);
      if (season % 6 === 5) {
        assert.equal(face, previous.face);
        assert.equal(finish, previous.finish);
      } else if (previous && kind !== 'case') assert.notEqual(face, previous.face);
      finishes.add(finish);
      previous = { face, finish };
    }
    assert.equal(finishes.size, 5);
    const blank = recordingContext();
    RippleArt.draw(blank, kind, null, 'LU', 0, 0);
    assert.equal(blank.images.length, 0);
  });
}

test('Twin prints, single views, and the wet guide pass the same term to the renderer', () => {
  const terms = [];
  const mock = {
    draw(_g, _kind, _pat, _name, _light, term) {
      terms.push(term);
    },
    clip(_g, _kind, _x, _y, _size, term) {
      terms.push(term);
    },
    guide(_g, _kind, _x, _y, _size, term) {
      terms.push(term);
    },
  };
  const { window } = loadPrint(mock);
  const g = recordingContext();
  const canvas = { getContext: () => g, width: 1400, height: 1000 };
  const work = { kind: 'fan', season: 0, stamps: ['LU', 'WEI'] };
  const pattern = { light: 0, cache: paper };
  const { compose, guide } = window.RipplePrint;
  for (const view of ['both', 'left', 'right']) compose(canvas, work, [pattern, pattern], view);
  guide(g, 'fan', { x: 300, y: 300, size: 500 }, 0.6, 0, paper, 0);
  assert.deepEqual(terms, [0, 0, 0, 0, 0, 0]);
  compose(canvas, { ...work, season: undefined }, [pattern], 'one');
  assert.equal(terms.at(-1), undefined);
});

function loadPrint(art) {
  const document = {
    createElement() {
      const c = {};
      c.getContext = () => ({
        createImageData(w, h) {
          return { data: new Uint8ClampedArray(4 * w * h) };
        },
        putImageData(image) {
          c.pixels = Buffer.from(image.data);
        },
      });
      return c;
    },
  };
  const context = { window: {}, document, RippleArt: art };
  runInNewContext(source('print'), context);
  return context;
}

test('Foil has repeatable highlights, while the nonmetallic pigment stays intact', () => {
  const { transfer } = loadPrint().window.RipplePrint;
  const bath = { w: 64, h: 64, palette: -2, colors: ['#002733', '#d2a151'] };
  const dip = { x: 32, y: 32, size: 60, turns: Array(101).fill(0) };
  const ink = new Uint8ClampedArray(64 * 64 * 4);
  for (let p = 0; p < ink.length; p += 4) ink.set([0, 39, 51, 255], p);
  const plain = transfer(null, dip, bath, 64, ink);
  assert.ok(plain.dest.pixels.equals(Buffer.from(ink)));
  assert.ok(plain.metal.pixels.every((x) => x === 0));
  for (let p = 0; p < ink.length; p += 4) ink.set([210, 161, 81, 255], p);
  const first = transfer(null, dip, bath, 64, ink),
    second = transfer(null, dip, bath, 64, ink);
  assert.ok(first.dest.pixels.equals(second.dest.pixels));
  assert.ok(first.metal.pixels.equals(second.metal.pixels));
  assert.ok(new Set(first.metal.pixels.filter((_, i) => i % 4 === 3)).size > 100);
});
