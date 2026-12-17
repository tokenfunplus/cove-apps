import assert from 'node:assert/strict';
import {open,browser,errors,db} from './dayflow-browser.mjs';

try{
  const page=await open(390,700);
  const ev=source=>page.evaluate(source);
  const fill=(id,value)=>page.fill('#'+id,value);
  const tap=act=>page.locator('[data-act="'+act+'"]:visible').first().tap();
  const idle=()=>page.waitForFunction(()=>!pendingSave&&!saving);
  const shot=async name=>{if(process.env.DAYFLOW_SHOTS)await page.screenshot({path:process.env.DAYFLOW_SHOTS+'/'+name+'.png'})};
  const set=async items=>{
    await page.evaluate(items=>{
      modal.close();preview=null;mode='now';day=TODAY;
      commit(items.map(([id,start,dur,rest])=>({id,name:id,kind:'task',day:0,start,dur,lock:false,done:false,...rest})));
    },items);await idle();
  };
  // A small delay must not push Reading past both Walk and a fixed departure.
  await set([['Team',900,45,{lock:true}],['Reading',945,25],['Walk',970,20],['Leave',1035,30,{lock:true}]]);
  for(const action of ['extend:Team:15','replan']){
    await tap(action);
    assert.deepEqual(await ev('getDay(shown()).map(t=>[t.id,t.start])'),[['Team',900],['Reading',960],['Walk',985],['Leave',1035]]);
    assert.ok(await ev('preview.plans.length>1'));
    await tap('apply');await idle();
    assert.deepEqual(await ev('getDay(rows).map(t=>t.start)'),[900,960,985,1035]);
    await tap('undo');await idle();
    assert.deepEqual(await ev('getDay(rows).map(t=>t.start)'),[900,945,970,1035]);
  }
  await set([['Walk',null,15],['Call',null,30],['Late',null,10,{by:935}],['Train',960,30,{lock:true}]]);
  await tap('workspace');await tap('planningPrefs');
  await fill('pref-gap','5');await fill('pref-travel','25');
  await fill('pref-to','16:00');await fill('pref-reserve','15');await page.check('#pref-lunch');
  await page.tap('#saveHours');await page.waitForSelector('#dialog',{state:'hidden'});
  await page.reload();await page.waitForSelector('#app:visible');
  assert.equal(await ev('hours.travel'),25);
  assert.equal(await ev('usable([],0,720,780).total'),0);
  assert.equal(await ev('gapCandidates(930,955,0).length'),0);
  await tap('workspace');await tap('planningPrefs');await fill('pref-to','19:00');await page.tap('#saveHours');
  await page.waitForSelector('#dialog',{state:'hidden'});
  assert.deepEqual(await ev('gapCandidates(930,955,0).map(t=>t.id)'),['Walk']);
  await page.waitForSelector('#notice',{state:'hidden'});await shot('gap');await tap('leaveGap:955');assert.equal(await ev('find(rows,"Walk").start'),null);
  await set([['Write',900,60],['Review',960,20],['Train',1040,30,{lock:true}]]);
  await tap('timer:Write');await idle();
  await page.clock.setFixedTime(new Date('2026-12-16T15:40:00+08:00'));await ev('tick()');
  const rev=await ev('revision');
  await tap('interrupt:Write');await fill('urgentTitle','Call');
  await page.tap('#urgentNext');await shot('interrupt');await page.tap('#backBatch');await tap('close');
  assert.equal(await ev('revision'),rev);
  await tap('interrupt:Write');await fill('urgentTitle','Call');await page.tap('#urgentNext');await page.tap('#saveBatch');await idle();
  assert.deepEqual(await ev('getDay(rows).map(t=>[title(t),t.start,t.dur])'),[['Write',900,40],['Call',940,15],['Write',960,20],['Review',985,20],['Train',1040,30]]);
  assert.equal(await ev('find(rows,"Write").measured'),10);
  assert.equal(await ev('rows.filter(t=>t.clock).length'),1);
  assert.ok(await ev('safe(rows)'));
  await tap('undo');await idle();assert.equal(await ev('currentTask()?.id'),'Write');
  assert.equal(await ev('find(rows,"Review").start'),960);
  await tap('replan');await shot('choices');
  assert.equal(await ev('preview.plans[0].stats.issues.length'),0);
  assert.equal(await ev('find(preview.plans[0].data,"Review").start'),980);
  assert.equal(await ev('preview.plans.every(p=>safe(p.data))'),true);
  await page.setViewportSize({width:1100,height:760});await shot('choices-desktop');await tap('cancel');
  await set([['Draft',930,20,{by:950}],['Train',950,30,{lock:true}]]);
  assert.equal(await ev('interruptedPlan(currentTask(),"Call",10).resume.start'),null);
  assert.equal(await ev('interruptedPlan(currentTask(),"Call",11)'),undefined);
  await set([['Read',940,30],['Call',990,20]]);
  assert.equal(await ev('interruptedPlan(currentTask(),"Interrupt",10).resume.id'),'Read');
  assert.equal(await ev('interruptedPlan(currentTask(),"Interrupt",10).result.filter(t=>!t.dur).length'),0);
  await assert.rejects(ev("store.saveHours(defaultHours,defaultHours)"));
  assert.deepEqual(errors,[]);
  console.log('Planning preferences, gap filtering, interruption, undo and ranked alternatives passed.');
}finally{await browser.close();db.close()}
