import assert from 'node:assert/strict';
import {test} from 'node:test';
import '../versions/2.0.0/package/puzzles.js';
import '../versions/2.0.0/package/play.js';
import '../versions/2.0.0/package/pen.js';
import '../versions/2.0.0/package/words.js';
import '../versions/2.0.0/package/challenge.js';

test('every built-in drawing fits the board and has unambiguous English, Chinese and Japanese guesses', () => {
  const words = new Set();
  assert.equal(puzzles.length, 40);
  for (const card of puzzles) {
    assert.ok(card.clue && card.category);
    for (const lang of ['zh','ja']) {
      assert.notEqual(Words.word(card,lang),card.word);
      assert.ok(Play.correct(card,Words.word(card,lang)));
      assert.notEqual(Words.translate(card.clue,lang),card.clue);
      assert.notEqual(Words.translate(card.category,lang),card.category);
    }
    assert.ok(card.aliases.some(a => /\p{Script=Han}/u.test(a)));
    for (const word of [card.word, ...card.aliases]) {
      assert.ok(Play.correct(card, word));
      const key = Play.normalize(word);
      assert.ok(!words.has(key), card.word);
      words.add(key);
    }
    assert.ok(card.strokes.length > 2);
    for (const {points, width, color} of card.strokes) {
      assert.ok(width > 0 && width <= 100);
      assert.match(color,/^#[a-f0-9]{6}$/i);
      for (const [x,y] of points) assert.ok(x >= 0 && x <= 900 && y >= 0 && y <= 600);
    }
  }
});

test('typed guesses ignore case and separators and require a complete answer', () => {
  const rocket = puzzles[0];
  for (const answer of ['  Rocket SHIP! ', 'roc-ket','\u706b\u7bad']) {
    assert.ok(Play.correct(rocket,answer));
  }
  for (const miss of ['','!', 'rock', 'rockets are cool']) assert.ok(!Play.correct(rocket,miss));
  assert.ok(Play.recognized(rocket,'It looks like a rocket!'));
  assert.ok(!Play.recognized(rocket,'A sprocket'));
  assert.ok(Play.recognized(rocket,'\u30ed\u30b1\u30c3\u30c8\u3067\u3059'));
  assert.ok(Play.correct(rocket,'\u308d\u3051\u3063\u3068'));
  assert.ok(Play.recognized(rocket,'\u4e00\u679a\u706b\u7bad'));
});

test('five solo stages speed up in the finale and reward quick streaks', () => {
  const deck = Play.shuffle(puzzles);
  assert.deepEqual(new Set(deck),new Set(puzzles));
  assert.notEqual(deck,puzzles);
  assert.deepEqual(Play.levels.map((_,i) => Play.seconds(i)),[30,30,30,30,15]);
  assert.equal(Play.points(30,0,0),110);
  assert.equal(Play.points(30,2,0),60);
  assert.equal(Play.points(10,1,3),75);
  assert.equal(Play.points(0,2,0),10);
});

test('mirrored lines and dots replay from one stored stroke each', () => {
  const recorded = [], transforms = [];
  let offset = 0, scale = 1;
  const ctx = {
    save() { transforms.push([offset, scale]); },
    restore() { [offset, scale] = transforms.pop(); },
    translate(x) { offset += scale * x; },
    scale(x) { scale *= x; },
    lineTo(x,y) { recorded.push(['lineTo', offset + scale*x,y]); },
    arc(x,y) { recorded.push(['arc', offset + scale*x,y]); },
    beginPath() {}, moveTo() {}, stroke() {}, fill() {},
  };
  const line = {points:[[120,80],[300,90]],width:12,color:'#202336',mirror:true};
  SketchPad.paint(ctx,[line,{...line,points:[[110,100]]}]);
  assert.deepEqual(recorded.filter(([op])=>op==='lineTo'),[['lineTo',300,90],['lineTo',600,90]]);
  assert.deepEqual(recorded.filter(([op])=>op==='arc').map(([,x])=>x),[110,790]);
  assert.deepEqual([offset, scale, transforms.length], [0,1,0]);
});

test('the same date produces the same three unique puzzles in every language', () => {
  const stickers = new Set(), days = new Set();
  for (let i = 1; i <= 7; i++) {
    const date = '2026-02-0'+i;
    const plan = Daily.plan(date,puzzles);
    assert.deepEqual(Daily.plan(date,puzzles.slice()),plan);
    assert.equal(new Set(plan.deck).size,3);
    assert.ok(plan.levels.every(id=>Play.levels[id]));
    assert.ok(plan.hints <= 2 && plan.hints >= 0);
    assert.ok(puzzles.some(p=>p.word===plan.sticker));
    stickers.add(plan.sticker);
    days.add(plan.deck.map(p=>p.word).join('/'));
  }
  assert.equal(stickers.size,7);
  assert.equal(days.size,7);
});
