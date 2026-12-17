// Run the same controls in the browser fixture and an installed Cove frame.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

export async function reviewChecks(openView){
  const page=await openView();
  const keyboard=(typeof page.page==='function'?page.page():page).keyboard;
  const act=code=>page.locator('[data-act="'+code+'"]:visible').first().click();
  const idle=p=>p.waitForFunction(()=>!saving&&!pendingSave);
  const capture=async text=>{
    await act('add');await page.fill('#entry',text);
    await page.click('#saveQuick');await idle(page);
  };
  const block=p=>p.locator('.block').filter({hasText:'Write'}).first();
  const save=async p=>{await p.click('#saveEdit');await idle(p)};
  const history=async()=>{
    await act('workspace');await act('lastSave');await page.waitForSelector('#restore');
    return page.innerText('#dialog');
  };
  await capture('Write 16:00 30m');
  await block(page).locator('.handle').focus();
  const steps=[];
  for(const key of ['ArrowDown','ArrowDown','ArrowUp']){
    await keyboard.press(key);await idle(page);
    steps.push(await page.evaluate(()=>[document.activeElement.classList.contains('handle'),getDay(rows)[0].dur]));
  }
  await block(page).click();await page.fill('#deadline','17:00');await save(page);
  const first=await history();await act('close');
  const other=await openView();
  await block(page).click();await page.fill('#deadline','17:15');
  await block(other).click();await other.fill('#deadline','18:30');await save(other);
  await page.waitForFunction(()=>remoteChange);await page.click('#saveEdit');
  await page.waitForSelector('[data-act=useMac]');
  const conflict=await page.innerText('#dialog');
  await act('useMac');await idle(page);
  await block(page).click();await page.check('#pinned');await page.fill('#length','45');await save(page);
  const flags=await history();await act('close');
  await act('language');
  const localized=await history();await act('close');
  await capture('\u660e\u5929\u4e2d\u534811\u70b9\u534a\u5403\u5348\u996d');
  await capture('\u665a\u4e0a12\u70b9\u4f11\u606f');
  const stored=await page.evaluate(()=>rows.filter(t=>t.name!=='Write').map(t=>[t.name,t.day,t.start]));
  assert.deepEqual({steps,stored,history:first.includes('Finish by 17:00')&&first.includes('No deadline'),
    conflict:conflict.includes('Finish by 18:30')&&conflict.includes('Finish by 17:15'),
    flags:['Fixed start','Flexible start','35 min','45 min'].every(s=>flags.includes(s)),
    localized:['\u56fa\u5b9a\u5f00\u59cb','\u7075\u6d3b\u5f00\u59cb','35 \u5206\u949f','45 \u5206\u949f'].every(s=>localized.includes(s))},
    {steps:[[true,35],[true,40],[true,35]],stored:[['\u5403\u5348\u996d',1,690],['\u4f11\u606f',2,0]],
      history:true,conflict:true,flags:true,localized:true});
  console.log('Chinese midday and midnight, keyboard resize, deadline conflicts and bilingual history passed.');
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {open,errors,browser,db}=await import('./dayflow-browser.mjs');
  try{
    await reviewChecks(()=>open(1100,760));
    // Hold the first write across a paint so the browser can blur inert controls.
    const page=await open(1100,760);
    const block=page.locator('.block').filter({hasText:'Write'}).first();
    await block.locator('.handle').focus();
    await page.evaluate(()=>{
      const write=store.save;
      store.save=async change=>{
        store.save=write;
        await new Promise(resolve=>window.releaseWrite=resolve);
        return write(change);
      };
    });
    await page.keyboard.press('ArrowDown');
    await page.waitForFunction(()=>window.releaseWrite&&document.activeElement===document.body);
    await page.keyboard.press('ArrowDown');
    await page.evaluate(()=>window.releaseWrite());
    await page.waitForFunction(()=>!pendingSave&&!saving);
    assert.equal(await block.locator('.handle').getAttribute('aria-valuenow'),'55');
    assert.equal(await page.evaluate(()=>document.activeElement.matches('.handle')),true);
    console.log('Delayed saves retain the next resize and return focus to the task.');
    assert.deepEqual(errors,[]);
  }finally{await browser.close();db.close()}
}
