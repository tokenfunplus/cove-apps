import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../apps/cove/rehearsal/versions/0.12.0/package/dialogue.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/scenes.js";
import "../apps/cove/rehearsal/versions/0.12.0/package/ui.js";

const D = globalThis.RehearsalDialogue;
const S = globalThis.RehearsalScenes;
const root = new URL("../apps/cove/rehearsal/versions/0.12.0/package/", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");
const fixture = (session) => ({
  session,
  lang: session.scene.language,
  drafts: {},
  lines: {},
  incoming: [],
  mode: "local",
  view: "reply",
  canRead: true,
  canRecord: true,
  write: true,
});

const buttons = (html, action) =>
  (html.match(/<button\b[^>]*>/g) || []).filter((tag) => tag.includes(`data-action="${action}"`));
const targets = (html, action) =>
  buttons(html, action).map((tag) => tag.match(/data-id="([^"]*)"/)?.[1]);

test("reply and reaction controls respect independent recording, call and preview capabilities", () => {
  const opening = S.start("hotel", "zh");
  const [a] = S.choices(opening, D.current(opening));
  const reaction = D.submit(opening, "q0", a.answer, a.reaction);
  const custom = D.create({ role: "Guest", language: "en" }, "Can we change rooms?");
  for (const [canRecord, canCall, canVideo] of [
    [false, false, false],
    [true, false, false],
    [false, true, false],
    [false, false, true],
    [true, true, false],
    [true, false, true],
    [false, true, true],
    [true, true, true],
  ]) {
    for (const session of [opening, custom, reaction]) {
      const s = { ...fixture(session), canRecord, canCall, canVideo, video: canVideo };
      if (session === reaction) s.view = "reaction";
      const html = RehearsalUI.create(s).render();
      assert.equal(buttons(html, "call").length, Number(canCall));
      assert.equal(buttons(html, "videoPreview").length, Number(canVideo));
      assert.equal(buttons(html, "speak").length, Number(canRecord && s.view === "reply"));
      if (session === opening) {
        assert.equal(buttons(html, "compose").length, 1);
        assert.deepEqual(targets(html, "script"), ["0", "1"]);
      } else if (session === custom) {
        assert.equal(buttons(html, "script").length, 0);
        assert.equal(buttons(html, "compose").length, 0);
        assert.match(html, /id="reply"/);
        assert.equal(buttons(html, "submit").length, 1);
      } else {
        assert.deepEqual(targets(html, "continue"), ["q1"]);
        assert.deepEqual(targets(html, "retry"), ["q0"]);
        assert.equal(buttons(html, "compare").length, 0);
      }
    }
  }
});

test("the reply editor restores drafts and enables submit only for valid replies", () => {
  const s = fixture(S.start("hotel", "en"));
  const ui = RehearsalUI.create(s);
  for (const [draft, enabled] of [
    ["", false],
    ["   ", false],
    ["Could we keep the same rate?", true],
    ["x".repeat(D.limits.answer), true],
    ["x".repeat(D.limits.answer + 1), false],
  ]) {
    s.compose = !draft;
    s.drafts.q0 = draft;
    const html = ui.render();
    assert.equal(html.match(/<textarea\b[^>]*id="reply"[^>]*>([^<]*)<\/textarea>/)?.[1], draft);
    const submit = buttons(html, "submit");
    assert.equal(submit.length, 1);
    assert.equal(/\sdisabled\b/.test(submit[0]), !enabled);
  }
});

test("retry preserves the remaining script index and compares the latest of two takes", () => {
  const s = fixture(S.start("hotel", "en"));
  const ui = RehearsalUI.create(s);
  const [a, b] = S.choices(s.session, D.current(s.session));
  s.session = D.select(D.submit(s.session, "q0", a.answer, a.reaction), "q0");
  const retry = ui.render();
  assert.deepEqual(targets(retry, "restoreTake"), ["q1"]);
  assert.deepEqual(targets(retry, "script"), ["1"]);
  assert.equal(buttons(retry, "compare").length, 0);

  s.session = D.submit(s.session, "q0", b.answer, b.reaction);
  s.view = "reaction";
  const reaction = ui.render();
  assert.deepEqual(targets(reaction, "continue"), ["q2"]);
  assert.deepEqual(targets(reaction, "compare"), ["q2"]);
  assert.deepEqual(targets(reaction, "retry"), ["q0"]);

  s.session = D.select(s.session, "q0");
  s.view = "reply";
  const replay = ui.render();
  assert.deepEqual(targets(replay, "restoreTake"), ["q2"]);
  assert.deepEqual(targets(replay, "compare"), ["q2"]);
  assert.equal(buttons(replay, "script").length, 0);
  assert.match(replay, /id="reply"/);
});

test("all entries load local resources and only request the supported capabilities", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.min_host_version, "0.1.0-beta.28");
  assert.equal(manifest.views.panel, manifest.entry);
  assert.equal(manifest.assistant.contextAction, manifest.actions[0].name);
  for (const file of [manifest.entry, manifest.views.inline]) {
    const html = read(file);
    assert.match(html, /src="\/cove-sdk.js"/);
    for (const [, name] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (name === "/cove-sdk.js") continue;
      assert.match(name, /^[a-z]+(?:-[a-z]+)*\.(?:css|js)$/);
      assert.ok(read(name).length > 100);
    }
  }
  assert.doesNotMatch(read("inline.html"), /store\.js|ai\.js|voice\.js/);
});

test("only live calls expose mic and hangup controls, with a single actor in video mode", () => {
  for (const lang of ["en", "zh"]) {
    for (const id of Object.keys(S.stories)) {
      const s = fixture(S.start(id, lang));
      s.canCall = s.canChoose = true;
      const ui = RehearsalUI.create(s);
      const preview = ui.callScreen(true, true);
      const live = ui.callScreen(true);
      const audio = ui.callScreen(false);
      for (const view of [live, audio]) {
        for (const action of ["mute", "hangup"])
          assert.equal(view.split('data-action="' + action + '"').length, 2);
        assert.equal(buttons(view, "sendNow").length, 1);
        assert.match(buttons(view, "sendNow")[0], /\bhidden\b/);
        assert.ok(view.includes(lang === "zh" ? "\u7acb\u5373\u53d1\u9001" : "Send now"));
        assert.match(view, /id="elapsed" role="timer"/);
        assert.doesNotMatch(view, /data-action="(?:preview\w+|chooseVoice)"/);
      }
      for (const view of [preview, live]) {
        assert.equal(view.split('id="actor"').length, 2);
        assert.match(view, /data-action="captions"[^>]*aria-controls="call-scene"/);
        assert.ok(view.includes(S.stories[id][lang].name));
      }
      assert.match(live, /data-action="selfView" aria-expanded="true"/);
      assert.doesNotMatch(preview, /data-action="(?:mute|hangup|selfView|sendNow)"|id="elapsed"/);
      assert.doesNotMatch(audio, /data-action="(?:captions|selfView)"|<canvas/);
      s.canCall = false;
      assert.doesNotMatch(ui.callScreen(true, true), /data-action="previewStart"/);
    }
  }
});

test("caption phrases preserve punctuation and escape untrusted speech in both languages", () => {
  const ui = RehearsalUI.create(fixture(S.start("hotel", "zh")));
  const line = "\u597d\uff0c\u8c22\u8c22\u3002";
  assert.equal(ui.subtitle(line, "zh").replace(/<\/?span>/g, ""), line);
  for (const lang of ["zh", "en"]) {
    const speech = ui.subtitle("Hi</span><img src=x>\uff0c& bye.", lang);
    assert.doesNotMatch(speech, /<img/);
    assert.match(speech, /&lt;img src=x&gt;/);
    assert.match(speech, /&amp; bye/);
  }
});

test("the host voice picker is available only before a call and only on supported hosts", () => {
  for (const [lang, label] of [
    ["en", "Voice"],
    ["zh", "\u9009\u58f0\u97f3"],
  ]) {
    const s = fixture(S.start("hotel", lang));
    const ui = RehearsalUI.create(s);
    assert.doesNotMatch(ui.callScreen(true, true), /data-action="chooseVoice"/);
    s.canChoose = true;
    const preview = ui.callScreen(true, true);
    assert.match(preview, /data-action="chooseVoice"[^>]+aria-haspopup="dialog"/);
    assert.ok(preview.includes(">" + label + "</span>"));
    assert.match(preview, /id="call-voice" hidden/);
    assert.doesNotMatch(ui.callScreen(true, false), /data-action="chooseVoice"/);
    assert.doesNotMatch(ui.callScreen(false, false), /data-action="chooseVoice"/);
  }
});

test("the bilingual gallery has a unique opening, goal, cover and two playable branches per scene", () => {
  const ids = Object.keys(S.stories);
  assert.ok(ids.length >= 12);
  const css = read("stills.css");
  for (const [, name] of css.matchAll(/url\("(.+?)"\)/g))
    assert.ok(readFileSync(new URL(name, root)).length > 1000);
  for (const language of ["en", "zh"]) {
    const s = fixture(S.start(ids[0], language));
    const content = RehearsalUI.create(s).gallery();
    assert.equal(content.match(/data-action="sample"/g).length, ids.length);
    assert.equal(content.match(/aria-current="true"/g).length, 1);
    assert.match(content, />10 \/ /);
    assert.doesNotMatch(content, />010 \/ |class="shot chair/);
    const unique = new Set();
    for (const id of ids) {
      const { group, [language]: story } = S.stories[id];
      assert.ok(css.includes("." + id));
      assert.ok(content.includes('data-id="' + id + '" data-group="' + group + '"'));
      assert.ok(content.includes('data-action="sceneFilter" data-id="' + group + '"'));
      unique.add(story.question);
      for (const key of ["title", "role", "name", "caller", "goal", "facts", "assumptions", "hint"])
        assert.ok(story[key].trim(), id + " " + key);
      assert.equal(story.notes.length, 2);
      assert.equal(story.choices.length, 2);
      const session = S.start(id, language);
      for (const [i, [answer, reaction, next, last]] of story.choices.entries()) {
        const first = D.submit(session, "q0", answer, reaction);
        assert.equal(S.choices(first, D.current(first))[0].answer, next);
        const end = D.submit(first, "q1", next, last);
        assert.equal(S.cue(end, D.current(end)), i + 1);
        assert.ok(story.notes[i].trim());
      }
      for (const [index, phase] of ["answer", "listen", "thinking"].entries()) {
        const stage = RehearsalUI.create(s).callScene({ session, turns: 0, phase });
        assert.ok(stage.includes('class="shot ' + id + " pos" + index + '"'));
      }
    }
    assert.equal(unique.size, ids.length);
  }
});

for (const id of Object.keys(S.stories)) {
  for (const language of ["en", "zh"]) {
    test(id + " " + language + " keeps take B stable when played first and restores both snapshots", () => {
      const initial = S.start(id, language);
      const [a, b] = S.choices(initial, D.current(initial));
      const s = fixture(initial);
      const ui = RehearsalUI.create(s);
      assert.match(ui.render(), /data-action="compose"/);
      s.session = D.submit(initial, "q0", b.answer, b.reaction);
      assert.equal(ui.tag(D.current(s.session)), "B");
      assert.equal(S.cue(s.session, D.current(s.session)), 2);
      const next = S.choices(s.session, D.current(s.session))[0];
      s.session = D.submit(s.session, "q1", next.answer, next.reaction);
      s.session = D.select(s.session, "q0");
      assert.equal(D.current(s.session).text, D.current(initial).text);
      s.session = D.submit(s.session, "q0", a.answer, a.reaction);
      s.pair = ["q3", "q1"];
      s.view = "compare";
      assert.equal(ui.tag(D.current(s.session)), "A");
      assert.equal(S.cue(s.session, D.current(s.session)), 1);
      assert.match(ui.render(), /data-action="coach"/);
      assert.equal(D.history(s.session, "q2")[1].answer, b.answer);
      s.view = "takeaway";
      s.lines.q3 = "Editable wording";
      assert.match(ui.render(), /Editable wording/);
      assert.equal(D.current(s.session).answer, a.answer);
    });
  }
}

test("a long source stays intact for review instead of silently losing the end of a paste", () => {
  const s = fixture(S.start("hotel", "en"));
  s.setup = { source: "x".repeat(D.limits.source) + " final condition", language: "en", review: false };
  const html = RehearsalUI.create(s).render();
  assert.doesNotMatch(html, /id="source"[^>]*maxlength/);
  assert.match(html, /final condition<\/textarea>/);
  assert.doesNotMatch(html, /id="source-length"[^>]*hidden/);
  assert.match(html, /5,000 characters/);
});

test("all user and model text is rendered as text, even across views", () => {
  const data = "</textarea><img src=x onerror=alert(1)>";
  const s = fixture(D.create({ role: data, language: "en", goal: data }, data));
  const ui = RehearsalUI.create(s);
  s.drafts.q0 = data;
  assert.match(ui.render(), /&lt;img/);
  assert.doesNotMatch(ui.render(), /<img/);
  s.session = D.submit(D.submit(s.session, "q0", data, data), "q0", data, data);
  s.pair = ["q1", "q2"];
  s.coaching = { index: 1, quote: data, feedback: data };
  for (s.view of ["reaction", "compare", "takeaway"]) assert.doesNotMatch(ui.render(), /<img/);
  s.setup = { source: data, review: true, role: data, language: "en", opening: data };
  assert.doesNotMatch(ui.render(), /<img/);
});

test("a late model response does not become a scripted answer just because the user repeats a line", () => {
  const initial = S.start("hotel", "en");
  const [a] = S.choices(initial, D.current(initial));
  const session = D.submit(initial, "q0", a.answer, "Could you tell me more?");
  assert.equal(S.cue(session, D.current(session)), 0);
  assert.deepEqual(S.choices(session, D.current(session)), []);
});
