import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const entry=new URL("../versions/3.0.0/package/",import.meta.url);
const code=["legends.js","battle.js","encore.js"].map(name=>readFileSync(new URL(name,entry),"utf8")).join("\n");
const R=runInNewContext(code+";Rush");

function arena(hero=0,boss=false,partner=null){
  const log=[];
  const g=new R.Run(hero,(key,value)=>log.push([key,value]),boss,partner,R.profile(),0,boss);
  const p=g.p,e=g.enemies[0];
  g.enemies=[e];g.pending=[];g.props=[];
  Object.assign(p,{x:g.camera+400,safe:0,y:560});
  Object.assign(e,{x:p.x+125,y:p.y,wait:999,dir:-1,hp:5000,max:5000});
  const count=key=>log.filter(([k])=>k===key).length;
  const step=(n,keys={})=>{for(let i=0;i<n;i++)g.step(keys)};
  return {g,p,e,log,count,step};
}

for(const key of ["poison","shrink","giant","burn","freeze","shock","blind","slow","haste"]){
  test(key+" affects fighters, rivals and bosses for bounded simulation time",()=>{
    const {g,p,e,count}=arena(),boss=arena(0,true).e;
    assert.equal(g.applyStatus(e,key,0),false);
    for(const who of [p,e,boss]){
      assert(g.applyStatus(who,key));
      const duration=who[key];
      assert(duration>0&&duration<=R.effects[key]);
      if(who.boss&&!["haste","giant"].includes(key))assert(duration<R.effects[key]);
      if(key==="giant")assert(R.scale(who)>1);
      if(key==="shrink")assert(R.scale(who)<1);
      for(let n=0;n<duration;n++)g.tickEffects(who);
      assert.equal(who[key],0);
      assert.equal(R.scale(who),1);
    }
    assert.equal(count("status"),3);
  });
}

test("opposing effects replace one another, stuns cannot refresh indefinitely and stage transitions cleanse",()=>{
  const {g,p,e}=arena();
  for(const [a,b] of [["slow","haste"],["burn","freeze"],["shrink","giant"]]){
    g.applyStatus(p,a);g.applyStatus(p,b);assert(!p[a]&&p[b]);
  }
  for(const key of ["shock","freeze"]){
    g.applyStatus(e,key,5);assert(!g.applyStatus(e,key));
    for(let i=0;i<5;i++)g.tickEffects(e);
    assert(!e[key]&&!g.applyStatus(e,key));
    for(let i=0;i<36;i++)g.tickEffects(e);
    assert(g.applyStatus(e,key));g.clearStatus(e);
  }
  e.transform=7;assert(!g.applyStatus(e,"poison"));
  g.begin(1);
  for(const key of Object.keys(R.effects))assert.equal(p[key],0);
});

test("burn refreshes do not stall damage, poison can score a KO, food cleanses, and damage over time spares a life",()=>{
  const {g,p,e}=arena();
  for(let n=0;n<30;n++){g.applyStatus(e,"burn");g.tickEffects(e)}
  assert.equal(e.max-e.hp,5);
  e.hp=1;g.clearStatus(e);g.applyStatus(e,"poison",45);
  for(let n=0;n<45;n++)g.tickEffects(e);
  assert(e.dead&&g.ko===1);
  p.hp=4;g.applyStatus(p,"poison");g.applyStatus(p,"burn");
  for(let n=0;n<75;n++)g.tickEffects(p);
  assert.equal(p.hp,1);assert(!p.dead);
  g.drop(p,2);g.collect();assert.equal(p.hp,39);assert(!p.burn&&!p.poison);
});

test("size changes damage and reach, while speed, freeze and shock change the actor's timing",()=>{
  const right=effect=>{
    const {g,p}=arena(),start=p.x;
    if(effect)g.applyStatus(p,effect);
    g.step({x:1});
    return p.x-start;
  };
  assert(right("slow")<right());
  assert(right("haste")>right());
  assert.equal(right("freeze"),0);
  const {g,p,e,step}=arena();
  g.applyStatus(p,"shock",19);const start=p.x;
  g.step({x:1});assert.equal(p.x,start);
  g.clearStatus(p);
  e.x=p.x+202;g.applyStatus(p,"shrink");
  g.step({presses:1});step(24);assert.equal(e.hp,e.max);
  p.chain=0;g.applyStatus(p,"giant");g.step({presses:1});step(10);
  assert(e.max-e.hp>R.strike.jab.power*p.stats.power);
  const before=p.hp;g.applyStatus(e,"shrink");g.damage(30,1,p,e);
  assert(before-p.hp<25);
});

test("blind reverses the next enemy tell without changing a committed strike and suppresses player auto-turn",()=>{
  const {g,e,p}=arena();
  e.wait=0;e.x=p.x+110;g.applyStatus(e,"blind");g.rival(e);
  assert.equal(e.dir,1);assert(e.wind);
  g.clearStatus(e);
  while(e.wind)g.rival(e);
  assert.equal(p.hp,p.max);
  p.dir=-1;g.applyStatus(p,"blind");g.step({presses:1});
  assert.equal(p.dir,-1);
});

test("hostile projectiles inflict their owner's effect and a timed parry returns the effect",()=>{
  for(const parry of [true,false]){
    const {g,p,e,count}=arena();
    e.affliction="poison";
    g.bullets.push({x:p.x+58,y:p.y,v:-10,ttl:80,friend:false,damage:11,source:e});
    g.step({parry});
    if(parry){
      assert(!p.poison&&p.hp===p.max&&p.parryCool>0);
      assert(g.focusTime&&g.bullets[0]?.friend);
      const t=g.time;for(let n=0;n<15;n++)g.step();assert(g.time-t<10);
      assert(e.poison&&count("parry")===1&&count("reflect")===1);
    }else assert(p.poison&&p.hp<p.max);
  }
});

test("hard bosses retaliate against repetitive attacks and parrying a moving charge cancels it cleanly",()=>{
  const {g,p,e,count}=arena(0,true);
  for(const kind of ["jab","cross","launch","jab"])g.hurt(e,12,1,3,kind,p);
  assert(e.retaliate===25&&e.move==="spin"&&count("revenge")===1);
  g.hurt(e,20,1,14,"special",p);g.hurt(e,20,1,14,"parry",p);
  assert(!e.guard&&e.broken&&e.weak&&!e.wind&&count("shatter")===1);
  for(let i=0;i<72;i++)g.rival(e);
  assert.equal(e.guard,e.guardMax);
  Object.assign(e,{x:p.x+90,dir:-1,move:"charge",rush:20,wind:0,stun:0});
  p.parry=8;g.rival(e);
  assert.equal(e.rush,0);assert.equal(count("parry"),1);assert.equal(p.hp,p.max);
});

test("a missed parry ends after ten ticks and does not re-arm during cooldown",()=>{
  const {g,p,e,step}=arena();
  g.step({parry:true});step(10);assert(!p.parry&&p.parryCool);
  g.step({parry:true});assert(!p.parry);
  g.damage(12,-1,p,e);assert(p.hp<p.max);
});

test("each fighter has a distinct special, a single activation event and a cooldown",()=>{
  for(let hero=0;hero<R.heroes.length;hero++){
    const {g,p,e,count,step}=arena(hero);
    if(hero===1)g.enemies.push({...e,x:e.x+186});
    if(hero===3)g.bullets.push({x:p.x+195,y:p.y,v:-10,ttl:15,friend:false,damage:8});
    g.step({special:true});
    assert(e.hp<e.max&&p.specialCool===180);
    if(hero===0)assert(e.toss&&e.vz>0);
    if(hero===1)assert(p.haste&&g.enemies.every(a=>a.shock)&&count("arc")===2);
    if(hero===2)assert(e.freeze);
    if(hero===3)assert(e.blind&&g.bullets[0].friend);
    if(hero===4)assert(p.x>e.x&&e.poison&&g.echoes.length===2);
    if(hero===5)assert(e.vz>0&&p.giant);
    if(hero===6)assert(e.shrink&&e.slow&&g.echoes.length);
    step(45,{special:true});assert.equal(count("special"),1);
  }
});

test("a held draw or stomp charges once, fires on release and has more power at full charge",()=>{
  for(const hero of [3,5]){
    const cast=full=>{
      const {g,p,e,count,step}=arena(hero);
      g.step({special:true,specialHeld:true});
      assert(p.winding&&!p.specialCool);
      if(hero===3)assert(p.parry);
      step(full?39:4,{specialHeld:true});
      if(!full)assert.equal(count("special"),0);
      g.step();
      assert(!p.winding&&p.specialCool&&count("special")===1);
      return e.max-e.hp;
    };
    assert(cast(true)>cast(false));
  }
});

test("Icebreaker shatters frozen targets and hits nearby rivals",()=>{
  const {g,e,count,step}=arena(2);
  const near={...e,x:e.x+120};g.enemies.push(near);
  g.applyStatus(e,"freeze");g.step({special:true});step(1);
  assert(!e.freeze&&e.max-e.hp>=75);assert(near.max-near.hp>25);
  assert.equal(count("special"),1);
});

test("a throw bounces only once and an airborne follow-up juggles",()=>{
  const {g,e,p,step,count}=arena();
  p.x=g.camera+1060;e.x=p.x+100;
  g.step({special:true});step(7);
  assert(count("bounce")===1&&e.vx<0&&e.z>0);
  g.hurt(e,7,1,3,"jab",p);
  assert(count("juggle")===1&&e.vz>0);
  step(40);
  assert.equal(count("bounce"),1);
});

test("joint Rush uses the elements from both seats, including Echo",()=>{
  const {g,e,p,step}=arena(4,false,6);
  p.energy=g.players[1].energy=100;
  g.step({},{rush:true});step(24);
  assert(e.shrink&&e.poison&&g.players[1].joint);
  assert.equal(p.energy+g.players[1].energy,0);
});

test("district objects, elite spawns and storm hazards supply effects without testing hooks",()=>{
  const {g,p,e}=arena();
  g.chooseRoad(2);
  assert(e.elite&&e.giant);
  g.drop(p,6);g.collect();assert(p.giant&&p.shield);
  g.drop(p,7);g.collect();assert(p.haste);
  p.shield=0;p.safe=0;
  g.hazard(p.x,p.y,"storm",1,12);g.traps();
  assert(p.shock&&e.shock);
  g.begin(4);g.chooseRoad(2);
  assert(g.enemies[0].haste);
});

test("a combat effect demonstration in practice does not change the profile",()=>{
  const saved=R.profile(),before=JSON.stringify(saved),hits=[];
  const g=new R.Run(6,(key,a)=>{if(key==="hit")hits.push(a.kind)},false,null,saved,-3);
  for(const key of Object.keys(R.effects)){
    for(const a of [g.p,g.enemies[0]]){
      g.clearStatus(a);
      assert(g.applyStatus(a,key));
    }
    for(let i=0;i<60;i++)g.step();
  }
  assert(hits.includes("poison")&&hits.includes("burn"));
  assert.equal(g.enemies[0].hp,g.enemies[0].max);
  assert.equal(JSON.stringify(saved),before);
});

test("Mute's direct hits strip temporary speed, size and power before applying blind",()=>{
  const g=new R.Run(6,()=>{},false,null,R.profile({secretOpen:true}),8);
  g.area=3;g.enemies=[];g.wave();
  const boss=g.enemies[0];assert(boss.kind===16&&boss.boss);
  Object.assign(g.p,{safe:0,haste:155,giant:90,fury:60});
  g.damage(23,1,g.p,boss);
  assert(!g.p.haste&&!g.p.giant&&!g.p.fury&&g.p.blind);
});
