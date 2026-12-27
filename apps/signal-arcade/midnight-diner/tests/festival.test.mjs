import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const folder=new URL('../versions/2.1.0/package/',import.meta.url);
const code=['stories','recipes','rules','pier','hotline','festival'].map(name=>readFileSync(new URL(name+'.js',folder),'utf8')).join('\n');
const {P,R,H,F}=runInNewContext(code+'\n;({P:Pier,R:Rules,H:Rush,F:Festival})');
function fresh(day=1){
  const s=R.fresh();s.day=day;P.restore(s);P.enter(s);return s;
}
function start(s){
  P.preflight(s);R.start(s,0);P.enter(s);
  return s.night;
}
function serve(s,g,points=100,spice=-1,sig=false,batch=false){
  return P.receipt(s,g,R.reward(s,g,g.level,spice,points),spice,sig,batch);
}

test('v1 saves survive a midshift reload and init cannot stack bonuses',()=>{
  const s=R.fresh();
  R.start(s,1);R.reward(s,s.night.seats[0],0,-1,100);
  P.restore(s);P.enter(s);
  const prev=JSON.stringify(s);
  P.restore(s);P.enter(s);
  assert.equal(JSON.stringify(s),prev);
  for(const g of s.night.seats.slice(1))serve(s,g);
  assert.ok(s.night.result.earned>0);
  assert.ok(R.finish(s));
});
test('all 53,100 unordered mixes have bounded stats and stable identifiers',()=>{
  assert.equal(P.food.length,60);assert.equal(P.seasonings.length,30);
  const families=new Set();
  let count=0,found=0;
  for(let a=0;a<60;a++)for(let b=a+1;b<60;b++)for(let z=0;z<30;z++){
    const r=P.cook(a,b,z);
    assert.equal(r.id,P.cook(b,a,z).id);
    assert.ok(r.level>=0&&r.level<=9&&r.family>=0&&r.family<=7);
    assert.ok(r.taste.every(v=>v>=0&&v<=100));
    if(r.secret>=0){assert.equal(r.grade,r.secret>=9?4:3);found++}
    families.add(r.family);count++;
  }
  assert.equal(count,53100);assert.equal(found,12);assert.equal(families.size,8);
  assert.equal(P.cook(60,0,1),null);assert.equal(P.cook(1,1,2),null);
});
test('seasons gate specials, all twelve secrets persist, no repeat ink',()=>{
  const s=fresh();
  assert.ok(!P.publish(s,P.cook(4,52,27),100));
  const ink=s.research;
  for(const day of [9,16,24]){s.day=day;P.enter(s)}
  for(const [a,b,z] of P.myth){
    const r=P.cook(a,b,z);
    assert.equal(P.publish(s,r,56),false);
    assert.equal(P.publish(s,r,98),true);
    assert.equal(P.publish(s,r,60),true);
    assert.equal(P.house(s).id,r.id);
    assert.equal(s.pier.book[r.id],98);
  }
  assert.equal(s.research,ink+48);assert.equal(s.pier.finds.length,12);
  for(let i=1;i<58;i++)for(let j=0;j<4;j++)P.publish(s,P.cook(i,59,j),92);
  assert.equal(Object.keys(s.pier.book).length,160);
  for(const id of s.pier.finds)assert.ok(s.pier.book[id]);
});
test('the signature is consumable once and failed cursed servings cost fame',()=>{
  const s=fresh();s.fame=12;
  P.publish(s,P.cook(10,48,2),92);
  const n=start(s);serve(s,n.seats[0],0,-1,true);
  assert.equal(s.fame,9);assert.equal(P.house(s),null);
  const result=serve(s,n.seats[1],100,-1,true);assert.equal(result.events.length,1);
  assert.equal(P.house(s),null);
});
test('hire before leveling, staff and building caps are enforced',()=>{
  const s=fresh();
  assert.equal(P.improve(s,0),false);assert.equal(P.improve(s,6),false);
  s.coins=10000;
  for(let i=0;i<6;i++){
    assert.equal(R.buy(s,'crew',i),true);
    assert.ok(P.improve(s,i)&&P.improve(s,i));
    assert.equal(P.improve(s,i),false);
  }
  assert.ok(P.improve(s,6)&&P.improve(s,6)&&P.improve(s,6));
  assert.equal(P.improve(s,6),false);
  assert.ok(start(s).seats[0].patience>=4);
});
test('Volt, Jelly and Ronin have distinct timeout events',()=>{
  for(const id of [4,18,9]){
    const s=fresh(),n=start(s),g=n.seats[2];
    const stock=R.total(s.pantry);
    Object.assign(g,{id,patience:1,steals:1});
    serve(s,n.seats[0]);
    if(id===4)assert.ok(n.outage);
    if(id===18)assert.equal(R.total(s.pantry),stock-1);
    if(id===9)assert.equal(n.lost,1);
    serve(s,n.seats[1]);
    assert.equal(n.lost,1);assert.ok(g.left);
    assert.ok(R.finish(s));
  }
});
test('perfect chili gift, triple order, patient customers, critic and contract',()=>{
  const s=fresh(),n=start(s);
  const stars=s.pantry[3];
  serve(s,n.seats[0],100,0);assert.equal(s.pantry[3],stars+1);
  n.seats[1].id=3;serve(s,n.seats[1]);
  assert.ok(n.seats[2].patience>0);
  n.seats[2].id=23;serve(s,n.seats[2]);assert.equal(n.critics,1);
  assert.ok(n.result.bonus);assert.equal(s.pier.contracts,1);
  assert.equal(H.make([{id:5,family:2}],1).lanes[0].steps,6);
});
test('batch protection and shift settlement are idempotent',()=>{
  const s=fresh(),n=start(s);
  for(const g of n.seats){g.id=9;g.patience=0}
  for(const g of n.seats)serve(s,g,100,-1,false,true);
  assert.equal(n.lost,0);
  const prev=JSON.stringify(s);P.cashOut(s);
  assert.equal(JSON.stringify(s),prev);
});
test('service cannot get stuck in idle, helper, locked alarm or slow motion',()=>{
  for(let seed=0;seed<28;seed++){
    const o=H.make([{id:4,family:5},{id:5,family:2},{id:7,family:7}],seed,{outage:true});
    H.step(o,.05);assert.equal(o.t,0);o.active=true;
    assert.ok(H.slow(o));assert.equal(H.slow(o),false);
    for(let i=0;i<36;i++)H.step(o,1/60);
    if(seed%2===0){assert.ok(H.helper(o));assert.equal(H.helper(o),false)}
    for(let i=0;i<2500;i++)H.step(o,1/60);
    assert.equal(o.orders.length,3);assert.ok(o.completed);
    assert.ok(o.lanes.every(q=>H.grade(q)<57));assert.equal(H.press(o,0),false);
  }
});
test('all eight station families, variable speeds, fire and fuse can be mastered',()=>{
  for(let seed=0;seed<24;seed++){
    const guests=[0,1,2].map(i=>({id:(i+seed)%8,family:(i+seed)%8}));
    const o=H.make(guests,seed,{outage:seed%3===0});o.active=true;
    for(let j=0;j<1500&&!o.completed;j++){
      H.step(o,1/60);
      for(const q of o.lanes){
        if(q.fire||q.light||q.progress>=H.target(q))H.press(o,q.i);
      }
    }
    assert.ok(o.completed);assert.equal(o.orders.length,3);
    for(const q of o.lanes)assert.equal(H.grade(q),100);
    assert.equal(o.peak,R.total(o.lanes.map(q=>q.steps)));
  }
});
test('each route resolves once and the league injury follows the same guest',()=>{
  F.scripts.forEach(([day,,,,choices,end])=>{
    for(const [j] of choices.entries()){
      const s=fresh(day),a=F.scene(s,{injured:1});
      if(day===2)assert.equal(a.id,3);
      assert.equal(F.choose(s,j,{injured:1}),true);
      assert.equal(F.choose(s,j),false);
      s.day=end;assert.ok(F.scene(s).reply);
      assert.equal(F.scene(s).id,a.id);
      assert.ok(F.choose(s,0));assert.equal(F.scene(s),undefined);
      assert.equal(s.pier.epilogues[0][2],j);
      if(day===2&&j===2)assert.equal(P.target(s,0),439);
    }
  });
});
test('four seasonal rivals reward strong service once, then reset for the next year',()=>{
  for(const quality of [10,96]){
    const s=fresh();
    for(let i=1;i<=30;i++){
      P.enter(s);if(F.scene(s))assert.ok(F.choose(s,0));
      const n=start(s);
      for(const g of n.seats)serve(s,g,quality,-1,false,true);
      assert.equal(n.result.end,P.dates.includes(i));
      assert.ok(R.finish(s));
    }
    assert.ok(s.ending>=0);assert.equal(s.pier.races,30);
    assert.equal(s.pier.epilogues.length,5);
    assert.equal(R.total(s.pier.ribbons),quality===96?4:0);
    s.ending=-1;start(s);assert.equal(R.total(s.pier.scores),0);
    assert.equal(R.total(s.pier.ribbons),quality===96?4:0);
  }
});
