import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";

const source = new URL("../apps/personal/arcana-atlas/versions/1.2.0/package/", import.meta.url);

async function loadApp() {
  const document = { documentElement: {}, querySelectorAll: () => [] };
  const sandbox = createContext({ document });
  sandbox.window = sandbox;
  for (const filename of ["language.js", "deck.js", "card-copy.js", "journal.js"]) {
    runInContext(await readFile(new URL(filename, source), "utf8"), sandbox, { filename });
  }
  return sandbox;
}

test("Arcana Atlas defaults to English and localizes all 22 cards and reading positions", async () => {
  const { ArcanaText, ArcanaCards, TAROT_DECK } = await loadApp();
  assert.equal(ArcanaText.language, "en");
  assert.equal(ArcanaText.speechLanguage, "en-US");
  for (const [locale, speech] of [["en", "en-US"], ["ja", "ja-JP"], ["zh-CN", "zh-CN"]]) {
    ArcanaText.setLanguage(locale);
    assert.equal(ArcanaText.speechLanguage, speech);
    assert.equal(ArcanaText.positions().length, 3);
    assert.equal(new Set(TAROT_DECK.map(card => ArcanaCards.inLanguage(card).name)).size, 22);
    for (const card of TAROT_DECK) {
      const { name, keyword, meaning, prompt } = ArcanaCards.inLanguage(card);
      assert.ok(name && keyword && meaning && prompt, locale + " card " + card.id);
      if (locale === "en") assert.doesNotMatch(name + keyword + meaning + prompt, /\p{Script=Han}/u);
    }
  }
  ArcanaText.setLanguage("invalid");
  assert.equal(ArcanaText.language, "en");
});

test("localized journal references and older Chinese snapshots preserve their card identities", async () => {
  const { ArcanaText, ArcanaCards, ArcanaJournal, TAROT_DECK } = await loadApp();
  const reading = {
    createdAt: "2026-12-03T12:00:00Z",
    cards: [TAROT_DECK[0], TAROT_DECK[8], TAROT_DECK[21]],
    question: "A saved question",
    reflection: "A saved reflection",
  };
  for (const locale of ["en", "ja", "zh-CN"]) {
    ArcanaText.setLanguage(locale);
    const text = ArcanaJournal.describe(reading);
    const snapshot = ArcanaCards.cardsFromSnapshot(text);
    assert.equal(snapshot.language, locale);
    assert.deepEqual(Array.from(snapshot.cards, card => card.id), [0, 8, 21]);
    assert.match(text, /A saved question/);
    assert.match(text, /A saved reflection/);
  }
  const legacy = "\u661f\u56fe\u5854\u7f57 · 2026/12/3\n\n\u73b0\u72b6 · \u611a\u4eba\n\n\u542f\u793a · \u529b\u91cf\n\n\u884c\u52a8 · \u4e16\u754c";
  assert.deepEqual(Array.from(ArcanaCards.cardsFromSnapshot(legacy).cards, card => card.id), [0, 8, 21]);
});
