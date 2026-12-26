import assert from 'node:assert/strict';
import test from 'node:test';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/rival.js';

function host(generateLocal) {
  return {
    supports: method => method === 'ai.generateLocal',
    ai: { generateLocal, generate: () => assert.fail('Unexpected unrestricted model call') }
  };
}

test('one local request chooses legal moves for both rivals with no player hand or picks', async () => {
  const state = Roar.start(134);
  state.picks = 'secret-picks';
  Object.defineProperty(state.players[0], 'hand', {
    get() { assert.fail('Read the human hand'); }
  });
  const prompts = [];
  const plans = await Rival.plan(host(prompt => {
    prompts.push(prompt);
    return '```json\n["4", 2]\n```';
  }), state);
  assert.deepEqual(plans, [null, Roar.rank(state, 1)[3], Roar.rank(state, 2)[1]]);
  assert.equal(prompts.length, 1);
  assert.doesNotMatch(prompts[0], /secret-picks|undefined|NaN/);
  assert.match(prompts[0], /King Kelvin 12 HP, 0 stars, On Air/);
  assert.match(prompts[0], /King Kelvin then Octoflux/);
  assert.equal(prompts[0].match(/^[1-4]\. .+ then .+$/gm).length, 8);
});

test('KO seats never get a move or expose their hand', async () => {
  for (const ko of [1, 2]) {
    const state = Roar.start(456);
    state.air = 0;
    state.players[ko].hp = 0;
    state.players[ko].hand = null;
    const plans = await Rival.plan(host(prompt => {
      assert.ok(prompt.includes(state.players[ko].name + ' is out'));
      assert.equal(prompt.match(/^[1-4]\. .+ then .+$/gm).length, 4);
      return ko === 1 ? '[3]' : '3';
    }), state);
    assert.equal(plans[ko], null);
    assert.deepEqual(plans[3 - ko], Roar.rank(state, 3 - ko)[2]);
    assert.doesNotThrow(() => Roar.play(state, [[0, 1], plans[1], plans[2]]));
  }
});

test('one-item arrays per seat from small models are unambiguous', async () => {
  const state = Roar.start(888);
  const plans = await Rival.plan(host(() => '[[1], [3]]'), state);
  assert.deepEqual(plans, [null, Roar.rank(state, 1)[0], Roar.rank(state, 2)[2]]);
});

test('malformed, incomplete and out-of-range replies fail without retry or fallback', async () => {
  const state = Roar.start(109);
  const original = structuredClone(state);
  const answers = [
    '[1]', '[0,2]', '[5,1]', '[2,1.1]', '[true,2]', '[[3],2]', '[[1,2],[3,4]]', '[1,2,3]',
    '[-2,1]', 'null', '1,2', '', null, '[2,1] <script>', ' '.repeat(300) + '[1,2]'
  ];
  let count = 0;
  for (const reply of answers) {
    await assert.rejects(Rival.plan(host(() => { count++; return reply; }), state), /invalid move/);
  }
  assert.equal(count, answers.length);
  assert.deepEqual(state, original);
});

test('no request after match end or without local support, cancellation propagates', async () => {
  const state = Roar.start(6);
  const unavailable = host(() => assert.fail('No request expected'));
  unavailable.supports = () => false;
  await assert.rejects(Rival.plan(unavailable, state), /on-device/);
  await assert.rejects(Rival.plan(null, state), /on-device/);
  await assert.rejects(Rival.plan(host(() => { throw new Error('Cancelled'); }), state), /Cancelled/);
  state.result = { winner: 0, reason: 'ratings' };
  await assert.rejects(Rival.plan(host(() => assert.fail('Match ended')), state), /match is over/);
});
