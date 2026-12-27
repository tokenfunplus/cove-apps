import {t} from "./language.js"
import {bytes,day,displayKind,pad} from "./journal.js"

// A printable book always follows the order in the book, including undated entries.
// Plain text avoids converting a web clipping into active Markdown or HTML.
export function collect(pages,mode){
  const visited=new Set(pages.map(p=>p.planned).filter(Boolean))
  return pages.filter(p=>mode==="all" || mode==="memories" && p.kind==="memory" ||
    mode==="plans" && p.kind==="plan" && !visited.has(p.id) || mode==="favorites" && p.favorite)
}
export function volume(title,pages){
  const visited=new Map(pages.map(p=>[p.id,p.place]))
  return ["Paper Miles    /    "+title,...pages.map((p,i)=>{
    const parent=visited.get(p.planned)
    return [pad(i+1)+"    "+p.place,displayKind(p)+"   ·   "+day(p.visited),
      parent?t("From plan · ","原计划 · ")+parent:"",p.caption,p.story,
      p.source?t("Source · ","来源 · ")+p.source:""].filter(Boolean).join("\n\n")
  })].join("\n\n───────────── ✦ ─────────────\n\n")
}
export function daybook({make,btn,pic,path,modal,body,foot,chapter,book,open,back,save,warn}){
  modal(t("Travel log","旅行手记"))
  const tear=make("div",null,"log-tear")
  const title=make("h3",book.title)
  const chosen=make("select")
  chosen.setAttribute("aria-label",t("Pages to include","收录范围"))
  for(const [key,value] of [["all",t("Whole journey","整本游记")],["memories",t("My memories","我的回忆")],["plans",t("Still to visit","尚未到访")],["favorites",t("Favorites","收藏")]]){
    chosen.append(new Option(value+" · "+collect(chapter,key).length,key))
  }
  const note=make("p",null,"helper")
  note.setAttribute("role","status")
  const index=make("div")
  index.id="logPages"
  const exportButton=btn(t("Export text","导出文字"),async()=>{
    const text=volume(book.title,collect(chapter,chosen.value))
    if(bytes(text)>1024*1024)return warn(t("This book is over 1 MiB. Pick a smaller section to export.","全书超过 1 MiB，请选择较少书页后再导出。"))
    exportButton.disabled=true
    try{await save(text)}finally{exportButton.disabled=false}
  },"save","primary")
  exportButton.id="logExport"
  function refresh(){
    const selected=collect(chapter,chosen.value)
    const dates=new Set(selected.map(p=>p.visited).filter(Boolean))
    const n=selected.length,d=dates.size
    note.textContent=t(
      n+(n===1?" page":" pages")+" · "+d+(d===1?" day":" days")+" · Text only",
      n+" 页 · "+d+" 天 · 仅导出文字",
      n+"ページ · "+d+"日分 · テキストのみ",
      n+"쪽 · "+d+"일 · 텍스트만"
    )
    index.replaceChildren()
    body.scrollTop=0
    exportButton.disabled=!selected.length
    if(!selected.length){
      index.append(make("p",chosen.value==="plans"?t("No unvisited plans. Open a Plan and record a visit when you get there.","没有待到访的计划。到达目的地后，可在计划页记录实际到访。"):t("Nothing here yet. Choose the whole journey to see every page.","这里还没有书页。选择整本游记查看全部内容。"),"helper"))
      return
    }
    let prior
    for(const p of selected){
      if(prior!==p.visited){
        prior=p.visited
        index.append(make("h3",day(p.visited),"date-rule"))
      }
      const details=make("details")
      const summary=make("summary")
      const label=make("span")
      label.append(make("small",displayKind(p)+"   /   "+pad(chapter.indexOf(p)+1)),make("b",p.place))
      summary.append(pic(path(p.scene)),label)
      details.append(summary)
      if(p.caption)details.append(make("em",p.caption))
      if(p.story)details.append(make("p",p.story))
      if(p.source)details.append(make("small",t("Source · ","来源 · ")+p.source))
      details.append(btn(t("Open page","打开书页"),()=>open(p),"book","secondary"))
      index.append(details)
    }
    index.querySelector("details").open=true
  }
  chosen.onchange=refresh
  tear.append(title,chosen)
  body.append(tear,note,index)
  foot.append(btn(t("Back","返回"),back,"back"))
  if(save)foot.append(exportButton)
  refresh()
}

// Keep all field values and selections mounted while paging through a long itinerary.
export function foldGuide({make,btn,body,foot,entries}){
  if(entries.length<4)return ()=>{}
  const strip=make("div",null,"fold-nav")
  const picker=make("select")
  picker.setAttribute("aria-label",t("Jump to a page","跳到书页"))
  const count=make("small")
  count.setAttribute("aria-live","polite")
  const prev=btn("",()=>show(entries[active-1]),"back")
  const next=btn("",()=>show(entries[active+1]),"next")
  prev.setAttribute("aria-label",t("Previous draft","上一张草稿"))
  next.setAttribute("aria-label",t("Next draft","下一张草稿"))
  const toggle=btn("",()=>{
    const all=entries.every(r=>r.picked.checked)
    for(const r of entries){
      r.picked.checked=!all
      r.picked.onchange()
    }
    entries[0].picked.dispatchEvent(new Event("input",{bubbles:true}))
    refresh()
  })
  const settings=Array.from(body.children).filter(el=>!el.matches(".review"))
  function refresh(){
    const n=entries.filter(r=>r.picked.checked).length
    count.textContent=n+" / "+entries.length+t(" selected"," 页已选","ページ選択中","쪽 선택됨")
    toggle.textContent=n===entries.length?t("Clear","清空"):t("Select all","全选")
  }
  let active=0
  function show(row,scroll=true){
    const i=entries.indexOf(row)
    if(i<0)return
    active=i
    picker.value=String(i)
    prev.disabled=i===0
    next.disabled=i===entries.length-1
    entries.forEach((entry,n)=>entry.row.hidden=i!==n)
    if(scroll)row.row.scrollIntoView({block:"start"})
  }
  entries.forEach((entry,i)=>{
    const item=new Option("",String(i))
    function label(){item.text=pad(i+1)+"   "+entry.place.el.value}
    label()
    entry.place.el.addEventListener("input",label)
    entry.picked.addEventListener("change",refresh)
    picker.append(item)
  })
  picker.onchange=()=>show(entries[Number(picker.value)])
  const top=btn(t("Book details","装订信息"),()=>{
    body.scrollTop=0
    settings.find(el=>el.matches("label:not([hidden])"))?.querySelector("select,input")?.focus({preventScroll:true})
  })
  strip.append(prev,picker,next,top,count,toggle)
  foot.after(strip)
  refresh()
  show(entries[0],false)
  return entry=>show(entry)
}
