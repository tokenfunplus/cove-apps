// Usage: node tests/dayflow-installed.mjs COVE_LOCAL_SERVICE DAYFLOW_ARCHIVE
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {createInterface} from 'node:readline';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';

const home=await mkdtemp(join(tmpdir(),'dayflow-installed-'));
const archive=await readFile(process.argv[3]);
const previous=process.env.DAYFLOW_PREVIOUS&&await readFile(process.env.DAYFLOW_PREVIOUS);
const schema=JSON.parse(await readFile(new URL('../apps/cove/dayflow/versions/0.1.7/package/cove-startup.json',import.meta.url)));
let service;
async function run(restart){
  const control=randomUUID();
  service=spawn(process.argv[2],['--port','19535','--data-dir',home,'--control-token',control],{
    env:{...process.env,COVE_DATA_DIR:home},stdio:['ignore','pipe','ignore']
  });
  const lines=createInterface({input:service.stdout});
  const [line]=await once(lines,'line',{signal:AbortSignal.timeout(15000)});
  const {url,launch_token}=JSON.parse(line);
  assert.equal(new URL(url).hostname,'127.0.0.1');
  const response=await fetch(url+'/launch?token='+encodeURIComponent(launch_token),{redirect:'manual'});
  assert.equal(response.status,303);
  const headers={'X-Cove-Session-Token':new URLSearchParams(response.headers.get('location').split('#')[1]).get('cove-session')};
  const session=await (await fetch(url+'/api/session',{headers})).json();
  Object.assign(headers,{'X-Cove-CSRF-Token':session.csrf_token,Origin:url});
  async function call(path,body){
    const form=body instanceof FormData;
    const result=await fetch(url+'/api/browser-apps'+path,{
      method:body?'POST':'GET',headers:form?headers:{...headers,'Content-Type':'application/json'},body:form?body:JSON.stringify(body)
    });
    assert.equal(result.status,200,path);
    return result.json();
  }
  async function install(name,bytes=archive,target=''){
    const form=new FormData();
    form.set('archive',new Blob([bytes]),'Dayflow.coveapp');
    const preview=await call('/import',form);
    return call('/install',{preview:preview.id,target,name,grants:[]});
  }
  const list=await call('');
  assert.equal(list.apps.length,restart?2:0);
  let first=restart?list.apps.find(app=>app.name==='First'):await install('First',previous||archive);
  const second=restart?list.apps.find(app=>app.name==='Second'):await install('Second');
  const rpc=(app,method,fields)=>call('/instances/'+app.id+'/rpc',{generation:app.generation,method,...fields});
  if(previous&&!restart){
    await rpc(first,'sql.migrate',{steps:schema.steps.slice(0,Number(process.env.DAYFLOW_PREVIOUS_STEPS||3))});
    await rpc(first,'sql.transaction',{statements:[{sql:"INSERT INTO entries VALUES('upgrade',NULL,?)",params:['{"id":"upgrade","name":"Check preservation","start":null}']}]});
    const oldID=first.id;
    first=await install('First',archive,oldID);
    assert.equal(first.id,oldID);
  }
  for(const app of [first,second])await rpc(app,'sql.migrate',{steps:schema.steps});
  if(previous&&!restart){
    const check=await rpc(first,'sql.query',{statement:{sql:"SELECT id FROM entries WHERE id='upgrade'"}});
    assert.equal(check.rows[0].id,'upgrade');
    await rpc(first,'sql.transaction',{statements:[{sql:"DELETE FROM entries WHERE id='upgrade'"}]});
    console.log('In-place upgrade preserved the installed copy and its schedule.');
  }
  const query=async app=>(await rpc(app,'sql.query',{statement:{sql:'SELECT COUNT(*) AS n FROM entries'}})).rows[0].n;
  if(!restart){
    assert.equal(await query(first),0);
    await rpc(first,'sql.transaction',{statements:[
      {sql:'INSERT INTO commits VALUES(1,?,0)',params:['proof']},
      {sql:'INSERT INTO entries VALUES(?,0,?)',params:['test',JSON.stringify({id:'test',day:0,start:600,dur:60,name:'Test'})]},
      {sql:'INSERT INTO schedule_slots VALUES(?,?)',params:['test','2026-12-16T10:00']}
    ]});
  }
  assert.equal(await query(first),1);
  assert.equal(await query(second),0);
  if(process.env.DAYFLOW_BROWSER&&!restart){
    const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
    const browser=await chromium.launch({channel:'chrome',headless:true});
    try{
      const open=async (width,native=false)=>{
        const page=await browser.newPage({viewport:{width,height:820},hasTouch:width<500,timezoneId:'Asia/Shanghai'});
        page.setDefaultTimeout(8000);
        await page.clock.setFixedTime(new Date('2026-12-16T10:05:00+08:00'));
        await page.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
        if(native)await page.addInitScript(()=>{
          if(self!==top)return;
          window.calls=[];
          window.webkit={messageHandlers:{coveMiniAppWindow:{postMessage:async message=>{
            window.calls.push(message);
            return {ok:false};
          }}}};
        });
        await page.goto(url+'/apps/'+first.id+'/main'+(native?'?surface=app-window':'')+'#cove-session='+encodeURIComponent(headers['X-Cove-Session-Token']));
        const iframe=page.frameLocator('iframe').first().locator('iframe').first();
        await iframe.waitFor();
        const frame=await(await iframe.elementHandle()).contentFrame();
        await frame.locator('#app:visible').waitFor();
        return frame;
      };
      const desktop=await open(1380),narrow=await open(390);
      for(const [source,target,value] of [[narrow,desktop,28],[desktop,narrow,35]]){
        await source.locator('[data-act=workspace]:visible').first().click();
        await source.click('[data-act=planningPrefs]');
        await source.fill('#pref-travel',String(value));
        await source.click('#saveHours');
        await source.waitForFunction(()=>!modal.open);
        if(!await target.evaluate(()=>supports('sql.dataVersion')))await target.evaluate(()=>window.dispatchEvent(new Event('focus')));
        await target.waitForFunction(value=>hours.travel===value,value);
      }
      console.log('Cross-window preference save and refresh passed.');
      await narrow.locator('[data-act="extend:test:15"]:visible').click();
      await narrow.locator('[data-act=apply]:visible').click();
      await desktop.waitForFunction(()=>revision===2);
      assert.equal(await desktop.evaluate(()=>find(rows,'test').dur),75);
      await desktop.locator('[data-act="add"]:visible').first().click();
      await desktop.fill('#entry','New inbox task');
      await narrow.locator('[data-act="extend:test:5"]:visible').click();
      await narrow.locator('[data-act=apply]:visible').click();
      await desktop.waitForFunction(()=>remoteChange);
      assert.equal(await desktop.inputValue('#entry'),'New inbox task');
      await desktop.click('#saveQuick');
      await desktop.locator('[data-act=useMac]').click();
      assert.equal(await desktop.evaluate(()=>find(rows,'test').dur),80);
      assert.equal(await desktop.evaluate(()=>cove.supports('ui.reviewSchedule')),false);
      if(process.env.TEST_ALERTS){
        const mac=await open(1120,true);
        await mac.locator('[data-act=workspace]:visible').first().click();
        await mac.click('[data-act=reviewNative]');
        await mac.click('#readBusy');
        await mac.waitForFunction(()=>document.getElementById('nativeResult')?.textContent==='Cancelled');
        const messages=await mac.page().evaluate(()=>window.calls.filter(m=>m.action==='schedule'));
        assert.deepEqual(messages,[{action:'schedule',input:{action:'busy',start:Date.parse('2026-12-16T00:00+08:00'),end:Date.parse('2026-12-17T00:00+08:00')}}]);
        await mac.locator('#dialog [data-act=close]').click();
        await mac.page().evaluate(()=>window.dispatchEvent(new Event('cove-show-now')));
        await mac.waitForFunction(()=>mode==='now');
        await mac.page().evaluate(()=>window.dispatchEvent(new Event('cove-quick-entry')));
        await mac.waitForSelector('#entry:visible');
        await mac.fill('#entry','Pending capture');
        await mac.page().evaluate(()=>window.dispatchEvent(new Event('cove-quick-entry')));
        assert.equal(await mac.inputValue('#entry'),'Pending capture');
        console.log('Packaged native surface forwarded one reviewed range to the test bridge.');
      }
      console.log('Installed desktop and narrow views refreshed and kept a stale draft.');
    }finally{await browser.close()}
  }
  if(process.env.DAYFLOW_WEBKIT&&!restart){
    const probe=spawn('swift',[new URL('./dayflow-webkit.swift',import.meta.url).pathname],{stdio:['pipe','ignore','ignore']});
    const result=once(probe,'exit',{signal:AbortSignal.timeout(60000)});
    probe.stdin.end(url+'/apps/'+second.id+'/main?surface=app-window#cove-session='+encodeURIComponent(headers['X-Cove-Session-Token'])+'\n');
    const [code]=await result;
    assert.equal(code,0,'WKWebView capture and undo');
    assert.equal(await query(second),0);
    const receipts=(await rpc(second,'sql.query',{statement:{sql:'SELECT COUNT(*) AS n FROM commits'}})).rows[0];
    assert.equal(receipts.n,2);
    console.log('WKWebView saved and reversed a task through the installed SDK.');
  }
  if(process.env.TEST_ALERTS){
    const status=token=>fetch(url+'/internal/control/browser-app-focus',{method:'POST',headers:{'X-Cove-Control-Token':token,'Content-Type':'application/json'},body:JSON.stringify({copy:first.id,titles:false})});
    assert.equal((await status('')).ok,false);
    const current=await (await status(control)).json();
    assert.equal(current.available,true);
    assert.equal(current.title,undefined);
    const endpoint=url+'/internal/control/browser-app-alert';
    const probe=async(copy,token)=>fetch(endpoint,{method:'POST',headers:{'X-Cove-Control-Token':token,'Content-Type':'application/json'},body:JSON.stringify({copy,item:'test',slot:'2026-12-16T10:00'})});
    assert.equal((await probe(first.id,'')).ok,false);
    assert.equal((await (await probe(first.id,control)).json()).valid,true);
    assert.equal((await (await probe(second.id,control)).json()).valid,false);
    await rpc(second,'sql.transaction',{statements:[{sql:'INSERT INTO entries VALUES(?,0,?)',params:['timer',JSON.stringify({id:'timer',day:0,start:400,dur:30,name:'Check',clock:{at:null,left:321}})]}]});
    const paused=await (await fetch(url+'/internal/control/browser-app-focus',{method:'POST',headers:{'X-Cove-Control-Token':control,'Content-Type':'application/json'},body:JSON.stringify({copy:second.id,titles:true})})).json();
    assert.deepEqual(paused,{available:true,active:true,paused:true,seconds:321,title:'Check'});
    await rpc(second,'sql.transaction',{statements:[{sql:"DELETE FROM entries WHERE id='timer'"}]});
  }
  if(previous&&restart){
    const expected=process.env.DAYFLOW_BETA22?{}:{generation:first.generation,releaseId:first.releaseId};
    const restored=await call('/instances/'+first.id,{operation:'recover',...expected});
    assert.equal(restored.id,first.id);
    assert.notEqual(restored.releaseId,first.releaseId);
    await rpc(restored,'sql.migrate',{steps:schema.steps.slice(0,Number(process.env.DAYFLOW_PREVIOUS_STEPS||3))});
    const prior=await rpc(restored,'sql.query',{statement:{sql:'SELECT id FROM entries'}});
    assert.deepEqual(prior.rows.map(row=>row.id),['upgrade']);
    console.log('Rollback restored the original copy and its pre-upgrade data.');
  }
}
try{
  for(const restart of [false,true]){
    try{await run(restart)}
    finally{if(service&&service.exitCode===null){const end=once(service,'exit');service.kill('SIGTERM');await end}}
  }
  console.log('Archive installation, copy isolation and restart checks passed.');
}finally{await rm(home,{recursive:true,force:true})}
