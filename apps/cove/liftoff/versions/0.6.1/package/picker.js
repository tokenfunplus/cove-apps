import {tr,cities} from "./language.js"
import {pad,wall,localZone} from "./clock.js"

const el=(tag,cls,text)=>{
  const node=document.createElement(tag)
  node.className=cls
  if(text!==undefined)node.textContent=text
  return node
}
const key=(text,action,label)=>{
  const node=el("button","",text)
  node.type="button"
  node.onclick=action
  if(label)node.setAttribute("aria-label",label)
  return node
}
function cycleFocus(event,box){
  if(event.key!=="Tab")return
  const stops=[...box.querySelectorAll("button,input,textarea,summary,a[href],[tabindex]")].filter(n=>n.tabIndex>=0 && !n.disabled && !n.inert && n.getClientRects().length)
  const end=stops.at(-1)
  if((event.shiftKey && stops[0]===document.activeElement)||(!event.shiftKey && document.activeElement===end)){
    event.preventDefault()
    ;(event.shiftKey?end:stops[0]).focus()
  }
}
// Picker state stays in this dialog until a choice is committed.
export function installDials(){
  const dial=el("dialog","dial")
  const label=el("strong","dialLabel")
  label.id="dialLabel"
  dial.setAttribute("aria-labelledby",label.id)
  const top=el("div","dialTop")
  const close=()=>dial.close()
  const cancel=key("×",close)
  top.append(label,cancel)
  const body=el("div","dialBody")
  dial.append(top,body)
  document.body.append(dial)
  const sheet=document.querySelector("#sheet")
  sheet?.addEventListener("keydown",event=>cycleFocus(event,sheet))
  let binding,opener,navigate
  dial.onkeydown=e=>{
    e.stopPropagation()
    if(e.isComposing)return
    cycleFocus(e,dial)
    navigate?.(e)
  }
  dial.addEventListener("close",()=>{
    opener?.setAttribute("aria-expanded","false")
    if(document.activeElement===document.body || document.activeElement===dial)opener?.focus({preventScroll:true})
  })
  function choose(value){
    binding.value=value
    close()
    for(const type of ["input","change"])binding.dispatchEvent(new Event(type,{bubbles:true}))
  }
  function list(){
    const options=[...binding.options]
    const menu=el("div","dialMenu")
    menu.setAttribute("role","listbox")
    menu.setAttribute("aria-labelledby",label.id)
    const input=el("input","dialQuery")
    input.type="text"
    input.placeholder=tr("Search options")
    input.setAttribute("aria-label",input.placeholder)
    let active
    const move=i=>{
      const nodes=menu.querySelectorAll("button")
      if(!nodes.length)return
      active=Math.max(0,Math.min(nodes.length-1,i))
      const next=nodes[active]
      menu.querySelector("[tabindex='0']")?.setAttribute("tabindex","-1")
      next.tabIndex=0
      next.focus({preventScroll:true})
      next.scrollIntoView({block:"nearest"})
    }
    function render(){
      const term=input.value.toLowerCase().trim().replaceAll("_"," ")
      menu.replaceChildren()
      active=0
      let group
      for(const opt of options){
        if(term && !(opt.text+" "+(cities[opt.value]||"")).toLowerCase().includes(term))continue
        if(opt.parentElement.tagName==="OPTGROUP" && opt.parentElement!==group){
          group=opt.parentElement
          menu.append(el("b","",group.label))
        }
        const row=key(opt.text,()=>choose(opt.value))
        row.setAttribute("role","option")
        row.setAttribute("aria-selected",String(opt.selected))
        row.disabled=opt.disabled
        row.tabIndex=-1
        if(opt.selected)active=menu.querySelectorAll("button").length
        menu.append(row)
      }
      if(!menu.childElementCount)menu.textContent=tr("No match. Try another name.")
      const selected=menu.querySelectorAll("button")[active]
      if(selected){
        selected.tabIndex=0
        selected.scrollIntoView({block:"nearest"})
      }
    }
    input.oninput=render
    if(options.length>8)body.append(input)
    body.append(menu)
    render()
    if(input.isConnected)input.focus()
    else move(active)
    navigate=e=>{
      const i=({ArrowUp:active-1,ArrowDown:active+1,Home:0,End:options.length,PageUp:active-6,PageDown:active+6})[e.key]
      if(i!==undefined && (e.target!==input || e.key.startsWith("Arrow"))){
        e.preventDefault()
        move(i)
      }else if(e.key==="Enter" && e.target===input){e.preventDefault();menu.querySelectorAll("button")[active]?.click()}
    }
  }
  function calendar(){
    const zone=binding.closest("details")?.querySelector("[data-key=zone]")?.value || document.getElementById("zone")?.value || localZone()
    const today=wall(Date.now(),zone).date
    const utc=s=>new Date(s+"T00:00:00Z")
    const iso=d=>d.toISOString().slice(0,10)
    const valid=d=>d.getUTCFullYear()>=1000 && d.getUTCFullYear()<=9999
    let cursor=utc(binding.value)
    if(!valid(cursor))cursor=utc(today)
    const month=el("strong","")
    month.setAttribute("aria-live","polite")
    const controls=el("div","dialMonth")
    const grid=el("div","dialGrid")
    const foot=el("div","dialMonth")
    function shift(n,days=0,focus=true){
      const d=new Date(cursor)
      if(n){
        const day=d.getUTCDate()
        d.setUTCDate(1)
        d.setUTCMonth(d.getUTCMonth()+n)
        d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
      }else d.setUTCDate(d.getUTCDate()+days)
      if(!valid(d))return
      cursor=d
      paint(focus)
    }
    controls.append(key("«",()=>shift(-12,0,false),tr("Previous year")),key("‹",()=>shift(-1,0,false),tr("Previous month")),month,
      key("›",()=>shift(1,0,false),tr("Next month")),key("»",()=>shift(12,0,false),tr("Next year")))
    foot.append(key(tr("Today"),()=>choose(today)),key(tr("Set date"),()=>choose(iso(cursor))))
    body.append(controls,grid,foot)
    function paint(focus){
      const y=cursor.getUTCFullYear(),m=cursor.getUTCMonth()
      const first=new Date(Date.UTC(y,m,1))
      month.textContent=y+" · "+pad(m+1)
      grid.replaceChildren(...[...(tr("MTWTFSS"))].map(c=>el("span","",c)))
      for(let i=0;i<(first.getUTCDay()+6)%7;i++)grid.append(el("i",""))
      for(let day=1;day<=new Date(Date.UTC(y,m+1,0)).getUTCDate();day++){
        const value=iso(new Date(Date.UTC(y,m,day)))
        const dayKey=key(day,()=>choose(value),value)
        dayKey.tabIndex=value===iso(cursor)?0:-1
        dayKey.setAttribute("aria-pressed",value===binding.value)
        if(value===today)dayKey.setAttribute("aria-current","date")
        grid.append(dayKey)
      }
      if(focus)grid.querySelector("[tabindex='0']").focus()
    }
    paint(true)
    navigate=e=>{
      const days={ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1}[e.key]
      const months={PageUp:-1,PageDown:1}[e.key]
      if(days||months){e.preventDefault();shift((months||0)*(e.shiftKey?12:1),days)}
    }
  }
  function time(){
    const t=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(binding.value)
    let minute=t?+t[1]*60+Number(t[2]):540
    const unit=el("div","dialTime")
    const h=key(""),m=key("")
    const refresh=n=>{
      minute=(1440+minute+n)%1440
      h.textContent=pad(Math.floor(minute/60))
      m.textContent=pad(minute%60)
      h.setAttribute("aria-label",(tr("Hour "))+h.textContent)
      m.setAttribute("aria-label",(tr("Minute "))+m.textContent)
    }
    for(const [k,n,name] of [[h,60,tr("hour")],[m,1,tr("minute")]]){
      const col=el("div","")
      k.onclick=()=>refresh(n)
      col.append(key("+",()=>refresh(n),"+ "+name),k,key("−",()=>refresh(-n),"− "+name))
      unit.append(col)
    }
    const foot=el("div","dialMonth")
    const done=()=>choose(h.textContent+":"+m.textContent)
    foot.append(key("−15",()=>refresh(-15)),key("+15",()=>refresh(15)),key(tr("Set time"),done))
    body.append(unit,foot)
    refresh(0)
    h.focus()
    navigate=e=>{
      if(e.target!==h && e.target!==m)return
      if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Enter"].includes(e.key))return
      e.preventDefault()
      if(e.key==="Enter")done()
      else if(e.key==="ArrowLeft"||e.key==="ArrowRight")(e.target===h?m:h).focus()
      else refresh((e.key==="ArrowUp"?1:-1)*(e.target===h?60:1))
    }
  }
  const pairs=new Map()
  function sync(){
    for(const [node,button] of pairs){
      if(!node.isConnected){pairs.delete(node);continue}
      if(node===button)continue
      button.hidden=node.hidden
      button.disabled=node.disabled
      if(node.tagName==="SELECT"){
        const text=node.selectedOptions[0]?.text||"—"
        if(button.textContent!==text)button.textContent=text
        button.setAttribute("aria-label",name(node)+" · "+text)
      } else button.setAttribute("aria-label",node.dataset.format==="time"?(tr("Choose time")):(tr("Choose date")))
    }
  }
  function name(node){return node.getAttribute("aria-label") || node.closest("label")?.firstChild?.textContent.trim() || (tr("Choose"))}
  function attach(node){
    if(pairs.has(node))return
    const select=node.tagName==="SELECT",type=node.type
    const zone=node.id==="zone"
    const button=zone?node:key(select?"":type==="date"?"▦":"◷")
    const show=()=>{
      if(dial.open)return
      button.focus({preventScroll:true})
      binding=node
      opener=button
      button.setAttribute("aria-expanded","true")
      navigate=null
      body.replaceChildren()
      label.textContent=name(node)
      cancel.setAttribute("aria-label",tr("Cancel"))
      dial.showModal()
      if(select)list()
      else if(type==="date")calendar()
      else time()
    }
    button.onclick=show
    button.dataset.pick=node.id||node.dataset.key
    button.setAttribute("aria-haspopup","dialog")
    button.setAttribute("aria-expanded","false")
    pairs.set(node,button)
    if(zone){
      // Keep the form's named zone field as the trigger. Only the in-app
      // list opens, including on mouse, touch and keyboard activation.
      node.onpointerdown=e=>e.preventDefault()
      node.onmousedown=e=>e.preventDefault()
      node.onkeydown=e=>{
        if(e.key==="Tab" || e.key==="Escape" || e.metaKey || e.ctrlKey)return
        e.preventDefault()
        if(["Enter"," ","ArrowDown","ArrowUp","F4","Home","End"].includes(e.key) || e.key.length===1){
          e.stopPropagation()
          show()
        }
      }
    }else if(select){
      node.classList.add("binding")
      node.tabIndex=-1
      node.setAttribute("aria-hidden","true")
      button.className="selectKey"
      node.before(button)
      button.onkeydown=event=>{
        if(["ArrowDown","ArrowUp"].includes(event.key)){event.preventDefault();event.stopPropagation();button.click()}
      }
    }else{
      node.dataset.format=type
      node.type="text"
      node.inputMode="numeric"
      node.placeholder=type==="date"?"2030-01-01":"09:00"
      node.maxLength=type==="date"?10:5
      const wrap=el("span","dialInput")
      node.before(wrap)
      wrap.append(node,button)
      node.addEventListener("keydown",e=>{
        if(e.altKey && e.key==="ArrowDown"){e.preventDefault();button.click()}
      })
    }
  }
  const selector="select,input[type=date],input[type=time]"
  document.querySelectorAll(selector).forEach(attach)
  const observer=new MutationObserver(changes=>{
    let update=false
    for(const change of changes){
      if(change.type==="attributes" && pairs.has(change.target))update=true
      if(change.target.tagName==="SELECT")update=true
      for(const node of change.addedNodes){
        if(node.nodeType!==1 || node.matches("option,button"))continue
        if(node.matches(selector)){attach(node);update=true}
        node.querySelectorAll(selector).forEach(child=>{attach(child);update=true})
      }
    }
    if(update)sync()
  })
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","disabled","lang"]})
  document.addEventListener("input",e=>{
    if(e.target.dataset.format){
      const node=e.target
      const v=node.value
      if(node.dataset.format==="time" && /^\d{4}$/.test(v)) node.value=v.slice(0,2)+":"+v.slice(2)
      if(node.dataset.format==="date" && /^\d{8}$/.test(v)) node.value=v.slice(0,4)+"-"+v.slice(4,6)+"-"+v.slice(6)
    }
  },true)
  document.addEventListener("input",sync)
  document.addEventListener("change",sync)
  sync()
  return sync
}
