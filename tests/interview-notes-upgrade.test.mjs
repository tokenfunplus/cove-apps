import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  credit, encodeActions, noteSource, readActions, renameSpeaker, suggestions, turns,
} from "../apps/cove/interview-notes/versions/0.4.0/package/references.js";
import { draftNotes, sentences } from "../apps/cove/interview-notes/versions/0.4.0/package/draft.js";
import {
  decodeClips, encodeClips, findMatches, markdown, moveClips, selection, timedText,
} from "../apps/cove/interview-notes/versions/0.4.0/package/passages.js";

test("desktop startup and paired-phone startup preserve the existing migration", () => {
  const folder = new URL("../apps/cove/interview-notes/versions/", import.meta.url);
  const read = name => readFileSync(new URL(name, folder), "utf8");
  const sql = version => Array.from(read(version + "/package/kit.js").matchAll(/\{ sql: "(CREATE [^"]+)" \}/g),
    match => ({ sql: match[1], params: [] }));
  const historical = sql("0.2.1");
  assert.equal(historical.length, 2);
  assert.deepEqual(sql("0.4.0"), historical);
  assert.deepEqual(JSON.parse(read("0.4.0/package/cove-startup.json")), {format: "cove.startup/1", steps: [historical]});
});

test("quotes remain literal across edits, duplicated phrases and Markdown export", () => {
  const transcript = "Sample\nOne\nTwo\nSample";
  assert.deepEqual(decodeClips(transcript), []);
  const selected = selection(transcript, 7, 14);
  const repeated = selection(transcript, 15, 21);
  const saved = encodeClips(transcript, [selected, repeated]);
  assert.deepEqual(decodeClips(transcript, saved), [selected, repeated]);
  const extended = "\u6771 " + transcript;
  const shifted = moveClips(transcript, extended, [selected, repeated]);
  assert.deepEqual(encodeClips(extended, shifted), [{start: 9, end: 16}, {start: 17, end: 23}]);
  const changed = transcript.slice(0, -2);
  assert.throws(() => encodeClips(changed, moveClips(transcript, changed, [repeated])), /quote changed/);
  assert.match(markdown({ title: "Case", transcript, notes: "Summary", quotes: saved }), /> One\n> Two\n\n> Sample/);
  assert.throws(() => decodeClips(transcript, [{start: 0, end: 999}]), /invalid quote range/);
  assert.throws(() => selection("  ", 0, 2), /Select/);
  assert.throws(() => selection("a".repeat(1401), 0, 1401), /1,400/);
});

test("literal search preserves source offsets including Unicode and regex punctuation", () => {
  assert.deepEqual(findMatches("\u0130 [Q+] [q+]", "[q+]"), [{start: 2, end: 6}, {start: 7, end: 11}]);
  assert.deepEqual(findMatches("skip this", ""), []);
  assert.deepEqual(findMatches("a\u{1F34E}b", "\u{1F34E}"), [{start: 1, end: 3}]);
});

test("only complete, reviewed timecoded passages become transcript text", () => {
  const first = {start: 0.1, end: 1.2, text: "Hello"};
  assert.equal(timedText([first, {start: 65.2, end: 67, text: "Bye"}]), "[00:00.100–00:01.200] Hello\n\n[01:05.200–01:07.000] Bye");
  assert.throws(() => timedText([]), /No speech/);
  assert.throws(() => timedText([first, {start: 2, end: 3}]), /no words/);
  assert.throws(() => timedText([{...first, end: -1}]), /Invalid/);
});

test("draft notes cannot insert model-written claims and preserve a late plan", () => {
  const rows = sentences("Host: How do you work?\nPat: We use an old computer. I will test the replacement on Thursday. We haven't confirmed the price.");
  const notes = draftNotes(rows, '{"ids":[1,1,0,222,"Invented"],"actions":["Publish results by Tuesday"]}');
  assert.equal(notes, [
    "Key points\n- Pat: We use an old computer.",
    "Open issues\n- Pat: We haven't confirmed the price.",
    "Plans\n- Pat: I will test the replacement on Thursday.",
  ].join("\n\n"));
  for (const invalid of ["unspecified", '{"ids":[]}', '{"ids":[0,222]}', '{"notes":"Friday"}']) {
    assert.throws(() => draftNotes(rows, invalid), /unchanged/);
  }
});

test("a speaker name is distinct from a promise and Unicode dates survive drafting", () => {
  const neutral = draftNotes(sentences("Will: Our shop is open."), '{"ids":[1]}');
  assert.equal(neutral, "Key points\n- Will: Our shop is open.");
  const source = "\u5c0f\u6797\uff1a\u9884\u7b97\u672a\u5b9a\u3002\u6211\u4f1a\u5728\u5468\u4e94\u6d4b\u8bd5\u3002";
  const notes = draftNotes(sentences(source), '{"ids":[1,2]}');
  assert.ok(notes.includes("Plans\n- \u5c0f\u6797\uff1a\u6211\u4f1a\u5728\u5468\u4e94\u6d4b\u8bd5\u3002"));
});

test("source validation accepts repeated speaker prefixes only for unambiguous turns", () => {
  const text = "Lou: One more thing. I will visit on Friday.\nHost: I will visit on Friday.";
  const speakers = turns(text);
  const hit = noteSource(text, "Lou: I will visit on Friday.", speakers);
  assert.deepEqual(hit, {start: text.indexOf("I will"), text: "I will visit on Friday."});
  assert.equal(credit(speakers, hit), "Lou · Turn 1");
  assert.equal(noteSource(text, "I will visit on Friday.", speakers), null);
  assert.equal(noteSource(text, "Sam: I will visit on Friday.", speakers), null);
  assert.equal(credit(speakers, {start:0, text}), "");
  const draft = "Plans\n- Lou: I will visit on Friday.\n- Invented action by tomorrow.";
  assert.deepEqual(suggestions(draft, text, speakers), [
    {title: "Lou: I will visit on Friday.", owner: "", due: "", source: hit},
  ]);
  assert.deepEqual(suggestions("Key points\n- Lou: I will visit on Friday.", text, speakers), []);
  const repeated = text + "\nLou: I will visit on Friday.";
  assert.deepEqual(suggestions(draft, repeated, turns(repeated)), []);
});

test("action storage uses ranges and exports only confirmed records", () => {
  const transcript = "A later appointment.";
  const item = {title: "Call back", owner: "Alex", due: "Monday", done: false, source: {start:2,text:"later"}};
  assert.deepEqual(readActions(transcript), []);
  const saved = encodeActions(transcript, [item]);
  assert.deepEqual(saved[0].source, {start:2,end:7});
  assert.deepEqual(readActions(transcript, saved), [item]);
  assert.throws(() => encodeActions("A new appointment.", [item]), /source changed/);
  assert.throws(() => readActions("A", saved), /invalid action/);
  const output = markdown({title:"Visit", transcript, actions: saved});
  assert.match(output, /- \[ \] Call back · Owner: Alex · Due: Monday/);
  assert.match(markdown({title:"Visit", transcript, actions:[{...item, done:true}]}), /- \[x\] Call back/);
});

test("speaker edits update labels and linked offsets without changing cited words", () => {
  const text = "Mo: Hello, Mo.\nPat: We sent the invoice.\nMo: I will review it.";
  const quote = {start:text.indexOf("We sent"), text: "We sent"};
  const other = {start:text.indexOf("I will"), text:"I will review it."};
  const next = renameSpeaker(text, "Mo", "Morgan", [quote, other]);
  assert.equal(next.text, "Morgan: Hello, Mo.\nPat: We sent the invoice.\nMorgan: I will review it.");
  assert.deepEqual(next.offsets, [quote.start + 4, other.start + 8]);
  assert.throws(() => renameSpeaker(text, "Mo", "Morgan", [{start:0,text:"Mo:"}]), /quote or action/);
  assert.throws(() => renameSpeaker(text, "Mo", "Pat", []), /Another speaker/);
  assert.throws(() => renameSpeaker(text, "Mo", "Blank:", []), /name/);
});

test("timed transcript end points and note anchors survive millisecond boundaries", () => {
  const text = timedText([{start:59.9998, end:63.419, text:"Hello. I will go on Friday."}]);
  assert.equal(text, "[01:00.000–01:03.419] Hello. I will go on Friday.");
  const labels = turns(text);
  assert.equal(labels[0].kind, "stamp");
  const draft = draftNotes(sentences(text), '{"ids":[1]}');
  const [item] = suggestions(draft, text, labels);
  assert.equal(item.source.text, "I will go on Friday.");
  assert.equal(credit(labels, item.source), "01:00.000–01:03.419");
});
