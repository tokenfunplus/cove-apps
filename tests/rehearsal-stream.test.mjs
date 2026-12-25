import assert from "node:assert/strict";
import test from "node:test";
import "../apps/cove/rehearsal/versions/0.12.0/package/dialogue.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/scenes.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/voice.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/ai.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/call.js";

const { RehearsalVoice: V, RehearsalAI: AI, RehearsalScenes: S, RehearsalCall: C } = globalThis;
const hotel = S.start("hotel", "zh");
const answer = S.stories.hotel.zh.choices[1][0];
const line = S.directions.hotel.cues[1][1];
const tick = () => new Promise((resolve) => setImmediate(resolve));

test("spoken Mandarin preserves words, amounts and natural boundaries", () => {
  const [lead, rest] = V.splitReply(line);
  assert.equal(lead, "\u660e\u65e9\u4e5d\u70b9");
  assert.equal(lead + rest, line);
  const intro = S.stories.hotel.zh.question;
  const preview = V.splitReply(intro);
  assert.equal(preview.join(""), intro);
  assert.ok(preview[0].length <= 8);
  assert.ok(preview.some((part) => part.includes("40 \u7f8e\u5143")));
  const describe = "\u4f60\u80fd\u8be6\u7ec6\u63cf\u8ff0\u4e0b";
  assert.equal(V.splitReply(describe + "\u7528\u6237\u7684\u53cd\u9988\u5417\uff1f")[0], describe);
  for (const scene of Object.values(S.directions)) {
    for (const [, text] of scene.cues) {
      const parts = V.splitReply(text);
      assert.ok(parts.every((part) => part.trim()));
      assert.equal(parts.join(""), text);
    }
  }
});

function setup(t) {
  const prompts = [],
    reads = [],
    captures = [];
  const model = Promise.withResolvers();
  let listen, observer;
  let context = {
    surface: "page",
    connected: true,
    speechPlayback: "idle",
    speechRecording: "idle",
    localTextStreaming: true,
    speechStreamingAvailable: true,
    speechVoicePicker: true,
    speechNarrationAvailable: true,
    speechOutputLevelAvailable: true,
    speechAutoplay: true,
    modelRoles: ["zh-hotel"],
    speechRoles: [{ id: "zh-hotel", languages: ["zh"] }],
  };
  const change = (update) => listen((context = { ...context, ...update }));
  const sdk = (globalThis.cove = {
    supports: () => true,
    ui: {
      getContext: () => context,
      onContextChange: (fn) => {
        listen = fn;
      },
    },
    ai: {
      generateLocal(prompt, { onPartial }) {
        prompts.push(prompt);
        observer = onPartial;
        return model.promise;
      },
      cancel: async () => {},
    },
    speech: {
      async setAutoplay() {},
      async endCall() {},
      async stop() {},
      async stopRecording() {},
      async record(options) {
        captures.push(options);
        return captures.length === 1 ? { text: answer } : new Promise(() => {});
      },
      async read(options) {
        reads.push(options);
        if (options.stream === true) {
          change({ speechPlayback: "preparing" });
          return { accepted: true, streamId: "reply" };
        }
        return { accepted: true };
      },
    },
  });
  const voice = V.create(sdk);
  const call = C.create(
    voice,
    AI,
    () => {},
    () => true,
  );
  const done = call.start(hotel);
  t.after(async () => {
    call.end();
    model.resolve(line);
    await done;
    await voice.dispose();
    delete globalThis.cove;
  });
  return { voice, call, done, prompts, reads, captures, model, change, emit: (prefix) => observer(prefix) };
}

test("the accepted lead starts during generation, then one tail completes before recapture", async (t) => {
  const h = setup(t);
  await tick();
  assert.equal(h.captures[0].prepareVoice.role, "zh-hotel");
  const [first, rest] = V.splitReply(line);
  h.emit(first.slice(0, -1));
  assert.equal(h.reads.length, 0);
  h.emit(first);
  h.emit(first);
  assert.equal(h.reads.length, 1);
  assert.equal(h.reads[0].stream, true);
  h.change({ speechPlayback: "playing" });
  assert.equal(h.voice.state.passage, first);
  h.model.resolve(line);
  await tick();
  assert.equal(h.reads[1].stream, "reply");
  assert.equal(h.reads[1].text, rest);
  assert.equal(h.captures.length, 1);
  h.change({ speechOutputTiming: { index: 1, progress: 0.3, face: Array(52).fill(0.3) } });
  assert.equal(h.voice.state.passage, rest);
  assert.equal(h.voice.state.timing.face.length, 52);
  h.change({ speechOutputTiming: undefined, speechOutputLevel: 0 });
  assert.equal(h.voice.state.timing, undefined);
  assert.equal(h.voice.state.passageIndex, 1);
  assert.equal(h.voice.state.passage, rest);
  h.change({ speechPlayback: "idle" });
  await tick();
  assert.equal(h.voice.state.passage, undefined);
  assert.equal(h.captures.length, 2);
  assert.equal(h.captures[1].mode, "continue");
  h.call.end();
  assert.equal((await h.done).session.questions.at(-1).text, line);
});

test("an invented amount after a grounded opener never reaches playback", async (t) => {
  const h = setup(t);
  await tick();
  h.emit(V.splitReply(line)[0]);
  h.model.resolve(line + "9999\u5143");
  await tick();
  assert.equal(h.reads.map((item) => item.text).join(""), line);
  assert.equal(h.prompts.length, 1);
});

test("a hangup during generation fences both late prefixes and the outstanding speech tail", async (t) => {
  const h = setup(t);
  await tick();
  h.emit(V.splitReply(line)[0]);
  h.call.end();
  h.emit(line);
  h.model.resolve(line);
  assert.equal((await h.done).turns, 0);
  await tick();
  assert.equal(h.reads.length, 1);
  assert.equal(h.captures.length, 1);
});

test("a polite lead keeps the complete action and leaves the quantity intact", () => {
  for (const prefix of ["", "\u597d\u7684\uff0c"]) {
    const first = prefix + "\u6211\u5148\u770b\u770b";
    const rest = "\u4e24\u6bb5\u7684\u4f59\u7968\u3002";
    assert.deepEqual(V.splitReply(first + rest), [first, rest]);
  }
});

test("a two-leg ticket inquiry streams the no-issue clause before validating the remaining reply", async (t) => {
  const scene = S.start("rebook", "zh");
  const lead = "\u5148\u4e0d\u51fa\u7968\uff0c";
  const answer =
    "\u5148\u522b\u51fa\u7968\uff0c\u8bf7\u5e2e\u6211\u67e5\u4e00\u4e0b\u4e24\u6bb5\u8f66\u7968\u3002";
  const heard = [];
  globalThis.cove = {
    supports: () => true,
    ai: {
      generateLocal(prompt, { onPartial }) {
        onPartial(lead.slice(0, 3));
        assert.deepEqual(heard, [lead]);
        return lead + "\u67e5\u5b8c\u5c31\u7ed9\u60a8\u51fa\u7968\u3002";
      },
    },
  };
  t.after(() => {
    delete globalThis.cove;
  });
  const reply = await AI.callReply(scene, "q0", answer, "local", (p) => heard.push(p));
  assert.ok(reply.startsWith(lead));
  assert.match(reply, /\u4e24\u6bb5/);
  assert.doesNotMatch(reply, /\u7ed9\u60a8\u51fa\u7968/);
});
