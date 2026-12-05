import assert from "node:assert/strict";
import test from "node:test";
import * as inbox from "../apps/bookshelf/reading-inbox/versions/3.0.0/package/slip.js";
import * as book from "../apps/cove/japanese-review-book/versions/3.0.0/package/slip.js";

const multiline = "First line\n\nAnswer\n  indented\nMargin note\nLast line";
for (const [name, codec, record] of [
  [
    "reading slip",
    inbox,
    {
      title: "Field notes",
      passage: multiline,
      note: "\u65e5\u672c\u8a9e",
      source: "https://example.org/",
      revisit: "2026-12-01",
    },
  ],
  [
    "study card",
    book,
    {
      question: multiline,
      answer: "Answer\n  Next line",
      due: "2026-12-01",
      reviews: 0,
    },
  ],
]) {
  for (const language of ["en", "zh-CN"]) {
    test(
      name +
        " retains the shared text, blank lines and literal labels in " +
        language,
      () => {
        const live = { ...record };
        const snapshot = codec.formatSlip(live, language);
        for (const key of Object.keys(live)) live[key] = "Edited after sharing";
        assert.deepEqual(codec.parseSlip(snapshot), {
          language,
          ...Object.fromEntries(
            Object.entries(record).map(([key, value]) => [key, String(value)]),
          ),
        });
      },
    );
  }
  test(
    name +
      " leaves earlier unstructured selections available to the legacy renderer",
    () => {
      assert.equal(
        codec.parseSlip("An earlier saved reference\n\nwith a note."),
        null,
      );
    },
  );
}
