'use strict';
const main=$('#work'), popup=$('#popup'), music=$('#music'), sky=$('#sky');
let prefs={lang:'en',mute:true,music:true,fx:true,volume:38,reduce:false};
let ctx={}, screen='plan', batch, base, recipes=[], bakes=[], clips=[], selected=null, busy=false, changed=false;
let handoff, cleanup, returnFocus, hideToast, localVersion;
const isolated=new Set();
const migrations=[[{sql:'CREATE TABLE bakery (id TEXT PRIMARY KEY, kind TEXT NOT NULL, body TEXT NOT NULL, touched INTEGER NOT NULL, rev INTEGER NOT NULL)'}]];
const uuid=()=>crypto.randomUUID();
const clone=value=>structuredClone(value);
function readOnly(){return ctx.readOnly || (ctx.phone && (!ctx.connected || !ctx.phoneCanEdit))}
const bytes=v=>new TextEncoder().encode(JSON.stringify(v)).length;
function localized(r){
  const built=breads(lang).find(a=>a.id===r.id);
  if(!built) return r;
  return {...built,ingredients:r.ingredients.map((i,j)=>({...i,name:built.ingredients[j].name}))};
}
// Bound each database read by the encoded result limit, preserving caller order.
// A Chat picker and a journal refresh share this path to avoid one RPC per bake.
async function readBodies(kind,page){
  const result=[];
  for(let start=0;start<page.length;){
    let size=0,ids=[];
    while(start<page.length && ids.length<24 && (size+page[start].size<42000 || !ids.length)){
      size+=page[start].size;ids.push(page[start++].id);
    }
    const data=await cove.sql.query('SELECT id,rev,body,touched FROM bakery WHERE kind=? AND id IN ('+ids.map(()=>'?').join()+')',[kind,...ids]);
    const ordered=new Map(data.map(row=>[row.id,row]));
    for(const id of ids)if(ordered.has(id))result.push(ordered.get(id));
  }
  return result;
}
async function rows(kind,max=Infinity) {
  const result=[];
  let last=Number.MAX_SAFE_INTEGER;
  while(result.length<max) {
    const page=await cove.sql.query('SELECT rowid AS n, id, length(body) AS size FROM bakery WHERE kind=? AND rowid<? ORDER BY rowid DESC LIMIT 80',[kind,last]);
    if(!page.length)break;
    const data=await readBodies(kind,page.slice(0,max-result.length));
    for(const {id,rev,body,touched} of data)result.push({...JSON.parse(body),id,rev,touched});
    last=page.at(-1).n;
    if(page.length<80) break;
  }
  return result.sort((a,b)=>b.touched-a.touched);
}
async function storeRow(kind,obj) {
  if(readOnly()) throw new Error('readonly');
  const {rev,id=uuid(),touched,...value}=obj;
  const time=Date.now(), body=JSON.stringify(value);
  if(bytes(body)>220000) throw new Error('size');
  const res=rev?await cove.sql.execute('UPDATE bakery SET body=?,rev=rev+1,touched=? WHERE id=? AND rev=?',[body,time,id,rev]):
    await cove.sql.execute('INSERT INTO bakery(id,kind,body,rev,touched) VALUES(?,?,?,1,?)',[id,kind,body,time]);
  if(res.changes===0) throw new Error('conflict');
  return {...value,id,rev:(rev||0)+1,touched:time};
}
async function refresh(){
  bakes=await rows('bake'); recipes=await rows('recipe'); clips=await rows('clip',60);
}
function putFirst(list,row) {return [row,...list.filter(a=>a.id!==row.id)]}
async function commit(next,message='saved',scroll=false) {
  const b=await storeRow('bake',next);
  bakes=putFirst(bakes,b);
  batch=clone(b); base=batch.recipe; changed=false;
  closePopup(); draw(scroll);
  if(message) toast(t(message));
}
function selectPlan(b){
  batch={...b,recipe:localized(b.recipe)}; base=batch.recipe;
  screen='plan'; changed=false;
}
function draft(r=breads(lang)[0]){
  selectPlan(newPlan(r,nextMorning(r)));
}
async function storePrefs(){
  if(readOnly()) return;
  await cove.sql.execute("INSERT INTO bakery(id,kind,body,touched,rev) VALUES('prefs','prefs',?,?,1) ON CONFLICT(id) DO UPDATE SET body=excluded.body,rev=rev+1",[JSON.stringify(prefs),Date.now()]);
}
const trialsSeen=new Set();
function acceptTrial(delivery){
  if(!delivery||!Number.isInteger(delivery.id)||trialsSeen.has(delivery.id))return;
  try{
    const trial=JSON.parse(delivery.text);
    if(trial?.version!==1 || !Number.isInteger(trial.index) || trial.index<0 ||
        !Number.isFinite(trial.flour) || trial.flour<10 || trial.flour>10000)return;
    const snap=parseCard(delivery.snapshot?.items?.[trial.index]);
    if(!snap || snap.compact)return;
    handoff=scaled(snap.recipe,trial.flour);
    trialsSeen.add(delivery.id);
    if(batch)header();
  }catch{}
}
// Context changes can arrive while a form is being edited. Only refresh
// the inbox, and keep all unapproved text in memory.
const pending=[], completed=new Set(), retryAck=new Set();
let suggestionKey='', reviewing=null;
function renderInbox(){
  if(!batch)return;
  const box=$('#inbox');
  if(!box)return;
  const count=pending.length;
  const message=handoff?t('snapshot')+' · '+round(amount(handoff,'flour'))+' g':
    count?t('clip')+(count>1?' · '+count:''):'';
  box.innerHTML=(message?`<div class="strip">${btn('incoming',message+' '+icon('arrow'),'link')}${tool('dismiss','close','close')}</div>`:'')+
    (retryAck.size?`<div class="strip">${btn('ack',t('receipt'),'link')}</div>`:'');
}
function queueClip(item){
  pending.push(item);renderInbox();
  if(batch&&popup.open)toast(t('queued'));
}
async function acknowledge(id){
  if(isolated.has(id))return;
  isolated.add(id);
  try{
    if(!supported('ui.acceptBrowserSelection')||(await cove.ui.acceptBrowserSelection(id))?.ok===false)throw Error('ack');
    completed.add(id);retryAck.delete(id);
  }catch{retryAck.add(id)}
  finally{isolated.delete(id);renderInbox()}
}
async function receive(c) {
  const wasOffline=ctx.phone && !ctx.connected;
  const {browserSelection:v,suggestedText:s,...state}=c;
  ctx=state;
  if(c.surface==='panel')acceptTrial(c.handoff);
  if(wasOffline && c.connected) await sync(true);
  if(c.surface!=='panel'||readOnly())return;
  if(!s)suggestionKey='';
  else if(['passage','answer'].includes(s.origin)&&typeof s.text==='string'&&s.text.trim()&&s.text.length<=12000){
    // The host supplies no ID for suggestedText. Ignore unchanged layout notifications.
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s.origin+' '+s.text));
    const key=String(new Uint8Array(digest));
    if(key!==suggestionKey && !pending.some(item=>item.key===key))queueClip({key,text:s.text,source:'Cove'});
    suggestionKey=key;
  }
  if(v?.format!=='cove.browser-selection/1'||!supported('ui.acceptBrowserSelection')||
     typeof v.id!=='string'||!v.id||typeof v.text!=='string'||!v.text.trim()||v.text.length>12000||
     isolated.has(v.id)||completed.has(v.id)||pending.some(item=>item.id===v.id))return;
  isolated.add(v.id);
  let existing;
  try{
    [existing]=await cove.sql.query('SELECT kind FROM bakery WHERE id=?',['clip-'+v.id]);
    if(!existing)queueClip({id:v.id,text:v.text,source:v.url||v.domain||''});
  }finally{isolated.delete(v.id)}
  if(existing)await acknowledge(v.id);
}
async function resolveClip(item,save){
  if(!item||!pending.includes(item))return;
  if(item.id){
    if(readOnly())throw Error('readonly');
    const clip={text:item.text,source:item.source};
    await cove.sql.execute('INSERT INTO bakery(id,kind,body,touched,rev) VALUES(?,?,?,?,1) ON CONFLICT(id) DO NOTHING',
      ['clip-'+item.id,save?'clip':'receipt',save?JSON.stringify(clip):'{}',Date.now()]);
  }
  pending.splice(pending.indexOf(item),1);
  if(item.id)await acknowledge(item.id);
  renderInbox();
}
function reviewClip(){
  reviewing=pending[0];
  modal(t('clip'),`<div class="stack">
    <div class="imprint"><img src="art/letters.webp" alt=""><div><small>${t('source')}</small><strong dir="auto">${esc(reviewing.source)}</strong></div></div>
    <div class="excerpt" dir="auto">${esc(reviewing.text)}</div>
    <small>${t('keepHint')}</small></div>`,btn('close',t('discard'))+action('keep'),'mail');
}
let suspended;
async function dismissPopup(){
  if(suspended){
    const old=suspended;suspended=null;
    document.body.append($('#notice'));
    popup.className=old.type;popup.replaceChildren(...old.nodes);
    cleanup=old.dispose;
    $('section',popup).scrollTop=old.offset;
    old.focus.focus({preventScroll:true});
    return;
  }
  if(reviewing){await resolveClip(reviewing,false);reviewing=null}
  closePopup();
}
// Use the displayed weights and the same local timestamps as the saved card.
// The liquid category can contain milk. Keep its ingredient names intact.
function batchSummary(r,record,times){
  const name=s=>s.replace(/\s+/gu,' ').trim();
  const east=lang==='zh'||lang==='ja';
  const list=items=>items.map(i=>name(i.name)+' '+gramLabel(i.g)).join(east?'、':', ');
  const liquidNames=list(r.ingredients.filter(i=>i.kind==='water'));
  const first=name(r.steps[0].name);
  const mixing=first===breads(lang)[0].steps[0].name;
  const start=mixing?t('mixAt'):t('firstStep')+' ('+first+')';
  const oven=r.steps.findIndex(s=>s.kind==='bake');
  // Keep each local day beside its own event, including across midnight.
  const weekday=ms=>new Date(ms).toLocaleDateString(lang==='zh'?'zh-CN':lang,{weekday:lang==='zh'?'short':'long'});
  const event=(label,ms)=>lang==='en'?label+' on '+weekday(ms)+' at '+clock(ms):weekday(ms)+' '+clock(ms)+' '+label;
  const totalFlour=t('flour')+' '+gramLabel(amount(r,'flour'));
  const liquids=liquidNames&&bytes(liquidNames)<=180?liquidNames:t('water')+' '+gramLabel(amount(r,'water'));
  const actions=[[start,0]];
  if(oven!==-1)actions.push([t('ovenIn'),oven]);
  actions.push([t('ovenOut'),times.length-1]);
  const lines=[totalFlour+(east?'，':', ')+liquids,...actions.map(([label,i])=>event(label,times[i]))];
  const summary=lines.join(east?'。':'. ')+(east?'。':'.');
  // The saved source is readable even when an answer omits a milestone.
  const detail=[[totalFlour,liquids,t(record.state)].join(' · '),
    ...actions.map(([label,i])=>label+' · '+record.localTimes[i])].join('\n');
  // Name the dates explicitly so readers never need to match step indexes
  // against an array of local times or convert startsAt back from UTC.
  const milestones=Object.fromEntries(actions.map(([label,i])=>[label,weekday(times[i])+' '+clock(times[i])]));
  return {summary,detail,milestones};
}
function chatItem(b){
    const r=localized(b.recipe), times=schedule(b);
    const recipe={name:r.name,art:r.art,desc:r.desc,yield:r.yield,tip:r.tip,
      ingredients:r.ingredients.map(i=>({...i,g:round(i.g,6)})),steps:r.steps};
    const localTimes=times.map(ms=>stamp(ms));
    const record={version:1,lang,recipe,state:b.state,localTimes,startsAt:new Date(times[0]).toISOString(),
      actualMinutes:b.actual.map(a=>round(a.ms/MIN)),liquidPercent:round(liquid(r)),
      readings:b.logs.map(l=>({step:l.step+1,roomC:l.temp,rise:round(l.height/l.mark)}))};
    // The optional first field leaves version 1 and earlier JSON readers intact.
    const {summary,detail,milestones}=batchSummary(r,record,times);
    const pack=data=>{
      const weights=r.ingredients.map(i=>i.name.replace(/\s+/gu,' ').trim()+' '+gramLabel(i.g)).join(lang==='zh'||lang==='ja'?'、':', ');
      const totals=[t('water')+' '+gramLabel(amount(r,'water'))+' ('+record.liquidPercent+t('ofFlour')+')',
        t('allIn')+' '+round(amount(r))+' g'];
      const weighing=[...(bytes(weights)<=900?[t('weigh')+' · '+weights]:[]),...totals].join(' · ');
      // A line break between fields gives each value its own source line in Chat.
      const fields={summary,weights:weighing,...data,milestones};
      return '{'+Object.entries(fields).map(([key,value])=>
        JSON.stringify(key)+':'+JSON.stringify(value,null,key==='milestones'?2:0)
      ).join(',\n')+'}';
    };
    const item={label:r.name,detail,content:pack(record)};
    if(bytes(item)<15000) return item;
    // Preserve the entire formula and all timings, with a visible scope label
    // in the picker and on the frozen card. Never cut through a record.
    const compact={...record,compact:true,readings:[],scope:t('compact'),
      recipe:{name:r.name,art:r.art,ingredients:recipe.ingredients,steps:r.steps.map(({name,min,kind})=>({name,min,kind,how:''}))}};
    const short={label:r.name,detail:t('compact')+'\n'+item.detail,content:pack(compact)};
    return bytes(short)<15000?short:null;
}
async function items(){
  const entries=[];
  const current=screen==='plan'?batch?.id:null;
  const candidates=await cove.sql.query("SELECT id,length(body) AS size FROM bakery WHERE kind='bake' ORDER BY CASE WHEN id=? THEN 0 ELSE 1 END, touched DESC, rowid DESC LIMIT 24",[current||'']);
  for(const row of await readBodies('bake',candidates)){
    const item=chatItem(JSON.parse(row.body));
    if(item&&bytes([...entries,item])<59500)entries.push(item);
  }
  return {items:entries};
}
function toast(text) {
  const el=$('#notice');
  (popup.open?popup:document.body).append(el);
  el.hidden=false;el.textContent=text;
  clearTimeout(hideToast);hideToast=setTimeout(()=>el.hidden=true,2500);
}
function fail(error){toast(t(readOnly()?'readOnly':error?.message==='conflict'?'conflict':'error'))}
function closePopup(){
  suspended?.dispose?.();suspended=null;
  cleanup?.();cleanup=null;
  if(!popup.open) return;
  const notice=$('#notice');
  notice.hidden=true;document.body.append(notice);
  popup.close();popup.innerHTML='';
  const {act,value}=returnFocus?.dataset||{};
  const target=returnFocus?.isConnected?returnFocus:$$('[data-act]').find(el=>el.dataset.act===act&&el.dataset.value===value);
  target?.focus?.({preventScroll:true});
}
function modal(title,body,foot='',type=''){
  if(!popup.open) returnFocus=document.activeElement;
  cleanup?.();cleanup=null;
  const notice=$('#notice');
  notice.hidden=true;document.body.append(notice);
  popup.className=type;
  popup.innerHTML=`<header><img src="icon.png" alt=""><h2 id="title">${esc(title)}</h2>${tool('close','close','close')}</header>
  <section>${body}</section>${foot?`<footer>${foot}</footer>`:''}`;
  if(!popup.open)popup.showModal();
  $('section',popup).scrollTop=0;
  $('button',popup).focus({preventScroll:true});
}
popup.addEventListener('cancel',e=>{e.preventDefault();if(!busy){busy=true;dismissPopup().catch(fail).finally(()=>busy=false)}});
popup.addEventListener('keydown',e=>{
  if(e.key!=='Tab')return;
  const controls=$$('button:enabled,input:enabled,textarea:enabled,summary,[tabindex="0"]',popup).filter(a=>a.offsetWidth>0);
  if(document.activeElement===(e.shiftKey?controls[0]:controls.at(-1))){e.preventDefault();(e.shiftKey?controls.at(-1):controls[0]).focus()}
});
const paths={
 plan:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 library:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 journal:'M6 3h14v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M8 3v18m4-12h4m-4 4h3',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 settings:'M4 6h16M4 12h16M4 18h16M9 4v4m7 2v4m-9 2v4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2',
 close:'M6 6l12 12M18 6 6 18', arrow:'M5 12h14m-6-6 6 6-6 6',
 calendar:'M6 5h14v16H4V5h2M8 3v5m8-5v5M4 11h16',
 camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 tick:'M4 13l5 5L20 6', edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l-4 4',
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
const btn=(act,label,cls='btn',extra='')=>`<button type="button" class="${cls}" data-act="${act}" ${extra}>${label}</button>`;
const tool=(act,glyph,title)=>btn(act,icon(glyph),'tool',`aria-label="${t(title)}" title="${t(title)}"`);
const action=(act,label=act)=>btn(act,t(label),'btn primary');
const cancel=()=>btn('close',t('cancel'));
const art=r=>`<img class="bread" src="art/${r.art}.webp" alt="">`;
const supportsCamera=()=>supported('camera.capture')&&supported('media.put')&&!readOnly();
const field=(id,title,value,min,max,step='any')=>`<label>${t(title)}<input id="${id}" type="number" min="${min}" max="${max}" step="${step}" value="${value}" inputmode="decimal" required></label>`;
function validate(root){
  const bad=$('input:invalid',root);
  if(!bad)return true;
  bad.focus();toast(t('invalid'));return false;
}
let soundEngine, greeted=0;
function ping(freq=520){
  if(prefs.mute||!prefs.fx||document.hidden||!document.hasFocus())return;
  try {
    const ac=soundEngine??=new AudioContext(),g=ac.createGain(),o=ac.createOscillator();
    o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.33,ac.currentTime+.08);
    g.gain.value=.001;g.gain.linearRampToValueAtTime(prefs.volume*.0012,ac.currentTime+.012);
    g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.27);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.28);
  } catch {}
}
function play(){
  music.volume=prefs.volume/160;
  if(prefs.mute||!prefs.music||document.hidden||!document.hasFocus())music.pause();
  else music.play().catch(e=>{if(e.name!=='AbortError')toast(t('quiet'))});
}
function header(){
  document.documentElement.lang=lang==='zh'?'zh-Hans':lang;
  document.body.classList.toggle('reduce',prefs.reduce);
  sky.innerHTML=`<div class="wall"><h1>Doughlight</h1><p>${t('tag')}</p></div>${btn('hello','<i></i><i></i><i></i>','pip',`aria-label="${t('hello')}"`)}`;
  $('#toolbar').innerHTML=`<nav><div class="tabs">${['plan','library','journal'].map(key=>btn(key,icon(key)+t(key)+(key==='journal'&&bakes.length?` <small>${bakes.length}</small>`:''),'tab',screen===key?'aria-current="page"':'')).join('')}</div>
    <div class="tools">${tool('sound',prefs.mute?'mute':'sound',prefs.mute?'play':'mute')}${tool('help','help','help')}${tool('settings','settings','settings')}</div></nav>
    ${readOnly()?`<p class="strip">${t('readOnly')}</p>`:''}
    <div id="inbox" aria-live="polite"></div>`;
  renderInbox();
}
function settings(){
  const toggle=k=>`<label class="lever">${t(k)}<input type="checkbox" aria-label="${t(k)}" data-pref="${k}" ${(k==='sound'?!prefs.mute:k==='motion'?prefs.reduce:prefs[k])?'checked':''}></label>`;
  modal(t('settings'),`<div class="radioCase">
    <div class="speaker">${woodcut('radio')}<span><i></i>${t('stove')}</span><small>${t('silent')}</small></div>
    <div class="switches">${toggle('sound')}${toggle('music')}${toggle('fx')}
    <div class="tuner"><div class="spread"><label for="radioVolume">${t('volume')}</label><output for="radioVolume" id="loudness">${prefs.volume}%</output></div>
    <input id="radioVolume" aria-label="${t('volume')}" type="range" min="0" max="100" value="${prefs.volume}" data-pref="volume"></div></div>
    </div><div class="settingTray"><strong>${t('language')}</strong>
    <div class="languages">${Object.entries({en:'English',zh:'简体中文',ja:'日本語',ko:'한국어'}).map(([k,v])=>btn('lang',v,'langKey',`data-value="${k}" aria-pressed="${lang===k}"`)).join('')}</div>
    ${toggle('motion')}</div>`,'','radio');
}
function editor(recipe=null,clip=null){
  modal(recipe?t('edit'):t('add'),'<div id="editor"></div>','','wide folio');
  cleanup=recipeEditor({root:$('#editor'),lang,recipe:clone(recipe),clip:clone(clip),clips:clone(clips),close:closePopup,notify:toast,
    save:async r=>{
      const previous=recipe?.id===r.id?recipe:null;
      const saved=await storeRow('recipe',{...r,id:r.id||uuid(),rev:previous?.rev});
      recipes=putFirst(recipes,saved);
      closePopup();draft(saved);draw();toast(t('savedRecipe'));
    }});
}
function asOwn(r) {
  const ingredients=r.ingredients.map(i=>({...i,g:round(i.g,4)}));
  editor({...r,id:'',rev:undefined,ingredients});
}

function clockFace(){
  const marks=Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6})" d="M0 -92v${i%5?4:8}" stroke-width="${i%5?1:2.4}"/>`).join('');
  const numbers=Array.from({length:12},(_,i)=>`<text x="${71*Math.sin(i*Math.PI/6)}" y="${-71*Math.cos(i*Math.PI/6)+6}">${i||12}</text>`).join('');
  return `<div class="clock" role="slider" aria-label="${t('dial')}" tabindex="0" aria-valuemin="0" aria-valuemax="1439">
    <svg viewBox="-100 -100 200 200" aria-hidden="true"><circle r="96"/><circle r="94"/>${marks}${numbers}
    <g class="sun"><path d="M-31 27h62m-23 4h15m-37 0h14m-25 4h18m6 0h22M-16 27a16 16 0 0 1 32 0"/>
    ${Array.from({length:17},(_,i)=>`<path d="M0 9v-${i%2?12:7}" transform="rotate(${(i-8)*10} 0 27)"/>`).join('')}</g>
    <path id="hourHand" d="M0 -54L-5 -36 0 10 5 -36Z"/><path id="minuteHand" d="M0 -80L-3 -60 0 16 3 -60Z"/>
    <circle r="5" fill="#dfaa52" stroke-width="2"/></svg></div>`;
}
function clockPanel(){
 return `<section class="timer"><h2 class="ornament">${t('out')}</h2>
  ${btn('day',icon('calendar')+'<span id="date"></span>','day')}
  <div class="clockPrint">${clockFace()}</div>
  <div class="adjust">${btn('earlier','−','round',`aria-label="${t('earlier')}"`)}
    ${btn('day','','display','id="face"')}${btn('later','+','round',`aria-label="${t('later')}"`)}</div>
  <small class="hint">${t('drag')}</small>
  <div class="start"><span>${t('begin')}</span><strong id="startTime"></strong></div>
  <div id="past" hidden class="hint">${t('past')}</div>
  <div class="row decisions">${btn('planSave',t('planSave'))}${action('start')}</div>
  ${batch.id?`<div class="row centered">${changed?btn('reset',t('reset'),'link'):share()}${btn('new',t('new'),'link')}</div>`:''}</section>`;
}
function timeline(){
  const steps=batch.recipe.steps, times=schedule(batch);
  let prev='';
  return `<div class="steps">${times.map((time,i)=>{
    const step=steps[i],done=i<batch.index,now=i===batch.index && batch.state!=='planned';
    const day=dateLabel(time);
    const flag=prev===day?'':`<div class="divider">${day}</div>`;prev=day;
    const line=step?`<details class="${done?'checked':now?'current':''}" style="--i:${i}">
      <summary><time>${clock(time)}</time><i class="${step.kind}"></i><span>${esc(step.name)}</span><small>${done?'✓ '+duration(Math.round(batch.actual[i].ms/MIN)):duration(Math.round(step.min+(now?batch.extra:0)))}</small></summary>
      <p>${esc(step.how||step.name)}</p></details>`:`<div class="arrival"><time>${clock(time)}</time><i></i>${t('out')}</div>`;
    return flag+line;
  }).join('')}</div>`;
}
function setTarget(ms,mark=true){
  const d=new Date(ms), minutes=d.getHours()*60+d.getMinutes();
  if(mark)changed=true;
  batch.target=ms;
  $('#face').textContent=clock(ms);$('#date').textContent=dateLabel(ms);
  $('.clock').setAttribute('aria-valuenow',minutes);
  $('.clock').setAttribute('aria-valuetext',stamp(ms));
  $('#hourHand').setAttribute('transform','rotate('+minutes/2+')');
  $('#minuteHand').setAttribute('transform','rotate('+minutes*6+')');
  const start=ms-MIN*total(batch.recipe);
  $('#startTime').textContent=stamp(start);
  $('#past').hidden=start>=Date.now();
  $('[data-act="planSave"]').disabled=start<Date.now()||(!changed&&!!batch.id);
  if(!mark)return;
  const open=$$('.steps details').map(d=>d.open);
  $('#timeline').innerHTML=timeline();
  $$('.steps details').forEach((d,i)=>d.open=!!open[i]);
  if(batch.id && $('[data-act="share"]'))$('[data-act="share"]').outerHTML=btn('reset',t('reset'),'link');
}
function windDial(){
  const dial=$('.clock');setTarget(batch.target,false);
  let mode=0,origin;
  function move(e){
    const box=dial.getBoundingClientRect(), x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2;
    if(e.type==='pointerdown') {
      mode=Math.hypot(x,y)<box.width*.295?12:60;
      origin=batch.target;
      dial.focus();dial.setPointerCapture(e.pointerId);
    }
    if(!mode)return;
    const n=new Date(batch.target);
    const angle=(Math.atan2(x,-y)/Math.PI+2)%2;
    const pos=Math.round(angle*mode/2);
    const prev=mode===12?n.getHours()%12:n.getMinutes();
    let diff=pos-prev;
    if(diff>mode/2)diff-=mode;
    if(diff<-mode/2)diff+=mode;
    if(diff)setTarget(batch.target+diff*(mode===12?60:1)*MIN);
  }
  dial.onpointerdown=move;dial.onpointermove=move;
  dial.onpointerup=()=>{mode=0;ping(435)};
  dial.onpointercancel=()=>{mode=0;setTarget(origin)};
  dial.onkeydown=e=>{
    const offset={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageUp:60,PageDown:-60}[e.key];
    if(offset){e.preventDefault();setTarget(batch.target+offset*MIN)}
    if(e.key==='Enter')datePicker();
  };
}
let chosenDay;
function datePicker(){
  const d=new Date(batch.target);chosenDay=+d;
  const days=Array.from({length:21},(_,i)=>{
    const v=new Date();v.setDate(v.getDate()+i);v.setHours(12,0,0,0);
    if(d.toDateString()===v.toDateString()) chosenDay=+v;
    return btn('pickDay',`<small>${v.toLocaleDateString(lang,{weekday:'short'})}</small>${v.getMonth()+1}/${v.getDate()}`,'dateBtn',`data-value="${+v}" aria-pressed="${chosenDay===+v}"`);
  });
  const nudge=(id,step)=>btn('nudge',step===1?'+':'−','dialKey',`data-field="${id}" data-value="${step}" aria-label="${t(id)} ${step===1?'+':'−'} 1"`);
  const tumbler=(id,value,max)=>`<div class="tumbler">${nudge(id,-1)}${field(id,id,pad(value),0,max,1)}${nudge(id,1)}</div>`;
  modal(t('out'),`<div class="calendar">
    <div class="cal-head">${woodcut('clock')}<h3 id="calDay">${dateLabel(chosenDay,true)}</h3></div>
    <div class="days">${days.join('')}</div>
    <div class="clockwork">${tumbler('hour',d.getHours(),23)}<b>:</b>${tumbler('minute',d.getMinutes(),59)}</div>
    <div class="punch"><small>${t('firstStep')}</small><output id="mixPreview"></output></div></div>`,
    cancel()+action('setDay','apply'),'calendarWindow');
  $('#hour').oninput=$('#minute').oninput=previewDay;
  previewDay();
  $('.dateBtn[aria-pressed="true"]')?.focus();
}
function previewDay(){
  const date=new Date(chosenDay);
  date.setHours(+$('#hour').value,+$('#minute').value,0,0);
  $('#mixPreview').textContent=$('input:invalid',popup)||date.getHours()!==+$('#hour').value?'—':stamp(+date-total(batch.recipe)*MIN);
}
function scaleDialog(){
  const r=batch.recipe, flour=amount(r,'flour'), water=amount(r,'water');
  modal(t('scale'),`<div class="weighing"><div class="instrument">
    <div class="scaleEngraving">${woodcut('balance')}</div>
    <div class="scaleKeys"><div class="fields">${field('flour','flour',round(flour),10,10000)}${field('ratio','ratio',round(flour/amount(base,'flour'),5),.00001,1000)}</div>
    <div class="multipliers">${[.5,1,1.5,2].map(n=>btn('multiple',n+'×','dialKey',`data-value="${n}" aria-pressed="${n===flour/amount(base,'flour')}"`)).join('')}</div>
    ${water?`<div class="fields">${field('water','water',round(water,3),.001,20000)}${field('liquid','water',round(liquid(r),4),.001,200)}</div>`:''}</div></div>
    <div class="weighSlip"><div class="recipeTag">${art(r)}<div><small>${t('previewSlip')}</small><h3>${esc(r.name)}</h3></div></div>
    <div id="scaled" aria-live="polite">${table(r)}</div><p class="hint">${t('scaleHint')}</p></div></div>`,cancel()+action('applyScale','apply'),'scaleWindow');
  const flourInput=$('#flour'),percent=$('#liquid'),multiple=$('#ratio'),grams=$('#water');
  [flourInput,multiple,grams,percent].filter(Boolean).forEach((el,i)=>{
    el.parentElement.firstChild.textContent+=[' · g',' · ×',' · g',' · %'][i];
    el.oninput=()=>{
      if(el===multiple)flourInput.value=round(el.valueAsNumber*amount(base,'flour'),4);
      const f=flourInput.valueAsNumber;
      if(el!==multiple)multiple.value=round(f/amount(base,'flour'),6);
      if(grams){
        if(el===grams)percent.value=round(100*grams.valueAsNumber/f,6);
        else grams.value=round(f*percent.valueAsNumber/100,4);
      }
      $$('[data-act=multiple]',popup).forEach(b=>b.ariaPressed=String(+b.dataset.value===multiple.valueAsNumber));
      const output=$('#scaled');
      if($('input:invalid',popup)){
        if(!output.style.minHeight)output.style.minHeight=output.offsetHeight+'px';
        output.textContent=t('range');
      }else{
        output.style.minHeight='';
        output.innerHTML=table(scaled(base,f,percent?.valueAsNumber));
      }
    };
  });
  flourInput.focus();flourInput.select();
}
function share(){
  const review=supported('ui.reviewContext')&&typeof cove.ui.reviewContext==='function';
  return (review?btn('share',t('share'),'link'):'')+btn('summary',t('digest'),'link');
}
function copySummary(error=false){
  const times=schedule(batch);
  const {summary}=batchSummary(localized(batch.recipe),{state:batch.state,localTimes:times.map(stamp)},times);
  modal(t('digest'),`<div class="stack"><div class="imprint">${woodcut('book')}<p>${t(error?'shareError':'copyHint')}</p></div>
    <textarea readonly rows="7" aria-label="${t('digest')}">${esc(summary)}</textarea></div>`,
    !error&&ctx.surface==='panel'&&supported('chat.addToDraft')&&typeof cove.chat?.addToDraft==='function'?
      action('draftSummary'):'','mail');
  $('textarea',popup).select();
}
function formula(){
  const r=batch.recipe;
  return `<section class="formula"><div class="recipeTag">${art(r)}<div><h2>${esc(r.name)}</h2>
    ${batch.state==='planned'?btn('library',t('change')+icon('arrow'),'link'):`<small>${t(batch.state)} · ${dateLabel(schedule(batch).at(-1))}</small>`}</div></div>
   <div class="spread quantities"><div><small>${t('flour')}</small><strong>${round(amount(r,'flour'))} g</strong></div><div><small>${t('water')}</small><strong>${round(liquid(r))}%</strong></div>
   ${batch.state==='planned'?btn('scale',icon('edit')+t('scale'),'btn scale'):''}</div>
   <details class="formulaList" ${innerWidth>800?'open':''}><summary>${t('formula')}</summary>
    ${table(r,true,batch.checks)}${r.yield?`<p class="hint">${t('base')} · ${esc(r.yield)}</p>`:''}
    <p class="hint">${t('scaleHint')}</p>${r.source?`<p class="hint">${t('source')} · ${esc(r.source)}</p>`:''}</details>
    ${btn('own',t('own'),'link')}</section>`;
}
function shelf(){
 return `<div class="spread heading"><h2>${t('book')}</h2><div class="row">${clips.length?btn('clips',t('clips')+' · '+clips.length,'link'):''}${action('add')}</div></div>
  <div class="spread filters"><div class="row">${['all','mine'].map((k,i)=>btn('filter',t(k),'btn',`data-value="${i}" aria-pressed="${!i}"`)).join('')}</div>
    <input id="find" aria-label="${t('search')}" placeholder="${t('search')}"></div>
  <div class="shelf"></div>`;
}
function filterBook(){
  const query=$('#find').value.toLocaleLowerCase().trim(),mine=$('[data-value="1"][data-act="filter"]').ariaPressed==='true';
  $('.shelf').innerHTML=[...recipes,...mine?[]:breads(lang)].filter(r=>[r.name,...r.ingredients.map(i=>i.name)].join(' ').toLocaleLowerCase().includes(query)).map(r=>
    btn('preview',`${art(r)}<h3>${esc(r.name)}</h3><small>${duration(total(r))} · ${round(liquid(r))}% ${t('water')}${r.rev?' · '+t('mine'):''}</small><p>${esc(r.desc)}</p>`,'tile',`data-value="${esc(r.id)}"`)).join('')||`<p>${t('empty')}</p>`;
}
function preview(r){
  selected=r;
  modal(r.name,`<div class="leaf"><aside><div class="recipeTag">${art(r)}<div>${esc(r.desc)}<p class="hint">${r.yield?esc(r.yield)+' · ':''}${duration(total(r))}</p></div></div>
    <h3>${t('formula')}</h3>${table(r)}</aside><div class="method"><h3>${t('timing')}</h3>${r.steps.map((s,i)=>`<div class="imprint stepCut">${woodcut(s.kind==='rise'?'domed':s.kind==='bake'?'oven':/score|割包|クープ|칼집/iu.test(s.name)?'score':!i?'flour':'fold')}<div><h3>${i+1}. ${esc(s.name)} · ${duration(s.min)}</h3><p>${esc(s.how)}</p></div></div>`).join('')}
    ${r.tip?`<div class="imprint">${woodcut('book')}<blockquote>${esc(r.tip)}</blockquote></div>`:''}${r.source?`<small>${t('source')} · ${esc(r.source)}</small>`:''}
    ${r.rev&&!ctx.phone?btn('eraseRecipe',t('delete'),'link'):''}</div></div>`,
    btn('copyRecipe',t(r.rev?'edit':'own'),'link')+action('choose'),'wide recipeLeaf');
}
function plan(){
  if(batch.state==='done')return review();
  const planned=batch.state==='planned';
  return `<div class="bench ${planned?'':'live'}">${formula()}
   ${planned?clockPanel():current()}
   <section class="agenda"><div class="spread"><h2>${t('timing')}</h2><small>${duration(total(batch.recipe))}</small></div>
   <div id="timeline">${timeline()}</div><p class="hint">${t('timerHelp')}</p></section></div>
   ${planned?'':observations(batch)}`;
}
function current(){
  const r=batch.recipe, i=batch.index, s=r.steps[i], paused=batch.state==='paused';
  return `<section class="activePane stack"><div><small class="kicker">${t('step')} ${pad(i+1)} / ${pad(r.steps.length)} · ${t(batch.state)}</small>
    <h2>${esc(s.name)}</h2></div><div><div class="digits" id="countdown"></div>
    <div class="row centered">${btn(paused?'resume':'pause',t(paused?'resume':'pause'))}${btn('extend',t('extend'))}</div></div>
    <p class="method">${esc(s.how||s.name)}</p>
    ${btn('log',`<img src="art/proof.webp" alt=""><span>${t('log')}<small>${batch.logs.length?t('history')+' · '+batch.logs.length:t('watch')}</small></span>${icon('arrow')}`,'checkIn')}
    ${action('confirm',i===r.steps.length-1?'finish':'confirm')}
    <small>${t('forecast')} · <b id="forecast"></b></small>
    <div class="row centered">${share()}${btn('new',t('new'),'link')}</div></section>`;
}
let lastAlert;
function tick(){
  if(!$('#countdown'))return;
  const now=Date.now(),times=schedule(batch,now),due=times[batch.index+1],left=Math.max(0,Math.ceil((due-now)/1000));
  const key=[batch.id,batch.index,due].join();
  if(!left && lastAlert!==key && batch.state==='active'){lastAlert=key;ping(810)}
  const text=left?[Math.floor(left/3600),Math.floor(left/60)%60,left%60].map(pad).join(':'):t('due');
  if($('#countdown').textContent!==text)$('#countdown').textContent=text;
  if($('#forecast').textContent!==stamp(times.at(-1))){
    $('#forecast').textContent=stamp(times.at(-1));
    if(batch.state==='paused')$('#timeline').innerHTML=timeline();
  }
}
function confirmStep(extend){
  const now=Date.now(),r=batch.recipe,i=batch.index,s=r.steps[i],last=i===r.steps.length-1;
  const used=elapsed(batch,now);
  modal(extend?t('extend'):s.name,`<div class="stack">
   <div class="imprint">${woodcut(extend?'clock':s.kind==='rise'?'domed':s.kind==='bake'?'oven':'fold')}<p>${esc(s.how||s.name)}</p></div>
   <div class="adjustPanel">
   ${field('minutes',extend?'left':'actual',extend?15:round(used/MIN,1),extend?1:0,43200)}
   ${extend?`<div class="multipliers">${[5,15,30].map(n=>btn('more',n+t('m'),'dialKey',`data-value="${n}"`)).join('')}</div>`:''}
   </div>
   <div class="punch"><small>${t('forecast')}</small><output id="adjustFinish"></output></div>
   <p class="hint">${t('riseHelp')}</p></div>`,cancel()+action(extend?'extendSave':'advance',extend?'apply':last?'finish':'reflow'),'adjustWindow');
  const input=$('#minutes');
  input.oninput=()=>{
    $$('[data-act=more]',popup).forEach(b=>b.ariaPressed=String(+b.dataset.value===input.valueAsNumber));
    $('#adjustFinish').textContent=input.validity.valid?stamp(Date.now()+MIN*((extend?+input.value:0)+total({steps:r.steps.slice(i+1)}))):'—';
  };
  input.oninput();input.focus();input.select();
}
const proofPrints=['still','domed','fallen'], crumbPrints=['tight','openCrumb','tunnel'];
const woodcut=k=>`<img alt="" src="art/${({still:'quiet',openCrumb:'open'})[k]||k}.webp">`;
function plate(key,crumb=false){
  return (crumb?crumbPrints:proofPrints).includes(key)?
    `<span class="woodmark">${woodcut(key)}${t(key)}</span>`:'';
}
function atlas(crumb,selected=''){
  const subject=crumb?'crumbPlate':'risePlate';
  return `<div class="atlas" role="group" aria-label="${t(subject)}">
    <strong>${t(subject)}</strong><div class="prints">${(crumb?crumbPrints:proofPrints).map(k=>
      btn('print',woodcut(k)+t(k),'print',`data-value="${k}" aria-pressed="${k===selected}"`)).join('')}</div>
    <small aria-live="polite">${t(selected?selected+'Tip':'choosePlate')}</small></div>`;
}
function guide(){
  const contents=['plan','reference','watch','scale','clips','journal'];
  const chapter=(print,title,keys)=>`<div id="guide-${title}" class="imprint" tabindex="-1">${woodcut(print)}<div><h3>${t(title)}</h3>${keys.map(k=>`<p>${t(k)}</p>`).join('')}</div></div>`;
  modal(t('help'),`<div class="handbook">
    <div class="bookTabs">${woodcut('book')}${contents.map((name,i)=>btn('chapter',`<small>${pad(i+1)}</small>${t(name)}`,'bookmark',`data-value="${name}"`)).join('')}</div>
    <div class="manual">
    ${chapter('clock','plan',['clockHelp','timerHelp'])}
    <div id="guide-reference" tabindex="-1"><h3>${t('reference')}</h3>
      <div class="diptych">${atlas(false,'domed')}${atlas(true,'openCrumb')}</div></div>
    ${chapter('fold','watch',['riseHelp'])}
    ${chapter('flour','scale',['scaleHint'])}
    ${chapter('letters','clips',['clipHelp'])}
    ${chapter('oven','journal',supportsCamera()?['journalHelp','photoHelp']:['journalHelp','notesOnly'])}
  </div></div>`,'','wide guideWindow');
  const section=$('section',popup),tabs=$$('.bookmark',popup);
  section.onscroll=()=>{
    const edge=section.getBoundingClientRect().top+section.clientHeight*.12;
    const current=contents.filter(k=>$('#guide-'+k).getBoundingClientRect().top<=edge).at(-1);
    tabs.forEach(b=>b.ariaPressed=String(b.dataset.value===(current||'plan')));
  };
  section.onscroll();
  tabs.forEach(b=>b.onclick=()=>{
    const target=$('#guide-'+b.dataset.value);
    target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
  });
}
let logDraft, photoDraft, editing, photoChanged;
function photoField(id){
  if(!supportsCamera())return (supported('media.get')?photo(id):'')+'<small>'+t('notesOnly')+'</small>';
  return `<div class="stack camera">
    <div id="photoPreview">${photo(id)}</div>
    <div class="row">${btn('camera',icon('camera')+t('photo'))}
    ${btn('detach',t('removePhoto'),'link',id?'':'hidden')}</div>
    <small>${t('photoHelp')}</small></div>`;
}
function photo(id){
  return id&&supported('media.get')?`<img data-media="${esc(id)}" alt="${t('missing')}">`:'';
}
async function showPhotos(root){
  if(!supported('media.get'))return;
  for(const el of $$('img[data-media]',root)){
    if(!el.isConnected)continue;
    try{
      const result=await cove.media.get({id:el.dataset.media});
      if(result?.dataUrl) el.src=result.dataUrl;
    }catch{}
  }
}
function observe(index=-1,crumb=false){
  editing=index;
  const previous=batch.logs.filter(l=>l.step===batch.index).at(-1);
  logDraft=clone(crumb?{note:batch.notes,rating:batch.rating,photo:batch.photo,print:batch.print}:batch.logs[index]||
    {step:batch.index,mark:previous?.mark??30,height:previous?.height??30,temp:previous?.temp??'',note:''});
  photoDraft=null;photoChanged=false;
  const jar=`<div class="jar">
      <div class="glass"><div id="dough"><i></i></div></div>
      ${['mark','height'].map(k=>`<div role="slider" id="${k}" tabindex="0" aria-label="${t(k)}" aria-valuemin="5" aria-valuemax="100"><span></span></div>`).join('')}
      <b id="growth"></b></div>`;
  modal(crumb?t('crumb'):t('watch'),`<div class="observation">
    ${crumb?`<div class="stack">${art(batch.recipe)}<blockquote>${esc(batch.recipe.tip||batch.recipe.name)}</blockquote>
     <strong>${t('rating')}</strong><div class="stars">${[1,2,3,4,5].map(i=>btn('rate','★','star',`data-value="${i}" aria-label="${t('rating')} ${i}" aria-pressed="${i<=logDraft.rating}"`)).join('')}</div></div>`:
      `<div class="sample">${jar}<div class="legend"><span>● ${t('mark')}</span><span>● ${t('height')}</span></div>
      <div class="bandMeter"><span>${t('gained')}<output id="gain"></output></span>${btn('bandReset',t('bandReset'),'link')}</div>
      <p class="hint">${t('jarHelp')}</p></div>`}
    <div class="stack">
    ${crumb?'':`<div class="ambient"><h3>${esc(batch.recipe.steps[logDraft.step].name)}</h3>${field('temp','temp',logDraft.temp??'',-30,60).replace('required','')}</div>`}
    <label>${t(crumb?'crumbHint':'note')}<textarea maxlength="800" id="note" rows="3">${esc(logDraft.note)}</textarea></label>
    ${atlas(crumb,logDraft.print)}${photoField(logDraft.photo)}</div></div>`,
    (index>=0?btn('eraseLog',t('delete'),'link'):'')+cancel()+action(crumb?'saveCrumb':'saveLog','save'),'wide checkWindow');
  showPhotos(popup);
  if(!crumb)wireJar();
}
function wireJar(){
  const paint=()=>{
    const {height,mark}=logDraft;
    $('#growth').textContent=round(height/mark)+'×';
    $('#gain').textContent=(height>mark?'+':'')+round((height/mark-1)*100,1)+'%';
    $('[data-act=bandReset]',popup).disabled=height===mark;
    $('#dough').style.height=height+'%';
    for(const key of ['height','mark']){
      const el=$('#'+key);
      el.style.bottom=(17+logDraft[key]*.575)+'%';el.ariaValueNow=String(logDraft[key]);
    }
  };
  paint();
  for(const key of ['height','mark']){
    const el=$('#'+key);
    const adjust=v=>{logDraft[key]=Math.max(5,Math.min(100,Math.round(v)));paint()};
    el.onpointerdown=e=>{el.focus();el.setPointerCapture(e.pointerId)};
    el.onpointermove=e=>{
      if(!el.hasPointerCapture(e.pointerId))return;
      const box=$('.glass').getBoundingClientRect();
      adjust((box.bottom-e.clientY)*100/box.height);
    };
    el.onpointerup=()=>ping(key==='height'?720:430);
    el.onkeydown=e=>{
      const diff={ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,ArrowRight:1,Home:-100,End:100}[e.key];
      if(diff){e.preventDefault();adjust(logDraft[key]+diff)}
    };
  }
}
async function capture(){
  try{
    const response=await cove.camera.capture({count:1});
    if(!response?.photos?.[0])return;
    photoDraft=response.photos[0].dataUrl;
    photoChanged=true;
    const img=new Image();img.src=photoDraft;img.alt=t('photo');
    $('#photoPreview').replaceChildren(img);
    $('[data-act=detach]').hidden=false;
    $('footer .primary',popup).textContent=t('photoSave');
    img.scrollIntoView({block:'nearest'});
  }catch{toast(t('denied'))}
}
function idsOf(b){return [b.photo,...b.logs.map(l=>l.photo)].filter(Boolean)}
async function releaseMedia(ids){
  if(ctx.phone||!supported('media.remove')||!ids.length)return;
  const used=new Set((await rows('bake')).flatMap(idsOf));
  for(const id of new Set(ids))if(!used.has(id))await cove.media.remove({id}).catch(()=>{});
}
async function saveObservation(crumb){
  if(!validate(popup))return;
  if(readOnly())return toast(t('readOnly'));
  const b=clone(batch),old=logDraft.photo;
  if(photoChanged)logDraft.photo=photoDraft?(await cove.media.put({dataUrl:photoDraft})).id:null;
  logDraft.note=$('#note').value.trim();
  if(crumb)Object.assign(b,{notes:logDraft.note,rating:logDraft.rating,photo:logDraft.photo,print:logDraft.print});
  else{
    logDraft.temp=$('#temp').value===''?null:+$('#temp').value;
    if(editing>=0) b.logs[editing]=logDraft;
    else b.logs.push({...logDraft,time:Date.now(),elapsed:elapsed(b,Date.now())});
  }
  await commit(b);
  if(old&&old!==logDraft.photo)await releaseMedia([old]);
}
function observations(b){
  if(!b.logs.length)return '';
  return `<section class="logs"><h2>${t('history')}</h2><div class="shelf">${b.logs.map((l,i)=>btn('editLog',`${photo(l.photo)}<strong>${esc(b.recipe.steps[l.step].name)} · ${round(l.height/l.mark)}×</strong>
    <small>${stamp(l.time)}${l.temp!=null?' · '+l.temp+'°C':''} · +${duration(Math.round(l.elapsed/MIN))}</small>${plate(l.print)}<p>${esc(l.note)}</p>`,'entry stack',`data-value="${i}"`)).reverse().join('')}</div></section>`;
}
function riseTime(b){return duration(Math.round(sum(b.actual.map((a,i)=>b.recipe.steps[i].kind==='rise'?a.ms:0))/MIN))}
function summary(b){
  const r=localized(b.recipe),temps=b.logs.filter(l=>l.temp!=null).map(l=>l.temp);
  return `<article class="stack">
    <div class="recipeTag">${art(r)}<div><h2>${esc(r.name)}</h2><small>${stamp(b.finished)}</small><div class="rated">${'★'.repeat(b.rating)}</div></div></div>
    ${photo(b.photo)}${plate(b.print,true)}
    <div class="metrics">${[[t('flour'),round(amount(r,'flour'))+' g'],[t('water'),round(liquid(r))+'%'],[t('rise'),riseTime(b)],[t('temp'),temps.length?round(sum(temps)/temps.length,1)+'°C':'—']].map(([label,v])=>`<div><small>${label}</small><strong>${v}</strong></div>`).join('')}</div>
    ${b.notes?`<blockquote>${esc(b.notes)}</blockquote>`:''}
    ${b.logs.map(l=>`<small>${plate(l.print)}${esc(r.steps[l.step].name)} · ${round(l.height/l.mark)}× · ${l.temp??'—'}°C · ${esc(l.note)}</small>`).join('')}
    </article>`;
}
function review(){
  const b=batch;
  return `<div class="review"><div class="stack">${summary(b)}
    ${action('crumb')}<div class="imprint">${woodcut('oven')}<p>${esc(b.recipe.tip||b.recipe.name)}</p></div>
    <div class="row">${btn('again',t('again'))}${b.recipe.steps.some((s,i)=>s.kind==='rise'&&b.actual[i].ms>=MIN)?btn('adapt',t('adapt')):''}${btn('own',t('own'))}${bakes.filter(a=>a.state==='done').length>1?btn('compare',t('compare')):''}</div>
    <div class="row">${share()}${btn('new',t('new'),'link')}</div>
    <details><summary>${t('formula')}</summary>${table(b.recipe)}</details></div>
    <section><h2>${t('timing')}</h2>${timeline()}</section></div>${observations(b)}`;
}
function journal(){
  const sorted=bakes.toSorted((a,b)=>Number(a.state==='done')-Number(b.state==='done'));
  return `<div class="spread heading"><h2>${t('journal')}</h2>${action('new')}</div>
   ${bakes.length?`<div class="shelf records">${sorted.map(b=>{
    const r=localized(b.recipe);
    return `<div class="entry"><button class="stack" type="button" data-act="reopen" data-value="${b.id}">
      ${b.photo?photo(b.photo):art(r)}
      <small class="kicker">${t(b.state)} · ${stamp(schedule(b).at(-1))}</small>
      <h3>${esc(r.name)}</h3>
      <small>${round(amount(r,'flour'))} g · ${round(liquid(r))}% ${t('water')} · ${b.state==='done'?riseTime(b):esc(r.steps[b.index].name)}</small>
      <span class="rated">${'★'.repeat(b.rating)}</span></button>
      <div class="spread">${btn('repeat',t('again'),'link',`data-value="${b.id}"`)}${ctx.phone?'':btn('erase',t('delete'),'link',`data-value="${b.id}"`)}</div></div>`;
  }).join('')}</div>`:`<div class="empty stack"><img src="icon.png" alt=""><h2>${t('emptyJournal')}</h2><p>${t('journalHelp')}</p>${action('library')}</div>`}`;
}
function compare(other){
  const options=bakes.filter(b=>b.state==='done'&&b.id!==batch.id);
  const b=other||options[0];
  const avg=x=>{
    const recorded=x.logs.map(l=>l.temp).filter(k=>k!=null);
    return recorded.length?sum(recorded)/recorded.length:null;
  };
  const proof=x=>Math.round(sum(x.actual.map((a,i)=>x.recipe.steps[i].kind==='rise'?a.ms:0))/MIN);
  const delta=(read,unit='')=>{
    const a=read(batch),ref=read(b),value=round(a-ref,1);
    return a==null||ref==null?'—':(value>0?'+':'')+value+unit;
  };
  modal(t('compare'),`<div class="pickReference"><strong>${t('select')}</strong><div>${options.map(o=>btn('against',esc(localized(o.recipe).name)+' · '+stamp(o.finished),'btn',`data-value="${o.id}" aria-pressed="${b.id===o.id}"`)).join('')}</div></div>
   <div class="differences"><h3>${t('delta')}</h3>${[['rise',delta(proof,' '+t('m'))],['meanTemp',delta(avg)],['liquidDelta',delta(x=>liquid(x.recipe))]].map(([key,val])=>`<span><small>${t(key)}</small><b>${val}</b></span>`).join('')}</div>
   <div class="comparison">${summary(batch)}${summary(b)}</div>`,'','wide compareWindow');
  showPhotos(popup);
}
function draw(scroll=true){
  const focus=document.activeElement?.dataset.act;
  header();
  main.innerHTML=screen==='library'?shelf():screen==='journal'?journal():plan();
  if(screen==='library')filterBook();
  if($('.clock'))windDial();
  if(scroll){window.scrollTo(0,0);$('.steps')?.classList.add('unfold')}
  else if(focus&&!popup.open)$('[data-act="'+focus+'"]')?.focus({preventScroll:true});
  tick();showPhotos(main);
}

let eraseTarget;
function removal(subject,label,detail){
  if(popup.open){
    const notice=$('#notice');notice.hidden=true;document.body.append(notice);
    suspended={nodes:[...popup.childNodes],type:popup.className,focus:document.activeElement,
      offset:$('section',popup).scrollTop,dispose:cleanup};
    cleanup=null;
  }
  modal(t('delete'),`<div class="tear">${woodcut('discard')}
    <div class="stub"><p class="ink-stamp">${t('delete')}</p>
    <h3 dir="auto">${esc(label)}</h3>${detail?`<small dir="auto">${esc(detail)}</small>`:''}</div></div>
    <p class="hint">${t(subject)}</p><h3>${t('remove')}</h3>`,cancel()+action('remove','delete'),'ticket');
  $('footer [data-act=close]',popup).focus({preventScroll:true});
}
async function handle(a,v,el){
  switch(a){
  case 'plan':case 'library':case 'journal':
    if(a!=='plan')await refresh();
    screen=a;draw();break;
  case 'hello':
    toast(t('pip'+(1+greeted++%3)));ping(660+greeted%3*100);
    el.classList.add('bubbling');setTimeout(()=>el.classList.remove('bubbling'),2400);break;
  case 'close':await dismissPopup();break;
  case 'sound':prefs.mute=!prefs.mute;play();ping();header();await storePrefs();break;
  case 'settings':settings();break;
  case 'help':guide();break;
  case 'lang':
    prefs.lang=lang=v;base=localized(base);batch.recipe=localized(batch.recipe);
    draw(false);settings();$('[data-value="'+v+'"]',popup)?.focus();
    await storePrefs();break;
  case 'earlier':case 'later':setTarget(batch.target+(a==='later'?15:-15)*MIN);ping(400);break;
  case 'day':datePicker();break;
  case 'pickDay':
    chosenDay=+v;$$('.dateBtn').forEach(b=>b.ariaPressed=String(el===b));
    $('#calDay').textContent=dateLabel(chosenDay,true);previewDay();break;
  case 'nudge':{
    const input=$('#'+el.dataset.field),period=+input.max+1;
    input.value=pad((((+input.value||0)+ +v)%period+period)%period);previewDay();break;
  }
  case 'multiple':$('#ratio').value=v;$('#ratio').oninput();break;
  case 'more':$('#minutes').value=v;$('#minutes').oninput();break;
  case 'setDay':{
    if(!validate(popup))return;
    const d=new Date(chosenDay); d.setHours(+$('#hour').value,+$('#minute').value,0,0);
    if(d.getHours()!==+$('#hour').value)return toast(t('dateErr'));
    setTarget(+d);closePopup();break;
  }
  case 'scale':scaleDialog();break;
  case 'applyScale':
    if(!validate(popup))return;
    batch.recipe=scaled(base,+$('#flour').value,$('#liquid')?.valueAsNumber);
    batch.checks=[];changed=true;closePopup();draw(false);ping();break;
  case 'filter':$$('[data-act=filter]').forEach(b=>b.ariaPressed=String(el===b));filterBook();break;
  case 'preview':preview([...recipes,...breads(lang)].find(r=>r.id===v));break;
  case 'choose':closePopup();draft(selected);draw();break;
  case 'reset':selectPlan(bakes.find(b=>b.id===batch.id));draw(false);break;
  case 'add':editor();break;
  case 'clips':
    modal(t('clips'),`<div class="archive">${clips.map((clip,index)=>`<div class="clipping">
      ${btn('clipOpen',`<small>${pad(index+1)} · ${esc(clip.source)}</small><b dir="auto">${esc(clip.text.slice(0,100))}</b>`,'entry', 'data-value="'+index+'"')}
      ${ctx.phone?'':btn('eraseClip',t('delete'),'link','data-value="'+index+'"')}</div>`).join('')}</div>`,'','mail');break;
  case 'clipOpen':editor(null,clips[+v]);break;
  case 'eraseClip':
    eraseTarget=clips[+v];removal('deleteClip',eraseTarget.source,eraseTarget.text.slice(0,96));break;
  case 'adapt':{
    const r=batch.recipe;
    const steps=r.steps.map((s,i)=>({...s,min:s.kind==='rise'?Math.max(1,Math.min(2880,Math.round(batch.actual[i].ms/MIN))):s.min}));
    asOwn({...r,steps});toast(t('adaptHelp'));break;
  }
  case 'copyRecipe':selected.rev?editor(selected):asOwn(selected);break;
  case 'own':asOwn(batch.recipe);break;
  case 'new':draft();draw();break;
  case 'repeat':draft(localized(bakes.find(b=>b.id===v).recipe));draw();break;
  case 'again':draft(batch.recipe);draw();break;
  case 'reopen':selectPlan(bakes.find(b=>b.id===v));draw();break;
  case 'planSave':await commit(batch);ping(750);break;
  case 'start':case 'pause':case 'resume':
    await commit(transition(batch,a),a==='start'?'adjusted':'',a==='start');ping();break;
  case 'extend':case 'confirm':confirmStep(a==='extend');break;
  case 'advance':case 'extendSave':{
    if(!validate(popup))return;
    const value=+$('#minutes').value, advance=a==='advance',now=Date.now();
    const ms=round(elapsed(batch,now)/MIN,1)===value?undefined:value*MIN;
    const next=transition(batch,advance?'next':'extend',now,advance?ms:value);
    await commit(next,next.state==='done'?'done':'adjusted',advance);
    if(next.state==='done'){$('.pip').classList.add('bubbling');setTimeout(()=>$('.pip')?.classList.remove('bubbling'),4300)}
    ping(760);break;
  }
  case 'print':{
    const panel=el.closest('.atlas'),picked=el.ariaPressed==='true'?'':v;
    for(const button of $$('.print',panel))button.ariaPressed=String(button.dataset.value===picked);
    $('small',panel).textContent=t(picked?picked+'Tip':'choosePlate');
    if(panel.closest('.observation'))logDraft.print=picked;
    break;
  }
  case 'log':observe();break;
  case 'bandReset':logDraft.height=logDraft.mark;wireJar();$('#height').focus();break;
  case 'editLog':observe(+v);break;
  case 'camera':await capture();break;
  case 'detach':
    photoDraft=null;photoChanged=true;$('#photoPreview').replaceChildren();el.hidden=true;
    $('footer .primary',popup).textContent=t('save');break;
  case 'saveLog':case 'saveCrumb':await saveObservation(a==='saveCrumb');ping();break;
  case 'crumb':observe(-1,true);break;
  case 'rate':logDraft.rating=+v;$$('.star').forEach((star,i)=>star.ariaPressed=String(i<+v));ping(360+80*v);break;
  case 'compare':compare();break;
  case 'against':compare(bakes.find(b=>b.id===v));break;
  case 'eraseRecipe':case 'erase':case 'eraseLog':
    eraseTarget=a==='eraseRecipe'?selected:a==='erase'?bakes.find(b=>b.id===v):null;
    if(a==='erase')removal('deleteBake',localized(eraseTarget.recipe).name,stamp(eraseTarget.finished||eraseTarget.target));
    else if(a==='eraseRecipe')removal('deleteRecipe',selected.name,selected.yield);
    else removal('deleteCheck',batch.recipe.name,batch.recipe.steps[logDraft.step].name+' · '+round(logDraft.height/logDraft.mark)+'×');
    break;
  case 'remove':{
    if(!eraseTarget){
      const b=clone(batch),[removed]=b.logs.splice(editing,1);
      await commit(b);if(removed.photo)await releaseMedia([removed.photo]);return;
    }
    const res=await cove.sql.execute(eraseTarget.text?
      "UPDATE bakery SET kind='receipt',body='{}',rev=rev+1 WHERE id=? AND rev=?":
      'DELETE FROM bakery WHERE id=? AND rev=?',[eraseTarget.id,eraseTarget.rev]);
    if(!res.changes)throw new Error('conflict');
    if(batch.id===eraseTarget.id){const old=screen;draft();screen=old}
    await refresh();closePopup();draw(false);
    if(eraseTarget.recipe)await releaseMedia(idsOf(eraseTarget));
    break;
  }
  case 'summary':copySummary();break;
  case 'draftSummary':{
    const box=$('textarea[readonly]',popup);
    try{
      const result=await cove.chat.addToDraft(box.value);
      if(result?.ok!==true)throw Error('draft');
      closePopup();toast(t('inDraft'));
    }catch{box.select();toast(t('copyHint'))}
    break;
  }
  case 'share':{
    if(!chatItem(batch)){modal(t('share'),esc(t('large')));break}
    try{
      if((await cove.ui.reviewContext())?.ok===false)throw Error('review');
    }catch{copySummary(true)}
    break;
  }
  case 'incoming':
    if(handoff){preview(handoff);handoff=null;renderInbox()}
    else if(pending[0]?.id)reviewClip();
    else if(pending.length){editor(null,pending.shift());renderInbox()}
    break;
  case 'keep':{
    const item=reviewing;
    await resolveClip(item,true);reviewing=null;
    closePopup();
    clips=await rows('clip',60);
    editor(null,item);break;
  }
  case 'dismiss':
    if(handoff){handoff=null;renderInbox()}else await resolveClip(pending[0],false);
    break;
  case 'ack':
    for(const id of [...retryAck])await acknowledge(id);
    toast(t(retryAck.size?'receipt':'received'));break;
  case 'retry':location.reload();break;
  }
}
document.addEventListener('click',async e=>{
  const el=e.target.closest('[data-act]');
  if(!el||busy||el.disabled)return;
  busy=true;
  try{await handle(el.dataset.act,el.dataset.value,el)}
  catch(error){fail(error)}
  finally{busy=false}
});
document.addEventListener('keydown',e=>{
  if(e.target.matches('.dateBtn')&&e.key.startsWith('Arrow')){
    const dates=$$('.dateBtn'),offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:7,ArrowUp:-7}[e.key];
    e.preventDefault();dates[dates.indexOf(e.target)+offset]?.focus();
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='find')filterBook();
  if(e.target.dataset.pref==='volume'){prefs.volume=+e.target.value;music.volume=prefs.volume/160;$('#loudness').textContent=prefs.volume+'%'}
});
document.addEventListener('change',async e=>{
  const el=e.target,k=el.dataset.pref;
  try{
    if(k){
      if(k==='sound')prefs.mute=!el.checked;
      else if(k==='motion')prefs.reduce=el.checked;
      else if(k!=='volume')prefs[k]=el.checked;
      header();play();await storePrefs();
    }
    if(el.dataset.check!=null){
      const b={...batch,checks:$$('[data-check]:checked').map(i=>+i.dataset.check)};
      if(!b.id||changed){batch=b;return}
      if(busy||readOnly()){el.checked=!el.checked;return}
      busy=true;
      try{
        batch=await storeRow('bake',b);
        bakes=putFirst(bakes,clone(batch));
      }catch(error){el.checked=!el.checked;throw error}
      finally{busy=false}
    }
  }catch(error){fail(error)}
});
async function sync(force=false){
  if(!batch||popup.open||busy||changed||document.hidden||!ctx.connected&&ctx.phone)return;
  if(supported('sql.dataVersion')){
    const version=await cove.sql.dataVersion();
    if(!force&&version===localVersion)return;
    localVersion=version;
  }else if(!force)return;
  const id=batch.id;
  await refresh();
  if(popup.open||busy||changed||batch.id!==id)return;
  if(id&&screen==='plan'){
    const b=bakes.find(a=>a.id===id);
    if(!b){draft();draw()}
    else if(b.rev!==batch.rev){selectPlan(b);draw(false)}
  } else if(screen==='journal')draw(false);
}
async function init(){
  await cove.ready;ctx=cove.ui.getContext();
  if(!ctx.phone&&!ctx.readOnly)await cove.sql.migrate(migrations);
  const p=await cove.sql.query("SELECT body FROM bakery WHERE id='prefs'");
  if(p[0])Object.assign(prefs,JSON.parse(p[0].body));
  lang=prefs.lang;
  if(!ctx.phone&&(supported('ui.reviewContext')||supported('actions.register')||ctx.surface==='page'))cove.actions?.register?.('bakes.list',items);
  let deliveries=Promise.resolve();
  cove.ui.onContextChange(c=>{ deliveries=deliveries.then(()=>receive(c)).catch(fail) });
  await refresh();
  const current=bakes.find(b=>b.state!=='done')||bakes[0];
  if(current)selectPlan(current);else draft();
  draw();
  window.addEventListener('focus',()=>{play();sync(true).catch(fail)});
  window.addEventListener('blur',()=>music.pause());
  document.addEventListener('visibilitychange',()=>{play();sync(true).catch(fail)});
  document.addEventListener('pointerdown',()=>{if(!prefs.mute&&music.paused)play()});
  setInterval(tick,500);
  setInterval(()=>sync().catch(()=>{}),6000);
}
init().catch(()=>{main.innerHTML=`<div class="empty stack"><img src="icon.png" alt=""><p>${t('loadError')}</p>${action('retry')}</div>`});

