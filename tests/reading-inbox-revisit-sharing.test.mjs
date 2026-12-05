import assert from "node:assert/strict";
import test from "node:test";
import { byteCount, draftLimit, draftText, selectionBytes, snapshotItems } from "../apps/bookshelf/reading-inbox/versions/3.1.0/package/sharing.js";
import { parseSlip } from "../apps/bookshelf/reading-inbox/versions/3.1.0/package/slip.js";

const record = {
  title: "On keeping a commonplace book",
  passage: "A reader returns to the same page.\n\n  Underlined.",
  note: "Remember the opening.",
  source: "https://example.org/books",
  revisit: "2026-12-05",
};

test("a short clipping produces one immutable, bilingual saved selection", () => {
  for (const language of ["en", "zh-CN"]) {
    const live = { ...record };
    const [option] = snapshotItems(live, language);
    live.note = "Edited after sharing";
    assert.deepEqual(parseSlip(option.content), { ...record, language });
  }
});

test("selector labels meet the host limit without changing the saved title", () => {
  const live = { ...record, title: "漢".repeat(180) };
  const [option] = snapshotItems(live, "zh-CN");
  assert.ok(byteCount(option.label) <= 480);
  assert.equal(parseSlip(option.content).title, live.title);
});

test("oversized records have explicit, individually attachable parts with reversible content", () => {
  const extremes = [
    { title: "長".repeat(180), passage: "摘".repeat(2400), note: "注".repeat(3000) },
    { passage: "<".repeat(2400), note: "&".repeat(3000), source: "https://example.org/?" + ">".repeat(940) },
    { passage: "p" + "\n".repeat(2350) + "q", note: "n" + "\n".repeat(2920) + "z" },
    { passage: "💡".repeat(1100), note: "\u2028".repeat(3000) },
  ];
  for (const language of ["en", "zh-CN"]) {
    for (const fields of extremes) {
      const live = { ...record, ...fields };
      const options = snapshotItems(live, language);
      assert.ok(options.length > 1);
      const decoded = options.map((item) => {
        assert.ok(selectionBytes([item]) <= draftLimit);
        assert.ok(item.content.split("\n").length <= 3900);
        assert.ok(byteCount(item.label) <= 480);
        const row = parseSlip(item.content);
        assert.ok(row.section);
        assert.ok(item.detail.includes(row.section));
        assert.equal(row.title, live.title);
        return row;
      });
      for (const name of ["passage", "note", "source"]) {
        assert.equal(decoded.map((row) => row[name] || "").join(""), live[name]);
      }
    }
  }
});

test("field selection and editing measure the exact outbound text in UTF-8", () => {
  const live = { ...record, title: "回".repeat(180), passage: "文".repeat(2400), note: "读".repeat(3000) };
  const all = draftText([live.title, live.passage, live.note, live.source]);
  assert.ok(byteCount(all) > draftLimit);
  const excerpt = "Two sentences.\n  With indentation. ";
  const draft = draftText([live.title, "", excerpt, live.source]);
  assert.ok(byteCount(draft) <= draftLimit);
  assert.equal(draft, [live.title, excerpt, live.source].join("\n\n"));
  assert.equal(live.note, "读".repeat(3000));
});
