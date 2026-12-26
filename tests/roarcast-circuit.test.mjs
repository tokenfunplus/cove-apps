import test from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';

const {create,goal,effect,specials} = Circuit;
const {choose,rank,preview,play} = Roar;
const seats = [0,1,2];
const ordinary = Object.keys(Roar.cards).filter(id=>!specials.includes(id));
const plans = [[0,1],[0,1],[0,1]];
const rest = ['shield','snack'];

// Pick the first two cards of a controlled five-card hand. Keep signatures
// in slot six when testing their availability and replacement semantics.
function arrange(s,...pairs) {
  for (const i of seats) {
    const p = s.players[i];
    p.hand = [...new Set([...(pairs[i] || rest),...ordinary])].slice(0,5).concat(p.hand.slice(5));
  }
  return s;
}

test('seeded deals keep the human in seat zero and reserve Overdrive for the finale',()=>{
  const seen=new Set();
  for (let hero=0;hero<4;hero++) {
    for (let seed=0;seed<20;seed++) {
      const s=create(hero,seed);
      assert.deepEqual(s,create(hero,seed));
      assert.equal(s.crew[0],hero);
      assert.equal(s.crew.includes(4),false);
      if (hero===1||hero===2) assert.ok(s.crew.includes(0));
      assert.equal(new Set(s.crew).size,3);
      assert.equal(goal(s),null);
      for (const i of seats) {
        const p=s.players[i];
        assert.equal(p.name,Circuit.names[s.crew[i]]);
        assert.equal(new Set(p.hand).size,5);
        assert.ok([2,3].includes(p.hand.filter(id=>Roar.cards[id].hit).length));
        assert.ok(p.hand.every(id=>ordinary.includes(id)));
      }
      seen.add(s.players[0].hand.join());
    }
    assert.equal(create(hero,1,{stop:2}).crew[1],4);
  }
  assert.ok(seen.size>=15);
  assert.throws(()=>create(4,1),/hero/);
  for (const key of ['stop','event','perk'])assert.throws(()=>create(0,1,{[key]:-1}),RangeError);
  assert.deepEqual(Roar.start(1).players[0].hand,['slam','shield','hype','blast','snack']);
  assert.ok(!('circuit' in Roar.doubleKO()));
});

test('signatures enter on the next deal after low HP or round four and stay until spent',()=>{
  let s=arrange(create(2,439),['hype','shield'],['slam','shield'],['shield','pose']);
  s.players[0].hp=9;
  const first=play(s,plans);
  assert.equal(first.beats[0].state.players[0].hp,6);
  assert.equal(first.beats[0].state.players[0].hand.length,5);
  s=first.state;
  assert.equal(s.players[0].hand[5],'encore');
  assert.deepEqual(s.unlocked,[true,false,false]);
  s=play(arrange(s),plans).state;
  assert.equal(s.players[0].hand[5],'encore');
  assert.equal(s.players[1].hand.length,5);
  s=play(arrange(s),plans).state;
  assert.equal(s.round,4);
  assert.deepEqual(s.players.map(p=>p.hand[5]),['encore','bite','pride']);
  const original=structuredClone(s);
  const next=play(s,[[5,1],[5,0],[1,5]]).state;
  assert.deepEqual(s,original);
  assert.deepEqual(next.unlocked,[true,true,true]);
  assert.ok(next.players.every(p=>p.hand.length===5 && new Set(p.hand).size===5));
  assert.ok(play(arrange(next),plans).state.players.every(p=>p.hand.length===5));
});

test('Fast Track enables 30 legal pairs and Wild Cut can keep or spend the signature',()=>{
  for (let hero=0;hero<4;hero++) {
    const s=arrange(create(hero,31,{perk:1}),['slam','shield']);
    const ace=specials[hero];
    assert.equal(s.players[0].hand[5],ace);
    assert.equal(rank(s,0).length,30);
    const preserved=play(s,[[0,5],[0,1],[0,1]],{cut:2});
    assert.equal(preserved.state.players[0].hand[5],ace);
    const cut=play(s,plans,{cut:5});
    assert.equal(cut.beats[1].cards[0],ace);
    const hand=cut.state.players[0].hand;
    assert.equal(hand.length,5);
    assert.equal(hand[1],'shield');
    assert.ok(!hand.includes(ace));
    assert.throws(()=>play(cut.state,plans,{cut:2}),/unavailable/);
  }
  const end=arrange(create(0,42,{perk:1}));
  end.air=0;
  end.players[1].hp=end.players[2].hp=1;
  const result=play(end,[[5,0],[0,1],[0,1]]);
  assert.equal(result.beats.length,1);
  assert.equal(result.state.players[0].hand.length,5);
});

test('Second Take grants exactly two replacements in different rounds',()=>{
  let s=create(0,1,{stop:1,perk:0});
  for (const left of [1,0]) {
    const r=play(arrange(s),plans,{cut:2});
    assert.equal(r.beats[0].state.cutsLeft,left+1);
    assert.equal(r.beats[1].state.cutsLeft,left);
    s=r.state;
    assert.equal(s.cutAvailable,!!left);
  }
  assert.throws(()=>play(s,plans,{cut:2}),/unavailable/);
});

test('opener and AI use only public information, including in phase two',()=>{
  const s=create(3,12,{stop:2,event:1,perk:1});
  s.adaptive={private:'not for spectators'};
  s.bossPhase=2;
  const snapshot=preview(s,plans);
  assert.equal(snapshot.state.bossPhase,2);
  assert.equal(snapshot.state.crew[0],3);
  assert.ok(!('seed' in snapshot.state || 'adaptive' in snapshot.state));
  snapshot.state.crew[0]=1;
  assert.equal(s.crew[0],3);
  for (const i of [1,2]) {
    assert.ok(!('hand' in snapshot.state.players[i]));
    Object.defineProperty(s.players[i].hand,1,{get(){throw Error('Read a hidden closer');}});
  }
  assert.equal(preview(s,plans).state.crew[0],3);
  for (const i of [1,2]) Object.defineProperty(s.players[i],'hand',{get(){throw Error('Read another hand');}});
  assert.equal(rank(s,0).length,30);
});

test('Harbor Rescue awards at most one boat per beat and excludes passive healing',()=>{
  const s=arrange(create(0,31,{stop:0,event:0}),['shield','hype'],['slam','snack'],['blast','snack']);
  s.air=0;
  s.players[0].hp=7;
  const r=play(s,plans);
  assert.equal(r.beats[0].blocked[0],5);
  assert.equal(r.beats[0].state.rescues,1);
  assert.deepEqual(r.beats[1].healed,[1,0,0]);
  assert.equal(r.state.rescues,1);
  const healing=arrange(s,['shield','snack']);
  healing.rescues=2;
  healing.players[0].hp=11;
  assert.equal(play(healing,plans).state.rescues,2);
  healing.players[0].hp=10;
  assert.deepEqual(play(healing,plans).state.result,{winner:0,reason:'rescue'});
  healing.round=4;
  healing.players[0].hp=12;
  assert.equal(play(healing,plans).state.result.reason,'time');
});

test('Sky Tower ends after four rounds or immediately at twelve stars, and Blackout skips opener stars',()=>{
  const s=arrange(create(1,46,{stop:1,event:1}));
  s.round=4;
  s.players[0].stars=1;
  s.players[1].hp=7;
  const r=play(s,plans);
  assert.deepEqual(r.beats[0].state.players.map(p=>p.stars),[1,0,0]);
  assert.deepEqual(r.state.result,{winner:0,reason:'lead'});
  s.players[1].hp=12;
  assert.deepEqual(play(s,plans).state.result,{winner:null,reason:'draw'});
  s.players[0].stars=10;
  const win=play(arrange(s,['hype','shield']),plans);
  assert.equal(win.beats.length,1);
  assert.deepEqual(win.state.result,{winner:0,reason:'ratings'});
});

test('Final Relay carries phase two into the closer, revives a lone KO and respects simultaneous defeat',()=>{
  const s=arrange(create(1,8,{stop:2,event:2}),['slam','snack'],['hype','slam'],rest);
  const r=play(s,plans);
  assert.equal(goal(r.beats[0].state).phase,2);
  assert.equal(r.beats[1].damage[0],6);
  assert.equal(effect(s,1,'slam',true,1).hit,5);
  assert.equal(effect(r.state,1,'rail',true,1).hit,6);
  assert.equal(Roar.cards.rail.hit,3);
  const boss=arrange(create(1,1,{stop:2}),['slam','shield'],['hype','snack'],['hype','snack']);
  boss.air=0;
  boss.players[1].hp=1;
  const solo=play(boss,plans);
  assert.deepEqual(solo.beats[0].reboot,[0,2,0]);
  assert.equal(solo.beats[0].state.players[1].hp,2);
  assert.equal(solo.state.players[1].hp,5);
  assert.equal(solo.state.result,null);
  boss.round=6;
  assert.equal(play(boss,plans).state.result.reason,'time');
  boss.players[2].hp=3;
  assert.deepEqual(play(boss,plans).state.result,{winner:0,reason:'double'});
  boss.players[0].hp=1;
  assert.equal(play(arrange(boss,['slam','shield'],['slam','shield']),plans).state.result.reason,'down');
});

test('each hero can clear every city event at all three stops against live seeded opponents',()=>{
  // Indexed by hero, then event. Each triple is a reproducible seed per stop.
  const seeds=[
    [[0,7,2],[0,0,2],[0,2,5]],
    [[0,2,0],[0,0,8],[0,0,1]],
    [[0,0,5],[0,0,5],[0,0,1]],
    [[0,10,0],[0,0,1],[0,3,4]]
  ];
  for (const [hero,events] of seeds.entries()) for (const [event,stops] of events.entries()) {
    for (const [stop,seed] of stops.entries()) {
      let s=create(hero,seed,{stop,event,perk:stop?stop-1:null});
      while (!s.result) {
        assert.ok(s.round<=goal(s).limit);
        const moves=seats.map(i=>choose(s,i));
        const opener=preview(s,moves);
        const r=play(s,moves);
        assert.deepEqual(opener.state.result,r.beats[0].state.result);
        for (const p of r.state.players) {
          assert.ok(p.hp>=0 && p.hp<=12);
          assert.ok(p.hand.length===5 || p.hand.length===6);
          assert.equal(new Set(p.hand).size,p.hand.length);
        }
        s=r.state;
      }
      assert.deepEqual(s.result,{winner:0,reason:['rescue','lead','double'][stop]});
    }
  }
});
