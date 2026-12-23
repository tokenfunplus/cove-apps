import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {createContext, runInContext} from "node:vm";

const scripts = ["speech.js", "guide.js"].map(file =>
  readFileSync(new URL("../package/" + file, import.meta.url), "utf8")
).join("\n");
const flush = () => new Promise(resolve => setImmediate(resolve));
const defaults = {language:"en", scene:"daily", intent:"relax", frequency:"standard", total:300, rate:.8};

function setup() {
  const lines = [], notices = [], ducks = [], activity = [], reads = [], prompts = [];
  const listeners = new Set();
  const methods = new Set(["ai.generateLocal", "ai.cancel", "speech.read", "speech.stop", "speech.setAutoplay"]);
  const context = {speechAutoplay:true, speechNarrationAvailable:true, speechPlayback:"idle"};
  let cancelled = 0, stopped = 0;
  const state = speechPlayback => {
    context.speechPlayback = speechPlayback;
    for (const listener of listeners) listener(context);
  };
  const cove = {
    ai:{
      async generateLocal(prompt) {
        prompts.push(prompt);
        return "Notice your hands growing warm.\nLet your forehead soften.";
      },
      async cancel() { cancelled++; },
    },
    speech:{
      async read(request) { reads.push(request); state("preparing"); return {accepted:true}; },
      async stop() { stopped++; state("idle"); },
      async setAutoplay() { return {enabled:false}; },
    },
    ui:{
      getContext:() => context,
      onContextChange(fn) { listeners.add(fn); fn(context); return () => listeners.delete(fn); },
    },
  };
  const sandbox = createContext({cove, supports:key => methods.has(key), AbortController, setTimeout, clearTimeout});
  runInContext(scripts, sandbox);
  const controller = sandbox.createTideGuide({
    show:value => lines.push(value), duck:value => ducks.push(value),
    notify:key => notices.push(key), generating:value => activity.push(value),
  });
  return {
    controller, cove, sandbox, methods, context, listeners, lines, notices, ducks, activity, prompts, reads, state,
    cancelled:() => cancelled, stopped:() => stopped,
    start:settings => controller.start({...defaults, ...settings}),
  };
}

test("plans reserve a real quiet window, a single farewell and a silent fade", () => {
  const {tideGuidePlan} = setup().sandbox;
  for (const total of [60, 180, 300, 600, 1200]) {
    let count = 0;
    for (const frequency of ["light", "standard", "steady"]) {
      const plan = tideGuidePlan(total, frequency);
      assert.equal(plan[0].kind, "opening");
      assert.equal(plan.at(-1).kind, "closing");
      assert.ok(plan.length > count);
      count = plan.length;
      assert.ok(plan.at(-2).until <= total * .7);
      assert.ok(plan.at(-1).until <= total - 5);
      for (const [i, cue] of plan.entries()) {
        if (i) assert.ok(cue.at - plan[i-1].until >= 3);
        assert.ok(cue.until - cue.at >= 5);
      }
    }
  }
});

test("no voice or model is needed for localized, distinct timed captions", () => {
  for (const language of ["zh", "en", "ja"]) {
    const h = setup();
    h.methods.clear();
    const openings = new Set(), intentions = new Set();
    for (const scene of ["reset", "daily", "sleep", "morning", "free"]) {
      for (const intent of ["focus", "clear", "sleep", "relax"]) {
        h.start({language, scene, intent});
        const first = h.lines.at(-1);
        assert.ok(first);
        openings.add(first);
        h.controller.tick(15);
        assert.equal(h.lines.at(-1), "");
        h.controller.tick(17);
        assert.notEqual(h.lines.at(-1), first);
        intentions.add(h.lines.at(-1));
        h.controller.tick(224);
        assert.equal(h.lines.at(-1), "");
        h.controller.tick(276);
        assert.ok(h.lines.at(-1));
        h.controller.tick(295);
        assert.equal(h.lines.at(-1), "");
        h.controller.stop();
      }
    }
    assert.equal(openings.size, 5);
    assert.equal(intentions.size, 4);
    assert.deepEqual(h.notices, []);
  }
});

test("off bypasses every host service, and disabling AI avoids generation entirely", async () => {
  const h = setup();
  h.start({frequency:"off", ai:true, voice:true, note:"example"});
  h.controller.tick(40);
  await flush();
  assert.deepEqual(h.lines, []);
  assert.deepEqual(h.reads, []);
  assert.deepEqual(h.prompts, []);
  h.start({ai:false, note:"example"});
  h.controller.tick(18);
  await flush();
  assert.deepEqual(h.prompts, []);
  assert.equal(h.lines.filter(Boolean).length, 2);
});

test("local batches use the selected intention and discard duplicate or unsafe output", async () => {
  const h = setup();
  h.start({ai:true, total:600, scene:"morning", intent:"clear", note:"a busy day"});
  await flush();
  assert.match(h.prompts[0], /^Write 4 /);
  assert.match(h.prompts[0], /morning.+clear/);
  assert.match(h.prompts[0], /a busy day/);
  assert.deepEqual(h.activity, [true, false]);
  h.controller.tick(17);
  assert.equal(h.lines.at(-1), "Notice your hands growing warm.");
  h.controller.tick(34);
  assert.equal(h.lines.at(-1), "Let your forehead soften.");
  h.controller.stop();
  const lines = [
    "1. Notice your shoulders resting here.", "Let your breath pause while you hold.",
    "Notice your shoulders resting here!", "Feel a busy day.", "<b>Feel your hands.</b>",
    "Inhale and feel your body now.", "2. Let your hands rest easily.",
  ];
  const filtered = h.sandbox.tideGuideLines(lines.join("\n"), "en", 4, new Set(), "a busy day");
  assert.deepEqual(Array.from(filtered), ["Notice your shoulders resting here.", "Let your hands rest easily."]);
});

test("unavailable or failed local AI uses built-in lines and never falls back to a cloud target", async () => {
  for (const mode of ["missing", "rejected", "empty"]) {
    const h = setup();
    let cloud = 0;
    h.cove.ai.generate = () => { cloud++; };
    if (mode === "missing") h.methods.delete("ai.generateLocal");
    if (mode === "rejected") h.cove.ai.generateLocal = async () => { throw new Error("No local model"); };
    if (mode === "empty") h.cove.ai.generateLocal = async () => "## Heading";
    h.start({ai:true});
    await flush();
    h.controller.tick(17);
    assert.equal(h.lines.at(-1), "Let your shoulders settle a little lower.");
    assert.deepEqual(h.notices, ["guideUnavailable"]);
    assert.equal(cloud, 0);
  }
});

test("pause and explicit cancellation discard even a late successful model response", async () => {
  const h = setup();
  let resolve;
  h.cove.ai.generateLocal = () => new Promise(done => { resolve = done; });
  h.start({ai:true});
  await flush();
  h.controller.pause();
  h.controller.tick(18);
  assert.equal(h.cancelled(), 1);
  resolve("Notice the warmth of your hands.");
  await flush();
  assert.equal(h.lines.at(-1), "");
  h.controller.resume();
  await flush();
  h.controller.cancelAI();
  assert.equal(h.cancelled(), 2);
  resolve("Let your fingers rest lightly.");
  await flush();
  h.controller.tick(17);
  assert.equal(h.lines.at(-1), "Let your shoulders settle a little lower.");
  assert.deepEqual(h.notices, []);
  assert.deepEqual(h.activity, [true, false, true, false]);
});

test("managed narration follows playback, honors role and rate, mutes immediately and stops before the end", async () => {
  const h = setup();
  h.context.speechRoles = [{id:"calm", languages:["en"]}];
  h.start({voice:true, role:"calm"});
  await flush();
  assert.equal(h.reads[0].rate, .8);
  assert.equal(h.reads[0].role, "calm");
  assert.equal(h.reads[0].text, h.lines[0]);
  assert.equal(h.reads[0].autoplay, true);
  assert.deepEqual(h.ducks, []);
  h.state("playing");
  assert.deepEqual(h.ducks, [true]);
  h.controller.setVoice(false);
  await flush();
  assert.equal(h.stopped(), 1);
  assert.equal(h.listeners.size, 0);
  assert.deepEqual(h.ducks, [true, false]);
  h.controller.tick(17);
  assert.equal(h.reads.length, 1);
  h.controller.setVoice(true);
  h.controller.tick(276);
  await flush();
  h.state("playing");
  assert.equal(h.reads.length, 2);
  h.controller.tick(295);
  await flush();
  assert.equal(h.listeners.size, 0);
  assert.equal(h.stopped(), 2);
  assert.equal(h.ducks.at(-1), false);
  assert.equal(h.lines.at(-1), "");
});

test("after declined autoplay only captions advance, without repeated prompts", async () => {
  const h = setup();
  h.context.speechAutoplay = false;
  let requests = 0;
  h.cove.speech.setAutoplay = async () => { requests++; return {enabled:false}; };
  h.start({voice:true});
  await flush();
  h.controller.tick(17);
  await flush();
  assert.equal(requests, 1);
  assert.deepEqual(h.notices, ["ttsDeclined"]);
  assert.equal(h.lines.filter(Boolean).length, 2);
  assert.equal(h.reads.length, 0);
});

test("a stalled phone read is cancelled even if its request never settles", async () => {
  const h = setup();
  h.context.phone = true;
  h.cove.speech.read = () => { h.state("preparing"); return new Promise(() => {}); };
  h.start({voice:true});
  await flush();
  h.controller.tick(15);
  await flush();
  assert.equal(h.stopped(), 1);
  assert.equal(h.listeners.size, 0);
  h.controller.tick(17);
  await flush();
  h.state("playing");
  assert.equal(h.ducks.at(-1), true);
  h.controller.pause();
  h.state("playing");
  await flush();
  assert.equal(h.ducks.at(-1), false);
  assert.equal(h.listeners.size, 0);
  assert.deepEqual(h.notices, []);
});

test("slow narration borrows one cue instead of cutting a sentence or rushing the next one", async () => {
  const h = setup();
  h.start({voice:true});
  await flush();
  h.state("playing");
  h.controller.tick(15);
  h.controller.tick(17);
  assert.equal(h.stopped(), 0);
  h.state("idle");
  await flush();
  h.controller.tick(18);
  assert.equal(h.lines.at(-1), "");
  assert.equal(h.reads.length, 1);
  h.controller.tick(34);
  await flush();
  assert.equal(h.reads.length, 2);
  h.controller.stop();
  await flush();
  assert.equal(h.listeners.size, 0);
});

test("all custom minute settings keep valid cue times and ordered frequencies", () => {
  const {tideGuidePlan} = setup().sandbox;
  for (let total = 60; total <= 3600; total += 60) {
    let count = 0;
    for (const frequency of ["light", "standard", "steady"]) {
      const plan = tideGuidePlan(total, frequency);
      assert.ok(plan.length > count, total + " " + frequency);
      assert.ok(plan.length <= 33);
      count = plan.length;
      for (const cue of plan) {
        assert.ok(cue.at + 4 <= cue.until);
        assert.ok(cue.until <= cue.limit);
      }
    }
  }
});
