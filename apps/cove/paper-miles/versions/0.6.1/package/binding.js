import {routes,sampleIds} from "./routes.js"
import {t} from "./language.js"
import {scenes,pad} from "./journal.js"
import {icon} from "./icons.js"
import {stamp} from "./fieldcraft.js"

const fabrics={
  teal:["Seaglass","海青"],wine:["Vermilion","朱红"],ochre:["Saffron","藏金"],
  navy:["Midnight","夜蓝"],moss:["Fern","蕨绿"],plum:["Mulberry","桑紫"]
}
const clothName=id=>t(...fabrics[id])
const colors=Object.keys(fabrics)
const fabric=(value,fallback="teal")=>Object.hasOwn(fabrics,value)?value:fallback
const illustration=(id,fallback="shore")=>Object.hasOwn(scenes,id)?id:fallback
const pagesLabel=n=>t(n===1?"1 page":n+" pages",n+" 页",n+"ページ",n+"쪽")
const scenePath=id=>"art/"+illustration(id)+".webp"

function node(tag,cls,text) {
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text!=null)el.textContent=text
  return el
}

function landscape(id){
  const view=node("span","cut-paper")
  const art=node("img")
  art.alt=""
  art.draggable=false
  art.src=scenePath(id)
  view.append(art)
  if(id==="shore") {
    const tram=node("i","little-tram")
    const arm=document.querySelector(".tram svg").cloneNode(true)
    const wire=arm.querySelector("path")
    for(const line of arm.querySelectorAll("use")) {
      line.removeAttribute("href")
      const path=document.createElementNS(arm.namespaceURI,"path")
      for(const {name,value} of line.attributes) path.setAttribute(name,value)
      path.setAttribute("d",wire.getAttribute("d"))
      line.replaceWith(path)
    }
    wire.remove()
    tram.append(arm)
    view.append(tram)
  }
  return view
}

function jacket(name,scene,cloth,count,empty=false){
  const cover=node("span","cloth-cover")
  cover.dataset.cloth=fabric(cloth)
  const frame=node("span","foil-frame")
  const nameplate=node("strong","book-name",name)
  nameplate.dir="auto"
  const label=node("span","imprint-line","✦   PAPER MILES   ✦")
  const edition=node("span","folio-count",empty?t("Start a new book","开始新书"):pagesLabel(count))
  if(empty){
    cover.classList.add("unbound")
    const medallion=node("span","medallion")
    medallion.append(icon("plus"))
    frame.append(label,medallion,nameplate,edition)
  }else{
    const window=node("span","cover-window")
    window.append(landscape(scene))
    frame.append(label,window,nameplate,edition)
  }
  cover.append(node("i","hollow"),frame,node("i","endpaper"),node("i","headband"))
  fitName(nameplate)
  return cover
}

function fitName(el) {
  el.classList.toggle("medium",Array.from(el.textContent).length>25)
  el.classList.toggle("long",Array.from(el.textContent).length>45)
  el.title=el.textContent
}

function labelAction(button,label){
  button.title=label
  button.setAttribute("aria-label",label)
  return button
}

function currentCover(book,pages){
  return illustration(book.cover,illustration(pages[0]?.scene))
}

export function shelf({sheet,body,foot,btn,tool,db,page,editable,visit,rename,add,passport,paste,favorites}){
  sheet.dataset.craft="shelf"
  const rail=node("div","stack-rail")
  const stand=node("div","book-stand")
  const titles=db.books.map(b=>[b,db.pages.filter(p=>p.journey===b.id)]).filter(([,pages])=>pages.length)
  const count=db.pages.filter(p=>p.favorite).length
  const total=titles.length
  const ticket=node("div","shelf-label")
  ticket.append(node("small",null,"PAPER MILES"),node("b",null,t("Journeys","旅程")),node("i"))
  let active=null
  for(const [b,pages] of titles){
    const tile=node("div","display-book")
    const here=b.id===page.journey
    const example=sampleIds.includes(b.id)
    const cover=pages.find(p=>p.id===page.id)||pages.find(p=>p.id==="shore")||pages[0]
    const open=btn("",async()=>{
      if(tile.classList.contains("opening"))return
      if(!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        tile.classList.add("opening")
        await new Promise(done=>setTimeout(done,270))
        if(!sheet.open || !tile.isConnected)return
      }
      visit(cover)
    },null,"item")
    open.title=t("Open "+b.title,"打开《"+b.title+"》","「"+b.title+"」を開く",b.title+" 열기")
    open.append(jacket(b.title,currentCover(b,pages),b.cloth,pages.length))
    if(here){
      open.setAttribute("aria-current","true")
      tile.classList.add("reading-now")
      active=tile
    }
    if(example)open.append(node("span","sample-slip",t("Example","示例")))
    if(editable){
      const fix=tool(t("Rename "+b.title,"重命名《"+b.title+"》","「"+b.title+"」の名前を変更",b.title+" 이름 변경"),"pen",()=>rename(b))
      fix.className="bind-pencil"
      fix.title=t("Change title or cover","更改书名或封面")
      tile.append(fix)
    }
    tile.prepend(open)
    stand.append(tile)
  }
  const fresh=btn(t("New journey","新建旅程"),add,"plus","shelf-new")
  if(editable && total<3){
    const tile=node("div","display-book")
    fresh.className="new-volume"
    fresh.replaceChildren(jacket(t("New journey","新建旅程"),"","ochre",0,true))
    labelAction(fresh,t("New journey","新建旅程"))
    tile.append(fresh)
    tile.classList.add("new-end")
    stand.append(tile)
    const shortcut=btn(t("New journey","新建旅程"),add,"plus","shelf-new small-new")
    foot.append(shortcut)
  }
  const slide=by=>stand.children.length>1 && stand.scrollBy({left:by*(stand.children[1].offsetLeft-stand.children[0].offsetLeft),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
  const prev=tool(t("Previous books","前面的书"),"back",()=>slide(-1))
  const next=tool(t("More books","更多书籍"),"next",()=>slide(1))
  function update(){
    const scrollable=stand.scrollWidth>stand.clientWidth+2
    prev.hidden=!scrollable || stand.scrollLeft<2
    next.hidden=!scrollable || stand.scrollLeft>stand.scrollWidth-stand.clientWidth-2
  }
  stand.onscroll=update
  const resize=new ResizeObserver(update)
  resize.observe(stand)
  rail.append(prev,stand,next)
  body.append(ticket,rail)
  const notes=btn(t("From itinerary or notes","导入行程或笔记"),paste,"pen")
  const stars=btn(t("Favorites · ","收藏 · ")+count,favorites,"heart")
  if(count)stars.classList.add("marked")
  foot.append(btn(t("Daily prompts","每日探索"),passport,"pen"))
  if(editable)foot.append(notes)
  foot.append(stars)
  if(editable && total>=3)foot.append(fresh)
  const shortcut=foot.querySelector(".small-new")
  if(shortcut)foot.append(shortcut)
  requestAnimationFrame(()=>{
    if(active)active.scrollIntoView({inline:"nearest",block:"nearest",behavior:"instant"})
    update()
  })
  return ()=>resize.disconnect()
}

// Reuse the same book cloth on the shelf and at the binding bench.
export function bindingDesk({sheet,body,btn,tool,heading,title,book,pages,rename=false,newBook=false,
  gallery,chosen,choose,changed}){
  const work=node("div","bench")
  const left=node("section","left-leaf")
  const right=node("section","right-leaf")
  const leafTitle=node("div","leaf-title")
  const titles=new Map([
    ["New journey","新建旅程"],["Edit page","编辑书页"],["Record visit","记录到访"],
    ["Field note","探索笔记"],["Add memory","添加回忆"]
  ])
  const tag=node("span","small-caps",t(heading,titles.get(heading)??heading))
  const dateMark=node("span","date-mark")
  leafTitle.append(tag,dateMark)
  const binding=rename||newBook
  sheet.dataset.craft=binding?"bindery":"writing"
  work.append(left,right)
  right.append(leafTitle)
  body.append(work)
  const display=node("div","live-print")
  const bookTitle=node("div","writing-title")
  const journey=node("h3",null,book.title)
  journey.dir="auto"
  bookTitle.append(node("span","small-caps","✦   PAPER MILES   ✦"),journey)
  display.setAttribute("role","img")
  const selector=btn("",()=>drawer(true),"photo","scene-chooser")
  selector.setAttribute("aria-haspopup","dialog")
  const before=tool(t("Previous illustration","上一幅插画"),"back",()=>cycle(-1))
  const after=tool(t("Next illustration","下一幅插画"),"next",()=>cycle(1))
  const sceneBar=node("div","scene-bar")
  sceneBar.append(before,selector,after)
  const fabricsBox=node("div","swatches")
  let cloth=fabric(rename?book.cloth:"teal")
  const swatchLabel=node("span","cloth-label")
  fabricsBox.append(swatchLabel)
  for(const color of colors){
    const swatch=btn("",()=>{cloth=color;applyColor();changed()},null,"cloth-pick")
    swatch.dataset.cloth=color
    labelAction(swatch,t(clothName(color)+" cloth",clothName(color)+"书布",clothName(color)+"の布",clothName(color)+" 표지 천"))
    swatch.append(icon("check"))
    fabricsBox.append(swatch)
  }
  function applyColor(){
    swatchLabel.textContent=clothName(cloth)
    const cover=display.querySelector(".cloth-cover")
    if(cover)cover.dataset.cloth=cloth
    for(const pick of fabricsBox.querySelectorAll("button"))pick.setAttribute("aria-pressed",String(pick.dataset.cloth===cloth))
  }
  const overlay=node("section","scene-drawer")
  const fabricCard=node("div","sample-card")
  const head=node("div","drawer-top")
  const dismiss=tool(t("Close illustrations","关闭插画选择"),"close",()=>drawer(false))
  const group=node("div","deck-types")
  const sets=[[t("All","全部"),0,Object.keys(scenes).length],[t("Japan","日本"),0,9],[t("Europe","欧洲"),9,17],
    ...routes.map((r,i)=>[t(...r.region),17+i*6,17+(i+1)*6])]
  for(const [label,start,end] of sets){
    const b=btn(label,()=>{
      fabricCard.scrollTop=0
      for(const tab of group.children)tab.setAttribute("aria-pressed",String(tab===b))
      Array.from(gallery.children).forEach((tile,i)=>tile.hidden=i<start || i>=end)
    })
    b.setAttribute("aria-pressed",String(label===sets[0][0]))
    group.append(b)
  }
  head.append(node("h3",null,t("Illustrations","插画")),group,dismiss)
  overlay.hidden=true
  overlay.setAttribute("role","dialog")
  overlay.setAttribute("aria-label",t("Choose an illustration","选择一幅插画"))
  overlay.setAttribute("aria-modal","true")
  for(const tile of gallery.children){
    const id=tile.dataset.id
    tile.replaceChildren(landscape(id),node("span","scene-name",scenes[id][0]))
    tile.setAttribute("aria-label",scenes[id][0])
    if(id===chosen)tile.append(icon("check"))
  }
  fabricCard.append(head,gallery)
  overlay.append(fabricCard)
  overlay.onclick=e=>{if(e.target===overlay)drawer(false)}
  body.append(overlay)
  function drawer(open){
    if(open===!overlay.hidden)return
    overlay.hidden=!open
    sheet.classList.toggle("choosing",open)
    work.inert=open
    for(const el of [sheet.querySelector("#close"),sheet.querySelector("#foot")])el.inert=open
    if(open){
      group.firstChild.click()
      const current=gallery.querySelector('[aria-pressed="true"]')
      current?.focus({preventScroll:true})
      current?.scrollIntoView({block:"nearest"})
    }else selector.focus({preventScroll:true})
  }
  function cycle(step){
    const ids=Object.keys(scenes)
    choose(ids[(ids.indexOf(chosen)+ids.length+step)%ids.length])
  }
  function liveTitle(){
    return title.el.value.trim() || t("Your journey","你的旅程")
  }
  const mounted=node("div","mounted-print")
  const label=node("span","post-caption")
  label.dir="auto"
  const picture=node("div","picture-frame")
  const captionTag=node("div","paper-tape")
  mounted.append(picture,captionTag,label)
  const serial=node("span","scene-serial")
  serial.setAttribute("aria-live","polite")
  function paint(id){
    chosen=illustration(id)
    if(binding)display.replaceChildren(jacket(liveTitle(),chosen,cloth,rename?pages.length:1))
    else {
      picture.replaceChildren(landscape(chosen))
      display.replaceChildren(mounted)
    }
    display.setAttribute("aria-label",scenes[chosen][1])
    selector.replaceChildren(icon("tiles"),node("span",null,scenes[chosen][0]),icon("down"))
    selector.title=t("Choose illustration","选择插画")
    serial.textContent=t("PLATE  ","插画  ")+pad(Object.keys(scenes).indexOf(chosen)+1)+"  /  "+pad(Object.keys(scenes).length)
    drawer(false)
  }
  if(!binding)left.append(bookTitle)
  left.append(display,sceneBar)
  if(binding)left.append(fabricsBox)
  else left.append(serial)
  function refresh(){
    const name=display.querySelector(".book-name")
    if(name){name.textContent=liveTitle();fitName(name)}
  }
  title.el.addEventListener("input",refresh)
  paint(chosen)
  applyColor()
  return {left,right,work,paint,binding,fabricsBox,dateMark,journey,cloth:()=>cloth,
    update:(place,caption)=>label.textContent=caption.trim()||place.trim()||t("A moment to remember","值得记住的一刻"),
    escape:()=>{
      if(!overlay.hidden){drawer(false);return true}
      const details=work.querySelector(".caption-workshop[open]")
      if(details){details.open=false;details.querySelector("summary").focus();return true}
      return false
    },
    cleanup:()=>drawer(false)}
}

export function dressing({sheet,body,btn,tool,book,pages,title,changed}){
  const gallery=node("div","scenes")
  let id=currentCover(book,pages)
  for(const key of Object.keys(scenes)){
    const option=btn("",()=>choose(key))
    option.dataset.id=key
    option.setAttribute("aria-pressed",String(id===key))
    gallery.append(option)
  }
  function choose(key){
    id=key
    for(const el of gallery.children){
      el.setAttribute("aria-pressed",String(el.dataset.id===id))
      el.querySelector(".icon")?.remove()
      if(el.dataset.id===id)el.append(icon("check"))
    }
    view.paint(key)
    emblem.replaceChildren(stamp(key,true))
    changed()
  }
  const view=bindingDesk({sheet,body,btn,tool,heading:t("Change the cover","更改封面"),title,book,pages,rename:true,gallery,chosen:id,choose,changed})
  view.work.classList.add("dressing")
  const emblem=node("div","jacket-stamp")
  emblem.append(stamp(id,true))
  const subtitle=node("p","cover-advice",t("Pick a cloth and illustration for the jacket. Your pages keep their original artwork.","为封面选择书布和插画。内页插画会保留原样。"))
  const photos=pages.reduce((n,p)=>n+p.photos.length,0)
  const total=node("p","page-census",pagesLabel(pages.length)+"   ·   "+t(photos+(photos===1?" photo":" photos"),photos+" 张照片","写真"+photos+"枚","사진 "+photos+"장"))
  title.label.className="script-title"
  view.right.append(emblem,title.label,total,subtitle)
  return {...view,cover:()=>id}
}
