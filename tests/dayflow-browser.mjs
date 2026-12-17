// Deterministic browser checks. Native tools are doubles; the paired WebRTC
// test in dayflow-phone exercises the actual phone host and SQLite path.
import {createRequire} from 'node:module';

import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const folder=new URL('../apps/cove/dayflow/versions/0.1.7/package/',import.meta.url);
const db=new DatabaseSync(':memory:');
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
const errors=[];

const host=`
const actions={};
let failure='',lost=false,tools=[],delivery;
const ctx={surface:'page',connected:true,phone:false};
window.cove={
  ready:Promise.resolve(),
  supports:()=>true,
  actions:{register:(name,fn)=>actions[name]=fn},
  ui:{
    getContext:()=>ctx,onContextChange:f=>{delivery=f;f(ctx)},
    reviewSchedule:async input=>{
      tools.push(input);
      if(failure==='denied')throw Error('Unavailable');
      return {ok:true,intervals:[[input.start+3600000,input.start+7200000]],ids:[]};
    },
    setInlineHeight:async()=>{},openPanelWithDraft:async text=>window.outgoing=text
  },
  images:{extractText:async()=>({text:'Study tomorrow 11:00 20m'})},
  speech:{transcribe:async()=>({text:'Catch up 15m'})},
  sql:{
    dataVersion:async()=>rpc({version:true}),
    migrate:async steps=>rpc({list:steps.flat(),startup:true}),
    query:async(sql,params)=>{
      if(lost)throw Error('Offline');
      return rpc({sql,params});
    },
    transaction:async list=>{
      if(failure==='before'){failure='';throw Error('Interrupted')}
      await rpc({list});
      if(failure==='after'){failure='';lost=true;throw Error('Interrupted')}
    }
  }
};`;
async function open(width,height,inline,locale='en-US',surface='page'){
  const page=await browser.newPage({locale,viewport:{width,height},timezoneId:'Asia/Shanghai',hasTouch:true,reducedMotion:'reduce'});
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(4000);
  await page.clock.setFixedTime(new Date('2026-12-16T15:30:00+08:00'));
  await page.exposeFunction('rpc',({sql,params,list,version,startup})=>{
    if(version)return db.prepare('SELECT total_changes() AS n').get().n;
    if(sql)return db.prepare(sql).all(...params);
    if(startup&&db.prepare("SELECT name FROM sqlite_master WHERE name='commits'").get())return;
    db.exec('BEGIN');
    try{for(const s of list)db.prepare(s.sql).run(...s.params);db.exec('COMMIT')}
    catch(e){db.exec('ROLLBACK');throw e}
  });
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname.slice(1);
    const contentType=path.endsWith('.png')?'image/png':path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':'text/html';
    const body=path==='cove-sdk.js'?host+'ctx.surface='+JSON.stringify(surface)+';'+(inline?'ctx.surface="inline";ctx.snapshot='+JSON.stringify(inline):''):readFileSync(new URL(path,folder));
    return route.fulfill({body,contentType});
  });
  await page.goto('https://dayflow.test/'+(inline?'inline':'index')+'.html');
  await page.waitForSelector(inline?'#open:visible':'#app:visible');
  return page;
}

async function choose(page,selector,value){
  await page.locator(selector+' + .choice').first().click();
  await page.locator('.choiceBox [data-value="'+value+'"]').click();
}
export {browser,open,errors,db,choose};
