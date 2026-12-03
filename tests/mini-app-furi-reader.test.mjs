import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";

const source = readFileSync(
  new URL(
    "../apps/reading-room/furi-reader/versions/1.2.0/package/study.js",
    import.meta.url,
  ),
  "utf8",
);
function evaluate(expression, data) {
  return JSON.parse(
    JSON.stringify(
      runInNewContext(source + "\n" + expression, { data, TextEncoder }),
    ),
  );
}

test("sentence selection keeps Japanese quotation marks and shifts context at passage boundaries", () => {
  const quoted = "\u300c\u96e8\u3067\u3059\u3002\u300d";
  const next = "\u6b21\u306e\u6587\u3002";
  assert.deepEqual(evaluate("sentences(data)", quoted + "\r\n" + next), [
    quoted,
    next,
  ]);
  const prompt = evaluate("studyPrompt(data, 1, 'French')", [quoted, next]);
  assert.match(prompt, /French/);
  assert.deepEqual(JSON.parse(prompt.split("\n").at(-1)), {
    previous: quoted,
    selected: next,
    next: "",
  });
  assert.equal(
    evaluate("defaultLanguage(data)", "zh-Hant-HK"),
    "Traditional Chinese",
  );
});

test("local tutor output accepts fenced JSON, Chinese labels and reviewable free text", () => {
  const guide = {
    meaning: "A",
    usage: "B",
    example: "C",
    translation: "D",
    question: "E",
  };
  assert.deepEqual(
    evaluate("readGuide(data)", "```json\n" + JSON.stringify(guide) + "\n```"),
    guide,
  );
  const labels = [
    "\u8bd1\u6587",
    "\u7528\u6cd5",
    "\u4f8b\u53e5",
    "\u4f8b\u8bd1",
    "\u8ffd\u95ee",
  ];
  const lines = Object.values(guide).map(
    (value, i) => "**" + labels[i] + "\uff1a** " + value,
  );
  assert.deepEqual(evaluate("readGuide(data)", lines.join("\n")), guide);
  assert.deepEqual(
    evaluate("readGuide(data)", "<think>discard</think>A plain answer."),
    { raw: "A plain answer." },
  );
  assert.throws(
    () => evaluate("readGuide(data)", "<think>notes only</think>"),
    /empty/,
  );
});

test("the tutor receives the selected language and recent dialogue, while export keeps the full lesson", () => {
  const note = {
    guide: { meaning: "A reviewed meaning." },
    turns: [1, 2, 3].map((n) => ({
      question: "Question " + n,
      answer: "Reply " + n,
    })),
  };
  const prompt = evaluate(
    "followPrompt(['A','B'], 1, 'Korean', data, 'My new question')",
    note,
  );
  assert.match(prompt, /Korean/);
  assert.match(prompt, /My new question/);
  assert.match(prompt, /Reply 3/);
  assert.doesNotMatch(prompt, /Reply 1/);
  const exported = evaluate("noteText('B', 'Korean', data)", note);
  assert.match(exported, /Reply 1/);
  assert.match(exported, /A reviewed meaning/);
});

test("every editorial note covers exactly one sentence and includes a distinct practice example", () => {
  assert.equal(
    evaluate(`Object.values(editorNotes).every(rows =>
    rows.length === sentences(passages[0].text).length &&
    rows.every((row, i) => row.length === fields.length &&
      row.every((value, j) => value.trim() && value.length <= fields[j][2]) &&
      row[2] !== sentences(passages[0].text)[i]))`),
    true,
  );
});

test("a copied source translation is visibly repaired only when a matching editorial guide exists", () => {
  const sourceText = "\u96e8\u304c\u4e0a\u304c\u3063\u305f\u3002";
  const guide = {
    meaning: sourceText,
    usage: "Draft",
    example: sourceText,
    translation: "Draft",
    question: "\u4e3a\u4ec0\u4e48\uff1f",
  };
  const vetted = {
    meaning: "Reviewed translation",
    usage: "Reviewed usage",
    example: "Reviewed example",
    translation: "Reviewed example translation",
  };
  const repaired = evaluate(
    "reviewGuide(data.guide,data.source,'Simplified Chinese',data.vetted)",
    { guide, source: sourceText, vetted },
  );
  assert.equal(repaired.guide.meaning, vetted.meaning);
  assert.equal(repaired.guide.example, vetted.example);
  assert.match(repaired.review, /editor/);
  assert.equal(repaired.guide.question, guide.question);
  const original = evaluate(
    "reviewGuide(data.guide,data.source,'French',null)",
    { guide, source: sourceText },
  );
  assert.deepEqual(original.guide, guide);
  assert.match(original.review, /before saving/);
});

test("the tutor accepts a trailing line comment without damaging slashes inside a quoted string", () => {
  const sample =
    '{"meaning":"https://example.com","usage":"B","example":"C","translation":"D","question":"E" // extra note\n}';
  assert.equal(
    evaluate("readGuide(data)", sample).meaning,
    "https://example.com",
  );
});

test("the library has thirteen distinct three-sentence passages with aligned reading hints", () => {
  const books = evaluate(
    "passages.map(p => ({title:p.title, lines:sentences(p.text), phrases:p.phrases}))",
  );
  assert.equal(books.length, 13);
  assert.equal(new Set(books.map((p) => p.title)).size, 13);
  for (const { lines, phrases } of books) {
    assert.equal(lines.length, 3);
    assert.equal(phrases.length, lines.length);
    assert.ok(
      phrases.every(
        ([word, reading]) =>
          word && /^[\p{Script=Hiragana}ー]+$/u.test(reading),
      ),
    );
  }
});
