import {interval,t} from './language.js'
import {today, date, parseDate, isoDate, monthFor, validateDate, record} from './watering.js'

const $=id=>document.getElementById(id)
const firstDay=parseDate('0001-01-01')

export function createBackfill({plants,write,report}) {
  const dialog=$('backfill')
  const input=$('backfill-date')
  const calendar=$('calendar')
  const error=$('backfill-error')
  const save=$('backfill-save')
  const form=$('backfill-form')
  const choices=$('plant-choices')
  let plant, month, recorded, request=0, busy=false, locked=true

  function controls(pending,readOnly) {
    busy=pending
    locked=readOnly
    $('backfill-cancel').disabled=busy
    form.disabled=busy
    save.disabled=busy||locked||!recorded||!!validateDate(parseDate(input.value),today(),recorded)
    save.textContent=busy&&dialog.open?t('Saving…','正在保存…'):t('Save watering','保存补记')
  }

  function open(p) {
    if(locked||busy)return
    input.value=isoDate(today()-1)
    error.textContent=''
    dialog.showModal()
    if(p||plants().length===1)selectPlant(p||plants()[0])
    else choosePlant()
  }

  function choosePlant() {
    request++
    form.hidden=true
    choices.hidden=false
    choices.replaceChildren()
    $('backfill-title').textContent=t('Choose a plant','选择补记的植物')
    for(const p of plants()){
      const choice=document.createElement('button')
      choice.type='button'
      choice.className='choice k'+p.kind
      choice.innerHTML='<img class="thumb" alt="" src="art/'+p.kind+'.svg"><span></span>'
      choice.lastChild.textContent=p.name
      choice.onclick=()=>selectPlant(p)
      choices.append(choice)
    }
    choices.firstChild?.focus()
  }

  function selectPlant(p) {
    plant=p
    form.hidden=false
    choices.hidden=true
    $('backfill-title').textContent=t('Log a past watering','补记浇水')
    $('switch-plant').hidden=plants().length<2
    const subject=$('subject')
    subject.className='between k'+p.kind
    subject.querySelector('img').src='art/'+p.kind+'.svg'
    subject.querySelector('h3').textContent=p.name
    subject.querySelector('.hint').textContent=interval(p.days)+' · '+(p.last==null?t('No entries','暂无记录'):t('Last ','上次 ')+date(p.last))
    showMonth(parseDate(input.value)??today()-1)
  }

  function refresh(){
    if(!dialog.open)return
    if(!choices.hidden){choosePlant();return}
    const current=plants().find(p=>p.key===plant.key)
    if(current)selectPlant(current)
    else if(plants().length)choosePlant()
    else dialog.close()
  }

  function preview() {
    const day=parseDate(input.value)
    const message=validateDate(day,today(),recorded??new Set())
    input.setAttribute('aria-invalid',String(!!message))
    error.textContent=message
    let hint=''
    if(!message){
      const newer=plant.last!=null&&plant.last>day
      const due=(newer?plant.last:day)+plant.days
      hint=(newer?t('Next watering stays on ','已有更新记录，下次仍是 '):t('Next watering ','下次浇水 '))+date(due)
      if(due<today())hint+=t(' · Overdue','，已逾期 '+(today()-due)+' 天')
    }
    $('backfill-hint').textContent=hint
    controls(busy,locked)
    const focusDay=day!==null&&day>=month.first&&day<month.end&&day<today()?day:month.first
    calendar.querySelectorAll('button').forEach(b=>{
      const value=parseDate(b.dataset.date)
      const logged=recorded?.has(value)
      b.classList.toggle('recorded',!!logged)
      b.setAttribute('aria-label',date(value,true)+(logged?t(', watered','，已浇水'):''))
      b.setAttribute('aria-pressed',String(day===value))
      b.tabIndex=value===focusDay?0:-1
    })
  }

  async function showMonth(day) {
    const version=++request
    const now=today()
    day=Math.min(day,now-1)
    month={...monthFor(day),end:monthFor(day,1).first}
    recorded=null
    $('month').textContent=t(new Date(month.first*86400000).toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long'}),month.year+' 年 '+month.month+' 月')
    document.querySelector('.weekdays').replaceChildren(...t('MTWTFSS','一二三四五六日').split('').map(label=>{
      const el=document.createElement('span')
      el.textContent=label
      return el
    }))
    $('next-month').disabled=month.end>=now
    $('previous-month').disabled=month.first<=firstDay
    calendar.replaceChildren()
    for(let d=month.first;d<month.end;d++){
      const b=document.createElement('button')
      b.type='button'
      b.textContent=d-month.first+1
      b.dataset.date=isoDate(d)
      b.disabled=d>=now
      if(d===month.first)b.style.gridColumnStart=month.weekday+1
      b.onclick=()=>selectDay(d)
      calendar.append(b)
    }
    preview()
    calendar.setAttribute('aria-busy','true')
    try{
      const rows=await cove.sql.query('SELECT day FROM logs WHERE plant=? AND day>=? AND day<? LIMIT 31',[plant.key,month.first,month.end])
      if(version!==request)return
      recorded=new Set(rows.map(row=>row.day))
      preview()
    }catch(e){
      if(version===request){
        $('backfill-hint').textContent=t('Switch months to try again.','请切换月份后重试。')
        report(e)
      }
    }finally{
      if(version===request)calendar.removeAttribute('aria-busy')
    }
  }

  function selectDay(day,focus=false) {
    if(day<firstDay||day>=today())return
    input.value=isoDate(day)
    if(day<month.first||day>=month.end)showMonth(day)
    else preview()
    if(focus)calendar.querySelector('[tabindex="0"]')?.focus()
  }

  function stepMonth(offset,focus=false) {
    const old=parseDate(input.value)
    const index=old!==null&&old>=month.first&&old<month.end?old-month.first:0
    const target=monthFor(month.first,offset).first
    const last=monthFor(target,1).first-1
    if(target>=today()||target<firstDay)return
    selectDay(Math.min(target+index,last,today()-1),focus)
  }

  calendar.onkeydown=e=>{
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
    if(delta)selectDay(parseDate(e.target.dataset.date)+delta,true)
    else if(e.key==='PageUp'||e.key==='PageDown')stepMonth(e.key==='PageUp'?-1:1,true)
    else return
    e.preventDefault()
  }
  input.oninput=()=>{
    const day=parseDate(input.value)
    if(day!=null&&day<today()&&(day<month.first||day>=month.end))showMonth(day)
    else preview()
  }
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click()}
  choices.onkeydown=e=>{
    const move={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key]
    if(!move)return
    e.preventDefault()
    const buttons=[...choices.children]
    buttons[(buttons.indexOf(e.target)+move+buttons.length)%buttons.length]?.focus()
  }
  $('switch-plant').onclick=choosePlant
  $('yesterday').onclick=()=>selectDay(today()-1)
  $('previous-month').onclick=()=>stepMonth(-1)
  $('next-month').onclick=()=>stepMonth(1)
  $('backfill-cancel').onclick=()=>dialog.close()
  dialog.oncancel=e=>{if(busy)e.preventDefault()}
  dialog.onclose=()=>{if(!dialog.open)request++}
  save.onclick=()=>{
    const day=parseDate(input.value)
    if(!recorded||validateDate(day,today(),recorded)){preview();return}
    const p=plant
    write(async()=>{
      if(await record(cove.sql,p.key,day,true))return
      await showMonth(day)
      if(!error.textContent)error.textContent=t('Check the plant and date, then try again.','未能补记，请核对植物和日期后重试。')
      return false
    },t('Logged '+date(day)+' · Undo in Journal','已补记 '+date(day)+' 的浇水，可在日记中撤销'))
  }
  return {open,controls,refresh}
}
