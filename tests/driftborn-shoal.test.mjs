import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const host=vm.createContext({});
for(const file of ['sea','sanctuaries','shoal'])
 vm.runInContext(readFileSync(new URL('../apps/personal/driftborn/versions/1.3.0/package/'+file+'.js',import.meta.url),'utf8'),host);
const {Sea,Sanctuaries,Shoal}=vm.runInContext('({Sea,Sanctuaries,Shoal})',host);
const profile=()=>({sanctuaries:{},found:{},companion:0});
function clear(z,night,frames){
 const s=Sanctuaries.create(z,123,night);
 s.cleared=true;s.shrine.frames=frames;
 return s
}

test('A story doorway stays in its own region and never advances the seeded ecosystem',()=>{
 const s=Sea.create(752),seed=s.seed;
 Shoal.door(s);
 assert.ok(s.door&&s.door.zone===0&&!Shoal.near(s));
 Object.assign(s.p,{x:s.door.x,y:s.door.y});
 assert.ok(Shoal.near(s));
 const saved=JSON.parse(JSON.stringify(s));
 Shoal.door(saved);assert.ok(Shoal.near(saved));
 s.apex={};Shoal.door(s);assert.equal(s.door,null);
 s.apex=null;s.zone=1;Shoal.door(s);assert.equal(s.door.zone,1);
 s.p.x+=1000;s.p.y-=10000;Shoal.door(s);
 assert.ok(Sea.dist(s.door,s.p)<11*s.p.r);
 assert.equal(s.seed,seed)
});

test('A new story cycle renews the reroll, replays and free dives do not',()=>{
 const db=profile(),s=Sea.create(5473);
 Shoal.door(s);
 const run=clear(0,false,415);
 assert.ok(Shoal.finish(db,run,s));assert.equal(s.reroll,2);
 assert.equal(Shoal.finish(db,run,s),false);
 assert.equal(s.door,null);Shoal.door(s);assert.equal(s.door,null);
 assert.ok(Shoal.finish(db,clear(0,true,921),s));assert.equal(s.reroll,2);
 Shoal.finish(db,clear(0,false,990));assert.equal(db.sanctuaries[0].best,415);
 Shoal.finish(db,clear(0,true,813));assert.equal(db.sanctuaries[0].nightBest,813);
 assert.equal(db.sanctuaries[0].wins,4);
 const resumed=JSON.parse(JSON.stringify(s));
 Shoal.door(resumed);assert.equal(resumed.door,null);
 resumed.cycle++;Shoal.door(resumed);assert.ok(resumed.door);
 Shoal.finish(db,clear(0,true,835),resumed);assert.equal(resumed.reroll,3);
 assert.equal(Shoal.count(db),1)
});

test('Each of 20 companions unlocks only through its own completed sanctuary',()=>{
 const db=profile();
 for(const z of [0,1,2,3]){
  for(const k of Shoal.ids(z))assert.equal(Shoal.select(db,k),false);
  assert.equal(Shoal.finish(db,Sanctuaries.create(z,398)),false);
  Shoal.finish(db,clear(z,false,398));
  for(const k of Shoal.ids(z)){
   assert.ok(db.found[k]);assert.ok(Shoal.select(db,k));
   assert.equal(db.companion,k)
  }
 }
 assert.equal(Shoal.count(db),4);
 for(const k of [120,141,'140',null,126.5])assert.equal(Shoal.select(db,k),false);
 assert.ok(Shoal.select(db,0));assert.equal(db.companion,0)
});

test('Resident proximity logs a sighting once and a nearby wave invites a short visit',()=>{
 const s=Sanctuaries.create(0,82),db=profile(),found=[];
 const update=()=>Shoal.residents(s,db,1/60,f=>found.push(f.k));
 update();assert.equal(found.length,0);
 const guest=s.shrine.residents[0];
 s.p.x=guest.x;s.p.y=guest.y;s.shrine.frames=1;s.wave=.72;
 update();assert.equal(guest.visit>2,true);
 s.wave=0;
 for(let i=0;i<180;i++){s.age+=1/60;update()}
 assert.equal(guest.visit,0);
 assert.deepEqual(found,[121]);assert.equal(Shoal.canFollow(db,121),false);
 assert.equal(s.life.length,0)
});

test('Four different aids clamp health and cooldowns without reviving a fallen swimmer',()=>{
 const s=Sea.create(0),p=s.p;
 Shoal.follow(s,123,1/60);p.pc=2;Shoal.aid(s,'dash',p);assert.equal(p.pc,1.55);
 Shoal.follow(s,126,1/60);p.hp=98;Shoal.aid(s,'eat',{});assert.equal(p.hp,98);
 Shoal.aid(s,'eat',{rare:true});assert.equal(p.hp,100);
 Shoal.follow(s,132,1/60);p.inv=1;Shoal.aid(s,'hurt',p);assert.equal(p.inv,1.4);
 p.hp=0;Shoal.aid(s,'hurt',p);assert.equal(p.inv,1.4);assert.equal(p.hp,0);
 Shoal.follow(s,136,1/60);p.cd=.24;Shoal.aid(s,'bite',{});assert.equal(p.cd,0);
 for(const mode of ['daily','race','sanctuary']){
  const other=Sea.create(1,mode);
  Shoal.door(other);Shoal.follow(other,136,1/60);other.p.cd=.24;
  Shoal.aid(other,'bite',{});assert.equal(other.p.cd,.24);
  assert.ok(!other.friend&&!other.door)
 }
});
