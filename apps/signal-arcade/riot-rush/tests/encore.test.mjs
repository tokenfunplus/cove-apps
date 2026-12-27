import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const files=["locale","fx-words","legends","battle","encore"];
const source=files.map(name=>readFileSync(new URL("../versions/3.0.0/package/"+name+".js",import.meta.url),"utf8")).join("\n");
const {R,L,E,W}=runInNewContext(source+";({R:Rush,L:Legends,E:Encore,W:Words})");
const stageEnd=g=>{
  g.area=3;g.pending=[];g.enemies=[];g.bullets=[];g.hazards=[];
  for(let i=0;i<160&&g.mode==="fight";i++)g.step();
};

test("the second Midnight Fair jackpot cannot open the cathedral early",()=>{
  const saved=R.profile({unlocked:1});
  const g=new R.Run(0,()=>{},false,null,saved,1);
  g.chooseRoad(1);
  for(const a of g.props.filter(a=>a.type===2))g.crack(a,g.p);
  g.area=1;g.wave();
  const vault=g.props.filter(a=>a.vault);
  for(const a of vault.slice(0,4))g.crack(a,g.p);
  assert.equal(g.objective,8);assert.equal(g.vaultLeft,2);assert.equal(saved.secretOpen,false);
  for(const a of vault.slice(4))g.crack(a,g.p);
  assert(saved.secretOpen&&saved.badges[3]&&g.report.unlock);
  assert(R.profile({badges:[false,false,false,true]}).secretOpen);
});

test("secret boss, ending, parry reward and score do not unlock campaign stages",()=>{
  const saved=R.profile();
  assert(!new R.Run(6,()=>{},false,null,saved,8).secret);
  saved.secretOpen=true;
  const g=new R.Run(6,()=>{},false,null,saved,8);
  assert.equal(g.stage.scene,"cathedral");
  g.area=3;g.enemies=[];g.wave();
  assert.equal(g.enemies[0].kind,16);assert(g.enemies[0].boss);
  g.event("parry",g.p);g.event("parry",g.p);
  stageEnd(g);
  assert.equal(g.mode,"win");assert.equal(g.sanctumPrize,250);
  assert.equal(saved.unlocked,0);assert(!saved.medals.some(Boolean));
  assert(saved.secretClear);assert.equal(saved.scores[6][16],g.score);
  assert.equal(saved.scores[6][0],0);
});

for(let i=0;i<R.heroes.length;i++)test(R.heroes[i].name+" earns trial rewards only after clearing the stage",()=>{
  const saved=R.profile();
  for(let n=0;n<3;n++){
    const g=new R.Run(i,()=>{},false,null,saved);
    for(const [j,e] of g.enemies.entries())Object.assign(e,{x:g.p.x+120+80*j,y:g.p.y,dir:-1,hp:1000,max:1000});
    g.p.winding=20;
    g.special(g.p);
    assert(g.report.used.has(i));assert.equal(saved.challenges[i],n);
    stageEnd(g);
    assert.equal(saved.challenges[i],n+1);assert.equal(g.report.awards.length,1);
  }
  saved.relic[i]=true;saved.colors[i]=4;
  const fresh=R.profile(JSON.parse(JSON.stringify(saved)));
  const g=new R.Run(i,()=>{},false,null,fresh);
  assert(g.p.relic);assert.equal(g.p.skin,4);
  assert.equal(g.p.weapon,E.relics[i][1]);
  const e=g.enemies[0];e.hp=e.max=900;e.x=g.p.x+125;e.y=g.p.y;
  g.hurt(e,10,1,4,"bat");
  assert(e[E.relics[i][2]]>0);
  const before=e.hp;
  E.flourish(g,g.p);
  assert(e.hp<before);
});

test("mastery captures excess XP and daily gear and practice stay isolated",()=>{
  const data=R.profile({xp:[1437],challenges:Array(7).fill(3),relic:Array(7).fill(true)});
  const normal=new R.Run(0,()=>{},false,null,data);
  normal.earn(normal.p,0,20);
  assert.equal(data.mastery[0],17);
  const daily=new R.Run(0,()=>{},false,null,data,-2);
  assert(!daily.p.relic);assert.equal(daily.p.rank,4);
  const snapshot=JSON.stringify(data);
  const g=new R.Run(0,()=>{},false,null,data,-3);
  g.special(g.p);g.event("clear");g.event("win");
  assert.equal(JSON.stringify(data),snapshot);
  const old=R.profile({colors:[4],relic:[true],mastery:[-99]});
  assert(!old.relic[0]);assert.equal(old.colors[0],0);assert.equal(old.mastery[0],0);
});

test("a Storm arc and Ignition grant only two KOs for two victims",()=>{
  const g=new R.Run(1);g.mods[10]=1;g.p.element=1;
  g.enemies.forEach((e,i)=>Object.assign(e,{hp:1,x:550+i*60,y:590}));
  g.hurt(g.enemies[0],24,1,8,"hammer");
  assert.equal(g.ko,2);assert.equal(g.drops.length,2);assert.equal(g.profile.kills,2);
});

test("Serrated ticks through sustained attacks, Leech and Wingman stack",()=>{
  const g=new R.Run(0),e=g.enemies[0];
  g.mods[9]=g.mods[11]=g.mods[12]=1;
  g.p.hp=51;e.hp=e.max=1000;
  for(let i=0;i<120;i++){
    if(i%12===0)g.hurt(e,1,1,0,"jab");
    E.tick(g);
  }
  assert.equal(e.hp,1000-10-16-18);
  assert.equal(g.p.hp,59);
});

test("Lucky Hit cannot occupy a second slot in either campaign or boss rush",()=>{
  for(const boss of [true,false]){
    const g=new R.Run(1,()=>{},false,null,R.profile(),0,boss);
    g.begin(2);g.mode="upgrade";g.upgrade(6);
    assert.equal(g.mods[6],1);
    g.begin(4);assert(!g.offers.includes(6));assert.equal(new Set(g.offers).size,3);
  }
});

test("style rewards varied actions, not the number of targets in one swing",()=>{
  const g=new R.Run(0),e=g.enemies[0];
  e.hp=e.max=99999;
  for(let i=0;i<8;i++)g.hurt(e,1,1,0,"jab");
  assert.equal(g.report.style,4);
  for(let i=0;i<32;i++){g.frame++;g.hurt(e,1,1,0,["jab","cross","spin","launch","upper","drive","dive","final"][i%8])}
  assert.equal(g.grade,"SSS");
  for(let i=0;i<100;i++){g.frame++;g.hurt(e,1,1,0,"jab")}
  assert.equal(g.grade,"D");
});

test("co-op and solo rankings stay separate and restore the better score",()=>{
  const saved=R.profile();
  for(const [hard,mate,score] of [[true,6,190],[false,null,78],[true,6,10]]){
    const g=new R.Run(0,()=>{},hard,mate,saved);g.score=score;g.event("lost");
  }
  const fresh=R.profile(JSON.parse(JSON.stringify(saved)));
  assert.equal(fresh.scores[0][0],78);assert.equal(fresh.scores[0][3],190);
  assert.equal(fresh.scores[6][0],0);assert.equal(fresh.scores[6][3],190);
});

test("localized status, trial, gear and secret story vocabulary",()=>{
  const strings=[...Object.keys(R.effects),...R.specials,...E.trials,...E.finishers,...E.modes,...E.relics.map(a=>a[0]),
    ...L.secretLines,...L.secretStory,E.cathedral.tip,"Records","Perfect parries","Ranking","Save failed","Retry save"];
  for(const code of ["zh-CN","ja"]){
    W.use(code);
    for(const s of strings)assert.notEqual(W.text(s),s,s);
  }
});
