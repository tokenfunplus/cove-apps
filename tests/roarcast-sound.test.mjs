import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../apps/signal-arcade/roarcast/versions/1.4.0/package/sound.js", import.meta.url), "utf8");

function setup(host = null, extras = {}) {
  const notices = [], spoken = [], events = {};
  const device = {
    voices: [
      { localService: false, lang: "en-US", default: true },
      { localService: true, lang: "ja-JP" },
      { localService: true, lang: "en-US" },
    ],
    getVoices() { return this.voices; },
    cancel() { spoken.at(-1)?.onerror(); },
    speak(line) { spoken.push(line); line.onstart(); },
  };
  const environment = {
    document: { addEventListener: (name, fn) => { events[name] = fn; } },
    addEventListener: (name, fn) => { events[name] = fn; },
    speechSynthesis: device,
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text; } },
    setTimeout, clearTimeout,
    ...extras,
  };
  runInNewContext(source, environment);
  const studio = environment.Studio;
  studio.init(host, message => notices.push(message));
  return { studio, device, notices, spoken, events, environment };
}

test("standalone only voices English locally and cancels stale lines", async () => {
  const { studio, spoken, notices, events, environment } = setup();
  assert.equal(studio.voiceMode(), "auto");
  await studio.say("Big bite!", "shark");
  await studio.say("Knockout!", "lion");
  assert.equal(spoken.length, 2);
  assert.equal(spoken[0].voice.localService, true);
  assert.equal(spoken[0].lang, "en-US");
  assert.ok(spoken[0].rate > spoken[1].rate);
  assert.ok(spoken[0].pitch > spoken[1].pitch);
  spoken[0].onerror();
  environment.document.hidden = true;
  events.visibilitychange();
  await studio.say("Hidden cue");
  environment.document.hidden = false;
  await studio.toggleVoice();
  assert.equal(studio.voiceMode(), "off");
  await studio.say("Muted cue");
  assert.equal(spoken.length, 2);
  assert.deepEqual(notices, []);
});

test("a late voice cannot replay a cancelled call or select a remote default", async () => {
  const { studio, device, spoken, notices } = setup(null, { setTimeout: fn => queueMicrotask(fn) });
  const local = device.voices.pop();
  await studio.say("No local English voice");
  assert.equal(spoken.length, 0);
  assert.match(notices[0], /local English voice/);
  const late = studio.say("Wait!");
  studio.stop();
  device.voices.push(local);
  await late;
  assert.equal(spoken.length, 0);
});

function cove(automatic) {
  const context = { speechAutoplay: false }, actions = [];
  return {
    actions,
    ui: { getContext: () => context },
    supports: name => name !== "speech.setAutoplay" || automatic,
    speech: {
      async speak(options) { actions.push({ ...options }); return { started: true }; },
      async stop() { actions.push("stop"); },
      async setAutoplay({ enabled }) {
        context.speechAutoplay = enabled;
        actions.push(enabled);
        return { enabled };
      },
    },
  };
}

test("Cove requests automatic reading only after opt-in and revokes on toggle", async () => {
  const host = cove(true);
  const { studio, spoken } = setup(host);
  assert.equal(studio.voiceMode(), "off");
  await studio.say("Too soon");
  assert.deepEqual(host.actions, []);
  await studio.toggleVoice();
  assert.equal(studio.voiceMode(), "auto");
  await studio.say("Rumble!");
  await studio.toggleVoice();
  assert.deepEqual(host.actions, [
    true, { text: "Rumble!", language: "en-US", rate: 1.14, autoplay: true }, "stop", false,
  ]);
  assert.equal(studio.voiceMode(), "off");
  assert.equal(spoken.length, 0);
});

test("preview requires a manual action and unsupported hosts stay silent", async () => {
  const host = cove(false);
  const { studio, spoken } = setup(host);
  assert.equal(studio.voiceMode(), "manual");
  await studio.say("Skipped");
  await studio.say("Approved?", "host", true);
  assert.deepEqual(host.actions, [{ text: "Approved?", language: "en-US", rate: 1.14 }]);
  host.supports = () => false;
  assert.equal(studio.voiceMode(), "none");
  await studio.say("Disabled", "host", true);
  assert.equal(host.actions.length, 1);
  assert.equal(spoken.length, 0);
});

test("declining or losing Cove autoplay never substitutes browser speech", async () => {
  const host = cove(true);
  host.speech.setAutoplay = async () => ({ enabled: false });
  host.ui.onContextChange = listener => { host.emit = listener; };
  const { studio, spoken, notices } = setup(host);
  await studio.toggleVoice();
  await studio.say("Declined");
  assert.equal(studio.voiceMode(), "off");
  assert.deepEqual(host.actions, []);
  const context = host.ui.getContext();
  context.speechAutoplay = true;
  await studio.say("Remembered");
  host.emit({ speechPlayback: "playing" });
  host.emit({ speechPlayback: "failed" });
  host.emit({ speechPlayback: "failed" });
  context.speechAutoplay = false;
  await studio.say("Revoked");
  assert.equal(host.actions.length, 1);
  assert.equal(notices.length, 1);
  assert.equal(spoken.length, 0);
});

function narration(lang = "en", { automatic = true, approved = true } = {}) {
  const host = cove(automatic);
  const context = host.ui.getContext();
  Object.assign(context, {
    speechAutoplay: approved,
    speechPlayback: "idle",
    speechNarrationAvailable: true,
    modelRoles: ["announcer"],
    speechRoles: [{ id: "announcer", languages: ["zh", "ja"] }],
  });
  host.ui.onContextChange = listener => {
    host.emit = changes => listener(Object.assign(context, changes));
  };
  const reads = [];
  host.speech.read = async options => {
    reads.push({ ...options });
    return { accepted: true };
  };
  const L10n = { lang, t: text => text };
  return { host, reads, context, L10n, ...setup(host, { L10n }) };
}

test("managed narration wins in three languages, with only compatible assigned roles", async () => {
  for (const lang of ["zh", "ja", "en"]) {
    const { studio, reads, host, spoken } = narration(lang);
    assert.equal(studio.engine(), "managed");
    assert.equal(studio.hasVoice(), false);
    assert.equal(await studio.say("Goal!", "final"), true);
    const expected = { text: "Goal!", language: lang, controls: "app", rate: 1.01, autoplay: true };
    if (lang !== "en") expected.role = "announcer";
    assert.deepEqual(reads, [expected]);
    assert.deepEqual(host.actions, []);
    assert.deepEqual(spoken, []);
  }
  for (const roles of [{ modelRoles: [] }, { speechRoles: [] }, { speechRoles: undefined }]) {
    const { studio, reads, context } = narration("ja");
    Object.assign(context, roles);
    assert.equal(await studio.say("Default"), true);
    assert.equal("role" in reads[0], false);
  }
});

test("a read-only speech host works without device speech, and Korean stays on device", async () => {
  const { studio, host, reads, L10n, spoken } = narration("ko");
  assert.equal(studio.engine(), "device");
  assert.equal(await studio.say("On air"), true);
  assert.deepEqual(host.actions, [{ text: "On air", language: "ko-KR", controls: "app", rate: 1.14, autoplay: true }]);
  await studio.waitForEnd(1000);
  studio.stop();
  host.supports = method => method !== "speech.speak";
  assert.equal(studio.engine(), "none");
  assert.equal(await studio.say("Unsupported"), false);
  assert.equal(reads.length, 0);
  L10n.lang = "en";
  assert.equal(studio.engine(), "managed");
  assert.equal(await studio.say("Supported"), true);
  assert.equal(reads.length, 1);
  assert.deepEqual(spoken, []);
});

test("older hosts must advertise both read and multilingual narration to route to a model", async () => {
  const { studio, host, context, reads } = narration("zh");
  context.speechNarrationAvailable = false;
  assert.equal(studio.engine(), "device");
  assert.equal(await studio.say("Device"), true);
  assert.equal(host.actions[0].language, "zh-CN");
  context.speechNarrationAvailable = true;
  host.supports = key => key !== "speech.read";
  assert.equal(studio.engine(), "device");
  assert.equal(reads.length, 0);
});

test("managed reads preserve manual review and never enable autoplay implicitly", async () => {
  const manual = narration("ja", { automatic: false, approved: false });
  assert.equal(manual.studio.voiceMode(), "manual");
  assert.equal(await manual.studio.say("Skipped"), false);
  assert.equal(await manual.studio.say("Review", "host", true), true);
  assert.deepEqual(manual.reads, [{ text: "Review", language: "ja", controls: "app", role: "announcer", rate: 1.14 }]);
  assert.deepEqual(manual.host.actions, []);
  const { studio, host, reads } = narration("zh", { approved: false });
  assert.equal(studio.voiceMode(), "off");
  assert.equal(await studio.say("Not enabled", "host", true), false);
  assert.deepEqual(host.actions, []);
  assert.deepEqual(reads, []);
  await studio.toggleVoice();
  assert.equal(await studio.say("Enabled"), true);
  assert.equal(reads[0].autoplay, true);
  host.emit({ speechPlayback: "preparing" });
  const end = studio.waitForEnd(1000);
  host.emit({ speechAutoplay: false });
  await end;
  assert.equal(await studio.say("Revoked"), false);
  assert.deepEqual(host.actions, [true, "stop"]);
});

test("decline, rejection and later synthesis failure never trigger another speech engine", async () => {
  const { studio, host, notices, spoken } = narration();
  host.speech.read = async () => ({ accepted: false });
  assert.equal(await studio.say("Declined"), false);
  await studio.waitForEnd(1000);
  assert.deepEqual(notices, []);
  host.speech.read = async () => { throw Error("Private runtime diagnostics"); };
  assert.equal(await studio.say("Failed"), false);
  assert.deepEqual(notices, ["Check your installed Cove speech model and permission."]);
  host.speech.read = async () => ({ accepted: true });
  assert.equal(await studio.say("Next"), true);
  host.emit({ speechPlayback: "preparing" });
  const end = studio.waitForEnd(1000);
  host.emit({ speechPlayback: "failed" });
  await end;
  assert.deepEqual(host.actions, []);
  assert.deepEqual(spoken, []);
});

test("managed wait spans pending acceptance, preparation and playback and is scoped to a cue", async () => {
  const { studio, host } = narration();
  const ticket = Promise.withResolvers();
  host.speech.read = () => ticket.promise;
  const request = studio.say("Stand by");
  let finished = false;
  const wait = studio.waitForEnd(1000).then(() => { finished = true; });
  host.emit({ speechPlayback: "idle" });
  await Promise.resolve();
  assert.equal(finished, false);
  host.emit({ speechPlayback: "preparing" });
  ticket.resolve({ accepted: true });
  assert.equal(await request, true);
  host.emit({ speechPlayback: "playing" });
  const second = studio.waitForEnd(1000);
  await Promise.resolve();
  assert.equal(finished, false);
  host.emit({ speechPlayback: "idle" });
  await Promise.all([wait, second]);
  assert.equal(finished, true);
  assert.deepEqual(host.actions, []);
});

test("a cancelled or replaced request cannot release a later call, timers stay bounded", async () => {
  const { studio, host, environment, events } = narration();
  const timers = new Map();
  environment.setTimeout = (fn, delay) => { timers.set(fn, delay); return fn; };
  environment.clearTimeout = key => timers.delete(key);
  const slow = Promise.withResolvers();
  host.speech.read = () => slow.promise;
  const first = studio.say("Old");
  const oldWait = studio.waitForEnd(999999);
  assert.equal([...timers.values()][0], 12000);
  host.speech.read = async () => ({ accepted: true });
  const next = studio.say("New");
  await oldWait;
  assert.equal(await first, false);
  assert.equal(await next, true);
  assert.equal(timers.size, 0);
  const expires = studio.waitForEnd(20);
  const waits = studio.waitForEnd(200);
  slow.resolve({ accepted: false });
  await Promise.resolve();
  assert.deepEqual([...timers.values()], [20, 200]);
  [...timers.keys()][0]();
  await expires;
  assert.deepEqual([...timers.values()], [200]);
  events.roarlanguage();
  await waits;
  assert.equal(timers.size, 0);
  assert.deepEqual(host.actions, ["stop", "stop"]);
});

test("standalone discovery reports only a matching local voice and confirms start", async () => {
  const { studio, device, spoken, events } = setup(null, { L10n: { lang: "ko" } });
  assert.equal(studio.engine(), "device");
  device.voices.push({ localService: false, lang: "ko-KR", default: true });
  assert.equal(studio.hasVoice(), false);
  device.voices.push({ localService: true, lang: "ko-KR" });
  assert.equal(studio.hasVoice(), true);
  device.speak = line => spoken.push(line);
  let started;
  const request = studio.say("Local only").then(value => { started = value; });
  await Promise.resolve();
  assert.equal(started, undefined);
  assert.equal(spoken[0].voice.localService, true);
  spoken[0].onstart();
  await request;
  assert.equal(started, true);
  const cancelled = studio.say("Cancel");
  events.pagehide();
  assert.equal(await cancelled, false);
  const unsupported = setup(null, { speechSynthesis: undefined });
  assert.equal(unsupported.studio.engine(), "none");
  assert.equal(unsupported.studio.hasVoice(), false);
});


test("original Foley samples have bounded layers, distinct calls and gain controls", async () => {
  const layers=[], params=[];
  function parameter() {
    const set=(v,t)=>params.push([v,t]);
    return {setValueAtTime:set, exponentialRampToValueAtTime:set, linearRampToValueAtTime:set, cancelScheduledValues(){}, setTargetAtTime:set};
  }
  function node() {
    return {connect(next){return next;},threshold:{},knee:{},ratio:{},attack:{},release:{},gain:parameter(),playbackRate:parameter(),
      start(time,offset){this.startTime=time;this.offset=offset;},
      stop(time){if (time!==undefined) layers.push([this.offset,this.startTime,time-this.startTime]);}};
  }
  class AudioContext {
    currentTime=0;
    createDynamicsCompressor=node;
    createGain=node;
    createBufferSource=node;
    async decodeAudioData(bytes) {
      assert.equal(Buffer.from(bytes).subarray(0,3).toString(),"ID3");
      return {duration:11};
    }
  }
  const env={AudioContext,document:{addEventListener(){}},addEventListener(){},atob};
  runInNewContext(readFileSync(new URL("../apps/signal-arcade/roarcast/versions/1.4.0/package/foley.js",import.meta.url),"utf8"),env);
  const {Foley}=env;
  assert.equal(await Foley.load(),true);
  const calls=[];
  for(const name of ["shark","lion","octopus","whoosh","hit","block","combo","pick","undo","lock","flip","heal","steal","win","lose","roar","crowd"]){
    const start=layers.length;
    assert.equal(Foley.play(name),true);
    assert.ok(layers.length>start);
    calls.push(layers.slice(start));
  }
  assert.equal(new Set(calls.slice(0,3).map(c=>JSON.stringify(c.map(l=>l[0])))).size,3);
  assert.ok(calls[6].some(l=>l[1]>.35));
  assert.ok(layers.every(([offset,start,duration])=>offset>=0 && start>=0 && duration>0 && duration<4));
  Foley.duck(1.5);
  assert.deepEqual(params.slice(-2),[[0.24,0],[1,1.5]]);
  Foley.volume(10);
  assert.equal(params.at(-1)[0],1);
  Foley.mute(true);
  assert.equal(Foley.play("hit"),false);
});
test("each offline announcement has a caption and a distinct embedded recording",()=>{
  const env = {};
  runInNewContext(readFileSync(new URL("../apps/signal-arcade/roarcast/versions/1.4.0/package/voice.js",import.meta.url),"utf8"),env);
  const clips=Object.values(env.VoicePack);
  assert.equal(new Set(clips.map(c=>c.data)).size,12);
  assert.ok(clips.every(c=>c.text && c.data.startsWith("data:audio/mpeg;base64,") && c.data.length>10000));
});
