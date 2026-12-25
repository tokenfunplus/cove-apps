import test from "node:test";
import assert from "node:assert/strict";
import { setImmediate as tick } from "node:timers/promises";
import "../apps/cove/rehearsal/versions/0.11.0/package/dialogue.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/scenes.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/voice.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/call.js";
import "../apps/cove/rehearsal/versions/0.11.0/package/ui.js";

const D = globalThis.RehearsalDialogue;
const initial = RehearsalScenes.start("hotel", "zh");

function fixture() {
  const events = [],
    steps = [],
    pending = [];
  let visible = true;
  const defer = () => {
    const t = Promise.withResolvers();
    pending.push(t);
    return t.promise;
  };
  const voice = {
    state: { canCall: true, autoplay: true },
    record: (language, mode) => {
      events.push(["record", language, mode]);
      return defer();
    },
    read: (...args) => {
      events.push(["read", ...args]);
      return defer();
    },
    endCall: async () => events.push(["end"]),
  };
  const ai = {
    available: (mode) => mode === "local",
    callReply: (session, id, text, mode) => {
      events.push(["reply", session.activeId, id, text, mode]);
      return defer();
    },
    cancel: async () => events.push(["cancel"]),
  };
  const call = RehearsalCall.create(
    voice,
    ai,
    (step) => steps.push(step),
    () => visible,
  );
  return {
    steps,
    voice,
    call,
    pending,
    events,
    hide: () => {
      visible = false;
    },
  };
}
test("the opening click records immediately and automatic replies alternate with a fully completed reading", async () => {
  const { call, pending, events, steps } = fixture();
  const result = call.start(initial);
  assert.deepEqual(events, [["record", "zh", "call"]]);
  assert.throws(() => call.start(initial), { code: "busy" });
  for (let i = 0; i < 3; i++) {
    const input = "answer " + i,
      reply = "question " + i;
    pending.shift().resolve(input);
    await tick();
    assert.deepEqual(events.at(-1), ["reply", "q" + i, "q" + i, input, "local"]);
    pending.shift().resolve(reply);
    await tick();
    assert.deepEqual(events.at(-1), ["read", reply, "zh", false, true, false, "hotel"]);
    assert.equal(events.filter(([kind]) => kind === "record").length, i + 1);
    pending.shift().resolve();
    await tick();
    assert.deepEqual(events.at(-1), ["record", "zh", "continue"]);
  }
  call.end();
  call.end();
  const completed = await result;
  assert.equal(completed.turns, 3);
  assert.equal(D.history(completed.session).length, 4);
  assert.equal(D.current(completed.session).answer, "answer 2");
  assert.deepEqual(
    steps.slice(0, 4).map((s) => s.phase),
    ["listen", "thinking", "answer", "listen"],
  );
  assert.equal(events.filter(([kind]) => kind === "end").length, 1);
  assert.equal(initial.questions.length, 1);
});
for (const stage of ["record", "reply", "read"]) {
  test("hang-up fences late " + stage + " results and retains only committed turns", async () => {
    const { call, pending, events } = fixture();
    const result = call.start(initial, true);
    if (stage !== "record") {
      pending.shift().resolve("draft");
      await tick();
    }
    if (stage === "read") {
      pending.shift().resolve("Next?");
      await tick();
      assert.equal(events.at(-1)[3], true);
    }
    call.end();
    const { pending: unsent, turns } = await result;
    assert.equal(turns, stage === "read" ? 1 : 0);
    assert.equal(unsent, stage === "reply" ? "draft" : "");
    assert.equal(
      events.some(([k]) => k === "cancel"),
      stage === "reply",
    );
    const length = events.length;
    const next = call.start(initial);
    pending.shift().resolve("late response");
    await tick();
    assert.equal(events.length, length + 1);
    call.end();
    await next;
  });
}
test("backgrounding, silence and failed playback never open a further microphone", async () => {
  for (const reason of ["hidden", "silent", "playback"]) {
    const { call, pending, events, hide } = fixture();
    const done = call.start(initial);
    if (reason === "hidden") hide();
    pending.shift().resolve(reason === "silent" ? null : "text");
    await tick();
    if (reason === "playback") {
      pending.shift().resolve("reply");
      await tick();
      pending.shift().reject({ code: "playback_failed" });
    }
    const result = await done;
    assert.equal(events.at(-1)[0], "end");
    assert.equal(events.filter(([k]) => k === "record").length, 1);
    assert.equal(result.turns, reason === "playback" ? 1 : 0);
    assert.equal(
      result.error.code,
      { hidden: "cancelled", silent: "no_speech", playback: "playback_failed" }[reason],
    );
  }
});
test("a model error returns the exact transcript and leaves this branch unchanged", async () => {
  const { call, pending } = fixture();
  const done = call.start(initial);
  pending.shift().resolve("Please check again.");
  await tick();
  pending.shift().reject({ code: "invalid" });
  const result = await done;
  assert.equal(result.session, initial);
  assert.equal(result.pending, "Please check again.");
  assert.equal(result.error.code, "invalid");
});
test("no host approval, no microphone", () => {
  const { call, voice, events } = fixture();
  voice.state.autoplay = false;
  assert.throws(() => call.start(initial), { code: "unavailable" });
  assert.deepEqual(events, []);
});
test("muting releases the host capture and discards in-flight transcripts at every recording phase", async () => {
  for (const phase of ["opening", "recording", "transcribing"]) {
    let update;
    const captures = [];
    const stopped = [];
    const context = { surface: "page", speechPlayback: "idle", speechAutoplay: true };
    const voice = RehearsalVoice.create({
      supports: () => true,
      ui: {
        getContext: () => context,
        onContextChange: (fn) => {
          update = fn;
        },
      },
      speech: {
        record: ({ mode }) => {
          const input = Promise.withResolvers();
          captures.push({ mode, input });
          return input.promise;
        },
        async endCall() {
          stopped.push("end");
          update({ ...context, speechRecording: "idle" });
        },
        async stop() {},
        async stopRecording() {},
        async setAutoplay() {},
        async speak() {},
      },
    });
    const call = RehearsalCall.create(
      voice,
      { available: () => true },
      () => {},
      () => true,
    );
    const done = call.start(initial);
    update({ ...context, speechRecording: phase });
    call.toggleMute();
    assert.equal(call.muted, true);
    assert.equal(call.muteBusy, true);
    assert.equal(stopped.length, 1);
    await tick();
    assert.equal(call.muteBusy, false);
    assert.equal(voice.state.busy, false);
    call.toggleMute();
    assert.equal(call.muted, false);
    assert.deepEqual(
      captures.map((item) => item.mode),
      ["call", "call"],
    );
    captures[0].input.resolve({ text: "discarded" });
    await tick();
    assert.equal(voice.state.phase, "opening");
    call.end();
    const result = await done;
    assert.equal(result.error, undefined);
    assert.equal(result.pending, "");
    await voice.dispose();
  }
});
test("mute preserves a pending reply and its playback, then waits for a fresh click to record", async () => {
  for (const phase of ["thinking", "answer"]) {
    const { call, pending, events, steps } = fixture();
    const done = call.start(initial);
    pending.shift().resolve("First");
    await tick();
    if (phase === "thinking") call.toggleMute();
    pending.shift().resolve("Reply");
    await tick();
    if (phase === "answer") call.toggleMute();
    assert.equal(call.muted, true);
    assert.equal(steps.at(-1).phase, "answer");
    assert.equal(events.at(-1)[0], "read");
    pending.shift().resolve();
    await tick();
    assert.equal(steps.at(-1).phase, "muted");
    assert.equal(events.at(-1)[0], "end");
    assert.equal(events.filter(([kind]) => kind === "record").length, 1);
    call.toggleMute();
    assert.deepEqual(events.at(-1), ["record", "zh", "call"]);
    pending.shift().resolve("Second");
    await tick();
    pending.shift().resolve("Another reply");
    await tick();
    pending.shift().resolve();
    await tick();
    assert.deepEqual(events.at(-1), ["record", "zh", "continue"]);
    call.end();
    assert.equal((await done).turns, 2);
  }
});
test("unmuting before playback completes keeps the original capture session", async () => {
  const { call, pending, events } = fixture();
  const done = call.start(initial);
  pending.shift().resolve("First");
  await tick();
  call.toggleMute();
  pending.shift().resolve("Reply");
  await tick();
  call.toggleMute();
  assert.equal(events.at(-1)[0], "read");
  pending.shift().resolve();
  await tick();
  assert.deepEqual(events.at(-1), ["record", "zh", "continue"]);
  call.end();
  await done;
});
test("an old recording cannot interrupt a resumed call, and visibility and grants are rechecked", async () => {
  for (const reason of ["hidden", "autoplay", "canCall"]) {
    const { call, voice, hide, pending, events } = fixture();
    const done = call.start(initial);
    call.toggleMute();
    await tick();
    call.toggleMute();
    if (reason === "hidden") pending.shift().reject({ code: "cancelled" });
    else pending.shift().resolve("Discarded");
    await tick();
    assert.equal(events.at(-1)[0], "record");
    assert.equal(call.active, true);
    call.toggleMute();
    await tick();
    if (reason === "hidden") hide();
    else voice.state[reason] = false;
    call.toggleMute();
    assert.equal((await done).error.code, "cancelled");
    assert.equal(events.filter(([kind]) => kind === "record").length, 2);
  }
});
test("a stuck mute cannot restart the mic or block hang-up and a new call", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { call, voice, events, steps } = fixture();
  const closing = Promise.withResolvers();
  voice.endCall = () => closing.promise;
  const done = call.start(initial);
  call.toggleMute();
  call.toggleMute();
  assert.equal(steps.at(-1).phase, "muting");
  assert.equal(events.length, 1);
  call.end();
  t.mock.timers.tick(3000);
  await done;
  const next = call.start(initial);
  closing.resolve();
  await tick();
  assert.equal(steps.at(-1).phase, "listen");
  assert.equal(call.muted, false);
  call.end();
  await next;
});
test("the call screen escapes both sides of the transcript and exposes one persistent hangup action", () => {
  const state = { lang: "en", session: initial, canCall: true, view: "reply", drafts: {}, incoming: [] };
  const ui = RehearsalUI.create(state);
  assert.match(ui.render(), /data-action="call"/);
  state.canCall = false;
  assert.doesNotMatch(ui.render(), /data-action="call"/);
  assert.match(ui.callScreen(), /data-action="hangup"/);
  const session = D.submit(initial, "q0", "<img>", "<script>");
  const scene = ui.callScene({ session, turns: 1 });
  assert.match(scene, /&lt;img&gt;/);
  assert.match(scene, /&lt;script&gt;/);
  assert.doesNotMatch(scene, /data-action="listen"/);
});
