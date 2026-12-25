import test from "node:test";
import assert from "node:assert/strict";
import "../apps/cove/rehearsal/versions/0.12.0/package/articulation.js";
const create = globalThis.RehearsalArticulation.create;
const closed = { open: 0, round: 0, wide: 0 };

test("Acoustic vowel targets affect Mandarin at identical level and text, then expire", () => {
  const rounded = { open: 0.35, round: 0.95, wide: 0 };
  const spread = { open: 0.4, round: 0, wide: 0.95 };
  function hold(viseme, language = "zh", text = "\u554a") {
    const rig = create();
    rig.start(text, language, 0);
    for (let t = 0; t <= 200; t += 50) {
      rig.sample(0.6, t, { progress: 0.5, index: 0, viseme });
      rig.frame(t);
    }
    return rig;
  }
  const u = hold(rounded);
  const i = hold(spread);
  assert.ok(u.frame(220).round > i.frame(220).round + 0.45);
  assert.ok(i.frame(220).wide > u.frame(220).wide + 0.45);
  assert.deepEqual(hold(rounded, "en", "a").frame(220), hold(spread, "en", "a").frame(220));
  u.sample(0.6, 250, { progress: 0.5, index: 0 });
  assert.ok(u.frame(260).round > 0.45);
  assert.ok(u.frame(480).round < 0.1);
  i.sample(0, 250, { progress: 0.5, index: 0, viseme: spread });
  assert.deepEqual(i.frame(260), closed);
  const m = hold(spread, "zh", "\u554a\u5988");
  assert.equal(m.frame(220).open, 0);
});

test("Quiet open vowels remain distinguishable from louder rounded vowels", () => {
  const hold = (level, viseme) => {
    const rig = create();
    rig.start("\u554a", "zh", 0);
    for (let t = 0; t <= 250; t += 50) {
      rig.sample(level, t, { index: 0, progress: 0.5, viseme });
      rig.frame(t);
    }
    return rig.frame(260);
  };
  const open = { open: 0.95, round: 0, wide: 0 };
  const round = { open: 0.32, round: 0.95, wide: 0 };
  assert.ok(hold(0.05, open).open > hold(0.45, round).open + 0.2);
  assert.deepEqual(hold(0, open), closed);
});

test("No synthetic mouth movement before playback, during silence or after stop", () => {
  const rig = create();
  rig.sample(1, 20);
  assert.deepEqual(rig.frame(50), closed);
  rig.start("test", "en", 100);
  assert.deepEqual(rig.frame(1000), closed);
  rig.sample(0.25, 1200);
  const first = rig.frame(1216);
  assert.ok(first.open > 0.08);
  assert.ok(rig.frame(1250).open > first.open);
  rig.sample(0, 1300);
  assert.deepEqual(rig.frame(1316), closed);
  assert.deepEqual(rig.frame(3000), closed);
  rig.sample(0.3, 3050);
  assert.ok(rig.frame(3075).open > 0.15);
  rig.stop();
  rig.sample(0.5, 3090);
  assert.deepEqual(rig.frame(3090), closed);
  rig.start("Next", "en", 4000);
  assert.deepEqual(rig.frame(4300), closed);
});

test("Mandarin syllables follow rises and pause across silence", () => {
  const rig = create();
  rig.start("\u6211\u4f60\u554a", "zh", 0);
  rig.sample(0.35, 150);
  const first = rig.frame(195);
  assert.ok(first.round > first.wide);
  rig.sample(0.05, 250);
  assert.ok(rig.frame(295).open < first.open);
  rig.sample(0.35, 300);
  const second = rig.frame(350);
  assert.ok(second.wide > second.round);
  rig.sample(0, 400);
  assert.deepEqual(rig.frame(800), closed);
  rig.sample(0.35, 900);
  assert.ok(rig.frame(965).open > second.open);
});

test("Unchanged positive levels hold through sparse samples and never loop the script", () => {
  const rig = create();
  rig.start("See you", "en", 0);
  rig.sample(0.45, 0);
  assert.ok(rig.frame(70).wide > 0.5);
  rig.frame(235);
  assert.ok(rig.frame(300).round > 0.5);
  assert.ok(rig.frame(1100).round > 0.5);
});

test("Levels clamp and invalid samples release an open jaw", () => {
  const rig = create();
  rig.start("...", "en", 0);
  for (const [index, level] of [0.1, 1, 3, Infinity, -1, undefined, NaN].entries()) {
    rig.sample(level, index * 100);
    const next = rig.frame(index * 100 + 50);
    assert.ok(Object.values(next).every((x) => x >= 0 && x <= 1));
    if (index > 2) assert.deepEqual(next, closed);
  }
});

test("Bilabial closure and vowel release on both Mandarin and English speech attacks", () => {
  for (const [text, lang] of [
    ["\u5988", "zh"],
    ["\u628a", "zh"],
    ["\u6392", "zh"],
    ["me", "en"],
  ]) {
    const rig = create();
    rig.start(text, lang, 0);
    rig.sample(0.45, 20);
    assert.equal(rig.frame(34).open, 0);
    assert.ok(rig.frame(115).open > 0.35);
  }
});

test("An acoustic cursor can hold a long syllable and align the next consonant with steady volume", () => {
  const rig = create();
  rig.start("\u6211\u5988\u4f60", "zh", 0);
  rig.sample(0.4, 0, { progress: 0.18, positionMs: 780, durationMs: 900 });
  const hold = rig.frame(480);
  assert.ok(hold.round > 0.6 && hold.wide < 0.1);
  rig.sample(0.4, 490, { progress: 1 / 3 });
  assert.equal(rig.frame(510).open, 0);
  rig.sample(0.4, 550, { progress: 0.5 });
  assert.ok(rig.frame(605).open > 0.65);
  rig.sample(0.4, 610, { progress: 0.83 });
  rig.sample(0.4, 650, { progress: 0.19 });
  assert.ok(rig.frame(710).wide > 0.64);
  rig.sample(0, 725, { progress: 0.88 });
  assert.deepEqual(rig.frame(745), closed);
  rig.stop();
  rig.start("\u6211\u4f60", "zh", 1000);
  rig.sample(0.4, 1050);
  const next = rig.frame(1110);
  assert.ok(next.round > next.wide);
});

test("Elapsed playback time is a fallback when no syllable cursor is provided", () => {
  const rig = create();
  rig.start("\u4f60\u6211", "zh", 0);
  rig.sample(0.4, 50, { positionMs: 400, durationMs: 600 });
  const round = rig.frame(100);
  assert.ok(round.round > 0.5 && round.wide < 0.05);
  rig.start("\u4f60\u6211", "zh", 200);
  rig.sample(0.4, 225, { positionMs: Infinity, durationMs: 0, progress: NaN });
  const wide = rig.frame(290);
  assert.ok(wide.wide > 0.5 && wide.round < 0.05);
});

test("A Mandarin glide rounds the lips through the same syllable", () => {
  const rig = create();
  rig.start("\u597d", "zh", 0);
  rig.sample(0.35, 0);
  const first = rig.frame(80);
  const end = rig.frame(205);
  assert.ok(first.round < 0.1 && end.round > 0.45);
  assert.ok(end.open < first.open);
});

test("Audio frames anticipate a lip seal without extrapolating through a held consonant", () => {
  const rig = create();
  rig.start("\u554a\u5988", "zh", 0);
  const sample = (at, progress) =>
    rig.sample(0.4, at, { index: 0, progress, positionMs: at, durationMs: 500 });
  sample(0, 0.24);
  assert.ok(rig.frame(40).open > 0.5);
  sample(50, 0.34);
  assert.ok(rig.frame(68).open > 0);
  sample(100, 0.44);
  assert.equal(rig.frame(125).open, 0);
  sample(150, 0.45);
  assert.equal(rig.frame(260).open, 0);
  sample(300, 0.73);
  assert.ok(rig.frame(365).open > 0.6);
});
