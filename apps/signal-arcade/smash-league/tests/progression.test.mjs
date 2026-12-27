import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createContext,runInContext} from 'node:vm';
import {readFileSync} from 'node:fs';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
const dir=new URL('../versions/2.1.0/package/',import.meta.url);
async function boot(data={},host){
  const doc={documentElement:{},addEventListener(){},querySelector(){return {setAttribute(){}}}};
  const box=createContext({
    navigator:{language:'en'}, document:doc, Radio:{stop(){},play(){}}, cove:host,
    localStorage:{getItem:k=>data[k],setItem:(k,v)=>data[k]=v},matchMedia:()=>({matches:false})
  });
  for(const name of ['book','physics','booth','cabinet']){
    runInContext(readFileSync(new URL(name+'.js',dir),'utf8'),box,{filename:name+'.js'});
  }
  const api=runInContext('({Cabinet,Arena,Booth,League})',box);
  await api.Cabinet.restore();
  return {...api.Cabinet,...api};
}

// Keep the actual final collision and scoring logic, shortening every match to the last shot.
function finish(game,win=true){
  const u=game.ui,s=u.s;
  assert.equal(u.scene,'match');u.intro=0;
  s.lots=[];s.people[1].x=s.people[0].x+135;
  if(win)s.people[1].hp=1;
  else {s.people[0].hp=0;s.people[1].x=1105}
  u.aim=0;game.fire();
  for(let i=0;i<280&&u.scene==='match';i++)game.update(.04);
  assert.equal(u.scene,'result');assert.equal(s.won,win);
}
test('a tour awards one cup, 16 stamps and 15 non-duplicated drafts',async()=>{
  const data={},game=await boot(data),u=game.ui;
  game.start();
  for(let i=0;i<16;i++){
    assert.equal(u.s.stage,i);
    assert.equal(u.s.cards.reduce((a,v)=>a+(v||0),0),i);
    finish(game);
    assert.ok(u.highlight.frames.length>1&&u.highlight.frames.length<=195);
    assert.ok(u.highlight.frames.some(f=>f.visual.some(e=>e.kind==='ko')));
    game.next();
    if(i===15)break;
    assert.equal(u.scene,'draft');assert.equal(new Set(u.choices).size,3);
    assert.ok(u.choices.every(k=>(u.s.cards[k]||0)<3));
    game.upgrade(u.choices[0]);
  }
  await flush();
  const saved=(await boot(data)).ui.records;
  assert.equal(u.scene,'menu');assert.equal(saved.cups,1);assert.equal(saved.run,null);
  assert.equal(saved.wins,16);assert.ok(saved.stars.every(x=>x===3));
});
test('a rerolled draft survives a reload and a loss preserves the chosen card',async()=>{
  const data={},g=await boot(data);
  g.start();finish(g);g.next();
  g.ui.records.run.redraw=g.ui.redraw=1;g.draft();g.save();await flush();
  const loaded=await boot(data),r=loaded.ui.records.run;
  assert.ok(r.pending);assert.equal(r.stage,1);
  loaded.ui.s=loaded.Arena.setup({...r,stage:r.stage-1});loaded.ui.redraw=r.redraw;loaded.draft();
  assert.deepEqual([...loaded.ui.choices],[...g.ui.choices]);
  const card=loaded.ui.choices[1];loaded.upgrade(card);
  finish(loaded,false);await flush();
  const retry=await boot(data);retry.start();
  assert.equal(retry.ui.s.stage,1);assert.equal(retry.ui.s.cards[card],1);
  assert.equal(retry.ui.records.games,2);assert.equal(retry.ui.records.wins,1)
});
test('boss crowns and daily records are independent of the ongoing tour',async()=>{
  const g=await boot(),u=g.ui;
  g.start();finish(g);g.menu();
  const checkpoint=JSON.stringify(u.records.run);
  u.mode=3;
  for(let i=0;i<8;i++){u.champ=i;g.start();finish(g);g.menu()}
  assert.equal(u.records.medals,255);
  u.mode=4;g.start();u.intro=0;u.s.lots=[];g.fire();
  for(let i=0;i<240&&u.scene==='match';i++)g.update(.04);
  assert.equal(u.records.daily,u.s.seed);assert.equal(u.s.seed,g.League.daily());
  assert.equal(JSON.stringify(u.records.run),checkpoint);
});
test('a fully powered Wreck Wave advances without an empty draft',async()=>{
  const g=await boot(),u=g.ui;u.mode=5;
  g.start({cards:Array(20).fill(3),wave:16,ammo:2});
  u.intro=0;u.s.lots=[];g.fire();
  for(let i=0;i<240&&u.scene==='match';i++)g.update(.04);
  g.next();assert.equal(u.scene,'match');assert.equal(u.s.wave,17);
  assert.equal(u.s.ammo,2);assert.equal(u.s.stage,3)
});
test('the host must opt into commentary, which uses the local narration bridge when present',async()=>{
  const ctx={speechNarrationAvailable:true,speechBitcrusherAvailable:true,speechAutoplay:false};
  const calls=[],rows=[];
  const host={
    ready:Promise.resolve(),supports:()=>true,ui:{getContext:()=>ctx},
    speech:{read:async x=>calls.push(x),stop:async()=>{},setAutoplay:async x=>ctx.speechAutoplay=x.enabled},
    sql:{migrate:async()=>{},query:async()=>rows,execute:async(_,v)=>{rows[0]={scores:v[0]}}}
  };
  const g=await boot({},host);
  await g.Booth.say('Hello');assert.equal(calls.length,0);
  await g.Booth.toggle();g.changeLanguage(2);g.save();
  await g.Booth.say('One|Two|Three');await g.Booth.say('Too soon');
  assert.equal(calls.length,1);assert.equal(calls[0].language,'ja');
  assert.equal(calls[0].text,'Three');assert.equal(calls[0].bitcrusher,.23);
  await flush();assert.equal((await boot({},host)).ui.lang,2);
  await g.Booth.toggle();assert.equal(g.Booth.on(),false)
});
test('a storage error leaves the match playable and sets the warning',async()=>{
  const g=await boot({}, {ready:Promise.resolve(),sql:{migrate:async()=>{throw new Error('offline')}}});
  assert.ok(g.ui.saveError);g.start();finish(g);assert.equal(g.ui.records.wins,1)
});

test('legacy six-mode saves gain a relay score without resetting the tour',async()=>{
  const checkpoint={stage:7,cards:[1],score:2910};
  const data={'roarcast.league.v1':JSON.stringify({
    hero:4,lang:2,palette:2,records:{best:[110,220,330,440,550,660],stars:Array(16).fill(0),run:checkpoint}
  })};
  const g=await boot(data),u=g.ui;
  assert.deepEqual([...u.records.best],[110,220,330,440,550,660,0]);
  assert.equal(u.records.relay.length,16);
  assert.equal(u.records.run.stage,7);
  assert.equal(u.palette,2);assert.equal(u.hero,4);
  u.mode=6;u.hero=0;g.start();u.intro=0;g.fire();g.Arena.act(u.s,'skill');
  for(let i=0;i<350&&u.scene==='match';i++)g.update(.03);
  assert.equal(u.scene,'result');assert.equal(u.s.won,true);
  assert.equal(u.records.relay[0],1);assert.equal(u.unlocked,3);
  assert.ok(Number.isFinite(u.records.best[6])&&u.records.best[6]>0);
  u.palette=u.unlocked;
  g.menu();await flush();
  const another=await boot(data);
  assert.equal(another.ui.palette,3);assert.equal(another.ui.route,1);
  assert.equal(another.ui.records.run.stage,7);
  assert.equal(another.ui.records.best[5],660);
  assert.equal(another.ui.records.relay[0],1);
});
