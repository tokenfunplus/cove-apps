import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import {
  retryMigration,
  firstDue,
  gradeCard,
  isRetry,
} from "../apps/cove/japanese-review-book/versions/3.1.0/package/review-queue.js";
import {
  draftLimit,
  byteLength,
  cardSelections,
  selectionSize,
  shareText,
} from "../apps/cove/japanese-review-book/versions/3.1.0/package/sharing.js";
import { parseSlip } from "../apps/cove/japanese-review-book/versions/3.1.0/package/slip.js";

const day = "2026-12-05";
const date = (offset = 0) =>
  offset === 0 ? day : "2026-12-" + String(5 + offset).padStart(2, "0");

function setup() {
  const db = new DatabaseSync(":memory:");
  db.exec(
    "CREATE TABLE questions(id INTEGER PRIMARY KEY,question TEXT NOT NULL,answer TEXT NOT NULL,due TEXT NOT NULL,reviews INTEGER NOT NULL DEFAULT 0,archived INTEGER NOT NULL DEFAULT 0,sample INTEGER UNIQUE)",
  );
  db.prepare(
    "INSERT INTO questions(question,answer,due,reviews) VALUES (?,?,?,?)",
  ).run("猫", "Cat", day, 4);
  db.exec(retryMigration[0].sql);
  return {
    query: (q, p) => db.prepare(q).all(...p),
    execute: (q, p) => db.prepare(q).run(...p),
  };
}

test("Again queues a migrated card after fresh items and repeated misses rotate without advancing the date", () => {
  const sql = setup();
  sql.execute("INSERT INTO questions(question,answer,due) VALUES(?,?,?)", [
    "海",
    "Sea",
    day,
  ]);
  const original = firstDue(sql, day)[0];
  assert.equal(original.reviews, 4);
  assert.equal(gradeCard(sql, original, false, date).changes, 1);
  assert.equal(gradeCard(sql, original, true, date).changes, 0);
  assert.equal(firstDue(sql, day)[0].question, "海");
  gradeCard(sql, firstDue(sql, day)[0], false, date);
  const retry = firstDue(sql, day)[0];
  assert.equal(retry.id, original.id);
  assert.ok(isRetry(retry, day));
  assert.equal(retry.reviews, 0);
  gradeCard(sql, retry, false, date);
  assert.equal(firstDue(sql, day)[0].question, "海");
  gradeCard(sql, firstDue(sql, day)[0], true, date);
  gradeCard(sql, firstDue(sql, day)[0], true, date);
  assert.equal(firstDue(sql, day).length, 0);
  assert.deepEqual(
    sql
      .query("SELECT due,reviews,retry_order FROM questions", [])
      .map((row) => [row.due, row.reviews, row.retry_order]),
    [
      [date(1), 1, 0],
      [date(1), 1, 0],
    ],
  );
});

test("starter retry is written once and stays due if the user returns the next day", () => {
  const sql = setup();
  const card = {
    demo: true,
    sample: 0,
    question: "駅",
    answer: "Station",
    reviews: 0,
  };
  assert.equal(gradeCard(sql, card, false, date).changes, 1);
  assert.equal(gradeCard(sql, card, true, date).changes, 0);
  const retry = sql.query("SELECT * FROM questions WHERE sample=0", [])[0];
  assert.ok(isRetry(retry, day));
  assert.equal(isRetry(retry, date(1)), false);
  assert.equal(retry.due, day);
  gradeCard(sql, retry, true, date);
  assert.equal(
    sql.query("SELECT due FROM questions WHERE sample=0", [])[0].due,
    date(1),
  );
});

test("ordinary saved cards keep their complete reversible question and answer", () => {
  const row = {
    question: "猫？",
    answer: "Cat\n\n  Noun",
    due: day,
    reviews: 2,
  };
  for (const lang of ["en", "zh-CN"]) {
    const items = cardSelections(row, lang);
    assert.equal(items.length, 1);
    assert.deepEqual(parseSlip(items[0].content), {
      ...row,
      language: lang,
      reviews: "2",
    });
  }
});

test("long Japanese fields are selectable separately in full and long escaped or multiline fields in numbered parts", () => {
  for (const lang of ["en", "zh-CN"]) {
    for (const [question, answer] of [
      ["猫".repeat(4096), "音".repeat(4096)],
      ["語" + "&".repeat(4094) + "字", "<>\u2028".repeat(1300)],
      ["q" + "\n".repeat(4094) + "Q", "a" + "\n".repeat(4094) + "A"],
    ]) {
      const parts = cardSelections(
        { question, answer, due: day, reviews: 0 },
        lang,
      );
      assert.ok(parts.length > 1);
      assert.ok(selectionSize(parts) < 60000);
      const rows = parts.map((item) => {
        assert.ok(selectionSize([item]) <= draftLimit);
        assert.ok(byteLength(item.label) <= 480);
        return parseSlip(item.content);
      });
      for (const [field, original] of [
        [lang === "en" ? "Question" : "问题", question],
        [lang === "en" ? "Answer" : "答案", answer],
      ]) {
        assert.equal(
          rows
            .filter((r) => r.portion.startsWith(field))
            .map((r) => r.excerpt)
            .join(""),
          original,
        );
      }
    }
  }
});

test("editable draft presets use complete current fields and count actual UTF-8 bytes", () => {
  const q = "猫".repeat(4096),
    a = "海".repeat(4096);
  assert.ok(byteLength(shareText(q, a, "both")) > draftLimit);
  assert.equal(shareText(q, a, "answer"), a);
  assert.equal(byteLength(shareText(q, a, "question")), 12288);
});
