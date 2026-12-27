import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=new URL('../versions/2.1.0/package/',import.meta.url);
const code=['stories','recipes','rules','cup','cooking'].map(key=>readFileSync(new URL(key+'.js',source),'utf8')).join('\n');
const {Cup:C,Kitchen:K,Rules:R,patrons}=runInNewContext(code+'\n;({Cup,Kitchen,Rules,patrons})');

test('three distinct stations daily, all 80 plates and 24 judges are reachable',()=>{
  const families=new Set(),recipes=new Set(),guests=new Set();
  for(let day=0;day<80;day++){
    const table=new Set();
    for(let i=0;i<3;i++){
      const q=C.order(day,i);
      assert.deepEqual(q,C.order(day,i));
      assert.equal(patrons[q.id][1],q.family);
      assert.ok(Number.isInteger(q.level)&&q.level>=0&&q.level<=9);
      table.add(q.family);families.add(q.family);recipes.add(q.family*10+q.level);guests.add(q.id);
    }
    assert.equal(table.size,3);
  }
  assert.deepEqual([families.size,recipes.size,guests.size],[8,80,24]);
});
test('day rolls at midnight UTC, keeps top scores, trophies and pins, clears tickets',()=>{
  const epoch=Date.UTC(2026,12,1);
  const day=C.today(epoch-1),a=C.start(null,day);
  C.serve(a,0,100,true);C.serve(a,2,93,false);C.serve(a,1,75,false);
  const b=C.start(a,C.today(epoch));
  assert.equal(b.day,day+1);assert.equal(C.score(b),0);assert.equal(b.best,0);
  assert.equal(b.flame,-1);assert.equal(b.pins.filter(Boolean).length,2);
  assert.equal(b.medals[3],1);assert.equal(b.record,368);
});
test('one double heat per round with exact threshold, no double payouts or malformed claims',()=>{
  const a=C.start(undefined,500);
  assert.equal(C.serve(a,2,69,true).points,0);
  assert.equal(C.serve(a,2,100,false),undefined);
  assert.equal(C.retry(a),false);
  for(const bad of [NaN,100.5,-1,101,undefined,'80'])assert.equal(C.serve(a,1,bad,false),undefined);
  const b=C.start(JSON.parse(JSON.stringify(a)),500);
  assert.equal(C.serve(b,1,70,true),undefined);
  C.serve(b,1,82,false);assert.equal(C.serve(b,0,83,false).pin,true);
  assert.ok(C.complete(b));assert.equal(C.score(b),165);assert.equal(C.rank(165),1);
  assert.equal(C.retry(b),true);assert.equal(C.serve(b,2,70,true).points,140);
  C.serve(b,1,80,false);assert.equal(C.serve(b,0,83,false).pin,false);
  assert.equal(b.medals[3],1);assert.equal(b.medals[1],0);
  C.retry(b);C.serve(b,1,98,false);C.serve(b,2,80,false);C.serve(b,0,94,false);
  assert.equal(b.medals[3],1);assert.equal(b.medals[2],0);
});
test('focus can only slow a live round once, for two unscaled seconds',()=>{
  for(let family=0;family<8;family++){
    const m=K.create(family,0,1,18,true);
    assert.equal(K.focus(m),false);K.input(m,0,true);
    assert.ok(K.focus(m));assert.equal(K.focus(m),false);
    for(let i=0;i<180;i++)K.step(m,1/60);
    assert.ok(Math.abs(m.time-1.9)<1e-6);
    assert.equal(K.focus(m),false);assert.equal(m.focusLeft,0);
  }
});
test('a station tracks consecutive expert hits and resets on a miss',()=>{
  const m=K.create(6,1,1,18,true);K.input(m,0,true);
  for(let i=0;i<3;i++){
    K.step(m,.12);K.input(m,i<2?m.pattern[i]:1-m.pattern[i],true);
  }
  assert.equal(m.longest,2);assert.equal(m.chain,0);
});
test('the paired regulars accept either order and require consecutive accurate meals',()=>{
  function visit(ids,bad=-1,miss=-1){
    const s=R.fresh();R.start(s,0);
    return ids.map(i=>R.reward(s,s.night.seats[i],i===miss?1:0,-1,i===bad?56:57));
  }
  const linked=visit([1,0])[1],plain=visit([1,2,0])[2];
  assert.ok(linked.linked);assert.ok(!plain.linked);
  assert.equal(linked.xp,plain.xp+4);
  assert.ok(!visit([1,0],0)[1].linked);assert.ok(!visit([1,0],-1,1)[1].linked);
  assert.ok(visit([2,0,1])[2].linked);
});
test('an old campaign can finish the current shift without new cup fields',()=>{
  const s=R.fresh();R.start(s,1);delete s.night.relay;
  for(const g of s.night.seats)assert.ok(R.reward(s,g,g.level,-1,99));
  assert.ok(R.finish(s));assert.equal(s.day,2);
});

test('expert chains give actionable lane and beat feedback',()=>{
  const m=K.create(2,9,1.2,71,true);
  K.input(m,0,true);K.input(m,0,true);
  assert.equal(m.miss.split('|')[0],'EARLY');assert.equal(m.next,0);
  for(let i=0;i<130;i++)K.step(m,1/60);
  assert.ok(m.next>=1);
  assert.equal(m.miss.split('|')[0],'LATE');
});
test('the rotating beat grid, sushi cuts and lane order match on retry',()=>{
  for(let family=0;family<8;family++){
    const original=K.create(family,6,1,369,true),retry=K.create(family,6,1,369,true);
    assert.deepEqual(original,retry);
    assert.equal(new Set(original.cuts).size,4);
    assert.equal(new Set(original.pours).size,4);
    assert.equal(new Set(original.lanes).size,3);
    for(let i=1;i<original.beats.length;i++)assert.ok(original.beats[i]-original.beats[i-1]>.38);
  }
});
