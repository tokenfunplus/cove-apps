import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { addPassage, attribution, exampleClip, webClip } from "../apps/cove/interview-notes/versions/0.5.1/package/web-clip.js";
import { batches, draftInterview, reviewDraft, sentences } from "../apps/cove/interview-notes/versions/0.5.1/package/draft.js";
import { decodeClips, markdown } from "../apps/cove/interview-notes/versions/0.5.1/package/passages.js";
import { readActions, suggestions, turns } from "../apps/cove/interview-notes/versions/0.5.1/package/references.js";

test("web interviews keep existing storage, Chat handoff and optional source paths", () => {
  const folder = new URL("../apps/cove/interview-notes/versions/", import.meta.url);
  const read = path => readFileSync(new URL(path, folder), "utf8");
  const manifest = JSON.parse(read("0.5.1/package/manifest.json"));
  assert.deepEqual(manifest.accepts, [{ type: "cove.browser-selection/1" }]);
  assert.deepEqual(manifest.views.accepts, ["text/plain"]);
  assert.equal(read("0.5.1/package/cove-startup.json"), read("0.4.0/package/cove-startup.json"));
  const domain = "studio.example";
  const url = "https://studio.example/podcasts/first-light";
  assert.deepEqual(attribution({domain, url: url + "?session=private#fragment"}), {domain, url});
  for (const unsafe of [null, "javascript:void(0)", "https://elsewhere.example/", "https://user@studio.example/"]) {
    assert.deepEqual(attribution({domain, url: unsafe}), {domain});
  }
});

test("web append keeps quotes, actions, timing and source attribution for export", () => {
  const base = "[00:03] Mira: We take orders.";
  const ranges = [{start: 14, end: base.length}];
  const actions = [{ title: "Read the order", owner: "", due: "", done: false, source: ranges[0] }];
  const next = addPassage(base, [], webClip(exampleClip));
  assert.equal(next.transcript, base + "\n\n" + exampleClip.text);
  assert.equal(decodeClips(next.transcript, ranges)[0].text, "We take orders.");
  assert.equal(readActions(next.transcript, actions)[0].source.text, "We take orders.");
  const again = addPassage(next.transcript, next.sources, webClip(exampleClip));
  assert.equal(again.sources.length, 1);
  const output = markdown({...next, title: "Field notes", actions, quotes: ranges});
  assert.ok(output.includes(exampleClip.url));
  assert.ok(output.includes("[00:33] Alex: Who will cover the weekend?"));
  assert.throws(() => addPassage("a".repeat(23999), [], webClip(exampleClip)), /24,000/);
  assert.throws(() => webClip({text:"   "}), /Choose/);
});

test("questions remain in context and a trailing unanswered question survives early model picks", async () => {
  const notes = await draftInterview("Bakery", exampleClip.text, async prompt => {
    assert.ok(prompt.includes("What changed on the morning shift?"));
    assert.ok(prompt.includes("Who will cover the weekend?"));
    return '{"ids":[1],"open":[]}';
  });
  assert.match(notes, /Key points\n- \[00:19\] Mira: We moved/);
  assert.match(notes, /Open issues\n- \[00:33\] Alex: Who will cover/);
  assert.match(notes, /Plans\n- \[00:27\] Mira: I will test/);
  assert.doesNotMatch(notes, /What changed/);
  const text = "\u6797\uff1a\u672c\u5468\u4e94\u4e0a\u7ebf\u3002\n\u5434\uff1a\u8c01\u6765\u503c\u73ed\uff1f";
  const result = await draftInterview("Launch", text, async () => '{"ids":[1]}');
  assert.ok(result.includes("Open issues\n- " + text.split("\n")[1]));
  const issue = await draftInterview("Delivery", "A: Which date?\nB: I cannot answer.\nA: Thank you.", async () => '{"ids":[1,2],"open":[1]}');
  assert.match(issue, /Open issues\n- A: Which date/);
});

test("long interviews use bounded UTF-8 prompts, preserve every passage and cancel atomically", async () => {
  for (const text of ["A: I agree.\n".repeat(1800), "x".repeat(8000), "\u{1f33f}\u673a".repeat(7600)]) {
    const rows = sentences(text);
    const parts = batches("Visit", rows);
    assert.ok(parts.every(part => Buffer.byteLength(part.prompt) < 12288 && [...part.prompt].length < 8192));
    const included = parts.flatMap(part => JSON.parse(part.prompt.split("\n").at(-1)).sentences.map(([, sentence]) => sentence));
    assert.deepEqual(included, rows.map(row => row.text));
    const result = await draftInterview("Visit", text, async () => '{"ids":[1,2,3,4,5,6,7,8]}');
    assert.ok(result && result.length <= 7000 && result.isWellFormed());
  }
  const long = "A: I agree.\n".repeat(1800);
  assert.equal(await draftInterview("Cancellation", long, async (_, index) => index === 2 ? null : '{"ids":[1]}'), null);
  await assert.rejects(draftInterview("Rejected", long, async () => '{"ids":[0,100000]}'), /unchanged/);
});

test("recover common local-model ID formats without importing model prose or unrelated numbers", async () => {
  const data = {title:"Studio",transcript:"Jo: Which paper?\nKim: Recycled stock.\nKim: We chose blue."};
  for (const result of [
    '\x60\x60\x60json\n[2]\n\x60\x60\x60', '{"ids":[{"id":"2","text":"Invented"}]}', '{"ids":" 2, 2 "}',
    '{"selected_ids":[" 2 "]}', 'Result\n{"ids":2}', '{"ids":["2027-02-01",2,69]}',
  ]) {
    const draft = await reviewDraft(data, async () => result);
    assert.deepEqual(draft, {text:"Key points\n- Kim: Recycled stock.",fallback:false});
  }
});

test("automatic excerpts are labeled and never replace saved or unsaved field notes", async () => {
  const data = {title:"Morning",transcript:exampleClip.text};
  for (const bad of ["", "Nonsense 2.", '{"ids":["2: Yesterday","2 days"]}', '{"ids":[]}', '{"ids":[0,999]}']) {
    const draft = await reviewDraft(data, async () => bad);
    assert.equal(draft.fallback, true);
    assert.match(draft.text, /We moved the order board/);
    assert.match(draft.text, /Who will cover the weekend/);
    assert.doesNotMatch(draft.text, /Nonsense|Yesterday|What changed/);
    await assert.rejects(reviewDraft({...data,notes:"Checked by hand."}, async () => bad), /unchanged/);
  }
  assert.equal(await reviewDraft(data, async () => null), null);
  await assert.rejects(reviewDraft(data, async () => {throw new Error("Model unavailable");}), /unavailable/);
});

test("a failed long draft shows only explicit cues or leaves notes unchanged", async () => {
  const data = {title:"Long",transcript:"A: The sky is blue.\n".repeat(140)};
  await assert.rejects(reviewDraft(data, async () => "{}"), /unchanged/);
  const draft = await reviewDraft({...data,transcript:data.transcript + "B: The launch date is undecided."}, async () => "{}");
  assert.deepEqual(draft, {text:"Open issues\n- B: The launch date is undecided.",fallback:true});
});

test("a flagged open question has space even when eight statements were selected", async () => {
  const source = ["A: Who supplies the paper?", "B: I need to check.",
    ...Array.from({length: 8}, (_, i) => "A: Item " + i + " is orange.")].join("\n");
  const notes = await draftInterview("Client", source, async () => '{"ids":[3,4,5,6,7,8,9,10],"open":[1]}');
  assert.match(notes, /Open issues\n- A: Who supplies the paper\?/);
  assert.equal(notes.match(/^- /gm).length, 8);
});

test("a chunk-ending question uses the next answer without accepting out-of-part IDs", async () => {
  const filler = "A: This is a blue item.";
  const question = "B: Are we ready to ship?";
  const answer = "A: Yes, all signed off.";
  const title = "Client";
  const length = batches(title, sentences((filler+"\n").repeat(400)))[0].length;
  const source = (filler+"\n").repeat(length-1) + question + "\n" + answer;
  assert.deepEqual(batches(title, sentences(source)).map(part => part.length), [length, 1]);
  const draft = open => draftInterview(title, source, async (_, part) =>
    JSON.stringify({ids:[part === 1 ? length : 1], open: part === 1 && open ? [length] : []}));
  assert.equal(await draft(false), "Key points\n- " + answer);
  assert.ok((await draft(true)).includes("Open issues\n- " + question));
  await assert.rejects(draftInterview(title, source, async () => JSON.stringify({ids:[length+1]})), /unchanged/);
});

test("a spoken rota question stays out of the suggested task even without a pause", async () => {
  const transcript = "\u4e0a\u5348\u8c03\u6574\u4e86\u4ec0\u4e48\uff1f\u6211\u4eec\u628a\u8ba2\u5355\u677f\u79fb\u5230\u4e86\u70e4\u7bb1\u65c1\u8fb9\uff0c\u6211\u4f1a\u5728\u5468\u4e94\u6d4b\u8bd5\u65b0\u5e03\u5c40\u5468\u672b\u8c01\u6765\u503c\u73ed\u3002";
  const notes = await draftInterview("Shift", transcript, async () => '{"ids":[1],"open":[1]}');
  assert.match(notes, /Key points\n- \u6211\u4eec\u628a\u8ba2\u5355\u677f\u79fb\u5230\u4e86\u70e4\u7bb1\u65c1\u8fb9/);
  assert.doesNotMatch(notes, /\u4e0a\u5348\u8c03\u6574/);
  assert.match(notes, /Open issues\n- \u5468\u672b\u8c01\u6765\u503c\u73ed\u3002/);
  assert.match(notes, /Plans\n- \u6211\u4f1a\u5728\u5468\u4e94\u6d4b\u8bd5\u65b0\u5e03\u5c40$/);
  const tasks = suggestions(notes, transcript, turns(transcript));
  assert.equal(tasks.length, 1);
  const { start, text } = tasks[0].source;
  assert.equal(transcript.slice(start, start + text.length), text);
  assert.ok(!text.includes("\u8c01"));
});

test("turn references survive lost punctuation and embedded questions stay intact", async () => {
  const transcript = "\u5c0f\u6797\uff1a\u6211\u4f1a\u4ea4\u4ed8\u62a5\u544a\u660e\u5929\u4e0b\u5348\u8c01\u8d1f\u8d23\u6f14\u793a\uff1f";
  const notes = await draftInterview("Launch", transcript, async () => '{"ids":[1]}');
  assert.match(notes, /Open issues\n- \u5c0f\u6797\uff1a\u660e\u5929\u4e0b\u5348\u8c01\u8d1f\u8d23\u6f14\u793a\uff1f/);
  assert.equal(suggestions(notes, transcript, turns(transcript))[0].source.text, "\u6211\u4f1a\u4ea4\u4ed8\u62a5\u544a");
  for (const input of ["\u6211\u4f1a\u786e\u8ba4\u5468\u672b\u8c01\u6765\u503c\u73ed\u3002", "\u6211\u4f1a\u95ee\u5c0f\u738b\u4e0b\u5468\u8c01\u8d1f\u8d23\u6f14\u793a\u3002", "\u65e0\u8bba\u660e\u5929\u8c01\u6765\u5e2e\u5fd9\uff0c\u6211\u90fd\u4f1a\u5230\u3002"]) {
    assert.deepEqual(sentences(input).map(row => row.text), [input]);
  }
});

test("a plan answers a request for next steps and a deferred question stays open", async () => {
  const text = "A: What are the next steps?\nB: We will visit on Tuesday.\nA: Who can join?\nB: I need to check.";
  const notes = await draftInterview("Visit", text, async () => '{"ids":[2,4],"open":[1,3]}');
  assert.doesNotMatch(notes, /next steps/);
  assert.match(notes, /Open issues\n- A: Who can join/);
  assert.match(notes, /Plans\n- B: We will visit on Tuesday/);
});

test("open flags distinguish actual deferrals from direct answers by the other speaker", async () => {
  const source = "A: When was it?\nB: On Monday.\nA: How did you order?\nB: I called the office.\nA: Which desk?\nB: I don't know.";
  const notes = await draftInterview("Pickup", source, async () => '{"ids":[1,3,5],"open":[1,3,5]}');
  assert.match(notes,/Key points\n- B: On Monday\.\n- B: I called the office\./);
  assert.match(notes,/Open issues\n- A: Which desk\?/);
  for (const line of ["A: We should discuss this.", "B: I cannot answer.", "B: Maybe tomorrow."]) {
    const open = await draftInterview("Visit", "A: What happened?\n" + line, async () => '{"open":[1]}');
    assert.match(open, /Open issues\n- A: What happened/);
  }
});

test("unresolved details survive an unrelated or deferred answer", async () => {
  for (const [prompt, response] of [
    ["Who will cover next weekend?", "We still need a volunteer."],
    ["When will it ship?", "I have no update yet."],
    ["What time does it open?", "Let me check."],
    ["Who owns the launch?", "I will ask around."],
  ]) {
    const text = "Host: " + prompt + "\nGuest: " + response;
    const notes = await draftInterview("Visit", text, async () => '{"ids":[1,2],"open":[1]}');
    assert.ok(notes.includes("Open issues\n- Host: " + prompt));
  }
});

test("promises to record or confirm a schedule cannot become separate questions", () => {
  for (const text of ["\u6211\u4f1a\u7edf\u8ba1\u5468\u672b\u8c01\u6765\u503c\u73ed\u3002", "\u6211\u4f1a\u8bb0\u5f55\u660e\u5929\u8c01\u6765\u503c\u73ed\u3002", "\u6211\u4f1a\u8ddf\u8fdb\u4e0b\u5468\u8c01\u8d1f\u8d23\u6f14\u793a\u3002", "\u6211\u4f1a\u5728\u5468\u4e94\u786e\u8ba4\u5468\u672b\u8c01\u6765\u503c\u73ed\u3002", "\u5982\u679c\u6709\u65f6\u95f4\uff0c\u6211\u4f1a\u53c2\u52a0\u3002"]) {
    assert.deepEqual(sentences(text).map(row => row.text), [text]);
  }
});
