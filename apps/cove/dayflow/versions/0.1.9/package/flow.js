'use strict';

const defaultHours={from:480,to:1320,lunch:false,noon:720,back:780,gap:0,reserve:0,prep:15,travel:35};
let hours={...defaultHours};
function planningPrefs(){
  const p=hours;
  const field=(key,label,max=0)=>`<label>${label}<input id="pref-${key}" required type="${max?'number':'time'}"
    ${max?'min="'+(['prep','travel'].includes(key)?1:0)+'" max="'+max+'"':''} value="${max?p[key]:time(p[key])}"></label>`;
  sheet(tr('Planning preferences','安排偏好'),`
    <small class="muted">${tr('Suggestions use these preferences. Fixed events and deadlines always take priority. Times are local.','推荐会参考这些偏好，固定安排和截止时间优先。时间按当地时区显示。')}</small>
    <div class="prefGrid">
    ${field('from',tr('Start','开始'))+field('to',tr('End','结束'))}
    <label class="row"><input type="checkbox" id="pref-lunch" ${p.lunch?'checked':''}>${tr('Protect lunch','预留午休')}</label>
    ${field('noon',tr('Lunch','午休开始'))+field('back',tr('Return','午休结束'))}
    ${field('gap',tr('Between tasks (min)','任务间隔（分）'),120)+field('reserve',tr('Keep free (min)','保留空闲（分）'),720)}
    ${field('prep',tr('Prepare (min)','准备（分）'),240)+field('travel',tr('Travel (min)','路程（分）'),720)}
    </div><small id="hoursError" role="status"></small>
    <button class="btn primary" id="saveHours">${tr('Save preferences','保存偏好')}</button>`);
  const toggle=()=>{for(const k of ['noon','back'])$('pref-'+k).disabled=!$('pref-lunch').checked};
  $('pref-lunch').onchange=toggle;toggle();
  const save=$('saveHours'),error=$('hoursError');
  save.onclick=async()=>{
    if(!canWrite())return;
    const next={};
    for(const key of Object.keys(defaultHours)){
      const input=$('pref-'+key);
      if(input.disabled){next[key]=p[key];continue}
      if(!input.reportValidity())return;
      next[key]=input.type==='time'?input.valueAsNumber/60000:input.type==='checkbox'?input.checked:+input.value;
    }
    if(next.from>=next.to||next.reserve>next.to-next.from||(next.lunch&&(next.noon>=next.back||next.noon<next.from||next.back>next.to))){
      error.textContent=tr('Check hours, lunch and reserve.','请检查时段、午休和预留时间。');return
    }
    save.disabled=true;
    try{
      await store.saveHours(next,p);
      hours=next;
      if(save.isConnected)modal.close();
      render();toast(tr('Preferences saved','偏好已保存'));
    }catch{
      error.textContent=tr('Check the connection and reopen preferences to see the latest version.','请检查连接，重新打开偏好查看最新设置。');
      save.disabled=false;refresh(true,true);
    }
  };
}

// Reserve is a daily minimum, not a deduction from each gap. Check the
// post-placement budget because a new block may need space on both sides.
function usable(data,d,from,until=hours.to){
  const blocks=getDay(data,d).map(t=>({start:t.start-hours.gap,dur:t.dur+2*hours.gap}));
  if(hours.lunch)blocks.push({start:hours.noon,dur:hours.back-hours.noon});
  return Planning.budget(blocks.sort((a,b)=>a.start-b.start),Math.max(from,hours.from),Math.min(until,hours.to));
}
function fitsReserve(data,d,start,dur){
  return !hours.reserve||usable([...data,{start,dur,day:d}],d,d===TODAY?NOW:hours.from).total>=hours.reserve;
}
function suggestedSlots(data,d,from,dur,by){
  return usable(data,d,from,by).slots.filter(([a,b])=>b-a>=dur&&fitsReserve(data,d,a,dur));
}
function gapCandidates(a,b,d){
  return rows.filter(t=>t.start===null&&!t.done&&!t.cancelled&&t.dur<=b-a&&a+t.dur<=(t.by??1440)&&
    ((!t.dated&&t.conflict==null&&t.by==null)||t.day===d)&&fitsReserve(rows,d,a,t.dur))
    .sort((x,y)=>(x.by??1441)-(y.by??1441)||y.dur-x.dur);
}
let dismissedGap='';
function gapSuggestion(){
  const [a,b]=usable(rows,TODAY,NOW).slots[0]||[];
  if(a!==NOW||dismissedGap===TODAY+'/'+b)return '';
  const fits=gapCandidates(a,b,TODAY).slice(0,3);
  if(!fits.length)return '';
  return `<section class="suggested"><div class="row between"><strong>${tr('Fits before ','可安排至 ')+time(b)}</strong>
    ${button('leaveGap:'+b,tr('Keep free','留空'),'small')}</div>
    ${fits.map(t=>taskLine(t,'place:'+t.id+':'+a)).join('')}</section>`;
}

function scorePlan(plan,pick){
  const d=pick.day,from=d===TODAY?NOW:hours.from;
  const original=getDay(rows,d).filter(t=>!t.busy&&!t.done&&t.id!==pick.id&&end(t)>from);
  const index=new Map(plan.data.map(t=>[t.id,t]));
  let moved=0,lost=0,cut=0,shift=0,lastStart=-1,reordered=false;
  for(const old of original){
    const t=index.get(old.id);
    if(t?.start==null||t.day!==d)lost++;
    else{
      if(t.start<lastStart)reordered=true;
      lastStart=t.start;
      shift+=Math.abs(t.start-old.start);
    }
    if(t?.start!==old.start||t?.day!==d)moved++;
    if(t)cut+=Math.max(0,old.dur-t.dur);
  }
  const free=usable(plan.data,d,from).total;
  const issues=[];
  if(free<hours.reserve)issues.push(tr('Below reserve','预留不足'));
  const list=getDay(plan.data,d).filter(t=>end(t)>from);
  if(list.some(t=>!t.lock&&(end(t)>hours.to||t.start<hours.from)))issues.push(tr('Outside hours','超出时段'));
  if(hours.lunch&&list.some(t=>t.start<hours.back&&end(t)>hours.noon))issues.push(tr('Uses lunch','占用午休'));
  if(hours.gap&&list.some((t,i)=>i&&t.start-end(list[i-1])<hours.gap))issues.push(tr('Short gap','间隔不足'));
  return {kept:original.length-lost,count:original.length,lost,moved,cut,free,issues,shift,reordered};
}
function ranked(plans,pick){
  for(const plan of plans)plan.stats=scorePlan(plan,pick);
  // A small cascade can touch more rows than moving one task by hours.
  return plans.sort(({stats:a},{stats:b})=>a.lost-b.lost||a.cut-b.cut||a.issues.length-b.issues.length||
    Number(a.reordered)-Number(b.reordered)||a.shift-b.shift||a.moved-b.moved||b.free-a.free);
}
function planDetail(s){
  if(!s.count)return [tr('Only this task changes','仅影响此任务'),...s.issues].join(' · ');
  return [s.kept+'/'+s.count+tr(' kept',' 保留'),s.moved+tr(' moved',' 移动'),s.reordered?tr('Order changes','顺序变化'):'',s.cut?tr('Shorter by ','缩短 ')+mins(s.cut):'',...s.issues].filter(Boolean).join(' · ');
}
function spacedPlan(base){
  const {pick,chain}=base;
  if(!chain.length||(!hours.gap&&!hours.lunch&&hours.from===480&&hours.to===1320))return;
  const data=clone(base.data);
  for(const id of chain)find(data,id).start=null;
  let cursor=end(pick);
  for(const id of chain){
    const t=find(data,id);
    const slot=suggestedSlots(data,t.day,cursor,t.dur,t.by)[0];
    if(!slot)return;
    t.start=slot[0];cursor=end(t);
  }
  return {data};
}

function canInterrupt(t){
  return t&&t.day===TODAY&&!t.lock&&!t.trip&&!t.done&&t.start<=NOW&&end(t)>NOW&&remainingSeconds(t)>0;
}
function interruptedPlan(t,name,dur){
  if(!canInterrupt(t)||NOW+dur>1440)return;
  const base=clone(rows),prior=find(base,t.id);
  const minutes=Math.max(1,Math.ceil(remainingSeconds(t)/60));
  const fresh=()=> 't'+DayflowStore.uid();
  let resume;
  if(t.start===NOW){
    resume=prior;delete resume.clock;resume.start=null;
  }else{
    completeTimer(prior,t);
    prior.dur=NOW-t.start;prior.split=true;
    delete prior.clock;
    resume={...task(fresh(),null,minutes,t.kind,false,false,TODAY),name:title(t),by:t.by,dated:true,resumedFrom:t.id};
    base.push(resume);
  }
  const urgent={...task(fresh(),NOW,dur,'task',false,false,TODAY),name,resume:resume.id};
  const insert=cascade(urgent,base);
  if(insert.short||!safe(insert.data))return;
  const rest=find(insert.data,resume.id);
  const earliest=end(urgent)+hours.gap;
  const together=cascade({...rest,start:earliest},insert.data);
  const room=usable(insert.data,TODAY,end(urgent)).slots;
  let result=insert.data;
  if(!together.short&&safe(together.data)&&earliest>=hours.from&&earliest+rest.dur<=hours.to&&
    !(hours.lunch&&earliest<hours.back&&earliest+rest.dur>hours.noon)){
    const spaced=spacedPlan(together);
    result=spaced?.data??together.data;
  }
  else rest.start=room.find(([a,b])=>a+rest.dur<=Math.min(b,rest.by??1440))?.[0]??null;
  if(!safe(result))return;
  return {result,urgent:find(result,urgent.id),resume:find(result,resume.id)};
}
function interruptSheet(t,name='',dur=15,kind='task'){
  sheet(tr('Interrupt task','临时插单'),`<p>${esc(title(t))} · ${mins(Math.ceil(remainingSeconds(t)/60))} ${tr('remaining','剩余')}</p>
    <label>${tr('Urgent task','临时任务')}<input maxlength="96" id="urgentTitle" value="${esc(name)}"></label>
    <label>${tr('Minutes','分钟')}<input type="number" min="1" max="720" id="urgentMinutes" value="${dur}"></label>
    <small role="status" id="urgentError"></small>
    <button class="btn primary" id="urgentNext">${tr('Preview changes','预览变更')}</button>`);
  $('urgentNext').onclick=()=>{
    refreshClock();
    const label=$('urgentTitle').value.trim(),length=+$('urgentMinutes').value;
    if(!label||!Number.isInteger(length)||length<1||length>720){
      $('urgentError').textContent=tr('Enter a title and 1–720 minutes.','请填写标题和 1 至 720 分钟。');return;
    }
    const plan=interruptedPlan(t,label,length);
    if(!plan){
      $('urgentError').textContent=tr('Check the current task, fixed events and deadlines. Try a shorter interruption.','请核对当前任务、固定安排和截止时间，尝试缩短插单。');return;
    }
    const {result,resume,urgent}=plan,minute=NOW;
    urgent.kind=kind;
    const lines=[tr('Start now · ','现在开始 · ')+describeTask(urgent),
      (resume.start==null?tr('Return to inbox · ','移回待安排 · '):tr('Resume · ','继续 · '))+describeTask(resume)];
    if(t.start!==NOW)lines.unshift(tr('Keep elapsed · ','保留已完成时段 · ')+describeTask(find(result,t.id)));
    for(const other of diff(result)){
      if(other.id!==t.id&&other!==urgent&&other!==resume)lines.push(describeTask(other));
    }
    const issues=scorePlan({data:result},urgent).issues;
    if(issues.length)lines.push(issues.join(' · '));
    reviewBatch(result,lines,()=>interruptSheet(t,label,length,kind));
    $('saveBatch').onclick=()=>{
      if(!canWrite())return;
      refreshClock();
      if(minute!==NOW||!canInterrupt(t)||Math.ceil(remainingSeconds(t)/60)!==resume.dur){
        interruptSheet(t,label,length,kind);
        $('urgentError').textContent=tr('Time changed. Review again.','时间已变更，请重新核对。');return;
      }
      urgent.clock={at:stamp(),elapsed:0,left:length*60};
      if(t.start!==NOW)completeTimer(find(result,t.id),t);
      modal.close();commit(result,tr('Interruption started','临时任务已开始'));
    };
  };
}
