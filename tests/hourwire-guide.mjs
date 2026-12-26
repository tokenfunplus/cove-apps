import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'});
const url=new URL('../apps/cove/hourwire/versions/0.6.1/package/index.html',import.meta.url);
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},timezoneId:'Asia/Tokyo'});
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);
  const click=s=>page.locator(s).click();
  const text=s=>page.locator(s).textContent();
  const time=()=>page.locator('.cityTime span').allTextContents();
  const fill=s=>page.locator('#request').fill(s);
  const input=()=>page.inputValue('#request');
  const tick=n=>page.clock.runFor(n);
  const shot=async name=>{
    if(!process.env.HOURWIRE_SHOTS)return;
    mkdirSync(process.env.HOURWIRE_SHOTS,{recursive:true});
    await page.screenshot({path:join(process.env.HOURWIRE_SHOTS,name+'.png')});
  };
  const local=async s=>{await fill(s);await click('#runLocal');await tick(780)};
  const step=async()=>{await page.locator('#turn').press('ArrowRight');await tick(320)};
  const checkWidth=async()=>{
    const overlaps=await page.evaluate(()=>{
      const buttons=Array.from(document.querySelectorAll('header button')).filter(b=>b.offsetWidth>0);
      const issues=[];
      for(const e of buttons){
        const a=e.getBoundingClientRect();
        if(a.x<0||a.right>document.querySelector('#surface').clientWidth+1)issues.push(e.id);
        for(const s of buttons){
          const b=s.getBoundingClientRect();
          if(e!==s&&a.right>b.x+1&&b.right>a.x+1&&a.bottom>b.y+1&&b.bottom>a.y+1)issues.push(e.id+' / '+s.id);
        }
      }
      if(document.documentElement.scrollWidth>innerWidth)issues.push('overflow');
      return issues;
    });
    assert.deepEqual(overlaps,[],JSON.stringify(page.viewportSize())+' '+overlaps.join(', '));
  };
  await page.clock.install({time:new Date('2027-06-11T11:59:30Z')});
  await page.clock.pauseAt(new Date('2027-06-11T12:00:00Z'));
  await page.goto(url.href+'#example');
  await page.waitForSelector('#surface:not([inert])');
  await page.keyboard.press('/');
  await tick(100);
  assert.equal(await page.isVisible('#runAI'),false);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'request');
  await fill('one hour later');
  await page.keyboard.press('ArrowLeft');
  assert.deepEqual(await time(),['08:00','13:00','21:00']);
  await click('#runLocal');
  await tick(198);
  const towards=await time();
  assert.ok(towards[2]>'21:00'&&towards[2]<'22:00');
  const path=()=>page.locator('#wires path').first().getAttribute('d');
  const stretched=await path();
  await tick(510);
  assert.notEqual(await path(),stretched);
  assert.deepEqual(await time(),['09:00','14:00','22:00']);
  assert.match(await text('#assessment'),/Tokyo ends 1 h late/);
  await click('#repair');
  await tick(700);
  assert.match(await text('#assessment'),/Fits/);
  await step();
  assert.equal(await text('#returnTime span'),'22:00');
  await click('#returnTime');await tick(700);
  assert.deepEqual(await time(),['09:00','14:00','22:00']);
  await click('#repair');await tick(700);
  await step();
  await local('Does this time work?');
  assert.match(await text('#guideNotice'),/Tokyo ends 15 min late/);
  assert.match(await text('#guideNotice'),/London fits/);
  await click('#dropTrial');
  await tick(800);
  assert.deepEqual(await time(),['08:00','13:00','21:00']);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  await local('Tokyo 21:07');
  assert.equal((await time())[2],'21:07');
  await step();
  await click('#returnTime');await tick(700);
  assert.equal((await time())[2],'21:07');
  await click('#dropTrial');await tick(700);
  await local('Are you available next Friday at 3 PM Eastern?');
  assert.deepEqual(await time(),['15:00','20:00','04:00']);
  assert.match(await text('#date'),/Jun 18, 2027/);
  await click('#dropTrial');
  await tick(800);
  await local('Find three meeting times in Shanghai, London and New York next week for 45 minutes');
  assert.equal(await page.locator('#candidates button').count(),3);
  assert.equal(await text('#length'),'45 min');
  await click('[data-option="1"]');
  await tick(700);
  assert.equal(await page.locator('[data-option="1"]').getAttribute('aria-pressed'),'true');
  await click('#compareTrial');
  assert.equal(await page.locator('.hp-clear').count(),3);
  await click('.hp-close');
  await local('Choose A');
  assert.equal(await page.locator('[data-option="0"]').getAttribute('aria-pressed'),'true');
  await shot('Choices');
  // Pull the actual grip, not a programmatic increment.
  const box=await page.locator('#turn').boundingBox();
  const move=x=>page.mouse.move(box.x+box.width*x/1600,box.y+box.height*89/280);
  await move(758);await page.mouse.down();await tick(80);
  await move(827);await tick(160);
  assert.equal(await text('#origin'),'Dial edit');
  assert.equal(await text('#difference'),'+15 min');
  await page.mouse.up();await tick(480);
  const before=await page.locator('#turn').getAttribute('aria-valuenow');
  await local('30 minutes later');
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),Number(before)+30);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await click('[data-option="0"]');
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),Number(before)-15);
  const immediate=await path();await tick(800);assert.equal(await path(),immediate);
  await click('#keepTrial');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('cove.hourwire.v1')));
  assert.equal(saved.groups.length,2);
  assert.equal(saved.groups[1].slots.length,3);
  assert.equal(saved.groups[1].cities[0].hours,null);
  assert.doesNotMatch(JSON.stringify(saved),/meeting times|Choose A|minutes later/);
  await click('#undo');await tick(100);
  assert.ok(await page.isVisible('#keepTrial'));
  await click('#dropTrial');await tick(100);
  for(const [width,height] of [[1440,900],[1024,768],[820,650],[390,844],[360,768],[320,680]]){
    await page.setViewportSize({width,height});await tick(50);await checkWidth();
  }
  await local('30 minutes later');await checkWidth();await shot('NarrowGuide');

  // The host mock deliberately resolves cancelled requests to test races.
  await page.setViewportSize({width:1440,height:900});
  await page.addInitScript(()=>{
    const ctx={surface:'panel',suggestedText:{origin:'answer',text:'Move one hour later'}};
    const record={calls:[],writes:[],drafts:[],stops:0,replies:[]};
    const group={title:'Private group',preview:null,anchor:0,duration:30,
      cities:[{id:'tokyo',hours:[600,1285],alias:'Private label'},{id:'london',hours:null,alias:''}]};
    const state={groups:[group],active:0,h12:false,theme:'auto',lang:'en'};
    window.record=record;
    window.cove={
      ready:Promise.resolve(),supports:name=>['ai.generate','chat.addToDraft'].includes(name),
      ui:{getContext:()=>ctx,onContextChange(fn){fn(ctx);record.refresh=()=>fn(ctx)}},
      sql:{migrate:async()=>{},query:async()=>[{revision:3,state:JSON.stringify(state)}],
        async execute(_,params){record.writes.push(params[0]);return {changes:1}}},
      actions:{register(_,fn){record.snapshot=fn}},
      chat:{async addToDraft(value){record.drafts.push(value);return {ok:true}}},
      ai:{generate(prompt){
        record.calls.push(prompt);
        return new Promise(resolve=>record.replies.push(resolve));
      },cancel(){record.stops++}}
    };
  });
  await page.reload();await tick(70);
  const reply=async data=>{await page.evaluate(data=>window.record.replies.shift()(JSON.stringify(data)),data);await tick(720)};
  const ai=async s=>{await fill(s);await click('#runAI')};
  const calls=()=>page.evaluate(()=>record.calls);
  assert.equal(await input(),'Move one hour later');
  assert.deepEqual(await calls(),[]);
  await click('#runAI');
  await click('#stopAI');
  await reply({kind:'shift',minutes:60});
  assert.equal(await page.isVisible('#keepTrial'),false);
  // Waiting for Cove's consent may straddle a natural minute boundary.
  // Keep the start that was presented for approval, even at midnight.
  const submitted=Number(await page.locator('#turn').getAttribute('aria-valuenow'));
  await ai('30 minutes later');
  await tick(61000);
  assert.equal(await page.evaluate(()=>record.stops),1);
  assert.ok(await page.isVisible('#stopAI'));
  await reply({kind:'shift',minutes:-30});
  assert.equal(await text('#origin'),'Local correction');
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),(submitted+30)%1440);
  assert.match(await text('#movement'),/30 min/);
  assert.match(await text('#guideNotice'),/disagreed/);
  await click('#dropTrial');
  await tick(750);
  await fill('Move one hour later');
  await click('#runAI');
  await step();
  assert.equal(await page.evaluate(()=>record.stops),2);
  await reply({kind:'shift',minutes:60});
  assert.equal(await page.isVisible('#keepTrial'),false);
  const writes=await page.evaluate(()=>record.writes.length);
  const initial=Number(await page.locator('#turn').getAttribute('aria-valuenow'));
  const count=(await calls()).length;
  await ai('Move it later');
  assert.equal((await calls()).length,count);
  assert.ok(await page.isVisible('#guideNotice'));
  await ai('Could we catch up over coffee?');
  await reply({kind:'shift',minutes:60,unexpected:'ignored'});
  assert.equal(await page.isVisible('#keepTrial'),false);
  assert.equal(await page.isVisible('#guideNotice'),true);
  await ai('Could we catch up over coffee?');
  await reply({kind:'shift',minutes:30});
  assert.equal(await page.isVisible('#keepTrial'),false);
  assert.ok(await page.isVisible('#reviewAI'));
  assert.match(await text('#reviewSummary'),/\+30 min/);
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),initial);
  await fill('another wording');
  assert.equal(await page.isVisible('#reviewAI'),false);
  await ai('Could we catch up over coffee?');
  await reply({kind:'shift',minutes:30});
  await click('#acceptAI');
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),initial+30);
  await click('#dropTrial');await tick(800);
  await ai('Change duration to 45 minutes');
  await reply({kind:'shift',minutes:45});
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),initial);
  assert.equal(await text('#length'),'45 min');
  await ai('\u5f80\u56de\u632a\u4e00\u523b\u949f');
  await reply({kind:'find',duration:15});
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),initial-15);
  assert.equal(await text('#length'),'45 min');
  assert.equal(await text('#origin'),'Local correction');
  await click('#dropTrial');await tick(800);
  await ai('Move it an hour later');await reply({kind:'shift',minutes:60});
  await step();
  await ai('30 minutes earlier');
  const prompt=(await calls()).at(-1);
  assert.doesNotMatch(prompt,/Private label|Private group|1285|Move it an hour later/);
  assert.equal(JSON.parse(prompt.split('\n').find(s=>s.startsWith('Context ')).slice(8)).dial.minute,initial+75);
  await reply({kind:'shift',minutes:-30});
  assert.equal(Number(await page.locator('#turn').getAttribute('aria-valuenow')),initial+45);
  assert.equal(await page.evaluate(()=>record.writes.length),writes);
  await page.evaluate(()=>record.refresh());await tick(20);
  assert.equal(await input(),'');
  await click('#sendTrial');
  const draft=await page.evaluate(()=>record.drafts);
  assert.equal(draft.length,1);
  assert.match(draft[0],/Tokyo/);
  assert.doesNotMatch(draft[0],/Private|1285/);
  assert.ok(draft[0].includes((await time())[0]));
  const item=await page.evaluate(()=>window.record.snapshot().items[0]);
  assert.ok(item.detail.includes((await time())[0]));
  assert.doesNotMatch(JSON.stringify(item),/Private|1285/);
  assert.deepEqual(errors,[]);
  console.log('Hourwire guide passed flight, real drag, local follow-ups, comparison, undo, narrow view, cancellation, privacy and Chat round trip.');
}finally{await browser.close()}
