import test from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import "../apps/cove/rehearsal/versions/0.12.0/package/dialogue.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/scenes.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/cast.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/articulation.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/rig.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/avatar.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/ui.js";

const cast = RehearsalCast.actors;
test("every scene has a different camera portrait and an articulated face with a closed rest pose", () => {
  assert.deepEqual(Object.keys(cast).sort(), Object.keys(RehearsalScenes.stories).sort());
  const tiles = new Set();
  for (const id of Object.keys(cast)) {
    const rig = RehearsalRig.create(id);
    tiles.add(rig.file + rig.tile);
    assert.ok(
      statSync(new URL("../apps/cove/rehearsal/versions/0.12.0/package/" + rig.file, import.meta.url)).size >
        1000,
    );
    const at = (v, id) => v.slice(id * rig.stride, id * rig.stride + 3);
    const rest = rig.pose().slice();
    assert.ok(rig.indices.every((i) => i * rig.stride < rest.length));
    assert.equal(rig.indices.length % 3, 0);
    assert.deepEqual(at(rest, 13), at(rest, 14));
    const moving = rig.pose({ open: 0.9, blink: 1, wide: 0.6, breath: 1 }).slice();
    assert.ok(moving.every(Number.isFinite));
    assert.ok(at(moving, 14)[1] - at(moving, 13)[1] > 0.025);
    assert.ok(at(moving, 152)[1] > at(rest, 152)[1]);
    assert.ok(Math.abs(at(moving, 159)[1] - at(moving, 145)[1]) < 0.001);
    const rounded = rig.pose({ open: 0.5, round: 0.8 });
    assert.ok(at(rounded, 308)[0] - at(rounded, 78)[0] < at(moving, 308)[0] - at(moving, 78)[0]);
    const turned = rig.pose({ yaw: 0.05 });
    assert.notEqual(at(turned, 1)[2], at(rest, 1)[2]);
    assert.deepEqual(rig.pose(), rest);
  }
  assert.equal(tiles.size, Object.keys(cast).length);
  assert.throws(() => RehearsalRig.create("__proto__"));
});

test("only managed playback drives the jaw, including after a previous reply or in reduced motion", () => {
  const track = RehearsalAvatar.performanceTrack("interview");
  let now = 1000;
  for (const phase of [
    "opening",
    "speaking",
    "transcribing",
    "thinking",
    "preparing",
    "playing",
    "waiting",
    "playing",
    "stopping",
    "idle",
  ]) {
    track.update(phase, 0.48, "Yes", "en", now);
    const frame = track.frame(now + 60, false);
    assert.equal(frame.open > 0, phase === "playing");
    const minimal = track.frame(now + 70, true);
    assert.equal(minimal.open > 0, phase === "playing");
    assert.equal(minimal.yaw, undefined);
    track.update(phase, 0, "Yes", "en", now + 100);
    const settling = track.frame(now + 130, false).open;
    if (phase === "playing") assert.ok(settling > 0 && settling < minimal.open);
    else assert.equal(settling, 0);
    assert.equal(track.frame(now + 215, false).open, 0);
    now += 250;
  }
});

test("preview exposes separate explicit speech and call gestures and changing subtitles never replaces the canvas", () => {
  const s = { lang: "en", session: RehearsalScenes.start("interview", "en"), canCall: true, video: true };
  const ui = RehearsalUI.create(s);
  const preview = ui.callScreen(true, true);
  assert.match(preview, /data-action="previewPlay"/);
  assert.match(preview, /data-action="previewStart"/);
  assert.equal((ui.callScreen(true, false).match(/<canvas/g) || []).length, 1);
  assert.doesNotMatch(ui.callScreen(false), /<canvas/);
  for (const phase of ["listen", "thinking", "answer"]) {
    const captions = ui.callScene({ ...s, phase, pending: "<script>", turns: 0 }, true);
    assert.doesNotMatch(captions, /<canvas|<script>|class="shot /);
    assert.match(captions, /&lt;script&gt;/);
  }
});

test("Every pair of eyelid vertices meets at full closure under head rotation", () => {
  for (const id of Object.keys(cast)) {
    const rig = RehearsalRig.create(id);
    const mesh = rig.pose({ yaw: 0.078, pitch: 0.053, roll: -0.03, lean: 0.63, smile: 0.39, blink: 1 });
    for (const [top, bottom] of RehearsalCast.eyes) {
      for (const [i, a] of top.entries()) {
        for (let axis = 0; axis < 3; axis++)
          assert.ok(Math.abs(mesh[a * rig.stride + axis] - mesh[bottom[i] * rig.stride + axis]) < 1e-6);
      }
    }
  }
});

test("Listening reactions differ across roles, and only spoken frames follow acoustic timing", () => {
  const line = "\u6211\u5988\u4f60\uff1f";
  const hotel = RehearsalAvatar.performanceTrack("hotel");
  const manager = RehearsalAvatar.performanceTrack("raise");
  for (const track of [hotel, manager]) {
    track.update("speaking", 0.45, line, "zh", 0, { progress: 0.5 });
    for (let t = 0; t < 1500; t += 40) assert.equal(track.frame(t).open, 0);
  }
  const a = hotel.frame(1500),
    b = manager.frame(1500);
  assert.ok(a.lean > 0.4 && b.lean > 0.4);
  assert.ok(a.smile > b.smile);
  assert.ok(a.roll > 0 && b.roll < 0);
  hotel.update("playing", 0.4, line, "zh", 1520, { progress: 1 / 3 });
  assert.equal(hotel.frame(1590).open, 0);
  hotel.update("playing", 0.4, line, "zh", 1600, { progress: 0.83 });
  assert.ok(hotel.frame(1660).wide > 0.55);
  hotel.update("waiting", 0.4, line, "zh", 1700, { progress: 0.88 });
  assert.equal(hotel.frame(1740).open, 0);
});

test("The jaw follows lip contact with inertia and settles completely when playback ends", () => {
  const track = RehearsalAvatar.performanceTrack("interview");
  const line = "\u554a\u5988";
  track.update("playing", 0.4, line, "zh", 0, { progress: 0.22 });
  track.frame(10);
  const open = track.frame(100);
  assert.ok(open.open > open.jaw && open.jaw > 0);
  track.update("playing", 0.4, line, "zh", 120, { progress: 0.5 });
  const settling = track.frame(135);
  assert.ok(settling.open > 0 && settling.open < open.open);
  const closed = track.frame(225);
  assert.equal(closed.open, 0);
  assert.ok(closed.jaw > 0 && closed.jaw < open.jaw);
  const rig = RehearsalRig.create("interview");
  const points = rig.pose(closed);
  assert.equal(points[13 * rig.stride + 1], points[14 * rig.stride + 1]);
  track.update("waiting", 0, line, "zh", 240);
  assert.equal(track.frame(255).jaw, 0);
});

test("Lip contact shadows roll inward, and rounding narrows the aperture at the sides", () => {
  for (const id of Object.keys(cast)) {
    const rig = RehearsalRig.create(id);
    const rest = rig.pose().slice();
    const spread = rig.pose({ open: 0.32, wide: 0.6 }).slice();
    const round = rig.pose({ open: 0.32, round: 0.6 }).slice();
    const gap = (data, upper, lower) => data[lower * rig.stride + 1] - data[upper * rig.stride + 1];
    const fraction = (data) => gap(data, 81, 178) / gap(data, 13, 14);
    assert.ok(fraction(round) < fraction(spread), id);
    assert.ok(round[13 * rig.stride + 4] < rest[13 * rig.stride + 4]);
    assert.ok(round[14 * rig.stride + 4] > rest[14 * rig.stride + 4]);
    assert.deepEqual(rig.pose(), rest);
  }
});

test("The lip surface keeps its winding as each actor opens, rounds, or spreads their lips", () => {
  const rim = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 146, 91, 181, 84, 17, 314, 405, 321, 375];
  const lips = new Set([...rim, ...RehearsalCast.lips.flat()]);
  const shapes = [
    { pitch: 0.05, yaw: -0.012, jaw: 0.26, open: 0.19, wide: 0.15, rollIn: 0.27, press: 0.28, nose: 0.3 },
    { pitch: -0.033, yaw: 0.04, open: 0.45, lift: 0.85, shrug: 0.34, lower: 0.65, corners: -0.3 },
    { open: 0.6, jaw: 0.49 },
    { open: 0.9, jaw: 0.78, wide: 0.8, lift: 0.82, lower: 0.72, yaw: 0.03, pitch: 0.028 },
    { open: 0.55, jaw: 0.42, round: 0.92, lift: 0.25, lower: 0.44, yaw: -0.04 },
    { open: 0.42, jaw: 0.4, round: 0.71 },
    { open: 0.36, jaw: 0.35, wide: 0.65 },
  ];
  for (const id of Object.keys(cast)) {
    const rig = RehearsalRig.create(id);
    const rest = rig.pose().slice();
    const moving = shapes.map((motion) => rig.pose(motion).slice());
    let count = 0;
    for (let i = 0; i < rig.indices.length; i += 3) {
      const face = rig.indices.subarray(i, i + 3);
      if (!face.every((v) => lips.has(v))) continue;
      count++;
      const [a, b, c] = Array.from(face, (v) => v * rig.stride);
      const area = (p) => (p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1]);
      for (const pose of moving) {
        const ratio = area(pose) / area(rest);
        assert.ok(ratio > 0 && ratio < 3, `${id} lip triangle ${face} folded or stretched ${ratio}x`);
      }
    }
    assert.equal(count, 40);
  }
});

test("Ordinary Mandarin vowels visibly part the lips and a voiced bilabial closes them", () => {
  const vowel = Array(52).fill(0);
  vowel[24] = 0.085;
  vowel[33] = vowel[34] = 0.34;
  vowel[47] = vowel[48] = 0.16;
  const contact = Array(52).fill(0);
  contact[24] = 0.04;
  contact[26] = 0.06;
  for (const id of Object.keys(cast)) {
    const track = RehearsalAvatar.performanceTrack(id);
    const rig = RehearsalRig.create(id);
    function sample(t, face, progress) {
      track.update("playing", 0.26, "\u554a\u5988", "zh", t, { index: 0, face, progress });
      const pose = track.frame(t + 16, true);
      const mesh = rig.pose(pose);
      return (
        (mesh[14 * rig.stride + 1] - mesh[13 * rig.stride + 1]) /
        (mesh[308 * rig.stride] - mesh[78 * rig.stride])
      );
    }
    for (let t = 0; t < 200; t += 33) sample(t, vowel, 0.25);
    const gap = sample(231, vowel, 0.25);
    assert.ok(gap > 0.14 && gap < 0.27, id + " vowel gap " + gap);
    for (let t = 264; t < 400; t += 33) sample(t, contact, 0.5);
    assert.ok(sample(429, contact, 0.5) < 0.005, id);
  }
});

test("A streamed suffix follows its own syllables without restarting playback", () => {
  const track = RehearsalAvatar.performanceTrack("deadline");
  for (let t = 0; t < 300; t += 30) {
    track.update("playing", 0.4, "\u554a", "zh", t, { index: 0, progress: 0.42, passageProgress: 0.92 });
    assert.ok(track.frame(t + 16).open > 0);
  }
  for (let t = 300; t <= 480; t += 30) {
    track.update("playing", 0.4, "\u5988", "zh", t, { index: 1, progress: 0.51, passageProgress: 0.02 });
    track.frame(t + 16);
  }
  assert.equal(track.frame(510).open, 0);
  track.update("playing", 0.4, "\u5988", "zh", 520, { index: 1, progress: 0.72, passageProgress: 0.46 });
  assert.ok(track.frame(575).open > 0.4);
});

test("Managed face motion follows the current acoustic pose, then closes on a pause or stop", () => {
  const track = RehearsalAvatar.performanceTrack("hotel");
  const spread = Array(52).fill(0);
  spread[24] = 0.16;
  spread[33] = spread[34] = 0.48;
  spread[45] = spread[46] = 0.11;
  spread[47] = spread[48] = 0.21;
  const round = Array(52).fill(0);
  round[5] = 0.05;
  round[24] = 0.03;
  round[37] = 0.22;
  round[49] = round[50] = 0.07;
  const frame = (at, face, level = 0.35, phase = "playing", index = 0) => {
    track.update(phase, level, "\u554a", "zh", at, { progress: 0.45, index, face });
    return track.frame(at + 16);
  };
  const still = frame(0, spread, 0);
  assert.equal(still.open, 0);
  for (let i = 1; i < 9; ++i) frame(i * 33, spread);
  const wide = frame(297, spread);
  for (let i = 10; i < 18; ++i) frame(i * 33, round);
  const narrow = frame(594, round);
  assert.ok(wide.open > narrow.open + 0.22 && wide.wide > narrow.wide + 0.45);
  assert.ok(narrow.round > 0.55 && narrow.cheek > 0.6 && narrow.nose > 0.5);
  assert.ok(wide.jaw > narrow.jaw && wide.lift > narrow.lift);
  assert.ok(frame(627, round, 0).open > 0);
  assert.equal(frame(759, spread, 0).open, 0);
  assert.equal(frame(792, undefined, 0.3, "playing", 1).cheek, 0);
  assert.equal(frame(825, spread, 0.4, "stopping").open, 0);
  assert.equal(frame(858, spread, 0.4, "speaking").open, 0);
});

test("listener accents follow the speaker's dynamics without moving the jaw or speaking", () => {
  const soft = RehearsalAvatar.performanceTrack("hotel");
  const loud = RehearsalAvatar.performanceTrack("hotel");
  let gain = 0;
  for (let t = 0; t < 1500; t += 25) {
    soft.update("speaking", 0.2, "", "zh", t);
    loud.update("speaking", t >= 600 ? 0.85 : 0.2, "", "zh", t);
    const a = soft.frame(t),
      b = loud.frame(t);
    assert.equal(b.open, 0);
    assert.equal(b.jaw, 0);
    gain = Math.max(gain, b.brow - a.brow);
  }
  assert.ok(gain > 0.25);
  loud.update("pause", 0, "", "zh", 1500);
  loud.update("speaking", 0.2, "", "zh", 1690);
  for (let t = 1700; t < 2300; t += 30) {
    soft.update("speaking", 0.2, "", "zh", t);
    assert.ok(Math.abs(loud.frame(t).nod - soft.frame(t).nod) < 0.0001);
  }
});
