'use strict';

function planningTools(){
  const native=!isPhone()&&supports('ui.reviewSchedule');
  return '<div class="miniTools">'+button('morning',tr('Day review','日程回顾'),'border','sun')+button('searchTasks',tr('Search','搜索'),'border','search')+
    button('templates',tr('Templates','模板'),'border','templates')+button('weekPlan',tr('Week & routines','周计划与例程'),'border','today')+'</div>'+
    (isPhone()&&supports('ui.reviewSchedule')?button('offlineInbox',tr('Offline inbox','离线收件箱'),'border','inbox'):'')+
    (native?button('reviewNative',tr('Calendar & Mac alerts','日历与 Mac 提醒'),'border','clock')+
      button('links',tr('Menu bar & task transfer','菜单栏和任务传递'),'border','inbox'):
    `<small class="muted">${tr('Calendar and alerts require a supported Mac window.','日历和提醒需要在支持此功能的 Mac 独立窗口中操作。')}</small>`)+
    button('planningPrefs',tr('Planning preferences','安排偏好'),'border','clock')+
    button('goCompact',tr('Toggle compact view','切换紧凑视图'),'border','focus')+
    button('shortcut',tr('Import Shortcut task','导入快捷指令任务'),'border','inbox');
}

function weekPlan(){
  $('app').classList.remove('open');
  const base=day-(date(day).getDay()+6)%7;
  const data=clone(rows);
  const week=Array.from({length:7},(_,i)=>{
    const d=base+i;
    prepareDays(data,d);
    const list=getDay(data,d);
    const {total,longest}=Planning.budget(list,d===TODAY?Math.max(480,NOW):480,1320);
    return `<button class="taskLine ${d===day?'on':''}" data-act="day:${d}">
      <span class="grow">${fmt(d,{weekday:'short',day:'numeric',month:'short'})}
        <small>${list.length} ${tr('scheduled','项安排')} · ${duration(longest)} ${tr('longest gap','最长空闲')}</small>
      </span>${duration(total)} ${tr('free','空闲')}${svg('right')}</button>`;
  }).join('');
  sheet(tr('Plan your week','周计划'),`<p class="muted">08:00 – 22:00</p><div>${week}</div>
    <button id="routine" class="btn border">${tr('Use a previous day as a template','复用之前的日程')}</button>`);
  $('routine').onclick=routineSheet;
}
function routineSheet(){
  sheet(tr('Reuse a routine','复用例程'),`<label>${tr('Copy flexible tasks from','复制可移动的任务')}
    <select id="sourceDay">${Array.from({length:14},(_,i)=>`<option value="${day-i-1}">${fmt(day-i-1,{weekday:'short',day:'numeric',month:'short'})}</option>`).join('')}</select></label>
    <p class="muted">${tr('Choose tasks to repeat on ','选择需要复制的任务，目标日期为 ')+dayName(day)}. ${tr('Conflicts go to the inbox.','冲突项将进入待安排。')}</p>
    <div id="choices"></div><button id="copyTasks" class="btn primary">${tr('Add selected tasks','添加已选任务')}</button>`);
  let candidates;
  $('sourceDay').onchange=()=>{
    candidates=getDay(rows,+$('sourceDay').value).filter(t=>!t.lock&&!t.series&&!t.busy&&!t.trip);
    $('choices').innerHTML=candidates.map((t,i)=>{
      const clash=getDay(rows).some(u=>overlaps(t,u));
      return `<label class="row option"><input type="checkbox" value="${i}">${time(t.start)} · ${esc(title(t))}${clash?' · '+tr('Inbox','待安排'):''}</label>`;
    }).join('')||tr('No flexible tasks on that day.','当天没有可复制的灵活任务。');
    $('copyTasks').disabled=!candidates.length;
  };
  $('sourceDay').onchange();
  $('copyTasks').onclick=()=>{
    if(!canWrite())return;
    const selection=Array.from($('choices').querySelectorAll(':checked'),el=>candidates[+el.value]);
    if(!selection.length||selection.length>28){toast(tr('Choose 1 to 28 tasks.','请选择 1 到 28 项任务。'));return}
    const data=clone(rows);
    for(const t of selection){
      const next={...task('t'+DayflowStore.uid(),t.start,t.dur,t.kind,false,false,day),name:title(t)};
      if(getDay(data).some(i=>overlaps(i,next))){next.conflict=next.start;next.start=null}
      data.push(next);
    }
    modal.close();commit(data);
  };
}

function localInstant(d,m){
  const value=date(d);
  value.setHours(Math.floor(m/60),m%60,0,0);
  if(m!==1440&&(value.getHours()*60+value.getMinutes()!==m||Planning.dayOf(value)!==d))throw Error();
  return value.getTime();
}
function localMinutes(d,stamp){
  const value=new Date(stamp);
  return (Planning.dayOf(value)-d)*1440+value.getHours()*60+value.getMinutes()+value.getSeconds()/60;
}

function setupTravel(t){
  if(t.rule||t.busy||t.series||t.done||t.trip)return;
  const target=$('travelFields');
  target.hidden=false;
  target.innerHTML=`<label class="row"><input type="checkbox" id="trip">${tr('Add preparation and travel','预留准备和路程时间')}</label>
    <div id="tripTime" hidden><div class="row">
      <label class="grow">${tr('Prepare (min)','准备（分钟）')}<input id="prep" type="number" min="1" max="240" value="${hours.prep}"></label>
      <label class="grow">${tr('Travel (min)','路程（分钟）')}<input id="travel" type="number" min="1" max="720" value="${hours.travel}"></label>
    </div><small id="leaveAt"></small></div>`;
  const update=()=>{
    $('tripTime').hidden=!$('trip').checked;
    const [h,m]=$('start').value.split(':').map(Number),leave=h*60+m-Number($('travel').value);
    const first=leave-Number($('prep').value);
    $('leaveAt').textContent=first>=0?tr('Get ready ','开始准备 ')+time(first)+' · '+tr('Leave ','出发 ')+time(leave):tr('Choose a later start.','请选择更晚的开始时间。');
  };
  for(const id of ['start','trip','prep','travel'])$(id).addEventListener('input',update);
  const estimate=()=>{
    const value=Planning.estimate(rows,$('name').value);
    $('estimate')?.remove();
    if(!value)return;
    const tip=document.createElement('button');
    tip.type='button';tip.className='small btn on';tip.id='estimate';
    tip.textContent=tr('Use median ','使用中位数 ')+mins(value.minutes)+' · '+value.samples+(value.timed?tr(' timed',' 项已计时'):tr(' completed',' 项已完成'));
    tip.onclick=()=>$('length').value=value.minutes;
    target.append(tip);
  };
  $('name').addEventListener('input',estimate);estimate();
}
function saveTravel(t,item,error){
  if(!$('trip')?.checked)return false;
  const prep=+$('prep').value,travel=+$('travel').value;
  if(item.start==null||$('repeat').value!=='off'||!Number.isInteger(prep)||!Number.isInteger(travel)||prep<1||travel<1||prep>240||travel>720||item.start<prep+travel){
    error(tr('Choose a single scheduled task and valid travel times.','请为一次性日程选择有效的路程时间。'));return true;
  }
  const data=rows.filter(i=>i.id!==t.id);
  const leave=item.start-travel;
  const segments=[
    {...task('t'+DayflowStore.uid(),leave-prep,prep,'bag',true,false,item.day),name:tr('Get ready','准备'),trip:item.id},
    {...task('t'+DayflowStore.uid(),leave,travel,'home',true,false,item.day),name:tr('Leave home','出门'),trip:item.id},
    {...item,lock:true,trip:item.id}
  ];
  if(segments.some(part=>getDay(data,item.day).some(u=>overlaps(part,u)))){
    error(tr('Preparation or travel overlaps another task. Adjust the times.','准备或路程与其他任务冲突，请调整时间。'));return true;
  }
  modal.close();if(item.day!==day)go(item.day);
  commit([...data,...segments],tr('Three fixed blocks added','已添加三项固定安排'));
  if(mode==='today')focusTime(leave-prep-15);
  return true;
}

async function toggleCompact(){
  modal.close();
  if(!isPhone()&&supports('ui.reviewSchedule')){
    try{if(!(await cove.ui.reviewSchedule({action:'compact'}))?.ok)return}
    catch{toast(tr('Window size unavailable.','无法调整窗口大小。'));return}
  }
  const enabled=$('app').classList.toggle('compactView');
  mode=enabled?'now':'today';
  day=TODAY;render(true);
}
function nativeMenu(){
  $('app').classList.remove('open');
  const list=getDay(rows).filter(t=>!t.done&&!t.busy);
  sheet(tr('Calendar & alerts','日历与提醒'),`<p>${fmt(day,{dateStyle:'full'})}</p>
    <button id="readBusy" class="btn border">${tr('Refresh calendar availability','刷新日历忙碌时段')}</button>
    <small class="muted">${tr('Busy times are snapshots. Refresh after changing Calendar. Calendar edits and alerts are separate from Dayflow Undo.','忙碌时段为快照，日历变动后请刷新。撤销日程不会撤销系统日历操作。')}</small>
    ${list.length?`<label>${tr('Saved task','已保存的任务')}<select id="externalTask">${list.map(t=>`<option value="${t.id}">${time(t.start)} · ${esc(title(t))}</option>`).join('')}</select></label>
      <button id="exportEvent" class="btn primary">${tr('Review calendar event','核对日历事件')}</button>
      <div class="row"><button id="alertTask" class="btn border">${tr('Set Mac alert','设置提醒')}</button><button id="cancelAlert" class="btn border">${tr('Cancel alert','取消提醒')}</button></div>`:''}
    <button id="listAlerts" class="btn border">${tr('Check pending alerts','查看待触发提醒')}</button>
    <p id="nativeResult" role="status" class="muted"></p>`);
  const output=$('nativeResult');
  async function call(action){
    if(remoteChange||checkingFailed||pendingSave){output.textContent=tr('Close and refresh the plan first.','请关闭并刷新日程。');return}
    const t=find(rows,$('externalTask')?.value);
    try{
      const args={action};
      if(action==='busy')Object.assign(args,{start:localInstant(day,0),end:localInstant(day,1440)});
      if(['event','cancel','alert'].includes(action))args.id=t.id;
      if(action==='event'||action==='alert'){
        args.start=localInstant(day,t.start);args.end=localInstant(day,end(t));
        if(action==='event')args.title=title(t);
        if(action==='alert'&&(args.start<=Date.now()||t.virtual&&!t.exception&&!t.clock)){
          output.textContent=tr('Choose a future saved task. Edit a repeat occurrence first.','请选择未来的已保存任务。重复任务需先单独编辑本次。');return;
        }
      }
      output.textContent=tr('Waiting for the Mac…','正在等待 Mac…');
      const result=await cove.ui.reviewSchedule(args);
      if(!result?.ok){output.textContent=tr('Cancelled','已取消');return}
      if(action==='busy'){if(modal.open&&output.isConnected)busyPreview(result.intervals);return}
      if(action==='alerts'){
        const names=result.ids.map(id=>find(rows,id)).filter(Boolean).map(t=>title(t)+' · '+time(t.start));
        output.textContent=names.join(', ')||tr('No pending Mac alerts','暂无待触发提醒');return;
      }
      const message=action==='event'?tr('Saved to Calendar. Check other devices after sync.','已保存到日历。请在同步后检查其他设备。'):
        action==='alert'?tr('Scheduled. Delivery depends on Mac settings.','已安排。能否送达取决于系统设置。'):tr('Alert cancelled','已取消提醒');
      if(output.isConnected&&modal.open)output.textContent=message;else toast(message);
    }catch{
      output.textContent=tr('Not confirmed. Check the calendar or pending alerts and system permissions before retrying.','未确认。请先检查日历、待触发提醒和系统权限。');
    }
  }
  for(const [id,action] of Object.entries({readBusy:'busy',exportEvent:'event',alertTask:'alert',cancelAlert:'cancel',listAlerts:'alerts'})){
    if($(id))$(id).onclick=()=>call(action);
  }
}
function busyPreview(intervals){
  const data=clone(rows).filter(t=>!(t.busy||t.availability)||t.day!==day);
  const busy=Planning.mergeIntervals(intervals.map(([start,stop])=>[Math.floor(localMinutes(day,start)),Math.ceil(localMinutes(day,stop))]));
  const blocked=busy.filter(([start,b])=>getDay(data).some(t=>overlaps(t,{start,dur:b-start})));
  if(busy.length>80)throw Error();
  sheet(tr('Review availability','核对忙碌时段'),`<p>${tr('Replace this day’s previous import. Existing tasks stay put. Only unoccupied portions are added.','替换当天上次导入的时段。保留现有任务，只填入空闲部分。')}</p>
    <div>${busy.map(([a,b])=>time(a)+' – '+time(b)).join(' · ')||tr('No busy intervals','没有忙碌时段')}</div>
    <p class="dangerText">${blocked.length?blocked.length+tr(' overlap your plan.',' 段与现有安排重叠。'):''}</p>
    <button id="applyBusy" class="btn primary">${tr('Apply availability','应用忙碌时段')}</button>`);
  $('applyBusy').onclick=()=>{
    if(!canWrite())return;
    if(busy.length){
      const reserved=getDay(data,day).filter(t=>t.series&&busy.some(([a,b])=>t.start<b&&end(t)>a))
        .map(t=>({family:Planning.familyOf(data,t.series),start:t.start,dur:t.dur}));
      data.push({id:'calendar'+day,availability:busy,day,reserved});
    }
    Planning.refreshBusy(data,day);
    $('calendarBanner').hidden=true;modal.close();commit(data);
  };
}

function shortcutSheet(){
  sheet(tr('Shortcut task','快捷指令任务'),`<p class="muted">${tr('Paste one Dayflow task from Shortcuts. It expires in five minutes. Review it before adding to the inbox.','粘贴快捷指令生成的单个任务，五分钟内有效。核对后存入待安排。')}</p>
    <details><summary>${tr('Build an iOS Shortcut','创建 iOS 快捷指令')}</summary>
      <p>${tr('Ask for a title. Format Current Date as ISO 8601 with a time zone. Create a Dictionary using the keys below. Use a fresh UUID for id and Number for minutes. Convert the dictionary to text and copy it to the clipboard.','询问任务名称，将当前日期格式化为含时区的 ISO 8601。按下方字段创建字典，id 使用新 UUID，分钟使用数字。将字典转换成文本并复制到剪贴板。')}</p>
      <pre>${esc(JSON.stringify({format:'dayflow.capture/1',id:DayflowStore.uid(),created:new Date().toISOString(),title:'Walk',minutes:20},null,2))}</pre>
    </details>
    <button class="btn border" id="exampleShortcut">${tr('Try a sample without importing','试填示例，不自动导入')}</button>
    <textarea id="payload" rows="4" maxlength="2048" aria-label="Shortcut JSON"></textarea>
    <p id="importNote" role="status"></p><button id="reviewShortcut" class="btn primary">${tr('Review','核对')}</button>`);
  $('exampleShortcut').onclick=()=>{
    if($('payload').value.trim()){
      $('importNote').textContent=tr('Clear the current input first.','请先清空当前输入。');return;
    }
    $('payload').value=JSON.stringify({format:'dayflow.capture/1',id:DayflowStore.uid(),created:new Date().toISOString(),title:tr('Walk','散步'),minutes:20});
    $('importNote').textContent=tr('Sample only. Review before saving.','示例已填入，请核对后再保存。');
  };
  $('reviewShortcut').onclick=async()=>{
    const note=$('importNote');
    try{
      const input=$('payload').value;
      const candidate=Planning.shortcut(input,Date.now());
      const operation='shortcut-'+candidate.id;
      if(await store.received(operation)){note.textContent=tr('Already imported','已经导入');return}
      if(!note.isConnected||!modal.open||input!==$('payload').value)return;
      sheet(tr('Add to inbox?','添加到待安排？'),`<label>${tr('Task','任务')}<input id="shortcutTitle" maxlength="96" value="${esc(candidate.title)}"></label>
        <label>${tr('Minutes','分钟')}<input id="shortcutMinutes" type="number" min="1" max="1440" value="${candidate.minutes}"></label>
        <small>${tr('Expires at ','有效至 ')+new Date(candidate.created+300000).toLocaleTimeString()}</small>
        <button id="importTask" class="btn primary">${tr('Add once','确认添加')}</button><small id="expiry"></small>`);
      $('importTask').onclick=()=>{
        if(!canWrite())return;
        if(Date.now()>=candidate.created+300000){$('expiry').textContent=tr('Expired','已过期');return}
        const name=$('shortcutTitle').value.trim(),duration=+$('shortcutMinutes').value;
        if(!name||!Number.isInteger(duration)||duration<1||duration>1440){
          $('expiry').textContent=tr('Check the title and minutes.','请检查标题和分钟数。');return;
        }
        refreshClock();
        const item={...task('t'+DayflowStore.uid(),null,duration,'task',false,false,TODAY),name};
        modal.close();submitPlan([...rows,item],tr('Added to inbox','已存入待安排'),'edit',day,operation);
      };
    }catch{note.textContent=tr('Invalid or expired task. Create a fresh one.','任务无效或已过期，请重新生成。')}
  };
}

// A linked trip can be moved together or explicitly detached. Completed
// segments remain in history even when the remaining itinerary is removed.
function reviewTrip(original,item,error){
  const group=rows.filter(t=>t.trip===original.trip);
  if(group.length<2)return false;
  const editing=!!item;
  if(editing&&$('repeat').value!=='off'){
    error(tr('Detach the trip before repeating a single task.','请先解除行程关联再重复单个任务。'));return true;
  }
  if(editing&&item.start===original.start&&item.dur===original.dur&&item.lock===original.lock)return false;
  const shift=editing&&item.start!=null?item.start-original.start:0;
  const updated=(all)=>rows.flatMap(t=>{
    if(t.trip!==original.trip)return [t];
    if(t.id===original.id){
      if(!editing)return [];
      const next={...item};
      if(!all)delete next.trip;
      return [next];
    }
    if(!editing&&all&&!t.done)return [];
    if(editing&&all&&!t.done&&t.start!=null)return [{...t,start:t.start+shift}];
    const copy={...t};
    if(!editing&&original.trip===original.id)delete copy.trip;
    return [copy];
  });
  const both=updated(true),single=updated(false);
  const validTrip=data=>group.every(t=>!t.clock||find(data,t.id)?.start===t.start)&&safe(data)&&data.filter(t=>t.trip===original.trip&&t.start!=null).every(t=>{
    try{localInstant(t.day,t.start);localInstant(t.day,end(t));return true}catch{return false}
  });
  const allowed=(!editing||(item.start!=null&&item.lock&&shift!==0))&&validTrip(both);
  const list=group.slice().sort((a,b)=>a.start-b.start).map(t=>{
    const next=find(both,t.id);
    return `<p>${esc(title(t))} · ${(t.start==null?tr('Inbox','待安排'):time(t.start))} → ${next?(next.start==null?tr('Inbox','待安排'):time(next.start)):tr('Remove','删除')}</p>`;
  }).join('');
  sheet(tr('Linked trip','关联行程'),`${allowed?list:'<p>'+tr('The group cannot move together at this time.','当前时间无法整体移动。')+'</p>'}
    ${allowed?'<button class="btn primary" id="allTrip">'+(editing?tr('Move linked tasks','移动关联任务'):tr('Delete remaining trip','删除未完成行程'))+'</button>':''}
    <button class="btn border" id="justTrip" ${validTrip(single)?'':'disabled'}>${editing?tr('Detach and edit only this task','仅修改此项并解除关联'):tr('Delete only this task','仅删除此项')}</button>
    ${button('close',tr('Cancel','取消'),'border')}`);
  const save=data=>{if(!canWrite())return;modal.close();commit(data)};
  if(allowed)$('allTrip').onclick=()=>save(both);
  $('justTrip').onclick=()=>save(single);
  return true;
}

async function offlineInbox(){
  if(!isPhone()||!online()||!supports('ui.reviewSchedule')||pendingSave||remoteChange)return;
  const label=fmt(day,{dateStyle:'medium'})+' · '+Intl.DateTimeFormat().resolvedOptions().timeZone;
  const lines=getDay(rows).filter(t=>!t.busy&&!t.done).map(t=>time(t.start)+' – '+time(end(t))+' '+title(t));
  const snapshot=lines.length?[label,...lines.slice(0,20),...(lines.length>20?['…']:[])].join('\n'):'';
  const source=modal.firstElementChild;
  try{
    const result=await cove.ui.reviewSchedule({action:'offline',snapshot});
    if(!result?.ok||!source.isConnected||!modal.open)return;
    const item=result.item;
    const age=Date.now()-item.created;
    if(!/^[0-9a-f-]{36}$/.test(item.id)||typeof item.title!=='string'||!item.title.trim()||item.title.length>96||
       !Number.isFinite(age)||age<0||age>=604800000)throw Error();
    await reviewIncoming(item.title,'offline-'+item.id,item.created+604800000,30,source);
  }catch{if(source.isConnected&&modal.open)sheet(tr('Offline inbox','离线收件箱'),tr('Reconnect and reopen your saved notes.','请重新配对后再查看已保存的记录。'))}
}

async function reviewIncoming(name,operation,expiry,minutes,source){
  const duplicate=await store.received(operation);
  if(!source.isConnected||!modal.open)return;
  if(duplicate){sheet(tr('Already imported','已经导入'),esc(name));return}
  sheet(tr('Review incoming task','核对传入任务'),`<label>${tr('Title','标题')}<input id="transferTitle" maxlength="96" value="${esc(name)}"></label>
    <label>${tr('Minutes','分钟')}<input id="transferMinutes" type="number" min="1" max="1440" value="${minutes}"></label>
    <button class="btn primary" id="acceptTransfer">${tr('Save to inbox','存入待安排')}</button><small id="transferNote"></small>`);
  $('acceptTransfer').onclick=()=>{
    const name=$('transferTitle').value.trim(),dur=+$('transferMinutes').value;
    if(!canWrite())return;
    if(Date.now()>=expiry){$('transferNote').textContent=tr('Transfer expired','传输已过期');return}
    if(!name||!Number.isInteger(dur)||dur<1||dur>1440){$('transferNote').textContent=tr('Check title and duration','请核对标题和时长');return}
    const item={...task('t'+DayflowStore.uid(),null,dur,Planning.classify(name),false,false,TODAY),name};
    modal.close();submitPlan([...rows,item],tr('Added to inbox','已存入待安排'),'edit',day,operation);
  };
}


let lastSignal;
function scheduleSignal(signal){
  if(!signal?.id||lastSignal===signal.id||isPhone()||!supports('ui.reviewSchedule'))return;
  lastSignal=signal.id;
  if(signal.kind==='now'){
    if(modal.open||drag||preview||pendingSave){toast(tr('Finish the current edit before opening Now.','请先完成编辑再打开当下。'));return}
    refreshClock();mode='now';day=TODAY;render(true);refresh(true,true);
  }
  if(signal.kind==='capture'){
    if(modal.open||drag||preview||pendingSave){toast(tr('Finish the current edit before capturing.','请先完成当前修改。'));return}
    mode='today';day=TODAY;render(true);captureSheet();
  }
  if(signal.kind==='calendar'&&rows.some(t=>t.availability)){
    $('calendarBanner').textContent=tr('Calendar changed · Review availability for ','系统日历有更新 · 核对忙碌时段 ')+dayName(day);
    $('calendarBanner').hidden=false;
  }
}

function transferTools(){
  const choices=rows.filter(t=>!t.done&&!t.busy&&t.start!==undefined&&(t.day===day||t.start==null));
  sheet(tr('Menu bar & transfer','菜单栏和传递'),`
    <button class="btn border" id="showCompanion">${tr('Show countdown in Cove menu','在 Cove 菜单栏显示倒计时')}</button>
    <small>${tr('Mac only. Titles are hidden by default. Unsaved routines appear when you start a timer.','仅限 Mac，默认隐藏标题。尚未保存的例程会在开始计时后显示。')}</small>
    <button class="btn border" id="pinEntry">${tr('Set as Cove Quick Entry','设为 Cove 快速录入')}</button>
    <small>${tr('Until Cove quits, use Quick Entry in the Mac menu. Press N inside Dayflow.','在 Cove 退出前，可从 Mac 菜单快速录入。应用内按 N 键。')}</small>
    ${choices.length?`<label>${tr('Share title and duration only','仅传递标题和时长')}
      <select id="transferFrom">${choices.map(t=>`<option value="${t.id}">${esc(title(t))} · ${mins(t.dur)}</option>`).join('')}</select>
      </label><button class="btn border" id="sendTask">${tr('Prepare for another Mini App','准备传递至其他应用')}</button>`:''}
    <button class="btn primary" id="receiveTask">${tr('Receive a task','接收任务')}</button>
    <p id="linkStatus" role="status"></p>`);
  const label=$('linkStatus');
  async function request(action){
    if(!canWrite()||remoteChange||checkingFailed){label.textContent=tr('Refresh first','请先刷新');return}
    try{
      const args={action};
      if(action==='send'){
        const task=find(choices,$('transferFrom').value);
        args.title=title(task);args.minutes=task.dur;
      }
      const result=await cove.ui.reviewSchedule(args);
      if(!label.isConnected||!modal.open)return;
      if(!result?.ok){label.textContent=tr('Cancelled or no incoming task.','已取消或没有待接收任务。');return}
      if(action==='receive'){
        const t=result.task;
        if(!/^[a-f0-9-]{36}$/i.test(t.id)||!Number.isInteger(t.minutes)||t.minutes<1||t.minutes>1440||
          !Number.isFinite(t.expires)||t.expires<=Date.now()||t.expires>Date.now()+300000||typeof t.title!=='string'||!t.title.trim()||t.title.length>96)throw Error();
        await reviewIncoming(t.title,'handoff-'+t.id,t.expires,t.minutes,label);
      }else if(action==='companion')label.textContent=tr('Open Now or Capture from the Cove menu.','可在 Cove 菜单中打开当下或快速记录。');
      else label.textContent=action==='pin'?tr('Quick Entry is ready in Cove.','Cove 快速录入已就绪。'):
        tr('Keep this window open. In another compatible Mac copy, choose Receive within five minutes.','保持此窗口开启，在另一兼容的 Mac 副本中于五分钟内接收。');
    }catch{label.textContent=action==='companion'?tr('Countdown unavailable. Check your Mac host version.','倒计时不可用，请检查 Mac 主程序版本。'):tr('Transfer unavailable or expired.','传递不可用或已过期。')}
  }
  $('showCompanion').onclick=()=>request('companion');
  $('pinEntry').onclick=()=>request('pin');
  if($('sendTask'))$('sendTask').onclick=()=>request('send');
  $('receiveTask').onclick=()=>request('receive');
}

