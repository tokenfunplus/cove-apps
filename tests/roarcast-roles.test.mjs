import assert from 'node:assert/strict';
import test from 'node:test';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/rival.js';

const ids = ['lion', 'octo-2', 'mic'];
function fixture(generate, cancel = () => {}) {
  const calls = [];
  return {
    calls,
    supports: method => method === 'ai.generate',
    ui: {getContext: () => ({modelRoles: [...ids]})},
    ai: {
      generate(input, options) {
        calls.push({input, options});
        return generate(input, options);
      },
      cancel
    }
  };
}

function board() {
  const state = Roar.start(5463);
  const beat = Roar.play(state, [[0,1],[2,4],[0,3]]).beats[0];
  return {beat, state};
}

test('role requests run sequentially and each seat sees just its own options and the public board', async () => {
  const state = Roar.start(287);
  const expected = [null, Roar.rank(state,1)[3], Roar.rank(state,2)[1]];
  const seats = [];
  let active = 0, concurrent = 0;
  for (const [i, player] of state.players.entries()) {
    const hand = player.hand;
    Object.defineProperty(player, 'hand', {get() {
      assert.equal(active, i, 'read an opponent hand');
      assert.notEqual(i, 0, 'read a human hand');
      return hand;
    }});
  }
  state.picks = 'secret-picks';
  const host = fixture(async (_, {role}) => {
    concurrent++;
    assert.equal(concurrent, 1);
    await Promise.resolve();
    concurrent--;
    return role === ids[0] ? '4' : '[[2]]';
  });
  const result = await Rival.cast(host, state, ids, () => true, i => { seats.push(i); active = i; });
  assert.deepEqual(result, {plans: expected, fallback: []});
  assert.deepEqual(seats, [1,2]);
  assert.deepEqual(host.calls.map(c => c.options), [{role:ids[0]},{role:ids[1]}]);
  for (const {input} of host.calls) {
    assert.doesNotMatch(input, /secret-picks|seed|undefined|NaN/);
    assert.match(input, /King Kelvin 12 HP, 0 stars, On Air/);
    assert.equal(input.match(/^[1-4]\. .+ then .+$/gm).length, 4);
  }
  assert.match(host.calls[0].input, /fire lion/);
  assert.doesNotMatch(host.calls[0].input, /plays for stars/);
  assert.match(host.calls[1].input, /crafty octopus/);
  assert.doesNotMatch(host.calls[1].input, /plays for knockouts/);
});

test('a malformed reply, unavailable role or denial falls back only for that seat', async () => {
  const state = Roar.start(88);
  const before = structuredClone(state);
  for (const failure of [() => '5', () => Promise.reject(new Error('Denied')), () => { throw Error(); }]) {
    const host = fixture((_, {role}) => role === ids[0] ? failure() : '3');
    const result = await Rival.cast(host, state, ids.slice(0,2));
    assert.deepEqual(result, {plans: [null, Roar.choose(state,1), Roar.rank(state,2)[2]], fallback: [1]});
    assert.equal(host.calls.length,2);
  }
  const host = fixture(() => '3');
  assert.deepEqual((await Rival.cast(host,state,['unknown',ids[1]])).fallback,[1]);
  assert.deepEqual(host.calls.map(c=>c.options.role),[ids[1]]);
  assert.deepEqual((await Rival.cast(null,state,ids)).fallback,[1,2]);
  assert.deepEqual(state,before);
});

test('KO, finished and cancelled seats cause no further requests', async () => {
  const state = Roar.start(71);
  state.air = 0;
  state.players[1].hp = 0;
  const host = fixture(() => '1');
  const result = await Rival.cast(host,state,ids);
  assert.deepEqual(result, {plans: [null,null,Roar.choose(state,2)], fallback: []});
  assert.equal(host.calls[0].options.role,ids[1]);
  assert.doesNotThrow(() => Roar.play(state,[[0,1],...result.plans.slice(1)]));
  await Rival.cast(host,state,ids,()=>false);
  state.result = {winner:0,reason:'ratings'};
  await Rival.cast(host,state,ids);
  assert.equal(host.calls.length,1);
});

test('a stale cast cancels the active seat and ignores a late answer', async t => {
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  let alive = true, stops = 0;
  const pending = Promise.withResolvers();
  const host = fixture(()=>pending.promise,()=>{ stops++; });
  const waiting = Rival.cast(host,Roar.start(94),ids,()=>alive);
  alive = false;
  t.mock.timers.tick(100);
  const result = await waiting;
  pending.resolve('4');
  await Promise.resolve();
  assert.deepEqual(result,{plans:[null,null,null],fallback:[]});
  assert.equal(stops,1);
  assert.equal(host.calls.length,1);
});

test('a promptly cancelled fighter timeout still allows the other role to play', async t => {
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const state = Roar.start(453);
  const first = Promise.withResolvers();
  const host = fixture((_, options) => options.role === ids[0] ? first.promise : '4',
    () => first.reject(Error('Cancelled')));
  const result = Rival.cast(host,state,ids);
  t.mock.timers.tick(15000);
  assert.deepEqual(await result,{plans:[null,Roar.choose(state,1),Roar.rank(state,2)[3]],fallback:[1]});
  assert.equal(host.calls.length,2);
});

test('fighter timeout stays bounded even when the host never settles cancellation', async t => {
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const state = Roar.start(453);
  let stops = 0;
  const host = fixture(()=>new Promise(()=>{}),()=>{ stops++; return new Promise(()=>{}); });
  const result = Rival.cast(host,state,ids);
  t.mock.timers.tick(15000);
  assert.deepEqual(await result,{plans:[null,Roar.choose(state,1),Roar.choose(state,2)],fallback:[1,2]});
  assert.equal(host.calls.length,1);
  assert.equal(stops,1);
});

test('announcer uses one separate role with only public revealed facts in each language', async () => {
  const {beat,state} = board();
  for (const p of [...state.players,...beat.state.players]) {
    Object.defineProperty(p,'hand',{get(){ throw new Error('Private hand accessed'); }});
  }
  const lines = {en:'What a hit!',zh:'\u58a8\u516b\u722a\u51fa\u51fb\uff01',ja:'\u3059\u3054\u3044\uff01',ko:'\uac15\ud380\uce58!'};
  for (const [lang,line] of Object.entries(lines)) {
    L10n.set(lang);
    const host = fixture(()=>' '+line+' ');
    assert.equal(await Rival.comment(host,beat,state,ids[2],lang),line);
    assert.deepEqual(host.calls.map(c=>c.options),[{role:ids[2]}]);
    const {input} = host.calls[0];
    assert.match(input,/Mega Slam/);
    assert.match(input,/took a hit/);
    assert.doesNotMatch(input,/seed|hand|5463|closer|undefined|NaN/);
    assert.ok(input.includes(L10n.name(0)));
  }
  L10n.set('en');
});

test('optional commentary skips missing roles and discards malformed or stale output', async () => {
  const {beat,state} = board();
  for(const answer of ['<b>Hello!</b>', 'HP 200!', 'Twelve stars!', 'https://example.org', 'Announcer: Great!',
    'First\nSecond', 'a'.repeat(49), '\u4e2d\u6587', null, '\u202eTrick!', {line:'Nice'}]){
    const host = fixture(()=>answer);
    assert.equal(await Rival.comment(host,beat,state,ids[2],'en'),'');
  }
  const host = fixture(()=>Promise.reject(Error('Denied')));
  for(const role of ['',undefined,'unknown'])
    assert.equal(await Rival.comment(host,beat,state,role,'en'),'');
  assert.equal(await Rival.comment(host,beat,state,ids[2],'en',()=>false),'');
  assert.equal(host.calls.length,0);
  assert.equal(await Rival.comment(host,beat,state,ids[2],'en'),'');
  let live = true;
  const stale = Rival.comment(fixture(()=>'Wow!'),beat,state,ids[2],'en',()=>live);
  live = false;
  assert.equal(await stale,'');
});

test('commentary times out in four seconds without letting late cancellation affect the next line', async t => {
  t.mock.timers.enable({apis:['setTimeout','setInterval']});
  const {beat,state} = board();
  const answer = Promise.withResolvers(), stop = Promise.withResolvers();
  let cancelled = 0;
  const host = fixture(()=>answer.promise,()=>{cancelled++;return stop.promise;});
  const call = () => Rival.comment(host,beat,state,ids[2],'en');
  const first = call();
  assert.equal(await call(),'');
  t.mock.timers.tick(3999);
  assert.equal(cancelled,0);
  t.mock.timers.tick(1);
  assert.equal(await first,'');
  assert.equal(cancelled,1);
  answer.resolve('Wow!');
  assert.equal(await call(),'');
  assert.equal(host.calls.length,1);
  stop.resolve();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(await call(),'Wow!');
  assert.equal(host.calls.length,2);
});
