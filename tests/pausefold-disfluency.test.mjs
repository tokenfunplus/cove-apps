import test from "node:test";
import assert from "node:assert/strict";
import "../apps/cove/pausefold/versions/0.9.2/package/disfluency.js";

const {find, findDetailed} = globalThis.PauseWords;
const cues = (...parts) => parts.map((text, i) => ({text, start:i/4, end:(i+1)/4}));
const han = phrase => cues(...phrase);
const values = cues => find(cues).map(match => match.text);

test("strong evidence needs a separated open restart with a continuous second reading", () => {
  for (const [input,expected] of [
    [han("\u6211\u4eec\u5148\u770b\u4e00\u4e0b\uff0c\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u90a3\u4e2a\u65b9\u6848\u3002"), "\u6211\u4eec\u5148\u770b\u4e00\u4e0b"],
    [han("\u6211\u5011\u5148\u770b\u4e00\u4e0b\uff0c\u6211\u5011\u5148\u770b\u4e00\u4e0b\u9810\u7b97\u3002"), "\u6211\u5011\u5148\u770b\u4e00\u4e0b"],
    [cues("We", "need", "to,", "we", "need", "to", "check"), "We need to"],
    [cues("Um,", "let's start."), "Um"],
    [han("\u5443\uff0c\u6211\u4eec\u7ee7\u7eed\u8bb2\u3002"), "\u5443"],
  ]) {
    const matches=find(input);
    assert.deepEqual(matches.filter(c=>c.strong).map(c=>c.text),[expected]);
    assert.ok(matches.every(c=>typeof c.strong==="boolean"));
  }
  const speech=cues("We need to", "we need to", "continue");
  assert.ok(!find(speech)[0].strong);
  speech[0].end-=.14;
  assert.ok(find(speech)[0].strong);
  speech[1].end-=.22;
  assert.ok(!find(speech)[0].strong);
});

test("replies, emphasis, short starts, statements and longer chains stay out of the confident group", () => {
  for (const input of [
    han("\u55ef\uff0c\u6211\u4eec\u53ef\u4ee5\u51fa\u53d1\u4e86\u3002"), han("\u554a\uff0c\u660e\u5929\u89c1\u3002"), han("\u6211\u89c9\u5f97\u90a3\u4e2a\u6211\u4eec\u5148\u8d70\u3002"), han("\u5c31\u662f\u5c31\u662f\u6211\u4eec"),
    han("\u6211\u89c9\u5f97\uff0c\u6211\u89c9\u5f97\u660e\u5929\u6bd4\u8f83\u597d\u3002"), han("\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u3002\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u90a3\u4e2a\u65b9\u6848\u3002"),
    han("\u6211\u4eec\u4e00\u5b9a\u8981\uff0c\u6211\u4eec\u4e00\u5b9a\u8981\u8d70\u3002"), han("\u518d\u5f3a\u8c03\uff0c\u6211\u4eec\u5148\u770b\u4e00\u4e0b\uff0c\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u65e5\u7a0b\u3002"),
    cues("You know it,", "you know it", "all too well"),
    cues("I think,", "I think", "so"), cues("Uh,", "yeah"), cues("Um,", "yes"),
    cues("We need to,", "we need to,", "we need to", "go"),
    cues("We need to.", "We need to", "go"),
    cues("We need to,", "we need to", "um,", "go"),
  ]) assert.ok(find(input).every(c=>!c.strong),input.map(c=>c.text).join(" "));
});

test("interrupted restarts preserve the last reading and never bridge a reply", () => {
  const cases=[
    [han("\u6211\u89c9\u5f97\uff0c\u5443\uff0c\u6211\u89c9\u5f97\u660e\u5929\u6bd4\u8f83\u597d\u3002"), "\u6211\u89c9\u5f97\uff0c\u5443"],
    [cues("We need to,", "um,", "we need to", "move"), "We need to, um"],
  ];
  for (const [input,expected] of cases) {
    const matches=find(input);
    assert.equal(matches.length,1);
    const [row]=matches;
    assert.deepEqual([row.kind,row.text,row.strong,row.suggested],["repeat",expected,false,false]);
  }
  assert.ok(!find(han("\u6211\u89c9\u5f97\uff0c\u55ef\uff0c\u6211\u89c9\u5f97\u73b0\u5728\u53ef\u4ee5\u3002")).some(c=>c.kind==="repeat"));
  assert.ok(!find(cues("We need to.", "um,", "we need to", "move")).some(c=>c.kind==="repeat"));
});

test("keep nested quotations, units, verbal mentions and lexical uses of filler syllables", () => {
  for (const phrase of [
    "\u4ed6\u8bf4\u201c\u91cc\u9762\u5199\u7740\u300e\u55ef\uff0c\u6211\u4eec\u7ee7\u7eed\u300f\uff0c\u6211\u4eec\u5148\u770b\u4e00\u4e0b\uff0c\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u65e5\u7a0b\u201d\u3002",
    "\u73b0\u5728\u5c31\u662f\u60f3\u77e5\u9053\u7ed3\u679c\u3002", "\u6211\u89c9\u5f97\u5c31\u662f\u8981\u518d\u8bd5\u8bd5\u3002", "\u6211\u9009\u90a3\u4e2a\uff0c\u6211\u4eec\u4eca\u5929\u8981\u7528\u3002", "\u4f60\u5514\u7cfb\u8bdd\u8981\u8d70\uff1f",
    "\u5443\u9006\u662f\u600e\u4e48\u56de\u4e8b\uff1f", "\u4f60\u8bf4\u55ef\u8fd9\u4e2a\u5b57\u600e\u4e48\u5199\uff1f", "\u55ef\uff0c\u6ca1\u4e8b\u3002", "\u58f9\u4f70\u5143\uff0c\u58f9\u4f70\u5143\uff0c\u8bb0\u4f4f\u4e86\u3002",
  ]) assert.deepEqual(find(han(phrase)),[],phrase);
  for (const input of [
    ["uh-", "uh,", "I disagree"], ["ten", "um", "thick"], ["5", "Ah", "battery"], ["UH", "campus"],
    ["I am spelling the word", "um,", "again"], ["eleven dollars,", "eleven dollars", "only"],
    ["forty minutes,", "forty minutes", "remain"], ["first place,", "first place", "wins"],
  ]) assert.deepEqual(find(cues(...input)),[],input.join(" "));
});

test("adjacent Chinese characters work without punctuation or pauses", () => {
  const segments = han("\u4eca\u5929\u90a3\u4e2a\u5f00\u4f1a\u4e4b\u524d\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u90a3\u4e2a\u65b9\u6848\u5c31\u662f\u5c31\u662f\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u6211\u4eec\u5148\u770b\u4e00\u4e0b\u9884\u7b97\u3002\u554a\uff0c\u4e0b\u5348");
  const {candidates, unaligned} = findDetailed(segments);
  assert.equal(unaligned, 0);
  assert.deepEqual(candidates.map(item => [item.kind, item.text]), [
    ["filler", "\u90a3\u4e2a"], ["repeat", "\u5c31\u662f"], ["repeat", "\u6211\u4eec\u5148\u770b\u4e00\u4e0b"], ["filler", "\u554a"],
  ]);
  candidates.forEach((item, i) => {
    assert.ok(item.first > (candidates[i-1]?.last ?? -1));
    assert.equal(segments.slice(item.first,item.last+1).map(s=>s.text).join(""), item.text);
    assert.ok(item.reason);
    assert.ok(item.before && item.after);
    assert.equal(item.suggested, false);
  });
});

test("keep demonstratives, copulas, replies, particles, units and quoted speech", () => {
  for (const phrase of [
    "\u90a3\u4e2a\u65b9\u6848\u5c31\u662f\u6211\u521a\u624d\u8bf4\u7684\u90a3\u4e2a", "\u5c31\u662f\u4ed6", "\u90a3\u4e2a\u6211\u521a\u624d\u8bf4\u7684\u90a3\u4e2a\u65b9\u6848",
    "\u90a3\u500b\u65b9\u6848\u5c31\u662f\u6211\u525b\u624d\u8aaa\u7684\u90a3\u500b", "\u4f60\u8bf4\u7684\u5c31\u662f\u90a3\u4e2a", "\u6211\u5c31\u662f\u6211", "\u55ef\uff0c\u6211\u77e5\u9053\u4e86",
    "\u55ef\u55ef\uff0c\u6211\u540c\u610f", "\u597d\u554a\uff0c\u660e\u5929\u89c1", "\u6211\u4eec\u51fa\u53d1\u5427\uff1f\u55ef\uff0c\u51c6\u5907\u597d\u4e86", "\u6211\u53f9\u4e86\u53e3\u6c14\uff0c\u554a\uff01",
    "\u91d1\u989d\uff0c\u6211\u4eec\u518d\u6838\u5b9e", "\u4ed6\u8bf4\uff1a\u201c\u55ef\uff0c\u90a3\u4e2a\uff0c\u6211\u89c9\u5f97\u2026\u2026\u201d", "\u201c\u5443\u201d\u662f\u53e3\u5934\u7985", "\u6211\u55ef\u4e86\u4e00\u58f0",
  ]) assert.deepEqual(find(han(phrase)), [], phrase);
  for (const items of [
    ["uh", "oh"], ["uh", "huh"], ["the word", "um", "is common"], ["5", "um", "wide"],
    ["the", "ER", "doctor"], ["she said", '"', "um", "really", '"'],
  ]) assert.deepEqual(find(cues(...items)), [], items.join(" "));
});

test("ambiguous hesitation markers stay review-only", () => {
  const transcript = cues("\u55ef\uff0c", "\u90a3\u4e2a\uff0c", "\u5c31\u662f\uff0c", "\u6211\u5148\u8bf4\u4e00\u4e0b");
  assert.deepEqual(values(transcript), ["\u55ef", "\u90a3\u4e2a", "\u5c31\u662f"]);
  assert.ok(find(transcript).every(item => !item.suggested));
  assert.deepEqual(values(cues("\u554a\uff0c", "\u4e0b\u5348\u6709\u96e8")), ["\u554a"]);
  assert.deepEqual(values(han("\u6211\u89c9\u5f97\u90a3\u4e2a\u6211\u4eec\u53ef\u4ee5\u5f00\u59cb")), ["\u90a3\u4e2a"]);
  assert.deepEqual(values(han("\u6211\u60f3\u5c31\u662f\u6211\u4eec\u5148\u8d70")), ["\u5c31\u662f"]);
  assert.deepEqual(values(cues("Hmm,", "let me think")), ["Hmm"]);
  assert.ok(find(cues("Um,", "let me think"))[0].suggested);
  assert.ok(find(cues("\u5443\uff0c", "\u7ee7\u7eed\u8bb2"))[0].suggested);
});

test("retain the final restart, joining earlier copies into one exact cut", () => {
  const original = cues("I", "think,", "I", "think,", "I", "think", "we can start.");
  const copy = structuredClone(original);
  const [item] = find(original);
  assert.equal(item.kind, "repeat");
  assert.equal(item.text, "I think, I think");
  assert.equal(item.after, "I think we can start");
  assert.equal(item.first, 0);
  assert.equal(item.last, 3);
  assert.ok(item.suggested);
  assert.deepEqual(original, copy);
  assert.deepEqual(values(cues("\u6211\u60f3\uff0c", "\u6211\u60f3\u8bf4")), ["\u6211\u60f3"]);
  assert.deepEqual(values(han("\u6211\u6211\u60f3\u8bf4")), ["\u6211"]);
  assert.deepEqual(values(cues("I", "I", "would like")), ["I"]);
  assert.deepEqual(values(cues("\u6211\u4eec\u4eca\u5929\u5148\u770b\u9884\u7b97\u3002", "\u6211\u4eec\u4eca\u5929\u5148\u770b\u9884\u7b97\u3002")), ["\u6211\u4eec\u4eca\u5929\u5148\u770b\u9884\u7b97"]);
  assert.deepEqual(values(cues("We have enough time.", "We have enough time.")), ["We have enough time"]);
});

test("preserve repetition used for emphasis, numbers, names and grammar", () => {
  for (const phrase of [
    "\u592a\u597d\u4e86\uff0c\u5f88\u5f88\u597d", "\u975e\u5e38\u975e\u5e38\u91cd\u8981", "\u770b\u770b\u5988\u5988", "\u8c22\u8c22\u8c22\u8c22", "\u5bf9\u5bf9\u5bf9",
    "\u738b\u5c0f\u660e\uff0c\u738b\u5c0f\u660e\uff0c\u8fc7\u6765", "\u4e09\u4e07\u5143\uff0c\u4e09\u4e07\u5143\uff0c\u4e0d\u80fd\u518d\u5c11\u4e86", "\u4e00\u4e8c\u4e09\u4e00\u4e8c\u4e09\u5f00\u59cb",
  ]) assert.deepEqual(find(han(phrase)), [], phrase);
  for (const items of [
    ["no", "no", "no"], ["that", "that", "works"], ["had", "had", "enough"],
    ["very", "very", "happy"], ["thank you,", "thank you"], ["John Smith,", "John Smith"],
    ["one hundred,", "one hundred", "dollars"], ["he said", '"I think,', 'I think', 'we should go."'],
  ]) assert.deepEqual(find(cues(...items)), [], items.join(" "));
});

test("a mixed subtitle is never split by estimating character positions", () => {
  for (const phrase of ["\u6211\u60f3\u6211\u60f3\u8bf4", "\u4eca\u5929\uff0c\u55ef\uff0c\u51c6\u5907\u597d\u4e86", "This is, um, a test", "I think, I think we can go"]) {
    const result = findDetailed(cues(phrase));
    assert.deepEqual(result.candidates, []);
    assert.equal(result.unaligned, 1);
  }
  const result = findDetailed(cues("Before", "I think,", "I think we can start"));
  assert.equal(result.candidates.length, 1);
  assert.equal(result.candidates[0].first, 1);
  assert.equal(result.candidates[0].last, 1);
  assert.equal(result.unaligned, 0);
  assert.deepEqual(findDetailed([]), {candidates:[], unaligned:0});
});

test("uncertain timestamps or a long silence do not produce a destructive suggestion", () => {
  for (const end of [0, -1, NaN, Infinity, 1.2]) {
    const items = cues("um", "I'm here");
    items[0].end = end;
    assert.deepEqual(find(items), []);
  }
  const far = cues("I think,", "I think this works.");
  far[1].start = 3;
  far[1].end = 4;
  assert.deepEqual(find(far), []);
  const extended = cues("um,", "we", "can");
  extended[0].end = 3;
  extended[1].start = 3;
  assert.deepEqual(find(extended), []);
});

test("stretched cues allow review without preselecting an ambiguous cut", () => {
  const segments = cues("\u6bd4\u8f83\u597d", "\u90a3", "\u4e2a", "\u6211\u4eec", "\u4e0b\u5348\u518d\u8ba8\u8bba");
  assert.deepEqual(find(segments), []);
  const adjusted = segments.map((cue,i) => ({
    ...cue, start: cue.start+(i>1 ? .8 : 0), end:cue.end+(i>=1 ? .8 : 0),
  }));
  const [match] = find(adjusted);
  assert.deepEqual([match.first, match.last, match.suggested], [1,2,false]);
});

test("a repeated chain retains just its last reading, but laughter stays intact", () => {
  const items = cues("I think,", "I think,", "I think,", "I think", "we are ready.");
  const [match] = find(items);
  assert.deepEqual([match.first, match.last], [0,2]);
  assert.deepEqual(find(han("\u54c8".repeat(10))), []);
});
