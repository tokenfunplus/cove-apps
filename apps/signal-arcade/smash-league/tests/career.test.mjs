import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createContext,runInContext} from 'node:vm';
import {readFileSync} from 'node:fs';

const dir=new URL('../versions/2.1.0/package/',import.meta.url);
const sources=['book','physics','booth','cabinet'].map(file=>[
  file+'.js',readFileSync(new URL(file+'.js',dir),'utf8')
]);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const plain=data=>JSON.parse(JSON.stringify(data));
async function boot(storage={},cove) {
  const context=createContext({
    document:{documentElement:{},addEventListener(){},querySelector(){return {setAttribute(){}}}},
    navigator:{language:'en'},matchMedia:()=>({matches:false}),Radio:{play(){},stop(){}},
    cove,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}
  });
  for(const [filename,source] of sources) runInContext(source,context,{filename});
  const api=runInContext('({League,Arena,Circuit,Cabinet})',context);
  await api.Cabinet.restore();
  return {...api,...api.Cabinet};
}

// Retain the final impact, actual game result, press interview and save path.
function finish(game) {
  const u=game.ui,s=u.s;
  assert.equal(u.scene,'match');
  u.intro=0;u.aim=0;
  s.lots=[];
  Object.assign(s.people[1],{hp:1,shield:0,x:s.people[0].x+125});
  game.fire();
  for(let i=0;i<300 && u.scene==='match';i++)game.update(.04);
  assert.equal(u.scene,'result');
  assert.equal(s.won,true);
  game.next();
  assert.equal(u.scene,'club');
}
function result(game,c,{won=true,rematch=false,best=8,score=780}={}) {
  const opt=game.Circuit.options(c,rematch);
  const s=game.Arena.setup(opt);
  game.Circuit.settle(c,{...s,won,best,score},opt);
  return opt;
}

test('Three six-match divisions award their champions and roll over only seasonal progress',async()=>{
  const g=await boot(),C=g.Circuit,u=g.ui;
  g.careerAction('career');
  const c=u.records.pro;
  assert.equal(C.venues.length,18);
  assert.equal(C.divisions.length,3);
  g.careerAction('train1');
  for(let i=0;i<18;i++) {
    const tier=Math.floor(i/6);
    assert.equal(C.tier(c),tier);
    assert.equal(c.step,i);
    g.careerAction('fight');
    assert.equal(u.s.stage,C.venues[i]);
    assert.equal(u.s.level,tier);
    assert.equal(u.s.hero,c.hero);
    finish(g);
    assert.equal(c.press.before,i);
    assert.equal(c.press.gain,26+12*tier);
    assert.equal(c.step,i+1);
    assert.equal(c.crowns,Math.floor((i+1)/6));
    for(const [j,id] of [14,12,13].entries())assert.equal(Boolean(c.signed&(1<<id)),j<c.crowns);
    assert.equal(C.invest(c,'sign',1),false);
    g.careerAction('reply0');
    assert.equal(c.press,null);
    if(i<17) {
      assert.ok(c.offer?.length);
      assert.equal(C.invest(c,'train',0),false);
      g.careerAction('pick0');
      assert.equal(c.offer,null);
    }
    if((i+1)%6===0)g.careerAction('sign'+[14,12,13][tier]);
  }
  assert.equal(u.records.run,null);
  assert.equal(u.records.cups,0);
  assert.equal(c.wins,18);
  assert.equal(c.hero,13);
  assert.equal(c.crowns,3);
  assert.equal(c.offer,null);
  assert.ok(c.score>0&&c.build.some(n=>n>0));
  const last=plain(c);
  g.careerAction('newseason');
  assert.equal(c.season,2);
  for(const key of ['step','score','scars','stance'])assert.equal(c[key],0);
  assert.equal(c.revenge,null);
  assert.ok(c.build.every(n=>n===0));
  for(const key of ['gold','hero','signed','fans','gear','owned','train','crowns','wins','combo','rivals'])
    assert.deepEqual(plain(c[key]),last[key],key);
  g.careerAction('fight');
  assert.equal(u.s.stage,C.venues[0]);
  assert.equal(u.s.level,0);
  assert.equal(u.s.people[0].id,13);
});

test('A loss keeps the fixture, pays diminishing consolation and clears the streak on a win',async()=>{
  const g=await boot(),C=g.Circuit,c=C.fresh(3);
  const start=c.gold,foe=g.League.tracks[C.venues[0]].foe;
  for(const loss of [1,2,3]) {
    const opt=result(g,c,{won:false});
    assert.equal(opt.stage,0);
    assert.equal(opt.grudge,0);
    assert.equal(c.step,0);
    assert.equal(c.losses,loss);
    assert.equal(c.rivals[foe],-loss);
    assert.equal(c.press.gain,loss===1?8:3);
    C.answer(c,0);
    assert.equal(c.offer,null);
  }
  assert.equal(c.gold,start+14);
  result(g,c,{best:9});
  assert.equal(c.wins,1);
  assert.equal(c.losses,0);
  assert.equal(c.step,1);
  assert.equal(c.rivals[foe],-2);
  assert.equal(c.combo,9);
  assert.equal(c.score,780*4);
});

test('Interview choices grant either opening energy, harder fights with bonus pay, or scar recovery',async()=>{
  const g=await boot(),C=g.Circuit;
  for(let reply=0;reply<3;reply++) {
    const c=C.fresh(4);
    c.scars=10;
    result(g,c,{won:false});
    const money=c.gold,fans=c.fans;
    C.answer(c,reply);
    assert.equal(c.fans,fans+[8,25,0][reply]);
    assert.equal(c.gold,money+(reply===2?10:0));
    assert.equal(c.scars,reply===2?0:10);
    const answered=plain(c);
    C.answer(c,reply);
    assert.deepEqual(plain(c),answered,'an interview pays only once');
    const opt=result(g,c);
    assert.equal(opt.headStart,reply===0?24:0);
    assert.equal(opt.level,reply===1?1:0);
    assert.equal(c.press.gain,reply===1?46:26);
    assert.equal(c.stance,0);
  }
});

test('A rematch consumes the invitation without advancing the league or granting a draft',async()=>{
  const g=await boot(),C=g.Circuit;
  for(const won of [false,true]) {
    const c=C.fresh(0);
    for(let i=0;i<2;i++) {
      result(g,c);
      C.answer(c,0);
      c.build=C.add(c.build,c.offer[0]);c.offer=null;
    }
    assert.equal(c.step,2);
    assert.equal(c.revenge.stage,C.venues[1]);
    const target=c.revenge.id,prev=c.rivals[target];
    const opt=result(g,c,{won,rematch:true});
    assert.equal(opt.stage,C.venues[1]);
    assert.equal(opt.grudge,1);
    assert.equal(c.press.rematch,true);
    assert.equal(c.press.gain,won?32:8);
    assert.equal(c.rivals[target],prev+(won?1:-1));
    assert.equal(c.revenge,null);
    assert.equal(c.step,2);
    C.answer(c,0);
    assert.equal(c.offer,null);
    assert.equal(C.options(c,false).stage,C.venues[2]);
  }
});

test('Gym purchases charge exact rank costs, stop at three and add to gear bonuses',async()=>{
  const {Circuit:C}=await boot();
  for(let i=0;i<C.lessons.length;i++) {
    const c=C.fresh(0);
    for(const [rank,cost] of [14,26,38].entries()) {
      c.gold=cost-1;
      const previous=plain(c);
      assert.equal(C.invest(c,'train',i),false);
      assert.deepEqual(plain(c),previous);
      c.gold=cost;
      assert.ok(C.invest(c,'train',i));
      assert.equal(c.gold,0);
      assert.equal(c.train[i],rank+1);
      const slot=C.lessons[i][1];
      assert.equal(C.options(c,false).cards[slot],rank+1+(slot===0?2:0));
    }
    c.gold=100;
    assert.equal(C.invest(c,'train',i),false);
    assert.equal(c.gold,100);
  }
});

test('Gear and contracts only charge once, and unsigned champions cannot be bought',async()=>{
  const {Circuit:C}=await boot();
  const c=C.fresh(6);
  for(let i=1;i<C.gear.length;i++) {
    const [, ,slot,cost]=C.gear[i];
    c.gold=cost-1;
    assert.equal(C.invest(c,'gear',i),false);
    assert.equal(c.gold,cost-1);
    c.gold=cost;
    assert.ok(C.invest(c,'gear',i));
    assert.equal(c.gold,0);
    assert.equal(c.gear,i);
    assert.equal(C.options(c,false).cards[slot],2);
    assert.ok(C.invest(c,'gear',0));
    assert.ok(C.invest(c,'gear',i));
    assert.equal(c.gold,0);
  }
  c.gold=24;
  assert.equal(C.invest(c,'sign',9),false);
  c.gold=25;
  assert.ok(C.invest(c,'sign',9));
  assert.ok(C.invest(c,'sign',6));
  assert.ok(C.invest(c,'sign',9));
  assert.equal(c.hero,9);
  assert.equal(c.gold,0);
  c.gold=999;
  for(const id of [-1,1.5,12,13,14,15])assert.equal(C.invest(c,'sign',id),false);
  assert.equal(c.gold,999);
  assert.equal(c.hero,9);
});

test('Career deals are deterministic, distinct, rank-limited and never deadlock a full build',async()=>{
  const {Circuit:C}=await boot();
  const c=C.fresh(0);
  for(let season=1;season<=4;season++)for(let step=1;step<18;step++) {
    Object.assign(c,{season,step});
    const deals=C.deals(c);
    assert.deepEqual(plain(deals),plain(C.deals(plain(c))));
    assert.equal(new Set(deals.map(o=>o.school)).size,3);
    assert.deepEqual(plain(deals.map(o=>o.grade)),[0,1,step%2?3:2]);
    for(const [i,d] of deals.entries()) {
      assert.ok(d.school>=0 && d.school<8);
      assert.equal(d.power,i+1);
      assert.equal(d.loss,d.grade===3?14:0);
    }
  }
  c.build.fill(3);c.build[4]=2;
  assert.deepEqual(plain(C.deals(c).map(d=>d.school)),[4]);
  c.build[4]=3;
  assert.equal(C.deals(c).length,0);
  c.press={win:true,rematch:false};
  C.answer(c,0);
  assert.equal(c.offer,null);
  assert.ok(C.invest(c,'gear',0));
});

test('Seeded run cards survive rerenders and previews only show newly completed synergies',async()=>{
  const {Circuit:C,Arena:A}=await boot();
  const grades=new Set(),schools=new Set();
  for(let seed=1;seed<=200;seed++) {
    const card=C.card(seed,4,3,7,1);
    assert.deepEqual(plain(card),plain(C.card(seed,4,3,7,1)));
    assert.equal(card.power,[1,2,3,3][card.grade]);
    assert.equal(card.loss,card.grade===3?14:0);
    grades.add(card.grade);schools.add(card.school);
  }
  assert.equal(grades.size,4);
  assert.equal(schools.size,8);
  for(const f of A.fusions) {
    const stacks=Array(8).fill(0),[school,...rest]=f.need;
    rest.forEach(i=>stacks[i]=1);
    const pick={school,power:3};
    assert.equal(C.preview(stacks,pick),f);
    const next=C.add(stacks,pick);
    assert.equal(stacks[school],0);
    assert.equal(next[school],3);
    assert.equal(C.add(next,pick)[school],3);
    assert.ok(C.fused(next).includes(f));
    assert.equal(C.preview(next,pick),undefined);
  }
});

for(const store of ['local storage','Cove SQL']) {
  test('Pending press, deals, cursed ranks and independent Tour checkpoint round trip through '+store,async()=>{
    let row;
    const storage={};
    const host=store==='Cove SQL'?{
      ready:Promise.resolve(),sql:{
        async migrate(){},
        async query(){return row?[{scores:row}]:[]},
        async execute(_sql,[raw]){row=raw}
      }
    }:undefined;
    async function reopen() {
      await flush();
      const game=await boot(storage,host);
      assert.equal(game.ui.saveError,false);
      game.careerAction('career');
      return game;
    }
    const run={stage:8,score:6400,build:[0,1,0,2,0,0,0,0],cards:[0,1],scars:14};
    let game=await reopen();
    game.ui.records.run=plain(run);
    game.careerAction('train1');
    game.careerAction('fight');
    finish(game);
    const press=plain(game.ui.records.pro);
    assert.ok(press.press.win);
    game=await reopen();
    assert.deepEqual(plain(game.ui.records.pro),press);
    game.careerAction('fight');
    assert.equal(game.ui.scene,'club','answer the pending interview first');
    game.careerAction('reply1');
    const offers=plain(game.ui.records.pro.offer);
    assert.equal(offers[2].loss,14);
    game=await reopen();
    assert.deepEqual(plain(game.ui.records.pro.offer),offers);
    game.careerAction('fight');
    assert.equal(game.ui.scene,'club','pick the outstanding reward first');
    game.careerAction('pick2');
    game.careerAction('pick2');
    const earned=plain(game.ui.records.pro);
    assert.equal(earned.build[offers[2].school],3);
    assert.equal(earned.scars,14);
    assert.equal(earned.offer,null);
    game=await reopen();
    assert.deepEqual(plain(game.ui.records.pro),earned);
    assert.deepEqual(plain(game.ui.records.run),run);
    game.careerAction('fight');
    const s=game.ui.s;
    assert.equal(s.level,1);
    assert.equal(s.stage,game.Circuit.venues[1]);
    assert.equal(s.people[0].max,Math.round(game.League.fighters[s.hero].life*1.66)+12-14);
    assert.equal(s.build[offers[2].school],3);
    assert.deepEqual(plain(game.ui.records.run),run);
    assert.equal(game.ui.saveError,false);
    if(host)assert.deepEqual(storage,{});
  });
}

test('A fresh club keeps an older save intact and the arena receives independent power stacks',async()=>{
  const data={'roarcast.league.v1':JSON.stringify({hero:5,records:{
    best:[6200,0,0,0,0,0],stars:Array(16).fill(1),cups:2,medals:5
  }})};
  const g=await boot(data);
  g.careerAction('career');
  const c=g.ui.records.pro;
  assert.equal(c.hero,5);
  assert.equal(c.signed,1<<5);
  assert.equal(c.season,1);
  assert.equal(c.step,0);
  assert.equal(g.ui.records.cups,2);
  assert.equal(g.ui.records.medals,5);
  assert.equal(g.ui.records.best[0],6200);
  c.build[0]=2;
  c.rivals[g.League.tracks[0].foe]=20;
  g.careerAction('fight');
  assert.equal(g.ui.s.people[1].shield,18);
  g.ui.options.build[0]=3;
  g.ui.s.build[0]=0;
  assert.equal(c.build[0],2);
});

test('Sponsorship pays only for a win after the player completes the featured move',async()=>{
  const g=await boot(),C=g.Circuit;
  for(const [i,kind] of ['perfect','parry','secret','awaken','hit','clutch'].entries()){
    const c=C.fresh(0);
    assert.equal(C.sponsor(c),null);
    Object.assign(c,{step:i,fans:30});
    const o=C.options(c,false),s=g.Arena.setup(o),money=c.gold,side=Number(i===1||i===5);
    s.sponsor=o.sponsor;
    assert.equal(s.sponsor.n,i);
    s.side=side^1;s.streak=5;
    assert.equal(C.goal(s,{kind}),false);
    s.side=side;
    assert.ok(C.goal(s,{kind}));
    assert.equal(C.goal(s,{kind}),false);
    s.won=true;C.settle(c,s,o);
    assert.equal(c.gold-money,38);
    assert.equal(c.press.extra,12);
    c.fans=100;assert.equal(C.sponsor(c).prize,18);
    c.fans=201;assert.equal(C.sponsor(c).prize,26);
    s.won=false;C.settle(c,s,o);
    assert.equal(c.press.extra,0);
  }
});

test('The final interview cannot relaunch match one of the same season',async()=>{
  const g=await boot();
  g.careerAction('career');
  g.ui.records.pro.step=18;
  g.careerAction('fight');
  assert.equal(g.ui.scene,'club');
  g.careerAction('newseason');
  assert.equal(g.ui.records.pro.step,0);
  assert.equal(g.ui.records.pro.season,2);
});
