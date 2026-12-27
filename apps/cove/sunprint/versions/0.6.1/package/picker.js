// A paper list belongs to the current surface and never escapes the dialog.
let menu,sequence=0
function closeMenu(focus=true){
  if(!menu)return
  const {trigger,list}=menu
  menu=null
  trigger.setAttribute("aria-expanded","false")
  trigger.removeAttribute("aria-activedescendant")
  trigger.removeAttribute("aria-controls")
  list.remove()
  if(focus&&trigger.isConnected)trigger.focus({preventScroll:true})
}
function reposition(){
  if(!menu)return
  const {trigger,list}=menu
  if(!trigger.isConnected||!trigger.getClientRects().length)return closeMenu(false)
  const r=trigger.getBoundingClientRect()
  const width=Math.min(innerWidth-20,Math.max(r.width,198))
  // Leave room for the bevel and for browser controls at the viewport edge.
  // Prefer the open side when the last paper choice would graze the frame.
  const below=innerHeight-r.bottom-22,above=r.top-22
  const down=below>=Math.min(298,list.scrollHeight+16)||below>=above
  Object.assign(list.style,{left:Math.max(10,Math.min(r.left,innerWidth-width-10))+"px",
    width:width+"px",maxHeight:Math.min(298,Math.max(72,down?below:above))+"px"})
  list.style.top=Math.max(4,down?r.bottom+2:r.top-list.offsetHeight-2)+"px"
}
function openMenu(select,trigger){
  if(menu?.trigger===trigger){closeMenu();return}
  closeMenu(false)
  trigger.focus({preventScroll:true})
  const list=document.createElement("div")
  list.className="paper-list"
  list.id="paper-list-"+(++sequence)
  list.setAttribute("role","listbox")
  list.setAttribute("aria-label",select.dataset.field)
  trigger.setAttribute("aria-controls",list.id)
  trigger.setAttribute("aria-expanded","true")
  let current=select.selectedIndex
  function highlight(index,scroll=true){
    current=(index+list.children.length)%list.children.length
    for(const [i,node] of [...list.children].entries())node.classList.toggle("pointed",i===current)
    const node=list.children[current]
    trigger.setAttribute("aria-activedescendant",node.id)
    if(scroll){
      if(node.offsetTop<list.scrollTop)list.scrollTop=node.offsetTop
      else if(node.offsetTop+node.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=node.offsetTop+node.offsetHeight-list.clientHeight
    }
  }
  function commit(i=current){
    const change=select.selectedIndex!==i
    closeMenu()
    if(!change)return
    select.selectedIndex=i
    select.dispatchEvent(new Event("input",{bubbles:true}))
    select.dispatchEvent(new Event("change",{bubbles:true}))
  }
  for(const [i,option] of [...select.options].entries()){
    const node=document.createElement("div")
    node.setAttribute("role","option")
    node.id=list.id+"-"+i
    node.textContent=option.text
    node.dataset.option=option.value
    node.setAttribute("aria-selected",i===select.selectedIndex)
    node.onmousemove=()=>highlight(i,false)
    node.onmousedown=e=>e.preventDefault()
    node.onclick=()=>commit(i)
    list.append(node)
  }
  const keys={ArrowUp:()=>highlight(current-1),ArrowDown:()=>highlight(current+1),Home:()=>highlight(0),End:()=>highlight(list.children.length-1),Enter:()=>commit()," ":()=>commit(),Escape:()=>closeMenu()}
  menu={trigger,list,keys}
  ;(trigger.closest("dialog")||document.body).append(list)
  reposition()
  highlight(current)
}
function upgrade(select){
  if(select.hidden||select.dataset.field)return
  const trigger=document.createElement("button")
  trigger.type="button"
  trigger.className="paper-choice"
  trigger.setAttribute("role","combobox")
  trigger.setAttribute("aria-haspopup","listbox")
  trigger.setAttribute("aria-expanded","false")
  const name=select.getAttribute("aria-label")
  select.dataset.field=name
  select.removeAttribute("aria-label")
  select.hidden=true
  trigger.setAttribute("aria-label",name)
  trigger.onclick=()=>openMenu(select,trigger)
  trigger.onkeydown=e=>{
    if(!menu&&["ArrowDown","ArrowUp"].includes(e.key)){
      e.preventDefault()
      openMenu(select,trigger)
    }
  }
  select.after(trigger)
  const sync=()=>{
    trigger.textContent=select.selectedOptions[0]?.text||""
    trigger.disabled=select.disabled
    trigger.dataset.value=select.value
  }
  select.addEventListener("change",sync)
  const observer=new MutationObserver(sync)
  observer.observe(select,{attributes:true,attributeFilter:["disabled"]})
  sync()
}
export function setupChoices(){
  document.querySelectorAll("select").forEach(upgrade)
  const content=document.getElementById("content")
  const observer=new MutationObserver(()=>{
    if(menu&&!menu.trigger.isConnected)closeMenu(false)
    content.querySelectorAll("select:not([hidden])").forEach(upgrade)
  })
  observer.observe(content,{childList:true,subtree:true})
  document.addEventListener("keydown",e=>{
    if(!menu)return
    if(e.key==="Tab"){closeMenu(false);return}
    if(!Object.hasOwn(menu.keys,e.key))return
    e.preventDefault()
    e.stopImmediatePropagation()
    menu.keys[e.key]()
  },true)
  document.addEventListener("pointerdown",e=>{
    if(menu&&!menu.list.contains(e.target)&&!menu.trigger.contains(e.target))closeMenu(false)
  },true)
  document.addEventListener("scroll",e=>{if(menu&&e.target!==menu.list)reposition()},true)
  window.addEventListener("resize",reposition)
  document.getElementById("box").addEventListener("close",()=>closeMenu(false))
}
export function updateChoice(select,name){
  const btn=select.nextElementSibling
  if(!btn?.matches(".paper-choice"))return
  select.dataset.field=name
  btn.setAttribute("aria-label",name)
  btn.textContent=select.selectedOptions[0].text
  btn.dataset.value=select.value
}
