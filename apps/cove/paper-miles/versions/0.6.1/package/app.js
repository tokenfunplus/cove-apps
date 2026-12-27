import {daybook,foldGuide} from "./daybook.js"
import {labelControls,setLanguage,t,languagePicker} from "./language.js"
import "./pickers.js"
import {sampleIds,stopById} from "./routes.js"
import {shelf,bindingDesk,dressing} from "./binding.js"
import {slip,dressEntry} from "./ephemera.js"
import {station,markable,atlasFor} from "./station.js"
import {Journal,steps,scenes,displayKind,receipt,uid,addBook,reviseBook,savePage,day,today,pad,plan,itineraryIntro,clip,bytes} from "./journal.js"
import {photoURL,preparePhoto,previewArt,keepsake,illustratedDocument} from "./prints.js"
import {icon} from "./icons.js"
import {stamp} from "./fieldcraft.js"
import {mission,matchesQuest,browse,recapModes,chapterText} from "./atlas.js"
import {passportUI,activity} from "./passport.js"
import {captionWorkshop} from "./captions.js"
import {Clippings} from "./clipping.js"

const $ = selector=>document.querySelector(selector)
const stage=$("#stage"), spread=$("#spread"), tab=$("#tab"), note=$("#journal")
const sheet=$("#sheet"), body=$("#body"), foot=$("#foot"), error=$("#error")
const compact=matchMedia("(max-width:760px)")
const reduced=matchMedia("(prefers-reduced-motion:reduce)")
let db,context,page,book,chapter,openNote=false,busy=false,dirty=false,version
let workshop, clippings, travel, craft
let pending=[], noticeTimer, renderId=0, turning=false, stale=false
const seen=new Set()
const controls=labelControls(document)
const language=$("#language")
function renderLanguage(code){
  setLanguage(code)
  controls()
  renderLanguageLabel()
  db.relabel()
  if(context)renderAccess(context)
}
const renderLanguageLabel=languagePicker(language,async code=>{
  if(busy||turning||sheet.open||!page)return
  busy=true
  language.setAttribute("aria-busy","true")
  try{
    if(permitted()&&!context.phone){
      await cove.sql.transaction([{sql:"UPDATE ledger SET locale=? WHERE id=1",params:[code]}])
      db.head.locale=code
      if(version!==undefined)version=await cove.sql.dataVersion()
    }
    renderLanguage(code)
    show(db.pages.find(p=>p.id===page.id)||db.pages[0],openNote)
    travel?.relabel?.()
    badge()
    language.focus({preventScroll:true})
    if(!permitted()||context.phone)notify(t("Language changed for this view.","已更改当前视图的语言。"))
  }catch{
    notify(t("Could not change the language. Please try again.","未能切换语言，请重试。"))
  }finally{busy=false;language.removeAttribute("aria-busy")}
})
const supports=method=>!!cove.supports?.(method)
const permitted=()=>!context.readOnly && (!context.phone || (context.connected && context.phoneCanEdit))
const path=scene=>"art/"+(Object.hasOwn(scenes,scene)?scene:"shore")+".webp"
const make=(tag,txt,cls)=>{
  const node=document.createElement(tag)
  if(txt!=null) node.textContent=txt
  if(cls) node.className=cls
  return node
}
function btn(text,fn,shape,cls="") {
  const b=make("button",text,cls)
  b.type="button"
  if(shape) b.prepend(icon(shape))
  b.onclick=fn
  return b
}
function tool(label,shape,fn) {
  const b=btn("",fn,shape)
  b.title=label
  b.setAttribute("aria-label",label)
  return b
}
function pic(src,alt="") {
  const img=make("img")
  img.alt=alt
  if(src) img.src=src
  return img
}
function field(title, value="", length=64, kind="text") {
  const label=make("label",title)
  const el=make(kind==="area"?"textarea":"input")
  if(kind!=="area") el.type=kind
  el.value=value
  el.maxLength=length
  el.dir="auto"
  label.append(el)
  return {label,el}
}
function helper(text) { return make("p",text,"helper") }
function notify(text) {
  const msg=$("#notice")
  msg.textContent=text
  msg.hidden=false
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>msg.hidden=true,3400)
}
function warn(text) {
  if(sheet.open) error.textContent=text
  else notify(text)
}
function leaveEditor() {
  workshop?.cancel()
  workshop=null
  craft?.cleanup?.()
  craft=null
  delete sheet.dataset.craft
  delete sheet.dataset.slip
  sheet.querySelectorAll(".slip-decoration").forEach(el=>el.remove())
  sheet.querySelector(".fold-nav")?.remove()
  sheet.classList.remove("choosing")
}
function modal(title,custom=false) {
  leaveEditor()
  $("#heading").textContent=title
  error.textContent=""
  $("#notice").hidden=true
  foot.replaceChildren()
  body.replaceChildren()
  body.scrollTop=0
  body.oninput=null
  dirty=false
  if(!custom)slip({sheet,body,foot,make,btn,pic,path,page,book,title})
  if(!sheet.open)sheet.showModal()
  $("#close").focus({preventScroll:true})
  return body
}
function watchEdits() { body.oninput=()=>{ dirty=true;error.textContent="" } }
function closeSheet() {
  leaveEditor()
  dirty=false
  sheet.close()
  body.replaceChildren()
  body.oninput=null
  foot.replaceChildren()
}
async function cancel() {
  if(busy) return
  if(craft?.escape?.())return
  if(dirty && !await confirmAction(t("Discard edits?","放弃修改吗？"),t("Your changes to this draft have not been saved.","这份草稿的修改尚未保存。"))) return
  if(craft?.goBack)return craft.goBack()
  closeSheet()
}
async function confirmAction(title,message) {
  const popup=make("dialog",null,"decision")
  popup.setAttribute("aria-labelledby","decision-title")
  const name=make("h2",title)
  name.id="decision-title"
  const controls=make("div",null,"decision-actions")
  controls.append(btn(t("Go back","返回"),()=>popup.close("back")),btn(t("Confirm","确认"),()=>popup.close("ok"),null,"danger"))
  popup.append(make("span","PAPER MILES   ✦   "+(title.startsWith(t("Delete","删除"))?t("REMOVAL","移除书页"):title.startsWith(t("Rebuild","重新分页"))?t("PAGE ORDER","调整书页"):t("UNSAVED DRAFT","未保存的草稿")),"small-caps"),name,make("p",message),controls)
  document.body.append(popup)
  return new Promise(resolve=>{
    popup.onclose=()=>{popup.remove();resolve(popup.returnValue==="ok")}
    popup.showModal()
    controls.firstChild.focus()
  })
}
function preventCancel(e) { e.preventDefault(); cancel() }
sheet.oncancel=preventCancel
$("#close").onclick=cancel
sheet.onclick=e=>{
  const r=sheet.getBoundingClientRect()
  if(e.target===sheet && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) cancel()
}
// Prevent the browser frame from consuming a tab stop while a paper dialog is open.
document.addEventListener("keydown",event=>{
  if(event.key!=="Tab"||event.defaultPrevented)return
  const current=event.target.closest("dialog[open]")
  if(!current||current.id==="paper-picker")return
  const list=Array.from(current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),summary,[tabindex="0"]'))
    .filter(el=>el.tabIndex>=0 && el.getClientRects().length && !el.closest("[inert]") && getComputedStyle(el).visibility!=="hidden")
  const dest=event.shiftKey?list.at(-1):list[0]
  if(!dest)return
  if(event.target===(event.shiftKey?list[0]:list.at(-1)) || !list.includes(event.target)){
    event.preventDefault()
    dest.focus()
  }
})
document.querySelectorAll("[data-icon]").forEach(el=>el.prepend(icon(el.dataset.icon)))

function markChanged(value) {
  stale=value
  $("#refresh").hidden=!value
}
function guard() {
  if(!permitted()) { warn(t("Editing is paused. Check this copy’s connection and editing access.","编辑已暂停。请检查连接和编辑权限。")); return false }
  if(stale) { warn(t("The book changed elsewhere. Close this view and reload the book before saving.","其他窗口已更新这本书。请先保留草稿，再关闭此页并重新载入。")); return false }
  return !busy
}
async function read() {
  const token=supports("sql.dataVersion")?await cove.sql.dataVersion():undefined
  await db.read()
  version=token
  markChanged(false)
}
async function reload(keep=true) {
  try {
    await read()
    renderLanguage(db.head.locale)
    travel?.leave()
    const find=id=>db.pages.find(p=>p.id===id)
    show((keep && find(page?.id)) || find(db.head.current) || db.pages[0])
  } catch { warn(t("Could not read your journal. Check the connection and reopen Paper Miles.","无法读取游记。请检查连接后重新打开 Paper Miles。")) }
}
async function checkVersion(){
  if (busy || !db?.head || (context.phone && !context.connected) || version===undefined) return
  try {
    const next=await cove.sql.dataVersion()
    if(!busy && version!==next){
      const [remote]=await cove.sql.query("SELECT revision,locale FROM ledger WHERE id=1")
      if(busy)return
      if(remote?.revision!==db.head.revision)markChanged(true)
      else if(!sheet.open && page && !turning){
        if(remote.locale!==db.head.locale){
          db.head.locale=remote.locale
          renderLanguage(remote.locale)
          show(db.pages.find(p=>p.id===page.id)||db.pages[0],openNote)
          travel?.relabel?.()
          badge()
        }
        version=next
      }
    }
  } catch { /* A disconnected phone will check again on reconnect. */ }
}
function lock(value){
  busy=value
  for(const node of [body,foot,$("#desk")]) node.inert=value
  $("#close").disabled=value
  sheet.setAttribute("aria-busy",String(value))
}
async function write(prepare,message,after) {
  if(!guard()) return
  lock(true)
  error.textContent=""
  const provisional=[]
  let done=false
  try {
    const {changes,id,removed=[]}=await prepare(provisional)
    if(!permitted()) throw Error("offline")
    await db.commit(changes,id)
    done=true
    await read()
    const next=db.pages.find(p=>p.id===id) || db.pages[0]
    if(sheet.open) closeSheet()
    show(next)
    notify(message)
    await removeLoose(removed)
    after?.()
  } catch {
    if(done) {
      closeSheet()
      markChanged(true)
      notify(t("Saved. Reload to see your changes.","已保存，请重新载入以查看修改。"))
    } else {
      await removeLoose(provisional)
      warn(t("Could not confirm the save. Check the book and photo storage before retrying.","未能确认保存结果。请检查书页和照片存储空间后重试。"))
    }
  } finally { lock(false); checkVersion() }
}
function commit(changes,id,message,after) {
  return write(()=>({changes,id}),message,after)
}
async function removeLoose(ids) {
  if(context.phone || !supports("media.remove")) return
  for(const id of new Set(ids)) {
    try {
      const rows=await cove.sql.query("SELECT id FROM memories WHERE photos LIKE ? LIMIT 1",["%"+JSON.stringify(id)+"%"])
      if(!rows.length) await cove.media.remove({id})
    } catch { notify(t("An unused photo may still be in this copy’s local library.","有一张未使用的照片可能还留在此副本的本机图库中。")) }
  }
}

function drawAir(scene) {
  const air=$(".air")
  air.replaceChildren()
  const water=scene==="ferry"||scene==="shore", city=scene==="tower"||scene==="canal"
  for(let i=0;i<(water?6:city?10:16);i++) {
    const flake=make("i")
    flake.style.left=(scene==="shore"?16+(i*11)%21:5+(i*33.6)%88)+"%"
    flake.style.top=(water?(scene==="ferry"?53:40)+i*3.1:city?9+i*3.3:5+(i*11)%52)+"%"
    flake.style.animationDelay=-(i*2.31)+"s"
    flake.style.scale=String(.6+i%4*.16)
    air.append(flake)
  }
}
function progress(amount) {
  stage.style.setProperty("--progress",amount)
  spread.style.setProperty("--progress",amount)
}
function tuck(open,focus=false) {
  openNote=open
  note.inert=!open
  note.classList.toggle("folded",!open)
  progress(open?1:0)
  tab.setAttribute("aria-expanded",String(open))
  tab.setAttribute("aria-label",open?t("Tuck away memory","收起游记"):t("Pull to read memory","拉开纸签，阅读游记"))
  $("#label").setAttribute("aria-expanded",String(open))
  tab.querySelector("b").textContent=open?t("TUCK","收起"):t("PULL","拉开")
  tab.querySelector(".icon").style.rotate=open?"180deg":"0deg"
  if(open && focus) {
    $(".reading").focus({preventScroll:true})
    if(compact.matches) note.scrollIntoView({block:"nearest",behavior:reduced.matches?"instant":"smooth"})
  }
}
function fitTag() {
  if (!spread.clientWidth) return
  for(const node of [$("#place"),$("#caption")]) {
    node.style.removeProperty("font-size")
    if(node.scrollWidth>node.clientWidth) {
      const ratio=Math.max(.58,(node.clientWidth-6)/node.scrollWidth)
      node.style.fontSize=(parseFloat(getComputedStyle(node).fontSize)*ratio)+"px"
    }
  }
}
new ResizeObserver(fitTag).observe(spread)

// Keep only the current atlas warm. The gallery uses small prints of its own.
const nearbyAtlas=new Image()
nearbyAtlas.fetchPriority="low"
function show(next,expanded=compact.matches) {
  page=next
  book=db.books.find(b=>b.id===page.journey)
  chapter=db.pages.filter(p=>p.journey===page.journey)
  const atlasURL="art/"+atlasFor(page.journey,chapter)+"-atlas.webp"
  if(nearbyAtlas.getAttribute("src")!==atlasURL)nearbyAtlas.src=atlasURL
  const index=chapter.indexOf(page)
  const scene=Object.hasOwn(scenes,page.scene)?page.scene:"shore"
  spread.dataset.scene=scene
  spread.dataset.region=stopById.get(scene)?.route.id||""
  $(".scene").src=path(scene)
  $(".scene").alt=scenes[scene][1]
  drawAir(scene)
  $("#trip").textContent=book.title
  $("#place").textContent=$("#name").textContent=page.place
  $("#caption").textContent=page.caption || day(page.visited)
  fitTag()
  $("#subtitle").textContent=page.caption
  $("#date").textContent=(page.kind==="plan"?t("Planned  ·  ","计划  ·  "):"")+day(page.visited)
  $("#planTag").hidden=page.kind!=="plan"
  const challenge=mission(page.quest)
  $("#stamp").replaceChildren(challenge?stamp(challenge.scene,true):icon("mountains"))
  $("#stamp").classList.toggle("inked",!!page.quest)
  const links=$("#links")
  links.replaceChildren()
  if(page.kind==="notes") links.append(make("small",t("Earlier notes · Choose Plan or Memory in Edit.","早期笔记 · 编辑时可改为计划或回忆。")))
  if(page.source) links.append(make("small",t("From ","摘自 ")+page.source))
  if(page.kind==="plan") {
    const kept=chapter.filter(p=>p.planned===page.id)
    if(permitted()) links.append(btn(t("Record visit","记录到访"),()=>editor({fromPlan:page}),"pen","primary"))
    for(const p of kept) links.append(btn(t("Visit · ","到访 · ")+day(p.visited),()=>show(p,true),"book","secondary"))
  } else if(page.planned) {
    const earlier=chapter.find(p=>p.id===page.planned)
    if(earlier) links.append(btn(t("Original plan","原计划"),()=>show(earlier,true),"back","secondary"))
  }
  if(page.kind==="memory" && markable(page)) links.append(btn(t("Stamp visit","盖到访章"),()=>travel.passport(page),"passport","secondary"))
  if(challenge) links.append(btn(challenge.title,()=>passport().trail(challenge.scene),null,"secondary"))
  $("#story").textContent=page.story || (page.photos.length?"":t("A blank page, ready for the part you remember.","这一页还空着，等你写下记得的那一刻。"))
  $("#label").setAttribute("aria-label",t("Read ","阅读 · ")+page.place)
  $("#print").hidden=true
  $("#print img").removeAttribute("src")
  $("#pictures").replaceChildren()
  $(".reading").scrollTop=0
  $("#pageCount").textContent=pad(index+1)+" / "+pad(chapter.length)
  $("#favorite").setAttribute("aria-pressed",String(!!page.favorite))
  $("#favorite").title=page.favorite?t("Remove from favorites","取消收藏"):t("Add to favorites","加入收藏")
  $("#prev").disabled=$("#next").disabled=chapter.length===1
  $("#live").textContent=page.place+t(", page "+(index+1)+" of "+chapter.length,"，第 "+(index+1)+" 页，共 "+chapter.length+" 页","、全"+chapter.length+"ページ中"+(index+1)+"ページ",", 전체 "+chapter.length+"쪽 중 "+(index+1)+"쪽")
  tuck(expanded)
  drawPrints(next,++renderId)
}
async function drawPrints(memory,id) {
  const prints=[]
  for(const ref of memory.photos) {
    const src=await photoURL(ref)
    if(id!==renderId) return
    if(!src) { $("#pictures").append(helper(t("Photo unavailable in this copy.","此副本中没有这张照片。"))); continue }
    const which=prints.push(src)-1
    if(which===0){
      $("#print img").src=src
      $("#print").hidden=false
      $("#print").onclick=()=>lightbox(prints,0)
    }
    const photo=btn("",()=>lightbox(prints,which),null,"print")
    photo.append(pic(src,t("Travel photo ","旅行照片 ")+(which+1)))
    $("#pictures").append(photo)
  }
}
function lightbox(prints,index) {
  modal(t("Travel photos","旅行照片"))
  body.append(pic(prints[index],t("Photo ","照片 ")+(index+1)))
  body.firstChild.className="lightbox"
  if(prints.length>1) foot.append(tool(t("Previous photo","上一张照片"),"back",()=>lightbox(prints,(index+prints.length-1)%prints.length)),make("span",(index+1)+" / "+prints.length),tool(t("Next photo","下一张照片"),"next",()=>lightbox(prints,(index+1)%prints.length)))
}

function leaf(copy,right) {
  const panel=make("div",null,"leaf"+(right?" right":""))
  panel.inert=true
  panel.setAttribute("aria-hidden","true")
  panel.append(copy)
  stage.append(panel)
  return panel
}
async function turn(direction) {
  if(turning || busy || chapter.length<2) return
  const source=page
  const next=chapter[(chapter.indexOf(page)+direction+chapter.length)%chapter.length]
  if(reduced.matches || !spread.animate) return show(next)
  turning=true
  let leaves=[]
  try {
    const bg=new Image()
    bg.src=path(next.scene)
    await bg.decode().catch(()=>{})
    if (sheet.open || busy || source!==page) return
    const old=spread.cloneNode(true)
    show(next)
    const rest=leaf(old.cloneNode(true),direction<0)
    const front=leaf(old,direction>0)
    const back=leaf(spread.cloneNode(true),direction<0)
    leaves=[rest,front,back]
    const go=(el,from,to,start,finish)=>el.animate([
      {transform:"perspective(165cqw) rotateY("+from+"deg)",filter:"brightness("+start+")"},
      {transform:"perspective(165cqw) rotateY("+to+"deg)",filter:"brightness("+finish+")"}
    ],{duration:335,fill:"forwards",easing:from===0?"ease-in":"ease-out"})
    back.style.visibility="hidden"
    await go(front,0,-direction*90,1,.56).finished
    front.style.visibility="hidden"
    back.style.visibility="visible"
    await go(back,direction*90,0,.64,1).finished
  } finally {
    for(const el of leaves) el.remove()
    turning=false
  }
}

let drag=null, tapped=false
tab.onpointerdown=e=>{
  if(e.button!==0 || turning) return
  drag={x:e.clientX,distance:0}
  tapped=false
  tab.setPointerCapture(e.pointerId)
  stage.classList.add("drag")
  spread.classList.add("is-dragging")
}
tab.onpointermove=e=>{
  if(!drag) return
  drag.distance=Math.abs(e.clientX-drag.x)
  if(drag.distance<=3) return
  const amount=Math.min(1,drag.distance/Math.max(38,spread.clientWidth*.16))
  note.inert=false
  note.classList.remove("folded")
  progress(openNote?1-amount:amount)
  tapped=true
}
function release(cancelled) {
  if(!drag) return
  const toggle=!cancelled && drag.distance>=Math.min(36,spread.clientWidth*.08)
  drag=null
  stage.classList.remove("drag")
  spread.classList.remove("is-dragging")
  tuck(toggle?!openNote:openNote)
}
tab.onpointerup=()=>release(false)
tab.onpointercancel=tab.onlostpointercapture=()=>release(true)
tab.onclick=e=>{ if(!tapped || e.detail===0) tuck(!openNote,true); tapped=false }
$("#label").onclick=()=>tuck(!openNote,true)
$("#tuck").onclick=()=>{ tuck(false);tab.focus() }
$("#prev").onclick=()=>turn(-1)
$("#next").onclick=()=>turn(1)
let touch
spread.addEventListener("pointerdown",e=>{
  if(turning || e.target.closest("button")) return
  touch=[e.clientX,e.clientY]
  spread.setPointerCapture(e.pointerId)
})
spread.addEventListener("pointerup",e=>{
  if(!touch) return
  const dx=touch[0]-e.clientX, dy=touch[1]-e.clientY
  if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.3) turn(Math.sign(dx))
  touch=null
})
spread.onpointercancel=()=>{touch=null}
document.addEventListener("keydown",e=>{
  if(document.querySelector("dialog[open]") || !page || busy || e.metaKey || e.ctrlKey || e.altKey) return
  if(travel?.active())return travel.key(e)
  if(["ArrowLeft","ArrowRight"].includes(e.key)) {
    e.preventDefault()
    turn(e.key==="ArrowRight"?1:-1)
  }
  if(e.key==="Escape" && openNote) $("#tuck").click()
})
compact.onchange=()=>{ if(page) tuck(compact.matches) }

function item(page,title,detail,fn,selected) {
  const button=btn("",fn,null,"item")
  const label=make("span")
  label.append(make("strong",title),make("small",detail))
  button.append(pic(path(page.scene)),label)
  if(selected) button.setAttribute("aria-current","true")
  return button
}
function passport(){
  return passportUI({
    db,make,body,foot,modal,btn,helper,editable:permitted(),library:bookcase,
    begin:q=>editor({assignment:q}),
    place:p=>{closeSheet();travel.passport(p)},
    visit:p=>{closeSheet();show(p,true)},
    keep:id=>commit([{sql:"UPDATE ledger SET pinned=? WHERE id=1",params:[id]}],page.id,id?t("Prompt kept in your passport","已将灵感题夹进护照"):t("Prompt unpinned","已取消置顶"),()=>passport().home())
  })
}
function openPassport(){ passport().home() }
$("#stamp").onclick=openPassport

function bookcase() {
  modal(t("Journeys","旅程"),true)
  craft={cleanup:shelf({sheet,body,foot,btn,tool,db,page,editable:permitted(),
    visit:p=>{closeSheet();show(p)},rename,add:()=>editor({newBook:true}),passport:openPassport,
    paste,favorites:()=>contents(true)})}
}
function rename(b) {
  modal(t("Change the cover","更换封面"),true)
  const title=field(t("Journey title","旅程名称"),b.title,72)
  const pages=db.pages.filter(p=>p.journey===b.id)
  craft=dressing({sheet,body,btn,tool,book:b,pages,title,changed:()=>dirty=true})
  craft.goBack=bookcase
  foot.append(btn(t("Cancel","取消"),cancel),btn(t("Save title","保存封面"),()=>{
    if(!title.el.value.trim()) {title.el.focus();return warn(t("Give this journey a title.","请为这趟旅程起个名字。"))}
    commit([reviseBook(b.id,db.sourceTitle(b,title.el.value.trim()),craft.cloth(),craft.cover())],page.id,t("Cover updated","封面已更新"),bookcase)
  },"check","primary"))
  watchEdits()
}
function contents(stars=false,focusId=null,undoMove=null) {
  modal(stars?t("Favorites","收藏"):book.title)
  const bar=make("div",null,"bar")
  bar.append(btn(t("Journeys","旅程"),bookcase,"book","secondary"),btn(stars?t("All pages","所有书页"):t("Favorites","收藏"),()=>contents(!stars),stars?"tiles":"heart","secondary"))
  bar.insertBefore(btn(t("Daily prompts","每日探索"),openPassport,"mountains","secondary"),bar.lastChild)
  if(!stars)bar.append(btn(t("Travel log","旅行手记"),()=>logBook(()=>contents()),null,"secondary"))
  if(undoMove)bar.append(btn(t("Undo move","撤销移动"),undoMove,"back","undo-place"))
  const list=make("div",null,"stack")
  const pages=stars ? db.pages.filter(p=>p.favorite) : chapter
  const filters=make("div",null,"filters")
  const search=make("input")
  search.type="search"
  search.placeholder=t("Find a place, date or detail","搜索地点、日期或记忆片段")
  search.setAttribute("aria-label",t("Search pages","搜索书页"))
  function dropdown(name,options) {
    const select=make("select")
    select.setAttribute("aria-label",name)
    for(const [key,label] of options) select.append(new Option(label,key))
    select.onchange=drawList
    return select
  }
  const kind=dropdown(t("Page type","书页类型"),[["",t("All entries","所有条目")],["plan",t("Plans","计划")],["memory",t("Memories","回忆")],["example",t("Examples","示例")],["notes",t("Earlier notes","早期笔记")]])
  const order=dropdown(t("Sort by","排列方式"),[["book",t("Book order","书页顺序")],["day",t("By date","按日期")],["place",t("By place","按地点")]])
  filters.append(search,kind,order)
  search.oninput=drawList
  function drawList() {
    list.replaceChildren()
    const subset=browse(pages,kind.value,order.value,search.value)
    if(!subset.length) list.append(helper(!pages.length?t("Tap the heart on a page to keep it here.","点一下书页上的爱心，就能在这里找到它。"):t("No pages match these filters.","没有找到符合条件的书页。")))
    const canMove=permitted() && !stars && !kind.value && order.value==="book" && !search.value
    let last
    for(const p of subset) {
      const group=order.value==="place"?p.place:order.value==="day"?day(p.visited):""
      if(group && last!==group) list.append(make("strong",group,"group-day"))
      last=group
      const i=pages.indexOf(p)
      const row=make("div",null,"row")
      const visited=p.kind==="plan" && db.pages.some(memory=>memory.planned===p.id)
      const status=p.kind==="plan"?(visited?t("Plan + visit","计划与到访"):t("Plan","计划")):p.kind==="memory"?t("Memory","回忆"):p.kind==="notes"?t("Notes","笔记"):""
      const detail=[status,stars?db.books.find(b=>b.id===p.journey).title:p.caption||day(p.visited)].filter(Boolean).join(" · ")
      const read=item(p,(stars?"":pad(i+1)+"   ")+p.place,detail,()=>{
        closeSheet()
        show(p,p.kind==="plan"||compact.matches)
      },p.id===page.id)
      row.append(read)
      if(p.favorite) row.append(icon("heart"))
      if(canMove) {
        const shift=(direction)=>{
          const other=pages[i+direction]
          commit([
            {sql:"UPDATE memories SET position=? WHERE id=?",params:[other.position,p.id]},
            {sql:"UPDATE memories SET position=? WHERE id=?",params:[p.position,other.id]}
          ],page.id,t("Page moved","已移动书页"),()=>contents(false,p.id,()=>commit([
            {sql:"UPDATE memories SET position=? WHERE id=?",params:[p.position,p.id]},
            {sql:"UPDATE memories SET position=? WHERE id=?",params:[other.position,other.id]}
          ],page.id,t("Move undone","已撤销移动"),()=>contents(false,p.id))))
        }
        const up=tool(t("Move ","将")+p.place+t(" earlier","向前移"),"up",()=>shift(-1))
        const down=tool(t("Move ","将")+p.place+t(" later","向后移"),"down",()=>shift(1))
        up.disabled=i===0
        down.disabled=i===pages.length-1
        row.append(up,down)
      }
      list.append(row)
      if(focusId===p.id) requestAnimationFrame(()=>read.focus())
    }
    focusId=null
  }
  body.append(bar,filters,list)
  drawList()
  if(permitted()) foot.append(btn(t("New journey","新建旅程"),()=>editor({newBook:true}),"book"),btn(t("Add memory","添加回忆"),()=>editor(),"plus","primary"))
}
$("#library").onclick=$("#brand").onclick=bookcase
$("#pageCount").onclick=$("#contents").onclick=()=>contents()
$("#favorite").onclick=()=>{
  const expanded=openNote
  commit([{sql:"UPDATE memories SET favorite=? WHERE id=?",params:[page.favorite?0:1,page.id]}],page.id,page.favorite?t("Removed from favorites","已取消收藏"):t("Added to favorites","已加入收藏"),()=>tuck(expanded))
}
$("#edit").onclick=$("#noteEdit").onclick=()=>editor({edit:true})
$("#add").onclick=$("#noteAdd").onclick=()=>editor()

function editor({edit=false,newBook=false,fromPlan=null,assignment=null}={}) {
  if(!guard()) return
  const heading=newBook?t("New journey","新建旅程"):edit?t("Edit page","编辑游记"):fromPlan?t("Record visit","记录到访"):assignment?t("Field note","旅途手记"):t("Add memory","添加回忆")
  modal(heading,true)
  const original=edit?page:null
  const q=assignment || mission(original?.quest)
  const isPlan=original?.kind==="plan"
  const destination=make("select")
  const header=make("div",null,"notebook-head")
  const extra=make("div",null,"reference-note")
  const changed=()=>{dirty=true}
  const creatingBook=()=>newBook || (chooseJourney && !destination.value)
  const chooseJourney=assignment || (!edit && !newBook && !fromPlan)
  if(assignment) {
    const prompt=make("div",null,"quest editor-prompt")
    prompt.append(make("span",activity[q.mode],"ticket-cap"),make("h3",q.title),make("p",q.prompt))
    extra.append(prompt)
  }
  if(chooseJourney){
    const holder=make("label",t("Journey","旅程"))
    holder.append(destination)
    destination.append(new Option(t("New journey","新建旅程"),""))
    for(const b of db.books) destination.append(new Option(b.title,b.id))
    destination.value=sampleIds.includes(book.id)?"":book.id
    holder.className="book-picker"
    header.append(holder)
  } else if(q) extra.append(helper(q.title+" · "+q.prompt))
  const title=field(t("Journey title","旅程名称"),"",72)
  title.el.placeholder=t("A summer by the sea","海边的夏天")
  if(chooseJourney) {
    destination.onchange=()=>{
      title.label.hidden=!!destination.value
      if(craft) {
        craft.journey.textContent=db.books.find(b=>b.id===destination.value)?.title||t("New journey","新建旅程")
        craft.fabricsBox.hidden=!creatingBook()
        craft.work.classList.toggle("new-entry",!!creatingBook())
      }
    }
    destination.onchange()
    header.append(title.label)
  } else if(newBook) header.append(title.label)
  title.label.className="script-title"
  const pair=make("div",null,"pair")
  if(fromPlan) {
    const reference=make("details",null,"plan-reference")
    reference.append(make("summary",t("Read original plan · ","查看原计划 · ")+fromPlan.place),make("p",fromPlan.story||fromPlan.caption))
    extra.append(reference)
  }
  const type=make("select")
  type.append(new Option(t("Memory","回忆"),"memory"),new Option(t("Plan","计划"),"plan"))
  if(original?.kind==="notes") type.append(new Option(t("Earlier notes","早期笔记"),"notes"))
  type.value=isPlan?"plan":original?.kind==="notes"?"notes":"memory"
  const linked=original && (original.planned || chapter.some(p=>p.planned===original.id))
  if(!q && !fromPlan && !linked && original?.kind!=="example") {
    const label=make("label",t("Page type","书页类型"))
    label.append(type)
    label.className="entry-type"
    pair.append(label)
  }
  const place=field(t("Place","地点"),original?.place||fromPlan?.place)
  const date=field(t("Date","日期"),original?.visited??today(),10,"date")
  const caption=field(t("Caption","题签"),original?.caption,100)
  const story=field(isPlan?t("Plan details","计划详情"):t("Journal","游记"),original?.story,3200,"area")
  place.el.placeholder=t("Where were you?","你去了哪里？")
  caption.el.placeholder=t("A line for the paper tag","给纸签写一句话")
  story.el.placeholder=t("What do you want to remember?","有什么想记住的瞬间？")
  type.onchange=()=>{
    const planning=type.value==="plan"
    place.el.placeholder=planning?t("Where might you go?","你想去哪里？"):t("Where were you?","你去了哪里？")
    story.label.firstChild.textContent=planning?t("Plan details","计划详情"):t("Journal","游记")
    story.el.placeholder=planning?t("Ideas, opening times, things to check…","想去的地方、开放时间、出发前要确认的事……"):t("What do you want to remember?","有什么想记住的瞬间？")
  }
  type.onchange()
  date.label.className="date-field"
  pair.className="travel-date"
  pair.append(date.label)
  place.label.className="entry-place"
  caption.label.className="entry-caption"
  story.label.className="lined-entry"
  const update=()=>craft?.update?.(place.el.value,caption.el.value)
  for(const el of [place.el,caption.el])el.addEventListener("input",update)
  workshop=captionWorkshop({place:place.el,story:story.el,caption:caption.el,getKind:()=>type.value,changed:()=>{changed();update()},notice:warn})
  let chosen=original?.scene || q?.scene || fromPlan?.scene || (newBook?"shore":Object.keys(scenes)[chapter.length%Object.keys(scenes).length])
  const gallery=make("div",null,"scenes")
  function selectScene(scene) {
    chosen=scene
    for(const option of gallery.children) {
      const selected=option.dataset.id===scene
      option.setAttribute("aria-pressed",String(selected))
      option.querySelector(".icon")?.remove()
      if(selected) option.append(icon("check"))
    }
    craft?.paint?.(scene)
  }
  for(const [id,[title]] of Object.entries(scenes)) {
    const option=btn("",()=>{selectScene(id);dirty=true})
    option.title=title
    option.dataset.id=id
    option.append(pic(path(id),title))
    gallery.append(option)
  }
  selectScene(chosen)
  craft=bindingDesk({sheet,body,btn,tool,heading,title,book,pages:chapter,newBook,gallery,chosen,
    choose:id=>{selectScene(id);changed()},changed})
  if(newBook)craft.goBack=bookcase
  if(!newBook) {
    craft.left.append(craft.fabricsBox)
    craft.fabricsBox.hidden=!creatingBook()
  }
  if(chooseJourney)destination.onchange()
  craft.dateMark.textContent=edit?"№ "+pad(chapter.indexOf(page)+1):newBook?t("PAGE 01","第 01 页"):fromPlan?t("FROM A PLAN","来自计划"):""
  craft.right.append(header,pair,place.label,caption.label,story.label,workshop.element)
  update()
  const photos=(original?.photos||[]).map(id=>({id}))
  const canSavePhoto=supports("media.put") && supports("media.get")
  const photoSection=make("div",null,"studies")
  const tray=make("div",null,"photos")
  const actions=make("div",null,"bar")
  const file=make("input")
  file.type="file"
  file.accept="image/jpeg,image/png,image/webp"
  file.hidden=true
  const attach=btn(t("Add photo","贴照片"),()=>file.click(),"photo","secondary")
  const camera=btn(t("Camera","拍照"),async()=>{
    if(!supports("camera.capture") || !guard()) return
    try {
      const result=await cove.camera.capture({count:1})
      if(result?.photos?.[0] && tray.isConnected) appendPhoto(result.photos[0].dataUrl)
    } catch { warn(t("Camera unavailable. Check the camera grant or pick a photo.","相机暂不可用。请检查相机权限，或选择本机照片。")) }
  },"camera","secondary")
  const removed=[]
  const undo=btn(t("Undo removal","撤销移除"),()=>{
    const entry=removed.pop()
    if(!entry)return
    photos.splice(entry.index,0,entry.p)
    renderTray()
    if(undo.hidden)attach.focus()
  },null,"undo-photo")
  function renderTray() {
    undo.hidden=!removed.length || photos.length>=3
    if(photos.length)error.textContent=""
    tray.replaceChildren()
    for(const p of photos) {
      const figure=make("figure")
      const img=pic(p.dataUrl,t("Local photo","本机照片"))
      if(p.id) photoURL(p.id).then(url=>{
        if(url) img.src=url
        else img.alt=t("Missing photo","照片缺失")
      })
      const remove=tool(t("Remove photo","移除照片"),"close",()=>{
        removed.push({p,index:photos.indexOf(p)})
        photos.splice(photos.indexOf(p),1)
        dirty=true
        renderTray()
      })
      figure.append(img,remove)
      if(photos.length>1 && p!==photos[0]){
        const first=tool(t("Make photo ","将照片 ")+(photos.indexOf(p)+1)+t(" first"," 设为首图"),"back",()=>{
          photos.splice(photos.indexOf(p),1)
          photos.unshift(p)
          dirty=true
          renderTray()
        })
        first.className="photo-first"
        figure.append(first)
      }
      tray.append(figure)
    }
    actions.hidden=!canSavePhoto || photos.length>=3
    photoSection.dataset.count=photos.length
  }
  function appendPhoto(dataUrl) {
    if(photos.length>=3) return
    photos.push({dataUrl})
    dirty=true
    renderTray()
  }
  file.onchange=async()=>{
    const selected=file.files?.[0]
    file.value=""
    if(!selected) return
    lock(true)
    try { appendPhoto(await preparePhoto(selected)); error.textContent="" }
    catch { warn(t("Choose a JPEG, PNG or WebP under 24 MiB and 50 megapixels.","请选择小于 24 MiB、低于 5000 万像素的 JPEG、PNG 或 WebP 图片。")) }
    finally { lock(false) }
  }
  if(canSavePhoto) {
    actions.append(attach,file)
    if(supports("camera.capture")) actions.append(camera)
  }
  const security=make("details",null,"local-note")
  security.append(make("summary",canSavePhoto?t("Local photos","本机照片"):t("Photos unavailable","照片不可用")),helper(canSavePhoto?
    t("Keep up to three photos on this Mac. Database backups omit the image files.","每页最多保留三张照片，存放在这台 Mac 上。数据库备份不包含图片文件。"):t("New photos require local media access on this device.","请在本机允许访问媒体后再添加照片。")))
  photoSection.append(tray,actions,undo,security)
  if(newBook)craft.goBack=bookcase
  if(!newBook) {
    craft.left.append(extra,photoSection)
  } else {
    craft.right.insertBefore(photoSection,workshop.element)
  }
  renderTray()
  if(edit && db.pages.length>1 && !context.phone) {
    foot.append(btn(t("Delete","删除"),async()=>{
      const only=chapter.length===1
      const prompt=only?t("This also removes this one-page journey.","这本游记只有一页，整本也会移除。"):t("This page will be removed from ","将从这本游记中移除本页 · ")+book.title+t(".","。")
      if(!await confirmAction(t("Delete this page?","删除这一页吗？"),prompt+t(" Photos used only here will be removed too."," 只在这一页使用的照片也会删除。"))) return
      const next=chapter[chapter.indexOf(page)+1] || chapter[chapter.indexOf(page)-1] || db.pages.find(p=>p.id!==page.id)
      const changes=[{sql:"DELETE FROM memories WHERE id=?",params:[page.id]}]
      changes.push({sql:"DELETE FROM impressions WHERE id=?",params:[original.id]},{sql:"DELETE FROM finds WHERE id=?",params:[original.id]})
      if(original.kind==="plan") changes.push({sql:"UPDATE memories SET planned='' WHERE planned=?",params:[original.id]})
      if(only) changes.push({sql:"DELETE FROM journeys WHERE id=?",params:[book.id]})
      write(()=>({changes,id:next.id,removed:original.photos}),t("Page deleted","书页已删除"))
    },"trash","danger"))
  }
  const submit=btn(newBook?t("Start journey","开始旅程"):context.phone?t("Save to Mac","保存到 Mac"):t("Save page","保存书页"),()=>{
    const creating=newBook || (chooseJourney && !destination.value)
    for(const input of [creating && title,place]) {
      if(input && !input.el.value.trim()) {
        input.el.focus()
        return warn(input===title?t("Enter a journey title.","请输入旅程名称。"):t("Enter a place for the paper tag.","请在纸签上写下地点。"))
      }
    }
    if(!date.el.validity.valid) {date.el.focus();return warn(t("Choose a valid date or leave it blank.","请选择有效日期，或留空。"))}
    const id=original?.id || uid()
    if(!matchesQuest(q,story.el.value,photos.length)) {
      return warn(q.mode==="photo"?t("Add a photo to collect this postmark.","贴一张照片，就能收集这枚邮戳。"):q.mode==="write"?t("Write a journal entry to collect this postmark.","写一段游记，就能收集这枚邮戳。"):t("Add a photo or a journal entry to collect this postmark.","贴一张照片或写一段游记，就能收集这枚邮戳。"))
    }
    if((fromPlan || original?.planned) && !story.el.value.trim() && !photos.length) return warn(t("Record a detail or add a photo from your visit.","请写下一个到访细节，或贴一张当时的照片。"))
    const journey=creating?uid():chooseJourney?destination.value:book.id
    const last=db.pages.filter(p=>p.journey===journey).at(-1)?.position||0
    write(async provisional=>{
      const ids=[]
      for(const photo of photos) {
        if(photo.id) ids.push(photo.id)
        else {
          if(!permitted() || !supports("media.put")) throw Error("unavailable")
          const saved=await cove.media.put({dataUrl:photo.dataUrl})
          ids.push(saved.id)
          provisional.push(saved.id)
        }
      }
      const memory={
        id,journey,place:place.el.value.trim(),visited:date.el.value,caption:caption.el.value.trim(),
        story:story.el.value.trim(),scene:chosen,photos:ids,favorite:original?.favorite||0,
        kind:original?.kind==="example"?"example":type.value,source:original?.source||"",planned:original?.planned||fromPlan?.id||"",
        quest:q?.id||"",collected:original?.collected||(q?today():""),position:original?.position || last+1
      }
      const changes=[savePage(edit?db.sourcePage(original,memory):memory,edit)]
      if(edit && !markable(memory)) changes.push({sql:"UPDATE impressions SET slot=NULL WHERE id=?",params:[id]})
      if(creating) changes.unshift(addBook(journey,title.el.value.trim(),craft.cloth(),chosen))
      if(q && q.id===db.head.pinned) changes.push({sql:"UPDATE ledger SET pinned='' WHERE id=1"})
      return {changes,id,removed:original?.photos.filter(ref=>!ids.includes(ref))}
    },creating?t("Journey started","新旅程已开启"):type.value==="plan"?t("Plan saved","计划已保存"):t("Memory saved","回忆已保存"),()=>{
      if(assignment) passport().celebrate(page)
      else if(page.kind==="plan" || fromPlan) tuck(true)
    })
  },"check","primary")
  foot.append(btn(t("Cancel","取消"),cancel),submit,btn(t("Back to page","返回书页"),cancel,"back","workshop-return"))
  watchEdits()
  if(!compact.matches && !assignment) (creatingBook()?title:place).el.focus({preventScroll:true})
}

function choice(label,description,shape,handler) {
  const button=btn("",handler,shape,"choice")
  const text=make("span")
  text.append(make("strong",label),make("small",description))
  button.append(text)
  return button
}
function share() {
  modal(page.kind==="plan"?t("Share a plan","分享计划"):t("Share a memory","分享回忆"))
  body.append(helper(page.place+"   ·   "+book.title))
  if(supports("media.export") || supports("files.save")) {
    const format=supports("media.export")?t("a JPEG","JPEG 图片"):t("an illustrated Markdown file","图文 Markdown 文件")
    body.append(choice(t("Keepsake page","纪念页"),t("Preview your print with photos","预览含照片")+(page.quest?t(" and your ticket","和票根"):"")+t(" and save ","的纪念页，并保存为")+format+t(".","。"),"photo",exportPreview))
  }
  if(supports("files.save")) body.append(choice(t("Export journal text","导出游记文字"),t("Save this page as a Markdown file, without photos.","将本页另存为 Markdown 文件，不含照片。"),"save",async()=>{
    try {
      const result=await cove.files.save({name:"Paper-Miles.md",text:journalText()})
      if(result?.downloaded) {closeSheet(); notify(t("Text export started","已开始导出文字"))}
    } catch { warn(t("Export unavailable. Check file permissions and try again.","无法导出。请检查文件权限后重试。")) }
  }))
  if(supports("chat.addToDraft")) body.append(choice(t("Add to Chat draft","加入聊天草稿"),t("Review and edit the text before adding it. Photos stay here.","添加前可以核对并修改文字。照片仍保留在本机。"),"chat",draft))
  body.append(choice(t("Travel log","旅行手记"),t("Read a whole journey or find plans you still want to visit.","翻阅整本游记，找出尚未到访的地点。"),"book",()=>logBook(share)))
  if(supports("chat.addToDraft")) body.append(choice(t("Journey recap","回顾旅程"),t("Choose pages and a question to bring to Chat.","选择几页游记和一个问题，带到聊天中。"),"book",recap))
  if(supports("ui.reviewContext")) body.append(choice(t("Review pages in Cove","在 Cove 中核对书页"),t("Choose from recently edited pages to attach as saved context.","从近期编辑的书页中选择要附加的内容。"),"book",async()=>{
    try {
      const result=await cove.ui.reviewContext()
      if(result?.ok) closeSheet()
    } catch { warn(t("Review unavailable. Check Chat access, or choose @Paper Miles in Chat.","暂时无法核对。请检查聊天权限，或在聊天中选择 @Paper Miles。")) }
  }))
  if(permitted()) body.append(choice(t("From itinerary or notes","导入行程或笔记"),t("Paste text to review it as new pages. No model required.","粘贴文字，拆成可核对的新书页，无需模型。"),"plus",paste))
  if(body.childElementCount===1) body.append(helper(t("Open this copy on your Mac with file or Chat access to share a page.","请在 Mac 上打开此副本并允许文件或聊天权限，再分享书页。")))
}
$("#share").onclick=$("#noteShare").onclick=share
function logBook(back){
  daybook({make,btn,pic,path,modal,body,foot,chapter,book,open:p=>{closeSheet();show(p,true)},back,warn,
    save:!supports("files.save")?null:async text=>{
      lock(true)
      try {
        const result=await cove.files.save({name:"Paper-Miles.txt",text})
        if(result?.downloaded){
          closeSheet()
          notify(t("Travel log export started","已开始导出旅行手记"))
        }else warn(t("Export canceled. Your pages are unchanged.","已取消导出，书页仍然保留。"))
      }catch{warn(t("Could not export. Check file access and try again.","未能导出，请检查文件权限后重试。"))}
      finally{lock(false)}
    }
  })
}
function journalText(){
  return ["# "+page.place,[displayKind(page),book.title,page.visited].filter(Boolean).join(" · "),page.caption,page.story].filter(Boolean).join("\n\n")
}
function recap() {
  modal(t("Journey recap","回顾旅程"))
  const mode=make("select")
  recapModes.forEach(([label],i)=>mode.append(new Option(label,i)))
  const holder=make("label",t("Ask Cove for","请 Cove 帮我"))
  holder.append(mode)
  const hint=helper("")
  const list=make("div",null,"stack")
  const entries=chapter.map(p=>{
    const label=make("label",null,"recap-row")
    const box=make("input")
    box.type="checkbox"
    box.checked=p.id===page.id
    const summary=make("span")
    summary.append(make("strong",p.place),make("small",displayKind(p)+" · "+day(p.visited)))
    label.append(box,pic(path(p.scene)),summary)
    list.append(label)
    return {p,box}
  })
  const summary=helper("")
  const selected=()=>entries.filter(row=>row.box.checked).map(row=>row.p)
  const refresh=()=>{
    hint.textContent=recapModes[mode.value][1]
    summary.textContent=selected().length+t(" selected · Text only. You will review the draft next."," 页已选 · 只包含文字，下一步可以核对草稿。")
  }
  list.onchange=mode.onchange=refresh
  const bar=make("div",null,"bar")
  for(const [label,kind] of [[t("Memories","回忆"),"memory"],[t("Plans","计划"),"plan"],[t("Clear","清空"),""]]) bar.append(btn(label,()=>{
    for(const {p,box} of entries) box.checked=p.kind===kind
    refresh()
  },null,"secondary"))
  mode.value=page.kind==="plan"?"2":"0"
  refresh()
  body.append(holder,hint,bar,summary,list)
  foot.append(btn(t("Back","返回"),share),btn(t("Review draft","核对草稿"),()=>{
    const pages=selected()
    if(!pages.length) return warn(t("Choose at least one page.","请至少选择一页。"))
    const text=chapterText(book.title,pages,mode.value)
    if(text.length>12000 || bytes(text)>16384) return warn(t("Choose fewer pages so the full text fits the Chat draft.","聊天草稿放不下全文，请减少选中的页数。"))
    draft(text)
  },"next","primary"))
}
function draft(value){
  modal(t("Review Chat draft","核对聊天草稿"))
  const text=field(t("Editable text","可编辑的文字"),typeof value==="string"?value:journalText(),12000,"area")
  text.el.rows=10
  body.append(text.label,helper(t("Adds text only to Cove’s editable composer. Nothing is sent.","仅将文字放入 Cove 输入框，你可以继续编辑，不会自动发送。")))
  foot.append(btn(t("Cancel","取消"),cancel),btn(t("Add to draft","加入草稿"),async()=>{
    const value=text.el.value.trim()
    if(!value || bytes(value)>16384) return warn(t("Use 1 to 16,384 bytes of text for the draft.","草稿长度应为 1 到 16,384 字节。"))
    if(!supports("chat.addToDraft")) return warn(t("Reopen the app from Chat with sharing approved.","请在聊天中允许分享后重新打开此应用。"))
    lock(true)
    try {
      const result=await cove.chat.addToDraft(value)
      if(!result?.ok) throw Error("draft")
      closeSheet()
      notify(t("Added to Chat draft. Nothing sent.","已加入聊天草稿，尚未发送。"))
    } catch { warn(t("Could not confirm the addition. Check the original Chat draft before trying again.","未能确认是否添加成功。请先检查聊天草稿，再重试。")) }
    finally { lock(false) }
  },"chat","primary"))
  watchEdits()
}
async function exportPreview() {
  modal(t("Keepsake page","纪念页"))
  const status=helper(t("Preparing the printed page…","正在排版纪念页……"))
  body.append(status)
  try {
    const photos=[]
    for(const id of page.photos) {
      const url=await photoURL(id)
      if(url) photos.push(url)
    }
    const result=await keepsake(page,book.title,photos)
    if(!status.isConnected) return
    const preview=pic(result.dataUrl,t("Keepsake preview","纪念页预览"))
    preview.className="poster"
    const jpeg=supports("media.export")
    const documentText=jpeg?null:await illustratedDocument(result.dataUrl)
    if(!status.isConnected) return
    if(!jpeg) body.append(helper(t("This host offers text files only. The Markdown file contains the print as an embedded image. Use a viewer that supports data URLs.","此处仅支持文本文件。图片会嵌入 Markdown，请使用支持数据链接的阅读器打开。")))
    status.textContent=(jpeg?t("JPEG · 1,500 px wide","JPEG · 宽 1,500 像素"):t("Illustrated Markdown","图文 Markdown"))+" · "+photos.length+(photos.length===1?t(" photo"," 张照片"):t(" photos"," 张照片"))
    if(photos.length!==page.photos.length) body.append(helper(t("Some photos are unavailable and will be omitted.","有些照片暂时不可用，将从导出内容中略去。")))
    if(result.clipped) body.append(helper(t("Only the excerpt shown fits this print. Export journal text for the full story.","纪念页只能容纳预览中的节选。导出游记文字可保留全文。")))
    body.append(preview)
    foot.append(btn(t("Back","返回"),share),btn(jpeg?t("Export JPEG","导出 JPEG"):t("Export Markdown","导出 Markdown"),async()=>{
      if(!supports(jpeg?"media.export":"files.save")) return warn(t("File export is unavailable.","当前无法导出文件。"))
      lock(true)
      try {
        const base="Paper-Miles-"+(page.visited||"keepsake")
        const response=jpeg
          ? await cove.media.export({name:base+".jpg",dataUrl:result.dataUrl})
          : await cove.files.save({name:base+".md",text:documentText})
        if(response?.downloaded) {closeSheet(); notify(t("Keepsake export started","已开始导出纪念页"))}
      } catch { warn(t("Could not confirm export. Check your downloads and file access.","未能确认导出结果，请检查下载目录和文件权限。")) }
      finally {lock(false)}
    },"save","primary"))
  } catch {
    if(status.isConnected) {
      status.textContent=t("Could not prepare this print. Try reopening the page.","暂时无法排版纪念页，请重新打开书页。")
      foot.append(btn(t("Back","返回"),share))
    }
  }
}

function paste(){
  modal(t("From itinerary or notes","导入行程或笔记"))
  const text=field(t("Travel notes","旅行笔记"),"",12000,"area")
  text.el.rows=8
  text.el.placeholder=t("Day 1 — Tokyo\nLanterns at dusk…\n\nDay 2 — Hakone\nWalk by the lake…","第一天 — 东京\n傍晚去看灯笼……\n\n第二天 — 箱根\n沿湖散步……")
  body.append(text.label,helper(t("Start each day on a new line or leave a blank line between pages. Review each page before saving.","每天的行程另起一行，也可以用空行分隔书页。保存前能逐页核对。")))
  foot.append(btn(t("Cancel","取消"),cancel),btn(t("Review pages","核对书页"),()=>{
    if(!text.el.value.trim()) return warn(t("Paste an itinerary or a memory first.","请先粘贴行程或回忆。"))
    review({text:text.el.value})
  },"next","primary"))
  watchEdits()
}
function review(input,split="auto"){
  if(!guard() || !input) return
  travel?.leave()
  let pages=input.pages || plan(input.text,split)
  if(!pages.length) return warn(t("There is no readable text to review.","没有可供核对的文字。"))
  const grouped=pages.length>48
  if(grouped) pages=plan(input.text,"one")
  modal(input.delivery?t("Review browser clipping","核对网页摘录"):input.source?t("Review from Cove","核对 Cove 内容"):t("Review pages","核对书页"))
  if(input.text) {
    const excerpt=make("details",null,"plan-reference")
    excerpt.append(make("summary",input.delivery?"Ask Cove · "+(input.domain||t("Browser selection","网页选文")):t("Original notes","原始笔记")),make("p",input.text))
    const rule=make("label",t("Divide into pages","分页方式"),"split-rule")
    const picker=make("select")
    picker.append(new Option(t("Days and list items","按天或列表项"),"auto"),new Option(t("One per line","每行一页"),"lines"),new Option(t("Keep together","合为一页"),"one"))
    picker.value=grouped?"one":split
    picker.onchange=async()=>{
      if(dirty && !await confirmAction(t("Rebuild the draft?","重新分页吗？"),t("Edits to these unsaved pages will be lost.","尚未保存的书页修改会丢失。"))) {
        picker.value=grouped?"one":split
        return
      }
      review(input,picker.value)
    }
    rule.append(picker)
    if(split==="auto"&&!grouped&&itineraryIntro(input.text))body.append(helper(t(
      "Pages start at day one. The introduction is in the original notes. Choose Keep together to include it.",
      "从第一天开始分页。引言保留在原文中，选「合为一页」即可收录。",
      "1日目から分けました。前書きは原文にあります。まとめて取り込むと前書きも含まれます。",
      "첫날부터 나눴어요. 머리말은 원문에 남아 있어요. 한 페이지로 합치면 머리말도 포함돼요."
    )))
    body.append(excerpt,rule)
    if(grouped) body.append(helper(t("More than 48 entries. The full selection is grouped into longer pages for review.","条目超过 48 条，已把全文合并成长页，供你核对。")))
    if(input.delivery) body.append(helper(t("Website text is unverified. Save only the parts you want. Close to decide later. Cancel keeps only the delivery ID and tells Ask Cove the selection was dismissed.","网页内容未经核实，请只保存需要的部分。关闭可稍后决定。取消将只保留交付编号，并通知 Ask Cove 已忽略此摘录。")))
  }
  const dest=make("label",t("Add to","收录到"))
  const books=make("select")
  books.setAttribute("aria-label",t("Add to","收录到"))
  books.append(new Option(t("New journey","新建旅程"),""))
  db.books.forEach(b=>books.append(new Option(b.title,b.id)))
  books.value=input.routeTitle || pages.length>1 || (input.delivery && sampleIds.includes(book.id))?"":book.id
  dest.append(books)
  const title=field(t("New journey title","新旅程名称"),input.routeTitle||"",72)
  title.el.placeholder=t("Name your journey","为旅程起个名字")
  books.onchange=()=>{title.label.hidden=!!books.value}
  books.onchange()
  body.append(helper(t("Only checked pages will be saved. Plans stay separate from real visits.","只保存勾选的书页。计划与实际到访分开记录。")),dest,title.label)
  const entries=pages.map((p,index)=>{
    const row=make("div",null,"review")
    const select=make("label",t("Page ","书页 ")+(index+1))
    const picked=make("input")
    picked.type="checkbox"
    picked.checked=true
    select.prepend(picked)
    const type=make("label",t("Page type","书页类型"))
    const kind=make("select")
    kind.append(new Option(t("Plan","计划"),"plan"),new Option(t("Memory I recorded","我的回忆"),"memory"))
    if(p.kind==="example") kind.append(new Option(t("Example","示例"),"example"))
    if(p.kind==="notes") kind.append(new Option(t("Earlier notes","早期笔记"),"notes"))
    kind.value=p.kind||"plan"
    type.append(kind)
    const place=field(t("Place","地点"),p.place)
    const caption=field(t("Caption","题签"),p.caption,100)
    const story=field(t("Journal","游记"),p.story,3200,"area")
    const date=field(t("Date","日期"),p.visited,10,"date")
    const label=make("label",t("Illustration","插画"))
    const scene=make("select")
    for(const key of Object.keys(scenes)) scene.append(new Option(scenes[key][0],key))
    scene.value=p.scene
    label.append(scene)
    const pair=make("div",null,"pair")
    pair.append(date.label,label)
    row.append(select,type,place.label,caption.label,pair,story.label)
    dressEntry(row,scene)
    picked.onchange=()=>{for(const field of [kind,place.el,caption.el,date.el,scene,story.el]) field.disabled=!picked.checked}
    body.append(row)
    return {row,picked,kind,place,caption,story,date,scene}
  })
  const jump=foldGuide({make,btn,body,foot,entries})
  function handled() {
    if(input.source) {pending=pending.filter(entry=>entry!==input);badge()}
    if(input.delivery) clippings.finish(input.delivery)
  }
  if(input.delivery) foot.append(btn(t("Cancel","取消"),async()=>{
    if(dirty && !await confirmAction(t("Discard the clipping?","放弃摘录吗？"),t("Your changes will be lost. No page will be saved.","修改会丢失，不会保存任何书页。"))) return
    commit([receipt(input.delivery,"dismissed")],page.id,t("Clipping dismissed","已忽略摘录"),handled)
  },null,"danger"))
  else if(input.source) foot.append(btn(t("Dismiss","忽略"),async()=>{
    if(dirty && !await confirmAction(t("Discard edits?","放弃修改吗？"),t("Dismiss these pages without saving them?","放弃这些书页，不保存修改吗？"))) return
    pending.shift()
    badge()
    closeSheet()
  },null,"danger"))
  if(!input.delivery) foot.append(btn(t("Cancel","取消"),cancel))
  foot.append(btn(t("Save selected","保存所选"),()=>{
    const chosen=entries.filter(row=>row.picked.checked)
    if(!chosen.length) return warn(t("Check at least one page.","请至少勾选一页。"))
    if(!books.value && !title.el.value.trim()) {title.el.focus();return warn(t("Enter a journey title.","请输入旅程名称。"))}
    const invalid=chosen.find(row=>!row.date.el.validity.valid)
    if(invalid) {jump(invalid);invalid.date.el.focus();return warn(t("Choose a valid date or leave it blank.","请选择有效日期，或留空。"))}
    const blank=chosen.find(row=>!row.place.el.value.trim())
    if(blank) {jump(blank);blank.place.el.focus();return warn(t("Each selected page needs a place.","每张选中的书页都需要填写地点。"))}
    const journey=books.value || uid()
    const changes=books.value?[]:[addBook(journey,title.el.value.trim(),"",chosen[0].scene.value)]
    const last=db.pages.filter(p=>p.journey===journey).at(-1)?.position||0
    const first=uid()
    if(input.delivery) changes.push(receipt(input.delivery,"saved"))
    chosen.forEach(({place,caption,story,date,scene,kind},i)=>{
      changes.push(savePage({
        id:i?uid():first,journey,place:place.el.value.trim(),caption:caption.el.value.trim(),visited:date.el.value,
        kind:kind.value,source:input.domain||"",story:story.el.value.trim(),photos:[],favorite:0,scene:scene.value,position:last+i+1
      },false))
    })
    if(bytes(changes)>244000) return warn(t("These entries are too long for one save. Shorten the text or select fewer pages.","本次内容过长，请精简文字或减少所选页数。"))
    commit(changes,first,chosen.length===1?t("Page saved","书页已保存"):chosen.length+t(" pages saved"," 页已保存"),()=>{
      handled()
      if(page.kind==="plan") tuck(true)
    })
  },"check","primary"))
  body.oninput=event=>{ if(!event.target.closest(".split-rule,.fold-nav")) dirty=true }
}
function badge() {
  $("#pending").textContent=pending[0]?.delivery?t("Review browser clipping","核对网页摘录"):t("Review from Cove","核对 Cove 内容")
  $("#pending").hidden=!pending.length
  $("#pending").disabled=!permitted()
}
$("#pending").onclick=()=>review(pending[0])
function receive(ctx) {
  if(ctx.surface!=="panel") return
  clippings.receive(ctx)
  const start=pending.length===0
  const text=ctx.suggestedText?.text
  if(typeof text==="string" && text.trim() && text.length<=12000 && !seen.has("suggestion")) {
    seen.add("suggestion")
    pending.push({text,source:true})
  }
  const h=ctx.handoff
  if(h && !seen.has(h.id)) {
    seen.add(h.id)
    let items=h.snapshot?.items
    if(Array.isArray(items) && items.length) {
      if(h.text!==undefined) {
        try {
          const {index}=JSON.parse(h.text)
          if(!Number.isInteger(index) || !items[index]) throw Error("index")
          items=[items[index]]
        } catch { notify(t("This saved page could not be identified. Reopen the postcard.","无法识别这张书页，请重新打开明信片。"));return }
      }
      const pages=[]
      for(const item of items) {
        if(typeof item?.content!=="string" || !item.content.trim()) continue
        const [place,caption="",visited="",...lines]=item.content.split(/\r?\n/u)
        const match=/^Page type · (Plan|Memory|Example|Notes)$/.exec(lines[0])
        const kind=match?match[1].toLowerCase():"plan"
        if(match) lines.shift()
        const story=lines.join("\n")
        if(place.length>64 || caption.length>100 || story.length>3200) continue
        pages.push({place,kind,caption,visited,story,scene:plan(item.content)[0]?.scene || "shore"})
      }
      if(pages.length) pending.push({pages,source:true})
      else notify(t("The saved selection did not contain a readable page.","已保存的内容中没有可读取的书页。"))
    }
  }
  badge()
  if(start && pending.length && !sheet.open && permitted() && !busy) review(pending[0])
}

function renderAccess(ctx) {
  const message=ctx.phone && !ctx.connected?t("Disconnected · Editing paused","连接已断开 · 暂停编辑"):permitted()?"":t("Read only · Editing requires approval on your Mac","只读 · 编辑需在 Mac 上授权")
  $("#connection").textContent=message
  $("#connection").hidden=!message
  document.querySelectorAll("[data-write]").forEach(b=>b.hidden=!permitted())
  $("#inbox").hidden=ctx.surface!=="panel" || !permitted()
  $("#inbox").textContent=$("#inbox").hidden?"":t("Paste itinerary","粘贴行程")
  $("#expand").hidden=ctx.surface!=="panel" || !supports("ui.requestExpand")
}
function contextChange(ctx) {
  const reconnect=context?.phone && context.connected===false && ctx.connected===true
  context=ctx
  renderAccess(ctx)
  if(sheet.open && !permitted()) warn(t("Editing is paused. Check access on your Mac.","已暂停编辑，请在 Mac 上检查权限。"))
  if(reconnect) {
    if(sheet.open) { markChanged(true);warn(t("Reconnected. Close the editor and reload before saving.","已重新连接。请先关闭编辑页并重新载入，再保存。")) }
    else reload()
  }
  receive(ctx)
}
$("#inbox").onclick=paste
$("#refresh").onclick=()=>reload()
$("#expand").onclick=async()=>{
  try { const expanded=await cove.ui.requestExpand(); if(!expanded?.ok) notify(t("Could not expand the panel.","暂时无法展开侧栏。")) } catch { notify(t("Could not expand the panel.","暂时无法展开侧栏。")) }
}
async function records() {
  const recent=await db.recent()
  const limits=cove.actions.thumbnailLimits
  let left=Math.min(156000,limits?.totalURLBytes||0)
  const cache=new Map()
  if(left && limits.maxSide>=136) for(const row of recent) {
    try {
      if(left<1000) break
      const size=left>48000 && limits.maxSide>=420?420:136
      const key=row.scene+size
      if(!cache.has(key)) cache.set(key,await previewArt(row.scene,size))
      let url=cache.get(key)
      if(size===420 && (url.length>left || (url.length-23)*.75>=limits.maxBytes)) url=await previewArt(row.scene,136)
      if(url.length<=left && (url.length-23)*.75<limits.maxBytes && url.startsWith("data:image/webp;")) {
        row.item.thumbnail=url
        left-=url.length
      }
    } catch { /* Text records are sufficient on surfaces without canvas export. */ }
  }
  return recent.length?{items:recent.map(row=>row.item)}:{text:t("No saved pages fit this review.","没有符合条件的已存书页。")}
}
async function startup(){
  await cove.ready
  context=cove.ui.getContext()
  db=new Journal(cove.sql)
  if(!context.phone) await cove.sql.migrate(steps)
  clippings=new Clippings({
    sql:cove.sql,supports,ack:id=>cove.ui.acceptBrowserSelection(id),
    queue:input=>{
      pending.push(input)
      badge()
      if(pending.length===1 && !sheet.open && permitted() && !busy) review(input)
    },
    retry:message=>{
      $("#retryAck").hidden=!clippings.failed.size
      if(message) notify(message)
    }
  })
  $("#retryAck").onclick=async()=>{
    for(const id of [...clippings.failed]) await clippings.finish(id)
    if(!clippings.failed.size) notify(t("Browser receipt confirmed","已确认收到浏览器回执"))
  }
  await read()
  renderLanguage(db.head.locale)
  show(db.pages.find(p=>p.id===db.head.current) || db.pages[0])
  travel=station({
    db,root:$("#studio"),make,btn,tool,pic,path,editable:permitted,current:()=>page,
    commit:(changes,message,after)=>commit(changes,page.id,message,after),read:show,close:fitTag,
    notice:notify,prompts:openPassport,add:()=>editor(),
    record:p=>{show(p);editor({fromPlan:p})},
    makePlan:(stops,source)=>review({
      routeTitle:clip(t("My trip · ","我的旅程 · ","旅の予定 · ","내 여행 · ")+source.title,72),
      pages:stops.map(({place,scene})=>({place,scene,kind:"plan",caption:"",story:"",visited:""}))
    })
  })
  $("#returnBook").onclick=travel.leave
  $("#mapOpen").onclick=()=>travel.active()==="map"?travel.leave():travel.map()
  $("#visaOpen").onclick=()=>travel.active()==="passport"?travel.leave():travel.passport()
  if(!context.phone && cove.actions?.register) cove.actions.register("pages.list",records)
  $("#boot").hidden=true
  $("#desk").hidden=false
  contextChange(cove.ui.getContext())
  cove.ui.onContextChange(contextChange)
  window.addEventListener("focus",checkVersion)
  setInterval(()=>{if(!document.hidden && !stale) checkVersion()},30000)
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) checkVersion() })
}
startup().catch(()=>{
  $("#boot").hidden=false
  $("#boot").textContent=t("Paper Miles could not open. Check the connection and reopen this copy on your Mac.","无法打开 Paper Miles。请检查连接后在 Mac 上重试。")
})
