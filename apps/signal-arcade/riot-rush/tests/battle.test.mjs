import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const entry=new URL("../versions/3.0.0/package/",import.meta.url);
const source=readFileSync(new URL("legends.js",entry),"utf8")+"\n"+readFileSync(new URL("battle.js",entry),"utf8")+"\n"+readFileSync(new URL("encore.js",entry),"utf8");
function sandbox(){
  const math=Object.create(Math);
  let seed=275;
  math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  return runInNewContext(source+";Rush",{Math:math});
}
const R=sandbox();
function setup(hero=0){
  const log=[];
  const g=new R.Run(hero,(key,value)=>log.push([key,value]));
  const e=g.enemies[0];
  g.enemies=[e];g.pending=[];g.props=[];
  e.x=g.p.x+119;e.y=g.p.y;e.wait=250;e.hp=e.max=500;
  return {g,e,p:g.p,log};
}
function tick(g,n,k={}){
  for(let i=0;i<n;i++)g.step(k);
}

test("default kit, purchase, equip and independent saved loadouts",()=>{
  const profile=R.profile({coins:-142,kit:[[3,7]],ranks:[999],xp:[-12,240000]});
  assert.equal(profile.kit[0].join(), "0,4");
  assert.equal(profile.ranks[0],5);
  assert.equal(profile.xp.join(),"0,1440,0,0,0,0,0");
  assert.equal(R.outfit(profile,1,2,true),false);
  assert.equal(R.outfit(profile,1,2),false);
  profile.coins=500;
  assert(R.outfit(profile,1,2,true));
  assert(R.outfit(profile,1,2,true));
  assert.equal(profile.coins,80);
  assert.equal(R.outfit(profile,1,2,true),false);
  assert(R.outfit(profile,0,2));
  assert(R.outfit(profile,0,0));
  assert.deepEqual(R.profile(JSON.parse(JSON.stringify(profile))),profile);
  assert.equal(profile.kit[1].join(),"2,4");
  assert.equal(R.strength(2,2),49);
});

test("three attack taps chain hits, and one swing can only hit a target once",()=>{
  const {g,log}=setup();
  for(let i=0;i<3;i++){g.step({presses:1});tick(g,11)}
  tick(g,29);
  assert.deepEqual(log.filter(a=>a[0]==="hit").map(a=>a[1].kind),["jab","cross","launch"]);
});

test("directional attacks, dive, slam and dash all have active hit frames",()=>{
  for(const [name,keys] of Object.entries({
    upper:{y:-1},spin:{y:1},dive:{jump:true},slam:{y:1},drive:{dash:true}
  })){
    const {g,e,p,log}=setup();
    if(name==="slam"){g.step({jump:true});tick(g,13);assert(p.z>100)}
    if(name==="spin")e.x=p.x-119;
    g.step({...keys,hit:true});tick(g,25);
    assert(log.some(a=>a[0]==="hit"&&a[1].kind===name),name);
    if(name==="drive")assert(log.some(a=>a[0]==="swing"&&a[1].kind==="drive"));
  }
});

test("all four weapon skills hit, cool down and retain their distinct secondary effects",()=>{
  for(let i=0;i<4;i++){
    const {g,p,e,log}=setup();
    p.weapon=i;
    g.step({weapon:true});tick(g,13);
    assert(e.hp<e.max);
    if(i===0)assert(e.toss);
    if(i===1)assert.equal(e.hp,434);
    if(i===2){assert(e.freeze);assert(p.x>e.x)}
    if(i===3)assert(log.some(a=>a[0]==="hit"&&a[1].kind==="pulse"));
    assert(p.reload>0);tick(g,35,{weapon:true});
    assert.equal(log.filter(a=>a[0]==="weapon").length,1);
  }
});

test("shots can be returned, and a last-second dash triggers an elemental counter",()=>{
  const {g,p,e,log}=setup(2);
  g.bullets.push({x:p.x+113,y:p.y,v:-6,ttl:110,friend:false});
  g.step({hit:true});tick(g,9);
  assert(log.some(a=>a[0]==="reflect"));
  e.wind=7;e.freeze=0;
  tick(g,1,{dash:true});
  assert(e.freeze>0);
  assert(log.some(a=>a[0]==="counter"));
});

function bossTell(move,dir=1,duo=true){
  const level=R.stages.findIndex(stage=>stage.pattern.includes(move));
  const g=new R.Run(0,()=>{},false,duo?1:null,R.profile(),0,true);
  g.begin(level);
  g.pending=[];g.props=[];
  const boss=g.enemies[0],[one,two]=g.players;
  const x=g.camera+(dir>0?430:850),y=560;
  Object.assign(boss,{x,y,dir:-dir,wait:0,cycle:g.stage.pattern.indexOf(move)});
  Object.assign(one,{x:x+dir*110,y,safe:0});
  if(two)Object.assign(two,{x:x-dir*230,y,safe:0});
  g.rival(boss);
  assert.equal(boss.move,move);assert(boss.wind>0);
  assert.equal(boss.dir,dir);
  function resolve(){
    // Keep player positions fixed while the tell and any dash run to completion.
    for(let n=0;n<120&&(boss.wind||boss.rush);n++){
      g.rival(boss);assert.equal(boss.dir,dir);
    }
    assert(!boss.wind&&!boss.rush);
  }
  return {g,boss,one,two,x,y,resolve};
}

for(const move of ["punch","blink","charge"]){
  test("a boss "+move+" stays in the announced lane when the nearer player crosses behind",()=>{
    for(const dir of [-1,1]){
      const {boss,one,two,x,resolve}=bossTell(move,dir);
      one.x=x-dir*3;two.x=x+dir*107;
      resolve();
      assert.equal(one.hp,one.max);
      assert(two.hp<two.max);
      if(move==="blink")assert.equal(boss.x,x+dir*354);
    }
  });

  test("a boss "+move+" checks both heroes at the edges of the warning area",()=>{
    for(const dir of [-1,1]){
      const {boss,one,two,x,y,resolve}=bossTell(move,dir);
      const {reach,depth}=R.threat(boss);
      one.x=x+dir*(reach-1);one.y=y+depth-1;
      two.x=x+dir*65;two.y=y-depth+1;
      resolve();
      assert(one.hp<one.max&&two.hp<two.max);
    }
    for(const escape of ["lane","jump"]){
      const {boss,one,two,x,y,resolve}=bossTell(move);
      const {reach,depth,height}=R.threat(boss);
      one.x=x+reach+1;
      two.x=x+63;
      if(escape==="lane")two.y=y+depth+1;
      else two.z=height+1;
      resolve();
      assert.equal(one.hp,one.max);assert.equal(two.hp,two.max);
    }
  });
}

test("a boss tracks the closest living teammate again after recovering",()=>{
  const {g,boss,one,two,x,resolve}=bossTell("punch");
  one.x=x+190;two.x=x-90;
  resolve();
  for(let i=0;i<17;i++)g.rival(boss);
  assert.equal(boss.dir,-1);
  two.dead=1;g.rival(boss);
  assert.equal(boss.dir,1);
});

test("dashing through a blink avoids the committed attack after invulnerability expires",()=>{
  const {g,boss,one,x}=bossTell("blink",1,false);
  const duration=boss.wind;
  g.step({dash:true,x:-1});tick(g,duration-1);
  assert(one.x<x);assert.equal(one.safe,0);
  assert.equal(one.hp,one.max);
  assert.equal(boss.x,x+354);
});

test("a hero directly behind a moving charge takes no trailing hit",()=>{
  const {g,boss,one,x}=bossTell("charge",1,false);
  one.x=x+300;
  const duration=boss.wind;
  for(let n=0;n<duration;n++)g.rival(boss);
  assert(boss.rush>0);
  g.rival(boss);
  one.x=boss.x-1;
  g.rival(boss);
  assert.equal(one.hp,one.max);
});

test("ring attacks still cover both sides and a bomb marks its original destination",()=>{
  for(const move of ["quake","spin"]){
    const {one,two,x,resolve}=bossTell(move);
    two.x=x-90;resolve();
    assert(one.hp<one.max&&two.hp<two.max);
  }
  const {g,one,two,x,resolve}=bossTell("bomb");
  const aim=one.x;one.x=x-20;resolve();
  assert.equal(one.hp,one.max);assert.equal(two.hp,two.max);
  assert.deepEqual(Array.from(g.hazards,h=>h.x),[aim-223,aim,aim+223]);
  assert(g.hazards.every(h=>h.type==="bomb"&&h.ticks>0));
});

test("cases give stage-only weapons and shields absorb exactly one hit",()=>{
  const {g,p}=setup();
  p.safe=0;
  for(const n of [6,11,7,5,8])g.drop(p,n);
  g.collect();
  assert(p.haste&&p.fury&&p.shield);
  assert.equal(p.energy,100);
  assert.equal(p.weapon,2);
  g.damage(40,1);assert.equal(p.hp,p.max);assert.equal(p.shield,0);
  p.safe=0;g.damage(40,1);assert.equal(p.hp,p.max-37);
  g.begin(1);assert.equal(p.weapon,0);assert(!p.haste&&!p.fury);
});

test("the shield guard blocks frontal jabs, launchers break through",()=>{
  const {g,e}=setup();
  e.kind=7;e.dir=-1;
  g.hurt(e,20,1,3,"jab");assert.equal(e.hp,500);
  g.hurt(e,20,1,10,"launch");assert.equal(e.hp,480);
});

test("lightning strikes rivals, but players can jump over ground danger",()=>{
  const {g,p,e}=setup();
  p.safe=0;p.z=95;
  g.hazard(p.x,p.y,"storm",1,19);g.traps();
  assert(e.hp<500);assert.equal(p.hp,p.max);
  g.hazard(p.x,p.y,"laser",1,19);p.z=0;g.traps();assert(p.hp<p.max);
});

test("co-op shared progress survives a knockout and both players must be out to lose",()=>{
  const g=new R.Run(0,()=>{},false,2);
  g.earn(g.p,9,160);
  assert.equal(g.profile.xp.join(),"160,0,160,0,0,0,0");
  g.lives=0;
  for(const p of g.players){
    p.safe=0;g.damage(999,1,p);tick(g,100);
    assert.equal(g.mode,p.seat?"lost":"fight");
  }
  g.retry();assert.equal(g.mode,"fight");assert(g.players.every(p=>p.hp===p.max));
});

test("survival does not unlock campaign chapters and rolls three distinct boosts",()=>{
  const g=new R.Run(1,()=>{},false,null,R.profile(),-1);
  assert.equal(g.round,1);
  assert.equal(new Set(g.offers).size,3);
  g.area=3;g.enemies=[];g.pending=[];tick(g,104);
  assert.equal(g.mode,"upgrade");assert.equal(g.profile.unlocked,0);
  assert.equal(g.profile.record,1);
  const last=g.level;
  g.upgrade(g.offers[0]);assert.equal(g.round,2);assert.notEqual(g.level,last);
});

function hunt(g,p){
  const dist=e=>Math.hypot(e.x-p.x,(e.y-p.y)*2);
  const target=g.enemies.filter(e=>!e.dead).sort((a,b)=>dist(a)-dist(b))[0];
  const x=(target?.x??p.x)-p.x,y=(target?.y??p.y)-p.y;
  const inReach=!g.scroll&&Math.abs(x)<199;
  return {
    x:g.scroll?1:Math.abs(x)<115?0:Math.sign(x),
    y:g.scroll||Math.abs(y)<16?0:Math.sign(y),
    hit:inReach,weapon:inReach&&!p.reload,rush:inReach&&p.energy>=100,dash:target?.wind===6
  };
}
for(const [hero,partner,hard,gauntlet] of [[0,null,false,false],[1,null,false,false],[2,null,true,false],[0,1,false,false],[2,1,true,true]]){
  test("complete run "+[hero,partner??"solo",hard?"hard":"normal",gauntlet?"boss rush":"campaign"].join(" "),()=>{
    const r=sandbox(),bosses=new Set();
    const g=new r.Run(hero,(k,a)=>{if(k==="boss")bosses.add(a.kind)},hard,partner,r.profile(),0,gauntlet);
    for(let i=0;i<48000&&g.mode!=="lost"&&g.mode!=="win";i++){
      if(g.mode==="upgrade")g.upgrade(g.offers[0]);
      g.step(hunt(g,g.p),g.duo?hunt(g,g.players[1]):{});
      for(const p of g.players)assert(Number.isFinite(p.x+p.y+p.z+p.hp));
    }
    assert.equal(g.mode,"win");
    assert.equal(g.profile.unlocked,7);
    assert.equal(bosses.size,7);
    assert(g.earned>0&&g.score>0&&g.ko>=7);
  });
}

test("old saves retain their kit and XP while medals default to unearned",()=>{
  const p=R.profile({coins:142,xp:[40,60,255],ranks:[2,1,3],kit:[[2,4]],unlocked:6});
  assert.equal(p.kit[0][0],2);
  assert.equal(p.xp[2],255);
  assert.equal(p.unlocked,6);
  assert.equal(p.medals.filter(Boolean).length,0);
  assert.equal(R.profile({medals:[true,1,"yes",{}]}).medals.filter(Boolean).length,1);
});

test("all seven goals require a campaign clear, give a first medal and reset for a replay",()=>{
  const attempts=[
    [["combo",8]],Array(8).fill(["case"]),[["upper"],["slam"],["dive"],["upper"]],
    [["evade"],["evade"]],[["jab"],["cross"],["launch"],["spin"],["upper"]],
    [["hazard"],["hazard"]],Array(6).fill(["burst"])
  ];
  for(let level=0;level<7;level++){
    const g=new R.Run(0);
    for(let n=0;n<2;n++){
      g.begin(level);
      assert.equal(g.progress,0);
      g.track("unrelated");
      assert.equal(g.progress,0);
      if(level===4){g.track("jab");g.track("jab");assert.equal(g.progress,1)}
      for(const event of attempts[level])g.track(...event);
      assert.equal(g.progress,g.goal[1]);
      assert.equal(g.profile.medals[level],!!n);
      g.area=3;g.enemies=[];g.pending=[];g.step();
      assert.equal(g.medal.first,!n);
      assert.equal(g.medal.coins,n===0?150:40);
      assert(R.profile(g.profile).medals[level]);
    }
  }
});

test("combat events feed goals and cannot grant a medal on a failed attempt",()=>{
  const {g,e,p}=setup();
  for(let i=0;i<8;i++)g.hurt(e,1,1,1,"jab");
  assert.equal(g.progress,8);
  g.mode="lost";g.retry();
  assert.equal(g.progress,0);assert(!g.profile.medals[0]);
  g.begin(1);
  const box=g.props.find(a=>a.type===2);g.crack(box,p);g.crack(box,p);
  assert.equal(g.progress,1);
  g.begin(3);const foe=g.enemies[0];foe.wind=5;foe.x=p.x+120;foe.y=p.y;
  g.evade(p);assert.equal(g.progress,1);
  g.begin(5);g.hazard(g.enemies[0].x,g.enemies[0].y,"storm",1,12);g.traps();
  assert(g.progress>0);
  const rush=new R.Run(0,()=>{},false,null,R.profile(),0,true);
  const survival=new R.Run(0,()=>{},false,null,R.profile(),-1);
  for(const game of [rush,survival]){assert.equal(game.goal,null);game.track("combo",99);assert.equal(game.progress,0)}
});

test("a fresh attack during an uppercut follows the target and rewards the air chain",()=>{
  for(const hero of [0,1,2]){
    const {g,p,log}=setup(hero);
    g.step({hit:true,tap:true,y:-1});
    tick(g,8);
    assert.equal(p.atk.kind,"upper");
    g.step({hit:true,tap:true});tick(g,9);
    assert(log.some(([key,a])=>key==="link"&&!a.relay));
    const dive=log.find(([key,a])=>key==="hit"&&a.kind==="dive");
    assert.equal(dive[1].dmg,Math.round(30*p.stats.power));
    const other=setup(hero);
    tick(other.g,18,{hit:true,y:-1});
    assert(!other.log.some(([key])=>key==="link"));
  }
});

test("a timely second player hit triggers a relay with a per-enemy cooldown",()=>{
  const log=[],g=new R.Run(0,(k,a)=>log.push([k,a]),false,2);
  const [a,b]=g.players,e=g.enemies[0];
  e.hp=e.max=800;
  const punch=p=>g.hurt(e,20,1,3,"jab",p);
  punch(a);g.frame+=33;punch(b);
  assert(!log.some(([k])=>k==="link"));
  const before=a.energy;
  g.frame+=16;punch(a);
  assert.equal(log.at(-1)[1].dmg,27);
  assert.equal(a.energy,before+18);
  punch(b);assert.equal(log.at(-1)[1].dmg,20);
  assert.equal(log.filter(([k])=>k==="link").length,1);
});

for(const [hero,fighter] of R.heroes.entries()){
  test("clear seven stages with manual H and J taps as "+fighter.name,()=>{
    const r=sandbox(),routes=new Set(),combos=new Set(),bosses=new Set(),finishers=new Set();
    const g=new r.Run(hero,(type,a)=>{
      if(type==="chain")combos.add(a.series);
      if(type==="final")finishers.add(a.series);
      if(type==="boss")bosses.add(a.kind);
    });
    for(let t=0;t<48000&&g.mode!=="lost"&&g.mode!=="win";t++){
      if(g.mode==="upgrade")g.upgrade(g.offers[0]);
      if(!g.time){
        const road=(hero+g.level)%3;
        routes.add(road);
        g.chooseRoad(road);
      }
      if(g.mode==="market"){g.purchase(0);g.mode="fight"}
      const p=g.p,keys=hunt(g,p);
      // Let a committed route finish even if an earlier blow pushed the target away.
      if(p.count)keys.dash=keys.rush=keys.weapon=false;
      const tap=t%6===0&&(keys.hit||p.count>0)&&!p.stun&&!p.skill&&!p.burst&&!g.vault&&
        !keys.dash&&!keys.rush&&!keys.weapon;
      const route=1+(g.level+g.area)%4;
      keys.hit=tap&&!p.series&&p.count<route;
      keys.presses=Number(keys.hit);
      keys.comboPresses=Number(tap&&!keys.hit);
      g.step(keys);
    }
    assert.equal(g.mode,"win");
    assert.equal(routes.size,3);
    assert.equal(combos.size,4);
    assert.equal(finishers.size,4);
    assert.equal(bosses.size,7);
  });
}
