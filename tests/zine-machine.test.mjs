import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../apps/cove/zine-machine/versions/1.0.0/package/", import.meta.url);
const read = name => readFileSync(new URL(name, root), "utf8");

test("Zine Machine opens every story with eight illustrated pages in each language", () => {
  const art = new Set(readdirSync(new URL("art/", root)));
  const source = ["stories.js", "i18n.js", "ink.js"].map(read).join("\n");
  const { Stories, Ink } = runInNewContext(
    "globalThis.window = globalThis;\n" + source + "\n({ Stories, Ink })",
    { Path2D: class {} },
  );
  assert.equal(Stories.length, 9);
  for (const [id, story] of Stories.entries()) {
    for (const language of ["en", "zh", "ja", "ko"]) {
      const { pages } = Ink.story(id, language);
      assert.equal(pages.length, 8);
      for (const [index, page] of pages.entries()) {
        const label = `Story ${id + 1}, ${language}, page ${index + 1}`;
        assert.equal(page.text, story[language][index], label);
        assert.ok(page.text.trim(), label);
        assert.equal(page.art, story.art[index], label);
        assert.ok(art.has(`${page.art}.webp`), label);
        if (page.fx) assert.ok(page.fx.text.trim(), label);
      }
    }
  }
});

test("Zine Machine positions eight pages for a single foldable A4 or Letter sheet", () => {
  for (const [size, height] of [["A4", 420], ["Letter", 459]]) {
    const slots = [];
    let transform;
    const context = {
      save() {},
      restore() { transform = undefined; },
      fillRect() {},
      translate(x, y) { transform = [1, 0, 0, 1, x, y]; },
      setTransform(...matrix) { transform = matrix; },
      drawImage(page, x, y, w, h) {
        assert.deepEqual([x, y, w, h], [0, 0, 297, height]);
        slots[page] = transform;
      },
    };
    const window = {};
    const document = { createElement: () => ({ getContext: () => context }) };
    runInNewContext(read("paper.js"), { window, document });
    const sheet = window.Paper.sheet([1, 2, 3, 4, 5, 6, 7, 8], size, false, 1188);
    assert.deepEqual([sheet.width, sheet.height], [1188, 2 * height]);
    // The top row is upside down. The covers meet at the third vertical fold.
    for (const [column, page] of [5, 4, 3, 2].entries()) {
      assert.deepEqual(slots[page], [-1, 0, 0, -1, (column + 1) * 297, height]);
    }
    for (const [column, page] of [6, 7, 8, 1].entries()) {
      assert.deepEqual(slots[page], [1, 0, 0, 1, column * 297, height]);
    }
  }
});
