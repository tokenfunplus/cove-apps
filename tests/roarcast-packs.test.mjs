import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/evolution.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/packs.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/apocalypse.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/mic.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/adaptive.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/rival.js';

const seats=[0,1,2], plans=seats.map(()=>[0,1]);
const {sets,active,bonus,index}=Packs;
const {effect,forecast,create,deck}=Circuit;
const {play,preview,cards}=Roar;

function arrange(s,...pairs) {
  for (const i of seats) {
    const p=s.players[i];
    const pair=pairs[i]??['snack','hype'];
    assert.ok(pair.every(id=>deck(s,i).includes(id)));
    p.hand=[...new Set([...pair,...deck(s,i)])].slice(0,5).concat(p.hand.slice(5));
  }
  return s;
}

test('pack artwork order, types and conditional stat bonuses agree for every card',()=>{
  assert.deepEqual(sets.flatMap(p=>p.ids),[
    'arcbolt','twincoil','fluxwall','jumpstart','icicle','frostbite','glacier','snowbell',
    'quasar','gravity','stardust','moonwalk','firefang','cinder','phoenix','magma'
  ]);
  assert.equal(index('slam'),-1);
  assert.equal(bonus('slam'),null);
  for (const [pack,set] of sets.entries()) for (const [n,id] of set.ids.entries()) {
    assert.equal(index(id),4*pack+n);
    assert.equal(cards[id].type,n<2?'hit':'show');
    const s=create(0,37,{pack});
    const {stat,amount}=bonus(id);
    assert.ok([1,2].includes(amount));
    for (const [step,combo] of [[0,false],[1,false],[1,true]]) {
      for (const hp of [6,7]) for (const air of [0,1]) {
        s.air=air;
        s.players[0].hp=hp;
        const on=[step===1&&combo,step===0,air!==0,hp<=6][pack];
        assert.equal(active(s,0,id,combo,step),on);
        assert.equal(active(s,1,id,combo,step),false);
        const expected={...cards[id]};
        if (combo) expected[expected.stat]++;
        if (on) expected[stat]+=amount;
        assert.deepEqual(effect(s,0,id,combo,step),expected);
        const hint=forecast(s,0,id,combo,step);
        if (step===1&&pack>=2) {
          assert.deepEqual(hint.conditional,{stat,amount,pack});
          assert.equal(hint[stat],expected[stat]-(on?amount:0));
        } else assert.deepEqual(hint,expected);
      }
    }
  }
});

test('the optional deal preserves the original pools, signatures and personal card guarantee',()=>{
  for (const bad of [-1,4,'2',false,2.5]) assert.throws(()=>create(0,1,{pack:bad}),/pack/);
  assert.deepEqual(create(0,3),create(0,3,{pack:null}));
  assert.deepEqual(create(0,3,{stop:2,pack:1}),create(0,3,{stop:2}));
  assert.equal(Roar.deck.length,8);
  assert.ok(Roar.doubleKO().players.every(p=>p.hand.every(id=>index(id)===-1)));
  for (const pack of sets.keys()) {
    const assignments=new Set();
    for (let seed=0;seed<64;seed++) {
      const hero=Evolution.heroes[seed%5], branch=[null,0,1][seed%3];
      const s=create(hero,seed,{pack,branch,perk:1});
      assert.deepEqual(s,create(hero,seed,{pack,branch,perk:1}));
      assert.equal(s.pack,pack);
      assert.equal(s.packs[0],pack);
      assert.equal(new Set(s.packs).size,3);
      assignments.add(s.packs.join());
      for (const i of seats) {
        const pool=deck(s,i),hand=s.players[i].hand.slice(0,5);
        assert.equal(new Set(pool).size,12);
        assert.deepEqual(pool.slice(8),sets[s.packs[i]].ids);
        assert.ok(hand.every(id=>pool.includes(id)));
        assert.equal(new Set(hand).size,5);
        assert.ok([2,3].includes(hand.filter(id=>cards[id].hit).length));
        assert.deepEqual(hand.filter(id=>index(id)>=0).map(id=>cards[id].type).sort(),['hit','show']);
        if (branch!=null) assert.ok(hand.some(id=>Evolution.owner(id)===s.crew[i]));
      }
      assert.equal(s.players[0].hand[5],Circuit.special(s,0));
    }
    assert.equal(assignments.size,6);
  }
});

test('Doom city effects stack with a Wild Cut combo and a replacement keeps the unused signature',()=>{
  const s=arrange(Apocalypse.create(0,0,{stop:1,choice:1,pack:0,perk:1}),['shield','arcbolt']);
  assert.equal(s.city,3);
  const first=preview(s,[[0,5],...plans.slice(1)]);
  assert.deepEqual(first.state.packs,s.packs);
  first.state.packs[0]=3;
  assert.equal(s.packs[0],0);
  const match=play(s,[[0,5],...plans.slice(1)],{cut:1});
  assert.equal(match.beats[1].damage[1],5);
  assert.equal(match.state.progress,5);
  assert.equal(match.state.players[0].hand[5],Circuit.special(s,0));
  assert.ok(match.state.players[0].hand.every(id=>!['shield','arcbolt'].includes(id)));
  assert.equal(match.state.cutAvailable,false);
});

test('Starfall follows a camera steal and Last Blaze checks HP anew before the closer',()=>{
  const star=arrange(create(0,4,{pack:2}),['quasar','moonwalk'],['hype','slam']);
  const theft=play(star,plans);
  assert.equal(theft.beats[0].damage[1],3);
  assert.equal(theft.beats[0].state.air,0);
  assert.equal(theft.beats[1].blocked[0],1);
  const blaze=arrange(create(0,4,{pack:3}),['hype','firefang'],['slam','hype']);
  blaze.players[0].hp=9;
  const hurt=play(blaze,plans);
  assert.equal(hurt.beats[0].state.players[0].hp,6);
  assert.equal(hurt.beats[1].damage[1],5);
  const heal=arrange(create(0,4,{pack:3}),['phoenix','firefang']);
  heal.players[0].hp=6;
  const recovery=play(heal,plans);
  assert.equal(recovery.beats[0].healed[0],4);
  assert.equal(recovery.beats[1].damage[1],3);
});

test('trade offers only the elected pack and rejects foreign cards or the signature slot',()=>{
  for (const pack of sets.keys()) {
    const s=create(1,123,{pack,perk:1,branch:0});
    Mic.begin(s);
    s.mic.trade=s.round;
    const trade=Mic.trades(s);
    assert.equal(trade.cards.length,7);
    assert.equal(trade.cards.filter(id=>index(id)>=0).length,2);
    const pick=trade.cards.find(id=>index(id)>=0);
    const slot=s.players[0].hand.findIndex(id=>index(id)>=0);
    assert.equal(Mic.trade(s,5,pick),false);
    assert.equal(Mic.trade(s,slot,sets[s.packs[1]].ids[0]),false);
    assert.ok(Mic.trade(s,slot,pick));
    assert.equal(s.players[0].hand[slot],pick);
    assert.equal(s.players[0].hand[5],Circuit.special(s,0));
    assert.equal(Mic.trades(s),null);
  }
});

test('public lineup informs local models, ranking and Mic without exposing hidden hands',async()=>{
  const s=create(3,0,{pack:0,branch:1});
  assert.deepEqual(s.packs,[0,1,2]);
  const snapshot=preview(s,plans).state;
  assert.equal(snapshot.pack,0);
  assert.ok(!('seed' in snapshot));
  assert.ok(snapshot.players.slice(1).every(p=>!('hand' in p)));
  const hide=(p)=>Object.defineProperty(p,'hand',{get(){throw Error('Hidden hand');}});
  const other=structuredClone(s);
  hide(other.players[1]);hide(other.players[2]);
  Mic.begin(other);
  assert.ok(Mic.offers(other).length);
  assert.ok(Mic.quick(other).length);
  hide(s.players[0]);
  const prompts=[];
  const result=await Rival.plan({supports:()=>true,ai:{generateLocal:q=>{prompts.push(q);return '[1,1]';}}},s);
  assert.deepEqual(result,[null,Roar.choose(s,1),Roar.choose(s,2)]);
  assert.match(prompts[0],/Storm Circuit pack .*Deep Freeze pack .*Starfall pack/);
  assert.match(prompts[0],/if off camera after the opener/);
  assert.doesNotMatch(prompts[0],/undefined|NaN|seed|hand/i);
});

// Use fresh copies of the real progress module and an isolated in-memory
// storage adapter so each checkpoint recovery reconstructs the board.
const seasonSource=readFileSync(new URL('../apps/signal-arcade/roarcast/versions/1.4.0/package/season.js',import.meta.url),'utf8');
async function load(storage,seed) {
  const env={seed,Apocalypse,Circuit,Adaptive,Mic,window:{addEventListener(){}},
    localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}};
  runInNewContext('Math.random=()=>seed/4294967296;\n'+seasonSource,env);
  await env.Season.init();
  return env.Season;
}

test('Doom checkpoints reconstruct the same packs and deals through five winning tours',async()=>{
  for (const [pack,seed] of [[0,2],[1,2],[2,3],[3,1],[null,1]]) {
    const storage=new Map();
    let season=await load(storage,seed);
    season.beginDoom(5,1,pack);
    for (const stop of [0,1,2]) {
      if (stop<2) assert.ok(season.chooseCity(stop));
      const before=season.start('doom',{perk:stop-1}).board;
      assert.equal(before.pack,pack);
      // Changing Arcade preferences must not affect an in-progress tour.
      season.start('arcade',{hero:0,pack:pack===0?1:0});
      await season.ready;
      assert.equal(season.writable,true);
      season=await load(storage,seed+99);
      const session=season.start('doom');
      let s=session.board;
      assert.deepEqual(s.players,before.players);
      assert.deepEqual(s.packs,before.packs);
      assert.equal(s.seed,before.seed);
      const history=[];
      while (!s.result) {
        assert.ok(s.round<=Circuit.goal(s).limit);
        for (const i of seats) {
          const hand=s.players[i].hand;
          assert.equal(new Set(hand).size,hand.length);
          assert.ok(hand.slice(0,5).every(id=>deck(s,i).includes(id)));
          if (hand.length===6) assert.equal(hand[5],Circuit.special(s,i));
        }
        Adaptive.next(s,history);
        const result=play(s,[Roar.choose(s,0),Adaptive.choose(s,1),Adaptive.choose(s,2)]);
        Mic.resolve(s,result);
        result.beats.forEach((b,n)=>history.push({b,n}));
        s=result.state;
      }
      assert.equal(s.result.winner,0);
      season.finish(session,s,history);
      await season.ready;
    }
    assert.equal(season.data.crowns,1);
    assert.equal(season.data.doom,null);
  }
});
