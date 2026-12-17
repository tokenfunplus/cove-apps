// Use the synthetic busy interval from the local test bridge. No real calendar access.
import assert from 'node:assert/strict';
import {browser,open,db,choose,errors} from './dayflow-browser.mjs';

try{
  const page=await open(1100,760);
  const act=code=>page.locator('[data-act="'+code+'"]:visible').first().click();
  const idle=()=>page.waitForFunction(()=>!pendingSave&&!saving);
  const agenda=()=>page.evaluate(()=>getDay(rows).map(t=>[t.name,t.start,t.dur]));
  const refresh=async()=>{
    await act('workspace');await act('reviewNative');await page.click('#readBusy');
    await page.click('#applyBusy');await idle();
  };
  await act('add');await page.fill('#entry','Study 01:15 20m');await act('details');
  await choose(page,'#repeat','daily');await page.click('#saveEdit');await idle();await act('next');
  const split=[['Busy',60,15],['Study',75,20],['Busy',95,25]];
  await refresh();assert.deepEqual(await agenda(),split);
  await act('undo');await idle();assert.deepEqual(await agenda(),[split[1]]);
  await act('redo');await idle();await refresh();
  await page.reload();await act('next');assert.deepEqual(await agenda(),split);
  await page.locator('.block').filter({hasText:'Study'}).first().click();
  await page.click('#edit [data-act^="delete:"]');await idle();
  assert.deepEqual(await agenda(),[['Busy',60,60]]);
  await act('undo');await idle();assert.deepEqual(await agenda(),split);
  assert.deepEqual(errors,[]);
  console.log('Calendar import keeps scheduled repeats and fills gaps after deletion and undo.');
}finally{await browser.close();db.close()}

