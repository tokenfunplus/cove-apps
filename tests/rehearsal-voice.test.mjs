import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate as tick } from "node:timers/promises";
import "../apps/cove/rehearsal/versions/0.11.0/package/dialogue.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/scenes.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/call.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/voice.js";

const { create } = globalThis.RehearsalVoice;

function harness(t, { initial = {}, disabled = [] } = {}) {
  const events = [];
  const calls = [];
  const listeners = new Set();
  const pending = [];
  let context = {
    surface: "page",
    speechNarrationAvailable: true,
    speechPlayback: "idle",
    speechRecording: "idle",
    speechAutoplay: false,
    ...initial,
  };
  const host = {
    supports: (method) => !disabled.includes(method),
    ui: {
      getContext: () => context,
      onContextChange(listener) {
        listeners.add(listener);
        listener(context);
        return () => listeners.delete(listener);
      },
    },
    speech: {
      async setAutoplay({ enabled }) {
        calls.push(["setAutoplay", { enabled }]);
        return { enabled };
      },
      async endCall() {
        calls.push(["endCall"]);
        return { ended: true };
      },
      record(options) {
        calls.push(["record", options]);
        const operation = Promise.withResolvers();
        pending.push(operation);
        return operation.promise;
      },
      async stopRecording() {
        calls.push(["stopRecording"]);
        return { stopped: true };
      },
      async read(options) {
        calls.push(["read", options]);
        return { accepted: true };
      },
      async speak(options) {
        calls.push(["speak", options]);
        return { started: true };
      },
      async stop() {
        calls.push(["stop"]);
        return { stopped: true };
      },
    },
  };
  const voice = create(host, (state) => events.push(state.phase));
  const update = (values) => {
    context = { ...context, ...values };
    listeners.forEach((listener) => listener(context));
  };
  t.after(() => voice.dispose());
  return { host, voice, update, events, calls, pending, listeners };
}

test("the microphone opens in the click turn and Done waits for the original transcript", async (t) => {
  const { voice, update, events, pending, calls } = harness(t);
  assert.deepEqual(events, []);
  const result = voice.record("zh");
  assert.deepEqual(calls, [["record", { language: "zh" }]]);
  update({ speechRecording: "opening" });
  update({ speechRecording: "recording" });
  update({ speechInputLevel: 4 });
  await assert.rejects(voice.read("Hello", "en"), { code: "busy" });
  await assert.rejects(voice.record("en"), { code: "busy" });
  await Promise.all([voice.finish(), voice.finish()]);
  update({ speechRecording: "transcribing" });
  update({ speechRecording: "idle" });
  assert.equal(voice.state.phase, "transcribing");
  pending[0].resolve({ text: "   \u660e\u65e9\u53ef\u4ee5\u5417\uff1f " });
  assert.equal(await result, "\u660e\u65e9\u53ef\u4ee5\u5417\uff1f");
  assert.deepEqual(events, ["opening", "recording", "transcribing", "idle"]);
  assert.deepEqual(calls, [["record", { language: "zh" }], ["stopRecording"]]);
});

test("unsupported surfaces leave typing available and cannot start any tool", async (t) => {
  for (const options of [
    { initial: { surface: "inline" } },
    { initial: { connected: false } },
    { disabled: ["speech.stop", "speech.stopRecording"] },
    { disabled: ["speech.speak", "speech.read", "speech.record"] },
  ]) {
    const { voice, calls } = harness(t, options);
    assert.equal(voice.state.canRead, false);
    assert.equal(voice.state.canRecord, false);
    await assert.rejects(voice.record("en"), { code: "unavailable" });
    await assert.rejects(voice.read("Test", "en"), { code: "unavailable" });
    assert.deepEqual(calls, []);
  }
  const noHost = create(null);
  assert.equal(noHost.state.canRead, false);
  assert.equal(noHost.state.canRecord, false);
  await noHost.dispose();
});

test("no input, missing tools and denied grants return sanitized errors and preserve retry", async (t) => {
  const { voice, pending, host } = harness(t);
  for (const reason of [
    "no_signal",
    "no_speech",
    "no_transcript",
    "model_required",
    "microphone_unavailable",
  ]) {
    const result = voice.record("en");
    pending.at(-1).resolve({ text: " ", reason });
    await assert.rejects(result, { code: reason.startsWith("no_") ? "no_speech" : reason });
    assert.equal(voice.state.busy, false);
  }
  const denied = voice.record("en");
  pending.at(-1).reject(new Error("Allow speech.record in App settings first. Sensitive details."));
  await assert.rejects(denied, { code: "denied", message: "denied" });
  host.speech.record = () => {
    throw new Error("Another App request is in progress.");
  };
  await assert.rejects(voice.record("en"), { code: "busy" });
  assert.equal(voice.state.phase, "idle");
});

test("cancellation during setup and transcription invalidates results without touching another take", async (t) => {
  const { voice, pending, calls, update } = harness(t);
  const first = voice.record("en");
  await voice.finish();
  assert.equal(await first, null);
  const second = voice.record("en");
  update({ speechRecording: "recording" });
  await voice.finish();
  update({ speechRecording: "transcribing" });
  await voice.cancel();
  assert.equal(await second, null);
  await assert.rejects(voice.record("en"), { code: "busy" });
  update({ speechRecording: "idle" });
  const third = voice.record("en");
  pending[0].reject(new Error("Interrupted"));
  pending[1].resolve({ text: "Wrong draft" });
  pending[2].resolve({ text: "Correct draft" });
  assert.equal(await third, "Correct draft");
  assert.equal(calls.filter(([name]) => name === "stopRecording").length, 2);
});

test("managed playback needs a playing or preparing edge before idle counts as completion", async (t) => {
  const { voice, update, events, calls } = harness(t);
  const playing = voice.read("Please check again.", "en");
  await Promise.resolve();
  update({ width: 400 });
  assert.equal(voice.state.phase, "preparing");
  await assert.rejects(voice.record("en"), { code: "busy" });
  update({ speechPlayback: "preparing" });
  update({ speechPlayback: "playing" });
  assert.equal(voice.state.phase, "playing");
  update({ speechPlayback: "idle" });
  await playing;
  assert.deepEqual(events, ["preparing", "playing", "idle"]);
  assert.deepEqual(calls, [["read", { text: "Please check again.", language: "en", controls: "app" }]]);
});

test("pre-narration hosts select a device voice with explicit locale, never a Japanese default", async (t) => {
  const { voice, update, calls } = harness(t, { initial: { speechNarrationAvailable: false } });
  for (const [lang, locale] of [
    ["zh", "zh-CN"],
    ["en", "en-US"],
  ]) {
    const spoken = voice.read("Test", lang);
    assert.deepEqual(calls.at(-1), ["speak", { text: "Test", language: locale, controls: "app" }]);
    update({ speechPlayback: "playing" });
    update({ speechPlayback: "idle" });
    await spoken;
  }
  await assert.rejects(voice.read("Test", "es"), { code: "unavailable" });
  await assert.rejects(voice.read("x".repeat(16385), "en"), { code: "unavailable" });
});

test("failure does not start a second reading without a click", async (t) => {
  const { voice, update, calls, host } = harness(t);
  const first = voice.read("Try again?", "zh");
  update({ speechPlayback: "preparing" });
  update({ speechPlayback: "failed", speechError: "Speech synthesis failed." });
  await assert.rejects(first, { code: "playback_failed" });
  assert.equal(calls.length, 1);
  const device = voice.read("Try again?", "zh", true);
  update({ width: 320 });
  update({ speechPlayback: "playing" });
  await voice.cancel();
  await device;
  assert.deepEqual(
    calls.map(([name]) => name),
    ["read", "speak", "stop"],
  );
  update({ speechPlayback: "idle" });
  host.speech.read = async () => ({ accepted: false });
  await voice.read("Try again?", "en");
  assert.equal(voice.state.busy, false);
  assert.equal(calls.length, 3);
});

test("a hidden document stops recording once and never resumes on focus", async (t) => {
  const page = new EventTarget();
  globalThis.document = page;
  t.after(() => {
    delete globalThis.document;
  });
  const { voice, host, calls, listeners, pending, update } = harness(t);
  const stopping = Promise.withResolvers();
  host.speech.stopRecording = () => {
    calls.push(["stopRecording"]);
    return stopping.promise;
  };
  const result = voice.record("en");
  update({ speechRecording: "recording" });
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(voice.state.phase, "stopping");
  pending[0].resolve({ text: "Late" });
  assert.equal(await result, null);
  update({ speechRecording: "idle" });
  stopping.resolve({ stopped: true });
  await Promise.resolve();
  await assert.rejects(voice.record("en"), { code: "unavailable" });
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls.length, 2);
  await voice.dispose();
  assert.equal(listeners.size, 0);
  assert.equal(voice.state.canRecord, false);
});

test("a failed stop keeps the microphone control usable and a discarded transcript cannot return", async (t) => {
  const { voice, host, pending, update } = harness(t);
  const result = voice.record("en");
  update({ speechRecording: "recording" });
  host.speech.stopRecording = async () => {
    throw new Error("Interrupted stop");
  };
  await assert.rejects(voice.finish(), { code: "record_failed" });
  assert.equal(voice.state.phase, "recording");
  await voice.cancel();
  assert.equal(await result, null);
  assert.equal(voice.state.phase, "recording");
  host.speech.stopRecording = async () => ({ stopped: true });
  await voice.cancel();
  assert.equal(voice.state.phase, "idle");
  pending[0].resolve({ text: "Discarded" });
});

test("late approval of a canceled device reading cannot start unattended playback", async (t) => {
  const { voice, host, calls, update } = harness(t);
  const approval = Promise.withResolvers();
  host.speech.speak = () => approval.promise;
  const reading = voice.read("One line", "en", true);
  await voice.cancel();
  await reading;
  update({ speechPlayback: "playing" });
  approval.resolve({ started: true });
  await Promise.resolve();
  assert.deepEqual(calls, [["stop"], ["stop"]]);
  assert.equal(voice.state.busy, false);
});

test("stale managed acceptance cannot affect a new reading", async (t) => {
  const { voice, host, calls, update } = harness(t);
  const approval = Promise.withResolvers();
  host.speech.read = () => approval.promise;
  const first = voice.read("First", "en");
  await voice.cancel();
  await first;
  const second = voice.read("Second", "zh", true);
  update({ speechPlayback: "playing" });
  approval.resolve({ accepted: true });
  await Promise.resolve();
  assert.equal(voice.state.phase, "playing");
  assert.deepEqual(
    calls.map(([name]) => name),
    ["stop", "speak"],
  );
  update({ speechPlayback: "idle" });
  await second;
});

test("call controls require explicit automatic playback approval and host support", async (t) => {
  for (const feature of ["endCall", "setAutoplay", "record", "stop"]) {
    const { voice, calls } = harness(t, { disabled: ["speech." + feature] });
    assert.equal(voice.state.canCall, false);
    await assert.rejects(voice.setAutoplay(true), { code: "unavailable" });
    assert.deepEqual(calls, []);
  }
  const { voice, calls, host, update } = harness(t);
  assert.equal(voice.state.canCall, true);
  assert.equal(voice.state.autoplay, false);
  await assert.rejects(voice.record("zh", "call"), { code: "denied" });
  await assert.rejects(voice.read("Test", "zh", false, true), { code: "denied" });
  assert.deepEqual(calls, []);
  assert.equal(await voice.setAutoplay(true), true);
  assert.equal(voice.state.autoplay, true);
  assert.equal(await voice.setAutoplay(false), false);
  assert.deepEqual(calls, [
    ["setAutoplay", { enabled: true }],
    ["setAutoplay", { enabled: false }],
  ]);
  host.speech.setAutoplay = async () => ({ enabled: false });
  assert.equal(await voice.setAutoplay(true), false);
  update({ speechAutoplay: true });
  assert.equal(voice.state.autoplay, true);
});

test("a live Chinese call uses automatic capture and waits for audible playback and acceptance", async (t) => {
  const { voice, calls, pending, update, host } = harness(t, {
    initial: { speechAutoplay: true, speechOutputLevelAvailable: true },
  });
  await assert.rejects(voice.record("zh", "continue"), { code: "unavailable" });
  const first = voice.record("zh", "call");
  assert.deepEqual(calls[0], ["record", { language: "zh", mode: "call" }]);
  update({ speechRecording: "recording", speechVoiceActivity: "speaking", speechInputLevel: 3 });
  assert.equal(voice.state.activity, "speaking");
  assert.equal(voice.state.level, 0.6);
  update({ speechVoiceActivity: "pause", speechInputLevel: 0 });
  assert.equal(voice.state.activity, "pause");
  update({ speechRecording: "transcribing" });
  update({ speechRecording: "idle" });
  pending[0].resolve({ text: "\u4f60\u597d" });
  assert.equal(await first, "\u4f60\u597d");
  assert.equal(voice.state.level, 0);
  await assert.rejects(voice.record("zh", "continue"), { code: "unavailable" });
  const acceptance = Promise.withResolvers();
  host.speech.read = (options) => {
    calls.push(["read", options]);
    return acceptance.promise;
  };
  const reply = voice.read("\u60a8\u597d", "zh", false, true);
  assert.deepEqual(calls[1], [
    "read",
    {
      text: "\u60a8\u597d",
      language: "zh",
      controls: "app",
      autoplay: true,
      visualize: true,
    },
  ]);
  update({ speechPlayback: "preparing" });
  update({ speechPlayback: "playing", speechOutputLevel: 0.55 });
  assert.equal(voice.state.level, 0.55);
  await assert.rejects(voice.record("zh", "continue"), { code: "busy" });
  update({ speechPlayback: "idle", speechOutputLevel: 0 });
  assert.equal(voice.state.busy, true);
  acceptance.resolve({ accepted: true });
  await reply;
  const next = voice.record("zh", "continue");
  assert.deepEqual(calls[2], ["record", { language: "zh", mode: "continue" }]);
  await voice.endCall();
  pending[1].resolve({ text: "Too late" });
  assert.equal(await next, null);
  assert.deepEqual(calls.slice(3), [["endCall"], ["stop"]]);
  await assert.rejects(voice.record("zh", "continue"), { code: "unavailable" });
});

test("Send now only ends a voiced turn once and keeps the next turn automatic", async (t) => {
  const { voice, calls, update, pending } = harness(t, { initial: { speechAutoplay: true } });
  const replies = [];
  const ai = {
    available: () => true,
    async callReply(_session, _id, text) {
      replies.push(text);
      return "Next?";
    },
  };
  const call = RehearsalCall.create(
    voice,
    ai,
    () => {},
    () => true,
  );
  const done = call.start(RehearsalScenes.start("deadline", "zh"));
  t.after(() => call.end());
  call.sendNow();
  update({ speechRecording: "recording", speechVoiceActivity: "waiting" });
  call.sendNow();
  assert.equal(calls.length, 1);
  update({ speechVoiceActivity: "speaking" });
  assert.equal(call.canSend(), true);
  update({ speechVoiceActivity: "pause" });
  assert.equal(call.canSend(), true);
  await Promise.all([call.sendNow(), call.sendNow()]);
  assert.equal(call.canSend(), false);
  update({ speechRecording: "transcribing" });
  call.sendNow();
  assert.equal(calls.filter(([name]) => name === "stopRecording").length, 1);
  assert.deepEqual(replies, []);
  update({ speechRecording: "idle" });
  pending[0].resolve({ text: "First" });
  await tick();
  assert.equal(calls.at(-1)[0], "read");
  update({ speechPlayback: "playing" });
  update({ speechPlayback: "idle" });
  await tick();
  assert.deepEqual(calls.at(-1), ["record", { language: "zh", mode: "continue" }]);
  update({ speechRecording: "recording", speechVoiceActivity: "speaking" });
  call.sendNow();
  call.toggleMute();
  pending[1].resolve({ text: "Discarded" });
  await tick();
  assert.equal(call.canSend(), false);
  assert.deepEqual(replies, ["First"]);
  call.end();
  assert.equal((await done).turns, 1);
});

test("failed or declined automatic playback never authorizes the next capture", async (t) => {
  const { voice, host, pending, update, calls } = harness(t, { initial: { speechAutoplay: true } });
  const first = voice.record("zh", "call");
  pending[0].resolve({ text: "Test" });
  await first;
  const preparation = voice.read("Test", "zh", false, true);
  update({ speechPlayback: "preparing" });
  update({ speechPlayback: "idle" });
  await assert.rejects(preparation, { code: "playback_failed" });
  await assert.rejects(voice.record("zh", "continue"), { code: "unavailable" });
  host.speech.read = async () => ({ accepted: false });
  await assert.rejects(voice.read("Test", "zh", false, true), { code: "playback_failed" });
  const reading = voice.read("Test", "zh", true, true);
  assert.deepEqual(calls.at(-1), [
    "speak",
    { language: "zh-CN", text: "Test", controls: "app", autoplay: true },
  ]);
  update({ speechPlayback: "playing" });
  await Promise.all([voice.endCall(), voice.endCall(), assert.rejects(reading, { code: "cancelled" })]);
  assert.equal(calls.filter(([method]) => method === "endCall").length, 1);
  update({ speechPlayback: "idle" });
  assert.equal(voice.state.busy, false);
});

test("hiding, disconnection or revocation abort the call even between turns", async (t) => {
  const page = new EventTarget();
  globalThis.document = page;
  t.after(() => {
    delete globalThis.document;
  });
  const { voice, update, calls, pending } = harness(t, { initial: { speechAutoplay: true } });
  const first = voice.record("zh", "call");
  pending[0].resolve({ text: "Done" });
  await first;
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  await voice.endCall();
  assert.equal(voice.state.canCall, false);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(voice.state.canCall, true);
  assert.deepEqual(
    calls.map(([method]) => method),
    ["record", "endCall", "stop"],
  );
  const next = voice.record("zh", "call");
  update({ speechAutoplay: false });
  assert.equal(await next, null);
  assert.equal(voice.state.autoplay, false);
  await voice.endCall();
  update({ speechAutoplay: true });
  const final = voice.record("zh", "call");
  update({ connected: false });
  assert.equal(await final, null);
  assert.equal(voice.state.canCall, false);
  assert.equal(calls.filter(([method]) => method === "endCall").length, 3);
});

test("a rejected call shutdown still requests a microphone stop and drops the late result", async (t) => {
  const { voice, host, calls, pending } = harness(t, { initial: { speechAutoplay: true } });
  host.speech.endCall = async () => {
    throw new Error("Interrupted");
  };
  const first = voice.record("zh", "call");
  await voice.endCall();
  pending[0].resolve({ text: "Not delivered" });
  assert.equal(await first, null);
  assert.equal(calls.filter(([method]) => method === "stopRecording").length, 1);
  assert.equal(voice.state.busy, false);
});

test("preview uses only the managed output meter, without a recording or autoplay request", async (t) => {
  const { voice, update, calls } = harness(t, { initial: { speechOutputLevelAvailable: true } });
  const done = voice.read("Preview", "zh", false, false, true);
  update({ speechPlayback: "preparing", speechOutputLevel: 0.8, speechInputLevel: 4 });
  assert.equal(voice.state.level, 0);
  update({ speechPlayback: "playing", speechOutputLevel: 0.4 });
  assert.equal(voice.state.level, 0.4);
  update({ speechPlayback: "idle", speechOutputLevel: 0 });
  await done;
  assert.equal(voice.state.level, 0);
  assert.deepEqual(calls, [["read", { text: "Preview", language: "zh", controls: "app", visualize: true }]]);
  update({ speechOutputLevelAvailable: false });
  await assert.rejects(voice.read("Preview", "zh", false, false, true), { code: "unavailable" });
  assert.equal(calls.length, 1);
});

test("role voices are limited to supported languages and scopes", () => {
  const { speaker } = RehearsalVoice;
  const configured = {
    modelRoles: ["zh-male", "zh-raise", "raise"],
    speechRoles: ["zh-raise", "zh-male", "raise"].map((id) => ({ id, languages: ["zh"] })),
  };
  assert.equal(speaker(configured, "raise", "zh").role, "zh-raise");
  assert.equal(speaker(configured, "teamwork", "zh").role, "zh-male");
  assert.equal(speaker(configured, "raise", "en").role, undefined);
  assert.equal(speaker(configured, "interview", "zh").role, undefined);
  assert.deepEqual(speaker(configured, undefined, "zh"), {});
  assert.deepEqual(speaker(configured, "constructor", "zh"), {});
  assert.equal(speaker({ ...configured, modelRoles: [] }, "raise", "zh").role, undefined);
});

test("an approved preview queues intact phrases and follows their audio clocks through a single reading", async (t) => {
  const { voice, calls, update } = harness(t, {
    initial: {
      speechAutoplay: true,
      speechOutputLevelAvailable: true,
      modelRoles: ["zh-raise"],
      speechRoles: [{ id: "zh-raise", languages: ["zh"] }],
    },
  });
  const first = "12345678\u3002",
    second = "12345678\u3002";
  const done = voice.read(first + second, "zh", false, false, true, "raise");
  assert.deepEqual(calls, [
    [
      "read",
      {
        text: first,
        continuation: [second],
        controls: "app",
        language: "zh",
        visualize: true,
        autoplay: true,
        role: "zh-raise",
        rate: 0.96,
      },
    ],
  ]);
  const timer = (index, progress, viseme, face) =>
    update({
      speechPlayback: "playing",
      speechOutputLevel: 0.3,
      speechOutputTiming: { index, progress, positionMs: 50, durationMs: 100, viseme, face },
    });
  const shape = { open: 0.3, round: 0.9, wide: 0 };
  timer(0, 0.5, { ...shape, extra: "ignored" });
  assert.deepEqual(voice.state.timing.viseme, shape);
  assert.equal(voice.state.timing.progress, 0.25);
  assert.equal(voice.state.timing.passageProgress, 0.5);
  const pose = Array(52).fill(0.25);
  timer(0, 0.5, undefined, pose);
  assert.deepEqual(voice.state.timing.face, pose);
  pose[0] = NaN;
  assert.equal(voice.state.timing.face[0], 0.25);
  for (const bad of [pose, Array(52), [], "x".repeat(52), Array(53).fill(0), Array(52).fill(2)]) {
    timer(0, 0.5, shape, bad);
    assert.equal(voice.state.timing.face, undefined);
    assert.deepEqual(voice.state.timing.viseme, shape);
  }
  for (const open of [NaN, Infinity, null, "0", 1.1, -1]) {
    timer(0, 0.5, { ...shape, open });
    assert.equal(voice.state.timing.viseme, undefined);
  }
  timer(1, 0.5);
  assert.equal(voice.state.timing.progress, 0.75);
  assert.equal(voice.state.timing.passageProgress, 0.5);
  timer(2, 1);
  assert.equal(voice.state.timing, undefined);
  update({ speechPlayback: "idle" });
  await done;
  assert.equal(voice.state.timing, undefined);
  assert.equal(voice.state.level, 0);
  assert.deepEqual(
    calls.map((x) => x[0]),
    ["read"],
  );
});
test("short utterances and amounts remain intact when speech is segmented", () => {
  const first = "\u6211\u5148\u67e5\u4e00\u4e0b\u623f\u4ef7\uff0c";
  const next = "\u518d\u7ed9\u60a8\u56de\u7535\u8bdd\u3002";
  const tag = "\u884c\u5417\uff1f";
  assert.deepEqual(RehearsalVoice.phrases(first + next, "zh"), [first, next]);
  assert.deepEqual(RehearsalVoice.phrases(first + tag, "zh"), [first + tag]);
  assert.equal(RehearsalVoice.phrases(first + next.replace("\u3002", "") + next, "zh").length, 1);
  const sentence = "12345678\uff0c12345678\u3002";
  assert.deepEqual(RehearsalVoice.phrases(sentence, "zh"), [sentence]);
  assert.deepEqual(RehearsalVoice.phrases(sentence + sentence, "zh"), [sentence, sentence]);
  assert.deepEqual(RehearsalVoice.phrases(sentence + sentence, "en"), [sentence + sentence]);
  for (const line of [
    "A long English sentence. Keep this intact.",
    "123,456.79\uff0c56789012\u3002",
    "a".repeat(100),
    "\uff01".repeat(500),
  ]) {
    const parts = RehearsalVoice.phrases(line, "zh");
    assert.equal(parts.join(""), line);
    assert.ok(parts.length <= 13 && parts.every((x) => !!x.trim()));
  }
});

test("the voice picker always requests a host review and only reports the voice during playback", async (t) => {
  const { voice, calls, update } = harness(t, {
    initial: {
      speechAutoplay: true,
      speechOutputLevelAvailable: true,
      speechVoicePicker: true,
      modelRoles: ["zh-interview"],
      speechRoles: [{ id: "zh-interview", languages: ["zh"] }],
    },
  });
  assert.equal(voice.state.canChoose, true);
  const done = voice.choose("\u4f60\u597d", "zh", "interview", true);
  assert.deepEqual(calls, [
    [
      "read",
      {
        text: "\u4f60\u597d",
        language: "zh",
        controls: "app",
        voiceMode: "choose",
        role: "zh-interview",
        rate: 0.97,
        visualize: true,
      },
    ],
  ]);
  await assert.rejects(voice.record("zh", "call"), { code: "busy" });
  const speechVoice = { model: "Installed", voice: "Voice 2" };
  update({ speechPlayback: "preparing", speechVoice });
  assert.equal(voice.state.speaker, undefined);
  update({ speechPlayback: "playing", speechVoice, speechOutputLevel: 0.35 });
  assert.deepEqual(voice.state.speaker, speechVoice);
  assert.equal(voice.state.level, 0.35);
  update({ speechPlayback: "idle" });
  await done;
  assert.equal(voice.state.speaker, undefined);
  assert.equal(calls.length, 1);
  for (const [call, preview] of [
    [false, false],
    [false, true],
    [true, false],
  ]) {
    const reading = voice.read("Line", "zh", false, call, preview, "interview");
    const [action, params] = calls.at(-1);
    assert.equal(action, "read");
    assert.equal(params.voiceMode, "follow");
    assert.equal(params.role, "zh-interview");
    assert.equal(!!params.autoplay, call || preview);
    update({ speechPlayback: "playing" });
    update({ speechPlayback: "idle" });
    await reading;
  }
});

test("cancelling the host voice review leaves preview ready without starting a second operation", async (t) => {
  const { voice, calls, update, host } = harness(t, {
    initial: { speechOutputLevelAvailable: true, speechVoicePicker: true, speechAutoplay: true },
  });
  host.speech.read = async (options) => {
    calls.push(["read", options]);
    return { accepted: false };
  };
  await assert.rejects(voice.choose("Try", "en", undefined, true), { code: "cancelled" });
  assert.equal(voice.state.phase, "idle");
  assert.equal(voice.state.busy, false);
  await voice.choose("Try", "en");
  assert.equal(voice.state.phase, "idle");
  assert.deepEqual(
    calls.map(([name, opts]) => [name, opts.voiceMode, opts.autoplay, opts.role]),
    [
      ["read", "choose", undefined, undefined],
      ["read", "choose", undefined, undefined],
    ],
  );
  update({ speechVoicePicker: false });
  assert.equal(voice.state.canChoose, false);
  await assert.rejects(voice.choose("Line", "en"), { code: "unavailable" });
  await voice.read("Line", "en", false, false, false, "raise");
  assert.deepEqual(calls.at(-1), ["read", { language: "en", text: "Line", controls: "app", rate: 1.04 }]);
  assert.equal(calls.length, 3);
});

test("a punctuation-only turn reopens listening without calling AI or writing a take", async (t) => {
  const { voice, calls, pending } = harness(t, { initial: { speechAutoplay: true } });
  const initial = RehearsalScenes.start("hotel", "zh");
  const turns = [],
    steps = [];
  const call = RehearsalCall.create(
    voice,
    {
      available: () => true,
      callReply(_s, _q, text) {
        turns.push(text);
        return "\u53ef\u4ee5\u5417\uff1f";
      },
    },
    (s) => steps.push(s),
    () => true,
  );
  const done = call.start(initial);
  t.after(() => call.end());
  pending.shift().resolve({ text: " \u3002\uff01\uff1f\u2026 " });
  await tick();
  assert.deepEqual(turns, []);
  assert.ok(steps.at(-1).retry);
  assert.equal(calls.at(-1)[1].mode, "continue");
  pending.shift().resolve({ text: "", reason: "no_transcript" });
  await tick();
  assert.equal(calls.filter(([method]) => method === "record").length, 3);
  pending.shift().resolve({ text: "\u597d\u3002" });
  await tick();
  assert.deepEqual(turns, ["\u597d\u3002"]);
  call.end();
  assert.equal((await done).turns, 1);
});

test("unusable transcripts are bounded and do not affect single character answers or dictation", async (t) => {
  const { voice, pending } = harness(t, { initial: { speechAutoplay: true } });
  for (const text of ["\u3002", " \u2026 ", "[noise]", "[\u97f3\u4e50]", "\u55ef", "9", "No."]) {
    const promise = voice.record("zh");
    pending.shift().resolve({ text });
    if (["\u55ef", "9", "No."].includes(text)) assert.equal(await promise, text);
    else await assert.rejects(promise, { code: "no_speech" });
  }
  const call = RehearsalCall.create(
    voice,
    { available: () => true },
    () => {},
    () => true,
  );
  const done = call.start(RehearsalScenes.start("hotel", "zh"));
  for (let i = 0; i < 3; i++) {
    pending.shift().resolve({ text: "\u3002" });
    await tick();
  }
  const end = await done;
  assert.equal(end.error.code, "no_transcript");
  assert.equal(end.turns, 0);
  assert.equal(end.pending, "");
});

test("a speaker-first call waits for audible playback and never repeats the greeting after mute", async (t) => {
  const { voice, calls, pending, update } = harness(t, {
    initial: { speechAutoplay: true, speechCallOpening: true },
  });
  const s = RehearsalScenes.start("hotel", "zh");
  const call = RehearsalCall.create(
    voice,
    { available: () => true },
    () => {},
    () => true,
  );
  const done = call.start(s, false, true);
  t.after(() => call.end());
  assert.equal(calls[0][1].mode, "connect");
  pending.shift().resolve({ connected: true });
  await tick();
  assert.equal([calls[1][1].text, ...calls[1][1].continuation].join(""), s.questions[0].text);
  update({ speechPlayback: "playing" });
  assert.equal(calls.length, 2);
  update({ speechPlayback: "idle" });
  await tick();
  assert.equal(calls[2][1].mode, "continue");
  call.toggleMute();
  await tick();
  call.toggleMute();
  assert.equal(calls.at(-1)[1].mode, "call");
  call.end();
  assert.equal((await done).turns, 0);
});

test("ending during opening authorization or speech prevents any automatic capture", async (t) => {
  for (const phase of ["connect", "greeting"]) {
    const { voice, pending, calls, update } = harness(t, {
      initial: { speechAutoplay: true, speechCallOpening: true },
    });
    const call = RehearsalCall.create(
      voice,
      { available: () => true },
      () => {},
      () => true,
    );
    const done = call.start(RehearsalScenes.start("rebook", "zh"), false, true);
    if (phase === "greeting") {
      pending[0].resolve({ connected: true });
      await tick();
      update({ speechPlayback: "playing" });
    }
    call.end();
    pending[0].resolve({ connected: true });
    update({ speechPlayback: "idle" });
    assert.equal((await done).turns, 0);
    await tick();
    assert.deepEqual(
      calls.filter(([k]) => k === "record").map(([, o]) => o.mode),
      ["connect"],
    );
  }
});

test("automatic calls reject isolated filler but preserve short Chinese answers and explicit sends", async (t) => {
  const { voice, pending, update } = harness(t, { initial: { speechAutoplay: true } });
  for (const text of ["\u597d", "\u4e0d", "\u5bf9", "9", "\u55ef\uff0c\u53ef\u4ee5\u3002"]) {
    const first = voice.record("zh", "call");
    pending.shift().resolve({ text: "\u55ef\u3002" });
    await assert.rejects(first, { code: "no_transcript" });
    const retry = voice.record("zh", "continue");
    pending.shift().resolve({ text });
    assert.equal(await retry, text);
    await voice.endCall();
  }
  const manual = voice.record("zh", "call");
  update({ speechRecording: "recording" });
  await voice.finish();
  update({ speechRecording: "idle" });
  pending.shift().resolve({ text: "\u55ef\u3002" });
  assert.equal(await manual, "\u55ef\u3002");
});
