import {t,kinds,interval,language,setLanguage,translate} from './language.js'
import {scheduleItems,readSnapshot,draftText} from './schedule.js'
import {db, today, date, isoDate, next, listPlants, listEntries, record, removeEntry, savePlant, deletePlant, localLanguage, saveLanguage, schedules} from './watering.js'
import {createBackfill} from './backfill.js'
const $ = id => document.getElementById(id)
const icons = {
  share:'M12 15V2M7 7l5-5 5 5M7 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-2',
  leaf:'M12 22V10M12 14Q0 15 2 4Q12 3 12 14M12 11Q11 1 22 2Q23 12 12 11M5 22H19',
  book:'M12 6Q8 2 2 4V20Q8 18 12 21Q16 18 22 20V4Q16 2 12 6V21',
  plus:'M5 12H19M12 5V19',minus:'M5 12H19',close:'M5 5L19 19M19 5L5 19',
  backfill:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18M9 15.5h6M12 13v5',
  edit:'M5 12H5.5M12 12H12.5M19 12H19.5',
  drop:'M12 2C10 6 4.5 11 4.5 15A7.5 7.5 0 0 0 19.5 15C19.5 11 14 6 12 2ZM8.5 15Q8.5 17.5 11 18.5',
  undo:'M4 11L10 5M4 11L10 17M4 11H14Q21 11 21 19'
}
function icon(key) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(key==='edit'?3:1.8)+'"><path d="'+icons[key]+'"/></svg>'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))

const defaults = [7,14,7,12,4,6]
let plants=[], logs=[], page='garden', currentDay=today(), journalKey=null, pages=1
let editing, draftKey, kind, pending=false, locked=true, initialized=false, flashTimer, revision=0
const dueKeys=new Set()
const backfill=createBackfill({plants:()=>plants,write,report})

function localize(value){
  setLanguage(value)
  translate()
  $('kinds').innerHTML=kinds().map((name,i)=>
    '<label data-kind="'+i+'" class="kind k'+i+'"><input type="radio" name="kind" value="'+i+'"><img alt="" src="art/'+i+'.svg">'+name+'</label>'
  ).join('')
  $('language').title=$('language').getAttribute('aria-label')
}

function showMessage(message,nearBottom=false){
  clearTimeout(flashTimer)
  $('flash').classList.toggle('top',nearBottom)
  $('flash').textContent=message
  flashTimer=setTimeout(()=>$('flash').textContent='',2400)
}

function controls(){
  document.querySelectorAll('.write').forEach(b=>b.disabled=locked||pending||!initialized)
  $('cancel').disabled=pending
  backfill.controls(pending,locked)
  $('editor').querySelectorAll('input,fieldset,.spacing button').forEach(el=>el.disabled=pending)
  $('list').setAttribute('aria-busy',String(pending))
}

function alertUser(message){
  const target=$('backfill').open?$('backfill-error'):$('editor').open?$('error'):$('notice')
  target.hidden=false
  target.textContent=message
}

function context(ctx){
  const wasLocked=locked
  locked=!!ctx.readOnly||!!(ctx.phone&&ctx.connected===false)
  document.body.dataset.compact=String(ctx.surface==='panel'&&ctx.width<=480&&ctx.height<600)
  document.body.dataset.panel=String(ctx.surface==='panel')
  if(locked)alertUser(ctx.readOnly?t('This view is read-only. Open Sprout in My apps to edit.','当前为只读模式，请在「我的应用」打开 Sprout。'):t('Disconnected. Reconnect before editing your garden.','连接已中断，请在重新连接后重试。'))
  else if(wasLocked&&initialized)reload()
  controls()
}

function report(e){
  const detail=String(e.message||e).toLowerCase()
  alertUser(/size|limit|full/.test(detail)?t('Storage is full. Remove unused entries and retry.','已达存储上限，请清理不需要的记录后重试。'):
    /refresh|reload|version/.test(detail)?t('Sprout has changed. Reopen it to continue.','应用已更新，请重新打开 Sprout 后重试。'):
    t('Could not verify the saved data. Check your journal before retrying.','未能确认本地记录。请核对日记后重试。'))
}

async function load(){
  const version=++revision
  const result=[]
  let rows
  do{
    rows=await listPlants(cove.sql,result.at(-1)?.id||0)
    result.push(...rows)
  }while(rows.length===200)
  const history=[]
  const filter=result.some(p=>p.key===journalKey)?journalKey:null
  const limit=page==='journal'?pages:0
  for(let n=0;n<limit;n++){
    const cursor=history.at(-1)
    const batch=await listEntries(cove.sql,cursor,filter)
    history.push(...(n===limit-1?batch:batch.slice(0,50)))
    if(batch.length<=50)break
  }
  if(version!==revision)return
  journalKey=filter
  plants=result
  logs=history
  if($('backfill').open)backfill.refresh()
  if(!locked)$('notice').hidden=true
  render()
}
async function reload(){
  try{await load()}catch(e){report(e)}
}

function restoreFocus(token){
  if(!token||document.querySelector('dialog[open]'))return
  const target=document.querySelector('[data-focus="'+CSS.escape(token)+'"]')||$(token)
  target?.focus({preventScroll:true})
}

async function write(action,message,focusToken){
  if(pending||locked)return
  const adding=$('editor').open&&!editing
  const nearBottom=document.activeElement?.getBoundingClientRect().bottom>window.innerHeight-85
  pending=true
  controls()
  $('error').textContent=''
  try{
    if(await action()===false)return
    for(const id of ['backfill','editor'])if($(id).open)$(id).close()
    await reload()
    showMessage(message,nearBottom)
  }catch(e){
    await reload()
    report(e)
  }finally{
    pending=false
    controls()
    restoreFocus(focusToken)
    if(adding&&document.activeElement?.dataset.focus===focusToken)
      document.activeElement.closest('.plant')?.scrollIntoView({block:'nearest'})
  }
}

function undo(p,day,stamp){
  write(async()=>{
    const result=await removeEntry(cove.sql,p.key,day,stamp)
    if(!result.changes){
      await reload()
      alertUser(t('This entry changed in another window. Check the latest watering.','记录已在其他窗口更改，请核对最新浇水记录。'))
      return false
    }
  },t('Watering undone','已撤销这次浇水'),page==='journal'?'journal':'water-'+p.key)
}

function water(p){
  const day=today()
  write(async()=>{
    if(await record(cove.sql,p.key,day,false))return
    await reload()
    alertUser(t('Already watered or removed in another window. Check your journal.','今天已浇水或植物已移除，请核对日记。'))
    return false
  },t('Watered · Next ','已记录浇水，下次 ')+date(day+p.days),'water-'+p.key)
}

function button(el,action,label,op,caption=''){
  const b=document.createElement('button')
  b.type='button'
  b.className=action+' write'
  b.innerHTML=icon(action==='water'?'drop':action)+caption
  b.setAttribute('aria-label',label)
  b.title=label
  b.onclick=op
  el.append(b)
  return b
}

function card(p,index){
  const el=document.createElement('article')
  el.className='plant k'+p.kind
  el.innerHTML='<div class="plate"><small>№ '+String(index+1).padStart(2,'0')+'</small><img src="art/'+p.kind+'.svg" alt="'+kinds()[p.kind]+'"></div>'+
    '<div class="info"><div class="meta"><h2></h2><p><span>'+interval(p.days)+'</span><span class="status"></span></p></div></div>'
  const history=document.createElement('button')
  history.type='button'
  history.className='history'
  history.dataset.focus='log-'+p.key
  history.innerHTML='<span></span>'+icon('book')
  history.firstChild.textContent=p.name
  history.title=t('View journal for '+p.name,'查看'+p.name+'的浇水日记')
  history.setAttribute('aria-label',history.title)
  history.onclick=()=>navigate('journal',p.key)
  el.querySelector('h2').append(history)
  const status=el.querySelector('.status')
  const diff=next(p)-currentDay
  status.textContent=diff>0?t('Next ','下次 ')+date(next(p)):diff===0?t('Due today','今天浇水'):t((-diff)+'d overdue','已逾期 '+(-diff)+' 天')
  status.title=date(next(p),true)
  if(diff<=0)status.classList.add('today')
  const editButton=button(el,'edit',t('Edit '+p.name,'编辑'+p.name),()=>edit(p))
  editButton.classList.add('round')
  editButton.dataset.focus='edit-'+p.key
  button(el,'backfill',t('Log past watering for '+p.name,'补记'+p.name+'的浇水'),()=>backfill.open(p),t('Log past','补记')).dataset.focus='past-'+p.key
  const info=el.querySelector('.info')
  const toggle=p.last===currentDay?
    button(info,'undo',t('Undo watering '+p.name+' today','撤销今天给'+p.name+'浇水'),()=>undo(p,p.last,p.lastStamp),t('Undo','撤销')):
    button(info,'water',t('Water '+p.name,'给'+p.name+'浇水'),()=>water(p),t('Water','浇水'))
  toggle.dataset.focus='water-'+p.key
  return el
}

function entry(p){
  const el=document.createElement('article')
  el.className='row k'+p.kind
  el.dataset.date=isoDate(p.day)
  el.innerHTML='<img class="thumb" src="art/'+p.kind+'.svg" alt=""><div class="meta"><h2></h2><div class="logdate"></div></div>'
  const name=el.querySelector('h2')
  name.title=name.textContent=p.name
  const when=el.querySelector('.logdate')
  when.textContent=date(p.day,true)+' '
  if(p.backfilled){
    const badge=document.createElement('span')
    badge.textContent=t('Past entry','补记')
    when.append(badge)
  }else{
    when.append(new Date(p.stamp).toLocaleTimeString(language,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}))
  }
  button(el,'undo',t('Undo watering '+p.name+' on '+date(p.day),'撤销'+date(p.day)+'给'+p.name+'浇水'),()=>undo(p,p.day,p.stamp),t('Undo','撤销'))
  return el
}

function starters(){
  $('list').innerHTML='<section class="intro"><h2>'+t('Choose your first plant','选择第一盆植物')+'</h2><p>'+
    t('Pick an illustration, name your plant and set a watering interval.','挑一幅插画，给植物取个名字，设定浇水间隔。')+'</p></section><div class="starters"></div>'
  kinds().forEach((name,i)=>{
    const starter=document.createElement('button')
    starter.type='button'
    starter.className='starter write k'+i
    starter.dataset.start=i
    starter.dataset.focus='start-'+i
    starter.innerHTML='<img src="art/'+i+'.svg" alt=""><span>'+name+'</span>'+icon('plus')
    starter.onclick=()=>edit(null,i)
    $('list').lastChild.append(starter)
  })
}

function empty(title,body){
  $('list').innerHTML='<section class="empty"><div class="bunch"><img src="art/1.svg" alt=""><img src="art/0.svg" alt=""><img src="art/4.svg" alt=""></div><h2>'+title+'</h2><p>'+body+'</p><button type="button" class="primary">'+t('Back to garden','回到花园')+'</button></section>'
  $('list').querySelector('button').onclick=()=>navigate('garden')
}

function render(){
  const token=document.activeElement?.dataset.focus
  const scroll=window.scrollY
  currentDay=today()
  const list=$('list')
  const journal=page==='journal'
  const due=plants.filter(p=>next(p)<=currentDay)
  $('toolbar').hidden=!plants.length
  document.querySelector('nav').hidden=!plants.length
  $('date').innerHTML=date(currentDay)+'<small>'+new Date().toLocaleDateString(language,{weekday:'long'})+' · '+
    t(plants.length+(plants.length===1?' plant':' plants'),plants.length+' 盆植物')+'</small>'
  $('due').hidden=journal
  $('backfill-open').hidden=!journal
  const selected=plants.find(p=>p.key===journalKey)
  $('filtered').hidden=!journal||!selected
  if(selected){
    $('filtered-name').textContent=selected.name
    $('filtered-art').src='art/'+selected.kind+'.svg'
    $('filtered').className='k'+selected.kind
    $('filtered-schedule').textContent=interval(selected.days)+' · '+t('Next ','下次 ')+date(next(selected),true)
  }
  $('due').innerHTML=icon('drop')+(page==='due'?t('All plants','全部植物'):t('Due '+due.length,'待浇水 '+due.length))
  $('due').setAttribute('aria-pressed',page==='due')
  $('journal').setAttribute('aria-pressed',journal)
  $('garden').setAttribute('aria-pressed',!journal)
  list.className=''
  list.replaceChildren()
  if(!plants.length)starters()
  else if(journal){
    if(!logs.length)empty(t('No waterings yet','还没有浇水记录'),t('Use Water in the garden to log today, or choose Log past for an earlier date.','在花园里点「浇水」记录今天，也可以补记过去的浇水。'))
    else{
      logs.slice(0,50*pages).forEach(p=>list.append(entry(p)))
      if(logs.length>50*pages){
        const more=document.createElement('button')
        more.type='button'
        more.id='more'
        more.textContent=t('Earlier entries','更早的记录')
        more.onclick=async()=>{
          const index=50*pages++
          await reload()
          list.children[index]?.querySelector('button')?.focus({preventScroll:true})
        }
        list.append(more)
      }
    }
  }else{
    // Keep this watering round in place so the next click can always undo.
    if(page==='due')for(const p of due)dueKeys.add(p.key)
    list.className='grid'
    plants.forEach((p,i)=>{if(page!=='due'||dueKeys.has(p.key))list.append(card(p,i))})
    if(!list.children.length){
      list.className=''
      empty(t('All caught up','今天的浇水已完成'),t('Next watering on ','下一次浇水是 ')+date(Math.min(...plants.map(next)),true))
    }
  }
  controls()
  restoreFocus(token)
  if(scroll)window.scrollTo(0,scroll)
}

async function navigate(target,key=null){
  if(pending)return
  page=target
  journalKey=key
  dueKeys.clear()
  pages=1
  if(target==='journal')await reload()
  else render()
  window.scrollTo(0,0)
  if(key)$('share').focus({preventScroll:true})
}

function edit(p,start=0){
  if(pending||locked)return
  editing=p
  draftKey=p?.key||Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
  kind=p?.kind??start
  $('heading').textContent=p?t('Edit plant','编辑植物'):t('Add plant','添加植物')
  $('delete').hidden=!p
  $('actions').hidden=false
  $('confirm').hidden=true
  $('error').textContent=''
  $('name').value=p?.name??kinds()[kind]
  $('interval').value=p?.days??defaults[kind]
  $('kinds').querySelectorAll('input')[kind].checked=true
  hint()
  $('editor').showModal()
  $('name').focus({preventScroll:true})
  $('name').select()
}

function hint(){
  const days=Number($('interval').value)
  $('unit').textContent=t(days===1?'day':'days','天')
  $('hint').textContent=editing?.last!=null&&days>0&&days<=365&&Number.isInteger(days)?
    t('Last watered ','上次 ')+date(editing.last)+t(' · Next ','，下次 ')+date(editing.last+days):
    t('Check the soil today. Your first watering starts the schedule.','首次浇水后，将按间隔计算下一次日期。')
}

$('kinds').onchange=e=>{
  const i=Number(e.target.value)
  const labels=kinds()
  if(!$('name').value.trim()||$('name').value===labels[kind])$('name').value=labels[i]
  if(!editing&&Number($('interval').value)===defaults[kind])$('interval').value=defaults[i]
  kind=i
  hint()
}
$('interval').oninput=()=>{$('error').textContent='';hint()}
$('name').oninput=()=>{$('error').textContent=''}
for(const step of [-1,1]){
  $(step>0?'plus':'minus').onclick=()=>{
    $('error').textContent=''
    $('interval').value=Math.max(1,Math.min(365,(parseInt($('interval').value,10)||0)+step))
    hint()
  }
}
async function staleEdit(){
  await reload()
  alertUser(plants.some(p=>p.key===draftKey)
    ?t('Another window changed this plant. Cancel and reopen it before editing.','这盆植物已在其他窗口修改。请取消后重新打开编辑。')
    :t('This plant was removed in another window. Copy your changes before closing.','这盆植物已在其他窗口移除。你的输入仍在这里，可复制后再关闭。'))
  return false
}
$('save').onclick=()=>{
  const name=$('name').value.trim()
  const days=Number($('interval').value)
  if(!name){alertUser(t('Enter a plant name.','请填写植物名称。'));$('name').focus();return}
  if(!/^\d+$/.test($('interval').value)||days<1||days>365){alertUser(t('Enter a whole number from 1 to 365.','请输入 1 到 365 之间的整数天数。'));$('interval').focus();return}
  write(async()=>{
    if(!await savePlant(cove.sql,editing,{name,kind,days,key:draftKey}))return staleEdit()
    if(!editing){page='garden';journalKey=null}
  },editing?t('Changes saved','已保存更改'):t('Plant added','已添加植物'),(editing?'edit-':'water-')+draftKey)
}
$('editor').onkeydown=e=>{
  if(!e.isComposing&&e.key==='Enter'&&['name','interval'].includes(e.target.id)&&$('confirm').hidden)$('save').click()
}
$('delete').onclick=()=>{$('confirm').hidden=false;$('actions').hidden=true;$('keep').focus()}
$('keep').onclick=()=>{$('confirm').hidden=true;$('actions').hidden=false;$('delete').focus()}
$('remove').onclick=()=>write(async()=>{
  if(!await deletePlant(cove.sql,editing)){
    $('confirm').hidden=true
    $('actions').hidden=false
    return staleEdit()
  }
},t('Plant removed','已移除植物'),'add')
$('editor').oncancel=e=>{if(pending)e.preventDefault()}
$('cancel').onclick=()=>$('editor').close()
$('garden').onclick=()=>navigate('garden')
$('journal').onclick=()=>navigate('journal')
$('due').onclick=()=>navigate(page==='due'?'garden':'due')
$('add').onclick=()=>edit()
$('clear-filter').onclick=()=>navigate('journal')
$('backfill-open').onclick=()=>backfill.open(plants.find(p=>p.key===journalKey))
$('language').onclick=()=>{
  const target=t('zh-CN','en')
  write(async()=>{
    await saveLanguage(cove.sql,target)
    localize(target)
  },target==='en'?'English':'简体中文','language')
}

const sharing=$('sharing')
let sharingBusy=false
$('share').onclick=async()=>{
  if(pending||sharingBusy||!journalKey)return
  $('share').disabled=true
  $('share-error').textContent=''
  try{
    const key=journalKey
    const result=scheduleItems(await schedules(cove.sql,key))
    if(page!=='journal'||journalKey!==key)return
    const plant=readSnapshot(result.items?.[0])
    if(!plant){
      await reload()
      alertUser(t('This plant was removed. Choose another plant.','植物已移除，请选择另一盆。'))
      return
    }
    $('preview').textContent=draftText(plant)
    $('draft').hidden=!cove.supports('chat.addToDraft')
    $('review').hidden=!cove.supports('ui.reviewContext')
    $('instructions').textContent=$('draft').hidden?
      t('Enable Chat access for Sprout in My apps, or copy this text.','请在「我的应用」为 Sprout 启用聊天权限，或复制这段文字。'):
      t('Add this text to an editable draft. For an illustrated card, choose @Sprout in Chat and review the plants to attach.','将文字添加到草稿。如需插画卡片，在聊天中选择 @Sprout，再勾选要附加的植物。')
    sharing.showModal()
  }catch(e){report(e)}
  finally{$('share').disabled=false}
}
$('share-cancel').onclick=()=>sharing.close()
sharing.oncancel=e=>{if(sharingBusy)e.preventDefault()}
async function handoff(review){
  if(sharingBusy)return
  sharingBusy=true
  sharing.querySelectorAll('button').forEach(b=>b.disabled=true)
  try{
    const result=await (review?cove.ui.reviewContext():cove.chat.addToDraft($('preview').textContent))
    if(!result?.ok)throw new Error('Chat unavailable')
    sharing.close()
    if(!review)showMessage(t('Added to your draft','已添加到草稿'))
  }catch{
    $('share-error').textContent=t('Check Chat access for Sprout in My apps, then reopen it from Chat. You can also copy this text.','请在「我的应用」检查 Sprout 的聊天权限，再从聊天打开。也可复制这段文字。')
  }finally{
    sharingBusy=false
    sharing.querySelectorAll('button').forEach(b=>b.disabled=false)
  }
}
$('draft').onclick=()=>handoff(false)
$('review').onclick=()=>handoff(true)

async function start(){
  try{
    await cove.ready
    await cove.sql.migrate(db)
    localize(await localLanguage(cove.sql))
    context(cove.ui.getContext())
    cove.ui.onContextChange(context)
    cove.actions.register('plants.schedule',async()=>scheduleItems(await schedules(cove.sql)))
    await load()
    initialized=true
    controls()
    window.addEventListener('focus',async()=>{
      if(pending||document.querySelector('dialog[open]'))return
      try{
        const preferred=await localLanguage(cove.sql)
        if(pending||document.querySelector('dialog[open]'))return
        if(language!==preferred)localize(preferred)
        await load()
      }catch(e){report(e)}
    })
    setInterval(()=>{if(today()!==currentDay&&!pending)reload()},30000)
  }catch(e){
    locked=true
    controls()
    $('list').textContent=t('Reopen Sprout to try again.','请重新打开 Sprout。')
    report(e)
  }
}
start()
