'use strict';
const $=id=>document.getElementById(id);
let chinese=false;
const tr=(en,zh)=>chinese?zh:en;
async function card(){
  await cove.ready;
  const source=readAgenda(cove.ui.getContext().snapshot);
  const lines=new Map();
  const minutes=t=>Number(t.start.slice(0,2))*60+Number(t.start.slice(3));
  const time=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
  function translate(){
    document.documentElement.lang=chinese?'zh-CN':'en';
    $('language').textContent=tr('中文','EN');
    $('unit').textContent=tr('min','分钟');
    $('task').setAttribute('aria-label',tr('Task','任务'));
    $('extra').setAttribute('aria-label',tr('Extend','延长'));
    $('saved').textContent=tr('Saved schedule','已分享的日程')+' · '+source.date+' · '+(source.zone||tr('Local time','本地时间'));
    $('question').textContent=tr('What if this runs longer?','这项任务延长会怎样？');
    const top=$('list').scrollTop;
    $('list').replaceChildren();
    for(const task of source.tasks){
      const row=document.createElement('div');
      const start=document.createElement('time'),name=document.createElement('span'),detail=document.createElement('small');
      start.textContent=task.start;
      name.textContent=task.title;
      detail.textContent=task.minutes+tr('m',' 分钟')+(task.done?tr(' · Done',' · 已完成'):task.fixed?tr(' · Fixed',' · 固定'):'')+(task.by!=null?tr(' · By ',' · 截止 ')+time(task.by):'');
      row.append(start,name,detail);lines.set(task.id,row);
      $('list').append(row);
    }
    $('list').scrollTop=top;
    $('open').textContent=transfer?tr('Review in Dayflow','在 Dayflow 中核对'):tr('Open Dayflow','打开 Dayflow');
    if(transfer)preview();
  }
  for(const task of source.tasks)if(!task.done)$('task').add(new Option(task.title,task.id));
  const trial=()=>({id:$('task').value,extra:Number($('extra').value)});
  const transfer=cove.supports('ui.openPanelWithDraft')&&$('task').options.length>0;
  function preview(){
    const {id,extra}=trial();
    const rows=source.tasks.map(t=>({id:t.id,start:minutes(t),day:0,dur:t.minutes,by:t.by,lock:t.fixed,done:t.done}));
    const t=rows.find(t=>t.id===id);
    const result=Planning.cascade({...t,dur:t.dur+extra},rows);
    const end=t.start+t.dur+extra;
    const moving=new Set(result.chain);
    for(const [key,row] of lines){
      row.classList.toggle('selected',key===id);
      row.classList.toggle('moving',moving.has(key));
    }
    $('effect').classList.toggle('problem',!!result.short);
    $('effect').textContent=(end>1440?tr('Outside this day','超出当天'):tr('Trial ends at ','试算结束于 ')+time(end))+
      (result.late?tr(' · Finish by ',' · 须完成于 ')+time(result.late.by):result.short?' · '+result.short+tr(' min over the limit',' 分钟超时'):' · '+result.chain.length+tr(result.chain.length===1?' later task moves':' later tasks move',' 项任务顺延'));
  }
  $('language').onclick=()=>{chinese=!chinese;translate()};
  translate();
  if(transfer){
    $('trial').hidden=false;
    $('trial').onchange=()=>{preview();lines.get($('task').value)?.scrollIntoView({block:'nearest'})};
  }
  $('open').hidden=!transfer&&!cove.supports('ui.openPanel');
  $('open').onclick=async()=>{
    try{
      if(transfer)await cove.ui.openPanelWithDraft(JSON.stringify(trial()));
      else await cove.ui.openPanel();
    }catch{$('effect').textContent=tr('Could not open the panel. Try again.','无法打开侧栏，请重试。')}
  };
  if(cove.supports('ui.setInlineHeight')){
    const main=document.querySelector('main');
    new ResizeObserver(()=>cove.ui.setInlineHeight(Math.ceil(main.offsetHeight)).catch(()=>{})).observe(main);
  }
}
card().catch(()=>{
  function error(){
    $('language').textContent=tr('中文','EN');
    $('effect').textContent=tr('This saved selection is unavailable.','这份日程快照不可用。');
  }
  $('language').onclick=()=>{chinese=!chinese;error()};
  error();
});
