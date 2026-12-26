// Exercise the actual synthesized waveforms without an audio device.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/crunch.js';

const script = readFileSync(new URL('../apps/signal-arcade/roarcast/versions/1.4.0/package/foley.js', import.meta.url), 'utf8');

async function setup(prewarm = false) {
  const events = {}, queue = [], played = [], built = [];
  const node = () => ({
    connect(target) { this.target = target; return target; },
    gain: { levels:[], setTargetAtTime(v,t) { this.levels.push([v,t]); }, cancelScheduledValues() {} }
  });
  const bus = { ...node(), threshold:{}, knee:{}, ratio:{}, attack:{}, release:{} };
  const context = {
    currentTime:0, destination:{}, createGain:node,
    createDynamicsCompressor:() => bus,
    decodeAudioData:async () => ({ duration:11 }),
    close:async () => { context.closed = true; },
    createBuffer(channels, length, sampleRate) {
      const data = Array.from({ length:channels }, () => new Float32Array(length));
      const buffer = { numberOfChannels:channels, length, sampleRate, getChannelData:i => data[i] };
      built.push(buffer);
      return buffer;
    },
    createBufferSource() {
      return { ...node(), playbackRate:{},
        start() { played.push(this); },
        stop() { this.stopped = true; }
      };
    }
  };
  const addEventListener = (type,fn) => { events[type] = fn; };
  const document = { addEventListener, hidden:false };
  const env = { AudioContext:function () { return context; }, atob, document, addEventListener, Crunch };
  if (prewarm) env.requestIdleCallback = fn => queue.push(fn);
  runInNewContext(script,env);
  assert.ok(await env.Foley.load());
  return { ...env, context, events, queue, built, played, bus };
}

test('Every pack has distinct stereo charge and strike sounds, with stronger charged variants', async () => {
  const { Foley, played, built, context, bus } = await setup();
  const shapes = new Set();
  for (const pack of [0,1,2,3]) for (const impact of [false,true]) {
    let base = 0;
    for (const active of [false,true]) {
      context.currentTime += .12;
      assert.ok(Foley.spell(pack,active,impact));
      const source = played.at(-1), buffer = source.buffer;
      assert.equal(source.target,bus);
      assert.ok(source.playbackRate.value >= .98 && source.playbackRate.value <= 1.02);
      assert.equal(buffer.numberOfChannels,2);
      const duration = buffer.length / buffer.sampleRate;
      assert.ok(impact ? duration > .30 && duration < .46 : duration > .15 && duration < .24);
      const l = buffer.getChannelData(0), r = buffer.getChannelData(1);
      let power = 0, side = 0, peak = 0;
      for (let i=0; i<l.length; i++) {
        power += ((l[i]+r[i])*.5)**2;
        side += ((l[i]-r[i])*.5)**2;
        peak = Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
      }
      assert.ok(peak < .35);
      assert.ok(side > .002 * power && side < .45 * power);
      const rms = Math.sqrt(power / buffer.length);
      assert.ok(rms > .032 && rms < .071);
      if (active) assert.ok(rms > 1.16 * base);
      else base = rms;
      assert.ok(Math.abs(l[0]) < .001 && Math.abs(l.at(-1)) < .003);
      shapes.add(Array.from(l.filter((_,i) => i%307 === 0)).join(','));
    }
  }
  assert.equal(shapes.size,16);
  assert.equal(played.length,16);
  assert.equal(built.length,16);
  assert.ok(built.reduce((n,b) => n + b.length * 8,0) < 1.5 * 1024 * 1024);
});

test('Fast repeats reuse the buffer and speech ducking and mute apply to every source', async () => {
  const { Foley, context, events, document, played, built, bus } = await setup();
  for (const value of [-1,4,.5,'2',null,undefined]) assert.equal(Foley.spell(value),false);
  assert.equal(played.length,0);
  assert.ok(Foley.spell(2,true,false));
  assert.ok(Foley.spell(2,true,false));
  assert.equal(played.length,1);
  context.currentTime = .12;
  assert.ok(Foley.spell(2,true,true));
  assert.equal(played.length,2);
  context.currentTime = .25;
  assert.ok(Foley.spell(2,true,false));
  assert.equal(played[0].buffer, played[2].buffer);
  assert.equal(built.length,2);
  Foley.duck(1.5);
  assert.deepEqual(bus.target.gain.levels, [[.24,.25],[1,1.75]]);
  Foley.volume(.36);
  assert.deepEqual(bus.target.target.gain.levels,[[.36,.25]]);
  assert.equal(bus.target.target.target,context.destination);
  Foley.mute(true);
  assert.ok(played.every(s => s.stopped));
  assert.equal(Foley.spell(0,true,true),false);
  Foley.mute(false);
  assert.ok(Foley.spell(0,true,true));
  document.hidden = true;
  events.visibilitychange();
  assert.ok(played.at(-1).stopped);
  assert.equal(Foley.spell(0),false);
});

test('Prewarming makes no sound and discards callbacks after the page closes', async () => {
  const { Foley, events, played, built, queue, context } = await setup(true);
  assert.equal(queue.length,1);
  queue.shift()();
  assert.equal(built.length,1);
  assert.equal(played.length,0);
  assert.ok(Foley.spell(0,false,false));
  assert.equal(played[0].buffer,built[0]);
  events.pagehide();
  assert.ok(context.closed && played[0].stopped);
  queue.shift()();
  assert.equal(built.length,1);
});
