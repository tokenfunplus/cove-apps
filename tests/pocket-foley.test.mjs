import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const root = new URL("../apps/cove/pocket-foley/versions/2.0.0/package/", import.meta.url);
const source = name => readFileSync(new URL(name, root), "utf-8");
const { Diner, Cover, Cases, Words } = runInNewContext(
  ["words.js", "engine.js", "cover.js", "archive.js"].map(source).join("\n;\n") +
    "\n;({Diner,Cover,Cases,Words})",
  { atob, btoa },
);

test("Undercover Cats has complete copy in four languages and only requests Chat attachments", () => {
  assert.deepEqual(JSON.parse(source("manifest.json")).capabilities, ["chat.attach"]);
  for (const [key, values] of Object.entries(Words)) {
    assert.equal(values.length, 4, key);
    assert.ok(values.every(text => text.trim()), key);
  }
});

test("The ticket is safe on Easy, and an unfinished recording cannot be shared", () => {
  for (let i = 0; i < 36; i++) {
    const game = Diner.start(3362341 + i * 9193, 0, i % 3);
    game.path = Diner.route(Diner.hero(game), Diner.slot(game, 0, 0));
    while (!game.stage && !game.end) Diner.advance(game);
    assert.equal(game.stage, 1);
    assert.equal(game.heat, 0);
    const film = Diner.pack(game);
    assert.equal(Cases.valid(Diner.unpack(film)), false);
    assert.equal(Cases.restore({ content: JSON.stringify({ film }) }), null);
  }
});

test("A bell shortens the opening and a held reach cannot finish the theft", () => {
  for (let level = 0; level < 3; level++) {
    for (let i = 0; i < 20; i++) {
      const game = Diner.start(34790 + i, level, i % 3);
      const quiet = Cover.start(game);
      assert.equal(Diner.divert(game), true);
      const loud = Cover.start(game);
      for (const q of [quiet, loud]) {
        assert.equal(new Set(q.cards).size, 3);
        assert.equal(Cover.input(q, q.other), "turn");
      }
      assert.ok(loud.duration < quiet.duration);
      for (let j = 0; j < 100; j++) {
        Cover.input(loud, "reach");
        Cover.tick(loud, 180);
      }
      assert.equal(loud.phase, "watch");
      assert.ok(loud.mistakes > 0 && loud.held < 100);
      const initial = quiet.other;
      Cover.input(quiet, "reach");
      while (quiet.phase === "away") Cover.tick(quiet, 50);
      assert.equal(quiet.phase, "return");
      assert.notEqual(quiet.other, initial);
      const restored = JSON.parse(JSON.stringify(quiet));
      const held = restored.held;
      Cover.input(restored, restored.other);
      assert.equal(restored.bank, held);
      assert.equal(restored.mistakes, 0);
      for (let j = 0; j < 6 && restored.phase !== "done"; j++) {
        Cover.input(restored, "reach");
        while (restored.phase === "away") Cover.tick(restored, 50);
        Cover.input(restored, restored.other);
      }
      assert.equal(restored.phase, "done");
      assert.equal(Cover.tick(restored, 750), "win");
    }
  }
});

test("Two ambiguous counter photos and the ordered witness clues identify one cat after replay", () => {
  for (let scene = 0; scene < 3; scene++) {
    for (const rule of [0, 2, 5, 8]) {
      const game = Diner.mystery(279140 + rule, scene, rule ? scene : 0, rule);
      const film = Diner.pack(game);
      const replay = Cases.restore({ content: JSON.stringify({ film }) });
      assert.ok(replay);
      const cast = Diner.crowd(replay);
      const clues = replay.events.slice(0, 2).map((time, i) => {
        const goal = replay.goals[i];
        const counter = Diner.marks[goal];
        return Diner.people(replay, cast, time)
          .filter(cat => Math.abs(cat.x - counter.x) < 115 && Math.abs(cat.y - counter.y + 2) < 89 &&
            cat.pose === Diner.poseAt[goal]).map(cat => cat.i);
      });
      assert.ok(clues.every(ids => ids.length >= 2));
      const witness = Diner.witness(replay);
      if (rule) {
        for (const beat of witness.beats) {
          clues.push(Diner.people(replay, cast, witness.t + beat.offset)
            .filter(cat => Math.abs(cat.x - 600) < 150 && Diner.matches(cat, beat.target))
            .map(cat => cat.i));
        }
      }
      const suspects = Array.from(clues[0]).filter(id => clues.every(group => group.includes(id)));
      assert.deepEqual(suspects, [game.actor]);
    }
  }
});
