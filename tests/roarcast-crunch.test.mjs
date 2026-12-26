import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

class SampleBuffer {
  constructor({ numberOfChannels, sampleRate, length }) {
    Object.assign(this, { numberOfChannels, sampleRate, length });
    this.channels = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
  }
  getChannelData(channel) { return this.channels[channel]; }
}

const browser = { AudioBuffer: SampleBuffer };
runInNewContext(readFileSync(new URL('../apps/signal-arcade/roarcast/versions/1.4.0/package/crunch.js', import.meta.url), 'utf8'), browser);
const { Crunch } = browser;

function clip(...channels) {
  const data = channels.map(values => Float32Array.from(values));
  return { numberOfChannels: data.length, getChannelData: channel => data[channel] };
}

function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} differs from ${expected}`);
}

test('effects retain 80% dry audio and hold a signed 8-bit value for three frames', () => {
  const samples = [0.101, 0.35, -0.42, -0.123, 0.07, -0.26, 0.23];
  const buffer = clip(samples);
  const data = buffer.getChannelData(0);
  assert.equal(Crunch.process(buffer, 'effects'), buffer);
  const quantized = [13, 13, 13, -16, -16, -16, 29];
  data.forEach((value, i) => near(value, samples[i] * 0.8 + quantized[i] / 128 * 0.2));
});

test('speech uses two-frame 10-bit samples at 9% wet, independently per channel', () => {
  const samples = [0.1, 0.6, -0.2, 0.5];
  const buffer = clip(samples, samples.map(x => -x), [0, 0, 0, 0]);
  Crunch.process(buffer, 'speech');
  const quantized = [51, 51, -102, -102];
  samples.forEach((x, i) => {
    const mixed = x * 0.91 + quantized[i] / 512 * 0.09;
    near(buffer.getChannelData(0)[i], mixed);
    near(buffer.getChannelData(1)[i], -mixed);
    assert.equal(buffer.getChannelData(2)[i], 0);
  });
});

test('both retain the initial impulse and speech has a shorter, quieter tail', () => {
  const effect = clip([0.5, 0, 0, 0]);
  const speech = clip([0.5, 0, 0, 0]);
  const a = Crunch.process(effect, 'effects').getChannelData(0);
  const b = Crunch.process(speech, 'speech').getChannelData(0);
  near(a[0], 0.5);
  near(b[0], 0.5);
  near(a[1], 0.1);
  near(b[1], 0.045);
  near(a[2], 0.1);
  near(b[2], 0);
  near(a[3], 0);
});

test('soft peaks stay finite and the positive and negative quantizer bounds differ by one step', () => {
  const buffer = clip([1.18, 0, 0, -1.18, 0, 0, NaN, Infinity, -Infinity]);
  const data = Crunch.process(buffer, 'effects').getChannelData(0);
  assert.ok(data.every(x => Number.isFinite(x) && Math.abs(x) <= 1));
  near(data[0], 0.9 + 0.1 * Math.tanh(10 * (1.18 * 0.8 + 0.2 * 127 / 128 - 0.9)));
  near(data[1], 0.2 * 127 / 128);
  near(data[4], -0.2);
  assert.deepEqual([...data.slice(6)], [0, 0, 0]);
});

test('mock buffers, music and a cached clip replay are left alone', () => {
  for (const input of [null, undefined, { duration: 1 }, { numberOfChannels: 0 }]) {
    assert.equal(Crunch.process(input, 'effects'), input);
  }
  const buffer = clip([0, 0.5, -0.5]);
  Crunch.process(buffer, 'music');
  assert.deepEqual([...buffer.getChannelData(0)], [0, 0.5, -0.5]);
  Crunch.process(buffer, 'effects');
  const snapshot = buffer.getChannelData(0).slice();
  Crunch.process(buffer, 'effects');
  assert.deepEqual(buffer.getChannelData(0), snapshot);
});

test('voice remixes use independent buffers and a sample-exact bypass', () => {
  const master = new SampleBuffer({ numberOfChannels: 2, sampleRate: 44100, length: 8 });
  master.getChannelData(0).set([0.12, -0.24, 1, -1, 0.27, -0.31, 0.1, 0]);
  const original = master.getChannelData(0).slice();
  const dry = Crunch.voice(master, 0);
  const loud = Crunch.voice(master, 1);
  const normal = Crunch.voice(master);
  for (const output of [dry, loud, normal]) {
    assert.ok(output instanceof SampleBuffer);
    assert.notEqual(output, master);
    assert.notEqual(output.getChannelData(0), master.getChannelData(0));
    assert.equal(output.sampleRate, 44100);
    assert.equal(output.numberOfChannels, 2);
    assert.equal(output.length, 8);
    assert.deepEqual(output.getChannelData(1), new Float32Array(8));
  }
  assert.deepEqual(master.getChannelData(0), original);
  assert.deepEqual(dry.getChannelData(0), original);
  assert.deepEqual(Crunch.voice(master, -1), dry);
  assert.deepEqual(Crunch.voice(master, 2), loud);
  assert.deepEqual(Crunch.voice(master, 0.64), normal);
  assert.deepEqual(Crunch.voice(master, NaN), normal);
  assert.notDeepEqual(loud, normal);
  assert.notDeepEqual(dry, normal);
});

test('the speech clock holds quantized samples for the same time at different device rates', () => {
  for (const sampleRate of [24000, 44100, 48000]) {
    const input = new SampleBuffer({ numberOfChannels: 1, sampleRate, length: 240 });
    const data = input.getChannelData(0);
    data.forEach((_, i) => { data[i] = 0.5 * (1 - i / data.length) * Math.sin(i * 0.43); });
    data[0] = 0.5;
    for (const [depth, clock, steps, wet] of [[0.64, 8198.325, 12, 0.624128], [1, 4830, 4, 0.86]]) {
      const output = Crunch.voice(input, depth).getChannelData(0);
      // Undo the wet branch's final one-pole low pass to inspect its quantized samples.
      const decay = Math.exp(-2 * Math.PI * (10500 - 2300 * depth) / sampleRate);
      let previous = 0, lastCode;
      const codes = new Set();
      output.forEach((value, i) => {
        const radio = (value - (1 - wet) * data[i]) / wet;
        const held = (radio - previous * decay) / (1 - decay);
        const code = held * (1 + 1.85 * depth) * steps / (0.5 * 1.5);
        assert.ok(Math.abs(code - Math.round(code)) < 0.0001);
        if (i && Math.floor(i * clock / sampleRate) === Math.floor((i - 1) * clock / sampleRate)) {
          assert.equal(Math.round(code) + 0, lastCode);
        }
        lastCode = Math.round(code) + 0;
        codes.add(lastCode);
        previous = radio;
      });
      assert.ok(codes.size >= 5 && codes.size <= 2 * steps + 1);
    }
  }
});

test('very quiet speech keeps its dynamics and grit, even below a full-scale quantizer step', () => {
  const render = (gain, depth) => {
    const input = new SampleBuffer({ numberOfChannels: 1, sampleRate: 48000, length: 4800 });
    const values = input.getChannelData(0);
    values.forEach((_, i) => { values[i] = gain * (0.32 * Math.sin(i * 0.029) + 0.12 * Math.sin(i * 0.24)); });
    return Crunch.voice(input, depth).getChannelData(0);
  };
  const dry = render(1, 0), normal = render(1, 0.64), quiet = render(1 / 256, 0.64), max = render(1, 1);
  const rms = data => Math.sqrt(data.reduce((sum, sample) => sum + sample ** 2, 0) / data.length);
  const difference = data => rms(data.map((x, i) => x - dry[i]));
  normal.forEach((x, i) => near(quiet[i] * 256, x));
  assert.ok(rms(normal) > 0.75 * rms(dry) && rms(normal) < 1.4 * rms(dry));
  assert.ok(difference(normal) > 0.15 * rms(dry));
  assert.ok(difference(max) > difference(normal) * 1.2);
});

test('voice keeps silence clean and prevents clipping or invalid samples in processed calls', () => {
  const input = new SampleBuffer({ numberOfChannels: 1, sampleRate: 24000, length: 10 });
  assert.deepEqual(Crunch.voice(input), input);
  input.getChannelData(0).set([2.5, -1.8, NaN, Infinity, -Infinity, 0.3]);
  for (const depth of [0.01, 0.64, 1]) {
    const output = Crunch.voice(input, depth).getChannelData(0);
    assert.ok(output.every(x => Number.isFinite(x) && Math.abs(x) < 0.961));
  }
  for (const mock of [null, undefined, { duration: 1 }]) assert.equal(Crunch.voice(mock), mock);
});
