import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const source = readFileSync(
  new URL(
    "../apps/cove/japanese-review-book/versions/2.1.0/package/model-output.js",
    import.meta.url,
  ),
  "utf8",
);
function parse(value) {
  return JSON.parse(
    JSON.stringify(
      runInNewContext(source + "\nparseReviewCandidates(input)", {
        input: value,
      }),
    ),
  );
}
const question = {
  question: "What does [neko] mean?",
  answer: 'A cat with a "quoted" answer.',
};
test("review candidates accept fenced output and arrays split by the model", () => {
  const single = JSON.stringify([question]);
  assert.deepEqual(parse("```json\n" + single + "\n```"), [question]);
  assert.deepEqual(parse(single + "\n" + single + "\n" + single), [
    question,
    question,
    question,
  ]);
  assert.deepEqual(parse(JSON.stringify([question, question, question])), [
    question,
    question,
    question,
  ]);
});
test("review candidates reject incomplete, excessive or invalid output without evaluating code", () => {
  for (const value of [
    "[]",
    "No JSON",
    '[{"question":"incomplete"}',
    JSON.stringify([{ question: "x", answer: 7 }]),
    JSON.stringify(Array(11).fill(question)),
    JSON.stringify([{ question: "x", answer: "x".repeat(4097) }]),
    "[{question:process.exit()}]",
  ]) {
    assert.throws(() => parse(value));
  }
});
