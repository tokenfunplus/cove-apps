import { readFileSync, readdirSync, statSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";

const pkg = new URL("../versions/2.1.0/package/", import.meta.url);
const src = file => readFileSync(new URL(file, pkg), "utf8");
const { Dial:D, Signal:S } = runInNewContext(src("catalog.js")+"\n"+src("engine.js")+"\n;({Dial,Signal})");
function start(params={}) {
  return S.create({ profile:S.profile(), seed:21, ...params });
}
const step=(g,count=1)=>{for(let i=0;i<count;i++)g.step(1/60)};

test("local package has a complete trilingual action catalog and fits the budget", () => {
  const names=readdirSync(pkg);
  assert.ok(names.reduce((total,name)=>total+statSync(new URL(name,pkg)).size,0)<25_000_000);
  assert.equal(JSON.parse(src("manifest.json")).app,"dead-signal");
  assert.equal(D.heroes.length,10);
  assert.equal(D.bossNames.length,12);
  assert.equal(D.enemies.length*D.traits.length,45);
  assert.equal(D.weapons.length,40);
  assert.equal(D.evolved.length,30);
  assert.equal(D.stations.length,6);
  for(const key of ["weapons","evolved","mods","bossNames","warnings","stories","quotes","upgrades","talents","modeDesc","people"]){
    for(const entry of D[key]){
      const parts=entry.split("|");
      assert.equal(parts.length,3,entry);assert.ok(parts.every(Boolean),entry);
    }
  }
  for(const hero of D.heroes){
    assert.ok(names.includes(hero[1]+".webp"));assert.ok(names.includes(hero[2]+".webp"));
  }
  for(const id of src("art.js").match(/const assets="([^"]+)"/)[1].split(" "))assert.ok(names.includes(id+".webp"),id);
  for(const [id] of D.stations)assert.ok(src("radio.js").includes('"'+id+'"'));
});

for(let id=0;id<40;id++)test("weapon "+id+" deals damage and respects its fusion recipe",()=>{
  const g=start(),p=g.units[0];
  p.weapons=[];
  g.enemies=[];
  const target=g.spawn(3,true,{x:p.x+64,y:p.y});
  target.hp=target.max=500_000;
  target.action=50;target.speed=0;
  for(let i=1;i<=3;i++)g.upgrade(p,"weapon",id);
  assert.equal(p.weapons.length,1);
  const w=p.weapons[0];
  assert.equal(w.lv,3);assert.equal(w.ev,false);
  g.fire(p,w,target);
  step(g,134);
  assert.ok(target.hp<target.max,"base hit "+id);
  g.upgrade(p,"mod",id);
  assert.equal(w.ev,id<30);
  const prev=target.hp;
  step(g,144);
  assert.ok(target.hp<prev,"upgraded hit "+id);
});
test("100 unique modules each have a valid effect",()=>{
  const g=start(),p=g.units[0],labels=new Set();
  for(let id=0;id<100;id++){
    const [stat,n]=S.stat(id);
    assert.ok(D.statNames[stat]);assert.ok(n>0);
    const before=p.stats[stat];
    g.upgrade(p,"mod",id);g.upgrade(p,"mod",id);
    if(id<50)assert.equal(p.stats[stat],before+n);
    labels.add(S.modName(id));
  }
  assert.equal(labels.size,100);
  assert.equal(p.mods.length,100);
});
for(let id=0;id<12;id++)test("boss "+id+" has a warning, signature attack and collectible badge",()=>{
  const profile=S.profile(),g=start({profile});
  g.wave=id+1;g.bossIntro();assert.equal(g.boss.type,id);
  g.enemies=[g.boss];g.boss.action=.01;
  const x=g.boss.x;
  step(g,65);assert.equal(g.boss.x,x);assert.equal(g.boss.step,0);
  step(g,20);assert.ok(g.boss.step>0);
  assert.ok(g.bullets.some(b=>b.evil)||g.hazards.length||g.boss.prep>0);
  g.boss.hp=0;step(g);
  assert.equal(profile.bosses[id],1);
  if(id===11)assert.equal(g.over,"win");
  else assert.equal(g.phase,"break");
});
test("a duo alternates level rewards and can revive a fallen player",()=>{
  const g=start({players:[0,1]});
  g.xp=g.need;step(g);
  assert.equal(g.draft.p.i,0);
  assert.equal(g.draft.cards.length,3);
  const frozen=g.time;
  step(g,20);assert.equal(g.time,frozen);
  g.reroll();assert.equal(g.rerolls,1);
  g.choose(1);assert.equal(g.draft.p.i,1);
  g.choose(0);assert.equal(g.draft,null);
  g.units[0].hp=0;g.units[1].x=g.units[0].x;
  step(g,108);assert.ok(g.units[0].hp>0);
});
test("daily map, character and opening pattern are independent of local perks and prior runs",()=>{
  const profile=S.profile({ranks:Array(66).fill(5)});
  const a=start({profile,day:22444,mode:2}),b=start({day:22444,mode:2,seed:55});
  assert.deepEqual(a.units,b.units);assert.equal(a.tower.max,b.tower.max);assert.equal(a.scene,b.scene);
  assert.deepEqual(a.enemies,b.enemies);assert.equal(a.limit,6);
});
test("tower purchases check affordability and cap defenses",()=>{
  const g=start();assert.equal(g.buy(1),false);g.parts=100;
  g.tower.hp=1;assert.equal(g.buy(0),true);assert.equal(g.tower.hp,71);
  for(let i=0;i<6;i++)assert.equal(g.buy(1+i%2),true);
  assert.equal(g.buy(2),false);
  g.tower.hp=0;step(g);assert.equal(g.over,"lost");
});
test("training is scoped to its hero and costs credits",()=>{
  const profile=S.profile({coins:10});
  assert.ok(S.train(profile,0));assert.equal(profile.coins,2);assert.ok(!S.train(profile,0));
  assert.equal(start({profile}).units[0].stats[0],5);
  assert.equal(start({profile,players:[1]}).units[0].stats[0],0);
});
test("the quick game reaches the finale using only movement, repairs and earned upgrades",()=>{
  const profile=S.profile(),g=start({profile,mode:3});
  g.tune(1);
  for(let tick=0;tick<18000&&!g.over;tick++){
    const p=g.units[0];
    if(g.draft)g.choose(0);
    g.step(1/60,[{x:640+175*Math.cos(g.time*1.15)-p.x,y:420+118*Math.sin(g.time*1.15)-p.y,rush:true}]);
    if(g.tower.hp<275||p.hp<p.max*.7)g.buy(0);
    if(g.parts>17)g.buy(1);
  }
  assert.equal(g.over,"win");assert.ok(profile.high[3]>0);assert.equal(profile.best,3);
  assert.ok(S.open(profile,9));assert.ok(g.kills>40);
});
