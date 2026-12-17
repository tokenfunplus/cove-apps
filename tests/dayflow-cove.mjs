// Installed Cove and Chat acceptance. Only synthetic input goes to a loopback fixture.
import {reviewChecks} from './dayflow-review.mjs';
import {schedulingChecks} from './dayflow-scheduling.mjs';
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
let service;
async function run(){
  const control=randomUUID();
  service=spawn(process.argv[2],['--port','19539','--data-dir',home,'--control-token',control],{
    env:{...process.env,COVE_DATA_DIR:home,COVE_INSECURE_FILE_SECRET_STORE:"1"},stdio:['ignore','pipe','ignore']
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
    return call('/install',{preview:preview.id,target,name,grants:["chat.attach"]});
  }
  const first=await install('Dayflow');
  const api=async(path,method,body)=>{
    const res=await fetch(url+'/api/'+path,{method,headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(body)});
    assert.ok(res.ok,'API request failed for '+path+' '+res.status);
    if(res.status!==204)return res.json();
  };
  const profile=await api('models','POST',{kind:'openai_compatible',name:'Local review',endpoint:'http://127.0.0.1:'+provider.address().port,auth_method:'bearer',secret:randomUUID()});
  const settings=await api('settings');
  await api('settings','PATCH',{...settings,active_model_set:[{provider_id:profile.id,model_id:'local-review'}]});
  const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
  const browser=await chromium.launch({channel:'chrome',args:['--force-device-scale-factor='+(process.env.DPR||1)]});
  const makePage=async(path,width,height,date='2026-12-17')=>{
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:Number(process.env.DPR||1),timezoneId:'Asia/Shanghai'});
    await p.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
    await p.clock.setFixedTime(new Date(date+'T15:30:00+08:00'));
    p.setDefaultTimeout(8000);
    await p.goto(url+path+'#cove-session='+encodeURIComponent(headers['X-Cove-Session-Token']));
    return p;
  };
  const shot=async(p,name)=>{await p.waitForTimeout(550);await p.screenshot({path:join(folder,name+'.png')})};
  const frame=async(p,selector)=>{
    const el=p.frameLocator(selector).first().locator('iframe').first();
    await el.waitFor();
    const f=await(await el.elementHandle()).contentFrame();
    await f.waitForSelector(selector.includes('inline')?'#open:visible':'#app:visible');
    return f;
  };
  let current;
  try{
    const page=current=await makePage('/apps/'+first.id+'/main',1440,810);
    const app=await frame(page,'iframe');
    const act=(f,code)=>f.locator('[data-act="'+code+'"]:visible').first().click();
    const size=await app.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio]);
    assert.ok(size[0]>1200&&size[1]>700);
    assert.equal(size[2],Number(process.env.DPR||1));
    await act(app,'demo');
    await shot(page,'first');
    assert.equal(await app.evaluate(()=>revision),0);
    await act(app,'demo');
    for(const title of ['Team meeting 15:00 60m','Reading 16:00 25m','Walk 16:25 20m','Dinner 18:00 60m']){
      await act(app,'add');await app.fill('#entry',title);await app.click('#saveQuick');
      await app.waitForFunction(()=>!saving&&!pendingSave&&!modal.open);
      if(title.startsWith('Team')){
        await act(app,'replan');
        await act(app,'preset:15');
        assert.match(await app.innerText('#plans'),/Only this task changes/);
        await act(app,'cancel');
      }
    }
    if(await app.isVisible('#return'))await app.click('#return');
    await app.waitForSelector('#notice',{state:'hidden'});
    await shot(page,'page');
    await act(app,'replan');
    await act(app,'preset:15');
    await shot(page,'replan');
    await act(app,'cancel');
    const chat=current=await makePage('/',1440,900);
    await chat.getByText('Start a new conversation',{exact:true}).click();
    await chat.click('button[aria-label="Tools"]');
    await chat.getByRole('button',{name:'Mini Apps',exact:true}).last().click();
    await chat.locator('.app-side-panel .app-picker-row').filter({hasText:'Dayflow'}).first().click();
    const panel=await frame(chat,'.app-side-panel .browser-app-frame>iframe');
    assert.equal(await panel.evaluate(()=>cove.ui.getContext().surface),'panel');
    await act(panel,'workspace');
    await act(panel,'shareDay');
    await chat.getByText('Load records for review',{exact:true}).click();
    await chat.click('[role=dialog] [role=checkbox]');
    await chat.getByText('Attach 1 selected record',{exact:true}).click();
    await chat.fill('#generation-input','Can I extend my meeting by 15 minutes and still take a walk before dinner?');
    await chat.click('button[aria-label="Send message"]');
    const interactive=chat.getByText('Open interactive view',{exact:true});
    await interactive.waitFor();
    await chat.waitForSelector('button[aria-label="Stop generation"]',{state:'detached'});
    assert.ok(received);
    await chat.evaluate(()=>document.documentElement.dataset.theme='dark');
    await panel.waitForFunction(()=>dark);
    await shot(chat,'panel');
    await panel.locator('.panelActions [data-act=add]').click();
    const draft='Confirm the room with the design team before the next review';
    await panel.fill('#entry',draft);
    for(const theme of ['light','dark']){
      await chat.evaluate(t=>document.documentElement.dataset.theme=t,theme);
      await panel.waitForFunction(t=>dark===(t==='dark'),theme);
      assert.equal(await panel.inputValue('#entry'),draft);
    }
    const divider=chat.locator('.app-panel-resize');
    for(let i=0;i<7;i++)await divider.press('ArrowRight');
    assert.equal(await divider.getAttribute('aria-valuenow'),'320');
    assert.equal(await panel.inputValue('#entry'),draft);
    await panel.press('#entry','Escape');
    await panel.locator('.panelActions [data-act="find:15"]').click();
    await panel.waitForSelector('#dialog[open]');
    await panel.locator('#dialog').press('Escape');
    assert.equal(await panel.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
    await shot(chat,'panel320');
    await chat.click('[aria-label="Close app panel"]');
    await interactive.click();
    const card=await frame(chat,'.browser-app-frame-inline>iframe');
    assert.equal(await card.evaluate(()=>cove.ui.getContext().surface),'inline');
    const original=await card.innerText('#list');
    assert.ok(original.includes('Team meeting'));
    await card.click('#extra + .choice');
    await card.locator('.choiceBox [data-value="45"]').click();
    await card.click('#extra + .choice');
    await card.locator('.choiceBox [data-value="15"]').click();
    await shot(chat,'card');
    await card.click('#language');
    assert.equal(await card.getAttribute('html','lang'),'zh-CN');
    await card.click('#language');
    await card.click('#open');
    const review=await frame(chat,'.app-side-panel .browser-app-frame>iframe');
    await review.click('#tryLive');
    await review.waitForSelector('#plans button');
    await act(review,'apply');
    await review.waitForFunction(()=>!saving&&!pendingSave&&!preview);
    await app.waitForFunction(()=>getDay(rows).some(t=>t.name==='Reading'&&t.start===975));
    await chat.reload();await interactive.click();
    const saved=await frame(chat,'.browser-app-frame-inline>iframe');
    assert.equal(await saved.innerText('#list'),original);
    await saved.waitForFunction(()=>document.querySelector('main').offsetHeight<=innerHeight+1);
    await saved.locator('#open').focus();
    await saved.locator('#open').press('Enter');
    const stale=await frame(chat,'.app-side-panel .browser-app-frame>iframe');
    await stale.waitForSelector('#tryLive');
    assert.match(await stale.innerText('#dialog'),/schedule changed/);
    await shot(chat,'stale');
    const library=current=await makePage('/apps',1440,900);
    await library.getByText('Dayflow',{exact:true}).first().waitFor();
    await shot(library,'library');
    const separate=await install('Scheduling regression');
    await schedulingChecks({
      openView:async(w,h)=>{
        current=await makePage('/apps/'+separate.id+'/main',w,h,'2026-12-16');
        return frame(current,'iframe');
      },
      reopen:async f=>{
        current=f.page();
        await current.reload();
        return frame(current,'iframe');
      },
      setTime:(f,t)=>f.page().clock.setFixedTime(t)
    });
    const reviewCopy=await install('Review regression');
    await reviewChecks(async()=>{
      current=await makePage('/apps/'+reviewCopy.id+'/main',1280,840,'2026-12-16');
      return frame(current,'iframe');
    });
    console.log('Installed page, Chat panel, saved card, cross-view change, reload and stale warning passed.');
  }catch(error){
    if(current)await shot(current,'failure').catch(()=>{});
    throw error;
  }finally{await browser.close()}
}

import {createServer} from 'node:http';
import {mkdir} from 'node:fs/promises';
const folder=process.argv[4];
await mkdir(folder,{recursive:true});
let received=false;
const provider=createServer(async(req,res)=>{
  if(req.method==='GET'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({data:[{id:'local-review'}]}));return}
  let body='';for await(const chunk of req)body+=chunk;
  if(body.includes('Team meeting'))received=true;
  res.writeHead(200,{'Content-Type':'text/event-stream'});
  const content='Yes. Your meeting can end at **16:15**. Reading moves to 16:15 and your walk starts at 16:40. That leaves an hour before dinner.';
  res.end('data: '+JSON.stringify({choices:[{delta:{content}}]})+'\n\ndata: [DONE]\n\n');
});
try{
  provider.listen(0,'127.0.0.1');await once(provider,'listening');
  await run();
}finally{
  provider.close();
  if(service&&service.exitCode===null){const end=once(service,'exit');service.kill('SIGTERM');await end}
  await rm(home,{recursive:true,force:true});
}
