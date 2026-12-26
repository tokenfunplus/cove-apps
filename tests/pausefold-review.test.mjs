import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pausefold/versions/0.9.2/package/audio.js";

const { assess, detect, plan } = globalThis.PauseAudio;
const rate = 16000;

function recording(room = 0) {
  const channel = new Float32Array(rate * 5).fill(.25);
  channel.fill(room, rate, 2 * rate);
  channel.fill(room, 3 * rate, 4 * rate);
  return channel;
}

test("silence and steady room tone need no review, including protected edge sounds", () => {
  for (const room of [0, .002]) {
    const channel = recording(room);
    const gaps = detect([channel], rate);
    channel.fill(.12, rate, 1.1 * rate);
    channel.fill(.1, 3.9 * rate, 4 * rate);
    assert.deepEqual(assess([channel], rate, gaps), [
      { reason: "", score: 0 }, { reason: "", score: 0 },
    ]);
  }
});

test("flag quiet events that pass detection on either channel without changing the edit", () => {
  const left = recording(.002);
  const right = left.map(x => -x);
  right.fill(-.0036, 3.3 * rate, 3.5 * rate);
  const channels = [left, right];
  const gaps = detect(channels, rate);
  assert.deepEqual(gaps, [{ start: rate, end: 2 * rate }, { start: 3 * rate, end: 4 * rate }]);
  const original = right.slice();
  const edit = plan(left.length, rate, gaps, 400);
  const review = assess(channels, rate, gaps);
  assert.equal(review[0].reason, "");
  assert.equal(review[1].reason, "Sound in pause");
  assert.ok(review[1].score > review[0].score && review[1].score <= 1);
  assert.deepEqual(assess([right, left], rate, gaps), review);
  assert.deepEqual(assess([right, right.map(x => -x)], rate, gaps), review);
  assert.deepEqual(right, original);
  assert.deepEqual(plan(left.length, rate, gaps, 400), edit);
});

test("distinguish a transient from high background level", () => {
  const channel = recording();
  channel.fill(.002, rate * 1.5, rate * 1.51);
  channel.fill(.02, 3 * rate, 4 * rate);
  const gaps = [{ start: rate, end: 2 * rate }, { start: 3 * rate, end: 4 * rate }];
  const review = assess([channel], rate, gaps);
  assert.deepEqual(review.map(r => r.reason), ["Brief sound", "Low contrast"]);
  assert.ok(review[0].score > review[1].score && review[1].score > 0);
});

test("review handles empty selections and rejects invalid frame ranges", () => {
  const channels = [recording()];
  assert.deepEqual(assess(channels, rate, []), []);
  assert.deepEqual(assess(channels, rate, [{ start: 10, end: 11 }]), [{ reason: "", score: 0 }]);
  assert.throws(() => assess(channels, rate, [{ start: -1, end: rate }]), RangeError);
  assert.throws(() => assess(channels, rate, detect(channels, rate).toReversed()), RangeError);
  assert.throws(() => assess([channels[0], new Float32Array(0)], rate, []), RangeError);
});
