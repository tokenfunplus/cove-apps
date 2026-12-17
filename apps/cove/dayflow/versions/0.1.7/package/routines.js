'use strict';

function timeReview(t){
  const planned=t.plannedDuration??t.dur;
  const actual=t.measured!=null?mins(t.measured)+tr(' timed',' 计时'):
    !t.manualReview&&t.start!=null&&t.completedAt&&Planning.dayOf(new Date(t.completedAt))===t.day&&
    new Date(t.completedAt).getHours()*60+new Date(t.completedAt).getMinutes()>t.start?
      mins(new Date(t.completedAt).getHours()*60+new Date(t.completedAt).getMinutes()-t.start)+tr(' estimated',' 估算'):
      tr('Not timed','未计时');
  return `<small class="timeReview">${tr('Planned ','计划 ')+mins(planned)} · ${actual}</small>`;
}

function dayBrief(evening=NOW>=1080){
  const agenda=getDay(rows,TODAY), fixed=agenda.filter(t=>t.lock&&!t.done);
  const completed=rows.filter(t=>t.done&&t.day===TODAY);
  const unfinished=rows.filter(t=>t.day===TODAY&&!t.done&&!t.busy&&t.start!=null);
  const prior=missedTasks().filter(t=>t.day<TODAY);
  const start=evening?hours.from:Math.min(hours.to,Math.max(hours.from,NOW));
  const plan=clone(rows),target=evening?TODAY+1:TODAY;
  prepareDays(plan,target);
  const {total,longest,slots}=usable(plan,target,start);
  const range=slots.find(([a,b])=>b-a===longest);
  const over=completed.filter(t=>t.lateMinutes||t.measured>(t.plannedDuration??t.dur));
  const review=evening?unfinished:prior;
  const summary=evening?completed.length+tr(' completed',' 项已完成'):fixed.length+tr(' fixed blocks',' 项固定安排');
  sheet(evening?tr('Evening review','晚间回顾'):NOW>=720?tr('Day brief','今日概览'):tr('Morning brief','早间计划'),`
    <div class="row">${button('morning',tr('Morning','早间'),evening?'border':'on')+button('evening',tr('Evening','晚间'),evening?'on':'border')}</div>
    <div class="briefHero"><small>${dayName(target)} · ${time(start)} – ${time(hours.to)}</small>
    <strong>${duration(total)} ${tr('free','空闲')}</strong>
    <span>${range?tr('Longest gap ','最长空档 ')+time(range[0])+' – '+time(range[1])+' · '+duration(longest):tr('No gaps left','暂无空档')}</span></div>
    <div><strong>${summary}</strong>${(evening?completed:fixed).map(t=>`<p>${t.start!=null?time(t.start)+' · ':''}${esc(title(t))}${over.includes(t)?' · +'+mins(t.lateMinutes||t.measured-(t.plannedDuration??t.dur)):''}${evening?timeReview(t):''}</p>`).join('')}</div>
    <strong>${evening?tr('Still open','未完成'):tr('Unfinished in the last 30 days','近 30 天未完成')} · ${review.length}</strong>
    <div>${review.map(t=>`<label class="reviewLine"><span>${dayName(t.day)} · ${esc(title(t))}</span>
      <select data-review="${t.id}"><option value="">${tr('Keep','保留')}</option>
        ${t.lock||t.clock||t.trip||t.by!=null?'':`<option value="next">${dayName(target)}</option><option value="inbox">${tr('Inbox','待安排')}</option>`}
        <option value="done">${tr('Done','完成')}</option></select></label>`).join('')}</div>
    ${review.length?`<button id="previewReview" class="btn primary">${tr('Review changes','核对调整')}</button>`:''}
    ${button('day:'+target,tr('Open ','查看')+dayName(target),'border','today')}`);
  if(!$('previewReview'))return;
  $('previewReview').onclick=()=>{
    const draft=clone(plan),changes=[];
    for(const select of modal.querySelectorAll('[data-review]')){
      if(!select.value)continue;
      const t=find(draft,select.dataset.review);
      if(select.value==='done'){completeTimer(t,t);t.manualReview=true}
      else{
        t.start=null;t.day=target;
        if(select.value==='next'){
          const gap=suggestedSlots(draft,target,start,t.dur,t.by)[0];
          if(gap)t.start=gap[0];
        }
      }
      changes.push(describeTask(t));
    }
    if(changes.length)reviewBatch(draft,changes,()=>dayBrief(evening));
    else $('previewReview').textContent=tr('Choose a change first','请先选择一项变更');
  };
}

function reviewBatch(data,lines,back){
  sheet(tr('Review changes','核对调整'),`<div>${lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>
    <button id="saveBatch" class="btn primary">${tr('Apply changes','应用变更')}</button>
    <button id="backBatch" class="btn border">${tr('Back','返回')}</button>`);
  $('backBatch').onclick=back;
  $('saveBatch').onclick=()=>{
    if(!canWrite())return;
    modal.close();commit(data);
  };
}

function searchTasks(){
  sheet(tr('Search & history','搜索和历史'),`<input id="queryTasks" type="search" maxlength="96" placeholder="${tr('Search by title','搜索标题')}" aria-label="${tr('Search tasks','搜索任务')}">
    <div class="row"><select id="queryState" aria-label="${tr('Status','状态')}"><option value="all">${tr('All tasks','全部任务')}</option>
    <option value="open">${tr('Open','未完成')}</option><option value="done">${tr('Completed','已完成')}</option></select>
    <input type="date" id="queryDay" aria-label="${tr('Date','日期')}"></div><div id="matches"></div>`);
  let limit=30;
  const field=$('queryTasks');
  if(cutoff!=null)loadArchive().then(ok=>{if(ok&&field.isConnected&&modal.open)show()});
  function show(){
    const term=$('queryTasks').value.trim().toLowerCase(),state=$('queryState').value;
    const selected=$('queryDay').value;
    const d=selected?Planning.dayOf(new Date(selected+'T12:00:00')):null;
    if(d!=null&&(cutoff==null||d>=cutoff))prepareDays(rows,d);
    const list=rows.filter(t=>!t.busy&&!t.rule&&!t.routine&&!t.cancelled&&!t.availability&&
      (d==null||t.day===d)&&(state==='all'||!!t.done===(state==='done'))&&title(t).toLowerCase().includes(term))
      .sort((a,b)=>Math.abs(a.day-TODAY)-Math.abs(b.day-TODAY)||(a.start??1440)-(b.start??1440));
    $('matches').innerHTML=list.slice(0,limit).map(t=>`<button class="taskLine" data-hit="${t.id}">
      <span class="grow">${esc(title(t))}<small>${fmt(t.day,{dateStyle:'medium'})} · ${t.start==null?tr('Inbox','待安排'):time(t.start)}</small></span>${svg(t.done?'check':'right')}</button>`).join('')||
      `<p class="muted">${tr('No matching tasks','没有匹配任务')}</p>`;
    if(limit<list.length)$('matches').insertAdjacentHTML('beforeend',`<button class="btn" id="moreMatches">${tr('Show more','更多')}</button>`);
    if($('moreMatches'))$('moreMatches').onclick=()=>{limit+=30;show()};
  }
  $('matches').onclick=e=>{
    const t=find(rows,e.target.closest('[data-hit]')?.dataset.hit);
    if(!t)return;
    modal.close();go(t.day);
    if(t.start!=null)focusTime(t.start-20);else editor(t);
  };
  for(const key of ['queryTasks','queryDay','queryState'])$(key).oninput=()=>{limit=30;show()};
  show();$('queryTasks').focus();
}

function templateLibrary(){
  const starters=[
    [tr('Workday','工作日'),[[540,90,'work',tr('Focus work','专注工作')],[840,30,'meeting',tr('Check in','沟通')],[1020,15,'task',tr('Wrap up','工作收尾')]]],
    [tr('Study day','学习日'),[[540,60,'book',tr('Read','阅读')],[630,50,'work',tr('Practice','练习')],[960,25,'book',tr('Review','复习')]]],
    [tr('Weekend','周末'),[[600,45,'workout',tr('Morning walk','散步')],[900,60,'book',tr('Read','阅读')]]]
  ].map(([name,list])=>({name,items:list.map(([start,dur,kind,name])=>({start,dur,kind,name}))}));
  const templates=[...rows.filter(t=>t.routine),...starters];
  const items=getDay(rows).filter(t=>!t.lock&&!t.busy&&!t.series&&!t.trip)
    .map(t=>({start:t.start,dur:t.plannedDuration??t.dur,kind:t.kind,name:title(t)}));
  sheet(tr('Templates','日程模板'),`<p class="muted">${tr('Preview on ','预览日期 ')+fmt(day,{dateStyle:'full'})}</p>
    <div>${templates.map((t,i)=>`<div class="row"><button class="taskLine" data-template="${i}"><span class="grow">${esc(t.name)}<small>${t.items.length} ${tr('tasks','项任务')}</small></span>${svg('right')}</button>
      ${t.id?icon('trash','removeRoutine:'+t.id,tr('Delete template','删除模板')):''}</div>`).join('')}</div>
    ${items.length?`<label>${tr('Save this day’s flexible tasks','保存当天可移动任务')}<input id="routineName" maxlength="48" placeholder="${tr('Template name','模板名称')}"></label>
       <button class="btn primary" id="saveRoutine">${tr('Save template','保存模板')}</button><small id="routineNote"></small>`:''}`);
  if($('saveRoutine'))$('saveRoutine').onclick=()=>{
    const name=$('routineName').value.trim();
    if(!name||templates.some(t=>t.name===name)||items.length>24){
      $('routineNote').textContent=tr('Choose a unique name and up to 24 flexible tasks.','名称不能重复，最多保存 24 项。');return;
    }
    if(!canWrite())return;
    modal.close();commit([...rows,{id:'p'+DayflowStore.uid(),routine:true,name,items}]);
  };
  for(const b of modal.querySelectorAll('[data-template]'))b.onclick=()=>{
    const data=clone(rows),changes=[];
    for(const item of templates[+b.dataset.template].items){
      const t={...item,id:'t'+DayflowStore.uid(),day,done:false,lock:false};
      if(getDay(data).some(x=>overlaps(t,x))){t.conflict=t.start;t.start=null;t.dated=true}
      data.push(t);
      changes.push(describeTask(t)+(t.conflict!=null?tr(' · Conflict',' · 冲突'):''));
    }
    reviewBatch(data,changes,templateLibrary);
  };
}


function openDraft(draft){
  modal.close();
  editor(null,draft.start??draft.conflict??null,draft.dur,draft);
  if(draft.by!=null||draft.repeat||draft.travel){
    $('scheduled').checked=true;$('scheduled').onchange();
  }
  if(draft.by!=null)$('deadline').value=time(draft.by);
  if(draft.repeat){
    $('repeat').value=draft.repeat.length===7?'daily':'custom';
    for(const box of $('weekdays').querySelectorAll('input'))box.checked=draft.repeat.includes(+box.value);
    $('repeat').onchange();
  }
  if(draft.travel&&$('trip')){
    $('trip').checked=true;$('travel').value=draft.travel;
    $('trip').dispatchEvent(new Event('input'));
  }
  if(draft.start==null&&(draft.repeat||draft.travel||draft.unsureDate)){
    $('start').value='';$('start').focus();
  }
}

function chooseCapture(draft){
  if(draft.delay){
    const matches=getDay(rows,draft.day).filter(t=>!t.busy&&!t.done&&!t.trip&&
      (title(t).toLowerCase().includes(draft.name.toLowerCase())||t.kind==='meeting'&&/^(meeting|会议)$/i.test(draft.name)));
    sheet(tr('Preview delay','预览延误'),`<p>${mins(draft.delay)} · ${draft.move?tr('Move start','推迟开始'):tr('Extend duration','延长时长')}</p>
      <div>${matches.map(t=>taskLine(t,'delayTask:'+t.id)).join('')||tr('No matching task. Check the day or change the title.','未找到任务。请检查日期或修改标题。')}</div>
      <button class="btn border" id="correctDraft">${tr('Edit input','修改输入')}</button>`);
    $('correctDraft').onclick=()=>{captureSheet();$('entry').value=draft.raw;$('entry').oninput()};
    for(const b of modal.querySelectorAll('[data-act^="delayTask:"]'))b.onclick=e=>{
      e.stopPropagation();
      const t=find(rows,b.dataset.act.split(':')[1]);
      if(draft.move&&t.clock){modal.close();toast(timerWarning());return}
      if(draft.move&&t.lock){modal.close();editor(t);return}
      modal.close();go(t.day);
      const pick=draft.move?{...t,start:t.start+draft.delay}:{...t,dur:t.dur+draft.delay};
      if(end(pick)>1440){editor(t);return}
      propose(pick,true,draft.move?0:draft.delay);
    };
    return;
  }
  if(draft.findGap||(draft.start==null&&draft.by!=null&&!draft.repeat)){
    const data=clone(rows);prepareDays(data,draft.day);
    const from=draft.day===TODAY?NOW:hours.from;
    const slots=suggestedSlots(data,draft.day,from,draft.dur,draft.by);
    sheet(tr('Choose a time','选择时间'),`<strong>${esc(draft.name)} · ${dayName(draft.day)} · ${mins(draft.dur)}</strong>
      <div>${slots.map(([a])=>`<button class="taskLine" data-fit="${a}">${time(a)} – ${time(a+draft.dur)}</button>`).join('')||tr('No matching gaps.','没有足够的空档。')}</div>
      <button class="btn border" id="moreFit">${tr('Choose manually','手动选择')}</button>`);
    for(const b of modal.querySelectorAll('[data-fit]'))b.onclick=()=>openDraft({...draft,start:+b.dataset.fit});
    $('moreFit').onclick=()=>openDraft(draft);
    return;
  }
  openDraft(draft);
}

