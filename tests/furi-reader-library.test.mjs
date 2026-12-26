import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";

const versions = new URL(
  "../apps/reading-room/furi-reader/versions/",
  import.meta.url,
);
const current = new URL("2.0.0/package/", versions);
const source = (name, root = current) =>
  readFileSync(new URL(name, root), "utf8");
const code = [
  "study",
  "books",
  "openings",
  "classics",
  "stories",
  "daily",
  "folio",
]
  .map((name) => source(name + ".js"))
  .join("\n");
const { passages, paginate, pageAt, plainText } = runInNewContext(
  code + "\n({passages,paginate,pageAt,plainText})",
  { TextEncoder },
);

test("the new library preserves all thirteen original notebook keys and the storage migration", () => {
  const old = new URL("1.2.0/package/", versions);
  const legacy = runInNewContext(source("study.js", old) + "\npassages");
  assert.equal(legacy.length, 13);
  for (const item of legacy) {
    const match = passages.find((p) => p.title === item.title);
    assert.equal(match.text, item.text);
    assert.equal(match.subtitle, item.subtitle);
  }
  const sql = (path) =>
    source("reader.js", path).match(/sql: "CREATE TABLE [^"]+"/gu);
  assert.equal(sql(current).length, 2);
  assert.deepEqual(sql(current), sql(old));
  const manifest = (path) => JSON.parse(source("manifest.json", path));
  assert.deepEqual(manifest(current).capabilities, manifest(old).capabilities);
});

test("every classic retains its attribution, full content, chapter boundaries and clean speech text", () => {
  const titles = passages.filter((p) => p.chapters);
  assert.equal(titles.length, 17);
  let total = 0;
  for (const title of titles) {
    assert.match(title.source, /^https:\/\/www\.aozora\.gr\.jp\/cards\//);
    assert.match(title.credits, /\u9752\u7a7a\u6587\u5eab/);
    const f = paginate(title);
    const original = title.chapters
      .map(([, body]) => plainText(body).replaceAll("\n", ""))
      .join("");
    assert.equal(Array.from(original).length, title.length);
    total += title.length;
    assert.equal(f.clean.join(""), original);
    assert.ok(
      f.clean.every(
        (line) =>
          line.trim() && !/[\u300a\u300b\uff5c\uff3b\uff3d]/u.test(line),
      ),
    );
    assert.equal(f.contents.length, title.chapters.length);
    for (const [i, chapter] of f.contents.entries()) {
      const page = f.pages[pageAt(f, chapter.start)];
      assert.equal(page.chapter, i);
      assert.equal(page.start, chapter.start);
    }
    for (const [i, { start }] of f.pages.entries()) {
      assert.equal(pageAt(f, start), i);
      if (i) assert.equal(pageAt(f, start - 1), i - 1);
    }
  }
  assert.equal(total, 708291);
});
test("all guides, reading checks and illustrations align with the actual Japanese passages", () => {
  assert.equal(passages.length, 54);
  assert.equal(new Set(passages.map((p) => p.id)).size, passages.length);
  assert.equal(new Set(passages.map((p) => p.text)).size, passages.length);
  let count = 0;
  for (const p of passages) {
    const { clean } = paginate(p);
    if (!p.chapters) assert.equal(clean.length, p.lines.length);
    assert.ok(p.lines.length >= 3);
    for (const [i, row] of p.lines.entries()) {
      assert.equal(row.length, 7);
      assert(row.every((cell) => cell.trim()));
      assert.equal(row[0], clean[i]);
      assert(row[0].includes(row[3]));
      assert.match(row[4], /^[\p{Script=Hiragana}\u30fc]+$/u);
      count++;
    }
    assert.equal(p.tip.length, 3);
    assert.equal(p.quiz.length, 4);
    for (const choices of p.quiz.slice(2))
      assert.equal(new Set(choices).size, 3);
    const name = p === passages[0] ? "reader" : p.art;
    assert.ok(existsSync(new URL("art/" + name + ".webp", current)));
  }
  assert.equal(count, 362);
});
