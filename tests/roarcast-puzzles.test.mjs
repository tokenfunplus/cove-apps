import assert from 'node:assert/strict';
import test from 'node:test';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/deals.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/puzzles.js';

const { Puzzles, PuzzleDeals, L10n, Roar, Circuit } = globalThis;
const seats = [0, 1, 2];
const date = index => new Date(1970, 0, index + 1, 12);
const puzzle = row => row < 12 ? Puzzles.episode(row) : Puzzles.daily(date(row - 12));
const attempt = (d, pair) => Roar.play(d.board, [pair, ...d.plans.slice(1)]);

test('all 377 deals have one winning pair and preserve every original reveal after rotation', () => {
  assert.equal(Puzzles.count, 12);
  assert.equal(PuzzleDeals.length, 377);
  assert.equal(new Set(PuzzleDeals.map(row => row[0])).size, 377);
  const seeds = [180, 46, 491, 3151, 4778, 809, 197, 2565, 740, 21, 102, 120];
  let tested = 0;
  for (const [index, [n, hero, round, air, rows, solution]] of PuzzleDeals.entries()) {
    const d = puzzle(index);
    assert.equal(d.n, index < 12 ? seeds[index] : n);
    assert.equal(hero, index < 9 ? Math.floor(index / 3) : index % 3);
    assert.equal(d.crew[0], hero);
    assert.equal(d.stunt, index >= 9 && index < 12);
    assert.equal(d.locked, index === 1);
    assert.deepEqual(d.board.crew, d.crew);
    assert.deepEqual(d.board.seatOrder, d.crew);
    assert.deepEqual(d.picks, d.plans[0]);
    assert.equal(d.board.cutAvailable, false);
    assert.equal(d.board.circuit, undefined);
    assert.equal(Puzzles.won(d, attempt(d, d.picks)), false);
    const canonical = Roar.start(Math.imul(n, 0x9e3779b9) >>> 0);
    Object.assign(canonical, { round, air });
    rows.forEach(([hp, stars, hand], seat) => Object.assign(canonical.players[seat], { hp, stars, hand }));
    const solutions = [];
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
      if (a === b) continue;
      const pair = [a, b];
      const expected = Roar.play(canonical, rows.map((row, seat) => seat === hero ? pair : row[3]));
      const result = attempt(d, pair);
      tested++;
      assert.equal(result.beats.length, expected.beats.length);
      result.beats.forEach((beat, step) => {
        const ref = expected.beats[step];
        assert.equal(d.crew[beat.state.air], ref.state.air);
        for (const seat of seats) {
          const original = d.crew[seat];
          for (const field of ['cards', 'combo', 'damage', 'healed', 'blocked']) {
            assert.equal(beat[field][seat], ref[field][original]);
          }
          assert.deepEqual(beat.state.players[seat], ref.state.players[original]);
        }
      });
      if (Puzzles.won(d, result)) solutions.push(pair);
    }
    assert.deepEqual(solutions, [solution], 'Puzzle seed ' + n);
    if (d.locked) assert.equal(d.picks[0], solution[0]);
  }
  assert.equal(tested, 7540);
});

test('all text changes languages in place without resetting picks or leaking another deal', () => {
  for (let i = 0; i < 377; i++) {
    const d = puzzle(i);
    const copies = new Set();
    for (const lang of ['en', 'zh', 'ja', 'ko']) {
      L10n.set(lang);
      if (i < 12) assert.equal(Puzzles.title(i), d.title);
      const values = [d.title, d.loss, d.hint, d.answer];
      assert.ok(values.every(value => value.length && !/undefined|[;:]/.test(value)));
      if (lang !== 'en') assert.ok(values.every(value => /[^\x00-\x7f]/.test(value)));
      copies.add(values.join(' '));
    }
    assert.equal(copies.size, 4);
  }
  L10n.set('en');
  const original = Puzzles.episode(0);
  const next = Puzzles.episode(0);
  next.picks.reverse();
  next.plans[2].reverse();
  next.board.players[0].hand.reverse();
  assert.deepEqual(Puzzles.episode(0), original);
});

test('daily deals change at local midnight and cycle after 365 calendar days', () => {
  for (const n of [-366, -1, 0, 364, 365, 366, 21000]) {
    assert.equal(Puzzles.dayKey(date(n)), n);
    assert.equal(Puzzles.day(date(n)), (n % 365 + 365) % 365);
    assert.equal(Puzzles.daily(date(n)).n, Puzzles.daily(date(n + 365)).n);
  }
  const early = new Date(2028, 1, 29, 0, 0, 0), late = new Date(2028, 1, 29, 23, 59, 59);
  assert.equal(Puzzles.daily(early).n, Puzzles.daily(late).n);
  assert.notEqual(Puzzles.daily(late).n, Puzzles.daily(new Date(2028, 2, 1)).n);
});

test('practice never reads a hidden closer and accepts a KO before the AI match ends', () => {
  const hidden = Puzzles.daily(date(13));
  assert.equal(attempt(hidden, hidden.picks).beats[1].cards[2], null);
  Object.defineProperty(hidden.plans[2], 1, { get() { throw Error('Hidden closer inspected.'); } });
  assert.equal(Puzzles.rewind(hidden.board, hidden.plans), null);
  const d = Puzzles.episode(2);
  const loss = attempt(d, d.picks);
  assert.equal(loss.state.players[0].hp, 0);
  assert.equal(loss.state.result, null);
  const retry = Puzzles.rewind(d.board, d.plans);
  assert.equal(retry.kind, 'rewind');
  assert.deepEqual(retry.plans, d.plans);
  assert.notEqual(retry.board.players[0].hand, d.board.players[0].hand);
  assert.equal(Puzzles.won(retry, attempt(retry, PuzzleDeals[2][5])), true);
  assert.equal(Puzzles.rewind(d.board, [PuzzleDeals[2][5], ...d.plans.slice(1)]), null);
  assert.equal(Puzzles.rewind(d.board, [d.picks, d.plans[1], null]), null);
});

test('Arcade loss can require a sixth card, and retry consumes neither cuts nor AI calls', () => {
  const board = Circuit.create(1, 41, { perk: 1 });
  board.round = 5;
  board.unlocked = [true, true, true];
  const hands = [
    [3, 8, ['shield', 'pose', 'hype', 'rush', 'snack', 'pride']],
    [7, 9, ['drain', 'slam', 'shield', 'pose', 'blast']],
    [4, 10, ['rush', 'slam', 'snack', 'pose', 'shield', 'encore']]
  ];
  hands.forEach(([hp, stars, hand], i) => Object.assign(board.players[i], { hp, stars, hand }));
  board.air = 0;
  const plans = [[0, 1], [1, 3], [1, 5]];
  const original = structuredClone({ board, plans });
  const { choose, rank } = Roar;
  try {
    Roar.choose = Roar.rank = () => { throw Error('Unexpected AI call.'); };
    const retry = Puzzles.rewind(board, plans);
    assert.equal(retry.board.cutsLeft, 0);
    assert.equal(retry.board.cutAvailable, false);
    assert.deepEqual(retry.crew, [1, 0, 2]);
    assert.match(retry.hint, /Lionheart/);
    assert.ok(Puzzles.won(retry, attempt(retry, [5, 2])));
    assert.deepEqual({ board, plans }, original);
  } finally {
    Object.assign(Roar, { choose, rank });
  }
});
