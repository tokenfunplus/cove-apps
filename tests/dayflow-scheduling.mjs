// Phase 13. Drive the public controls and check the same SQLite data after reload.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

export async function schedulingChecks({openView,reopen,setTime}){
  let page=await openView(1100,760);
  const act=code=>page.locator('[data-act="'+code+'"]:visible').first().click();
  const idle=()=>page.waitForFunction(()=>!pendingSave&&!saving);
  const reload=async()=>{page=await reopen(page);await page.waitForSelector('#app:visible')};
  const capture=async(text,details=false)=>{
    await act('add');await page.fill('#entry',text);
    if(details)await act('details');
    else{await page.click('#saveQuick');await idle()}
  };
  const undo=async()=>{await act('undo');await idle()};
  const timer=async()=>{await page.locator('.stage [data-act^="timer:"]').click();await idle()};
  const readTimer=()=>page.evaluate(()=>activeTimer()?.clock);
  const agenda=()=>page.evaluate(()=>getDay(rows).map(t=>[t.name,t.start,t.dur]));
  await capture('Read 15:15 20m');
  await capture('Call at 3:05 pm 20m',true);
  assert.equal(await page.inputValue('#name'),'Call');
  assert.equal(await page.inputValue('#start'),'15:05');
  await page.click('#saveEdit');await act('compare');
  const rev=await page.evaluate(()=>revision);
  for(const minutes of [15,15,45,15,0,0]){
    const code='preset:'+minutes;
    await act(code);
    assert.equal(await page.getAttribute('.presets [aria-pressed=true]','data-act'),code);
    assert.deepEqual(await page.evaluate(()=>[preview.pick.dur,shown().find(t=>t.name==='Read').start,revision]),
      [20+minutes,925+minutes,rev]);
  }
  await act('apply');await idle();
  assert.deepEqual(await agenda(),[['Call',905,20],['Read',925,20]]);
  await undo();await undo();
  assert.deepEqual(await agenda(),[]);
  await capture('Call by 5:05 pm 20m');
  await page.locator('[data-fit]').first().click();
  assert.equal(await page.inputValue('#deadline'),'17:05');
  await act('close');
  console.log('Complete clocks, deadlines, draft presets, saved durations and undo passed.');

  await capture('Read 15:00 60m');await act('focus');await timer();
  await setTime(page,new Date('2026-12-16T15:40:00+08:00'));
  await page.evaluate(()=>tick());
  const started=await readTimer();
  assert.ok(started.at);
  const collision=async()=>{
    await capture('Call 15:40 10m',true);await page.click('#saveEdit');
    assert.match(await page.innerText('#error'),/timer/);
    assert.equal(await page.inputValue('#name'),'Call');
    assert.equal(await page.isVisible('#interruptInstead'),true);
  };
  await collision();await act('close');
  assert.deepEqual(await readTimer(),started);
  await timer();
  const paused=await readTimer();
  assert.deepEqual([paused.at,paused.left,paused.elapsed],[null,1200,600000]);
  await reload();await act('focus');await collision();
  assert.deepEqual(await readTimer(),paused);
  await page.click('#interruptInstead');
  assert.equal(await page.inputValue('#urgentTitle'),'Call');
  assert.equal(await page.inputValue('#urgentMinutes'),'10');
  await page.click('#urgentNext');await page.click('#saveBatch');await idle();
  const split=()=>page.evaluate(()=>getDay(rows).map(t=>[t.name,t.start,t.dur,t.measured||0,!!t.clock]));
  const expected=[['Read',900,40,10,false],['Call',940,10,0,true],['Read',950,20,0,false]];
  assert.deepEqual(await split(),expected);
  await undo();assert.deepEqual(await readTimer(),paused);
  await act('redo');await idle();await reload();assert.deepEqual(await split(),expected);
  await act('workspace');await act('lastSave');await page.click('#restore');await idle();
  assert.deepEqual(await readTimer(),paused);
  await act('focus');await page.locator('.stage [data-act^="finish:"]').click();await idle();
  assert.equal(await page.evaluate(()=>getDay(rows)[0].measured),10);
  console.log('Protected running and paused work, explicit interruption, reload and history passed.');

  await act('today');
  await capture('Call tomorrow 16:00 20m');await act('today');
  await capture('Daily read 16:00 20m',true);await page.click('#repeat + .choice');await page.click('.choiceBox [data-value="daily"]');
  await page.click('#saveEdit');await idle();await act('next');
  const second=await openView(320,640);
  await second.locator('#dock [data-act=today]').click();
  await second.locator('[data-act=next]:visible').first().click();
  const check=async clash=>{
    const version=await page.evaluate(()=>revision);
    await second.waitForFunction(v=>revision===v,version);
    for(const p of [page,second]){
      const state=await p.evaluate(()=>rows.filter(t=>t.name==='Daily read'&&t.day===1)
        .map(t=>[t.start,t.conflict??null,!!t.exception]));
      assert.deepEqual(state,[clash?[null,960,false]:[960,null,false]]);
      assert.equal((await p.innerText('#list')).includes('Clash at 16:00'),clash);
    }
  };
  await check(true);
  await page.locator('.block').filter({hasText:'Call'}).first().click();
  await page.click('#edit [data-act^="delete:"]');await idle();
  await check(false);await undo();await check(true);
  await act('redo');await idle();await check(false);
  await reload();await act('next');await check(false);
  await page.locator('.block').filter({hasText:'Daily read'}).first().click();
  await page.fill('#start','16:30');await page.click('#saveEdit');await idle();
  await capture('Another item 17:00 15m');
  await reload();await act('next');
  assert.deepEqual(await agenda(),[['Daily read',990,20],['Another item',1020,15]]);
  await page.locator('.block').filter({hasText:'Daily read'}).first().click();
  await page.click('#edit [data-act^="delete:"]');await idle();await reload();await act('next');
  assert.deepEqual(await agenda(),[['Another item',1020,15]]);
  console.log('Independent views, repeat conflict recovery, undo, redo, exceptions and cancellations passed.');
  // The same series must keep its original occurrence keys through a split.
  const save=async()=>{await page.click('#saveEdit');await idle()};
  const edit=name=>page.locator('.block').filter({hasText:name}).first().click();
  const choice=async(field,value)=>{
    await page.click('#'+field+' + .choice');await page.click('.choiceBox [data-value="'+value+'"]');
  };
  await act('next');await edit('Daily read');await page.fill('#start','18:00');await save();
  await act('today');await edit('Daily read');await choice('scope','future');
  await page.fill('#name','Study');await save();
  const checkTomorrow=async()=>{
    const version=await page.evaluate(()=>revision);
    await second.waitForFunction(v=>revision===v,version);
    assert.deepEqual(await second.evaluate(()=>getDay(rows,1).map(t=>t.name)),['Another item']);
  };
  await checkTomorrow();await undo();await checkTomorrow();await act('redo');await idle();
  await reload();await act('next');await checkTomorrow();
  assert.deepEqual(await agenda(),[['Another item',1020,15]]);
  await act('next');assert.deepEqual(await agenda(),[['Daily read',1080,20]]);
  await act('next');assert.deepEqual(await agenda(),[['Study',960,20]]);
  console.log('Series edits preserve cancellations and rescheduled exceptions across devices.');

  await act('today');await capture('Call at 3:40 p.m. for 15 min by 3:55 p.m.',true);
  assert.equal(await page.inputValue('#name'),'Call');
  assert.equal(await page.inputValue('#start'),'15:40');
  assert.equal(await page.inputValue('#deadline'),'15:55');
  await save();await act('focus');await page.locator('.stage [data-act^="skip:"]').click();await idle();
  await act('today');await page.locator('.todo').filter({hasText:'Call'}).first().click();
  await page.fill('#name','Call back');await save();await reload();
  assert.deepEqual(await page.evaluate(()=>rows.filter(t=>t.name==='Call back').map(t=>[t.start,t.by,t.dated])),[[null,955,true]]);
  await page.locator('.todo').filter({hasText:'Call back'}).first().click();
  assert.equal(await page.inputValue('#deadline'),'15:55');
  await page.check('#scheduled');await page.fill('#start','15:45');await page.click('#saveEdit');
  assert.match(await page.innerText('#error'),/deadline/);await act('close');
  await capture('Write tomorrow from 3 to 5 pm');
  await reload();await act('next');
  assert.deepEqual(await agenda(),[['Write',900,120],['Another item',1020,15]]);
  console.log('Dotted clocks, time ranges and retained inbox deadlines passed.');

  await page.locator('.todo').filter({hasText:'Call back'}).first().click();
  await page.fill('#name','Call after review');
  const revBefore=await page.evaluate(()=>revision);
  await second.waitForFunction(v=>revision===v,revBefore);
  await second.locator('#dock [data-act=add]').click();
  await second.fill('#entry','Follow up 5m');await second.click('#saveQuick');
  await second.waitForFunction(v=>revision>v,revBefore);
  await page.waitForFunction(()=>remoteChange);await page.click('#saveEdit');
  await act('keepCopies');await idle();await reload();
  assert.deepEqual(await page.evaluate(()=>rows.filter(t=>t.name==='Call after review')
    .map(t=>[t.day,t.start,t.by,t.dated])),[[0,null,955,true]]);
  console.log('Conflict recovery retains the deadline and original day of an inbox copy.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {open,errors,browser,db}=await import('./dayflow-browser.mjs');
  try{
    await schedulingChecks({
      openView:(w,h)=>open(w,h,null,'en-US',w<600?'panel':'page'),
      reopen:async p=>{await p.reload();return p},
      setTime:(p,t)=>p.clock.setFixedTime(t)
    });
    assert.deepEqual(errors,[]);
  }finally{await browser.close();db.close()}
}
