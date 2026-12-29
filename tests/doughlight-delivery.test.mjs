// SDK boundary simulation, backed by in-memory SQLite. No extension or real device access.
import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

async function setup(t) {
  const db = new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const receipts=[];
  let breakFirst=true;
  const source=new URL('../apps/cove/doughlight/versions/1.0.0/package/',import.meta.url);
  const placeholder={addEventListener(){}};
  const cove={
    ready:new Promise(()=>{}),
    supports:key=>['ui.acceptBrowserSelection','camera.capture','media.put'].includes(key),
    sql:{
      query:async(sql,params=[])=>db.prepare(sql).all(...params),
      execute:async(sql,params=[])=>db.prepare(sql).run(...params),
    },
    ui:{acceptBrowserSelection:async id=>{
      const row=db.prepare('SELECT body FROM bakery WHERE id=?').get('clip-'+id);
      assert.ok(row);
      receipts.push(id);
      if(breakFirst){breakFirst=false;throw Error('Lost acknowledgement')}
    }}
  };
  const box=vm.createContext({document:{...placeholder,querySelector:()=>placeholder},window:{cove},cove,TextEncoder,crypto,structuredClone});
  for(const name of ['words','dough','recipes','bakery']){
    vm.runInContext(await readFile(new URL(name+'.js',source),'utf8'),box);
  }
  const run=src=>vm.runInContext(src,box);
  for(const step of run('migrations'))for(const stmt of step)db.exec(stmt.sql);
  return {db,receipts,run,box};
}
test('A repeated browser delivery is saved once, before acknowledgement',async t=>{
  const {db,receipts,run,box}=await setup(t);
  box.selection={format:'cove.browser-selection/1',id:'test-selection',text:'Farm loaf\nBread flour 300 g\nWater 200 g\n<script>alert(0)</script>',domain:'example.invalid',url:'https://example.invalid/bread'};
  await run("receive({surface:'page',browserSelection:selection})");
  assert.equal(receipts.length,0);
  const receive=()=>run("receive({surface:'panel',browserSelection:selection})");
  await Promise.all([receive(),receive()]);
  assert.equal(db.prepare("SELECT count(*) AS n FROM bakery").get().n,0);
  assert.equal(run('pending.length'),1);
  assert.match(run('esc(pending[0].text)'),/&lt;script&gt;/);
  await run('resolveClip(pending[0],true)');
  assert.equal(run('retryAck.size'),1);
  await receive();
  assert.equal(run('retryAck.size'),0);
  await receive();
  const entries=db.prepare("SELECT body FROM bakery WHERE kind='clip'").all();
  assert.equal(entries.length,1);
  assert.equal(receipts.length,2);
  assert.deepEqual(JSON.parse(entries[0].body),{text:box.selection.text,source:box.selection.url});
  assert.equal(run('pending.length'),0);
});
test('A discarded browser selection leaves a receipt only, including after redelivery',async t=>{
  const {db,run,box}=await setup(t);
  box.selection={format:'cove.browser-selection/1',id:'discard',text:'PRIVATE',domain:'example.invalid'};
  const deliver="receive({surface:'panel',browserSelection:selection})";
  await run(deliver);
  await run('resolveClip(pending[0],false)');
  await run(deliver);
  const row=db.prepare('SELECT * FROM bakery').get();
  assert.equal(row.kind,'receipt');
  assert.equal(row.body,'{}');
  assert.equal(run('pending.length'),0);
  assert.equal(run('ctx.browserSelection'),undefined);
});
test('A disconnected or read-only phone cannot store a record',async t=>{
  const {run}=await setup(t);
  for(const state of ['connected:true,phoneCanEdit:false','connected:false,phoneCanEdit:true']){
    run('ctx={phone:true,'+state+'}');
    assert.equal(run('!!supportsCamera()'),false);
    await assert.rejects(run("storeRow('bake',newPlan(breads()[0],Date.now()))"),/readonly/);
  }
  run('ctx={phone:true,connected:true,phoneCanEdit:true}');
  assert.ok(run('supportsCamera()'));
  const row=await run("storeRow('bake',newPlan(breads()[0],Date.now()))");
  assert.equal(row.rev,1);
  run('ctx.phoneCanEdit=false');
  await assert.rejects(run("storeRow('bake',newPlan(breads()[0],Date.now()))"),/readonly/);
});
test('Concurrent edits are detected. Chat snapshots exclude notes, source, photo IDs and URLs',async t=>{
  const {run}=await setup(t);
  await run("storeRow('bake',{...newPlan({...breads()[0],source:'private-origin'},Date.now()),notes:'private-notes',photo:'private-image'})");
  await run("rows('bake').then(([r])=>globalThis.original=r)");
  await run("storeRow('bake',original)");
  await assert.rejects(run("storeRow('bake',original)"),/conflict/);
  const result=await run('items()');
  assert.ok(result.items[0].content.includes('Rosemary'));
  assert.ok(!JSON.stringify(result).includes('private-'));
});

test('The open bake wins over 30 newer entries, even with a long method',async t=>{
  const {run}=await setup(t);
  await run(`(async()=>{
    const r=breads()[0];r.id='private-loaf';r.name='Opening day';
    r.steps=Array.from({length:24},(_,i)=>({kind:'rise',name:'Step '+i,min:30,how:'x'.repeat(800)}));
    const first=await storeRow('bake',newPlan(r,Date.now()));
    selectPlan(first);
    for(let i=0;i<30;i++)await storeRow('bake',newPlan(breads()[1],Date.now()));
  })()`);
  await run('let pickerReads=0; const query=cove.sql.query; cove.sql.query=(...args)=>{pickerReads++;return query(...args)}');
  const result = await run('items()');
  assert.ok(await run('pickerReads')<=5,'Read a 24-entry shortlist in bounded groups');
  const entry=result.items[0],record=JSON.parse(entry.content);
  assert.equal(entry.label,'Opening day');
  assert.match(entry.detail,/Formula and times only/);
  assert.equal(record.compact,true);
  assert.match(record.summary,/Water 320 g/);
  assert.match(record.summary,/First step starts \(Step 0\)/);
  assert.doesNotMatch(record.summary,/Put in the oven/);
  assert.equal(record.recipe.steps.length,24);
  assert.ok(record.recipe.steps.every(s=>!s.how));
  assert.equal(record.localTimes.length,25);
  assert.equal(record.recipe.ingredients[0].g,400);
  assert.ok(Buffer.byteLength(JSON.stringify(result))<60000);
  assert.ok(Buffer.byteLength(JSON.stringify(entry))<15000);
});
test('Two distinct handoffs in one panel replace the trial. Retries cannot revert it',async t=>{
  const {run,box}=await setup(t);
  const item=run('chatItem(newPlan(breads()[0],Date.now()))');
  const trial=async(id,flour)=>{
    box.delivery={id,snapshot:{items:[item]},text:JSON.stringify({version:1,index:0,flour})};
    await run("receive({surface:'panel',handoff:delivery})");
    return run("amount(handoff,'flour')");
  };
  assert.equal(await trial(41,350),350);
  assert.equal(await trial(42,420),420);
  assert.equal(await trial(41,350),420);
  assert.equal(await trial(43,-1),420);
});


test('The four summary editions use displayed weights and separate the first step, oven and finish',async t=>{
  const {run,box}=await setup(t);
  const initial=run('newPlan(scaled(breads()[0],280),+new Date(2027,0,10,9))');
  box.batchTest=initial;
  const expectations={
    en:['Saturday','Sunday','Start mixing','Put in the oven','Take out of the oven','Water'],
    zh:['\u5468\u516d','\u5468\u65e5','\u5f00\u59cb\u548c\u9762','\u5165\u7089','\u51fa\u7089','\u6c34'],
    ja:['\u571f\u66dc\u65e5','\u65e5\u66dc\u65e5','\u751f\u5730\u3092\u6df7\u305c\u59cb\u3081\u308b','\u30aa\u30fc\u30d6\u30f3\u306b\u5165\u308c\u308b','\u713c\u304d\u4e0a\u304c\u308a','\u6c34'],
    ko:['\ud1a0\uc694\uc77c','\uc77c\uc694\uc77c','\ubc18\uc8fd \uc2dc\uc791','\uc624\ube10\uc5d0 \ub123\uae30','\uc624\ube10\uc5d0\uc11c \uaebc\ub0b4\uae30','\ubb3c']
  };
  for(const [locale,[sat,sun,first,oven,out,water]] of Object.entries(expectations)){
    box.locale=locale;
    const item=run('lang=locale;chatItem(batchTest)');
    assert.ok(item.content.startsWith('{"summary":'));
    const {summary,weights,localTimes,recipe,version,milestones}=JSON.parse(item.content);
    assert.equal(version,1);
    assert.deepEqual(milestones,{[first]:sat+' 19:40',[oven]:sun+' 08:35',[out]:sun+' 09:00'});
    for(const key of [first,oven,out])assert.ok(summary.includes(key));
    assert.match(summary,/280 g.*224 g.*19:40.*08:35.*09:00/);
    for(const value of [water+' 224 g','280 g','1.4 g','542.5 g'])assert.ok(weights.includes(value),value);
    assert.ok(summary.indexOf(first)<summary.indexOf(oven));
    for(const [i,key] of [[0,first],[-2,oven],[-1,out]])assert.ok(item.detail.includes(key+' · '+localTimes.at(i)));
    assert.equal(recipe.ingredients[1].g,224);
    for(let j=0;j<12;j++){
      box.j=j;
      const sample=run('chatItem(newPlan(breads()[j],batchTest.target))');
      const parsed=JSON.parse(sample.content);
      for(const {name,g} of parsed.recipe.ingredients)assert.ok(parsed.weights.includes(name+' '+g+' g'),name);
      assert.ok(parsed.summary.includes(Object.keys(parsed.milestones)[0]));
      if(parsed.recipe.steps[0].name!==recipe.steps[0].name)assert.ok(parsed.summary.includes(parsed.recipe.steps[0].name));
      assert.ok(Buffer.byteLength(JSON.stringify(sample))<15000);
    }
  }
});
test('Milk stays milk. Manual changes and revised schedules are reflected, excluding private fields',async t=>{
  const {run}=await setup(t);
  const milk=JSON.parse(run('chatItem(newPlan(breads()[1],Date.now())).content'));
  assert.match(milk.summary,/Whole milk 215 g/);
  assert.doesNotMatch(milk.summary,/Water/);
  const sample=JSON.parse(run(`(()=>{
    const r=scaled(breads()[0],390,72);
    r.source='private-site';
    const p=newPlan(r,+new Date(2027,0,10,9));
    p.logs=[{note:'private-note',photo:'private-url',temp:22,height:2,mark:1,step:0}];
    const now=p.target-800*MIN;
    const b=transition(p,'start',now);
    return chatItem(transition(b,'extend',now+10*MIN,15)).content;
  })()`));
  assert.match(sample.weights,/Water 280\.8 g.*Liquid 280\.8 g \(72% of flour\)/);
  assert.match(sample.summary,/Water 280\.8 g.*19:40.*08:50.*09:15/);
  assert.doesNotMatch(JSON.stringify(sample),/private-|253\.5 g/);
});
test('An earlier version 1 snapshot still parses and transfers without a summary',async t=>{
  const {run,box}=await setup(t);
  const item=run('chatItem(newPlan(scaled(breads()[0],280),Date.now()))');
  const {summary,weights,milestones,...legacy}=JSON.parse(item.content);
  assert.ok(summary);
  box.old={...item,content:JSON.stringify(legacy)};
  assert.equal(run("amount(parseCard(old).recipe,'flour')"),280);
  await run("receive({surface:'panel',handoff:{id:3,snapshot:{items:[old]},text:JSON.stringify({version:1,index:0,flour:350})}})");
  assert.equal(run("amount(handoff,'water')"),280);
});
test('Long ingredient lists retain every row and keep the header brief',async t=>{
  const {run}=await setup(t);
  const item=run(`(()=>{
    const r=breads()[0];
    r.id='user-formula';
    for(let i=9;i<24;i++)r.ingredients.push({name:'Ingredient '+i+' '+ 'w'.repeat(61),kind:'other',g:1});
    return chatItem(newPlan(r,Date.now()));
  })()`);
  const record=JSON.parse(item.content);
  assert.ok(record.summary.length<550);
  assert.match(record.summary,/Water 320 g/);
  assert.equal(record.recipe.ingredients.length,24);
  assert.ok(Buffer.byteLength(JSON.stringify(item))<15000);
});
