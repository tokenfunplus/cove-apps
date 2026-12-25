'use strict';

const supports=method=>!!cove.supports?.(method);
const isPhone=()=>cove.ui.getContext().phone===true;
const online=()=>cove.ui.getContext().connected!==false;
let store,ready=false,saving=false,checking=false,pendingSave=null;
let token,epoch=0,checkingFailed=false,remoteChange=false,started=false;
let lastCheck,refreshQueued=false;
let followCove=true;
function syncTheme(){
  if(!followCove)return;
  dark=document.documentElement.dataset.coveTheme==='dark';
  document.documentElement.classList.toggle('dark',dark);
}
new MutationObserver(syncTheme).observe(document.documentElement,{attributes:true,attributeFilter:['data-cove-theme']});
let appearanceQueue=Promise.resolve();
function saveAppearance(){
  render();
  const value={zh,dark,followCove};
  appearanceQueue=appearanceQueue.then(()=>store.remember('appearance',value))
    .catch(()=>toast(tr('Appearance changed for this session only.','外观设置仅在本次有效。')));
}
let statusText='',statusAction='',statusLabel='';

function notice(text='',act='',label=''){
  statusText=text;statusAction=act;statusLabel=label;
  renderSync();
}
function renderSync(){
  const chip=document.querySelector('#nav .workspace');
  if(chip){
    chip.classList.toggle('offline',!online()||checkingFailed||remoteChange);
    chip.querySelector('span').textContent=!online()?tr('Offline','离线'):saving?tr('Saving','保存中'):
      pendingSave||remoteChange||checkingFailed?tr('Check','检查'):isPhone()?tr('Mac','Mac'):tr('Saved','已保存');
  }
  const bar=$('syncNotice');
  bar.hidden=!statusText;
  bar.classList.toggle('saving',saving&&!statusAction);
  bar.innerHTML=esc(statusText)+(statusAction?button(statusAction,statusLabel,'small'):'');
  if(statusAction==='retrySave')bar.innerHTML+=button('dropSave',tr('Discard','放弃'),'small');
  $('app').inert=!!pendingSave;
  const alert=$('editorStatus');
  if(alert)alert.remove();
  if(modal.open&&(remoteChange||!online()||checkingFailed)){
    modal.insertAdjacentHTML('afterbegin',`<p id="editorStatus" role="status">${esc(!online()?tr('Waiting for Mac. Your draft stays here.','等待 Mac 连接，草稿已保留。'):remoteChange?tr('The plan changed. Review both versions when you save.','日程已更新，保存时请核对两个版本。'):tr('Waiting for a fresh schedule.','正在检查最新日程。'))}</p>`);
  }
}
function canWrite(){
  if(!ready||pendingSave||saving)return false;
  if(!online()){
    notice(tr('Disconnected · Keep this view open to retain edits.','连接已断开，请保留此页面。'));
    return false;
  }
  return true;
}
function workspaceSheet(){
  const status=checkingFailed&&online()?tr('Waiting for a fresh schedule','等待日程更新'):remoteChange?tr('New changes available','日程有更新'):!online()?tr('Waiting for Mac','等待 Mac 连接'):isPhone()?tr('Connected to Mac','已连接 Mac'):tr('Saved on this Mac','已保存在这台 Mac 上');
  sheet(tr('Dayflow','Dayflow'),`<div class="budget"><div>${status}<b>${tr('Revision ','版本 ')+revision}</b>${lastCheck?tr("Checked ","上次检查 ")+lastCheck.toLocaleTimeString():""}</div></div>
    <p class="muted">${isPhone()?tr('Keep the pairing window open on your Mac. Changes here update the same schedule.','请保持 Mac 上的配对窗口开启，两端编辑同一份日程。'):tr('Choose Pair a Phone in Cove, then allow this copy of Dayflow. Both views use the same database.','在 Cove 中选择配对手机，授权此 Dayflow 副本。两端使用同一份数据库。')}</p>
    ${planningTools()}
    ${followCove?'':button('autoTheme',tr('Follow Cove theme','跟随 Cove 外观'),'border','sun')}
    ${revision?button('lastSave',tr('Review last save','查看上次保存'),'border','undo'):''}
    ${button('checkFresh',tr('Check for changes','检查更新'),'border','reset')}
    ${supports('ui.reviewContext')||supports('chat.addToDraft')?button('shareDay',tr('Review day for Chat','在对话中预览日程'),'primary','today'):''}`);
}
let cutoff=null;
let expanding=null;
async function loadArchive(){
  if(cutoff==null)return true;
  if(expanding)return expanding;
  const ticket=epoch;
  expanding=(async()=>{
    try{
      const state=await store.load(day);
      if(epoch!==ticket||state.rev!==revision||pendingSave||drag||preview){
        toast(tr('Refresh before opening history.','请先刷新日程再查看历史。'));return false;
      }
      // An old undo snapshot must not delete newly loaded archived tasks.
      const known=new Set(rows.map(t=>t.id));
      const past=state.rows.filter(t=>t.day<cutoff&&!known.has(t.id));
      for(const snapshot of [...undo,...redo])snapshot.rows.push(...clone(past));
      rows.push(...past);cutoff=null;return true;
    }catch{toast(tr('Could not load history. Check the connection.','无法加载历史，请检查连接。'));return false}
    finally{expanding=null}
  })();
  return expanding;
}
function adopt(state){
  lastCheck=new Date();
  cutoff=state.cutoff??null;
  revision=state.rev;token=state.token;rows=state.rows;
  restoreRoutines(rows);
  undo=[];redo=[];preview=null;remoteChange=false;checkingFailed=false;
  epoch++;
}
async function refresh(force=false,silent=false){
  if(checking&&force)refreshQueued=true;
  if(!ready||document.hidden||checking||pendingSave||!online())return;
  const ticket=epoch;
  checking=true;
  const current=()=>epoch===ticket&&!pendingSave&&online();
  try{
    const seen=await store.version();
    if(!current())return;
    lastCheck=new Date();
    if(!force&&!checkingFailed&&seen===token)return;
    const rev=await store.revision();
    const prefs=await store.preference('hours');
    if(!current())return;
    const updatedHours=prefs&&JSON.stringify(hours)!==JSON.stringify(prefs);
    if(updatedHours)hours=prefs;
    checkingFailed=false;
    if(rev===revision){
      token=seen;remoteChange=false;notice();
      if(updatedHours&&!drag&&!preview)render();
      if(force&&!silent)toast(tr('Up to date','已是最新版本'));
      return;
    }
    if(modal.open||preview||drag){
      remoteChange=true;
      notice(tr('New schedule on Mac. Your draft is still open.','Mac 日程已更新，当前草稿已保留。'));
      return;
    }
    const state=await store.update(day,rows,revision,rev,cutoff);
    if(!current()||modal.open||preview||drag)return;
    adopt(state);notice();render();
    toast(tr('Updated from Mac','已从 Mac 更新'));
  }catch{
    if(current()){
      checkingFailed=true;
      notice(tr('Could not check for changes.','无法检查日程更新。'),'checkFresh',tr('Check again','重试'));
    }
  }finally{
    checking=false;
    if(refreshQueued){refreshQueued=false;refresh(true,true)}
  }
}

function changedTasks(before,after){
  const prior=new Map(before.map(t=>[t.id,t]));
  const result=[];
  for(const t of after){
    const old=prior.get(t.id);
    if(JSON.stringify(old)!==JSON.stringify(t))result.push({old,next:t});
    prior.delete(t.id);
  }
  for(const old of prior.values())result.push({old});
  return result;
}
function submitPlan(data,message,kind='edit',targetDay=day,operation){
  if(!canWrite())return;
  data=rebuildDerived(data);
  if(!safe(data)){toast(tr('Check overlapping tasks.','请检查重叠的任务。'));return}
  let change;
  try{change=DayflowStore.prepare(rows,data,revision,operation)}
  catch{toast(tr('Too many changes. Edit fewer tasks together.','变更过多，请分批修改。'));return}
  if(change.batch.length===1){preview=null;render();return}
  // A slow write makes the app inert long enough for the browser to blur
  // the timeline. Remember the task, never a DOM node from the old render.
  const active=document.activeElement;
  const block=active.matches('.block,.handle')&&active.closest('.block');
  const timeline=block?{id:block.dataset.id,resize:active.matches('.handle'),delta:0}:null;
  pendingSave={change,data,message,kind,targetDay,timeline};
  epoch++;
  if(remoteChange){reviewConflict();return}
  writePending();
}
async function writePending(){
  if(!pendingSave||saving||!online())return;
  saving=true;
  notice(tr('Saving on Mac…','正在保存到 Mac…'));
  try{await store.save(pendingSave.change)}
  catch{
    saving=false;
    // Failure of the transport says nothing about the transaction outcome.
    uncertain();
    if(online())await checkReceipt();
    return;
  }
  finishSave();
}
function finishSave(){
  const {data,message,kind,targetDay,change,timeline}=pendingSave;
  const previous={rows,day};
  if(kind==='edit'){undo.push(previous);redo=[]}
  if(kind==='undo'){undo.pop();redo.push(previous)}
  if(kind==='redo'){redo.pop();undo.push(previous)}
  if(undo.length>12)undo.shift();
  const reset=day!==targetDay;
  rows=data;day=targetDay;revision=change.rev;
  token=undefined;saving=false;pendingSave=null;remoteChange=false;checkingFailed=false;
  preview=null;epoch++;
  notice();render(reset);toast(message,true);
  refresh();
  if(!timeline||reset||modal.open||document.hidden)return;
  const block=$('block-'+timeline.id);
  const target=timeline.resize?block?.querySelector('.handle'):block;
  if(!target||!target.getClientRects().length)return;
  if(document.activeElement===document.body)target.focus({preventScroll:true});
  if(timeline.delta&&target===document.activeElement){
    const task=find(rows,timeline.id);
    requestChange({...task,dur:task.dur+timeline.delta});
  }
}
function uncertain(){
  if(pendingSave?.timeline)pendingSave.timeline.delta=0;
  notice(tr('Save unconfirmed. Keep this view open.','保存结果尚未确认，请保留此页面。'),'receipt',tr('Check save status','检查保存状态'));
}
async function checkReceipt(){
  if(!pendingSave||saving)return;
  if(!online()){uncertain();return}
  saving=true;
  notice(tr('Checking the Mac…','正在检查 Mac…'));
  let state;
  try{state=await store.status(pendingSave.change)}
  catch{saving=false;uncertain();return}
  saving=false;
  if(state==='saved'){finishSave();return}
  if(state==='conflict'){await reviewConflict();return}
  // Only an explicit tap may retry the very same operation and revision.
  notice(tr('Not saved on Mac.','尚未保存到 Mac。'),'retrySave',tr('Retry','重试'));
}
function describeTask(t){
  if(!t||t.cancelled)return tr('Removed','已删除');
  if(t.routine)return tr('Template · ','模板 · ')+title(t);
  if(t.availability)return tr('Busy intervals','忙碌时段')+' · '+t.availability.length;
  if(t.rule)return title(t.template)+' · '+tr('Repeat rule','重复规则');
  const slot=t.start==null?tr('Inbox','待安排'):dayName(t.day)+' '+time(t.start)+' – '+time(end(t));
  return [title(t),slot,t.done?tr('Done','完成'):t.clock?.at!=null?tr('Running','进行中'):t.clock?tr('Paused','已暂停'):''].filter(Boolean).join(' · ');
}
// Keep the two versions in the same order and emphasize changed values.
function comparisonSide(label,record,other){
  const task=record?.rule?record.template:record;
  const peer=other?.rule?other.template:other;
  const fields=[];
  if(task?.dur&&!task.cancelled){
    const add=(value,changed)=>fields.push(changed?'<strong>'+esc(value)+'</strong>':esc(value));
    if(record.rule){
      add(time(task.start)+' – '+time(end(task)),task.start!==peer?.start);
    }else if(task.start==null&&(task.by!=null||task.dated)){
      add(dayName(task.day),task.day!==peer?.day);
    }
    add(mins(task.dur),task.dur!==peer?.dur);
    if(task.by!=null||peer?.by!=null){
      add(task.by!=null?tr('Finish by ','截止 ')+time(task.by):tr('No deadline','无截止时间'),task.by!==peer?.by);
    }
    if(task.lock||peer?.lock){
      add(task.lock?tr('Fixed start','固定开始'):tr('Flexible start','灵活开始'),!!task.lock!==!!peer?.lock);
    }
    if(peer&&task.kind!==peer.kind){
      const kind=taskKindLabels()[taskKinds.indexOf(task.kind)];
      if(kind)add(kind,true);
    }
  }
  const details=fields.length?'<div class="comparisonFields">'+fields.join(' · ')+'</div>':'';
  return '<small>'+esc(label)+'</small>'+esc(describeTask(record))+details;
}
function comparison(firstLabel,first,secondLabel,second){
  return '<div class="conflict">'+comparisonSide(firstLabel,first,second)+comparisonSide(secondLabel,second,first)+'</div>';
}
async function reviewConflict(){
  if(saving||!pendingSave)return;
  saving=true;notice(tr('Reading the latest plan…','正在读取最新日程…'));
  let fresh;
  try{fresh=await store.load(day)}
  catch{saving=false;notice(tr('Unable to read the new plan.','无法读取最新日程。'),'reviewSave',tr('Review','核对'));return}
  saving=false;
  restoreRoutines(fresh.rows);prepareDays(fresh.rows,day);
  const changes=changedTasks(rows,pendingSave.data);
  const proposed=/^(shortcut|offline|handoff)-/.test(pendingSave.change.operation)?[]:changes.filter(i=>i.next&&DayflowStore.isStored(i.next)&&!i.next.cancelled&&!i.next.rule&&!i.next.routine&&!i.next.availability&&!i.next.busy&&!i.next.done);
  pendingSave.fresh=fresh;
  pendingSave.copies=proposed.map(({next})=>({
    id:'t'+DayflowStore.uid(),name:title(next),kind:next.kind,day:next.day,
    start:null,dur:next.dur,lock:false,done:false,
    ...(next.dated||next.by!=null?{dated:true}:{}),...(next.by!=null?{by:next.by}:{})
  }));
  notice(tr('Review a newer revision.','请核对新版本。'),'reviewSave',tr('Review','核对'));
  sheet(tr('Schedule changed','日程已变更'),`<p>${tr('Another view saved first. Nothing here has overwritten it.','另一端先保存了日程，你的修改尚未覆盖它。')}</p>
    ${changes.map(({old,next})=>comparison(tr('On Mac','Mac 上'),find(fresh.rows,(old||next).id),tr('Your edit','你的修改'),next)).join('')}
    ${proposed.length?button('keepCopies',tr('Copy edits to inbox','复制修改至待安排'),'border','inbox'):''}
    ${button('useMac',tr('Discard edits and load Mac plan','放弃修改，加载 Mac 日程'),'primary')}`);
}
function handleSyncAction(kind){
  switch(kind){
    case 'planningPrefs':planningPrefs();break;
    case 'links':transferTools();break;
    case 'changedCalendar':if(!pendingSave&&!preview&&!modal.open)nativeMenu();break;
    case 'offlineInbox':offlineInbox();break;
    case 'morning':dayBrief(false);break;
    case 'evening':dayBrief(true);break;
    case 'templates':templateLibrary();break;
    case 'searchTasks':searchTasks();break;
    case 'lastSave':reviewPrevious();break;
    case 'weekPlan':weekPlan();break;
    case 'reviewNative':nativeMenu();break;
    case 'goCompact':toggleCompact();break;
    case 'shortcut':shortcutSheet();break;
    case 'checkFresh':modal.close();refresh(true);break;
    case 'shareDay':modal.close();reviewDay();break;
    case 'receipt':checkReceipt();break;
    case 'reviewSave':reviewConflict();break;
    case 'retrySave':writePending();break;
    case 'dropSave':pendingSave=null;preview=null;notice();render();refresh(true);break;
    case 'useMac':
    case 'keepCopies':{
      if(!pendingSave?.fresh||saving)return true;
      if(kind==='keepCopies'&&!online()){renderSync();return true}
      const {fresh,copies}=pendingSave;
      modal.close();pendingSave=null;adopt(fresh);notice();render();
      if(kind==='keepCopies')commit([...rows,...copies],tr('Copied to inbox','已复制到待安排'));
      else refresh();
      break;
    }
    case 'retryBoot':start();break;
    case 'openTrial':openTrial();break;
    default:return false;
  }
  return true;
}
// A Cove Tasks proposal opens the same unsaved editor as a manual entry.
async function prepareAgendaItem({title,date,time,minutes}){
  const busy=()=>modal.open||preview||drag||!canWrite();
  if(busy())throw Error('Finish the current Dayflow operation first.');
  const at=new Date(date+'T12:00:00');
  const duration=Number(minutes);
  if(!title.trim()||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(at.valueOf())||
    at.getFullYear()!==Number(date.slice(0,4))||at.getMonth()+1!==Number(date.slice(5,7))||
    at.getDate()!==Number(date.slice(8))||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||
    !/^[1-9]\d{0,2}$/.test(minutes)||duration>720)
    throw Error('Check the task date, time and duration.');
  const start=Number(time.slice(0,2))*60+Number(time.slice(3));
  if(start+duration>1440)throw Error('Choose a task within one day.');
  const target=Planning.dayOf(at);
  if(cutoff!=null&&target<cutoff+14&&(!await loadArchive()||busy()))
    throw Error('Check your schedule and try again.');
  editor(null,start,duration,{name:title,day:target,hasDate:true});
  return {text:tr('Check the proposed event and save it in Dayflow.','请在 Dayflow 中确认并保存此日程。')};
}
async function start(){
  if(started)return;
  started=true;
  try{
    await cove.ready;
    store=DayflowStore.connect(cove.sql,supports('sql.dataVersion'));
    await store.migrate();
    readTime();day=TODAY;
    mode=isPhone()||innerWidth<600?'now':'today';
    const prefs=await store.preference('appearance');
    zh=prefs?.zh===true;
    followCove=prefs?.followCove??(prefs?.dark==null);
    dark=prefs?.dark===true;
    syncTheme();
    adopt(await store.load(day,TODAY-45));
    hours=await store.preference('hours')||{...defaultHours};
    $('boot').hidden=true;$('app').hidden=false;ready=true;
    render(true);
    cove.actions.register('schedule.review',reviewedAgenda);
    cove.actions.register('schedule.prepare',prepareAgendaItem);
    cove.ui.onContextChange(context=>{
      if(!online()){
        checkingFailed=true;
        if(pendingSave)uncertain();
        else notice(tr('Disconnected · Keep Dayflow open.','已断开，请保留当前页面。'));
      }else if(pendingSave){
        if(!saving&&!pendingSave.fresh)uncertain();
      }else {renderSync();refresh(context.scheduleNotice?.kind==="refresh",true)}
      receiveTrial(context);scheduleSignal(context.scheduleNotice);
    });
    // Poll opaque copy versions only for a visible, connected workspace.
    // SQL reads do not extend the phone session's idle deadline.
    setInterval(()=>refresh(),supports('sql.dataVersion')?1000:2500);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();refresh(true,true)}});
    window.addEventListener('focus',()=>refresh(true,true));
    modal.addEventListener('close',()=>{if(remoteChange&&!pendingSave)refresh()});
  }catch{
    started=false;ready=false;
    $('app').hidden=true;$('boot').hidden=false;
    $('boot').innerHTML='Open this copy on your Mac first. Check the connection and try again. '+button('retryBoot','Retry','primary');
  }
}
start();

async function reviewPrevious(){
  if(!canWrite())return;
  const rev=revision;
  if(!await loadArchive()||!modal.open||rev!==revision)return;
  try{
    const prior=await store.previous(rows,rev);
    if(!modal.open||rev!==revision)return;
    if(!prior||remoteChange){modal.close();toast(tr('Refresh to review the latest save.','请刷新后再查看。'));return}
    restoreRoutines(prior);prepareDays(prior,day);
    const changes=changedTasks(rows,prior);
    sheet(tr('Review last save','查看上次保存'),`<p>${tr('Restoring creates a new revision on both devices. It cannot undo Calendar or notification changes.','还原会在两台设备上创建新版本，不会撤销日历或通知操作。')}</p>
      ${changes.map(({old,next})=>comparison(tr('Current','现在'),old,tr('Before','之前'),next)).join('')}
      <button class="btn primary" id="restore">${tr('Restore previous schedule','还原上一个日程版本')}</button>`);
    $('restore').onclick=()=>{
      if(!canWrite()||revision!==rev)return;
      modal.close();submitPlan(prior,tr('Schedule restored','已还原'));
    };
  }catch{modal.close();toast(tr('History unavailable','暂时无法读取历史记录'))}
}
