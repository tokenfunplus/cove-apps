import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/pausefold/versions/0.9.2/package/audio.js";

const { detect, fit, plan, render, wav } = globalThis.PauseAudio;
const rate = 16000;

function intro() {
  const samples = new Float32Array(rate * 72);
  let offset = 0;
  const gaps = [1100, 1600, 1200, 1450, 1350, 1700, 1250, 1550, 1050, 1750, 1300, 1500]
    .map((ms, i) => {
      const start = offset + rate * 4;
      samples.fill((i + 1) / 16, offset, start);
      offset = start + rate * ms / 1000;
      return { start, end: offset };
    });
  samples.fill(13 / 16, offset);
  return { samples, gaps };
}

test("a 72 s take fits exactly into 60 s and leaves every speech block untouched", () => {
  const { samples, gaps } = intro();
  const original = samples.slice();
  assert.deepEqual(detect([samples], rate), gaps);
  const cap = fit(samples.length, rate, gaps, 60);
  assert.equal(cap, 400);
  const edit = plan(samples.length, rate, gaps, cap);
  assert.equal(edit.frames, 960000);
  assert.equal(edit.removed, 192000);
  assert.equal(edit.cuts.length, 12);
  assert.equal(plan(samples.length, rate, gaps, cap + 1).frames, 960192);
  const [out] = render([samples], rate, edit);
  assert.equal(out.length, edit.frames);
  let source = 0, result = 0;
  for (const { start, end } of edit.cuts) {
    assert.deepEqual(out.subarray(result, result + start - source), samples.subarray(source, start));
    result += start - source;
    source = end;
  }
  assert.deepEqual(out.subarray(result), samples.subarray(source));
  assert.deepEqual(samples, original);
});

test("keep individual pauses, bound unavailable targets and undo by replaying the source", () => {
  const { samples, gaps } = intro();
  const keep = new Set([0]);
  const edit = plan(samples.length, rate, gaps, 400, keep);
  assert.equal(edit.frames, rate * 60.7);
  assert.equal(edit.cuts[0].index, 1);
  assert.equal(fit(samples.length, rate, gaps, 60, keep), 336);
  assert.equal(fit(samples.length, rate, gaps, 55, keep), 200);
  assert.equal(fit(samples.length, rate, gaps, 55, keep, 300), 300);
  assert.equal(fit(samples.length, rate, gaps, 80), 1750);
  assert.equal(fit(samples.length, rate, [], 60), 0);
  const protectedAll = new Set(gaps.keys());
  assert.equal(fit(samples.length, rate, gaps, 60, protectedAll), 200);
  for (const uncut of [
    plan(samples.length, rate, gaps, 1750),
    plan(samples.length, rate, gaps, 400, protectedAll),
  ]) {
    assert.deepEqual(uncut, { cuts: [], removed: 0, frames: samples.length });
    assert.deepEqual(render([samples], rate, uncut)[0], samples);
  }
});

test("ignore head and tail silence, featureless input and short gaps", () => {
  for (const level of [0, 0.005, 0.9])
    assert.deepEqual(detect([new Float32Array(4 * rate).fill(level)], rate), []);
  assert.deepEqual(detect([new Float32Array(0)], rate), []);
  const samples = new Float32Array(5 * rate);
  samples.fill(0.5, rate, 2 * rate);
  samples.fill(0.4, 2.5 * rate, 4 * rate);
  assert.deepEqual(detect([samples], rate), []);
  assert.deepEqual(detect([samples], rate, { minGap: 0.5 }), [{ start: 2 * rate, end: 2.5 * rate }]);
});

test("isolated clicks and stray speech estimates cannot turn edge silence into a pause", () => {
  const hz = 22050;
  const samples = new Float32Array(5 * hz + 221);
  samples[0] = 1;
  samples.fill(0.25, hz * 2, hz * 3);
  samples[samples.length - 1] = -1;
  assert.deepEqual(detect([samples], hz, {
    segments: [{ start: 0, end: 0.5 }, { start: 4.5, end: 6 }],
  }), []);
});

test("detect a modest noise floor while protecting quiet words, breaths and both channels", () => {
  const left = new Float32Array(5 * rate).fill(0.25);
  let seed = 12;
  for (let i = rate; i < 4 * rate; i++) {
    seed = (seed * 16807) % 2147483647;
    left[i] = (seed / 2147483647 - 0.5) * 0.012;
  }
  const right = left.map(x => -x);
  assert.deepEqual(detect([left, right], rate), [{ start: rate, end: rate * 4 }]);
  const expected = [
    { start: rate, end: 2 * rate },
    { start: 3 * rate, end: 4 * rate },
  ];
  assert.deepEqual(detect([left], rate, { segments: [{ start: 2, end: 3 }] }), expected);
  right.fill(0.02, 2 * rate, 3 * rate);
  assert.deepEqual(detect([left, right], rate), expected);
  left.fill(0.02, 2 * rate, 3 * rate);
  assert.deepEqual(detect([left], rate), expected);
});

test("round once per pause and enforce deadlines to a single frame at 44.1 kHz", () => {
  const hz = 44100;
  const gaps = [{ start: 7001, end: 51098 }, { start: 54000, end: 54400 }];
  const edit = plan(hz * 2, hz, gaps, 335);
  assert.equal(edit.frames, hz * 2 - 44097 + 14774);
  assert.deepEqual(edit.cuts, [{ start: 14388, end: 43711, index: 0 }]);
  assert.equal(fit(hz * 2, hz, gaps, edit.frames / hz), 335);
  assert.equal(fit(hz * 2, hz, gaps, (edit.frames - 1) / hz), 334);
  assert.throws(() => plan(hz * 2, hz, gaps.toReversed(), 300), RangeError);
  assert.throws(() => plan(hz * 2, hz, gaps, -1), RangeError);
});

test("taper the samples immediately at a join and preserve stereo alignment", () => {
  const channels = [new Float32Array(rate).fill(0.5), new Float32Array(rate).fill(-0.75)];
  const edit = plan(rate, rate, [{ start: rate / 4, end: 3 * rate / 4 }], 250);
  const out = render(channels, rate, edit);
  const join = edit.cuts[0].start;
  for (const [index, channel] of out.entries()) {
    assert.equal(channel.length, rate * 0.75);
    assert.equal(Math.abs(channel[join - 1]), 0);
    assert.equal(Math.abs(channel[join]), 0);
    assert.equal(channel[join - 49], channels[index][0]);
    assert.equal(channel[join + 48], channels[index][0]);
  }
});

test("export interleaved, clipped, little-endian signed PCM with a valid WAV header", async () => {
  const file = wav([Float32Array.of(-1.1, 0, 0.5), Float32Array.of(1.1, -0.5, 0)], 48000);
  assert.equal(file.type, "audio/wav");
  assert.equal(file.size, 56);
  const bytes = Buffer.from(await file.arrayBuffer());
  assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
  assert.equal(bytes.readUInt32LE(4), file.size - 8);
  assert.equal(bytes.toString("ascii", 8, 16), "WAVEfmt ");
  assert.equal(bytes.readUInt16LE(20), 1);
  assert.equal(bytes.readUInt16LE(22), 2);
  assert.equal(bytes.readUInt32LE(24), 48000);
  assert.equal(bytes.readUInt32LE(28), 192000);
  assert.equal(bytes.readUInt16LE(32), 4);
  assert.equal(bytes.readUInt16LE(34), 16);
  assert.equal(bytes.toString("ascii", 36, 40), "data");
  assert.equal(bytes.readUInt32LE(40), 12);
  const pcm = Array.from({ length: 6 }, (_, i) => bytes.readInt16LE(44 + i * 2));
  assert.deepEqual(pcm, [-32768, 32767, 0, -16384, 16384, 0]);
});

test("PCM16 decoding and encoding retain every quantization level and the source clock", async () => {
  const original = new Float32Array(65536);
  for (let i = 0; i < original.length; i++) original[i] = (i - 32768) / 32768;
  const input = [original, original.slice().reverse()];
  const bytes = await wav(input, 44100).arrayBuffer();
  const {channels, rate} = await globalThis.PauseAudio.decode(bytes);
  assert.equal(rate, 44100);
  assert.deepEqual(channels, input);
  assert.deepEqual(await wav(channels, rate).arrayBuffer(), bytes);
});

test("incomplete PCM data and unsupported source formats fail before rendering", async () => {
  const {decode} = globalThis.PauseAudio;
  const sample = new Float32Array(12);
  const bytes = await wav([sample], 48000).arrayBuffer();
  await assert.rejects(decode(bytes.slice(0, -1)), /Truncated/);
  new DataView(bytes).setUint32(40, 23, true);
  await assert.rejects(decode(bytes), /Incomplete/);
  await assert.rejects(decode(await wav([sample], 192000).arrayBuffer()), /96 kHz/);
  await assert.rejects(decode(await wav([sample, sample, sample], 44100).arrayBuffer()), /stereo/);
});

test("16-bit FLAC preserves the source rate and full-scale samples under either browser normalization", async t => {
  const data = new DataView(new ArrayBuffer(48));
  data.setUint32(0, 0x664c6143);
  data.setUint32(4, 0x80000022);
  data.setUint32(18, (44100 << 12) | (15 << 4));
  data.setUint32(22, 6);
  const values = [-32768, -542, 0, 19735, 32765, 32767];
  const original = globalThis.OfflineAudioContext;
  t.after(() => {
    if (original) globalThis.OfflineAudioContext = original;
    else delete globalThis.OfflineAudioContext;
  });
  for (const scale of [32767, 32768]) {
    globalThis.OfflineAudioContext = class {
      constructor(_, __, rate) { assert.equal(rate, 44100); }
      async decodeAudioData() {
        return {sampleRate:44100, numberOfChannels:1, length:values.length,
          getChannelData:() => Float32Array.from(values, n => n / (n < 0 ? 32768 : scale))};
      }
    };
    const result = await globalThis.PauseAudio.decode(data.buffer);
    assert.equal(result.rate, 44100);
    assert.deepEqual(Array.from(result.channels[0], x => x * 32768), values);
  }
});

test("fitting a recording already inside its limit preserves fractional milliseconds", () => {
  const gaps=[{start:16000,end:32001}];
  const cap=fit(48000,16000,gaps,3);
  assert.equal(plan(48000,16000,gaps,cap).removed,0);
});
