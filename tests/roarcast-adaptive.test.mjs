import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/adaptive.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/rival.js';

function match(hero = 0, seed = 28, options = {}, saved = []) {
  const state = Circuit.create(hero, seed, options);
  Adaptive.begin(state, saved, options.stop == null ? 'arcade' : 'tour');
  return state;
}

function history(...cards) {
  return cards.flatMap(id => [
    { n: 0, b: { cards: [id] }, get before() { assert.fail('Private snapshot read'); } },
    { n: 1, get b() { assert.fail('Closer counted as an opener'); } }
  ]);
}

const hasGuard = (state, seat, pair) => Roar.cards[state.players[seat].hand[pair[0]]].block > 0;

test('Classic, the recorded double KO and fixed puzzles retain their original choices', () => {
  for (const state of [Roar.start(190), Roar.doubleKO(), { ...Roar.start(21), crew: [2, 1, 0] }]) {
    const copy = structuredClone(state);
    Adaptive.begin(state, [2, 2, 2], 'classic');
    Adaptive.next(state, history('blast', 'slam'));
    assert.equal(Adaptive.tell(state, 1), null);
    assert.equal(Adaptive.taunt(state, 2, 'hit'), '');
    assert.equal(Adaptive.bluff(state), false);
    for (const seat of [1, 2]) assert.deepEqual(Adaptive.choose(state, seat), Roar.choose(state, seat));
    assert.deepEqual(state, copy);
  }
});

test('Kelvin reads a repeated Hit only on camera, once per streak, even in seat two', () => {
  const s = match(3, 38, { stop: 1 });
  assert.equal(s.crew[2], 1);
  s.round = 3;
  Adaptive.next(s, history('slam', 'rush'));
  assert.equal(Adaptive.tell(s, 2).kind, 'counter');
  s.air = 2;
  s.round++;
  Adaptive.next(s, history('slam', 'rush', 'bite'));
  assert.equal(Adaptive.tell(s, 2).kind, 'read');
  assert.ok(!Adaptive.canBluff(s));
  assert.ok(Adaptive.rank(s, 2).slice(0, 4).every(pair => hasGuard(s, 2, pair)));
  s.round++;
  Adaptive.next(s, history('rush', 'bite', 'blast'));
  assert.equal(Adaptive.tell(s, 2).kind, 'counter');
  s.round++;
  Adaptive.next(s, history('blast', 'shield'));
  assert.equal(Adaptive.tell(s, 2).kind, 'counter');
  s.round++;
  Adaptive.next(s, history('shield', 'drain', 'rush'));
  assert.equal(Adaptive.tell(s, 2).kind, 'read');
});

test('one bluff commits only the camera holder and survives a round transition', () => {
  const s = match();
  s.players[1].hand = ['hype','slam','blast','snack','shield'];
  Adaptive.next(s);
  const other = Adaptive.choose(s, 2);
  assert.equal(Adaptive.bluff(s), true);
  assert.equal(Adaptive.bluff(s), false);
  const choices = Adaptive.rank(s, 1);
  assert.equal(choices.length, 20);
  assert.equal(new Set(choices.map(pair => pair.join())).size, 20);
  assert.deepEqual(choices.slice(0, 4).map(pair => pair[0]), [4, 4, 4, 4]);
  assert.deepEqual(other, Adaptive.choose(s, 2));
  const round = Roar.play(s, [[0, 1], choices[0], other]);
  Adaptive.next(round.state, round.beats.map((b, n) => ({ b, n })));
  assert.equal(Adaptive.tell(s, 1).kind, 'bluff');
  assert.notEqual(Adaptive.tell(round.state, 1).kind, 'bluff');
  assert.equal(Adaptive.canBluff(round.state), false);
  const noBlock = match();
  noBlock.players[1].hand = ['drain','hype','blast','snack','slam'];
  assert.ok(Adaptive.bluff(noBlock));
  assert.ok(Roar.cards[noBlock.players[1].hand[Adaptive.choose(noBlock, 1)[0]]].heal);
  for (const state of [Object.assign(match(), { air: 0 }), Object.assign(match(), { result: { winner: 1 } })]) {
    assert.equal(Adaptive.bluff(state), false);
  }
});

test('grudges follow character IDs, cap at two and cool only once on early KO or a Tour timeout', () => {
  const saved = [0, 1, 2, 0, 1];
  const first = match(0, 2, {}, saved);
  first.result = { winner: 0 };
  const memory = Adaptive.finish(first, saved);
  assert.deepEqual(memory, [0, 2, 2, 0, 1]);
  assert.deepEqual(saved, [0, 1, 2, 0, 1]);
  const s = match(2, 2, {}, memory);
  assert.deepEqual(s.crew, [2, 0, 1]);
  assert.equal(Adaptive.tell(s, 2).kind, 'grudge');
  assert.equal(Adaptive.taunt(s, 2, 'idle'), Adaptive.tell(s, 2).text);
  assert.notEqual(Adaptive.taunt(s, 2, 'tap'), Adaptive.taunt(match(), 1, 'tap'));
  assert.equal(Adaptive.tell(s, 1).kind, 'bite');
  s.players[0].hp = 0;
  const early = Adaptive.finish(s, memory);
  assert.deepEqual(early, [0, 1, 2, 0, 1]);
  s.result = { winner: 1 };
  assert.deepEqual(Adaptive.finish(s, early), early);
  const timeout = match(3, 2, {stop: 2}, memory);
  timeout.result = { winner: null, reason: 'time' };
  assert.deepEqual(Adaptive.finish(timeout, memory), [0, 2, 1, 0, 0]);
});

test('matched deals favor extra stars for Octoflux and harder opening hits after a loss', () => {
  let stars = 0, attack = 0;
  for (let n = 1; n <= 48; n++) {
    const s = match(0, Math.imul(n, 0x9e3779b9) >>> 0);
    const hand = s.players[2].hand;
    const points = ([a,b]) => Roar.cards[hand[a]].stars +
      Circuit.effect(s, 2, hand[b], Roar.combo(hand[a], hand[b]), 1).stars;
    const strength = ([a]) => Roar.cards[hand[a]].hit;
    const normal = Adaptive.choose(s, 2);
    stars += points(normal) - points(Roar.choose(s, 2));
    Adaptive.begin(s, [0, 0, 2], 'arcade');
    attack += strength(Adaptive.choose(s, 2)) - strength(normal);
  }
  assert.ok(stars > 0);
  assert.ok(attack > 0);
});

test('one local request gets four legal choices per active rival and the real Tour objective', async () => {
  for (const [stop, event, rule] of [
    [0, 0, /Harbor Rescue.*Rescues 0\/3.*\nHigh Tide heals the camera holder/],
    [1, 1, /only after the second card.*\n.*Sky Tower.*round 4/],
    [2, 2, /Final Relay.*round 6.*\nMeteor Shower.*\nOverdrive is powered up/]
  ]) {
    let s = match(1, 176, {stop, event});
    if (stop === 2) {
      s.round = 4;
      s.bossPhase = 2;
      s.players[1].hp = 5;
      s = Circuit.deal(s);
    }
    Adaptive.next(s);
    Object.defineProperty(s.players[0], 'hand', {get() { assert.fail('Private hand read'); }});
    Object.defineProperty(s, 'picks', {get() { assert.fail('Read before reveal'); }});
    const prompts = [];
    const plans = await Rival.plan({
      supports: m => m === 'ai.generateLocal',
      ai: {generateLocal: prompt => { prompts.push(prompt); return '[2,4]'; }}
    }, s);
    assert.equal(prompts.length, 1);
    assert.match(prompts[0], rule);
    assert.doesNotMatch(prompts[0], /undefined|NaN|seed|grudges/);
    assert.equal(prompts[0].match(/^[1-4]\. .+ then .+$/gm).length, 8);
    if (stop === 2) {
      assert.match(prompts[0], /Overdrive then Nova/);
      assert.match(prompts[0], /Hit 6 \+ Block 2/);
    }
    assert.deepEqual(plans, [null, Adaptive.rank(s, 1)[1], Adaptive.rank(s, 2)[3]]);
  }
});

test('role prompts respect one seat at a time, including guard tells and a denied rival', async () => {
  const state = match(3, 38, {stop: 1});
  Adaptive.next(state);
  Adaptive.bluff(state);
  const fallback = Adaptive.choose(state, 2);
  let active = 0;
  for (const [i, p] of state.players.entries()) {
    const hand = p.hand;
    Object.defineProperty(p, 'hand', {get() {
      assert.ok(i !== 0 && i === active, 'Opponent hand read');
      return hand;
    }});
  }
  const ids = ['one','two'];
  const prompts = [];
  const host = {
    supports: m => m === 'ai.generate',
    ui: {getContext: () => ({modelRoles: ids})},
    ai: {generate(input, {role}) {
      prompts.push(input);
      if (role === 'two') throw Error('Denied');
      return '4';
    }}
  };
  const out = await Rival.cast(host, state, ids, () => true, seat => { active = seat; });
  assert.match(prompts[0], /Octoflux, the crafty octopus/);
  assert.match(prompts[0], /guards first/);
  assert.match(prompts[1], /King Kelvin, the fire lion/);
  assert.deepEqual(out.fallback, [2]);
  assert.deepEqual(out.plans[2], fallback);
  active = 1;
  assert.ok(hasGuard(state, 1, out.plans[1]));
});

test('the announcer gets the current crew and reboot from a revealed beat, never a private card', async () => {
  const s = match(2, 15, {stop: 2});
  const opener = Roar.preview(s, [[0,1], [0,1], [0,1]]);
  opener.reboot = [0, 2, 0];
  for (const p of [...s.players, ...opener.state.players]) {
    Object.defineProperty(p, 'hand', {get() { assert.fail('Hand read on the mic'); }});
  }
  const prompts = [];
  const host = {
    supports: method => method === 'ai.generate',
    ui: {getContext: () => ({modelRoles: ['mic']})},
    ai: {generate(input) { prompts.push(input); return 'Back in the fight!'; }}
  };
  const call = await Rival.comment(host, opener, s, 'mic', 'en');
  assert.equal(call, 'Back in the fight!');
  assert.match(prompts[0], /Octoflux \(crafty octopus\)/);
  assert.match(prompts[0], /Overdrive \(robot boss\).*rebooted/);
  assert.match(prompts[0], /Nova \(cosmic fox\)/);
  assert.doesNotMatch(prompts[0], /Riptide|Kelvin|hand|grudge|seed/);
});

test('four localized editions use character-specific tells and taunts in any seat', () => {
  const s = match(0, 10, {stop: 2});
  const fast = match(1);
  const editions = new Set();
  for (const lang of ['zh','ja','ko','en']) {
    L10n.set(lang);
    const tell = Adaptive.tell(s, 1);
    assert.equal(tell.kind, 'rage');
    assert.ok(tell.text && tell.hint);
    editions.add(tell.text);
    for (const event of ['idle','guard','hit','tap']) {
      const voices = [0,1,2].map(i => Adaptive.taunt(s, i, event));
      voices.push(Adaptive.taunt(fast, 0, event), Adaptive.taunt(fast, 2, event));
      assert.ok(voices.every(Boolean));
      assert.equal(new Set(voices).size, 5);
    }
  }
  assert.equal(editions.size, 4);
});

test('Octoflux shifts from stars to the camera as a live challenger approaches twelve',()=>{
  const state=match();
  assert.equal(Adaptive.tell(state,2).kind,'stars');
  state.players[1].stars=10;
  assert.equal(Adaptive.tell(state,2).kind,'steal');
  state.air=2;
  assert.equal(Adaptive.tell(state,2).kind,'stars');
  state.air=0;
  state.players[1].hp=0;
  assert.equal(Adaptive.tell(state,2).kind,'stars');
});
