'use strict';

Object.assign(symbols,{
  search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',templates:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',play:'M6 4L20 12 6 20Z', pause:'M8 5v14M16 5v14', skip:'M4 5l11 7-11 7zM19 5v14',
  today:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18M8 15h3',
  focus:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  inbox:'M3 13l3-9h12l3 9v6q0 1-1 1H4q-1 0-1-1zM3 13h5l2 3h4l2-3h5',
  find:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M10 7v3l2 1',
  pen:'M4 20l1-5L17 3l4 4-12 12zM14 6l4 4'
});

const stamp=()=>Date.now();
function readTime(){
  const now=new Date();
  TODAY=Planning.dayOf(now);
  NOW=now.getHours()*60+now.getMinutes();
}
function refreshClock(){
  const prior=TODAY;
  readTime();
  if(prior===TODAY)return false;
  if(day===prior)day=TODAY;
  restoreRoutines(rows);
  return true;
}
function prepareDays(data,d){
  for(const current of [d,d+1]){
    Planning.prepareDay(data,current);
  }
}
function restoreRoutines(data){
  if(!data.some(t=>t.rule))return;
  // Cover missed repetitions even if no view was open on those dates.
  for(let d=TODAY-30;d<=TODAY;d++){
    Planning.prepareDay(data,d);
  }
}
// Use the same inputs as a fresh SQL load. An earlier conflict is derived
// from occupancy, never an exception unless the user edited the occurrence.
function rebuildDerived(data){
  const days=new Set();
  const stored=[];
  for(const t of data){
    if(DayflowStore.isStored(t))stored.push(t);
    if(t.availability||t.virtual&&t.series)days.add(t.day);
  }
  for(const d of days){
    if(!Number.isInteger(d))continue;
    Planning.prepareDay(stored,d);
  }
  return stored;
}
function reconcileClocks(data){
  const old=new Map(rows.map(t=>[t.id,t]));
  for(const t of data){
    const prev=old.get(t.id);
    if(t.series && prev?.series===t.series && !t.cancelled && (t.start!==prev.start || t.dur!==prev.dur || t.day!==prev.day))t.exception=true;
    if(prev?.clock&&!t.split&&prev.dur!==t.dur)t.plannedDuration??=prev.plannedDuration??prev.dur;
    if(!t.clock)continue;
    if(t.done)delete t.clock;
    else if(prev?.clock)t.clock.left+=(t.dur-prev.dur)*60;
  }
}
function renderNavigation(){
  const now=mode==='now';
  document.title='Dayflow — '+(now?tr('Now','此刻'):dayName(day));
  if(now){$('heading').textContent=tr('Now','此刻');$('nav').innerHTML=''}
  $('nav').insertAdjacentHTML('beforeend',button('workspace',isPhone()?tr('Mac','Mac'):tr('Saved','已保存'),'workspace','clock'));
  $('actions').insertAdjacentHTML('afterbegin',button(now?'today':'focus',now?tr('Today','今天'):tr('Now','此刻'),'modeButton',now?'today':'focus'));
  if($('app').classList.contains('compactView')){
    $('actions').insertAdjacentHTML('afterbegin',icon('expand','goCompact',tr('Full view','完整视图')));
  }
  const items=[
    ['today','today',tr('Today','今天')],['focus','focus',tr('Now','此刻')],
    ['add','plus',tr('Capture','记录')],['find','find',tr('Find time','找时间')],['drawer','inbox',tr('Inbox','待安排')]
  ];
  $('dock').innerHTML=items.map(([act,sym,text])=>`<button data-act="${act}" aria-pressed="${act===(now?'focus':'today')}">${svg(sym)}${text}</button>`).join('');

}

const pending=()=>getDay(rows,TODAY).filter(t=>!t.done);
const activeTimer=()=>rows.find(t=>t.clock&&!t.done&&t.start!=null&&t.clock.at!=null)||
  rows.find(t=>t.clock&&!t.done&&t.start!=null);
const missedTasks=()=>rows.filter(t=>!t.done&&!t.clock&&!t.busy&&t.start!=null&&t.day>=TODAY-30&&
  (t.day===TODAY?end(t)<=NOW:t.day<TODAY)).sort((a,b)=>b.day-a.day || b.start-a.start);
const currentTask=()=>activeTimer()||pending().find(t=>!t.busy&&t.start<=NOW && NOW<end(t));
function remainingSeconds(t){
  const seconds=new Date().getSeconds();
  return t.clock?Planning.remaining(t,stamp()):(end(t)-NOW)*60-seconds;
}
function updateDial(t){
  if(!$('digits')||!t)return;
  const left=remainingSeconds(t),s=Math.abs(left);
  $('digits').textContent=(left<0?'+':'')+(s>=3600?Math.floor(s/3600)+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60);
  $('digits').classList.toggle('long',s>=3600);
  $('dialState').textContent=left<=0?tr('Over time','已超时'):t.clock?.at!=null?tr('In progress','进行中'):t.clock?tr('Paused','已暂停'):tr('Time left','剩余时间');
  const percent=clamp(1-left/(60*t.dur),0,1);
  $('arc').setAttribute('stroke-dasharray',percent*100+' 100');
  $('hand').setAttribute('transform','rotate('+(percent*360)+' 120 120)');
}
function dial(){
  const marks=Array.from({length:60},(_,i)=>`<path transform="rotate(${i*6} 120 120)" d="M120 18v${i%5?3:7}" stroke-width="${i%5?1:1.7}"/>`).join('');
  return `<div class="dial">
    <svg viewBox="0 0 240 240" aria-hidden="true">
      <defs><clipPath id="vista"><circle cx="120" cy="120" r="93"/></clipPath></defs>
      <circle cx="120" cy="120" r="111" fill="none" stroke="var(--line)" stroke-width="5"/>
      <circle id="arc" cx="120" cy="120" r="111" fill="none" stroke="var(--accent)" stroke-linecap="round" stroke-width="5" pathLength="100" transform="rotate(-90 120 120)"/>
      <circle id="hand" cx="120" cy="9" r="6" fill="var(--orange)" stroke="var(--bg)" stroke-width="2"/>
      <g stroke="var(--muted)" opacity=".55">${marks}</g>
      <g clip-path="url(#vista)">
        <circle cx="144" cy="164" r="11" fill="#eb9968"/>
        <path fill="#d6dfca" d="M25 178Q54 155 89 172T160 168T221 156V216H25Z"/>
        <path fill="#9bb8a1" d="M27 161Q51 167 71 166T118 179T208 171V216H27Z"/>
        <path fill="#5a917f" d="M30 174Q73 192 115 186T176 176L216 155V216H30Z"/>
        <path fill="#286954" d="M38 162Q65 183 97 190T169 199L197 205V216H38Z"/>
        <path fill="none" stroke="var(--ink)" stroke-linecap="round" d="M91 154q3 0 4 2 1-3 4-3M104 149q2 0 3 2 1-2 3-2"/>
      </g>
    </svg><div class="dialText"><small id="dialState"></small><div id="digits" role="timer"></div></div>
  </div>`;
}
function taskLine(t,act='edit:'+t.id){
  return `<button class="taskLine" data-act="${act}"><span class="swatch ${t.kind}">${svg(t.kind)}</span>
    <span class="grow">${esc(title(t))}<small>${t.start==null?duration(t.dur):time(t.start)+' – '+time(end(t))+' · '+duration(t.dur)}</small></span>
    ${t.lock?svg('lock'):''}${act==='edit:'+t.id&&!t.busy?`<span class="editHint">${svg('pen')}${tr('Edit','编辑')}</span>`:svg('right')}</button>`;
}
let demoShift=false,demoDismissed=false;
function showExample(){return !demoDismissed&&!preview&&day===TODAY&&!rows.length}
function example(){
  return `<div class="example${demoShift?' shifted':''}">
    <small>${svg('sun')} ${tr('TRY A SAMPLE DAY','体验示例日程')}</small>
    <h2>${tr('What if a meeting runs late?','会议延长，后面怎么排？')}</h2>
    <div class="sample">
      <div><b>${tr('Team meeting','团队会议')}</b><time>14:00 – <span class="endAt">${demoShift?'14:45':'14:30'}</span></time></div>
      <div><b>${tr('Write notes','整理笔记')}</b><time class="notesAt">${demoShift?'14:45 – 15:05':'14:30 – 14:50'}</time></div>
      <div><b>${svg('lock')} ${tr('Train home','乘车回家')}</b><time>15:15</time></div>
    </div>
    <div class="sampleBar" aria-hidden="true"><i></i><i></i><i></i></div>
    <output>${exampleHint()}</output>
    <div class="row">
      <button class="btn primary" data-act="demo" aria-pressed="${demoShift}">${demoLabel()}</button>
      ${button('add',tr('Add task','添加任务'),'border','plus')}
    </div>
    ${button('skipDemo',tr('Skip example','跳过示例'),'small')}
  </div>`;
}
function demoLabel(){return demoShift?tr('Undo 15 min','撤销顺延'):tr('Try +15 min','试加 15 分钟')}
function exampleHint(){
  return demoShift?tr('Notes move 15 min. You still have 10 min to catch the train.','笔记顺延 15 分钟，赶车前还剩 10 分钟。'):
    tr('Extend the meeting. See what moves and what stays fixed.','延长会议，看看哪些任务顺延、哪些时间保持固定。');
}
function updateExample(){
  const box=document.querySelector('.example');
  if(!box)return;
  box.classList.toggle('shifted',demoShift);
  box.querySelector('.endAt').textContent=demoShift?'14:45':'14:30';
  box.querySelector('.notesAt').textContent=demoShift?'14:45 – 15:05':'14:30 – 14:50';
  box.querySelector('output').textContent=exampleHint();
  const action=box.querySelector('[data-act=demo]');
  action.setAttribute('aria-pressed',String(demoShift));action.textContent=demoLabel();
}
function renderFocus(){
  if(showExample()){$('focus').innerHTML=example();return}
  const panel=cove.ui.getContext().surface==='panel';
  const list=pending(),t=currentTask();
  const missed=missedTasks();
  const unavailable=list.find(i=>i.busy&&i.start<=NOW&&NOW<end(i));
  const overdue=t?.clock?.at!=null&&t.day===TODAY&&end(t)<NOW;
  const impact=overdue?cascade({...t,dur:NOW-t.start}):null;
  const projected=impact&&!impact.short?getDay(impact.data,TODAY):getDay(rows,TODAY);
  const upcoming=projected.filter(i=>!i.done&&i.id!==t?.id&&end(i)>NOW);
  const next=upcoming[0],fixed=upcoming.find(i=>i.lock);
  const until=fixed?Math.max(fixed.start,NOW):(NOW>=hours.to?1440:hours.to);
  const freeTime=usable(projected,TODAY,NOW,until);
  const running=t?.clock?.at!=null;
  const canStart=!unavailable&&next&&!next.lock&&!getDay(rows).some(i=>i!==next&&end(i)>NOW&&i.start<NOW+next.dur);
  const controls=t?`
    <button class="subject" data-act="edit:${t.id}">${esc(title(t))}${svg('pen')}</button>
    <p class="row interval">${t.lock?svg('lock'):''}${t.day!==TODAY?dayName(t.day)+' · ':''}${time(t.start)} – ${time(end(t))} · ${mins(t.dur)}${t.by!=null?tr(' · Finish by ',' · 截止 ')+time(t.by):''}</p>
    ${dial()}
    <div class="row primaryActions">
      ${button('timer:'+t.id,running?tr('Pause','暂停'):t.clock||t.resumedFrom?tr('Resume','继续'):tr('Start','开始'),'primary',running?'pause':'play')}
      ${button('finish:'+t.id,tr('Done','完成'),'border','check')}
    </div>
    <div class="row secondaryActions">
      ${t.day!==TODAY?'':button('extend:'+t.id+':5','+5 '+tr('min','分钟'))}
      ${t.day!==TODAY?'':button('extend:'+t.id+':15','+15 '+tr('min','分钟'))}
      ${canInterrupt(t)?button('interrupt:'+t.id,tr('Interrupt','插单')):''}
      ${t.clock?'':button('skip:'+t.id,tr('Skip','跳过'),'','skip')}
    </div>`:`
    <div class="rest">${svg('sun')}</div>
    <h2>${unavailable?tr('Busy','忙碌'):next?duration(next.start-NOW)+(hours.gap||hours.lunch||hours.reserve?tr(' until next',' 后开始下一项'):tr(' free','空闲')):tr('All clear','暂无安排')}</h2>
    <p class="muted">${unavailable?tr('Until ','至 ')+time(end(unavailable)):next?tr('Next up at ','下一项开始于 ')+time(next.start):tr('Nothing else scheduled today.','今天没有其他安排。')}</p>
    ${unavailable?button('add',tr('Quick capture','快速记录'),'primary','plus'):canStart?`<div class="row earlyOptions">${button('early:'+next.id,(next.resumedFrom?tr('Resume ','继续 '):tr('Start ','现在开始 '))+esc(title(next)),'primary startEarly','play')}${button('edit:'+next.id,tr('Edit','编辑'),'border','pen')}</div>`:button('immediate',tr('Start a task','开始一项任务'),'primary','play')}
    ${button('find',tr('Find time','找时间'),'','find')}`;
  $('focus').innerHTML=`<div class="focusGrid${panel?' chatFocus':''}">
    <section class="stage">
      <div class="eyebrow">${fmt(TODAY,{weekday:'short',month:'short',day:'numeric'})} <i></i> ${time(NOW)}</div>
      ${controls}
    </section>
    <section class="coming">
      ${panel?'<div class="panelActions">'+button('add',tr('Quick add','快速添加'),'border','plus')+button('find:15',tr('Find 15 min','找 15 分钟'),'border','find')+'</div>':''}
      ${overdue?`<div class="overrun"><strong>${mins(NOW-end(t))} ${tr('past the planned end','已超出原定时间')}</strong>
        <p>${impact.short?tr('Short by ','时间不足 ')+mins(impact.short):impact.chain.length?impact.chain.length+tr(' tasks would move',' 项将顺延'):tr('No other tasks need to move','其他任务无需移动')}</p>
        ${button('catchUp',tr('Preview ending now','预览现在结束'),'border','replan')}</div>`:''}
      ${!t&&!unavailable?gapSuggestion():''}
      <button class="limit" data-act="find">
        <span class="row">${svg('clock')}${fixed?esc(title(fixed)):tr('End of day','今日结束')} · ${time(until)}</span>
        <strong>${zh?'<small>还剩 </small>':''}${duration(until-NOW).trim()}${zh?'':' <small>left</small>'}</strong>
        <span class="freeText">${impact?.short?mins(impact.short)+tr(' short',' 不足'):duration(freeTime.total)+tr(' free',' 空闲')} ${svg('right')}</span>
      </button>
      <div class="row between"><h2>${impact&&!impact.short?tr('If you finish now','现在结束后'):tr('Up next','接下来')}</h2>${button('today',tr('Timeline','时间轴'),'small','today')}</div>
      ${upcoming.slice(0,2).map(i=>taskLine(i)).join('')||`<p class="muted">${tr('No upcoming tasks.','暂无后续安排。')}</p>`}
      ${missed.length?`<button class="missed" data-act="missed">${svg('clock')}${missed.length} ${tr('missed · Review','项错过 · 查看')}${svg('right')}</button>`:''}
    </section></div>`;
  updateDial(t);
}
function timerAction(t){
  const data=clone(rows),target=find(data,t.id);
  const now=stamp(), running=t.clock?.at!=null;
  if(data.some(other=>other.id!==target.id&&other.clock&&!other.done)){
    toast(timerWarning());return;
  }
  target.clock={left:remainingSeconds(t),at:running?null:now,
    elapsed:(t.clock?.elapsed||0)+(running?Math.max(0,now-t.clock.at):0)};
  commit(data,target.clock.at==null?tr('Timer paused','已暂停计时'):tr('Timer started','已开始计时'));
}
function completeTimer(target,t){
  target.done=true;target.completedAt=Date.now();
  if(t.clock){
    const elapsed=(t.clock.elapsed||0)+(t.clock.at!=null?Math.max(0,target.completedAt-t.clock.at):0);
    target.measured=Math.max(1,Math.round(elapsed/60000));
    if(end(t)<NOW&&t.day===TODAY)target.lateMinutes=NOW-end(t);
  }
}
function finishTask(t,only=false){
  refreshClock();
  if(!only&&t.clock?.at!=null&&t.day===TODAY&&end(t)<NOW){
    sheet(tr('Finish late','超时完成'),`<p>${esc(title(t))} · ${mins(NOW-end(t))} ${tr('past the planned end','已超出原定时间')}</p>
      ${button('catchUp',tr('Preview ending now','预览现在结束'),'primary')}
      ${button('finishOnly:'+t.id,tr('Finish without shifting','仅完成，不顺延'),'border')}`);
    return;
  }
  const data=clone(rows),target=find(data,t.id);
  completeTimer(target,t);
  if(t.day===TODAY&&t.start!=null&&t.start<=NOW&&end(t)>NOW){
    target.plannedDuration??=t.dur;
    target.dur=Math.max(1,NOW-t.start);
  }
  commit(data,tr('Task completed','已完成'));
}
function timerWarning(){
  return tr('Finish the timer before moving this task.','请先结束计时再移动此任务。');
}
function moveToInbox(t){
  if(t.clock){toast(timerWarning());return}
  const data=clone(rows),target=find(data,t.id);
  if(target.trip){
    if(target.id===target.trip)for(const other of data)if(other.trip===target.id)delete other.trip;
    delete target.trip;
  }
  target.start=null;target.lock=false;if(t.by!=null)target.dated=true;delete target.conflict;
  commit(data,tr('Moved to inbox','移回待安排'));
}


function sheet(heading,content){
  modal.innerHTML=`<div class="sheet">
    <div class="row between"><h2>${heading}</h2>${icon('close','close',tr('Close','关闭'))}</div>
    ${content}</div>`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}

// The host sandbox allows scripted buttons but prevents form submission.
function enterToSave(group,save){
  group.onkeydown=e=>{
    if(!e.isComposing&&e.key==='Enter'&&e.target.matches('input:not([type=file])')){
      e.preventDefault();e.stopPropagation();
      const extend=group.querySelector('#extendCurrent:not([hidden])');
      (extend||save).click();
    }
  };
}
function captureSheet(){
  sheet(tr('Quick capture','快速记录'),`<div id="quick" class="fields">
    <input id="entry" autofocus autocomplete="off" maxlength="96" required aria-label="${tr('New task','新任务')}" placeholder="${tr('Read tomorrow 18:30 20m','明天 18:30 阅读 20分钟')}">
    <div id="interpret" aria-live="polite"></div>
    <button id="extendCurrent" type="button" class="btn border" hidden></button>
    <div class="row between"><button type="button" data-act="details" class="btn">${tr('More options','详细设置')}</button><button class="btn primary" id="saveQuick"></button></div>
  </div>`);
  let draft;
  const checkDate=()=>{
    if(!refreshClock())return true;
    $('entry').oninput();
    $('interpret').prepend(tr('The day changed. Check the date before saving.','已跨日，请核对日期后再保存。'));
    return false;
  };
  $('entry').oninput=()=>{
    refreshClock();
    const extend=$('extendCurrent');
    extend.hidden=true;
    extend.onclick=null;
    draft=Planning.intent($('entry').value,TODAY,day);
    draft.raw=$('entry').value;
    if(draft.hasDate&&cutoff!=null&&draft.day<cutoff+14){
      const entry=$('entry');
      $('saveQuick').disabled=true;
      $('interpret').textContent=tr('Checking history…','正在检查历史…');
      loadArchive().then(ok=>{
        if(!entry.isConnected||!modal.open)return;
        if(ok)entry.oninput();
        else $('interpret').textContent=tr('Check the connection before choosing a past date.','请检查连接再选择过去的日期。');
      });
      return;
    }
    if(!draft.hasDate)draft.day=day;
    if(draft.start!=null){
      try{localInstant(draft.day,draft.start);localInstant(draft.day,end(draft))}
      catch{draft.start=null;draft.unsureDate=true;draft.uncertain=true}
    }
    const proposed=clone(rows);prepareDays(proposed,draft.day);
    const clash=draft.start!=null&&getDay(proposed,draft.day).some(t=>overlaps(t,draft));
    if(clash){draft.conflict=draft.start;draft.start=null}
    const when=dayName(draft.day)+(draft.start==null?'':' · '+time(draft.start)+' – '+time(end(draft)));
    const duplicate=draft.name&&rows.some(t=>t.day===draft.day&&!t.done&&t.name?.trim().toLowerCase()===draft.name.toLowerCase());
    draft.review=!!(draft.repeat||draft.by!=null||draft.findGap||draft.travel||draft.delay||draft.unsureDate);
    const note=draft.delay?'+'+mins(draft.delay):draft.by!=null?tr('Finish by ','截止 ')+time(draft.by)+' · '+mins(draft.dur):
      draft.repeat?tr('Repeats · Confirm weekdays and start time','重复日程 · 请确认星期和开始时间'):
      draft.travel?when+tr(' · Travel ',' · 路程 ')+mins(draft.travel):clash?tr('Time conflict at ','时间冲突 ')+time(draft.conflict):draft.uncertain?tr('Check the date or duration later.','稍后请核对时间。'):when+' · '+duration(draft.dur);
    $('interpret').innerHTML=draft.name?`<strong>${esc(draft.name)}</strong><p class="muted">${note}</p>${duplicate?'<p class="dangerText">'+tr('A task with this name already exists on this day.','这一天已有同名任务。')+'</p>':''}`:tr('Type a title, with an optional date, time and duration.','输入标题，还可以加上日期、时间和时长。');
    // A duration alone may refer to the current task. Always preview before saving.
    const minutes=Number(draft.raw.trim().match(/^\+?\s*(\d{1,3})\s*(?:m|min|mins|minutes?|分钟)?$/i)?.[1]);
    const active=day===TODAY&&!preview&&currentTask();
    if(active&&active.day===TODAY&&minutes>0&&Math.max(end(active),NOW)+minutes<=1440){
      extend.hidden=false;
      extend.textContent=tr('Preview +','预览延长 ')+mins(minutes)+' · '+title(active);
      extend.onclick=()=>{
        if(!canWrite()||!checkDate())return;
        if(active.id!==currentTask()?.id){$('entry').oninput();return}
        modal.close();
        action('extend:'+active.id+':'+minutes);
      };
    }
    $('saveQuick').disabled=!draft.name;
    $('saveQuick').textContent=draft.review?tr('Review','核对'):draft.start==null?tr('Save to inbox','存入待安排'):tr('Schedule','加入日程');
  };
  setupCaptureTools();
  $('entry').oninput();
  $('entry').focus();
  enterToSave($('quick'),$('saveQuick'));
  $('saveQuick').onclick=()=>{
    if(!draft.name||!canWrite()||!checkDate())return;
    if(draft.review){chooseCapture(draft);return}
    const record={...task('t'+DayflowStore.uid(),draft.start,draft.dur,Planning.classify(draft.name),false,false,draft.day),name:draft.name};
    if(draft.conflict!=null)record.conflict=draft.conflict;
    if(draft.hasDate)record.dated=true;
    modal.close();
    if((record.start!=null||record.conflict!=null)&&day!==record.day)go(record.day);
    prepareDays(rows,record.day);
    commit([...rows,record],record.start==null?tr('Saved to inbox','已存入待安排'):tr('Task scheduled','已加入日程'));
    if(record.start!=null&&mode==='today')focusTime(record.start-20);
  };
  modal.querySelector('[data-act=details]').onclick=()=>{
    if(checkDate())openDraft(draft);
  };
}
function findTime(min=0){
  const until=hours.to,from=day===TODAY?Math.min(until,Math.max(hours.from,NOW)):hours.from;
  const {total,longest,slots}=usable(rows,day,from,until);
  const times=slots.filter(([a,b])=>b-a>=min);
  sheet(tr('Find time','找时间'),`<p class="muted">${dayName(day)} · ${time(from)} – ${time(until)}</p>
    <div class="budget"><div>${tr('Total free','总空闲')}<b>${duration(total)}</b></div><div>${tr('Longest gap','最长连续空闲')}<b>${duration(longest)}</b></div></div>
    <div class="row filters">${[0,15,30,60].map(n=>button('find:'+n,n?duration(n)+'+':tr('All','全部'),min===n?'on':'border')).join('')}</div>
    <div>${times.map(([a,b])=>`<button class="taskLine" data-act="gap:${a}:${b-a}">${svg('clock')}<span class="grow">${time(a)} – ${time(b)}</span>${duration(b-a)}${svg('right')}</button>`).join('')||tr('No matching gaps in this window.','这段时间没有合适的空闲。')}</div>`);
}
function fitGap(a,b){
  const fits=gapCandidates(a,b,day);
  sheet(tr('Free for ','空闲 ')+duration(b-a),`<p class="muted">${dayName(day)} · ${time(a)} – ${time(b)}</p>
    ${button('create:'+a+':'+(b-a),tr('New task here','在此新建任务'),'primary','plus')}
    <div><p class="muted">${fits.length?tr('Fits this gap','可安排的待办'):tr('No inbox tasks fit this gap.','暂无时长合适的待办。')}</p>
    ${fits.map(t=>taskLine(t,'place:'+t.id+':'+a)).join('')}</div>
    ${button('close',tr('Keep this time free','保留空闲'),'border')}`);
}
function setupRepeat(t,d){
  const rule=rows.find(r=>r.id===t.series);
  const days=rule?.days??[date(d).getDay()];
  $('repeatFields').innerHTML=`${rule?`<label>${tr('Apply edits or deletion to','修改或删除范围')}<select id="scope"><option value="one">${tr('This occurrence','仅本次')}</option><option value="future">${tr('This and future occurrences','本次及以后')}</option></select></label>`:''}
    <div id="repeatOptions" ${t.start==null?'hidden':''}><label>${tr('Repeat','重复')}<select id="repeat">
      <option value="off">${tr('Does not repeat','不重复')}</option>
      <option value="daily">${tr('Daily','每天')}</option>
      <option value="custom">${tr('Selected weekdays','选择星期')}</option></select></label>
    <div id="weekdays">${[1,2,3,4,5,6,0].map(n=>`<label><input type="checkbox" value="${n}" ${days.includes(n)?'checked':''}>${fmt(n-3,{weekday:'short'})}</label>`).join('')}</div></div>`;
  $('repeat').value=!rule?'off':days.length===7?'daily':'custom';
  const refresh=()=>{
    const one=$('scope')?.value==='one';
    $('repeat').disabled=one;
    $('weekdays').hidden=one||$('repeat').value!=='custom';
  };
  if(rule)$('scope').onchange=refresh;
  $('repeat').onchange=refresh;
  refresh();
}
function saveRecurring(original,item,error,existing){
  if($('scope')?.value==='one'){item.exception=true;return false}
  const repeat=item.start==null?'off':$('repeat').value;
  if(!original.series&&repeat==='off')return false;
  const days=repeat==='daily'?[0,1,2,3,4,5,6]:Array.from($('weekdays').querySelectorAll(':checked'),el=>+el.value);
  if(repeat==='custom'&&!days.length){error(tr('Choose at least one weekday.','请至少选择一天。'));return true}
  let data=Planning.remove(clone(rows),original,true);
  delete item.conflict;delete item.series;delete item.occurrence;delete item.exception;delete item.virtual;
  if(repeat!=='off'){
    const {kind,start,dur,lock}=item;
    const rule={id:'r'+DayflowStore.uid(),rule:true,from:item.day,days,template:{kind,start,dur,lock,...(item.by!=null?{by:item.by}:{}),name:title(item)}};
    if(original.series)rule.family=Planning.familyOf(data,original.series);
    data.push(rule);
    // A weekday change may land on an existing exception or cancellation.
    const taken=new Set(data.filter(t=>t.series&&Planning.familyOf(data,t.series)===(rule.family??rule.id)).map(t=>t.occurrence));
    while(!days.includes(date(item.day).getDay())||taken.has(item.day))item.day++;
    rule.from=item.day;item.occurrence=item.day;item.series=rule.id;
  }
  prepareDays(data,item.day);
  if(item.series)data=data.filter(t=>!(t.virtual&&t.series===item.series&&t.occurrence===item.occurrence));
  if(item.start!=null&&getDay(data,item.day).some(t=>overlaps(item,t))){
    error(tr('This time is taken. Choose another start.','该时段已占用，请更换开始时间。'));return true;
  }

  modal.close();$('app').classList.remove('open');
  if(item.day!==day)go(item.day);
  commit([...data,item]);
  if(item.start!=null&&mode==='today')focusTime(item.start-20);
  return true;
}
function dailyAction(kind,id,n,t){
  if(handleSyncAction(kind))return true;
  if(!ready||saving)return true;
  switch(kind){
    case 'removeRoutine':
      if(t?.routine&&canWrite()){modal.close();commit(rows.filter(r=>r!==t),tr('Template deleted','已删除模板'))}break;
    case 'focus':mode='now';preview=null;$('app').classList.remove('open');render();break;
    case 'drawer':$('app').classList.add('open');break;
    case 'workspace':workspaceSheet();break;
    case 'catchUp':{
      modal.close();refreshClock();
      const active=activeTimer();
      if(active&&active.day===TODAY&&end(active)<NOW)propose({...active,dur:NOW-active.start},true,0,true);
      break;
    }
    case 'interrupt':if(canInterrupt(t))interruptSheet(t);break;
    case 'timer':timerAction(t);break;
    case 'finish':modal.close();finishTask(t);break;
    case 'finishOnly':modal.close();finishTask(t,true);break;
    case 'skip':modal.close();moveToInbox(t);break;
    case 'early':{
      if(activeTimer()){toast(timerWarning());break}
      const data=clone(rows),target=find(data,id);
      target.start=NOW;target.clock={at:stamp(),left:t.dur*60,elapsed:0};
      if(safe(data))commit(data,tr('Started early','已提前开始'));
      break;
    }
    case 'missed':
      sheet(tr('Missed tasks','错过的任务'),missedTasks().map(t=>`<div>${t.day!==TODAY?dayName(t.day):''}${taskLine(t)}<div class="row">${button('finish:'+t.id,tr('Done','完成'),'border','check')+button('skip:'+t.id,tr('To inbox','移回待安排'),'border','inbox')}</div></div>`).join(''));break;
    case 'immediate':editor(null,NOW,Math.min(30,1440-NOW));break;
    case 'find':findTime(+id||0);break;
    case 'create':modal.close();editor(null,+id,Math.min(30,+n));break;
    case 'leaveGap':dismissedGap=TODAY+'/'+id;renderFocus();break;
    case 'place':{
      const wasToday=day===TODAY;
      if(refreshClock()||(wasToday&&+n<NOW)){
        modal.close();render();findTime();break;
      }
      const data=clone(rows),target=find(data,t.id);
      target.day=day;target.start=+n;delete target.conflict;
      modal.close();
      if(safe(data)){commit(data);if(mode==='today')focusTime(+n-25)}
      break;
    }
    default:return false;
  }
  return true;
}
function tick(){
  if(!ready||pendingSave||preview||drag||modal.open)return;
  const prev=NOW,oldDay=TODAY;
  refreshClock();
  if(prev!==NOW||oldDay!==TODAY){
    if(mode==='today')ticks();
    render();
  }
  if(mode==='now')updateDial(currentTask());
}
setInterval(tick,1000);

