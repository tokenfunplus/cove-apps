import test from 'node:test';
import assert from 'node:assert/strict';
import { makePattern } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pattern.js';
import { createPen, examplePath } from '../../apps/cove/fluff-factory/versions/0.9.0/package/pen.js';
import { paperFrame } from '../../apps/cove/fluff-factory/versions/0.9.0/package/tug.js';
import { previewFill } from '../../apps/cove/fluff-factory/versions/0.9.0/package/preview.js';
import { disposeObject, makeSewn } from '../../apps/cove/fluff-factory/versions/0.9.0/package/sewn.js';

function drawingPad(t) {
  // Drive the pen without scheduling a canvas paint in Node.
  const globals = {
    window: new EventTarget(),
    ResizeObserver: class {
      observe() {}
      disconnect() {}
    },
    requestAnimationFrame: () => 0,
  };
  Object.assign(globalThis, globals);
  let pen;
  t.after(() => {
    pen?.dispose();
    for (const key of Object.keys(globals)) delete globalThis[key];
  });
  const canvas = Object.assign(new EventTarget(), {
    style: {},
    clientWidth: 100,
    clientHeight: 100,
    getContext: () => null,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    setPointerCapture() {},
    hasPointerCapture: () => false,
  });
  const send = (type, clientX, clientY) =>
    canvas.dispatchEvent(Object.assign(new Event(type), { clientX, clientY, button: 0, pointerId: 1 }));
  const draw = (...args) => (pen = createPen(canvas, ...args));
  return { draw, send };
}

test('sampling a live stroke leaves the saved drawing and its undo history intact', (t) => {
  const { draw, send } = drawingPad(t);
  const saved = [examplePath('heart'), examplePath('bean')];
  let preview;
  const pen = draw(undefined, () => (preview = pen.previewStrokes()));
  pen.setStrokes(saved);
  pen.undo();
  assert.deepEqual(pen.getStrokes(), saved.slice(0, 1));
  send('pointerdown', 18, 30);
  send('pointermove', 32, 5);
  send('pointermove', 55, 25);
  assert.equal(preview.length, 2);
  assert.deepEqual(pen.getStrokes(), saved.slice(0, 1));
  send('pointercancel');
  pen.redo();
  assert.deepEqual(pen.getStrokes(), saved);
  send('pointerdown', 18, 30);
  send('pointermove', 32, 5);
  send('pointermove', 55, 25);
  send('pointerup', 55, 25);
  assert.deepEqual(pen.getStrokes(), preview);
  pen.undo();
  assert.deepEqual(pen.getStrokes(), saved);
  // This time, grab the existing seam rather than drawing beside it.
  send('pointerdown', 10, 30);
  send('pointermove', 4, 23);
  assert.equal(preview.length, 2);
  assert.notDeepEqual(preview[0], saved[0]);
  assert.deepEqual(preview[1], saved[1]);
  assert.deepEqual(pen.getStrokes(), saved);
  send('pointerup', 4, 23);
  assert.deepEqual(pen.getStrokes(), preview);
  pen.undo();
  assert.deepEqual(pen.getStrokes(), saved);
});

test('adding a stroke keeps pins anchored through preview, undo and reopening a saved drawing', (t) => {
  const { draw, send } = drawingPad(t);
  const original = { kind: 'eye', x: -0.19, y: 0.17, scale: 1.1, angle: 15 };
  let pin = original,
    live;
  const pen = draw(
    ({ remap }) => {
      if (remap) pin = remap(pin);
    },
    (remap) => (live = remap ? remap(pin) : pin)
  );
  const paper = (strokes, item) => {
    const { cx, cy, unit } = paperFrame(strokes);
    return [cx + item.x / unit, cy - item.y / unit];
  };
  pen.setStrokes([examplePath('cat')]);
  const [x, y] = paper(pen.getStrokes(), pin);
  function anchored(strokes, item) {
    const [u, v] = paper(strokes, item);
    assert.ok(Math.hypot(u - x, v - y) < 1e-9);
    assert.equal(item.scale, original.scale);
    assert.equal(item.angle, original.angle);
  }
  // Add a foot extending below the old silhouette, then a tail to its right.
  for (const [[a, b], [c, d], [e, f]] of [
    [
      [35, 79],
      [40, 99],
      [47, 80],
    ],
    [
      [75, 60],
      [99, 50],
      [81, 74],
    ],
  ]) {
    send('pointerdown', a, b);
    send('pointermove', c, d);
    send('pointermove', e, f);
    anchored(pen.previewStrokes(), live);
    send('pointerup', e, f);
    assert.deepEqual(pin, live);
    anchored(pen.getStrokes(), pin);
  }
  const sewn = pin;
  pen.undo();
  anchored(pen.getStrokes(), pin);
  pen.undo();
  assert.deepEqual(pin, original);
  pen.redo();
  pen.redo();
  assert.deepEqual(pin, sewn);
  pen.setStrokes(pen.getStrokes());
  pen.undo();
  anchored(pen.getStrokes(), pin);
  pen.undo();
  anchored(pen.getStrokes(), pin);
  pen.redo();
  pen.redo();
  assert.deepEqual(pin, sewn);
  pen.example('bunny');
  assert.deepEqual(pin, sewn);
  pen.undo();
  assert.deepEqual(pin, sewn);
});

test('previewing an empty shell does not stuff it or alter an existing fill', () => {
  for (const stuffing of [0, 1, 25, 75, 100]) {
    const draft = Object.freeze({ stuffing });
    assert.equal(previewFill(draft), stuffing === 0 ? 75 : stuffing);
  }
});

test('the lightweight preview follows the final outline and keeps facial anchors', () => {
  for (const kind of ['star', 'cat', 'heart', 'bean']) {
    const strokes = [examplePath(kind)];
    const fine = makePattern(strokes);
    const coarse = makePattern(strokes, { drawing: true });
    assert.ok(coarse.frontCount < fine.frontCount / 2);
    for (const axis of ['width', 'height', 'depth']) {
      assert.ok(Math.abs(fine[axis] - coarse[axis]) < 0.04);
    }
    const [x, y] = fine.anchor;
    const toy = makeSewn(coarse, [{ kind: 'eye', x, y, scale: 1 }], { fibers: 16000 });
    assert.ok(toy.attachments[0].visible);
    assert.ok(Math.abs(coarse.surface(x, y).z - fine.surface(x, y).z) < 0.04);
    assert.equal(toy.parts[0].children[0].geometry.instanceCount, 16000);
    disposeObject(toy.root);
    fine.geometry.dispose();
  }
});
