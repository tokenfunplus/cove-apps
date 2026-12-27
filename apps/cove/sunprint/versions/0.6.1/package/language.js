import {language,languages,t} from "./locale.js"

export function languageButton(trigger,choose){
  const menu=document.createElement("div")
  menu.className="language-paper"
  menu.id="language-menu"
  menu.setAttribute("role","menu")
  menu.hidden=true
  document.body.append(menu)
  trigger.setAttribute("aria-haspopup","menu")
  trigger.setAttribute("aria-controls",menu.id)
  function dismiss(focus=true){
    menu.hidden=true
    trigger.setAttribute("aria-expanded","false")
    if(focus)trigger.focus({preventScroll:true})
  }
  function update(){
    trigger.lang=language
    trigger.textContent=languages[language]+" ⌄"
    trigger.setAttribute("aria-label",t("Language")+" · "+languages[language])
    trigger.title=Object.values(languages).join(" · ")
    menu.setAttribute("aria-label",t("Language"))
    for(const option of menu.children)option.setAttribute("aria-checked",option.dataset.language===language)
    dismiss(false)
  }
  for(const [code,name] of Object.entries(languages)){
    const option=document.createElement("button")
    option.textContent=name
    option.lang=code
    option.dataset.language=code
    option.setAttribute("role","menuitemradio")
    option.tabIndex=-1
    option.onclick=()=>{
      if(language!==code)choose(code)
      update()
      dismiss()
    }
    menu.append(option)
  }
  const position=()=>{
    if(menu.hidden)return
    const r=trigger.getBoundingClientRect()
    menu.style.left=Math.max(5,Math.min(innerWidth-menu.offsetWidth-6,r.left+r.width/2-menu.offsetWidth/2))+"px"
    menu.style.top=Math.max(4,r.bottom+menu.offsetHeight+6<innerHeight?r.bottom+4:r.top-menu.offsetHeight-5)+"px"
  }
  function open(){
    menu.hidden=false
    position()
    trigger.setAttribute("aria-expanded","true")
    menu.querySelector('[aria-checked="true"]').focus({preventScroll:true})
  }
  trigger.onclick=()=>menu.hidden?open():dismiss()
  trigger.onkeydown=e=>{if(["ArrowDown","ArrowUp"].includes(e.key)){e.preventDefault();open()}}
  menu.onkeydown=e=>{
    const n=[...menu.children].indexOf(document.activeElement)
    const keys={ArrowUp:(n+3)%4,ArrowDown:(n+1)%4,Home:0,End:3}
    if(e.key==="Tab"){dismiss();return}
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();dismiss();return}
    if(Object.hasOwn(keys,e.key)){e.preventDefault();menu.children[keys[e.key]].focus({preventScroll:true})}
  }
  document.addEventListener("pointerdown",e=>{if(!menu.hidden&&!menu.contains(e.target)&&!trigger.contains(e.target))dismiss(false)},true)
  window.addEventListener("resize",position)
  window.addEventListener("scroll",position)
  update()
  return update
}
