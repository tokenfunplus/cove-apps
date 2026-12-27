import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";

const pkg=new URL("../versions/2.1.0/package/",import.meta.url);
const src=file=>readFileSync(new URL(file+".js",pkg),"utf8");
const source=src("catalog")+"\n"+src("engine")+"\n;({S:Signal,D:Dial})";
const {S,D}=runInNewContext(source);
const tick=(g,input={},count=1)=>{for(let i=0;i<count;i++)g.step(1/60,[input])};
function arena(id=3,mode=0,profile=S.profile()){
  const events=[];
  const g=S.create({profile,players:[id],mode,seed:48,day:236,emit:(k,e)=>events.push({kind:k,...e})});
  const p=g.units[0];
  g.need=1e6;g.enemies=[];
  p.weapons[0].cd=99;
  return {g,p,profile,events};
}
function target(g,x=567,y=428){
  const e=g.spawn(0,false,{x,y});
  e.hp=e.max=10000;e.speed=0;e.action=30;
  return e;
}
test("all selectable modes, host paths, encounters and cross mixes are trilingual",()=>{
  for(const row of [D.modes,D.charged,D.counter,D.awaken,D.powers,D.stops,D.incidents,D.signals,D.fares,D.streaks,...D.mixes.map(m=>m.slice(3))]){
    for(const s of row)assert.equal(s.split("|").filter(Boolean).length,3,s);
  }
  assert.equal(D.mixes.length,6);assert.equal(D.awaken.length,10);assert.equal(D.incidents.length,8);
  assert.equal(D.modes.length,S.profile().high.length);
});
test("release directs a charged strike and launches only enemies in the cone",()=>{
  const {g,p,events}=arena();
  const right=target(g),left=target(g,449);
  tick(g,{aim:0,strike:true},24);
  assert.ok(p.charge>.55);assert.equal(right.hp,right.max);
  tick(g);
  assert.ok(right.fly);assert.equal(left.hp,left.max);
  assert.equal(events.filter(e=>e.kind==="strike").length,1);
  assert.ok(g.bullets.some(b=>b.p===p&&b.pierce>0));
});
test("a dash strike knocks an enemy into its neighbor and the wall",()=>{
  const {g,p,events}=arena();
  p.x=1075;
  const a=target(g,1138),b=target(g,1206);
  tick(g,{aim:0,strike:true,dash:true});const first=a.hp;
  tick(g,{},17);
  assert.ok(a.hp<first);assert.ok(b.hp<b.max);
  assert.ok(events.some(e=>e.kind==="land"));assert.ok(a.stun>0);
});
test("a finisher heals its owner and resets dash cooldown",()=>{
  const {g,p,events}=arena();
  const e=target(g);e.hp=3100;p.hp-=10;p.cd=.8;
  tick(g,{strike:true});tick(g);
  assert.ok(e.hp<=0);assert.equal(p.hp,p.max-6);
  assert.equal(p.cd,0);assert.ok(events.some(e=>e.kind==="execute"));
});
test("jump can cancel into a dive and protects the player on descent",()=>{
  const {g,p,events}=arena();
  const e=target(g);
  tick(g,{jump:true});tick(g,{strike:true});tick(g,{},12);
  assert.ok(e.hp<e.max&&p.air<=0&&p.ifr>0);
  assert.ok(events.some(e=>e.kind==="land"&&e.r===175));
});
test("a close dodge slows hostiles without slowing the player or the FM clock",()=>{
  const {g,p}=arena(),e=target(g);
  const b={p:e,x:p.x-45,y:p.y,a:Math.PI,speed:360,r:8,n:10,life:1,seen:new Set(),evil:true};
  g.bullets.push(b);tick(g,{dash:true});
  assert.ok(g.slow>0&&p.x>515&&b.x>452);
  assert.equal(g.beat,D.tempos[g.station]/28800);
  tick(g,{},70);assert.equal(g.slow,0);
});
for(let i=0;i<10;i++)test("host "+i+" has two active specializations and a separate awakening",()=>{
  for(const spec of [0,1]){
    const profile=S.profile();profile.ranks.fill(1);profile.specs[i]=spec;
    const {g,p,events}=arena(i,0,profile);
    const base=arena(i).p;
    const [k,n]=D.branches[i][spec];
    assert.ok(p.stats[k]>=base.stats[k]+n);
    p.meter=29;
    const e=target(g);e.hp=1;
    if(spec)tick(g,{dash:true});
    else tick(g,{strike:true},32);
    tick(g,{strike:true});tick(g);
    assert.ok(events.some(e=>e.kind==="technique"&&e.guard===Boolean(spec)));
    assert.ok(p.awake>10&&p.meter===0);
    assert.ok(events.some(e=>e.kind==="awake"&&e.id===i));
    const daily=arena(i,2,profile);
    assert.equal(daily.p.rank,0);
  }
});
for(let i=0;i<D.mixes.length;i++)test("cross mix "+i+" works before rank three and fires its own effect",()=>{
  const {g,p,events}=arena();
  const [id,type,n]=D.mixes[i];
  p.weapons=[];
  if(type==="station")g.tune(n);else g.upgrade(p,type,n);
  g.upgrade(p,"weapon",id);const w=p.weapons.find(w=>w.id===id);
  assert.equal(w.mix,i);assert.ok(!w.ev);
  assert.ok(events.some(e=>e.kind==="mix"&&e.id===i));
  const e=target(g);g.fire(p,w,e);
  switch(i){
    case 0:assert.ok(events.some(e=>e.kind==="arc"));break;
    case 1:assert.ok(g.bullets.filter(b=>b.homing).length>=3);break;
    case 2:assert.ok(e.stun>0);break;
    case 3:assert.equal(g.bullets.filter(b=>b.orbit).length,5);break;
    case 4:assert.ok(g.hazards.length>=7);break;
    case 5:assert.ok(g.bullets.length>=5);g.tune(0);assert.equal(w.mix,-1);break;
  }
});
test("all five streak thresholds are reachable and the last awakens both players",()=>{
  const events=[];
  const g=S.create({profile:S.profile(),players:[3,1],seed:37,emit:(k,e)=>events.push({kind:k,...e})});
  g.enemies=[];g.need=1e6;
  const p=g.units[0];p.weapons=[];g.units[1].weapons=[];
  g.upgrade(p,"weapon",1);
  for(let i=0;i<200;i++){
    const e=target(g);e.hp=1;
    g.fire(p,p.weapons[0],e);
    g.enemies=[];
  }
  assert.deepEqual(events.filter(e=>e.kind==="streak").map(e=>e.n),[10,25,50,100,200]);
  assert.ok(g.units.every(p=>p.awake>0));
});
for(let id=0;id<8;id++)test("incident "+id+" changes active play",()=>{
  const {g,p,profile}=arena();
  g.reported=1;g.incidentStart(id);
  const a=g.incident;
  switch(id){
    case 0:tick(g,{dash:true});assert.ok(a.flare>0);break;
    case 1:{
      const e=target(g,450,p.y);
      tick(g,{},138);assert.ok(e.hp<e.max);assert.ok(p.hp<p.max);break;
    }
    case 2:tick(g);assert.ok(g.hazards.some(h=>h.type==="stomp"));break;
    case 3:
      assert.equal(g.station,5);g.tune(2);tick(g);
      assert.equal(g.incident,null);assert.equal(g.parts,7);break;
    case 4:tick(g,{},61);assert.ok(g.zone>30);a.left=.01;tick(g);assert.equal(g.zone,0);break;
    case 5:{
      p.x=a.x;p.y=a.y;tick(g);
      assert.equal(g.decision.kind,"shop");
      assert.ok(!g.chooseStop(2));
      g.parts=12;assert.ok(g.chooseStop(2));assert.equal(g.parts,3);
      assert.ok(!g.chooseStop(2));assert.equal(p.weapons.length,2);
      const time=g.time;tick(g,{},40);assert.equal(g.time,time);
      assert.ok(g.chooseStop(3));assert.equal(g.decision,null);break;
    }
    case 6:
      for(const n of [1,2,3])g.upgrade(p,"weapon",n);
      p.x=a.x;p.y=a.y;tick(g);
      assert.equal(profile.rescues,1);assert.equal(p.weapons.length,4);assert.ok(p.side.id>=30);break;
    case 7:
      tick(g);assert.ok(a.rivals.every(e=>e.hp<e.max));assert.equal(g.boss,null);break;
  }
});
function next(g){
  g.bossIntro();g.intro=0;g.boss.hp=0;
  if(g.twin)g.twin.hp=0;
  tick(g);
}
test("Nightline forks pause, require SOS or deliveries and enforce both boss defeats",()=>{
  const {g,p,profile}=arena(0,4);
  next(g);assert.equal(g.decision.cards.length,2);
  assert.equal(g.chooseStop(2),false);
  assert.ok(g.chooseStop(0));assert.equal(g.decision.kind,"shop");
  g.chooseStop(3);tick(g);assert.equal(g.wave,2);
  g.deliveries=1;next(g);assert.equal(g.decision.cards.length,3);
  const {boss,scene}=g.decision.cards[2],power=p.stats[0];
  assert.ok(g.chooseStop(2));tick(g);assert.equal(g.scene,scene);assert.ok(p.stats[0]>power);
  g.bossIntro();g.intro=0;assert.equal(g.boss.type,boss);assert.ok(g.twin);
  g.boss.hp=0;tick(g);assert.equal(g.phase,"boss");
  const twin=g.twin.type;g.twin.hp=0;tick(g);assert.equal(profile.bosses[twin],1);
  assert.equal(g.decision.cards.length,2);
  g.chooseStop(1);tick(g);
  for(let i=0;i<4;i++)g.spawn(1);
  assert.ok(g.enemies.some(e=>e.elite));
});
test("all twelve bosses enter a telegraphed second phase once",()=>{
  for(let i=0;i<12;i++){
    const {g,p,events}=arena();
    g.wave=i+1;g.bossIntro();g.intro=0;
    const b=g.boss;b.hp=b.max*.49;b.x=p.x+64;b.y=p.y;
    g.fire(p,p.weapons[0],b);tick(g,{},67);
    assert.equal(b.enraged,true);
    assert.equal(events.filter(e=>e.kind==="rage").length,1);
    assert.ok(events.some(e=>e.kind==="warn"));
  }
});
test("world supply bonus excludes Daily Mix and only a rescue gives world progress",()=>{
  const calls=[];
  const {S}=runInNewContext(source,{RoarWorld:{read:()=>({dish:2}),earn:patch=>calls.push(patch.rescue)}});
  const profile=S.profile();
  const team=S.create({profile,mode:4,seed:15});
  assert.equal(team.parts,7);assert.equal(S.create({profile,mode:2}).parts,4);
  team.incidentStart(6);
  team.units[0].x=team.incident.x;team.units[0].y=team.incident.y;
  tick(team);assert.deepEqual(calls,[1]);
});
test("legacy records retain four scores and initialize the new rank paths",()=>{
  const profile=S.profile({high:[100,200,300,400],kills:130});
  assert.equal(profile.high.join(","),"100,200,300,400,0");
  assert.equal(profile.specs.length,10);assert.equal(profile.kills,130);
});

test("bombs publish one impact each at the original target, with the right radius",()=>{
  const {g,p,events}=arena(9);
  const victim=target(g,729,442);
  p.weapons[0].cd=0;tick(g);
  const markers=g.hazards.filter(h=>h.type==="bomb").map(({x,y,r})=>[x,y,r]);
  assert.equal(markers.length,2);
  p.weapons[0].cd=99;victim.x=190;
  tick(g,{},20);
  const hits=()=>events.filter(e=>e.kind==="impact"&&e.type==="bomb");
  assert.equal(hits().length,0);
  tick(g,{},30);
  assert.deepEqual(hits().map(({x,y,r})=>[x,y,r]),Array.from(markers));
  assert.ok(hits().every(e=>e.id===19));
  assert.equal(events.filter(e=>e.kind==="pulse"&&e.detonation).length,2);
});

test("hostile impacts track slow motion and trigger only once while the area stays active",()=>{
  const {g,events}=arena();
  const hits=()=>events.filter(e=>e.kind==="impact"&&e.type==="blast");
  g.slow=1;
  g.hazards.push({x:744,y:395,r:72,delay:.2,total:.2,life:.24,n:11,type:"blast"});
  tick(g,{},20);assert.equal(hits().length,0);
  tick(g,{},32);assert.equal(hits().length,1);
  tick(g,{},35);assert.equal(hits().length,1);
  assert.equal(hits()[0].r,72);
});
