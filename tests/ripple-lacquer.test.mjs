import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const path = new URL('../apps/cove/ripple/versions/1.1.0/package/lacquer.js', import.meta.url);
const window = {};
const document = {
  createElement(tag) {
    assert.equal(tag, 'canvas');
    const canvas = {};
    canvas.getContext = () => ({
      createImageData(width, height) {
        return { width, height, data: new Uint8ClampedArray(width * height * 4) };
      },
      putImageData(image) {
        canvas.pixels = Buffer.from(image.data);
        canvas.draws = (canvas.draws || 0) + 1;
      },
    });
    return canvas;
  },
};
runInNewContext(readFileSync(path, 'utf8'), { window, document, Math }, { filename: path.pathname });

const env = { window, Lacquer: window.Lacquer, performance, setTimeout };
runInNewContext(readFileSync(new URL('recipe.js', path), 'utf8'), env);

const jade = ['#074445', '#85ac94', '#f6ead5', '#bc381c', '#daaa55'];
const trio = ['#18385d', '#ffedde', '#d6b067'];
const make = (seed = 45, colors = jade, empty = false) =>
  new window.Lacquer(151, 115, colors, seed, empty);

test('Ripple reconstructs the same paint from the seed, palette and gestures', () => {
  const original = make(),
    replay = make();
  assert.equal(original.tick(), false);
  assert.ok(original.canvas.pixels.equals(replay.canvas.pixels));
  assert.ok(!original.canvas.pixels.equals(make(46).canvas.pixels));
  for (const bath of [original, replay]) {
    bath.drop(43, 33, 11, 3);
    bath.stroke(41, 34, 63, 55, 'comb');
    bath.advance(11);
    bath.stroke(60, 61, 70, 48, 'swirl');
  }
  const moving = original.canvas.pixels;
  for (let tick = 0; tick < 40; tick++) assert.equal(original.tick(), true);
  assert.equal(replay.advance(40), true);
  assert.ok(!moving.equals(original.canvas.pixels));
  assert.ok(original.canvas.pixels.equals(replay.canvas.pixels));
  assert.equal(original.tick(), false);
  assert.equal(replay.advance(1), false);
});

test('A mid-flow snapshot survives repeated radius previews and restores its velocity and next pigment', () => {
  const bath = make();
  const start = bath.snapshot(),
    clean = bath.canvas.pixels;
  bath.drop(80, 67, 18, 0);
  bath.advance(5);
  const state = bath.snapshot(),
    paint = bath.canvas.pixels;
  bath.advance(7);
  bath.drop(49, 43, 10, 4);
  bath.advance(40);
  const expected = bath.canvas.pixels;
  for (const radius of [8, 12, 17]) {
    bath.restore(state);
    assert.ok(bath.canvas.pixels.equals(paint));
    bath.drop(49, 43, radius, 4);
  }
  bath.restore(state);
  for (let i = 0; i < 7; i++) bath.tick();
  bath.drop(49, 43, 10, 4);
  bath.advance(40);
  assert.ok(bath.canvas.pixels.equals(expected));
  bath.restore(start);
  assert.ok(bath.canvas.pixels.equals(clean));
  assert.equal(bath.tick(), false);
});

test('Three-color clear baths accept corner drops and stationary tool taps', () => {
  const bath = make(91, trio, true);
  const blank = bath.canvas.pixels;
  bath.drop(0, 0, 18, 2);
  bath.drop(150, 114, 18, 0);
  assert.ok(!blank.equals(bath.canvas.pixels));
  for (const tool of ['comb', 'swirl']) {
    const before = bath.canvas.pixels;
    bath.stroke(140, 108, 140, 108, tool);
    assert.ok(!before.equals(bath.canvas.pixels));
  }
  bath.advance(100);
  assert.equal(bath.tick(), false);
  const pixels = bath.canvas.pixels;
  for (let i = 3; i < pixels.length; i += 4) assert.equal(pixels[i], 255);
});

test('Undo after a palette change restores pigments as well as visible pixels', () => {
  const source = make(73, jade);
  source.drop(32, 40, 16, 4);
  const replacement = make(400, trio);
  replacement.restore(source.snapshot());
  for (const bath of [source, replacement]) {
    bath.advance(9);
    bath.drop(84, 84, 20, 3);
    bath.advance(2);
  }
  assert.ok(replacement.canvas.pixels.equals(source.canvas.pixels));
});

test('Deferred restoration preserves the material, motion and next gesture with a single flush', async () => {
  const bath = { w: 151, h: 115, colors: jade, seed: 91, empty: false };
  const ops = [
    [1, 10, 11, 22, 25],
    [3, 2],
    [0, 54, 67, 18, 4], // A deposit needs the previous frame even if it was never shown.
    [2, 30, 52, 115, 35], // Long travel rebases the material map.
    [1, 72, 13, 65, 42],
    [3, 40], // A resting bath rebases too.
    [2, 42, 66, 50, 66],
    [3, 7],
  ];
  const live = window.Recipe.create(bath);
  for (const op of ops) window.Recipe.apply(live, op);
  const restored = await window.Recipe.build({ bath, ops });
  assert.equal(restored.canvas.draws, 2); // Initial bath and one final frame.
  assert.ok(restored.canvas.pixels.equals(live.canvas.pixels));
  for (const engine of [live, restored]) {
    engine.advance(4);
    engine.drop(104, 43, 14, 4);
    engine.tick();
  }
  assert.ok(restored.canvas.pixels.equals(live.canvas.pixels));
});
