import {icon} from "./icons.js"
import {t} from "./language.js"

function node(tag,cls,text){
  const el=document.createElement(tag)
  el.className=cls
  if(text!==undefined)el.textContent=text
  return el
}
const number=n=>String(n).padStart(2,"0")

export function mapPicker({options,selected,choose}){
  const index=Math.max(0,options.findIndex(item=>item.id===selected))
  const label=t("Choose map","选择地图","地図を選ぶ","지도 선택")
  const trigger=node("button","map-select")
  trigger.type="button"
  trigger.setAttribute("aria-label",label)
  trigger.setAttribute("aria-haspopup","dialog")
  trigger.setAttribute("aria-expanded","false")
  trigger.setAttribute("aria-describedby","map-number map-name")
  const tally=node("span","map-number",number(index+1)+" / "+number(options.length))
  tally.id="map-number"
  const title=node("span","map-name",options[index].title)
  title.id="map-name"
  title.dir="auto"
  trigger.title=label+" · "+title.textContent
  trigger.append(icon("map"),tally,title,icon("down"))
  trigger.onclick=open
  trigger.onkeydown=e=>{
    if(e.key==="ArrowDown" || e.key==="ArrowUp"){
      e.preventDefault()
      open()
    }
  }
  return trigger

  function open(){
    if(!trigger.isConnected || document.querySelector("dialog[open]"))return
    const studio=trigger.closest("#studio")
    const dialog=node("dialog","map-picker")
    dialog.id="map-picker"
    dialog.setAttribute("aria-labelledby","map-heading")
    const header=node("div","map-heading")
    const heading=node("h2","",label)
    heading.id="map-heading"
    const dismiss=node("button","map-dismiss")
    dismiss.type="button"
    dismiss.setAttribute("aria-label",t("Back to map","返回地图","地図に戻る","지도로 돌아가기"))
    dismiss.append(icon("close"))
    header.append(icon("map"),heading,dismiss)
    const list=node("div","map-grid")
    list.setAttribute("role","listbox")
    list.setAttribute("aria-labelledby",heading.id)
    const buttons=options.map((option,i)=>{
      const {id,art,personal,count,found}=option
      const button=node("button","map-option")
      button.type="button"
      button.dataset.value=id
      button.setAttribute("role","option")
      button.setAttribute("aria-selected",String(i===index))
      button.tabIndex=i===index?0:-1
      button.autofocus=i===index
      const fold=node("span","map-print")
      const image=node("img","")
      image.alt=""
      image.loading="lazy"
      image.src=art
      const tab=node("span","map-tab",number(i+1))
      tab.setAttribute("aria-hidden","true")
      fold.append(image,tab)
      if(i===index)fold.append(icon("check"))
      const name=node("strong","",option.title)
      name.dir="auto"
      const info=node("span","map-progress")
      if(personal){
        button.classList.add("personal")
        info.append(icon("book"),t("My journal","我的游记","旅の記録","내 여행기")+" · "+
          t(count+(count===1?" page":" pages"),count+" 页",count+"ページ",count+"쪽"))
      }else{
        const star=node("span","map-star","✦")
        star.setAttribute("aria-hidden","true")
        info.append(star,t("Found","已找到","発見","발견")+" "+found+" / "+count)
        if(count && count===found)info.classList.add("complete")
      }
      button.append(fold,name,info)
      button.onclick=()=>close(id)
      list.append(button)
      return button
    })
    dialog.append(header,list)
    // Keep this modal with its owner. A new map or a host redraw removes both.
    trigger.parentElement.append(dialog)
    trigger.setAttribute("aria-expanded","true")
    let cursor=index
    function focus(i){
      buttons[cursor].tabIndex=-1
      cursor=i
      const button=buttons[i]
      button.tabIndex=0
      button.focus({preventScroll:true})
      const row=button.getBoundingClientRect(),view=list.getBoundingClientRect()
      if(row.top<view.top+8 || row.height>view.height-16)list.scrollTop+=row.top-view.top-8
      else if(row.bottom>view.bottom-8)list.scrollTop+=row.bottom-view.bottom+8
    }
    function close(id){
      dialog.close()
      dialog.remove()
      trigger.setAttribute("aria-expanded","false")
      if(id!==undefined && id!==selected)choose(id)
      const next=trigger.isConnected?trigger:studio?.querySelector("button.map-select")
      next?.focus({preventScroll:true})
    }
    dismiss.onclick=()=>close()
    dialog.oncancel=e=>{e.preventDefault(); close()}
    dialog.onclick=e=>{
      if(e.target!==dialog)return
      const r=dialog.getBoundingClientRect()
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)close()
    }
    dialog.onkeydown=e=>{
      if(e.key==="Escape"){
        e.preventDefault()
        e.stopPropagation()
        close()
        return
      }
      if(e.ctrlKey || e.metaKey || e.altKey || !list.contains(e.target))return
      const cols=getComputedStyle(list).gridTemplateColumns.split(" ").length
      const last=buttons.length-1
      const dest={Home:0,End:last,ArrowRight:Math.min(cursor+1,last),ArrowLeft:Math.max(0,cursor-1),
        ArrowUp:cursor<cols?cursor:cursor-cols,ArrowDown:Math.floor(cursor/cols)===Math.floor(last/cols)?cursor:Math.min(cursor+cols,last)}
      if(!Object.hasOwn(dest,e.key))return
      e.preventDefault()
      focus(dest[e.key])
    }
    dialog.showModal()
    focus(index)
  }
}
