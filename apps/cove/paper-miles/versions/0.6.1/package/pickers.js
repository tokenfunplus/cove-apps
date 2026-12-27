import {t,locale} from "./language.js"
import {scenes,today} from "./journal.js"

// Keep the labeled form controls as the source of truth. A picker never writes
// to them while browsing. Both form events are emitted on a committed change.
const selector="select:not([multiple]),input[type=date]"
function node(tag,cls,text){
  const el=document.createElement(tag)
  el.className=cls
  if(text!=null)el.textContent=text
  return el
}
function action(cls,text,run,label){
  const button=node("button",cls,text)
  button.type="button"
  if(label)button.setAttribute("aria-label",label)
  button.onclick=run
  return button
}
function titleOf(field){
  const label=field.labels?.[0]
  const text=label && Array.from(label.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim()
  return field.getAttribute("aria-label") || text || field.title ||
    (field.type==="date"?t("Date","日期"):t("Choose an option","选择一项"))
}

function openPicker(field){
  if(document.getElementById("paper-picker") || !field.isConnected || field.matches(":disabled") || field.readOnly)return
  const calendar=field.type==="date"
  const picker=node("dialog","paper-picker")
  picker.id="paper-picker"
  picker.dataset.picker=calendar?"calendar":"choice"
  const heading=node("h2","pick-title",titleOf(field))
  heading.id="pick-heading"
  picker.setAttribute("aria-labelledby",heading.id)
  const header=node("div","pick-head")
  header.append(node("span","pick-mark","Paper Miles"),heading)
  const body=node("div","pick-body")
  const foot=node("div","pick-foot")
  picker.append(header,body,foot)
  document.body.append(picker)
  field.setAttribute("aria-expanded","true")

  function close(){
    picker.close()
    picker.remove()
    field.setAttribute("aria-expanded","false")
    if(field.isConnected)field.focus({preventScroll:true})
  }
  function choose(value){
    const map=field.closest(".map-select")
    const split=field.closest(".split-rule")
    close()
    if(!field.isConnected || field.matches(":disabled") || field.value===value)return
    field.value=value
    field.dispatchEvent(new Event("input",{bubbles:true}))
    field.dispatchEvent(new Event("change",{bubbles:true}))
    // The map and split rule may rebuild their control while applying a choice.
    if(!field.isConnected && (map || split)){
      document.querySelector(map?".map-select select":".split-rule select")?.focus({preventScroll:true})
    }
  }
  foot.append(action("pick-cancel",t("Cancel","取消"),close))
  const view=calendar?calendarView(field,body,foot,choose):choiceView(field,body,choose)
  picker.oncancel=event=>{event.preventDefault(); close()}
  picker.onclick=event=>{
    if(event.target!==picker)return
    const r=picker.getBoundingClientRect()
    if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)close()
  }
  picker.onkeydown=event=>{
    event.stopPropagation()
    if(event.key==="Escape"){
      event.preventDefault()
      close()
    }else if(event.key==="Tab"){
      const buttons=Array.from(picker.querySelectorAll("button:enabled")).filter(b=>b.tabIndex>=0)
      const step=event.shiftKey?-1:1
      const index=buttons.indexOf(document.activeElement)
      event.preventDefault()
      buttons[(index+step+buttons.length)%buttons.length].focus()
    }else if(!event.ctrlKey && !event.metaKey && !event.altKey && view.navigate(event))event.preventDefault()
  }
  picker.showModal()
  view.focus()
}

function choiceView(field,body,choose){
  const list=node("div","pick-list")
  list.setAttribute("role","listbox")
  list.setAttribute("aria-labelledby","pick-heading")
  const buttons=[]
  let index=0
  for(const option of field.options){
    if(option.hidden)continue
    const item=action("pick-option",null,()=>choose(option.value))
    item.dataset.value=option.value
    item.disabled=option.matches(":disabled")
    item.setAttribute("role","option")
    item.setAttribute("aria-selected",String(option.selected))
    if(Object.hasOwn(scenes,option.value)){
      const img=node("img","pick-art")
      img.src="art/"+option.value+".webp"
      img.alt=""
      item.append(img)
    }
    const label=node("span","pick-label",option.label)
    label.dir="auto"
    item.append(label)
    list.append(item)
    item.tabIndex=-1
    if(item.disabled)continue
    if(option.selected)index=buttons.length
    buttons.push(item)
  }
  if(buttons[index]){
    buttons[index].tabIndex=0
    buttons[index].autofocus=true
  }
  body.append(list)
  const focus=()=>{
    const item=buttons[index]
    if(!item)return
    item.tabIndex=0
    item.focus({preventScroll:true})
    item.scrollIntoView({block:"nearest"})
  }
  function navigate({key}){
    if(!buttons.length)return false
    let next=index
    if(key==="ArrowDown" || key==="ArrowRight")next=(index+1)%buttons.length
    else if(key==="ArrowUp" || key==="ArrowLeft")next=(index+buttons.length-1)%buttons.length
    else if(key==="Home")next=0
    else if(key==="End")next=buttons.length-1
    else return false
    buttons[index].tabIndex=-1
    index=next
    focus()
    return true
  }
  return {focus,navigate}
}

const asDate=iso=>new Date(iso+"T12:00:00Z")
const isoOf=date=>date.toISOString().slice(0,10)
function calendarView(field,body,foot,choose){
  const todayISO=today()
  const language=locale()
  const formatter=options=>new Intl.DateTimeFormat(language,{...options,timeZone:"UTC"})
  const monthText=formatter({year:"numeric",month:"long"})
  const dateText=formatter({dateStyle:"full"})
  const firstDay=language==="zh-CN"?1:0
  const min=asDate(field.min || "0001-01-01"),max=asDate(field.max || "9999-12-31")
  const clamp=date=>new Date(Math.max(+min,Math.min(+date,+max)))
  let cursor=clamp(asDate(field.value || todayISO))
  const strip=node("div","pick-strip")
  const month=node("strong","pick-month")
  month.setAttribute("aria-live","polite")
  const prev=action("pick-prev","‹",()=>shift(-1),t("Previous month","上个月","前の月","이전 달"))
  const next=action("pick-next","›",()=>shift(1),t("Next month","下个月","次の月","다음 달"))
  strip.append(prev,month,next)
  const grid=node("div","pick-grid")
  const week=node("div","pick-week")
  const weekdays=t("Su Mo Tu We Th Fr Sa","日 一 二 三 四 五 六","日 月 火 水 木 金 土","일 월 화 수 목 금 토").split(" ")
  for(let i=0;i<7;i++)week.append(node("span","",weekdays[(firstDay+i)%7]))
  body.append(strip,week,grid)
  if(!field.required)foot.append(action("pick-clear",t("Clear date","清除日期","日付を消す","날짜 지우기"),()=>choose("")))
  const now=action("pick-today",t("Today","今天","今日","오늘"),()=>choose(todayISO))
  now.disabled=asDate(todayISO)<min || asDate(todayISO)>max
  foot.append(now)
  function draw(){
    month.textContent=monthText.format(cursor)
    const current=new Date(cursor)
    current.setUTCDate(1)
    prev.disabled=current<=min
    const gap=(current.getUTCDay()-firstDay+7)%7
    const selected=isoOf(cursor)
    grid.replaceChildren()
    while(current.getUTCMonth()===cursor.getUTCMonth()){
      const iso=isoOf(current)
      const day=action("pick-day",String(current.getUTCDate()),()=>choose(iso),dateText.format(current))
      if(current.getUTCDate()===1)day.style.gridColumnStart=String(gap+1)
      day.dataset.date=iso
      day.disabled=current<min || current>max
      day.tabIndex=iso===selected?0:-1
      day.setAttribute("aria-pressed",String(iso===field.value))
      if(iso===todayISO)day.setAttribute("aria-current","date")
      grid.append(day)
      current.setUTCDate(current.getUTCDate()+1)
    }
    next.disabled=current>max
  }
  const focus=()=>grid.querySelector('[tabindex="0"]')?.focus()
  function shift(months){
    const date=new Date(cursor)
    date.setUTCDate(1)
    date.setUTCMonth(date.getUTCMonth()+months+1)
    date.setUTCDate(0)
    date.setUTCDate(Math.min(date.getUTCDate(),cursor.getUTCDate()))
    cursor=clamp(date)
    draw()
    focus()
  }
  function navigate({key,shiftKey}){
    if(key==="PageUp" || key==="PageDown"){
      shift((key==="PageUp"?-1:1)*(shiftKey?12:1))
      return true
    }
    const weekday=(cursor.getUTCDay()-firstDay+7)%7
    const moves={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-weekday,End:6-weekday}
    if(!Object.hasOwn(moves,key))return false
    cursor.setUTCDate(cursor.getUTCDate()+moves[key])
    cursor=clamp(cursor)
    draw()
    focus()
    return true
  }
  draw()
  return {focus,navigate}
}

function trigger(event){
  const field=event.target.closest?.(selector)
  if(!field || field.readOnly || field.matches(":disabled"))return
  field.setAttribute("aria-haspopup","dialog")
  if(!field.hasAttribute("aria-expanded"))field.setAttribute("aria-expanded","false")
  return field
}
// Suppress the platform menu before mousedown, including touch-generated events.
// The click also handles activation through the control's associated label.
for(const type of ["pointerdown","mousedown"])document.addEventListener(type,event=>{
  if(event.button===0 && trigger(event))event.preventDefault()
},true)
document.addEventListener("focusin",trigger,true)
document.addEventListener("click",event=>{
  const field=trigger(event)
  if(!field)return
  event.preventDefault()
  event.stopPropagation()
  openPicker(field)
},true)
document.addEventListener("keydown",event=>{
  const field=trigger(event)
  if(!field || event.ctrlKey || event.metaKey)return
  if(![" ","Enter","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Home","End","F4"].includes(event.key))return
  event.preventDefault()
  event.stopPropagation()
  openPicker(field)
},true)
