'use strict';

const utf8=text=>new TextEncoder().encode(text).length;
function reviewedAgenda(){
  if(!ready||pendingSave||preview||remoteChange||checkingFailed||!online())return {text:tr('Finish editing and refresh before sharing a saved schedule.','请先完成编辑并刷新，再分享已保存的日程。')};
  const tasks=getDay(rows).filter(t=>!t.busy).map(t=>({id:t.id,title:title(t),start:time(t.start),minutes:t.dur,fixed:!!(t.lock||t.clock),done:!!t.done,...(t.by!=null?{by:t.by}:{})}));
  if(!tasks.length)return {text:tr('No tasks scheduled for this day.','当天没有安排任务。')};
  const local=date(day);
  const label=[local.getFullYear(),pad(local.getMonth()+1),pad(local.getDate())].join('-');
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;
  const content=JSON.stringify({format:'dayflow/1',date:label,zone,revision,tasks});
  if(utf8(content)>15000)return {text:tr('This day is too large to share. Select a shorter day.','日程太长，请选择任务较少的一天。')};
  return {items:[{label:'Dayflow · '+label,detail:tasks.length+tr(tasks.length===1?' task · local time':' tasks · local time',' 项任务 · 本地时间'),content}]};
}
async function reviewDay(){
  const result=reviewedAgenda();
  if(!result.items){toast(result.text);return}
  try{
    if(supports('ui.reviewContext'))await cove.ui.reviewContext();
    else{
      const item=result.items[0];
      sheet(tr('Review for Chat','对话预览'),`<pre>${esc(JSON.stringify(JSON.parse(item.content),null,2))}</pre>
        <button id="attachDay" class="btn primary">${tr('Add to draft','添加至草稿')}</button>`);
      $('attachDay').onclick=async e=>{
        e.currentTarget.disabled=true;
        try{await cove.chat.addToDraft(item.content);modal.close();toast(tr('Added to draft','已添加到草稿'))}
        catch{modal.close();toast(tr('Nothing added to Chat','未添加到对话'))}
      };
    }
  }catch{toast(tr('Chat review unavailable','对话预览不可用'))}
}

let incoming=null;
const seenTrials=new Set();
function receiveTrial(context){
  const handoff=context.handoff;
  if(context.surface!=='panel'||!handoff||seenTrials.has(handoff.id))return;
  seenTrials.add(handoff.id);
  try{
    const snapshot=readAgenda(handoff.snapshot);
    const trial=handoff.text===undefined?null:JSON.parse(handoff.text);
    if(trial&&(![5,15,45,75].includes(trial.extra)||!snapshot.tasks.some(t=>!t.done&&t.id===trial.id)))throw Error();
    incoming={snapshot,trial};
    const btn=$('trialButton');
    btn.hidden=false;
    btn.textContent=tr('Review Chat trial','核对对话试排');
    if(!modal.open&&!preview&&!drag&&!pendingSave)openTrial();
  }catch{toast(tr('Could not read this Chat draft.','无法读取该对话草稿。'))}
}
function openTrial(){
  if(!incoming||modal.open||pendingSave||preview||drag)return;
  const {snapshot,trial}=incoming;
  const target=Planning.dayOf(new Date(snapshot.date+'T12:00:00'));
  if(cutoff!=null&&target<cutoff+14){loadArchive().then(ok=>{if(ok)openTrial()});return}
  prepareDays(rows,target);
  const saved=snapshot.tasks.find(t=>t.id===trial?.id),live=saved&&find(rows,saved.id);
  const matches=live&&live.day===target&&!live.done&&live.start!=null&&title(live)===saved.title;
  const stale=snapshot.revision!==revision||remoteChange||checkingFailed||snapshot.zone!==Intl.DateTimeFormat().resolvedOptions().timeZone;
  sheet(tr('Saved in Chat','对话中的日程'),`<p>${esc(snapshot.date)} · ${esc(snapshot.zone||'')} · ${tr('Revision ','版本 ')+snapshot.revision}</p>
    ${stale?`<p class="dangerText">${tr('The schedule changed. Check current times before a new trial.','日程有变，请按最新时间重新试排。')}</p>`:''}
    ${saved?`<strong>${esc(saved.title)} · +${mins(trial.extra)}</strong>
      <p>${tr('Saved','已保存')} · ${saved.start} · ${mins(saved.minutes)}</p>
      <p>${tr('On Mac','Mac 上')} · ${esc(describeTask(live))}</p>`:snapshot.tasks.map(t=>`<p>${t.start} · ${esc(t.title)}</p>`).join('')}
    <button id="tryLive" class="btn primary">${matches?tr('Preview on current schedule','按最新日程预览'):tr('Open current day','打开当日日程')}</button>`);
  $('tryLive').onclick=async()=>{
    if(!canWrite())return;
    modal.close();
    await refresh();
    if(remoteChange||checkingFailed||pendingSave||modal.open)return;
    go(target);
    const current=find(rows,saved?.id);
    if(matches&&current&&!current.done&&current.day===target&&current.start!=null&&title(current)===saved.title&&current.lock===live.lock&&current.by===live.by&&current.dur===live.dur&&current.start===live.start){
      if(end(current)+trial.extra>1440){
        toast(tr('Outside this day. Try a shorter extension.','超出当天，请缩短延长时间。'));
        return;
      }
      propose({...current,dur:current.dur+trial.extra},true,trial.extra);
      focusTime(current.start-15);
    }else if(matches){openTrial();return}
    $('trialButton').hidden=true;incoming=null;
  };
}

async function jpeg(file){
  if(!file||!file.type.startsWith('image/')||file.size>24*1024*1024)throw Error();
  const image=await createImageBitmap(file);
  try{
    const canvas=document.createElement('canvas');
    for(const size of [1440,1080,800]){
      const scale=Math.min(1,size/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/jpeg',0.84);
      if(data.length<700000)return data;
    }
    throw Error();
  }finally{image.close()}
}
function setupCaptureTools(){
  const voice=supports('speech.transcribe'),photo=supports('images.extractText');
  if(!voice&&!photo)return;
  const entry=$('entry');
  entry.insertAdjacentHTML('afterend',`<div id="captureTools" class="row">
    ${voice?'<button type="button" id="dictate" class="btn border">'+tr('Voice','语音')+'</button>':''}
    ${photo?'<button type="button" id="scan" class="btn border">'+tr('Read photo','识别图片')+'</button>':''}
    ${photo&&isPhone()?'<input type="file" accept="image/*" hidden id="photoFile">':''}
    </div><div id="captureResult" class="muted" role="status" hidden></div>`);
  const result=$('captureResult'),tools=$('captureTools');
  async function capture(operation){
    if(!online())return;
    const original=entry.value;
    result.hidden=false;result.textContent=tr('Waiting for Mac…','正在等待 Mac…');
    tools.inert=true;
    try{
      const response=await operation();
      if(!entry.isConnected||!modal.open)return;
      if(response==null){
        result.textContent=tr('Cancelled. Your draft is unchanged.','已取消，草稿保持不变。');
        entry.focus({preventScroll:true});
        return;
      }
      const {text}=response;
      if(!text?.trim())throw Error();
      const line=text.trim().replace(/\s+/g,' ');
      const ticket=Planning.ticket(text);
      if(ticket){
        const valid=entry.value===original&&!original;
        result.innerHTML=`<p>${tr('Check the date and duration. Choose a start time to edit.','请核对日期和时长，选择开始时间后编辑。')}</p>
          <textarea readonly></textarea><div class="row">
          <button class="btn border" type="button" id="arrive">${tr('Doors ','入场 ')+time(ticket.doors)}</button>
          <button class="btn border" type="button" id="show">${tr('Show ','开场 ')+time(ticket.show)}</button></div>`;
        result.querySelector('textarea').value=text;
        for(const [id,start] of [['arrive',ticket.doors],['show',ticket.show]]){
          $(id).onclick=()=>{
            const dates=line.match(/\b\d{4}-\d{1,2}-\d{1,2}\b/g);
            const dayField=dates?.length===1?Planning.capture(dates[0]+' Event',TODAY):{};
            const draft={name:entry.value.trim()||ticket.name,hasDate:!!dayField.hasDate,day:dayField.hasDate?dayField.day:day};
            modal.close();editor(null,start,30,draft);
            $('length').value='';$('length').focus();
          };
        }
        if(valid){entry.value=ticket.name;entry.oninput()}
      }else if(entry.value===original&&!original&&line.length<=96){
        entry.value=line;entry.oninput();
        result.textContent=tr('Check the title and time before saving.','保存前请确认标题和时间。');
      }else{
        result.textContent=tr('Copy the relevant text into your draft.','请将相关文字复制到草稿中。');
        const area=document.createElement('textarea');
        area.readOnly=true;area.value=text;result.append(area);
      }
    }catch{result.textContent=tr('No text added. Check permissions or type instead.','未添加文字，请检查权限或手动输入。')}
    finally{tools.inert=false}
  }
  if(voice)$('dictate').onclick=()=>capture(()=>cove.speech.transcribe());
  if(photo){
    const file=$('photoFile');
    $('scan').onclick=()=>file?file.click():capture(()=>cove.images.extractText());
    if(!file)return;
    file.onchange=()=>{
      const source=file.files[0];file.value='';
      if(source)capture(async()=>{
        const image=await jpeg(source);
        if(!entry.isConnected||!modal.open||!online())throw Error();
        return cove.images.extractText({image});
      });
    };
  }
}
