import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, start } = await loadModule('island.js');
const { treasure } = await loadModule('journey.js');
const {
  availableStory,
  completed,
  ends,
  festivalNow,
  sailed,
  starOpen,
} = await loadModule('memories.js');
const { loadState } = await loadModule('save.js');

// Round-trip every successful action. A rejected action must preserve the original state.
function play(s, ...actions) {
  for (const step of actions) {
    const [name, value] = Array.isArray(step) ? step : [step];
    const next = apply(s, name, value);
    assert.notEqual(next, s, 'Unexpected rejection on day ' + s.day + ' of ' + JSON.stringify(step));
    s = loadState(JSON.parse(JSON.stringify(next)));
  }
  return s;
}
const blocked = (s, event, value) => assert.equal(apply(s, event, value), s, event);
function letter(s, lunch) {
  const boat = play(s, ['sail', { lunch, now: 1000, roll: 0.1 }]);
  const back = lunch === 2 ? play(boat, 'rest', 'rest') : play(boat, 'rest');
  assert.equal(back.voyage.unread, true);
  return play(back, 'read-trip');
}
const firstPage = () => play(letter(start(), 0), ['travel', 'forest'], ['mem:story', 0]);

test('a tracked letter follows its destination when mail is reordered, and clears only on completion', () => {
  const empty = start();
  for (const id of [0, 1, 6, '0', -1]) {
    blocked(empty, 'mem:pin', id);
    blocked(empty, 'mem:story', id);
  }
  let s = play(letter(empty, 0), ['mem:pin', 0]);
  blocked(s, 'mem:story', 0);
  s = letter(s, 0);
  assert.deepEqual(s.voyage.album, [1, 0]);
  assert.equal(s.mem.pinned, 0);
  s = play(s, ['mem:pin', 1], ['mem:pin', null]);
  assert.equal(s.mem.pinned, null);
  s = play(s, ['mem:pin', 0], ['travel', 'village'], ['mem:story', 1]);
  assert.equal(s.mem.pinned, 0);
  s = play(s, ['travel', 'forest'], ['mem:story', 0]);
  assert.equal(s.mem.pinned, null);
  assert.deepEqual(s.mem.pages, [3, 3, 0, 0, 0, 0]);
  s = play(letter(s, 0), ['travel', 'forest']);
  assert.deepEqual(s.voyage.album, [0, 1]);
  assert.equal(s.trip.stock.wood, 1);
  blocked(s, 'mem:pin', 0);
  blocked(s, 'mem:story', 0);
  assert.equal(s.mem.first.letter, 2);
  assert.equal(completed(s), 2);
});

test('complete all six postcard stories with harvested lunches, gathered materials and friends', () => {
  let s = play(start(), ['plot', 5], ['plot', 1]);
  // Keep the same roll on each route. The second trip should reveal the other destination.
  const stories = [
    ['forest', 'wood', 1, 0],
    ['village', 'mushroom', 1, 1],
    ['beach', 'shell', 3, 2],
    ['village', 'pearl', 2, 0],
    ['mine', 'ore', 4, 1],
    ['pasture', 'gem', 3, 2],
  ];
  for (const [id, [area, key, need, who]] of stories.entries()) {
    if (id === 1) s = play(s, ['plot', 1]);
    if (id === 2 || id === 3) s = play(s, 'fish');
    s = letter(s, Math.floor(id / 2));
    assert.equal(s.voyage.cards[0].id, id);
    assert.equal(availableStory(s, id), true);
    s = play(s, ['mem:pin', id], ['travel', area]);
    if (need > 1) blocked(s, 'mem:story', id);
    if (id === 2) {
      s = play(s, ['gather', 'shell1']);
      blocked(s, 'gather', 'shell1');
      blocked(s, 'mem:story', id);
      s = play(s, ['gather', 'shell2']);
    }
    if (id === 3)
      s = play(
        s,
        ['travel', 'beach'],
        ['dig', { id: 'dig1', cell: treasure(s.day, 'dig1') }],
        ['travel', area],
      );
    if (id === 4) s = play(s, ['gather', 'ore1'], ['gather', 'ore2']);
    if (id === 5)
      s = play(s, ['travel', 'mine'], ['gather', 'gem1'], ['gather', 'gem2'], ['travel', area]);
    const done = play(s, ['mem:story', id]);
    assert.equal(done.trip.stock[key], s.trip.stock[key] - need);
    assert.equal(done.friends[who].hearts, s.friends[who].hearts + 1);
    assert.equal(done.mem.pinned, null);
    assert.equal(done.actions, s.actions + 1);
    assert.equal(completed(done), id + 1);
    assert.equal(starOpen(done), id >= 1);
    blocked(done, 'mem:story', id);
    s = play(done, ['travel', 'farm']);
  }
  assert.deepEqual(s.mem.pages, [2, 3, 4, 5, 7, 9]);
  assert.deepEqual(
    s.friends.map((f) => f.hearts),
    [2, 2, 2],
  );
  assert.equal(s.voyage.total, 6);
  assert.equal(s.bag[1], 0);
});

test('the chronicle dates all eight milestones on first achievement across saves', () => {
  let s = play(
    start(),
    ['plot', 3],
    ['plot', 0],
    'deliver',
    ['visit', 0],
    ['gift', 0],
    ['street:open', 'carrot'],
    'pet',
    ['travel', 'forest'],
    ['gather', 'wood1'],
    ['gather', 'wood2'],
    ['travel', 'mine'],
    ['gather', 'ore1'],
    ['gather', 'ore2'],
    ['gather', 'ore3'],
    ['gather', 'gem1'],
    ['gather', 'gem2'],
    ['travel', 'beach'],
    ['gather', 'shell1'],
    ['gather', 'shell2'],
    ['gather', 'shell3'],
    ['dig', { id: 'dig1', cell: treasure(1, 'dig1') }],
    ['dig', { id: 'dig2', cell: treasure(1, 'dig2') }],
    ['travel', 'pasture'],
    ['gather', 'wool1'],
    ['gather', 'wool2'],
    ['travel', 'village'],
    ['repair', 0],
    ['travel', 'farm'],
  );
  assert.deepEqual(s.mem.first, { harvest: 1, market: 1, islands: 1 });
  s = play(
    letter(s, 0),
    'pet',
    ['plot', 2],
    ['travel', 'forest'],
    ['mem:story', 0],
    ['travel', 'mine'],
    ['gather', 'ore1'],
    ['gather', 'gem1'],
    ['gather', 'gem2'],
    ['travel', 'village'],
    ['repair', 1],
    ['repair', 2],
    ['travel', 'farm'],
    'room',
    ['decor:extend', 'deck'],
    'room',
  );
  assert.deepEqual(s.mem.first, { harvest: 1, market: 1, islands: 1, letter: 2, beacon: 2, house: 2 });
  s = play(s, 'rest', 'pet', 'rest', 'pet', ['visit', 0], 'rest', 'pet', 'rest', 'pet', [
    'street:open',
    'plain',
  ]);
  assert.deepEqual(s.mem.first, {
    harvest: 1,
    market: 1,
    islands: 1,
    letter: 2,
    beacon: 2,
    house: 2,
    friend: 4,
    pip: 5,
  });
});

test('Pip stays with the player during a trip, with separate daily play, fish and pet rewards', () => {
  let s = play(start(), ['sail', { lunch: 0, now: 1000, roll: 0.3 }]);
  blocked(s, 'mem:treat');
  s = play(s, 'fish', 'fish', ['travel', 'forest']);
  blocked(s, 'mem:play');
  blocked(s, 'mem:treat');
  s = play(s, ['travel', 'farm'], 'mem:play', 'mem:treat', 'pet');
  assert.ok(s.voyage.away);
  assert.equal(s.trip.stock.shell, 1);
  assert.equal(s.trip.stock.gem, 1);
  assert.equal(s.bond, 1);
  assert.equal(s.bag[4], 1);
  for (const action of ['mem:play', 'mem:treat', 'pet']) blocked(s, action);
  s = play(s, 'rest', 'mem:treat', 'mem:play', 'pet');
  assert.equal(s.trip.stock.shell, 2);
  assert.equal(s.trip.stock.gem, 2);
  assert.equal(s.bond, 2);
  assert.equal(s.bag[4], 0);
  assert.equal(s.mem.play, 2);
  assert.equal(s.mem.treat, 2);
});

test('each season has one stamp on its seventh day, with a fresh spring the next year', () => {
  let s = start();
  const expected = [0, 0, 0, 0];
  for (let day = 1; day <= 35; day++) {
    if (day !== 1) s = play(s, 'rest');
    assert.equal(festivalNow(s), day % 7 === 0);
    if (day % 7 === 0) {
      s = play(s, 'mem:party');
      expected[(day / 7 - 1) % 4] = day;
      assert.equal(s.mem.welcomed, 7);
      assert.equal(festivalNow(s), false);
      blocked(s, 'mem:welcome');
    }
    blocked(s, 'mem:party');
    assert.deepEqual(s.mem.festival, expected);
  }
  const early = play(
    start(),
    'mem:welcome',
    'rest',
    'rest',
    'rest',
    'rest',
    'rest',
    'rest',
    'mem:party',
  );
  assert.equal(early.mem.welcomed, 1);
  assert.deepEqual(early.mem.festival, [7, 0, 0, 0]);
});

// Solve independently from the app's adjacency and route validators.
function solve([first, last]) {
  const links = [
    [1, 3],
    [0, 2, 4],
    [1, 5],
    [0, 4, 6],
    [1, 3, 5, 7],
    [2, 4, 8],
    [3, 7],
    [4, 6, 8],
    [5, 7],
  ];
  function extend(path) {
    const tail = path.at(-1);
    if (tail === last) return path.length === 9 ? path : null;
    for (const cell of links[tail])
      if (!path.includes(cell)) {
        const found = extend([...path, cell]);
        if (found) return found;
      }
    return null;
  }
  return extend([first]);
}

test('the star course needs two stories and awards one pearl per day across all 12 routes', () => {
  // Both connect the right corners. One doubles back, the other cuts diagonally.
  assert.deepEqual(ends(1), [6, 2]);
  assert.equal(sailed(1, [6, 3, 6, 3, 6, 3, 0, 1, 2]), false);
  assert.equal(sailed(1, [6, 3, 0, 4, 7, 8, 5, 1, 2]), false);
  const first = firstPage();
  blocked(first, 'mem:stars', solve(ends(first.day)));
  let s = play(letter(first, 0), ['travel', 'village'], ['mem:story', 1]);
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    const day = s.day,
      pair = ends(day),
      path = solve(pair);
    assert.ok(path);
    seen.add(pair.join('-'));
    assert.deepEqual(ends(day + 12), pair);
    assert.equal(sailed(day, path), true);
    const swapped = path.slice();
    [swapped[1], swapped[2]] = [swapped[2], swapped[1]];
    for (const invalid of [
      null,
      path.slice(1),
      path.toReversed(),
      swapped,
      path.with(2, path[0]),
      path.with(1, '1'),
      path.with(2, 9),
      solve(ends(day + 1)),
    ]) {
      blocked(s, 'mem:stars', invalid);
    }
    const winner = play(s, ['mem:stars', path]);
    assert.equal(winner.trip.stock.pearl, s.trip.stock.pearl + 1);
    assert.equal(winner.mem.best, 9);
    assert.equal(winner.mem.stars, day);
    blocked(winner, 'mem:stars', path);
    s = play(winner, 'rest');
  }
  assert.equal(seen.size, 12);
});
