import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/evolution.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/apocalypse.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/adaptive.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/rival.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/mic.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/rehearsals.js';

function match(seed=1,hero=5,branch=0,saved=[]) {
  const s=Circuit.create(hero,seed,{branch});
  Adaptive.begin(s,[],'arcade');
  Mic.begin(s,saved);
  Adaptive.next(s);
  return s;
}
const plans=s=>[Mic.quick(s)[0].pair,Adaptive.choose(s,1),Adaptive.choose(s,2)];

test('all six declarations have a solution and require survival on the final revealed beat',()=>{
  for(const id of Mic.ids){
    const {board,plans}=Rehearsals.deal(id);
    assert.ok(Mic.eligible(board,id));
    const original=structuredClone(board);
    assert.ok(!Mic.judge(id,board,Roar.play(board,plans)).won);
    const successes=[];
    for(let a=0;a<5;a++)for(let b=0;b<5;b++){
      if(a===b)continue;
      const r=Roar.play(board,[[a,b],...plans.slice(1)]);
      if(!Mic.judge(id,board,r).won)continue;
      successes.push([a,b]);
      if([0,3,5].includes(id))assert.equal(Mic.judge(id,board,{beats:r.beats.slice(0,1)}).won,false);
      r.beats.at(-1).state.players[0].hp=0;
      assert.equal(Mic.judge(id,board,r).won,false);
    }
    assert.equal(successes.length,1);
    assert.deepEqual(board,original);
  }
});

test('a burst of one damage on each beat is not a single block of two',()=>{
  const s=match();
  const peaks=[1,1].map(n=>({state:s,blocked:[n,0,0]}));
  assert.ok(!Mic.judge(1,s,{beats:peaks}).won);
  peaks[0].blocked[0]=2;
  assert.deepEqual(Mic.judge(1,s,{beats:peaks}),{id:1,won:true,beat:0});
});

test('public witnesses never read rival hands or the deal seed and reject impossible claims',()=>{
  const s=match();
  for(const player of s.players.slice(1)){
    Object.defineProperty(player,'hand',{get(){assert.fail('Hidden hand read');}});
  }
  Object.defineProperty(s,'seed',{get(){assert.fail('Deal seed read');}});
  Object.defineProperty(s,'picks',{get(){assert.fail('Private picks read');}});
  assert.deepEqual(Mic.offers(s),[5,3]);
  assert.deepEqual(Mic.offers(s),[5,3]);
  s.air=0;
  for(const id of [0,3,5])assert.ok(!Mic.eligible(s,id));
  s.players[2].hp=0;
  assert.ok(!Mic.eligible(s,2));
  s.players[0].hand=['hype','snack','slam','blast','drain'];
  assert.ok(!Mic.eligible(s,1));
  s.players[0].hp=0;
  assert.deepEqual(Mic.offers(s),[]);
});

test('a confirmed call and a bluff exclude one another on that round, not later rounds',()=>{
  const one=match(),two=match();
  assert.equal(Mic.declare(one,12),false);
  assert.ok(Adaptive.bluff(one));
  assert.deepEqual(Mic.offers(one),[]);
  assert.ok(!Mic.declare(one,5));
  assert.ok(Mic.declare(two,5));
  assert.ok(!Adaptive.canBluff(two));
  assert.deepEqual(Mic.offers(two),[]);
  assert.ok(!Mic.declare(two,3));
  const round=Roar.play(two,plans(two),{cut:2});
  Mic.resolve(two,round);
  assert.ok(Adaptive.canBluff(round.state));
  assert.ok(!Mic.active(round.state));
  assert.ok(Mic.active(two));
});

test('a Wild Cut can fulfill a call with locked rivals and grant exactly one legal deck trade',()=>{
  const s=match();
  assert.ok(Mic.declare(s,5));
  const locked=plans(s);
  const original=structuredClone(s);
  const miss=Roar.play(s,locked);
  const hit=Roar.play(s,locked,{cut:2});
  assert.deepEqual(miss.beats[1].cards.slice(1),hit.beats[1].cards.slice(1));
  assert.deepEqual(Mic.resolve(s,miss),{id:5,won:false,beat:1});
  assert.equal(Mic.trades(miss.state),null);
  assert.deepEqual(Mic.memories(miss.state),[0,2,2,0,0,0,0]);
  assert.deepEqual(Mic.resolve(s,hit),{id:5,won:true,beat:1});
  const next=hit.state;
  assert.deepEqual(Mic.memories(next),[0,1,1,0,0,0,0]);
  assert.ok(!next.cutAvailable);
  next.round=4;
  next.mic.trade=4;
  const dealt=Circuit.deal(next);
  const hand=dealt.players[0].hand;
  const trade=Mic.trades(dealt);
  assert.equal(hand.length,6);
  assert.deepEqual(trade.slots,[0,1,2,3,4]);
  assert.deepEqual(trade.cards,Evolution.deck(5).filter(id=>!hand.includes(id)));
  assert.ok(!Mic.trade(dealt,5,trade.cards[0]));
  for(const id of ['thunder','fin','rush',hand[1]])assert.ok(!Mic.trade(dealt,0,id));
  assert.ok(Mic.trade(dealt,0,trade.cards[0]));
  assert.equal(dealt.players[0].hand[0],trade.cards[0]);
  assert.deepEqual(dealt.players[0].hand.slice(1),hand.slice(1));
  assert.equal(dealt.cutsLeft,0);
  assert.ok(!Mic.trade(dealt,1,trade.cards[1]));
  assert.equal(Mic.resolve(s,hit),null);
  assert.deepEqual(s,original);
});

test('unspent trade expires and a final-beat success has no trade',()=>{
  const s=match();
  Mic.declare(s,5);
  const one=Roar.play(s,plans(s),{cut:2});
  const final=structuredClone(one);
  final.state.result={winner:0};
  assert.ok(Mic.resolve(s,final).won);
  assert.equal(Mic.trades(final.state),null);
  Mic.resolve(s,one);
  assert.ok(Mic.trades(one.state));
  const two=Roar.play(one.state,plans(one.state));
  assert.equal(Mic.resolve(one.state,two),null);
  assert.equal(Mic.trades(two.state),null);
  assert.deepEqual(Mic.offers(two.state),[]);
});

test('closer predictions are public, once per streak, and memories follow the character',()=>{
  const s=match(1,5,0,[0,5,1,0,0,0,0]);
  assert.match(Adaptive.taunt(s,1,'tap'),/stole my shot/);
  assert.match(Adaptive.taunt(s,2,'idle'),/Called it/);
  const history=[];
  for(const id of ['drain','slam','blast','pose','hype']){
    history.push({n:0,b:{cards:['snack']}},{n:1,b:{cards:[id]},get before(){assert.fail('Read hidden snapshot');}});
    s.round++;
    Adaptive.next(s,history);
    if(id==='slam')assert.equal(Adaptive.tell(s,1).kind,'expectHit');
    if(id==='blast')assert.equal(Adaptive.tell(s,1).kind,'counter');
    if(id==='hype')assert.equal(Adaptive.tell(s,1).kind,'expectShow');
    assert.equal(Mic.recall(s,1),'');
  }
});

test('a public claim changes plans without extra role calls or access to any hidden human cards',async()=>{
  const s=match();
  const old=[Adaptive.rank(s,1),Adaptive.rank(s,2)];
  assert.ok(Mic.declare(s,5));
  Object.defineProperty(s.players[0],'hand',{get(){assert.fail('Human hand read');}});
  Object.defineProperty(s,'picks',{get(){assert.fail('Picks read');}});
  for(const i of [1,2])assert.notDeepEqual(Adaptive.rank(s,i),old[i-1]);
  const logs=[];
  const host={supports:()=>true,ui:{getContext:()=>({modelRoles:['red','blue']})},ai:{
    generateLocal:q=>{logs.push(q);return '[1,1]';},
    generate:(q,{role})=>{logs.push(q);return role==='red'?'1':'2';}
  }};
  const fast=await Rival.plan(host,s);
  assert.equal(logs.length,1);
  assert.deepEqual(fast,[null,Adaptive.choose(s,1),Adaptive.choose(s,2)]);
  const cast=await Rival.cast(host,s,['red','blue']);
  assert.deepEqual(cast.fallback,[]);
  assert.equal(logs.length,3);
  for(const q of logs){
    assert.match(q,/Public boast by Volt.*Off-Camera Star/);
    assert.doesNotMatch(q,/seed|private|undefined|grudge|\bpicks\b/i);
  }
});

test('all seven fighters respond to each call in four editions and provide complete host cues',()=>{
  const s=match();
  for(const lang of ['en','zh','ja','ko']){
    L10n.set(lang);
    const retorts=new Set();
    for(const id of Mic.ids){
      s.mic.id=id;
      s.mic.round=1;
      assert.ok(Mic.info(id).name&&Mic.info(id).short&&Mic.info(id).goal);
      for(const stage of ['setup','success','failure','win','loss','reversal'])assert.ok(Mic.call(s,stage));
      for(let hero=0;hero<7;hero++){
        s.crew[1]=hero;
        assert.ok(Mic.retort(s,1));
        for(const won of [true,false])retorts.add(Mic.retort(s,1,won));
        for(const event of ['idle','tap','hit','guard'])assert.ok(Adaptive.taunt(s,1,event));
      }
    }
    assert.equal(retorts.size,84);
  }
  L10n.set('en');
});

test('Doom uses the real objective, the boss and eruption warning on its normal single request',async()=>{
  for(let city=0;city<5;city++){
    const s=Circuit.create(5,5249,{stop:Math.floor(city/2),city,branch:1});
    s.round=2;
    Adaptive.begin(s,[],'doom');
    Mic.begin(s,[],'doom');
    Adaptive.next(s);
    assert.ok(s.mic&&s.adaptive);
    assert.equal(Mic.offers(s).length,2);
    const prompts=[];
    await Rival.plan({supports:()=>true,ai:{generateLocal:q=>{prompts.push(q);return '[2,1]';}}},s);
    assert.equal(prompts.length,1);
    assert.ok(prompts[0].includes(Circuit.goal(s).text));
    assert.doesNotMatch(prompts[0],/Sky Tower|Overdrive is powered|Final Relay|Harbor Rescue/);
    if(city===4)assert.match(prompts[0],/Caldera.*[Ee]ruption/s);
  }
});

test('Quick Pick explains both legal types without inspecting opponents and leaves prior modes alone',()=>{
  for(const hero of Evolution.heroes){
    for(let seed=1;seed<=15;seed++){
      const s=match(seed,hero,seed%2);
      for(const player of s.players.slice(1)){
        Object.defineProperty(player,'hand',{get(){assert.fail('Hidden rival hand read');}});
      }
      const quick=Mic.quick(s);
      assert.deepEqual(quick.map(x=>x.type).sort(),['hit','show']);
      for(const {pair,type,reason} of quick){
        assert.ok(reason.length>=5);
        assert.equal(new Set(pair).size,2);
        assert.ok(pair.every(n=>n>=0&&n<5));
        assert.equal(type,Roar.cards[s.players[0].hand[pair[0]]].type);
      }
    }
  }
  for(const s of [Roar.start(2),Roar.doubleKO(),Circuit.create(1,2,{stop:0})]){
    Mic.begin(s);
    assert.equal(s.mic,undefined);
    assert.deepEqual(Mic.offers(s),[]);
  }
});
