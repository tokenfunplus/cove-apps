import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const code = readFileSync(new URL("../package/music.js", import.meta.url), "utf8");
const initial = {track:"shuffle", music:38, muted:false, cues:true, cueVolume:55, ambient:{}};

function setUp(webAudio = true) {
  const media = [], sources = [], gains = [], tones = [], timers = new Map();
  const log = {errors:0};
  let id = 0;
  class Audio {
    constructor() {
      media.push(this);
      this.paused = true;
    }
    set src(value) {
      assert.equal(this.crossOrigin, "anonymous");
      this.path = value;
    }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    load() {}
    removeAttribute() { this.path = ""; }
  }
  class Param {
    cancelScheduledValues() {}
    setTargetAtTime(value) { this.value = value; }
    setValueAtTime(value) { this.value = value; }
    linearRampToValueAtTime(value) { this.peak = value; }
    exponentialRampToValueAtTime(value) { this.value = value; }
  }
  class Node {
    connect(target) { this.target = target; return target; }
    disconnect() { this.target = null; }
    start(time) { this.startAt = time; }
    stop(time) { this.stopAt = time ?? 0; }
    getFloatTimeDomainData(buffer) { buffer.fill(.02); }
  }
  class AudioContext {
    constructor() {
      log.ctx = this;
      this.state = "suspended";
      this.destination = new Node();
      this.currentTime = 0;
    }
    async resume() { this.state = "running"; }
    async suspend() { this.state = "suspended"; }
    createAnalyser() { return new Node(); }
    createMediaElementSource(audio) { return audio.node = new Node(); }
    createGain() {
      const node = new Node();
      node.gain = new Param();
      gains.push(node);
      return node;
    }
    createOscillator() {
      const osc = new Node();
      osc.frequency = new Param();
      tones.push(osc);
      return osc;
    }
    createBiquadFilter() { return Object.assign(new Node(), {frequency:{}, Q:{}}); }
    createBufferSource() { const node = new Node(); sources.push(node); return node; }
    createBuffer(n, length, rate) {
      const channels = Array.from({length:n}, () => new Float32Array(length));
      return {duration:length / rate, getChannelData:i => channels[i]};
    }
  }
  const sandbox = vm.createContext({
    Audio, AudioContext, window:webAudio ? {AudioContext} : {},
    setTimeout(fn) { timers.set(++id, fn); return id; },
    clearTimeout(key) { timers.delete(key); }
  });
  const make = vm.runInContext(code + "\ncreateTideMusic", sandbox);
  const engine = make(() => log.errors++);
  const mix = overrides => engine.configure({...initial, ...overrides});
  const expire = () => {
    for (const [key, fn] of timers) {
      timers.delete(key);
      fn();
    }
  };
  return {engine, mix, media, log, sources, tones, gains, expire};
}

test("starts only with a gesture, shuffles each recording once, then loops the chosen track", () => {
  const {engine, mix, media} = setUp();
  mix({});
  assert.equal(media.length, 0);
  engine.start();
  const paths = [media[0].path];
  for (let i = 1; i < 6; i++) {
    media.at(-1).paused = true;
    media.at(-1).onended();
    paths.push(media.at(-1).path);
  }
  assert.equal(new Set(paths.slice(0, 5)).size, 5);
  assert.notEqual(paths[4], paths[5]);
  mix({track:"calmant"});
  assert.equal(media.at(-1).path, "music/calmant.mp3");
  assert.equal(media.at(-1).loop, true);
  engine.pause();
  assert.ok(media.every(item => item.paused));
  engine.start();
  assert.equal(media.length, 7);
  assert.equal(media.at(-1).paused, false);
  engine.stop();
  assert.ok(media.every(item => !item.path));
});

test("hard mute silences crossfades and scheduled cues, and pause preserves the ending fade", () => {
  const {engine, mix, media, log, tones, gains, expire} = setUp();
  mix({muted:true});
  engine.start();
  assert.equal(media.length, 0);
  assert.equal(log.ctx, undefined);
  mix({});
  engine.cue("inhale", 4);
  mix({track:"calmant"});
  assert.equal(media.filter(item => !item.paused).length, 2);
  assert.ok(engine.level() > 0);
  mix({muted:true, track:"calmant"});
  assert.equal(engine.level(), 0);
  assert.ok(media.every(item => item.paused));
  assert.ok(tones.every(tone => tone.stopAt === 0));
  assert.equal(gains[0].gain.value, 0);
  assert.equal(log.ctx.state, "suspended");
  mix({track:"calmant"});
  engine.setNarration(true);
  assert.equal(gains[2].gain.value, .44);
  engine.fade(.25);
  engine.pause();
  assert.equal(log.ctx.state, "suspended");
  engine.start();
  assert.equal(gains[1].gain.value, .25);
  assert.equal(gains[2].gain.value, 1);
  assert.equal(log.ctx.state, "running");
  expire();
  assert.equal(media.at(-1).paused, false);
  engine.stop();
});

test("mixes six active layers without loading music, retires quiet layers, and cleans up", () => {
  const {engine, mix, media, sources, log, expire} = setUp();
  const ambient = {ocean:30, rain:20, night:10, stream:20, forest:50, fire:35};
  mix({track:"off", ambient});
  engine.start();
  assert.equal(media.length, 0);
  assert.equal(sources.length, 17);
  for (const source of sources) {
    assert.ok(source.loop);
    assert.ok(source.buffer.getChannelData(0).some(value => value !== 0));
  }
  mix({track:"off", ambient:{ocean:60}});
  mix({track:"off", ambient:{ocean:60, rain:10}});
  expire();
  assert.equal(sources.filter(source => source.stopAt === undefined).length, 5);
  engine.stop();
  assert.equal(log.ctx.state, "suspended");
  assert.ok(sources.every(source => source.stopAt === 0));
});

test("eyes-closed tones distinguish all phases and the chime cannot stop a restarted session", () => {
  const {engine, mix, tones, log, expire} = setUp();
  mix({track:"off"});
  engine.start();
  for (const phase of ["inhale", "hold", "exhale"]) engine.cue(phase, 4);
  assert.deepEqual(tones.map(tone => tone.frequency.value), [262,330,392,330,392,330,262]);
  assert.ok(tones[3].target.gain.peak < tones[0].target.gain.peak);
  engine.fade(0);
  engine.finish();
  assert.deepEqual(tones.slice(7).map(tone => tone.frequency.value), [262,392,523]);
  engine.start();
  expire();
  assert.equal(log.ctx.state, "running");
  engine.finish();
  expire();
  assert.equal(log.ctx.state, "suspended");
  mix({track:"off", cues:false});
  engine.start();
  engine.cue("inhale", 4);
  engine.finish();
  assert.equal(tones.length, 13);
});

test("without Web Audio, music still works and unsupported effects report once", () => {
  const {engine, mix, media, log} = setUp(false);
  mix({cues:false});
  engine.start();
  assert.equal(log.errors, 0);
  engine.setNarration(true);
  engine.fade(.5);
  assert.equal(media[0].volume, .38 * .5 * .44);
  mix({ambient:{stream:45}});
  mix({ambient:{stream:46}});
  assert.equal(log.errors, 1);
  engine.finish();
  assert.ok(media[0].paused);
});
