import test from 'node:test';
import assert from 'node:assert/strict';
import { loadModule } from './cozy-cove-modules.mjs';

const { apply, request, start, summary } = await loadModule('island.js');
const { loadState } = await loadModule('save.js');
const { nextStep } = await loadModule('errands.js');
const { translate } = await loadModule('i18n.js');

test('first harvest and delivery are distinct, and repairs follow actual inventory', () => {
  let state = start();
  const act = (expected, kind, arg) => {
    const before = structuredClone(state);
    assert.equal(nextStep(state).key, expected);
    assert.deepEqual(state, before);
    state = apply(state, kind, arg);
    assert.notDeepEqual(state, before);
  };
  assert.match(nextStep(state).detail, /Mira.+12 coins/);
  act('plot3', 'plot', 3);
  assert.equal(state.coins, 12);
  assert.equal(state.bag[0], 2);
  act('give', 'deliver');
  assert.equal(state.coins, 24);
  assert.equal(apply(state, 'deliver'), state);
  assert.equal(state.bag[0], 1);
  act('life:pier', 'street:open', 'carrot');
  assert.equal(state.coins, 35);
  act('life:trips', 'sail', { lunch: 0, now: 100, roll: 0 });
  act('life:visit', 'visit', 0);
  assert.equal(state.friends[0].hearts, 2);
  act('go:forest', 'travel', 'forest');
  act('find:wood', 'gather', 'wood1');
  assert.match(nextStep(state).detail, /2\/3/);
  act('find:wood', 'gather', 'wood2');
  act('go:mine', 'travel', 'mine');
  act('find:ore', 'gather', 'ore1');
  assert.equal(state.trip.stock.ore, 2);
  act('go:village', 'travel', 'village');
  act('find:keeper', 'repair', 0);
  assert.equal(state.trip.stage, 1);
  assert.equal(state.coins, 60);
});

test('switch languages, reload and preserve daily activities', () => {
  const current = apply(apply(start(), 'pet'), 'plot', 0);
  const chinese = apply(current, 'language');
  assert.equal(chinese.lang, 'zh');
  assert.notEqual(nextStep(chinese).title, nextStep(current).title);
  const reopened = loadState(JSON.parse(JSON.stringify(chinese)));
  assert.equal(reopened.lang, 'zh');
  assert.deepEqual(apply(reopened, 'language'), { ...current, lang: 'en' });
  assert.throws(() => loadState({ ...current, lang: 'invalid' }));
  for (let day = 1; day <= 28; day++) {
    const daily = { ...chinese, day, delivered: true };
    const journal = summary(daily);
    const translated = translate(journal, 'zh');
    assert.doesNotMatch(translated, /[a-z]/i);
    assert.equal(translate(journal, 'en'), journal);
    assert.doesNotMatch(translate(request(daily).text, 'zh'), /[a-z]/i);
  }
});

test('a fish already sold is not advertised as obtainable from later casts', () => {
  const day = { ...start(), day: 2 };
  const one = apply(day, 'fish');
  assert.equal(nextStep(one).key, 'fish');
  const two = apply(one, 'fish');
  assert.equal(nextStep(two).key, 'give');
  assert.equal(nextStep(apply(two, 'sell')).key, 'give');
  const sold = apply(apply(two, 'reserve'), 'sell');
  assert.equal(sold.bag[request(sold).index], 0);
  assert.notEqual(nextStep(sold).key, 'fish');
  assert.notEqual(nextStep(sold).key, 'give');
});

test('a player with no available supply can see how to replenish it', () => {
  const state = { ...start(), delivered: true };
  state.trip.gathered = ['wood1', 'wood2', 'wood3', 'ore1', 'ore2', 'ore3'];
  assert.equal(nextStep(state).key, 'rest');
  const next = apply(state, 'rest');
  assert.equal(next.day, 2);
  assert.equal(nextStep(next).key, 'fish');
  assert.equal(next.trip.gathered.length, 0);
});
