import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/engine.js';

const { start, combo, cards, play, preview, choose, rank } = globalThis.Roar;
const seats = [0, 1, 2];

function resolve(pairs, adjust = () => {}) {
  const state = start(8);
  state.players.forEach((p, i) => {
    p.hand = [...new Set([...pairs[i], ...Object.keys(cards)])].slice(0, 5);
  });
  adjust(state);
  return play(state, seats.map(() => [0, 1]));
}

test('opening hand, deal and choices are stable across calls', () => {
  const state = start(42);
  const original = structuredClone(state);
  assert.equal(state.air, 1);
  assert.deepEqual(state.players[0].hand, ['slam', 'shield', 'hype', 'blast', 'snack']);
  assert.deepEqual(state, start(42));
  const pairs = seats.map(i => choose(state, i));
  const round = play(state, pairs);
  assert.equal(round.state.round, 2);
  assert.equal(round.beats[1].state.round, 1);
  for (const i of seats) {
    const before = state.players[i].hand;
    const after = round.state.players[i].hand;
    assert.equal(new Set(after).size, 5);
    after.forEach((id, slot) => {
      if (pairs[i].includes(slot)) assert.ok(!before.includes(id));
      else assert.equal(id, before[slot]);
    });
  }
  assert.deepEqual(pairs, seats.map(i => choose(state, i)));
  assert.deepEqual(round, play(start(42), pairs));
  assert.deepEqual(state, original);
});

test('bots consider all 20 ordered pairs without reading any other hand', () => {
  for (const seat of seats) {
    const state = start(11);
    const pick = choose(state, seat);
    for (const i of seats) {
      if (i === seat) continue;
      Object.defineProperty(state.players[i], 'hand', {
        get() { throw new Error('Rival hand accessed'); }
      });
    }
    const order = rank(state, seat);
    assert.deepEqual(order[0], pick);
    assert.equal(new Set(order.map(pair => pair.join())).size, 20);
    for (const [a, b] of order) {
      assert.notEqual(a, b);
      assert.ok(state.players[seat].hand[a] && state.players[seat].hand[b]);
    }
  }
});

test('invalid, missing, identical and out-of-bounds card indices are rejected', () => {
  const state = start(4);
  for (const bad of [undefined, [0], [0, 0], [1, 2, 3], [-1, 1], [0, 5], [0, '2'], [2, ,]]) {
    assert.throws(() => play(state, [[0, 1], bad, [2, 3]]), /different cards/);
  }
});

test('opener preview reveals no rival hands or closers and never reads hidden cards', () => {
  const state = start(42);
  const plans = [[0, 3], [2, 1], [1, 0]];
  const first = play(state, plans).beats[0];
  for (const i of [1, 2]) {
    Object.defineProperty(state.players[i].hand, plans[i][1], {
      get() { throw new Error('Hidden closer accessed'); }
    });
  }
  const shown = preview(state, plans);
  assert.deepEqual(shown, preview(state, [[0, 3], [2, 0], [1, 2]]));
  assert.deepEqual(shown.cards, ['slam', 'rush', 'snack']);
  assert.equal(shown.state.cutAvailable, true);
  assert.ok(!('seed' in shown.state));
  for (const i of [1, 2]) {
    assert.ok(!('hand' in shown.state.players[i]));
    delete first.state.players[i].hand;
  }
  delete first.state.seed;
  assert.deepEqual(shown, first);
  shown.state.players[0].hand.pop();
  assert.equal(state.players[0].hand.length, 5);
});

test('Wild Cut retains the original closer, boosts the new one and locks both rivals', () => {
  const state = start(42);
  const plans = [[0, 3], [2, 1], [1, 0]];
  const original = structuredClone({ state, plans });
  const keep = play(state, plans);
  const cut = play(state, plans, { cut: 1 });
  assert.deepEqual(cut.beats[0], keep.beats[0]);
  assert.equal(keep.state.cutAvailable, true);
  assert.equal(cut.beats[0].state.cutAvailable, true);
  assert.equal(cut.beats[1].state.cutAvailable, false);
  assert.equal(cut.state.cutAvailable, false);
  assert.deepEqual(keep.beats[1].cards, ['blast', 'slam', 'slam']);
  assert.deepEqual(cut.beats[1].cards, ['shield', 'slam', 'slam']);
  assert.deepEqual(cut.beats[1].combo, [true, false, true]);
  assert.equal(cut.beats[1].blocked[0], 7);
  const hand = cut.state.players[0].hand;
  assert.ok(!hand.includes('shield') && !hand.includes('slam'));
  assert.equal(hand[3], 'blast');
  assert.deepEqual({ state, plans }, original);
  assert.equal(preview(cut.state, plans).state.cutAvailable, false);
  assert.throws(() => play(cut.state, plans, { cut: 2 }), /unavailable/);
  assert.equal(play(cut.state, plans).state.cutAvailable, false);
});

test('Wild Cut accepts slot zero, rejects illegal slots, KOs and a decisive opener', () => {
  const state = start(42);
  const plans = [[2, 3], [2, 1], [1, 0]];
  for (const cut of [2, 3, -1, 5, null, false, '1', 1.2]) {
    assert.throws(() => play(state, plans, { cut }), /unselected/);
  }
  const changed = play(state, plans, { cut: 0 });
  assert.equal(changed.beats[1].cards[0], 'slam');
  state.players[0].hp = 1;
  assert.equal(preview(state, plans).state.players[0].hp, 0);
  assert.throws(() => play(state, plans, { cut: 0 }), /unavailable/);
  state.players[0].hp = 12;
  state.players[0].stars = 10;
  assert.equal(preview(state, plans).state.result.winner, 0);
  assert.throws(() => play(state, plans, { cut: 0 }), /unavailable/);
  assert.equal(play(state, plans).beats.length, 1);
});

test('steal then defend against two hits with one boosted shield', () => {
  const { beats: [first, last] } = resolve([['slam', 'shield'], ['rush', 'slam'], ['hype', 'slam']]);
  assert.deepEqual(first.combo, [false, false, false]);
  assert.deepEqual(first.blocked, [0, 1, 0]);
  assert.deepEqual(first.damage, [2, 2, 2]);
  assert.equal(first.state.air, 0);
  assert.deepEqual(first.state.players.map(p => p.stars), [1, 0, 2]);
  assert.deepEqual(last.combo, [true, false, true]);
  assert.deepEqual(last.blocked, [7, 0, 0]);
  assert.deepEqual(last.damage, [0, 0, 0]);
  assert.equal(last.state.air, 0);
  assert.equal(last.state.players[0].stars, 2);
});

test('only the first stat of a mixed-type closer is boosted, never secondary stars', () => {
  assert.equal(combo('slam', 'rush'), false);
  assert.equal(combo('snack', 'hype'), false);
  assert.equal(combo('hype', 'blast'), true);
  assert.equal(combo('drain', 'pose'), true);
  const { beats: [, last] } = resolve([['hype', 'blast'], ['shield', 'hype'], ['hype', 'snack']]);
  assert.deepEqual(last.damage, [0, 3, 0]);
  assert.equal(last.state.players[0].stars, 4);
});

test('healing caps at 12 before simultaneous damage, even at low HP', () => {
  const { beats: [first] } = resolve([['snack', 'slam'], ['slam', 'pose'], ['drain', 'shield']],
    s => { s.players[0].hp = 1; });
  assert.deepEqual(first.healed, [3, 0, 0]);
  assert.equal(first.state.players[0].hp, 1);
  assert.equal(first.state.players[2].hp, 9);
});

test('tied hits give trailing players a chance, then rotate priority', () => {
  const pairs = [['slam', 'shield'], ['snack', 'rush'], ['slam', 'shield']];
  const holder = adjust => resolve(pairs, adjust).beats[0].state.air;
  assert.equal(holder(s => { s.players[0].stars = 1; }), 2);
  assert.equal(holder(s => { s.players[2].hp = 11; }), 2);
  assert.equal(holder(s => { s.round = 1; }), 0);
  assert.equal(holder(s => { s.round = 2; }), 2);
});

test('a KO opener hits but cannot steal, win on stars, or play a closer', () => {
  const { beats: [first, second], state } = resolve(
    [['blast', 'hype'], ['slam', 'shield'], ['snack', 'rush']],
    s => { s.players[0].hp = 1; s.players[0].stars = 11; }
  );
  assert.equal(first.state.players[0].stars, 12);
  assert.equal(first.state.air, 1);
  assert.deepEqual(first.damage, [1, 2, 3]);
  assert.equal(second.cards[0], null);
  assert.equal(second.combo[0], false);
  assert.equal(state.result, null);
  assert.equal(choose(state, 0), null);
  assert.doesNotThrow(() => play(state, [null, [0, 1], [2, 0]]));
});

test('last survivor, full wipeout, and simultaneous rating tiebreak settle immediately', () => {
  const pairs = [['slam', 'shield'], ['slam', 'shield'], ['slam', 'shield']];
  const end = resolve(pairs, s => { s.players[0].hp = s.players[1].hp = 3; });
  assert.equal(end.beats.length, 1);
  assert.deepEqual(end.state.result, { winner: 2, reason: 'knockout' });
  assert.throws(() => play(end.state, []), /over/);
  const wipe = resolve(pairs, s => s.players.forEach(p => { p.hp = 1; }));
  assert.deepEqual(wipe.state.result, { winner: null, reason: 'draw' });
  const ratings = resolve([['hype', 'blast'], ['shield', 'drain'], ['hype', 'blast']], s => {
    s.players[0].stars = s.players[2].stars = 10;
    s.players[2].hp = 11;
  });
  assert.deepEqual(ratings.state.result, { winner: 0, reason: 'ratings' });
  assert.equal(ratings.beats.length, 1);
});

test('round eight plays both beats, then stars and HP break ties', () => {
  const pairs = seats.map(() => ['shield', 'snack']);
  const { state, beats } = resolve(pairs, s => { s.round = 8; });
  assert.equal(beats.length, 2);
  assert.equal(state.round, 8);
  assert.deepEqual(state.result, { winner: 1, reason: 'finale' });
  const tie = resolve(pairs, s => { s.round = 8; s.players[0].stars = 2; });
  assert.deepEqual(tie.state.result, { winner: null, reason: 'draw' });
});

test('seeded AI matches finish in bounds with varied openings and viable knockout play', t => {
  const count = process.env.ROARCAST_BALANCE === '1' ? 1000 : 160;
  const wins = [0, 0, 0];
  const results = { knockout: 0, ratings: 0, finale: 0, draw: 0 };
  const openings = [new Map(), new Map()];
  let rounds = 0;
  for (let seed = 0; seed < count; seed++) {
    let state = start(Math.imul(seed, 0x9e3779b9) >>> 0);
    while (!state.result) {
      const pairs = seats.map(i => choose(state, i));
      if (state.round === 1) {
        for (const i of [1, 2]) {
          const key = pairs[i].map(slot => state.players[i].hand[slot]).join('/');
          const seen = openings[i - 1];
          seen.set(key, (seen.get(key) ?? 0) + 1);
        }
      }
      const next = play(state, pairs);
      for (const beat of next.beats) {
        assert.ok(beat.state.round <= 8);
        if (!beat.state.result) assert.ok(beat.state.players[beat.state.air].hp);
        for (const p of beat.state.players) assert.ok(p.hp >= 0 && p.hp <= 12);
      }
      state = next.state;
    }
    rounds += state.round;
    results[state.result.reason]++;
    if (state.result.winner !== null) wins[state.result.winner]++;
  }
  const mostCommonOpeners = openings.map(seen => Math.max(...seen.values()));
  t.diagnostic(JSON.stringify({ count, wins, results, mostCommonOpeners, meanRounds: rounds / count }));
  for (const total of wins) assert.ok(total >= count * 0.2 && total <= count * 0.45);
  assert.ok(results.ratings > count / 2);
  assert.ok(results.knockout >= count * 0.06);
  for (const total of mostCommonOpeners) assert.ok(total < count / 5);
});

test('the Double K.O. deal can reproduce the recorded finish with real local rivals', () => {
  let state = Roar.doubleKO();
  assert.deepEqual(state, Roar.doubleKO());
  const turns = [[0, 1], [2, 0], [4, 3]];
  for (const [i, move] of turns.entries()) {
    const plans = [move, choose(state, 1), choose(state, 2)];
    const round = play(state, plans, i === 0 ? { cut: 3 } : {});
    assert.equal(round.beats[0].state.result, null);
    assert.ok(round.beats[0].state.players.every(player => player.hp > 0));
    state = round.state;
    if (i < 2) assert.equal(state.result, null);
  }
  assert.deepEqual(state.players.map(player => player.hp), [8, 0, 0]);
  assert.deepEqual(state.result, { winner: 0, reason: 'double' });
  assert.equal(state.round, 3);
});

test('the challenge stops at an early knockout, a player loss or the third closer', () => {
  const cases = [
    { hp: [12, 1, 12], reason: 'split', opener: true },
    { hp: [1, 12, 12], reason: 'down', opener: true },
    { hp: [12, 12, 12], reason: 'time', opener: false }
  ];
  for (const {hp, reason, opener} of cases) {
    const state = Roar.doubleKO();
    state.round = 3;
    state.players.forEach((player, i) => {
      player.hand = ['slam', 'hype', 'shield', 'rush', 'pose'];
      player.hp = hp[i];
      player.stars = 11;
    });
    const plans = [[0, 1], [0, 1], [0, 1]];
    const first = preview(state, plans);
    assert.equal(first.state.result?.reason ?? null, opener ? reason : null);
    const round = play(state, plans);
    assert.equal(round.beats.length, opener ? 1 : 2);
    assert.deepEqual(round.state.result, {winner:null, reason});
  }
});
