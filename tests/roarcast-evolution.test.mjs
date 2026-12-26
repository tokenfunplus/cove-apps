import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/evolution.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/apocalypse.js';

const seats=[0,1,2], plans=seats.map(()=>[0,1]);
const {heroes,branches,basics,deck,owner}=Evolution;
const {options,warning}=Apocalypse;
const {play,preview}=Roar;

function city(id,seed=0,hero=0,branch=0,perk=null) {
  const stop=Math.floor(id/2);
  return Apocalypse.create(hero,seed,{stop,choice:options(seed,stop).indexOf(id),branch,perk});
}

// The boss tests arrange exact simultaneous actions to isolate each effect.
function arrange(state,...pairs) {
  for (const i of seats) {
    const p=state.players[i];
    const pair=pairs[i]??['hype','shield'];
    p.hand=[...new Set([...pair,...deck(state.crew[i])])].slice(0,5).concat(p.hand.slice(5));
  }
  return state;
}

test('five opted-in decks keep two unique personal basics and one of two signatures',()=>{
  assert.deepEqual(heroes,[0,1,2,3,5]);
  const catalog=new Set();
  for (const hero of heroes) {
    const ordinary=Circuit.create(hero,17);
    assert.equal(ordinary.branches,undefined);
    assert.deepEqual(ordinary.players.map(p=>p.hand),Roar.start(17,true).players.map(p=>p.hand));
    assert.equal(Circuit.special(ordinary,0),Circuit.specials[hero]);
    assert.equal(deck(hero).length,8);
    assert.equal(new Set(deck(hero)).size,8);
    assert.deepEqual(new Set(deck(hero).filter(id=>!Roar.deck.includes(id))),new Set(basics[hero]));
    for (const id of [...basics[hero],...branches[hero].map(b=>b.id)]) {
      assert.equal(owner(id),hero);
      assert.ok(Roar.cards[id]);
      catalog.add(id);
    }
    for (let seed=0;seed<16;seed++) {
      const a=Circuit.create(hero,seed,{branch:0});
      const b=Circuit.create(hero,seed,{branch:1});
      assert.deepEqual(a,Circuit.create(hero,seed,{branch:0}));
      assert.deepEqual(a.players,b.players);
      assert.deepEqual(a.crew,b.crew);
      assert.deepEqual(a.branches.slice(1),b.branches.slice(1));
      assert.equal(new Set(a.crew).size,3);
      assert.equal(a.crew[0],hero);
      for (const i of seats) {
        const id=a.crew[i], hand=a.players[i].hand;
        assert.ok(heroes.includes(id));
        assert.ok(hand.some(c=>owner(c)===id));
        assert.ok(hand.every(c=>deck(id).includes(c)));
        assert.equal(new Set(hand).size,5);
        assert.ok([2,3].includes(hand.filter(c=>Roar.cards[c].hit).length));
        assert.equal(Circuit.special(a,i),branches[id][a.branches[i]].id);
      }
    }
  }
  assert.equal(catalog.size,20);
  assert.equal(owner('slam'),-1);
  assert.equal(deck(6),Roar.deck);
  for (const hero of [4,6]) assert.throws(()=>Circuit.create(hero,2,{branch:0}),/hero/);
  assert.throws(()=>Circuit.create(1,2,{branch:2}),/branch/);
});

test('an evolution unlocks once at deal time and Wild Cut may save or spend it',()=>{
  for (const hero of heroes) for (const branch of [0,1]) {
    const opening=arrange(Circuit.create(hero,11,{branch}));
    opening.players[0].hp=6;
    const first=play(opening,plans);
    const s=first.state, ace=branches[hero][branch].id;
    assert.equal(first.beats[1].state.players[0].hand.length,5);
    assert.equal(s.players[0].hand[5],ace);
    assert.equal(Roar.rank(s,0).length,30);
    const preserved=play(s,[[0,5],[0,1],[0,1]],{cut:1}).state;
    assert.equal(preserved.players[0].hand[5],ace);
    const used=play(s,plans,{cut:5});
    assert.equal(used.beats[1].cards[0],ace);
    assert.equal(used.state.players[0].hand.length,5);
    assert.equal(used.state.unlocked[0],true);
    assert.equal(Circuit.deal(used.state).players[0].hand.length,5);
    assert.equal(s.players[0].hand[5],ace);
    const last=arrange(Circuit.create(hero,33,{branch,perk:1}));
    last.players[0].stars=11;
    last.air=0;
    const win=play(last,[[5,0],[0,1],[0,1]]);
    assert.equal(win.beats.length,1);
    assert.equal(win.state.players[0].hand.length,5);
  }
});

test('seeded forks, early upgrades and public preview retain only public route data',()=>{
  for (let stop=0;stop<2;stop++) {
    const order=options(0,stop);
    assert.deepEqual(order,[2*stop,2*stop+1]);
    assert.deepEqual(options(3,stop),order.reverse());
  }
  assert.deepEqual(options(0,2),[4]);
  assert.throws(()=>Apocalypse.create(1,1,{stop:2,choice:1}),/choice/);
  assert.throws(()=>Apocalypse.create(1,1,{stop:3}),/stop/);
  const s=city(3,27,5,1,0);
  assert.deepEqual(city(3,27,5,1,0),s);
  assert.equal(s.cutsLeft,2);
  assert.equal(s.city,3);
  assert.equal(Circuit.goal(s).limit,5);
  s.adaptive={private:true};
  for (const i of [1,2]) Object.defineProperty(s.players[i].hand,1,{get(){throw Error('Hidden closer');}});
  const shown=preview(s,plans).state;
  assert.deepEqual(shown.branches,s.branches);
  shown.branches[0]=0;
  assert.equal(s.branches[0],1);
  assert.equal(shown.city,3);
  assert.equal(shown.doom,true);
  for (const key of ['seed','adaptive']) assert.ok(!(key in shown));
  for (const i of [1,2]) {
    assert.ok(!('hand' in shown.players[i]));
    Object.defineProperty(s.players[i],'hand',{get(){throw Error('Hidden hand');}});
  }
  assert.equal(Roar.rank(s,0).length,20);
});

test('every non-boss city varies rivals, rival branches and hands independently of fork order',()=>{
  for (const id of [0,1,2,3]) {
    const crews=new Set(), paths=new Set(), hands=new Set();
    // Route ordering uses the two lowest bits. Hold both constant.
    for (let seed=0;seed<512;seed+=4) {
      const s=city(id,seed,5,0);
      const alternate=city(id,seed,5,1);
      assert.deepEqual(s.players,alternate.players);
      assert.deepEqual(s.branches.slice(1),alternate.branches.slice(1));
      crews.add(s.crew.slice(1).join());
      paths.add(s.branches.slice(1).join());
      hands.add(s.players[0].hand.join());
    }
    assert.equal(crews.size,12);
    assert.equal(paths.size,4);
    assert.ok(hands.size>=100);
  }
});

test('each city rewards only its advertised action and ignores star victory',()=>{
  const bay=arrange(city(0),['slam','shield']);
  bay.players[0].hp=8;
  bay.players[0].stars=11;
  const holds=play(bay,plans);
  assert.equal(holds.state.progress,2);
  assert.equal(holds.state.players[0].hp,10);
  assert.equal(holds.state.result,null);
  assert.equal(holds.state.players[0].stars,12);
  assert.deepEqual(play(arrange(holds.state),plans).state.result,{winner:0,reason:'city'});
  const echo=arrange(city(1),['shield','slam']);
  echo.players[0].hp=8;
  const combo=play(echo,plans);
  assert.equal(combo.state.progress,1);
  assert.equal(combo.beats[1].healed[0],1);
  echo.round=4;
  assert.equal(play(echo,plans).state.result.reason,'time');
  const iron=arrange(city(2),['shield','hype'],['slam','shield'],['rush','shield']);
  iron.air=0;
  const block=play(iron,plans);
  assert.equal(block.beats[0].blocked[0],6);
  assert.equal(block.beats[0].damage[0],1);
  assert.equal(block.state.result.reason,'city');
  const alley=arrange(city(3),['slam','shield'],['hype','shield'],['blast','shield']);
  const shot=play(alley,plans);
  assert.equal(shot.beats[0].damage[1],5);
  assert.equal(shot.state.progress,3);
  assert.equal(Circuit.effect(alley,0,'slam',true,1).hit,5);
});

test('Caldera warns at the opener threshold, reflects a guarded eruption and stays hot',()=>{
  const boss=arrange(city(4),['slam','shield']);
  assert.deepEqual(boss.crew,[0,6,4]);
  assert.deepEqual(boss.branches,[0,null,null]);
  assert.equal(Circuit.special(boss,1),'shell');
  assert.equal(Circuit.special(boss,2),'rail');
  boss.players[1].hp=9;
  assert.equal(warning(boss),'');
  const first=preview(boss,plans);
  assert.equal(first.state.bossPhase,2);
  assert.ok(warning(first.state));
  assert.equal(first.eruption,undefined);
  const second=play(boss,plans).beats[1];
  assert.equal(second.eruption,2);
  assert.equal(second.reflected,2);
  assert.deepEqual(second.damage,[0,2,0]);
  const after=arrange(play(boss,plans).state,['hype','shield'],['snack','shield']);
  const healed=preview(after,plans).state;
  assert.ok(healed.players[1].hp>6);
  assert.equal(healed.bossPhase,2);
  const even=arrange(city(4),['hype','snack']);
  even.round=2;
  assert.ok(warning(even));
  const lava=play(even,plans).beats[1];
  assert.equal(lava.reflected,0);
  assert.equal(lava.damage[0],2);
  const end=arrange(city(4),['hype','shield']);
  end.bossPhase=2;
  end.players[1].hp=2;
  assert.deepEqual(play(end,plans).state.result,{winner:0,reason:'knockout'});
  const tie=arrange(end,['hype','snack'],['hype','slam']);
  tie.players[0].hp=1;
  tie.players[1].hp=1;
  tie.players[0].hand[1]='rush';
  assert.equal(play(tie,plans).state.result.reason,'down');
});

test('both branches of every fighter can win each fork and the finale against local AI',()=>{
  // One playable seed for every city, branch, and hero. No forced cards.
  const seeds=[
    [[0,0,0,0,0],[0,0,0,0,0]],
    [[0,0,0,0,0],[0,0,0,0,0]],
    [[0,0,3,1,0],[0,0,3,0,0]],
    [[1,1,1,0,0],[0,1,1,0,1]],
    [[0,2,0,0,0],[0,0,0,0,0]]
  ];
  for (const [id,forks] of seeds.entries()) for (const [branch,rows] of forks.entries()) {
    for (const [index,seed] of rows.entries()) {
      let s=city(id,seed,heroes[index],branch,id===4?1:id>=2?0:null);
      while (!s.result) {
        assert.ok(s.round<=Circuit.goal(s).limit);
        for (const i of seats) {
          const hand=s.players[i].hand;
          assert.equal(new Set(hand).size,hand.length);
          assert.ok(hand.slice(0,5).every(card=>deck(s.crew[i]).includes(card)));
          if (hand.length===6) assert.equal(hand[5],Circuit.special(s,i));
        }
        s=play(s,seats.map(i=>Roar.choose(s,i))).state;
      }
      assert.equal(s.result.winner,0,'City '+id+', hero '+heroes[index]+', branch '+branch);
    }
  }
});
