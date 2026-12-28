// Browser regression checks for the three surfaces with a deterministic SDK fixture.
// Run node tests/clean-copy-surfaces.mjs with CHROME_PATH set to a local Chrome executable.
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';

const base=new URL('../apps/cove/clean-copy/versions/1.2.1/package/',import.meta.url);
const Clean=vm.runInThisContext('(() => {\n'+readFileSync(new URL('clean.js',base),'utf8')+'\nreturn Clean;\n})()');
const executablePath=process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser=await chromium.launch({executablePath,headless:true});
const db=new DatabaseSync(':memory:');
try {
  const {steps}=JSON.parse(readFileSync(new URL('cove-startup.json',base),'utf8'));
  for(const {sql} of steps.flat())db.exec(sql);
  const errors=[];
  const p=await browser.newPage({viewport:{width:320,height:670},reducedMotion:'reduce',offline:true});
  p.setDefaultTimeout(4000);
  p.on('pageerror',error=>errors.push(error.name));
  await p.exposeFunction('queryCopies',(sql,args=[])=>db.prepare(sql).all(...args));
  await p.exposeFunction('writeCopies',(sql,args=[])=>db.prepare(sql).run(...args));
  await p.addInitScript(()=>{
    const state={surface:'panel',readOnly:false};
    const calls={bodies:[],ack:[],action:[],height:[]};
    window.calls=calls;
    window.cove={
      ready:Promise.resolve(), supports:()=>true,
      sql:{
        migrate:async()=>{},
        query:(sql,args)=>window.queryCopies(sql,args),
        execute:async(sql,args)=>{
          const result=await window.writeCopies(sql,args);
          if(sql.includes('INTO copies'))calls.bodies.push(args);
          return result;
        }
      },
      actions:{register:name=>calls.action.push(name)},
      files:{open:async()=>null,save:async()=>({downloaded:false})},
      chat:{addToDraft:async()=>{throw Error('Declined')}},
      ui:{
        onContextChange:fn=>{window.receiveMock=fn},
        getContext:()=>state,
        acceptBrowserSelection:async id=>calls.ack.push(id),
        setInlineHeight:async n=>calls.height.push(n),
        openPanelWithDraft:async raw=>{calls.handoff=JSON.parse(raw)}
      }
    };
  });
  await p.goto(new URL('index.html',base).href);
  await p.waitForFunction(()=>!!window.receiveMock);
  const val=id=>p.inputValue('#'+id);
  const selectChoice=async(selector,value)=>{
    const label=await p.locator(selector+' option[value="'+value+'"]').textContent()
    await p.locator(selector+' + .cv-choice').click()
    await p.getByRole('option',{name:label,exact:true}).click()
    assert.equal(await p.inputValue(selector),value)
  }
  const click=id=>p.click('#'+id);
  const expected='Meet me at the garden gate.\n\n• North entrance\n• Bring a ticket';
  assert.deepEqual(await p.evaluate(()=>window.calls.action),['copies.list']);
  for(const [width,height] of [[280,610],[320,660],[480,690],[840,720],[1440,810]]){
    await p.setViewportSize({width,height});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await p.evaluate(()=>document.querySelector('#source').clientHeight>=document.querySelector('#source').scrollHeight),true);
  }
  await p.setViewportSize({width:320,height:700});
  await click('go');
  assert.equal(await val('result'),expected);
  await click('draft');
  assert.match(await p.innerText('#status'),/permissions/);
  assert.equal(await val('result'),expected);
  await click('export');
  assert.match(await p.innerText('#status'),/Canceled/);
  await click('save');
  assert.equal(await p.isChecked('#pair'),false);
  await click('confirmSave');
  await p.locator('#storing').waitFor({state:'hidden'});
  assert.deepEqual(await p.evaluate(()=>window.calls.bodies[0].slice(2)),[null,2,0]);
  await click('reviewTab');
  await p.keyboard.press('ArrowRight');
  await click('stop');
  await click('resultTab');
  assert.match(await val('result'),/gar-\nden/);
  await click('reviewTab');
  await click('join');
  await click('resultTab');
  assert.equal(await val('result'),expected);
  const selection={surface:'panel',browserSelection:{format:'cove.browser-selection/1',id:'d1',text:'The winding\nriver.'}};
  await p.evaluate(ctx=>window.receiveMock(ctx),selection);
  assert.equal(await val('source'),'The winding\nriver.');
  await p.fill('#source','A new\nvalue.');
  await p.evaluate(ctx=>window.receiveMock(ctx),selection);
  assert.equal(await val('source'),'A new\nvalue.');
  assert.deepEqual(await p.evaluate(()=>window.calls.ack),['d1']);
  await p.evaluate(()=>window.receiveMock({surface:'panel',suggestedText:{origin:'passage',text:'Keep this one.'}}));
  await click('take');
  await p.keyboard.press('Escape');
  assert.equal(await val('source'),'A new\nvalue.');
  await click('skip');
  await click('rules');
  await p.uncheck('#lines');
  await p.keyboard.press('Escape');
  await click('rules');
  assert.equal(await p.isChecked('#lines'),true);
  await p.keyboard.press('Escape');
  await p.fill('#source',('some text '.repeat(23)+'at the pier.\n').repeat(100));
  await click('go');
  await click('save');
  assert.equal(await p.isDisabled('#confirmSave'),true);
  await p.keyboard.press('Escape');
  await click('draft');
  assert.match(await p.innerText('#status'),/16 KiB/);
  // Exercise the bulk paste shortcut independently of browser typing behavior.
  await p.evaluate(()=>{
    const clipboardData=new DataTransfer();
    clipboardData.setData('text/plain','some text\n'.repeat(2300));
    document.dispatchEvent(new ClipboardEvent('paste',{clipboardData,cancelable:true}));
  });
  await click('proceed');
  assert.equal((await val('source')).length,23000);
  await click('go');
  assert.equal(await val('result'),'some text '.repeat(2299)+'some text\n');
  // Navigate and review two distant uncertain words. The first decision is
  // held on-screen until the user advances or changes the filter.
  const many='line\n'.repeat(1800)+'An astron-\nomical discovery.\n\n'+'more text\n'.repeat(2400)+'New phyto-\nplankton.';
  await p.evaluate(body=>{
    const field=document.querySelector('#source');
    field.value=body;
    field.dispatchEvent(new Event('input'));
    document.documentElement.dataset.coveTheme='dark';
  },many);
  await click('jumpPending');
  assert.equal(await p.innerText('#pendingCount'),'2');
  assert.equal(await p.getAttribute('#pendingEdits','aria-pressed'),'true');
  assert.match(await p.innerText('#position'),/Line 1801/);
  assert.match(await p.innerText('#context'),/discovery/);
  await click('join');
  assert.equal(await p.innerText('#pendingCount'),'1');
  assert.equal(await p.innerText('#afterLine'),'astronomical');
  await click('go');
  assert.match(await p.innerText('#position'),/Line 4204/);
  await click('hyphen');
  assert.equal(await p.innerText('#pendingCount'),'0');
  await click('pickedEdits');
  await click('prev');
  assert.equal(await p.innerText('#afterLine'),'astronomical');
  await click('undoDecision');
  assert.equal(await p.innerText('#afterLine'),'astron-omical');
  assert.equal(await p.innerText('#pendingCount'),'1');
  await click('pendingEdits');
  await click('join');
  await click('pickedEdits');
  await p.keyboard.press('ArrowRight');
  await click('focus');
  await click('lang');
  assert.match(await p.innerText('#position'),/4204/);
  for(const [width,height] of [[280,610],[320,660],[840,720],[1440,810]]){
    await p.setViewportSize({width,height});
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  }
  await p.setViewportSize({width:320,height:670});
  await click('lang');
  await click('position');
  const where=await p.evaluate(()=>{
    const field=document.querySelector('#source');
    return [field.scrollTop,field.value.slice(field.selectionStart,field.selectionEnd)];
  });
  assert.ok(where[0]>1000);
  assert.equal(where[1],'New phyto-\nplankton.');
  await p.keyboard.press('Escape');
  assert.equal(await p.getAttribute('#focus','aria-pressed'),'false');
  await p.evaluate(()=>{const f=document.querySelector('#source');f.focus();f.setSelectionRange(0,0)});
  await p.keyboard.insertText('An additional heading.\n');
  await click('rules');
  await p.uncheck('#words');
  await click('apply');
  await click('rules');
  await p.check('#words');
  await click('apply');
  await click('reviewTab');
  assert.equal(await p.innerText('#pickedCount'),'2');
  assert.equal(await p.innerText('#pendingCount'),'0');
  await click('resultTab');
  assert.ok((await val('result')).includes('astronomical discovery.'));
  assert.ok((await val('result')).endsWith('phyto-plankton.'));
  // All four jobs are available directly, including when the panel is narrow.
  const modes=['modePdf','modeList','modeTranscript','modeRedact'];
  for(const id of modes)assert.equal(await p.isVisible('#'+id),true);
  await click('modeList');
  assert.equal(await val('result'),'Lemons\nOlive oil\nMint');
  await click('example');
  assert.equal(await p.locator('#examples button').count(),3);
  await p.click('#examples [data-example="1"]');
  assert.equal(await val('listSplit'),'cells');
  assert.match(await val('result'),/^1\. April Park\n2\. Chris Chen/);
  await p.fill('#source','Tea, lime, lime;Towels,tea');
  await selectChoice('#listOrder','desc');
  assert.match(await p.innerText('#summary'),/2 duplicates/);
  await click('example');
  await p.click('#examples [data-example="0"]');
  assert.equal(await p.isVisible('#confirm'),true);
  await p.keyboard.press('Escape');
  await click('go');
  assert.equal(await val('result'),'1. Towels\n2. Tea\n3. lime');
  await click('modeTranscript');
  await click('example');
  await p.click('#examples [data-example="1"]');
  assert.equal(await p.isChecked('#cues'),true);
  assert.equal(await val('result'),'At dawn, the tide turns.\nThe boats come home.');
  await p.fill('#source','[00:01] Lee: We need\n[00:03] Lee: water.\n[00:05] Kim: How much?');
  assert.equal(await val('result'),'Lee: We need water.\nKim: How much?');
  await selectChoice('#speakers','drop');
  assert.equal(await val('result'),'We need\nwater.\nHow much?');
  await click('modeList');
  assert.equal(await p.isVisible('#resultView'),true);
  assert.equal(await val('result'),'1. Towels\n2. Tea\n3. lime');
  await click('modePdf');
  assert.equal(await val('source'),'An additional heading.\n'+many);
  await click('reviewTab');
  assert.equal(await p.innerText('#pickedCount'),'2');
  await click('modeRedact');
  await p.evaluate(()=>{
    window.sent=[];
    cove.files.save=async({text})=>{window.sent.push(text);return {downloaded:true}};
    cove.chat.addToDraft=async text=>window.sent.push(text);
    document.execCommand=op=>{
      if(op!=='copy')return false;
      const f=document.activeElement;
      window.sent.push(f.value.slice(f.selectionStart,f.selectionEnd));
      return true;
    };
  });
  const privateText='Meet Abe at Pier 2. Email abe@example.org or call +44 7700 900123. ID: AA-101.';
  await p.fill('#source',privateText);
  await click('nextMatch');
  assert.equal(await p.evaluate(()=>{const f=document.querySelector('#source');return f.value.slice(f.selectionStart,f.selectionEnd)}),'abe@example.org');
  await p.evaluate(()=>document.querySelector('#source').setSelectionRange(5,8));
  await click('maskSelection');
  assert.equal(await val('literals'),'Abe');
  await p.focus('#literals');
  await p.keyboard.press('End');
  await p.keyboard.press('Enter');
  await p.keyboard.insertText('Pier 2');
  await click('resultTab');
  const redacted='Meet [private] at [private]. Email [email] or call [phone]. ID: [ID].';
  assert.equal(await val('result'),redacted);
  for(const key of ['go','draft','save','export'])assert.equal(await p.isDisabled('#'+key),true);
  await p.keyboard.press('Control+Enter');
  assert.deepEqual(await p.evaluate(()=>window.sent),[]);
  await p.check('#confirmRedaction');
  for(const key of ['go','draft','export'])await click(key);
  assert.deepEqual(await p.evaluate(()=>window.sent),[redacted,redacted,redacted]);
  await click('save');
  assert.equal(await p.isHidden('#pairRow'),true);
  await p.evaluate(()=>document.querySelector('#pair').checked=true);
  await click('confirmSave');
  await p.locator('#storing').waitFor({state:'hidden'});
  assert.deepEqual(await p.evaluate(()=>window.calls.bodies.at(-1).slice(1)),[redacted,null,0,1]);
  await click('modeTranscript');
  assert.equal(await val('speakers'),'drop');
  await click('modeRedact');
  assert.equal(await p.isChecked('#confirmRedaction'),false);
  assert.equal(await val('result'),redacted);
  await click('sourceTab');
  await selectChoice('#redactionStyle','blocks');
  assert.equal((await val('result')).includes('[email]'),false);
  await p.fill('#source','No automatic matches.');
  assert.equal(await p.isDisabled('#resultTab'),true);
  assert.equal(await p.isDisabled('#go'),true);
  assert.equal(await val('result'),'');
  await p.fill('#literals','No automatic matches');
  await click('go');
  assert.equal(await val('result'),'████.');
  await p.check('#confirmRedaction');
  await click('lang');
  assert.equal(await p.isDisabled('#draft'),true);
  await click('sourceTab');
  await p.fill('#source','New text after review.');
  assert.equal(await p.isDisabled('#resultTab'),true);
  for(const [width,height] of [[280,610],[320,660],[515,710],[860,720],[1366,768]]){
    await p.setViewportSize({width,height});
    for(const id of modes){
      await click(id);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    }
  }
  assert.deepEqual(await p.evaluate(()=>window.sent),[redacted,redacted,redacted]);
  assert.equal(await p.evaluate(()=>JSON.stringify(window.calls.bodies).includes('abe@example.org')),false);
  await p.setViewportSize({width:320,height:670});
  await click('saved');
  await p.locator('#records .record:first-child button').first().click();
  await click('proceed');
  assert.equal(await val('result'),redacted);
  assert.equal(await p.isVisible('#resultView'),true);
  assert.equal(await p.isDisabled('#export'),true);
  await p.check('#confirmRedaction');
  await click('export');
  assert.deepEqual(await p.evaluate(()=>window.sent),Array(4).fill(redacted));
  assert.equal(await p.isHidden('#save'),true);
  // An ordinary saved copy must still go through redaction and review.
  await click('modeRedact');
  await click('saved');
  await p.locator('#records .record:last-child button').first().click();
  await p.locator('#shelf').waitFor({state:'hidden'});
  assert.equal(await val('source'),expected);
  assert.equal(await p.isDisabled('#go'),true);
  await selectChoice('#redactionStyle','labels');
  await p.evaluate(()=>{cove.files.open=async()=>({text:'2026-03-05 09:00\n13800138000 13900139000'})});
  await click('import');
  await click('proceed');
  assert.equal(await val('result'),'2026-03-05 09:00\n[\u7535\u8bdd] [\u7535\u8bdd]');
  await click('nextMatch');
  await click('nextMatch');
  assert.equal(await p.evaluate(()=>{const f=document.querySelector('#source');return f.value.slice(f.selectionStart,f.selectionEnd)}),'13900139000');
  await click('modeTranscript');
  await click('sourceTab');
  await p.fill('#source','\u301000:10\u3011\u6797\uff1a\u4f60\u597d\uff01\n\u301000:11\u3011\u6797\uff1a\u4e16\u754c\u3002\n\u3010\u638c\u58f0\u3011');
  await selectChoice('#speakers','merge');
  assert.equal(await val('result'),'\u6797\uff1a\u4f60\u597d\uff01\u4e16\u754c\u3002');
  const before='Welcome to\nthe gar-\nden.',after='Welcome to the garden.';
  await click('modePdf');
  await click('sourceTab');
  await p.fill('#source',before);
  await click('go');
  await click('save');
  await p.check('#pair');
  await click('confirmSave');
  await p.locator('#storing').waitFor({state:'hidden'});
  assert.deepEqual(await p.evaluate(()=>window.calls.bodies.at(-1).slice(1)),[after,before,2,0]);
  await p.reload();
  await p.waitForFunction(()=>!!window.receiveMock);
  await click('saved');
  await p.locator('#records .record').first().locator('button').first().click();
  await p.locator('#shelf').waitFor({state:'hidden'});
  assert.equal(await val('source'),before);
  assert.equal(await val('result'),after);
  await click('modeRedact');
  await click('saved');
  await p.locator('#records .record').nth(1).locator('button').first().click();
  await p.locator('#shelf').waitFor({state:'hidden'});
  assert.equal(await val('source'),redacted);
  assert.equal(await val('result'),redacted);
  assert.equal(await p.isDisabled('#export'),true);
  const context={readOnly:true,surface:'inline',snapshot:{items:[Clean.item(after,before,2),Clean.item('Another copy',null,0)]}};
  await p.goto(new URL('inline.html',base).href);
  await p.evaluate(ctx=>window.receiveMock(ctx),context);
  assert.equal(await p.innerText('#words'),after);
  await click('compare');
  assert.equal(await p.innerText('#changeCount'),'Join 1 / 2');
  await click('later');
  assert.equal(await p.innerText('#changeCount'),'Join 2 / 2');
  assert.match(await p.innerText('#old'),/gar-/);
  assert.match(await p.innerText('#new'),/garden/);
  await p.keyboard.press('Escape');
  assert.equal(await p.innerText('#words'),after);
  await click('toggle');
  assert.equal(await p.innerText('#words'),before);
  await click('open');
  assert.deepEqual(await p.evaluate(()=>window.calls.handoff),{index:0,original:true});
  await click('next');
  assert.equal(await p.innerText('#words'),'Another copy');
  assert.equal(await p.isHidden('#toggle'),true);
  await click('expand');
  await click('lang');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  assert.deepEqual(await p.evaluate(()=>window.calls.action),[]);
  assert.deepEqual(errors,[]);
  console.log('Clean Copy surface checks passed.');
}finally{
  db.close();
  await browser.close();
}
