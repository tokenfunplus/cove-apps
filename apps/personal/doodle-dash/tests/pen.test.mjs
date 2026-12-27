import assert from "node:assert/strict";
import {test} from "node:test";
import "../versions/2.0.0/package/pen.js";

function drawingSurface(t) {
  const canvas = new EventTarget();
  let changes = 0;
  let frame;
  globalThis.requestAnimationFrame = fn => { frame = fn; return 1; };
  globalThis.cancelAnimationFrame = () => { frame = null; };
  t.after(() => {
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
  });
  const ctx = new Proxy({}, {
    get(target, name) { return target[name] ?? (() => {}); },
  });
  Object.assign(canvas, {
    style: {touchAction: "auto"},
    getContext: () => ctx,
    getBoundingClientRect: () => ({left: 10, top: 20, width: 450, height: 300}),
    setPointerCapture(id) { this.id = id; },
    hasPointerCapture(id) { return id === this.id; },
    releasePointerCapture() { this.id = null; },
  });
  const pad = new SketchPad(canvas, () => ++changes);
  return {
    canvas, pad, changes: () => changes, paint: () => frame?.(),
    pointer(type, clientX, clientY, pointerId = 1, extras) {
      const event = Object.assign(new Event(type), {
        pointerId, clientX, clientY, isPrimary: true, button: 0, ...extras,
      });
      canvas.dispatchEvent(event);
    },
  };
}

test("scaled taps, pointer ownership, cancellation and cleanup", t => {
  const {canvas, pad, changes, pointer, paint} = drawingSurface(t);
  assert.equal(canvas.style.touchAction, "none");
  pointer("pointerdown", 235, 170);
  pointer("pointerdown", 10, 20, 2);
  pointer("pointerup", 10, 20, 2);
  pointer("pointermove", 475, 350);
  assert.equal(changes(), 2);
  paint();
  pointer("pointercancel", 0, 0);
  pointer("pointermove", 0, 0);
  assert.deepEqual(pad.strokes[0].points, [[450, 300], [900, 600]]);

  pad.tool("#fff", 35);
  pointer("pointerdown", 10, 20);
  pointer("lostpointercapture", 100, 100);
  pointer("pointerup", 100, 100);
  assert.deepEqual(pad.strokes[1], {color: "#fff", width: 35, points: [[0, 0]]});
  pad.destroy();
  pointer("pointerdown", 35, 20);
  assert.equal(changes(), 3);
  assert.equal(canvas.style.touchAction, "auto");
});

test("undo and redo include clearing, with a silent reset on load", t => {
  const {pad, changes, pointer} = drawingSurface(t);
  pointer("pointerdown", 10, 20);
  pointer("pointerup", 10, 20);
  const original = structuredClone(pad.strokes);
  pad.clear();
  assert.deepEqual(pad.strokes, []);
  pad.undo();
  assert.deepEqual(pad.strokes, original);
  pad.redo();
  assert.deepEqual(pad.strokes, []);
  pad.undo();
  pointer("pointerdown", 65, 70);
  assert.equal(pad.canRedo, false);
  assert.equal(pad.canUndo, true);
  const before = changes();
  pad.load(original);
  pointer("pointerup", 90, 90);
  assert.deepEqual(pad.strokes, original);
  assert.equal(changes(), before);
  assert.equal(pad.canUndo || pad.canRedo, false);
});

test("straight strokes are compact and a long scribble stays below the sync budget", t => {
  const {pad, pointer, changes} = drawingSurface(t);
  pointer("pointerdown", 10, 20);
  pointer("pointermove", 460, 20, 1, {
    getCoalescedEvents: () => Array.from({length: 450}, (_, i) => ({clientX: 11 + i, clientY: 20})),
  });
  pointer("pointerup", 460, 20);
  assert.ok(pad.strokes[0].points.length < 50);
  assert.deepEqual(pad.strokes[0].points.at(-1), [900, 0]);
  pointer("pointerdown", 60, 80);
  for (let i = 0; i < 6000; ++i) pointer("pointermove", 60 + i % 300, i % 2 ? 180 : 240);
  pointer("pointerup", 10, 20);
  const count = changes();
  pointer("pointerdown", 120, 100);
  assert.equal(changes(), count);
  assert.equal(pad.full, true);
  assert.ok(Buffer.byteLength(JSON.stringify(pad.strokes)) < 48000);
  pad.undo();
  assert.equal(pad.full, false);
  assert.equal(pad.strokes.length, 1);
});

test("two-finger undo sends only the undo and never posts stray dots", t => {
  const {pad, changes, pointer} = drawingSurface(t);
  const touch = {pointerType:"touch"};
  const second = {...touch, isPrimary:false};
  pointer("pointerdown", 40, 40, 1, touch);
  assert.equal(changes(), 0);
  pointer("pointerup", 40, 40, 1, touch);
  assert.equal(changes(), 1);

  pointer("pointerdown", 40, 40, 1, touch);
  pointer("pointerdown", 96, 55, 2, second);
  pointer("pointerup", 96, 55, 2, second);
  assert.equal(changes(), 1);
  pointer("pointerup", 40, 40, 1, touch);
  assert.equal(changes(), 2);
  assert.equal(pad.strokes.length, 0);
  pad.redo();
  pointer("pointerdown", 40, 40, 1, touch);
  pointer("pointerdown", 96, 55, 2, second);
  pointer("pointercancel", 40, 40, 1, touch);
  pointer("pointerup", 96, 55, 2, second);
  assert.equal(pad.strokes.length, 1);
  assert.equal(changes(), 3);
});

test("a held contact samples without committing ink, including in a live game", t => {
  const {pad, changes, pointer} = drawingSurface(t);
  const samples = [];
  const original = globalThis.setTimeout;
  let hold;
  globalThis.setTimeout = fn => { hold = fn; };
  t.after(() => { globalThis.setTimeout = original; });
  pad.sample = e => samples.push(e?.type);
  pointer("pointerdown", 40, 40, 1, {pointerType:"touch"});
  hold();
  pointer("pointermove", 40, 45);
  pointer("pointerup", 40, 50);
  assert.deepEqual(samples, ["pointerdown","pointermove","pointerup",undefined]);
  assert.equal(changes(), 0);
  assert.equal(pad.canUndo, false);
});

test("pressure is optional and texture and mirroring round-trip in the stroke budget", t => {
  const {pad, pointer} = drawingSurface(t);
  pad.tool("#af5017", 24, true, "neon");
  pointer("pointerdown", 20, 20, 1, {pointerType:"pen", pressure:0.25});
  pointer("pointermove", 22, 20, 1, {pointerType:"pen", pressure:0.85});
  pointer("pointerup", 24, 20, 1, {pointerType:"pen", pressure:0});
  const ink = JSON.parse(JSON.stringify(pad.strokes));
  assert.deepEqual(ink, [{color:"#af5017",width:24,mirror:true,brush:"neon",
    points:[[20,0,25],[24,0,85],[28,0,85]]}]);
  pad.load(ink);
  pad.tool("#af5017", 24, false, "marker", false);
  pointer("pointerdown", 20, 20, 1, {pointerType:"pen", pressure:0.25});
  pointer("pointerup", 40, 20, 1, {pointerType:"pen", pressure:0.85});
  assert.deepEqual(pad.strokes[1], {color:"#af5017",width:24,points:[[20,0],[60,0]]});
  assert.equal(pad.bytes, JSON.stringify(pad.strokes).length);
  assert.throws(() => pad.commit(Array(1000).fill(ink[0])), RangeError);
  pad.undo();
  assert.deepEqual(pad.strokes, ink);
});
