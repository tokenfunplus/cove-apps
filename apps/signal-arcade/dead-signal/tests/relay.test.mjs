import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const pkg=new URL('../versions/2.1.0/package/',import.meta.url);
const read=name=>readFileSync(new URL(name+'.js',pkg),'utf8');
const {S,D}=runInNewContext(read('catalog')+'\n'+read('engine')+'\n;({S:Signal,D:Dial})');
const tick=(g,x={})=>g.step(1/60,[x]);
function isolated(players=[3],mode=0){
  const profile=S.profile(),events=[];
  const g=S.create({profile,players,mode,seed:12,day:22043,emit:(k,q)=>events.push([k,q])});
  const p=g.units[0];
  g.enemies=[];for(const u of g.units)u.weapons=[];
  return {g,p,profile,events};
}
const place=(p,q)=>Object.assign(p,{x:q.x,y:q.y});
function shot(g,foe,p){
  const b={p:foe,x:p.x+36,y:p.y,a:Math.PI,speed:250,life:2,evil:true,r:5,n:10,pierce:0,seen:new Set()};
  g.bullets.push(b);return b;
}

test('FM skill names, descriptions and delivery labels cover all three locales',()=>{
  for(const row of [D.pulses,D.pulseTips,D.rewards]){
    assert.equal(row.length,6);
    for(const text of row)assert.equal(text.split('|').filter(Boolean).length,3);
  }
  assert.equal(D.tempos.length,6);
});
for(let id=0;id<6;id++)test('yellow dash activates '+D.stations[id][1]+' and reflects nearby fire',()=>{
  const {g,p,profile,events}=isolated();
  const foe=g.spawn(1,false,{x:p.x-151,y:p.y});
  foe.hp=foe.max=1000;foe.action=10;foe.goal=p;
  const b=shot(g,foe,p);
  g.tower.hp-=100;
  g.items.push({life:20,x:p.x+306,y:p.y,type:1,value:1});
  g.tune(id);g.beat=.999;tick(g,{dash:true});
  assert.equal(g.syncs,1);assert.equal(profile.syncs,1);assert.equal(p.chain,1);
  assert.equal(g.returns,1);assert.equal(b.returnShot,true);assert.equal(b.evil,false);
  assert.equal(b.p,p);assert.ok(b.speed>250);assert.ok(b.n>10);
  assert.ok(events.some(([k,q])=>k==='sync'&&q.id===id));
  switch(id){
    case 0:assert.equal(g.bullets.filter(b=>!b.returnShot&&b.pierce===2).length,5);break;
    case 1:assert.ok(foe.stun>1&&foe.slow>2);break;
    case 2:assert.equal(g.hazards.length,3);assert.ok(g.hazards[0].delay<g.hazards[2].delay);break;
    case 3:assert.equal(g.bullets.filter(b=>b.homing&&b.p.id===p.id).length,2);break;
    case 4:assert.equal(g.items.length,0);assert.equal(g.parts,5);assert.equal(g.tower.hp,g.tower.max-95);break;
    case 5:assert.ok(foe.hp<foe.max);assert.ok(events.some(([k])=>k==='arc'));break;
  }
});
test('dash chain caps at three, obeys cooldown and resets on a normal dash',()=>{
  const {g,p}=isolated();g.beat=.8;
  tick(g,{dash:true});tick(g,{dash:true});assert.equal(g.syncs,1);
  for(let j=0;j<7;j++){p.cd=0;g.beat=.76;tick(g,{dash:true})}
  assert.equal(p.chain,3);assert.equal(g.syncs,8);
  p.cd=0;g.beat=.4;tick(g,{dash:true});assert.equal(p.chain,0);assert.equal(g.syncs,8);
});
test('each radio tempo gives exactly one visible timing window per cycle',()=>{
  for(let id=0;id<6;id++){
    const {g,events}=isolated();g.tune(id);
    for(let i=0;i<Math.floor(480/D.tempos[id]*60);i++)tick(g);
    assert.equal(events.filter(([k])=>k==='ready').length,1);
  }
});
for(let id=0;id<6;id++)test('courier completes '+D.rewards[id].split('|')[0]+' once',()=>{
  const {g,p,profile,events}=isolated();
  g.wave=1+Math.floor(id/2);g.elapsed=8;tick(g);
  const target=g.route.nodes.find(q=>q.id===id);assert.ok(target);
  place(p,target);tick(g);assert.equal(g.route.carrier,p);assert.equal(g.route.nodes.length,0);
  const foe=g.spawn(1,false,{x:922,y:434});foe.action=100;
  g.tower.hp-=100;p.hp-=51;
  if(id===5)shot(g,foe,p);
  place(p,g.tower);tick(g);tick(g);
  assert.equal(g.route,null);assert.equal(g.deliveries,1);assert.equal(profile.deliveries,1);
  assert.equal(g.parts,id===2?14:6);
  assert.equal(events.filter(([k])=>k==='delivery').length,1);
  assert.ok(g.score>=200);
  switch(id){
    case 0:assert.equal(p.hp,p.max-27);assert.equal(g.tower.hp,g.tower.max-35);break;
    case 1:assert.equal(g.hazards.length,1);assert.equal(g.hazards[0].p,p);break;
    case 3:assert.equal(p.rage,100);break;
    case 4:assert.equal(g.rerolls,4);break;
    case 5:assert.ok(foe.stun>2);assert.equal(g.bullets.length,0);break;
  }
});
test('a surviving partner can recover the exact parcel from the fallen carrier',()=>{
  const {g,p}=isolated([0,3]);g.elapsed=8;tick(g);
  const target=g.route.nodes[0],friend=g.units[1];
  place(p,target);tick(g);p.hp=0;tick(g);
  assert.equal(g.route.carrier,null);assert.equal(g.route.nodes.length,1);
  assert.equal(g.route.nodes[0].id,target.id);
  place(friend,p);tick(g);assert.equal(g.route.carrier,friend);
  place(friend,g.tower);tick(g);assert.equal(g.deliveries,1);
  assert.equal(p.hp,0);
});
test('draft pauses the timer, expired jobs pay nothing, and short waves offer one job',()=>{
  const {g}=isolated([0],3);g.elapsed=8;g.xp=g.need;tick(g);assert.ok(g.route);
  const remaining=g.route.life;tick(g);assert.equal(g.route.life,remaining);
  g.choose(0);g.route.life=.001;tick(g);
  assert.equal(g.deliveries,0);assert.equal(g.route,null);assert.equal(g.parts,4);
  g.elapsed=29;tick(g);assert.equal(g.phase,'boss');assert.equal(g.route,null);
});
test('daily courier pairs are shared, the second pair rotates and the route ends at the boss',()=>{
  const a=isolated([0],2).g,b=isolated([5],2).g;
  for(const g of [a,b]){g.elapsed=8;tick(g)}
  assert.deepEqual(a.route.nodes,b.route.nodes);
  const first=a.route.nodes;a.route.life=.001;tick(a);a.elapsed=32;tick(a);
  assert.ok(a.route);assert.equal(a.stop,2);
  assert.ok(a.route.nodes.every(n=>!first.some(q=>n.id===q.id)));
  a.bossIntro();assert.equal(a.route,null);
});
test('building uses the nearest open pad to the operator and never overlaps',()=>{
  const {g}=isolated([0,1]);g.parts=90;
  const left=g.buildSite(0),right=g.buildSite(1);
  assert.ok(left.x<g.tower.x&&right.x>g.tower.x);
  assert.ok(g.buy(2,1));assert.equal(g.devices[0].slot,right.slot);
  assert.ok(g.buy(1));assert.equal(g.devices[1].slot,left.slot);
  while(g.devices.length<6)assert.ok(g.buy(2));
  assert.equal(new Set(g.devices.map(x=>x.slot)).size,6);assert.equal(g.buildSite(),null);
});
test('old saves gain empty counters and leave existing progression intact',()=>{
  const save=S.profile({coins:42,hero:4,best:2,deliveries:-4});
  assert.equal(save.syncs,0);assert.equal(save.deliveries,0);
  assert.equal(save.coins,42);assert.equal(save.hero,4);assert.equal(save.best,2);
});
