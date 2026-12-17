import assert from 'node:assert/strict';
import {open,browser,errors,db} from './dayflow-browser.mjs';

try{
  const page=await open(390,655);
  const ev=source=>page.evaluate(source);
  const fill=(id,value)=>page.fill('#'+id,value);
  const tap=act=>page.locator('[data-act="'+act+'"]:visible').first().tap();
  const idle=()=>page.waitForFunction(()=>!pendingSave&&!saving);
  const start=async items=>{
    await page.evaluate(items=>{
      modal.close();preview=null;mode='now';day=TODAY;
      commit(items.map(([id,start,dur,rest])=>({id,name:id,kind:'task',day:0,start,dur,lock:false,done:false,...rest})));
    },items);
    await idle();
  };
  const edit=id=>page.evaluate(id=>editor(find(rows,id)),id);
  const at=async value=>{
    await page.clock.setFixedTime(new Date('2026-12-'+value+':00+08:00'));await ev('tick()');
  };
  const save=async()=>{await page.tap('#saveEdit');await idle()};
  await start([['Deadline',960,20,{by:1000}]]);
  await edit('Deadline');await fill('deadline','');await save();
  await page.reload();await page.waitForSelector('#app:visible');await edit('Deadline');
  assert.equal(await page.inputValue('#deadline'),'');
  await tap('close');
  const trip={trip:'Dinner',lock:true};
  await start([['Prepare',925,15,trip],['Travel',940,35,trip],['Dinner',975,60,trip]]);
  await edit('Dinner');await fill('start','16:00');await save();
  await page.tap('#allTrip');await idle();
  assert.deepEqual(await ev('getDay(rows).map(t=>t.start)'),[910,925,960]);
  await tap('undo');await idle();await tap('focus');await tap('skip:Prepare');await idle();
  await edit('Dinner');await fill('start','16:30');await save();await page.tap('#allTrip');await idle();
  assert.equal(await ev('find(rows,"Prepare").start'),null);
  assert.equal(await ev('find(rows,"Prepare").trip'),undefined);
  assert.equal(await ev('find(rows,"Travel").start'),955);
  await start([['Meeting',900,60,{lock:true}],['Walk',960,30]]);
  await tap('focus');await tap('add');await fill('entry','15');await page.press('#entry','Enter');
  assert.equal(await ev('preview?.pick.dur'),75);await tap('cancel');
  await tap('timer:Meeting');await idle();await at('16T15:35');
  await tap('timer:Meeting');await idle();await at('16T16:05');
  assert.equal(await page.innerText('#dialState'),'Paused');
  assert.equal(await page.locator('.overrun').count(),0);
  await tap('timer:Meeting');await idle();
  const before=await ev('revision');
  await tap('finish:Meeting');
  assert.equal(await ev('revision'),before);
  await page.tap('#dialog [data-act=catchUp]');await at('16T16:20');await tap('apply');
  assert.equal(await ev('revision'),before);
  assert.equal(await ev('preview.pick.dur'),80);
  await tap('apply');await idle();
  assert.equal(await ev('find(rows,"Walk").start'),980);
  assert.equal(await ev('find(rows,"Meeting").lateMinutes'),20);
  await tap('undo');await idle();await tap('finish:Meeting');await tap('finishOnly:Meeting');await idle();
  assert.equal(await ev('find(rows,"Walk").start'),960);
  await at('16T23:59');await tap('add');await fill('entry','Today Send 09:00 20m');
  await at('17T00:02');await page.tap('#saveQuick');
  assert.equal(await ev('modal.open'),true);
  await page.tap('#saveQuick');await idle();
  assert.equal(await ev("rows.find(t=>t.name==='Send').day"),1);
  await tap('add');await fill('entry','Offline draft');
  await ev('ctx.connected=false;delivery(ctx)');await page.tap('#saveQuick');
  await ev('ctx.connected=true;delivery(ctx)');await page.waitForFunction(()=>!checkingFailed);
  assert.equal(await page.inputValue('#entry'),'Offline draft');
  await tap('close');
  await page.waitForFunction(()=>!checking);
  const latency=await ev(`(async()=>{
    const rev=revision;
    const item={...task('Wake',null,15,'task',false,false,TODAY),name:'Wake'};
    const update=DayflowStore.prepare(rows,[...rows,item],rev);
    await store.save(update);
    // Simulate a suspended poll and a cached version hint.
    token=await store.version();
    const start=performance.now();
    delivery({...ctx,scheduleNotice:{kind:'refresh',id:'from-phone'}});
    while(revision===rev&&performance.now()-start<2000)await new Promise(r=>setTimeout(r,10));
    return find(rows,'Wake')?Math.round(performance.now()-start):Infinity;
  })()`);
  assert.ok(latency<2000);
  console.log('Host hint to visible schedule in browser fixture (ms)',latency);
  assert.deepEqual(errors,[]);
  console.log('Deadline, trip, timer, stale proposal, midnight and disconnected draft checks passed.');
}finally{await browser.close();db.close()}
