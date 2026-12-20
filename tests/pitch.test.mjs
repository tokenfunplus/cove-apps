import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const path = new URL("../apps/ear-studio/pitch/versions/1.3.0/package/", import.meta.url);
const read = name => readFileSync(new URL(name, path), "utf8");
const { resultItem, parseResult, frequency } = vm.runInNewContext(
  read("music.js") + "\n" + read("results.js") + "\n({resultItem,parseResult,frequency})"
);
const fixture = () => ({
  originalHits: null,
  completed: 1780192200000,
  answers: [60, 67, 65, 62, 69, 72, 71, 64, 60, 69].map((target, index) => ({
    target, choice: [0, 8].includes(index) ? 62 : target, number: index + 1,
  })),
});

test("Pitch uses the published review action and no unrelated capabilities", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.deepEqual(manifest.capabilities, ["chat.attach"]);
  assert.equal(manifest.assistant.contextAction, "pitch.results");
  assert.equal(manifest.actions[0].name, manifest.assistant.contextAction);
  assert.ok(read(manifest.assistant.guide).includes("pitch.results"));
  assert.ok(read(manifest.views.inline).includes("inline.js"));
  assert.doesNotMatch(read("inline.js"), /cove\.(sql|chat|actions|ai)/);
  assert.equal(frequency(69), 440);
  assert.ok(Math.abs(frequency(60) - 261.625565) < 0.000001);
  assert.equal(frequency(72), 2 * frequency(60));
});

for (const lang of ["en", "zh"]) {
  test("Pitch freezes repeated mistakes and a separate review score in " + lang, () => {
    const live = fixture();
    const snapshot = resultItem(live, lang);
    const original = structuredClone(live.answers);
    assert.match(snapshot.content, /8\/10/);
    assert.match(snapshot.content, /1 · D4 → C4/);
    live.answers[0].choice = 60;
    assert.deepEqual(structuredClone(parseResult(snapshot.content)), {
      lang, answers: original, originalHits: null,
    });
    const review = { ...live, originalHits: 8, answers: [live.answers[8], live.answers[0]] };
    const text = resultItem(review, lang).content;
    assert.match(text, /1\/2.*8\/10/);
    assert.deepEqual(structuredClone(parseResult(text)), {
      lang, answers: review.answers, originalHits: 8,
    });
  });
}

test("Pitch rejects mismatched counts, duplicate questions, invalid notes and oversized snapshots", () => {
  const text = resultItem(fixture(), "en").content;
  for (const malformed of [
    null, "", {}, text.repeat(20), text.replace("8/10", "9/10"),
    text.replace("9 ·", "1 ·"), text.replace("D4", "B5"),
    text.replace("D4", "<input>"), text.split("\n").slice(0, -1).join("\n"),
  ]) assert.equal(parseResult(malformed), null);
});
