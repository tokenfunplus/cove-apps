import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,statSync} from "node:fs";
import {runInNewContext} from "node:vm";

const root=new URL("../versions/2.1.0/package/",import.meta.url);
const read=name=>readFileSync(new URL(name,root),"utf8");
const code=["recipes","stories","rules","cooking"].map(name=>read(name+".js")).join("\n");
const {R,K,menu,patrons,postcards,dispatches,furniture,crew,finishes}=runInNewContext(code+"\n;({R:Rules,K:Kitchen,menu,patrons,postcards,dispatches,furniture,crew,finishes})");

test("the complete app stays under the delivery budget",()=>{
  let bytes=readdirSync(root).reduce((sum,name)=>sum+statSync(new URL(name,root)).size,0);
  assert.ok(bytes<25_000_000);
  for(let file of read("index.html").matchAll(/(?:src|href)="([^"/]+)"/g))assert.ok(read(file[1]).length);
  assert.equal(JSON.parse(read("manifest.json")).app,"midnight-diner");
});
test("24 patrons, 80 recipes, 120 memories and 50 furnishings have three languages",()=>{
  assert.equal(patrons.length,24);assert.equal(crew.length,6);
  assert.equal(menu.length,8);assert.equal(menu.flat().length-8,80);
  const stories=[...postcards,...dispatches,...patrons.flatMap(p=>p.slice(2))];
  assert.equal(stories.length,120);assert.equal(new Set(stories).size,120);
  assert.equal(furniture.length*finishes.length,50);
  for(const key of [...stories,...menu.flat(),...furniture,...finishes]){
    const parts=key.split("|");assert.equal(parts.length,3,key);assert.ok(parts.every(Boolean));
  }
});
function serve(s,points,choice=0,learn=false){
  assert.ok(R.start(s,choice));assert.equal(R.start(s,1-choice),false);
  for(const guest of s.night.seats){
    if(learn)while(R.learn(s,guest.family)){}
    let level=guest.level;
    if(learn){
      let n=s.best.slice(guest.family*10,guest.family*10+10).findIndex(a=>!a);
      if(n>=0&&n<=s.recipe[guest.family])level=n;
    }
    const data=R.reward(s,guest,level,-1,points);
    assert.ok(data);assert.equal(R.reward(s,guest,level,-1,points),undefined);
  }
  assert.ok(R.finish(s));assert.equal(R.finish(s),false);
}
for(let choice=0;choice<2;choice++)test("all arcs resolve during a 30-night campaign with plan "+choice,()=>{
  const s=R.fresh();
  for(let i=0;i<30;i++)serve(s,80,choice);
  assert.ok(s.visits.every(n=>n>=3));assert.equal(R.total(s.partners),18);
  assert.equal(s.day,31);assert.notEqual(s.ending,-1);
  assert.equal(R.start(s,choice),false);
  s.ending=-1;serve(s,66);assert.equal(s.day,32);
});
for(let ending=0;ending<4;ending++)test("ending "+ending+" can be earned by play",()=>{
  const s=R.fresh();
  for(let day=1;day<=30;day++){
    if(ending===1||ending===2)R.buy(s,"expand",0);
    serve(s,ending===3?0:99,ending===1?1:0,ending===2);
    if(ending===2)for(let f=0;f<8;f++)while(R.learn(s,f)){}
  }
  assert.equal(s.ending,ending);
});
test("a round trip through local JSON preserves orders with no double payout",()=>{
  const s=R.fresh();R.start(s,0);R.reward(s,s.night.seats[0],0,-1,95);
  const resumed=JSON.parse(JSON.stringify(s));assert.equal(R.finish(resumed),false);
  assert.equal(R.reward(resumed,resumed.night.seats[0],0,-1,95),undefined);
  for(const g of resumed.night.seats.slice(1))assert.ok(R.reward(resumed,g,g.level,-1,95));
  assert.ok(R.finish(resumed));
});
test("spices are optional, buyable and only consumed on a valid order",()=>{
  const s=R.fresh();R.start(s,0);s.pantry[0]=0;
  const [guest]=s.night.seats;
  assert.equal(R.reward(s,guest,0,0,90),undefined);
  assert.ok(R.buy(s,"spice",0));assert.equal(s.pantry[0],1);
  assert.equal(R.reward(s,guest,0,0,71).stars,3);assert.equal(s.pantry[0],0);
});
test("a mysterious visitor can earn a bonus, one deal per night",()=>{
  const s=R.fresh();s.day=3;s.pantry[3]=2;
  assert.ok(R.trade(s,0));assert.equal(R.trade(s,2),false);
  R.start(s,0);
  const seats=s.night.seats;
  assert.ok(seats.at(-1).hidden);
  assert.equal(R.reward(s,seats.at(-1),0,-1,96),undefined);
  for(const g of seats)assert.equal(R.reward(s,g,0,-1,95).lucky,g.hidden);
  R.finish(s);assert.ok(R.trade(s,1));
});
test("all sets can be bought, equipped and removed without paying twice",()=>{
  const s=R.fresh();s.coins=20000;
  for(let i=0;i<50;i++)assert.ok(R.buy(s,"decor",i));
  assert.equal(R.count(s,4),10);
  const left=s.coins;
  R.buy(s,"decor",18);assert.equal(R.count(s,1),1);
  R.buy(s,"decor",18);assert.equal(R.count(s,1),0);assert.equal(s.coins,left);
  for(let i=0;i<6;i++){assert.ok(R.buy(s,"crew",i));assert.equal(R.buy(s,"crew",i),false)}
});
function autoCook(family,level,control=true){
  const m=K.create(family,level,1.18,13);
  K.input(m,0,true);
  for(let i=0;i<2400&&!m.completed;i++){
    K.step(m,1/60);
    if(!control||m.completed||m.cool>0)continue;
    const tap=lane=>{K.input(m,lane,true);K.input(m,lane,false)};
    if(family===0&&m.held!==(m.heat<K.target(m)))K.input(m,0,!m.held);
    if(family===1&&Math.abs(K.layer(m)-m.stack.at(-1))<21)tap(0);
    if(family===2&&Math.abs(m.beats[m.next]-m.time)<.06)tap(0);
    if(family===3&&Math.abs(K.cut(m)-K.knife(m))<.03)tap(0);
    if(family===4){
      if(m.held&&m.progress>=K.pour(m))K.input(m,0,false);
      else if(!m.held)K.input(m,0,true);
    }
    if(family===5)for(let j=0;j<3;j++){
      if(Math.abs(K.flip(m,j)-.74)<.04&&!m.drops[j]){tap(j);break}
    }
    if(family===6)tap(m.pattern[m.next]);
    if(family===7&&m.time-m.offset>.43)tap(K.dumpling(m));
  }
  assert.equal(m.completed,true);
  assert.equal(m.next,m.n);
  assert.ok(Number.isFinite(K.grade(m)));
  return K.grade(m);
}
for(let f=0;f<8;f++){
  test("station "+f+" supports three stars on all ten recipes",()=>{
    for(let r=0;r<10;r++)assert.ok(autoCook(f,r)>=83);
  });
  test("station "+f+" has a bounded timeout even when idle",()=>{
    for(let r=0;r<10;r++)assert.ok(autoCook(f,r,false)<83);
  });
}
