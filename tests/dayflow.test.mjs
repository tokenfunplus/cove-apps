import test from 'node:test';
import assert from 'node:assert/strict';
import {runInThisContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
const folder=new URL('../apps/cove/dayflow/versions/0.1.7/package/',import.meta.url);
const local=path=>runInThisContext('((module)=>{'+readFileSync(new URL(path,folder),'utf8')+'\nreturn module.exports})({})',{filename:path});
const store=local('./repository.js');
const P=local('./planning.js');

function fixture(t){
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const execute=list=>{
    db.exec('BEGIN');
    try{
      for(const {sql,params} of list)db.prepare(sql).run(...params);
      db.exec('COMMIT');
    }catch(error){db.exec('ROLLBACK');throw error}
  };
  const sdk={
    migrate:steps=>steps.forEach(execute),
    transaction:async list=>execute(list),
    query:async(sql,params)=>db.prepare(sql).all(...params),
    dataVersion:async()=>String(db.prepare('SELECT total_changes() AS n').get().n)
  };
  const mac=store.connect(sdk,true),phone=store.connect(sdk,false);
  mac.migrate();
  return {mac,phone,db};
}
const meeting={id:'m',name:'Team meeting',day:0,start:900,dur:60,lock:true};
const walk={id:'w',day:0,start:960,dur:40};
const tasks=[meeting,walk,{id:'b',day:0,start:1000,dur:30},{id:'l',day:0,start:1080,dur:60,lock:true}];

test('desktop and phone share immutable migration history',()=>{
  const startup=JSON.parse(readFileSync(new URL('cove-startup.json',folder)));
  assert.deepEqual(startup.steps,store.steps);
  const manifest=JSON.parse(readFileSync(new URL('manifest.json',folder)));
  assert.equal(manifest.views.inline,'inline.html');
  for(const source of ['index.html','daily.js','repository.js','sync.js','sharing.js','tools.js','inline.js']){
    assert.doesNotMatch(readFileSync(new URL(source,folder),'utf8'),/\blocalStorage\b|\bfetch\s*\(|\bindexedDB\b|<form/);
  }
});

test('only one competing transaction wins, including across a stale parent',async t=>{
  const {mac,phone}=fixture(t);
  const first=store.prepare([],tasks,0),second=store.prepare([],[walk],0);
  await mac.save(first);
  await assert.rejects(phone.save(second));
  assert.equal(await phone.status(second),'conflict');
  await assert.rejects(mac.save(store.prepare(tasks,[],5)));
  assert.equal((await phone.load(0)).rows.length,4);
  assert.equal(await phone.revision(),1);
});

test('lost acknowledgement is checked by operation, never applied twice',async t=>{
  const {mac,phone}=fixture(t);
  const change=store.prepare([],tasks,0);
  assert.equal(await mac.status(change),'missing');
  await phone.save(change);
  const next=P.cascade({...meeting,dur:105},tasks);
  await mac.save(store.prepare(tasks,next.data,1));
  assert.equal(await phone.status(change),'saved');
  await assert.rejects(phone.save(change));
  assert.equal(await mac.revision(),2);
  assert.equal(next.space,5);
  assert.equal((await phone.load(0)).rows.find(t=>t.id==='w').start,1005);
});

test('a failed task update rolls back the receipt and native alert projection',async t=>{
  const {mac,db}=fixture(t);
  const change=store.prepare([],tasks,0);
  change.batch.push({sql:'INSERT INTO entries(id) VALUES(?)',params:['invalid']});
  await assert.rejects(mac.save(change));
  assert.equal(await mac.status(change),'missing');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM schedule_slots').get().n,0);
});

test('a moved, completed or deleted task invalidates its approved alert',async t=>{
  const {mac,phone,db}=fixture(t);
  const alerts=()=>db.prepare('SELECT slot FROM schedule_slots ORDER BY id').all().map(t=>t.slot);
  await mac.save(store.prepare([],[meeting,walk],0));
  assert.deepEqual(alerts(),['2026-12-16T15:00','2026-12-16T16:00']);
  const after=[{...meeting,done:true},{...walk,day:1}];
  await phone.save(store.prepare([meeting,walk],after,1));
  assert.deepEqual(alerts(),['2026-12-17T16:00']);
  await mac.save(store.prepare(after,[],2));
  assert.deepEqual(alerts(),[]);
});

test('date paging includes all tasks and no unrelated write records',async t=>{
  const {mac,phone}=fixture(t);
  let data=[];
  for(let i=0;i<8;i++){
    const next=[...data,...Array.from({length:22},(_,j)=>({...walk,id:'p'+i+'-'+j,day:i<4?0:90}))];
    await phone.save(store.prepare(data,next,i));data=next;
  }
  assert.equal((await mac.load(0)).rows.length,176);
  assert.equal(store.prepare(data,data,8).batch.length,1);
  assert.throws(()=>store.prepare(data,[],8),RangeError);
});

test('the 75 minute trial gives the reference shortfall without moving a fixed start',()=>{
  const result=P.cascade({...meeting,dur:135},tasks);
  assert.equal(result.short,25);
  assert.equal(result.bound.start,1080);
  assert.equal(P.budget(tasks,930,1080).longest,50);
  for(const [id,start,dur,free] of [['b',1230,30,5],['w',1230,40,15],['w',960,15,0]]){
    const trial=P.cascade(result.pick,tasks.map(t=>t.id===id?{...t,start,dur}:t));
    assert.equal(P.budget(P.sortedDay(trial.data,0),930,1080).total,free);
  }
});
test('virtual occurrences persist as exceptions only',async t=>{
  const {mac}=fixture(t);
  const rule={rule:true,id:'r',from:0,days:[3,5],template:{start:700,dur:30}};
  const data=P.materialize([rule],0);
  await mac.save(store.prepare([],data,0));
  assert.equal((await mac.load(0)).rows.length,1);
  const removed=P.remove(structuredClone(data),data[1],false);
  await mac.save(store.prepare(data,removed,1));
  const next=P.materialize((await mac.load(0)).rows,0);
  assert.equal(P.sortedDay(next,0).length,0);
  assert.equal(P.sortedDay(P.materialize(next,2),2).length,1);
});

test('busy intervals merge without leaking event metadata',()=>{
  assert.deepEqual(P.mergeIntervals([[33,40],[0,25],[24,35],[70,85]]),[[0,40],[70,85]]);
  assert.throws(()=>P.mergeIntervals([[10,1500]]));
  assert.throws(()=>P.mergeIntervals([[80,10]]));
});
test('recent estimates require three completed samples and use the median',()=>{
  const samples=[20,40,100,5].map((dur,i)=>({done:true,name:'Test',dur,completedAt:i+1}));
  assert.equal(P.estimate(samples.slice(0,2),'test'),undefined);
  assert.deepEqual(P.estimate(samples,' test '),{minutes:30,samples:4});
});
test('Shortcut payload expires, uses strict fields, and is claimed once across devices',async t=>{
  const {mac,phone}=fixture(t),now=Date.now();
  const payload={format:'dayflow.capture/1',title:'Review',minutes:10,id:store.uid(),created:new Date(now).toISOString()};
  const raw=JSON.stringify(payload);
  assert.equal(P.shortcut(raw,now).minutes,10);
  assert.throws(()=>P.shortcut(raw,now+300000));
  assert.throws(()=>P.shortcut(JSON.stringify({...payload,extra:true}),now));
  const op='shortcut-'+payload.id;
  await mac.save(store.prepare([],[meeting],0,op));
  assert.equal(await phone.received(op),true);
  await assert.rejects(phone.save(store.prepare([meeting],[meeting,walk],1,op)));
  assert.equal(await mac.revision(),1);
});

test('history can recover the previous revision after a restart and remains bounded',async t=>{
  const {mac,phone,db}=fixture(t);
  let data=[];
  for(let i=0;i<16;i++){
    const next=[{...walk,dur:30+i}];
    await mac.save(store.prepare(data,next,i));data=next;
  }
  const state=await phone.load(0);
  const previous=await phone.previous(state.rows,state.rev);
  assert.equal(previous[0].dur,44);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM history').get().n,12);
});

test('an imported busy interval stays occupied after an overlapping task leaves',()=>{
  const rows=[{id:'calendar0',day:0,availability:[[900,1040]]},{...walk}];
  P.refreshBusy(rows,0);
  assert.deepEqual(P.budget(P.sortedDay(rows,0),900,1040).slots,[]);
  rows.splice(1,1);
  P.refreshBusy(rows,0);
  assert.equal(rows.filter(t=>t.busy).length,1);
  assert.equal(P.budget(P.sortedDay(rows,0),900,1040).total,0);
});


test('a deadline can reorder flexible tasks but cannot move fixed or completed work',()=>{
  const base=[
    {id:'call',start:900,dur:45,day:0,lock:true},
    {id:'walk',start:945,dur:40,day:0},
    {id:'submit',start:985,dur:15,day:0,by:1000},
    {id:'fixed',start:1020,dur:30,day:0,lock:true},
    {id:'done',start:1050,dur:10,day:0,done:true}
  ];
  const proposal=P.cascade({...base[0],dur:75},base);
  assert.equal(proposal.late.id,'submit');
  assert.equal(proposal.short,30);
  const best=P.fitToday(base,proposal);
  assert.deepEqual(best.data.map(t=>t.start),[900,1060,985,1020,1050]);
  assert.equal(base[1].start,945);
  assert.equal(P.fitToday(base,P.cascade({...base[0],dur:95},base)),undefined);
});


test('old migrations keep tasks, appearance and incremental changes across devices',async t=>{
  const db=new DatabaseSync(':memory:');
  t.after(()=>db.close());
  for(const step of store.steps.slice(0,3))for(const {sql} of step)db.exec(sql);
  db.prepare('INSERT INTO entries VALUES(?,?,?)').run(meeting.id,0,JSON.stringify(meeting));
  const log=[];
  const sdk={
    migrate:steps=>steps.slice(3).forEach(step=>step.forEach(({sql})=>db.exec(sql))),
    transaction:async batch=>batch.forEach(({sql,params})=>db.prepare(sql).run(...params)),
    query:async(sql,params)=>{log.push(sql);return db.prepare(sql).all(...params)}
  };
  const client=store.connect(sdk,false);
  await client.migrate();
  await client.remember('appearance',{zh:true});
  assert.deepEqual(await client.preference('appearance'),{zh:true});
  const initial=await client.load(0);
  assert.deepEqual(initial.rows,[meeting]);
  await client.save(store.prepare([meeting],[walk],0));
  log.length=0;
  const delta=await client.update(0,initial.rows,0,1);
  assert.deepEqual(delta.rows,[walk]);
  assert.equal(log.some(s=>s.includes('day BETWEEN')),false);
  db.exec('DELETE FROM history');
  assert.deepEqual((await client.update(0,initial.rows,0,1)).rows,[walk]);
});

test('intent parsing keeps ambiguous requests editable',()=>{
  const meeting=P.intent('\u660e\u5929\u4e0b\u5348\u4e09\u70b9\u5f00\u4f1a\u4e00\u4e2a\u534a\u5c0f\u65f6',0);
  assert.deepEqual([meeting.day,meeting.start,meeting.dur],[1,900,90]);
  assert.equal(P.intent('Review by 5pm 15m',0).by,1020);
  const repeat=P.intent('\u6bcf\u5468\u4e00\u4e09\u4e94\u665a\u4e0a\u8dd1\u6b65',0);
  assert.deepEqual(repeat.repeat,[1,3,5]);
  assert.equal(repeat.start,null);
  assert.equal(P.intent('Dinner 19:00 travel 35m',0).travel,35);
  assert.equal(P.intent('Find 30m for reading',0).findGap,true);
  assert.equal(P.intent('Meeting delayed by 20 minutes',0).delay,20);
  assert.equal(P.intent('Task tomorrow at 3pm 20m',0).start,900);
  assert.equal(P.intent('Task tomorrow 28:75',0).start,null);
});

test('a long history stays out of routine refreshes but remains searchable',async t=>{
  const {mac,db}=fixture(t);
  const insert=db.prepare("INSERT INTO entries VALUES(?,?,?)");
  for(let i=0;i<2000;i++){
    const event={...walk,id:'archive-'+i,day:-60-i,done:true};
    insert.run(event.id,event.day,JSON.stringify(event));
  }
  for(const task of [{...meeting,day:-60,clock:{at:42,left:300}},{...walk,day:-80,start:null}]){
    insert.run(task.id,task.day,JSON.stringify(task));
  }
  const recent=await mac.load(0,-45);
  assert.equal(recent.rows.length,2);
  assert.equal((await mac.load(0)).rows.length,2002);
  await mac.save(store.prepare(recent.rows,[...recent.rows,{...walk,id:'new'}],0));
  assert.equal((await mac.update(0,recent.rows,0,1,-45)).rows.length,3);
  assert.equal((await mac.load(0)).rows.length,2003);
});

test('three measured tasks take priority over untimed history and exclude split fragments',()=>{
  const sample=(measured,extra={})=>({name:'Walk',dur:60,done:true,completedAt:10,measured,...extra});
  assert.deepEqual(P.estimate([sample(5),sample(10),sample(20),sample(1,{split:true}),sample(1,{resumedFrom:'other'}),sample()],'Walk'),
    {samples:3,minutes:10,timed:true});
});

test('English capture consumes the complete 12-hour time and preserves a separate deadline',()=>{
  for(let hour=1;hour<=12;hour++)for(const minute of ['00','01','05','12','15','30','59']){
    for(const suffix of ['am',' pm',' AM','PM']){
      const input='Call tomorrow at '+hour+':'+minute+suffix+' 10m';
      const expected=(hour%12+(/pm/i.test(suffix)?12:0))*60+Number(minute);
      const t=P.intent(input,0);
      if(expected+10>1440){assert.equal(t.start,null);continue}
      assert.deepEqual([t.name,t.day,t.start,t.dur],['Call',1,expected,10],input);
    }
  }
  const due=P.intent('Call by 5:05 pm 20m',0);
  assert.deepEqual([due.name,due.start,due.by,due.dur],['Call',null,1025,20]);
  const both=P.intent('Lunch at 12:15 PM by 1:10pm 30m',0);
  assert.deepEqual([both.name,both.start,both.by],['Lunch',735,790]);
  for(const raw of ['Call 13:05pm','Call 3:70 pm','Call 3:5 pm','Call 3: 05 pm','Call 3 :05 pm','Call by 5: 05 pm','Call 00:05 am','Call 3pm 4pm','Call by 3pm by 4pm']){
    const t=P.intent(raw,0);
    assert.equal(t.uncertain,true,raw);assert.equal(t.start,null,raw);
    assert.equal(t.name,raw);
  }
});

test('an unrelated cascade stops at both running and paused work',()=>{
  for(const at of [1234,null]){
    const timer={...walk,clock:{left:1200,at,elapsed:10000}};
    const pick={...meeting,dur:75};
    const proposal=P.cascade(pick,[meeting,timer]);
    assert.equal(proposal.bound.id,timer.id);
    assert.equal(proposal.short,15);
    assert.deepEqual(proposal.chain,[]);
    assert.deepEqual(proposal.data[1],timer);
    assert.equal(P.cascade({...timer,dur:55},[meeting,timer]).short,0);
    assert.equal(store.isStored({...timer,virtual:true}),true);
  }
});

test('competing repeats use the same slot priority after a SQL reorder',()=>{
  const a={id:'a',rule:true,from:0,days:[3],template:{start:960,dur:30}};
  const b={...a,id:'b'};
  const starts=data=>P.materialize(data,0).filter(t=>t.series).map(t=>[t.series,t.start]);
  assert.deepEqual(starts([b,a]),[['a',960],['b',null]]);
  assert.deepEqual(starts([a,b]),starts([b,a]));
  const paused={id:'ad0',series:'a',occurrence:0,day:0,virtual:true,start:970,dur:25,clock:{at:null,left:600}};
  const cancelled={id:'ad7',series:'a',occurrence:7,cancelled:true};
  const earlier={id:'ad-7',series:'a',occurrence:-7};
  const ended=P.endSeries([structuredClone(a),paused,cancelled],earlier);
  assert.ok(ended.includes(paused)&&ended.includes(cancelled));
});

test('dotted clock, deadline and range inputs are parsed without residual words',()=>{
  for(const [raw,start,dur,by] of [
    ['Call at 3:05 p.m. for 30 min',905,30],
    ['Call at 12:05 A.M. by 12:30 p.m.',5,30,750],
    ['Call by 3:05 p.m. 20m',null,20,905],
    ['Call from 3 to 5 pm',900,120],
    ['Call from 11:30 a.m. to 1 pm',690,90],
    ['Call 15:05 to 16:20',905,75],
    ['Call from 3:05 to 5:10 p.m.',905,125],
    ['Call at 3:05 pm for 30 min',905,30]
  ]){
    const t=P.intent(raw,0);
    assert.deepEqual([t.name,t.start,t.dur,t.by],['Call',start,dur,by],raw);
  }
  for(const raw of ['Call from 5 to 3 pm','Call from 3 to 5','Call from 11 to 1 pm','Call from 3 to 5 pm 15m','Call from 3 to 5 pm for 20 minutes','Call 3:05 pm for 1 hour 30 minutes','Call at 3:05 p.','Call at 13:00 p.m.','Call from 23:00 to 01:00']){
    const t=P.intent(raw,0);
    assert.deepEqual([t.start,t.uncertain,t.name],[null,true,raw],raw);
  }
});


test('multiple rule changes respect older saves, original dates and cancellation keys',async t=>{
  const {mac,phone}=fixture(t);
  const rule=(id,from,start)=>({id,from,rule:true,days:[0,1,2,3,4,5,6],template:{start,dur:20}});
  const original=rule('a',0,900);
  const rows=[original,
    {id:'ad3',series:'a',occurrence:3,day:6,start:1100,dur:20,virtual:true,exception:true},
    {id:'ad4',series:'a',occurrence:4,cancelled:true},
    {id:'ad5',series:'a',occurrence:5,day:5,start:900,dur:20,virtual:true,done:true}];
  await mac.save(store.prepare([],rows,0));
  const replace=(before,series,occurrence,id,start)=>{
    const after=P.endSeries(structuredClone(before),{series,occurrence});
    after.push({...rule(id,occurrence,start),family:P.familyOf(before,series)});
    return after;
  };
  const split=replace(rows,'a',1,'b',940);
  const again=replace(split,'b',2,'c',980);
  const earlier=replace(again,'b',1,'d',1020);
  assert.equal(earlier.find(t=>t.id==='a').until,1);
  await mac.save(store.prepare(rows,earlier,1));
  const reloaded=(await phone.load(0)).rows.reverse();
  const starts=d=>P.sortedDay(P.prepareDay(reloaded,d),d).map(t=>t.start);
  assert.deepEqual([0,1,2,3,4,5,6].map(starts),[[900],[1020],[1020],[],[],[900],[1020,1100]]);
});

test('calendar import protects previously scheduled slots only',()=>{
  const rule={rule:true,id:'r',from:0,days:[3],template:{start:630,dur:20}};
  const other={...rule,id:'a',template:{start:650,dur:10}};
  const snapshot={id:'calendar0',day:0,availability:[[600,680]],reserved:[{family:'r',start:630,dur:20}]};
  const rows=P.prepareDay([snapshot,rule,other],0);
  assert.deepEqual(P.sortedDay(rows,0).map(t=>[t.start,t.dur]),[[600,30],[630,20],[650,30]]);
  assert.equal(rows.find(t=>t.series==='a').start,null);
  const changed=P.prepareDay([snapshot,{...rule,id:'new',family:'r',template:{start:640,dur:20}}],0);
  assert.equal(changed.find(t=>t.series==='new').start,null);
  const renamed=P.prepareDay([snapshot,{...rule,id:'new',family:'r'}],0);
  assert.equal(renamed.find(t=>t.series==='new').start,630);
});


test('Chinese midday, midnight and deadlines resolve against the intended calendar date',()=>{
  for(const [input,day,start] of [
    ['\u4e2d\u534811\u70b9\u534a',0,690],['\u4e2d\u5348\u5341\u4e00\u70b9\u4e09\u5341\u5206',0,690],['\u4e2d\u5348\u5341\u4e00\u70b9\u4e00\u523b',0,675],
    ['\u4eca\u665a12\u70b9',1,0],['\u660e\u665a12\u70b9\u534a',2,30],['\u4eca\u665a11\u70b9',0,1380],['\u660e\u5929\u4e2d\u5348\u5341\u4e00\u70b9',1,660],['\u4e2d\u5348\u5341\u4e8c\u70b9\u534a',0,750],
    ['\u4e2d\u53481\u70b9',0,780],['\u660e\u5929\u4e2d\u534811:30',1,690],['\u4e0b\u53483\u70b9',0,900],
    ['\u665a\u4e0a\u5341\u4e00\u70b9',0,1380],['\u665a\u4e0a12\u70b9',1,0],['\u660e\u5929\u665a\u4e0a\u5341\u4e8c\u70b9\u534a',2,30],
    ['\u51cc\u6668\u5341\u4e8c\u70b9',0,0],['2026-12-31 \u665a\u4e0a12\u70b9',16,0]
  ]){
    const t=P.intent(input+'\u7528\u9910',0);
    assert.deepEqual([t.day,t.start,t.name],[day,start,'\u7528\u9910'],input);
  }
  assert.equal(P.intent('\u4e2d\u534811\u70b9\u534a\u524d\u63d0\u4ea4',0).by,690);
  assert.equal(P.intent('\u665a\u4e0a12\u70b9\u4f11\u606f',0,3).day,4);
  for(const input of ['\u4e2d\u53489\u70b9\u7528\u9910','\u4e0a\u534812\u70b9\u5f00\u4f1a','\u4e2d\u534811\u70b930\u5206\u949f\u5403\u996d','\u4e2d\u534811\u70b9\u516d\u5341\u5206\u7528\u9910','\u665a\u4e0a12\u70b9\u524d\u63d0\u4ea4','\u4e2d\u534811:75\u5403\u996d','\u4e2d\u534811\u70b9\u52301\u70b9\u7528\u9910']){
    const t=P.intent(input,0);
    assert.deepEqual([t.name,t.start,t.uncertain],[input,null,true],input);
  }
});
