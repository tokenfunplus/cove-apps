import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/locale.js';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/playbyplay.js';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/sideline.js';

const lang = {en:/[a-z]/i, zh:/\p{Script=Han}/u, ja:/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, ko:/\p{Script=Hangul}/u};
function check(line){
  assert.match(line,lang[L10n.lang]);
  assert.doesNotMatch(line,/@|#|undefined|\b1 stars|NaN|[<>]/);
  assert.ok(line.length <= (L10n.lang==='en'?55:28),line);
}

test('each sideline action rotates short lines in the selected language', () => {
  for(const code of Object.keys(lang)){
    L10n.set(code);
    for(const key of ['start','pair','scout','charge','cut','switch','idle','next']){
      let prev;
      for(let j=0;j<5;j++){
        const line=Sideline.event(key,{i:2,hp:7,round:4});
        check(line);
        if(key==='scout')assert.ok(line.includes(L10n.name(2)));
        assert.notEqual(prev,line);
        prev=line;
      }
    }
    check(Sideline.event('next',{hp:1,round:5}));
  }
});

test('every reveal has a named call based only on public state', () => {
  function visible(s){
    return {...s,players:s.players.map(({hp,stars})=>({hp,stars,get hand(){throw Error('Private hand');}}))};
  }
  for(let seed=0;seed<42;seed++){
    let before=Roar.start(seed);
    while(!before.result){
      const round=Roar.play(before,[0,1,2].map(i=>Roar.choose(before,i)));
      for(const b of round.beats){
        const cue=PlayByPlay.beat(b,before);
        for(const code of Object.keys(lang)){
          L10n.set(code);
          const text=Sideline.beat({...b,state:visible(b.state)},visible(before),cue);
          check(text);
          assert.ok([0,1,2].some(i=>text.includes(L10n.name(i))),text);
        }
        before=b.state;
      }
      before=round.state;
    }
  }
});

test('simultaneous hits credit the sweep and double knockout to the right fighter', () => {
  L10n.set('en');
  let before=Roar.doubleKO();
  const calls=[];
  for(const [index,pair] of [[0,1],[2,0],[4,3]].entries()){
    const round=Roar.play(before,[pair,Roar.choose(before,1),Roar.choose(before,2)],index?{}:{cut:3});
    for(const b of round.beats){
      calls.push(Sideline.beat(b,before,PlayByPlay.beat(b,before).key));
      before=b.state;
    }
    before=round.state;
  }
  assert.match(calls[1],/Riptide.*4/);
  assert.match(calls[5],/Riptide/);
});
