import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const host=vm.createContext({});
host.window=host;
for(const file of ['sea','sanctuaries']){
 vm.runInContext(readFileSync(new URL('../apps/personal/driftborn/versions/1.3.0/package/'+file+'.js',import.meta.url),'utf8'),host)
}
const {Sea,Sanctuaries}=vm.runInContext('({Sea,Sanctuaries})',host);
function tick(s,input={},emit){
 Sanctuaries.step(s,{x:0,y:0,...input},1/60,emit)
}
function pilot(s,keyboard){
 const {p,zone,shrine:h}=s;
 const nearest=nodes=>[...nodes].sort((a,b)=>Sea.dist(a,p)-Sea.dist(b,p))[0];
 let target,pulse=false,dash=false;
 if(zone===0){
  if(!h.frames)return {x:0,y:.3};
  if(h.showing)return {x:0,y:0};
  target=h.nodes[h.sequence[h.index]];
  pulse=Sea.dist(p,target)<2.1*p.r;
 }
 if(zone===1){
  target=h.nodes.some(q=>q.follow)?h.home:nearest(h.nodes.filter(q=>!q.done));
  pulse=target!==h.home&&Sea.dist(p,target)<3.4*p.r;
 }
 if(zone===2){
  target=h.nodes[2*h.index+h.index%2];
  pulse=Sea.dist(p,target)<1.45*p.r;
 }
 if(zone===3){
  target=h.returning?h.home:nearest(h.nodes.filter(q=>!q.done));
  pulse=!h.returning&&!h.freeze;
  dash=!h.returning&&Sea.dist(p,target)<3.1*p.r;
 }
 const a=Math.atan2(target.y-p.y,target.x-p.x),heading=keyboard?Math.round(a/(Math.PI/4))*Math.PI/4:a;
 const power=Sea.dist(p,target)<1.45*p.r&&!dash?0:1;
 return {x:power*Math.cos(heading),y:power*Math.sin(heading),pulse,dash}
}

test('A seed recreates a sanctuary, with a stationary clock until the first input',()=>{
 for(let zone=0;zone<4;zone++){
  const s=Sanctuaries.create(zone,345987),start=JSON.stringify(s);
  assert.equal(s.mode,'sanctuary');
  assert.equal(s.shrine.radius,12*s.p.r);
  assert.equal(s.shrine.total,[5,4,3,5][zone]);
  assert.equal(s.race,undefined);
  assert.equal(s.life.length+s.terrain.length+s.food.length,0);
  for(let i=0;i<240;i++)tick(s);
  assert.equal(JSON.stringify(s),start);
  assert.equal(JSON.stringify(Sanctuaries.create(zone,345987)),start);
  assert.notEqual(JSON.stringify(Sanctuaries.create(zone,17).shrine.nodes),JSON.stringify(s.shrine.nodes));
  tick(s,{x:1});
  assert.equal(s.age,1/60);
 }
});

test('Dashes cannot leave the rim and pressure cannot injure the swimmer',()=>{
 for(let zone=0;zone<4;zone++){
  const s=Sanctuaries.create(zone,1200);
  for(let i=0;i<1200;i++){
   const a=i*.015;
   tick(s,{x:Math.cos(a),y:Math.sin(a),dash:i%65===0,pulse:i%140===0});
   assert.ok(Sea.dist(s.p,s.shrine.home)+s.p.r<=s.shrine.radius+1e-6);
   assert.ok(!s.dead&&s.p.hp===100);
  }
 }
});

test('Lyre previews the whole pattern and a missed pulse leaves correct steps intact',()=>{
 const s=Sanctuaries.create(0,124),h=s.shrine,cues=[];
 const record=(key,q,n)=>{if(key==='shrineCue')cues.push(n)};
 for(let i=0;i<180;i++){
  tick(s,{pulse:i%41===0},record);
  assert.equal(h.index,0);
  assert.equal(h.showing,true);
  if(h.demo!==-1)assert.ok(h.nodes[h.demo].active)
 }
 assert.deepEqual(cues,[...h.sequence]);
 assert.equal(new Set(cues).size,4);
 tick(s);
 assert.equal(h.showing,false);
 for(let i=0;!h.index&&i<240;i++)tick(s,pilot(s,false));
 assert.equal(h.index,1);
 for(let i=0;i<60;i++)tick(s);
 tick(s,{pulse:true});
 assert.equal(h.miss,1);
 assert.equal(h.index,1);
 assert.ok(h.nodes[h.sequence[1]].active)
});

test('Lanterns follow a call, wait for the player and light up only at home',()=>{
 const s=Sanctuaries.create(1,24680),h=s.shrine;
 tick(s,{pulse:true});
 assert.ok(h.nodes.every(q=>!q.follow&&!q.done));
 for(let i=0;!h.nodes.some(q=>q.follow)&&i<180;i++)tick(s,pilot(s,false));
 const called=h.nodes.find(q=>q.follow);
 assert.ok(called);
 for(let i=0;i<180;i++)tick(s);
 assert.ok(called.follow&&!called.done);
 assert.equal(h.index,0);
 for(let i=0;!called.done&&i<180;i++)tick(s,pilot(s,false));
 assert.equal(h.index,1);
 assert.equal(called.done,true);
 assert.equal(called.follow,false);
 assert.ok(Sea.dist(called,h.home)<=h.home.r)
});

test('Mirror twins track the swimmer exactly and moving away breaks an unfinished alignment',()=>{
 const s=Sanctuaries.create(2,9812),h=s.shrine;
 for(let frame=0;frame<120&&h.hold<.25;frame++){
  tick(s,pilot(s,false));
  assert.equal(h.twin.x,-s.p.x);
  assert.equal(h.twin.y,s.p.y);
  assert.equal(h.twin.a,Math.PI-s.p.a)
 }
 assert.ok(h.hold>=.25&&h.index===0);
 for(let frame=0;frame<45;frame++)tick(s,{y:1,dash:frame===0});
 assert.equal(h.hold,0);
 assert.equal(h.index,0)
});

test('Forge pulse stops the orbit, swimming alone does not ignite a star and finishing requires a return',()=>{
 const s=Sanctuaries.create(3,734),h=s.shrine,q=h.nodes[0];
 tick(s,{pulse:true});
 const xy=[q.x,q.y];
 for(let frame=0;frame<120;frame++){
  const a=Math.atan2(q.y-s.p.y,q.x-s.p.x);
  tick(s,Sea.dist(s.p,q)>s.p.r?{x:Math.cos(a),y:Math.sin(a)}:{});
  assert.deepEqual([q.x,q.y],xy)
 }
 assert.ok(Sea.dist(q,s.p)<q.r);
 assert.equal(h.index,0);
 for(let frame=0;frame<60;frame++)tick(s);
 assert.equal(h.freeze,0);
 assert.notDeepEqual([q.x,q.y],xy);
 for(let frame=0;frame<1200&&!h.returning;frame++)tick(s,pilot(s,false));
 assert.equal(h.index,h.total);
 assert.equal(s.cleared,false);
 for(let frame=0;frame<180&&!s.cleared;frame++)tick(s,pilot(s,false));
 assert.ok(s.cleared&&Sea.dist(s.p,h.home)<=h.home.r)
});

test('Night Lyre plays eight beats, then reveals hints on a miss or after a short wait',()=>{
 const s=Sanctuaries.create(0,864,true),h=s.shrine,cues=[];
 for(let frame=0;frame<288;frame++){
  tick(s,{x:0,y:0,pulse:frame===0},(key,q,n)=>{if(key==='shrineCue')cues.push(n)});
 }
 assert.equal(cues.length,8);
 assert.deepEqual(cues,[...h.sequence]);
 assert.ok(cues.every((v,i)=>v!==cues[i-1]));
 tick(s);
 assert.ok(!h.showing&&h.hintDelay>0);
 assert.ok(h.nodes.every(q=>!q.active));
 tick(s,{pulse:true});
 assert.equal(h.index,0);
 assert.ok(h.nodes[h.sequence[0]].active);
 for(let frame=0;!h.index&&frame<240;frame++)tick(s,pilot(s,false));
 assert.equal(h.index,1);
 assert.ok(h.nodes.every(q=>!q.active));
 for(let frame=0;frame<121;frame++)tick(s);
 assert.ok(h.nodes[h.sequence[1]].active)
});

test('Night Grove keeps a single follower until it reaches home',()=>{
 const s=Sanctuaries.create(1,220,true),h=s.shrine;
 for(let i=0;!h.nodes.some(q=>q.follow)&&i<240;i++)tick(s,pilot(s,false));
 const q=h.nodes.find(q=>q.follow);
 assert.ok(q);
 assert.equal(h.nodes.filter(n=>n.active).length,1);
 for(let i=0;i<180;i++)tick(s,{x:1,pulse:i===90});
 assert.ok(q.follow);
 assert.ok(Sea.dist(q,h.home)<h.radius);
 for(let i=0;!q.done&&i<180;i++)tick(s,pilot(s,true));
 assert.equal(h.nodes.filter(n=>n.active).length,5)
});

test('Night Mirror targets drift in matched pairs and the Forge freeze is shorter',()=>{
 const s=Sanctuaries.create(2,33,true),h=s.shrine;
 const x=h.nodes[0].x;
 for(let i=0;i<80;i++)tick(s,{pulse:i===0});
 assert.notEqual(h.nodes[0].x,x);
 for(let i=0;i<h.nodes.length;i+=2){
  assert.equal(h.nodes[i].x,-h.nodes[i+1].x);
  assert.equal(h.nodes[i].y,h.nodes[i+1].y)
 }
 const forge=Sanctuaries.create(3,33,true);
 tick(forge,{pulse:true});
 assert.equal(forge.shrine.freeze,1.6);
 for(let i=0;i<100;i++)tick(forge);
 assert.equal(forge.shrine.freeze,0)
});

for(const night of [false,true])test((night?'Night':'Day')+' quests finish with analog or eight-way controls at five steering decisions per second',()=>{
 for(let zone=0;zone<4;zone++)for(const keyboard of [true,false])for(const seed of [0,12546,988398,0xffffffff]){
  const s=Sanctuaries.create(zone,seed,night),h=s.shrine,steps=[];
  assert.equal(h.night,night);
  assert.equal(h.total,(night?[8,6,5,8]:[5,4,3,5])[zone]);
  let input,clears=0;
  const record=(key,q,n)=>{
   if(key==='shrineStep')steps.push(n);
   if(key==='shrineClear')clears++
  };
  for(let frame=0;!s.cleared&&frame<60*45;frame++){
   if(frame%12===0)input=pilot(s,keyboard);
   tick(s,input,record);
   input.dash=input.pulse=false;
  }
  assert.ok(s.cleared,'Stalled in sanctuary '+zone+' at step '+h.index);
  assert.equal(h.index,h.total);
  assert.deepEqual(steps,Array.from({length:h.total},(_,i)=>i+1));
  const done=JSON.stringify(s);
  tick(s,{dash:true,x:1,pulse:true},record);
  assert.equal(JSON.stringify(s),done);
  assert.equal(clears,1)
 }
});
