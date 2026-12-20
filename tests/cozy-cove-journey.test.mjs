import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, dryCount, plotAction, start, summary } = await loadModule('island.js');
const { distance, echoNotes, treasure } = await loadModule('journey.js');
const { loadState } = await loadModule('save.js');

const travel = (area) => ['travel', area];
const gather = (...ids) => ids.map((id) => ['gather', id]);
const dig = (id, cell) => ['dig', { id, cell }];
const reload = (state) => loadState(JSON.parse(JSON.stringify(state)));

// Every successful move can be the last action before closing the app.
function play(state, ...steps) {
  for (const step of steps) {
    const [event, value] = Array.isArray(step) ? step : [step];
    const next = apply(state, event, value);
    assert.notEqual(next, state, 'Expected a valid move: ' + JSON.stringify(step));
    state = reload(next);
    assert.deepEqual(state, next);
  }
  return state;
}

function rejected(state, ...steps) {
  const before = structuredClone(state);
  for (const [event, value] of steps) assert.equal(apply(state, event, value), state, event);
  assert.deepEqual(state, before);
}

test('reject malformed imports instead of resetting or saving an unusable journey', () => {
  const base = start();
  for (const invalid of [null, {}, { ...base, day: 0 }, { ...base, album: [] }, { ...base, trip: null }])
    assert.throws(() => loadState(invalid));
  for (const patch of [
    { area: 'unknown' },
    { area: 'forest' },
    { area: 'forest', visited: ['forest'] },
    { visited: ['farm', 'farm'] },
    { gathered: ['wood1', 'wood1'] },
    { gathered: ['dig4'] },
    { stock: {} },
    { stock: { ...base.trip.stock, ore: -1 } },
    { tools: ['pickaxe', 'pickaxe'] },
    { tools: ['wand'] },
    { fed: ['wool4'] },
    { dishes: [0, 0] },
    { dishes: [0, 1.5, 0] },
    { stage: 4 },
    { echo: 4 },
    { woven: -1 },
    { daysLit: '1' },
    { dug: [[0, 0], [], []] },
    { dug: [[16], [], []] },
  ]) {
    assert.throws(() => loadState({ ...base, trip: { ...base.trip, ...patch } }), JSON.stringify(patch));
  }
  const away = play(base, travel('mine'));
  assert.throws(() => loadState({ ...away, room: true }));
});

test('resource nodes and sheep renew once per day while stock and discoveries persist', () => {
  const first = start();
  rejected(first, travel('unknown'), ['gather', 'wood1'], ['cook', 0], ['unknown']);
  const woods = play(first, travel('forest'), ...gather('wood1', 'apple1', 'mushroom2'));
  assert.equal(woods.trip.stock.wood, 2);
  assert.equal(woods.trip.stock.apple, 2);
  assert.equal(woods.trip.stock.mushroom, 1);
  rejected(
    woods,
    ['gather', 'wood1'],
    ['gather', 'ore1'],
    ['gather', 'wood4'],
    ['gather', ['wood2']],
    ['feed', 'wool1'],
  );
  const sheep = play(woods, travel('pasture'), ...gather('wool1'), ['feed', 'wool1']);
  assert.equal(sheep.trip.stock.wool, 2);
  assert.equal(sheep.trip.stock.apple, 1);
  rejected(sheep, ['feed', 'wool1'], ['feed', ['wool2']], ['feed', 'wood1'], ['gather', 'wool1']);
  const sold = play(sheep, 'weave', travel('forest'));
  assert.equal(sold.trip.stock.wool, 0);
  assert.equal(sold.trip.woven, 1);
  assert.equal(sold.coins, first.coins + 34);
  assert.deepEqual(sold.trip.visited, ['farm', 'forest', 'pasture']);
  rejected(sold, ['gather', 'wood1']);
  const next = play(sold, travel('farm'), 'room', 'rest');
  assert.equal(next.trip.area, 'farm');
  assert.deepEqual(next.trip.stock, sold.trip.stock);
  assert.deepEqual(next.trip.fed, []);
  assert.deepEqual(next.trip.gathered, []);
  assert.deepEqual(next.trip.visited, sold.trip.visited);
  const again = play(next, travel('forest'), ...gather('wood1'), travel('pasture'), ['feed', 'wool1']);
  assert.equal(again.trip.stock.wood, 4);
  assert.equal(again.trip.stock.apple, 0);
  rejected(again, ['feed', 'wool2'], ['weave']);
  assert.deepEqual(first, start());
});

test('crafted tools consume stock once and the sprinkler grows new and existing crops unattended', () => {
  const supplied = play(
    start(),
    travel('forest'),
    ...gather('wood1', 'wood2', 'wood3'),
    travel('pasture'),
    ...gather('wool1'),
    travel('mine'),
    ...gather('ore1', 'ore2', 'ore3'),
  );
  rejected(supplied, ['build', 0]);
  const equipped = play(supplied, travel('village'), ['build', 0], ['build', 1]);
  assert.deepEqual(equipped.trip.tools, ['boots', 'pickaxe']);
  assert.equal(equipped.trip.stock.wood, 2);
  assert.equal(equipped.trip.stock.ore, 0);
  rejected(equipped, ['build', 2], ['build', 3], ['build', '1']);
  const materials = play(
    equipped,
    travel('farm'),
    'room',
    'rest',
    travel('mine'),
    ...gather('gem1', 'ore1', 'ore2'),
    travel('forest'),
    ...gather('wood1'),
    travel('beach'),
    ...gather('shell1', 'shell2'),
    travel('village'),
  );
  assert.equal(materials.trip.stock.gem, 2);
  assert.equal(materials.trip.stock.ore, 4);
  assert.ok(dryCount(materials) > 0);
  rejected(materials, ['build', 1]);
  const installed = play(materials, ['build', 2]);
  assert.equal(installed.trip.stock.wood, 1);
  assert.equal(installed.trip.stock.ore, 0);
  assert.equal(installed.trip.stock.shell, 0);
  assert.equal(dryCount(installed), 0);
  let garden = play(installed, travel('farm'), ['seed', 2], ['plot', 4]);
  assert.equal(plotAction(garden, 4), 'wait');
  for (let age = 1; age <= 3; age++) {
    garden = play(garden, 'room', 'rest');
    assert.equal(dryCount(garden), 0);
    assert.equal(garden.plots[4].age, age);
  }
  assert.equal(plotAction(garden, 4), 'harvest');
  assert.equal(plotAction(garden, 1), 'harvest');
});

test('the kitchen uses both inventories and the lowest-value fish, while trading sells one item', () => {
  const packed = play(
    start(),
    ['plot', 3],
    ['plot', 5],
    'fish',
    'fish',
    travel('forest'),
    ...gather('apple1', 'mushroom1', 'mushroom2'),
  );
  rejected(packed, ['cook', 0], ['trade', 'apple']);
  const cooked = play(packed, travel('village'), ['cook', 0], ['cook', 1], ['cook', 2]);
  assert.deepEqual(cooked.trip.dishes, [1, 1, 1]);
  assert.equal(cooked.sold, 28 + 47 + 38);
  assert.deepEqual(cooked.bag, [1, 0, 0, 0, 1, 0, 0]);
  assert.deepEqual(cooked.album, packed.album);
  assert.equal(cooked.trip.stock.apple, 1);
  assert.equal(cooked.trip.stock.mushroom, 0);
  rejected(
    cooked,
    ['cook', 0],
    ['cook', 1],
    ['cook', 2],
    ['cook', 7],
    ['trade', 'fish'],
    ['trade', ['apple']],
  );
  const traded = play(cooked, ['trade', 'apple']);
  assert.equal(traded.coins, packed.coins + cooked.sold + 6);
  assert.equal(traded.trip.stock.apple, 0);
  assert.equal(traded.sold, cooked.sold + 6);
  rejected(traded, ['trade', 'apple']);
});

test('each dig is independent, with a bonus through the fourth try and no repeated payouts', () => {
  const beach = play(start(), travel('beach'));
  assert.equal(distance(0, 15), 6);
  assert.equal(distance(3, 4), 4);
  assert.equal(distance(5, 5), 0);
  rejected(
    beach,
    ['gather', 'dig1'],
    ['dig'],
    dig('dig4', 0),
    dig('dig1', -1),
    dig('dig1', 16),
    dig('dig1', 1.5),
    dig(['dig1'], 0),
  );
  let s = beach;
  for (const [id, misses] of [
    ['dig1', 3],
    ['dig2', 4],
  ]) {
    const correct = treasure(s.day, id);
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct <= 15);
    for (let n = 1; n <= misses; n++) {
      const miss = dig(id, (correct + n) % 16);
      s = play(s, miss);
      rejected(s, miss);
    }
    const previousCoins = s.coins;
    s = play(s, dig(id, correct));
    assert.equal(s.coins, previousCoins + (misses === 3 ? 8 : 0));
    rejected(s, dig(id, correct), dig(id, (correct + 5) % 16));
  }
  assert.deepEqual(
    s.trip.dug.map((d) => d.length),
    [4, 5, 0],
  );
  assert.equal(s.trip.stock.pearl, 2);
  const next = play(s, travel('farm'), 'room', 'rest', travel('beach'));
  assert.deepEqual(next.trip.dug, [[], [], []]);
  assert.equal(play(next, dig('dig1', treasure(next.day, 'dig1'))).trip.stock.pearl, 3);
});

test('crystal echo requires three increasingly long sequences per day and rejects replays', () => {
  let s = play(start(), travel('mine'));
  for (let level = 0; level < 3; level++) {
    const notes = echoNotes(s.day, level);
    assert.equal(notes.length, 3 + level);
    assert.ok(notes.every((n) => Number.isInteger(n) && n >= 0 && n <= 3));
    const wrong = [...notes];
    wrong[0] = (wrong[0] + 1) % 4;
    rejected(s, ['echo', wrong], ['echo', notes.slice(1)], ['echo', null]);
    s = play(s, ['echo', notes]);
    assert.equal(s.trip.echo, level + 1);
    assert.equal(s.trip.stock.gem, [1, 3, 6][level]);
    rejected(s, ['echo', notes]);
  }
  rejected(s, ['echo', echoNotes(s.day, 3)]);
  const next = play(s, travel('farm'), 'room', 'rest', travel('mine'));
  assert.equal(next.trip.echo, 0);
  assert.equal(play(next, ['echo', echoNotes(next.day, 0)]).trip.stock.gem, 7);
});

test('the lighthouse can be restored from a fresh game and pays once per new morning', () => {
  const supplies = play(
    start(),
    ['plot', 0],
    travel('forest'),
    ...gather('wood1', 'wood2'),
    travel('mine'),
    ...gather('ore1', 'ore2', 'ore3', 'gem1', 'gem2'),
    travel('beach'),
    ...gather('shell1', 'shell2', 'shell3'),
    dig('dig1', treasure(1, 'dig1')),
    dig('dig2', treasure(1, 'dig2')),
    travel('pasture'),
    ...gather('wool1', 'wool2'),
  );
  rejected(supplies, ['repair', 0]);
  const port = play(supplies, travel('village'));
  rejected(port, ['repair', 1]);
  const stairs = play(port, ['repair', 0]);
  assert.equal(stairs.coins, port.coins + 25);
  assert.equal(stairs.trip.stock.wood, 1);
  assert.equal(stairs.trip.stock.ore, 1);
  rejected(stairs, ['repair', 0], ['repair', 1], ['repair', 2]);
  const tomorrow = play(stairs, travel('farm'), 'room', 'rest');
  assert.equal(tomorrow.coins, stairs.coins);
  assert.equal(tomorrow.trip.daysLit, 0);
  const lantern = play(
    tomorrow,
    travel('mine'),
    ...gather('ore1', 'ore2', 'ore3', 'gem1', 'gem2'),
    travel('village'),
    ['repair', 1],
  );
  assert.equal(lantern.coins, tomorrow.coins + 50);
  assert.equal(lantern.trip.stage, 2);
  const restored = play(lantern, ['repair', 2]);
  assert.equal(restored.coins, lantern.coins + 75);
  assert.equal(restored.trip.stage, 3);
  assert.equal(restored.bag[2], 0);
  assert.equal(restored.album[2], 1);
  for (const item of ['ore', 'gem', 'pearl', 'wool', 'shell']) assert.equal(restored.trip.stock[item], 0);
  assert.match(summary(restored), /Lighthouse repairs: 3\/3/);
  rejected(restored, ['repair', 2], ['repair', 3]);
  let current = play(restored, travel('farm'));
  for (let day = 1; day <= 2; day++) {
    current = play(current, 'room', 'rest');
    assert.equal(current.trip.daysLit, day);
    assert.equal(current.coins, restored.coins + 18 * day);
  }
});

test('all seven bridges and 27 interactions are reachable on foot', async () => {
  const { world } = await loadModule('world.js');
  const { Group } = await loadModule('three.js');
  const { nodes, stalls, areas } = await loadModule('journey.js');
  const { spots, usable, route } = world(new Group());
  const home = { x: -0.43, z: 1.69 };
  assert.deepEqual([...spots.keys()].sort(), [...Object.keys(nodes), ...Object.keys(stalls)].sort());
  for (const n of spots.values()) {
    assert.ok(n.stand, 'No approach to ' + n.id);
    const path = route(home, ...n.stand);
    assert.ok(path.length);
    assert.ok(path.every((p) => usable(p.x, p.z)));
  }
  for (const [a, b] of [
    ['forest', 'farm'],
    ['farm', 'beach'],
    ['mine', 'forest'],
    ['pasture', 'farm'],
    ['village', 'beach'],
    ['mine', 'pasture'],
    ['pasture', 'village'],
  ]) {
    const start = a === 'farm' ? home : areas[a],
      end = b === 'farm' ? home : areas[b];
    const path = route(start, end.x, end.z);
    assert.ok(path.length > 0 && path.length < 120, a + ' to ' + b);
  }
  assert.equal(usable(8, -5), false);
});
