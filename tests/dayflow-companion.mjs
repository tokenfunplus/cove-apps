import assert from 'node:assert/strict';
import {open,browser,errors,db} from './dayflow-browser.mjs';

try{
  const page=await open(1100,760);
  const ev=source=>page.evaluate(source);
  const tap=act=>page.locator('[data-act="'+act+'"]:visible').first().tap();
  const idle=()=>page.waitForFunction(()=>!pendingSave&&!saving);
  await tap('workspace');await tap('links');await page.tap('#showCompanion');
  assert.deepEqual(await ev('tools.pop()'),{action:'companion'});
  await ev('delivery({...ctx,scheduleNotice:{kind:"now",id:"busy"}})');
  assert.ok(await ev('modal.open'));await tap('close');
  await ev('delivery({...ctx,scheduleNotice:{kind:"now",id:"show"}})');
  assert.equal(await ev('mode'),'now');
  await ev('commit([{...task("walk",920,30,"task"),name:"Walk"}])');await idle();
  await tap('timer:walk');await idle();await tap('extend:walk:15');await tap('apply');await idle();
  await page.clock.setFixedTime(new Date('2026-12-16T15:45:00+08:00'));await ev('tick()');
  await tap('finish:walk');await idle();
  await ev('dayBrief(true)');
  const line=await page.innerText('.timeReview');
  assert.match(line,/Planned 30 min.*15 min timed/);
  assert.match(await ev('timeReview({day:TODAY,start:900,dur:40,completedAt:Date.now()})'),/45 min estimated/);
  assert.match(await ev('timeReview({start:null,dur:40})'),/Not timed/);
  if(process.env.DAYFLOW_SHOTS)await page.screenshot({path:process.env.DAYFLOW_SHOTS+'/evening.png'});
  await tap('close');
  await ev('shortcutSheet()');await page.tap('#exampleShortcut');
  const payload=await page.inputValue('#payload');
  await page.tap('#reviewShortcut');
  await page.fill('#shortcutTitle','Short walk');await page.fill('#shortcutMinutes','12');
  await page.tap('#importTask');await idle();
  assert.equal(await ev('rows.find(t=>t.name==="Short walk").dur'),12);
  await ev('shortcutSheet()');await page.fill('#payload',payload);await page.tap('#reviewShortcut');
  await page.waitForFunction(()=>$('importNote').textContent==='Already imported');
  await tap('close');await ev('shortcutSheet()');await page.tap('#exampleShortcut');await page.tap('#reviewShortcut');
  await page.clock.setFixedTime(new Date('2026-12-16T15:51:00+08:00'));await page.tap('#importTask');
  assert.equal(await page.innerText('#expiry'),'Expired');
  assert.deepEqual(errors,[]);
  console.log('Reviewed countdown, protected drafts, measured review and Shortcut checks passed.');
}finally{await browser.close();db.close()}
