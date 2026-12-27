import {inventory} from "./catalog.js"
import {recipes} from "./recipes.js"
import {edges} from "./styles.js"
import {languageButton} from "./language.js"
import {languages} from "./locale.js"
import {setupChoices,updateChoice} from "./picker.js"
import {savedWords,excerpt as shortWords,complete} from "./words.js"
import {setLanguage,localizeStatic,t,zh,language} from "./locale.js"
import {openFolio,spread,marker,magnify} from "./folio.js"
import {notebook} from "./botanist.js"
import {bath} from "./bath.js"
import {fieldbook} from "./fieldbook.js"
import {printPNG} from "./png.js"
import {bound,clock,firstPair,fitWords,followSubjects,isExample,openPrint,formats,layer,resized,studio,subject,tones} from "./press.js"
import {decode,specimens,surface} from "./specimens.js"
import {archive,contextItems,discard,itemFor,recent,restore,steps,supports,thumbnail,writable} from "./records.js"

const $=id=>document.getElementById(id)
let press, ctx={}, db=false, pair=firstPair(), active=-1, compare=79
let incoming="", originalRecord, priorHandoff, received=false, timer, action=0, busy=false, browsing=false
const past=[], future=[]
const doc=()=>pair[0]
const selected=()=>doc().layers[active]
const bind=(key,fn)=>$(key).addEventListener("click",fn)

const translatePage=localizeStatic(document.body)
function translate(language){
  const defaults=pair.map(isExample)
  setLanguage(language)
  translatePage()
  syncLanguage()
  for(const [i,doc] of pair.entries()){
    if(defaults[i])doc.title=firstPair().find(p=>p.size===doc.size).title
    else followSubjects(doc)
  }
  updateChoice($("mode"),t("Photo process"))
  if(press){
    refresh(active)
    if(ctx.surface==="panel")panelActions()
  }
}
let preference=Promise.resolve()
const syncLanguage=languageButton($("language"),code=>{
  translate(code)
  const chosen=language
  preference=preference.then(async()=>{
    if(!db||!writable(ctx))throw Error("No preference store")
    await cove.sql.execute("INSERT INTO preferences (id,language) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET language=excluded.language",[chosen])
  }).catch(()=>say(t("Language changed for this session only. Reconnect to save it.")))
})
function panelActions(){
  $("quick").hidden=!!incoming||!$("web").hidden||ctx.surface!=="panel"||!!ctx.browserSelection
}
bind("quick",()=>lettering())
const book=fieldbook({
  $,element,button,row,show,close,say,lock,glass:doc,press:()=>press,addLayer,lettering,draft,
  canRead:()=>db&&(!ctx.phone||ctx.connected),
  canWrite:(item=doc())=>saveAllowed(item),
  load:item=>{
    commit()
    openPrint(pair,structuredClone(item))
    close()
    refresh()
  }
})
bind("book",book.open)

let leaveScene
function wireScenes(){
  const root=$("scene")
  let trigger
  function exit(){
    root.hidden=true
    root.replaceChildren()
    root.className=""
    root.removeAttribute("data-step")
    $("studio").hidden=false
    window.scrollTo(0,0)
    trigger.focus({preventScroll:true})
    if(active!==-1){highlight();$("move").focus({preventScroll:true})}
  }
  leaveScene=exit
  function load(item){
    commit()
    openPrint(pair,structuredClone(item))
    active=-1
    exit()
    refresh()
  }
  const args={el:element,button,press,root,load,exit,show,close,say,addLayer,glass:doc,proof,canWrite:()=>db&&writable(ctx)}
  function enter(id,name,run){
    bind(id,()=>{
      if(id==="wash"&&!doc().layers.length){openTray();say(t("Add a subject before developing."));return}
      select()
      trigger=$(id)
      $("studio").hidden=true
      root.hidden=false
      root.setAttribute("aria-label",t(name))
      window.scrollTo(0,0)
      run()
      root.querySelector("button")?.focus({preventScroll:true})
    })
  }
  enter("gather","Herbarium",notebook(args))
  enter("wash","Wash tray",bath(args))
}

function say(message,delay=3500) {
  clearTimeout(timer)
  const target=$("box").open ? $("notice") : $("toast")
  target.textContent=message
  if(delay)timer=setTimeout(()=>target.textContent="",delay)
}
function element(tag,text,style) {
  const node=document.createElement(tag)
  if(text!==undefined)node.textContent=text
  if(style)node.className=style
  return node
}
function button(label,fn,style) {
  const b=element("button",label,style)
  b.type="button"
  b.onclick=fn
  return b
}
function row(...nodes){
  const box=element("div","","row")
  box.append(...nodes)
  return box
}
function show(title,kind="study") {
  openFolio(kind)
  browsing=false
  action++
  $("heading").textContent=title
  $("content").replaceChildren()
  $("notice").textContent=""
  $("toast").textContent=""
  if(!$("box").open)$("box").showModal()
  else $("close").focus({preventScroll:true})
  $("box").scrollTop=0
  return $("content")
}
function close(){ if(!busy)$("box").close() }
bind("close",close)
$("box").addEventListener("cancel",e=>{if(busy)e.preventDefault()})
$("box").addEventListener("close",()=>{browsing=false;action++;$("content").replaceChildren()})
function lock(on) {
  busy=on
  $("studio").inert=on
  $("box").inert=on
}
function commit(){
  past.push(structuredClone(pair))
  if(past.length>40)past.shift()
  future.length=0
  $("undo").disabled=false
  $("redo").disabled=true
}
function releaseMedia(){
  const ids=new Set()
  for(const design of book.keepPhotos())for(const l of design.layers)if(l.asset)ids.add(l.asset)
  for(const group of [pair,...past,...future]) for(const d of group)for(const l of d.layers) if(l.asset)ids.add(l.asset)
  for(const id of press.photos.keys())if(!ids.has(id))press.photos.delete(id)
}
function history(source,target) {
  if(!source.length)return
  target.push(pair)
  pair=source.pop()
  refresh()
}
function paint(id,canvas) {
  const c=$(id)
  c.width=canvas.width;c.height=canvas.height
  c.getContext("2d").drawImage(canvas,0,0)
}
function split(at){
  compare=bound(at,0,100)
  $("paper").style.setProperty("--at",compare+"%")
  $("compare").value=compare
  $("compare").setAttribute("aria-valuetext",Math.round(compare)+t("% rinsed"))
}
function refresh(index=-1) {
  const {w,h,name:stock}=formats[doc().size]
  const name=t(stock)
  const fit=w/h<1.1
  $("paper").style.width=fit?"auto":"100%"
  $("paper").style.height=fit?"100%":"auto"
  $("paper").style.aspectRatio=w+"/"+h
  $("paperName").textContent=name
  $("book").classList.toggle("studying",!!doc().study)
  $("plate").dataset.format=doc().size
  $("format").setAttribute("aria-label",t("Paper size, ")+name)
  const same=pair[1].size===doc().size
  $("otherName").textContent=same?(isExample(pair[1])?t("Example"):t("Other print")):t(formats[pair[1].size].name)
  $("other").setAttribute("aria-label",t("Switch to ")+$("otherName").textContent+(same?" · "+pair[1].title:""))
  $("other").title=t("Switch to companion design · ")+pair[1].title
  const tag=pair[1].size==="bookmark"
  $("other").querySelector(".preview").classList.toggle("alt",!tag)
  $("other").querySelector(".cord").hidden=!tag
  $("mini").style.aspectRatio="auto"
  paint("mini",press.rinse(pair[1],860))
  $("undo").disabled=!past.length
  $("redo").disabled=!future.length
  $("sun").value=doc().time
  split(compare)
  select(index)
  render()
}
function testBookmarks(){
  for (const [id,paper,delta] of [["shorter","light",-135],["longer","dark",135]]){
    const time=bound(doc().time+delta,30,750)
    const sample=$(id)
    sample.hidden=doc().size!=="bookmark" || time===doc().time
    if(sample.hidden)continue
    paint(paper,press.rinse({...doc(),time},410))
    sample.querySelector("span").textContent=clock(time)
    sample.setAttribute("aria-label",t("Use exposure ")+clock(time))
    sample.title=t("Try this exposure")
    sample.onclick=()=>{commit();doc().time=time;$("sun").value=time;render(true)}
  }
}
function render(blueOnly=false,small=false){
  const limit=small?860:1350
  if(!small)testBookmarks()
  $("time").value=clock(doc().time)
  $("sun").setAttribute("aria-valuetext",clock(doc().time))
  if(!blueOnly)paint("raw",press.before(doc(),limit))
  paint("blue",press.rinse(doc(),limit))
  highlight()
}
let frame
function schedule(blueOnly=false) {
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>render(blueOnly,true))
}
function select(i=-1){
  active=i
  const l=selected()
  $("inspector").hidden=!l
  $("controls").hidden=!!l
  highlight()
  if(!l)return
  $("layerName").textContent=t(subject(l))
  $("photoTools").hidden=l.key!=="photo"
  $("cutout").hidden=!supports("local.cutout")
  $("editText").hidden=l.key!=="type"
  $("reserve").hidden=l.key!=="type"
  $("reserve").setAttribute("aria-pressed",Boolean(l.reserve))
  $("front").disabled=i===doc().layers.length-1
  $("move").focus({preventScroll:true})
}
function highlight(){
  const l=selected(), outline=$("outline")
  outline.hidden=!l
  if(!l)return
  const {w,h}=formats[doc().size]
  const img=press.source(l,true)
  const height=l.w*w/h*img.height/img.width
  const full=l.w>=1 || height>=1
  const visibleWidth=Math.min(l.w,.99), visibleHeight=Math.min(height,.99)
  Object.assign(outline.style,{
    width:visibleWidth*100+"%",height:visibleHeight*100+"%",
    left:(bound(l.x,0,1)-visibleWidth/2)*100+"%",
    top:(bound(l.y,0,1)-visibleHeight/2)*100+"%",
    transform:"rotate("+l.angle+"deg)"
  })
  if(full)outline.hidden=true
  $("factor").value=Math.round(l.w*100)+"%"
  $("scale").value=Math.round(l.w*100)
  $("degrees").value=Math.round(l.angle)+"°"
  $("angle").value=l.angle
  if(l.key==="photo"){
    $("mode").value=l.mode
    updateChoice($("mode"),t("Photo process"))
    $("contrastRow").hidden=l.mode==="silhouette"
    $("contrast").value=l.contrast
    $("contrastName").textContent=l.mode==="stencil"?t("Threshold"):t("Contrast")
    $("gain").value=l.mode==="stencil"?Math.round(l.contrast/2)+"%":l.contrast+"%"
  }
}
function edit(fn){
  if(!selected())return
  commit()
  fn(selected())
  render()
}
function addLayer(l){
  if(doc().layers.length>=18){say(t("This sheet has 18 layers. Remove one to add another."));return false}
  commit()
  doc().layers.push(l)
  followSubjects(doc())
  close()
  select(doc().layers.length-1)
  render()
  return true
}
bind("undo",()=>history(past,future))
bind("redo",()=>history(future,past))
bind("done",()=>{select();$("move").focus({preventScroll:true})})
bind("other",()=>{
  commit()
  pair.reverse()
  // A panel can request the companion before the renderer has decoded all negatives.
  // The first refresh in start() will paint the selected paper in that case.
  if(!press)return
  refresh()
  say(t("On the glass · ")+doc().title,2000)
})
bind("flip",()=>edit(l=>l.flip=!l.flip))
bind("center",()=>edit(l=>{l.x=.5;l.y=.5}))
bind("duplicate",()=>{const l=selected();addLayer({...l,x:Math.min(l.x+.046,.94),y:Math.min(l.y+.04,.94)})})
bind("front",()=>{commit();doc().layers.push(doc().layers.splice(active,1)[0]);refresh(doc().layers.length-1)})
bind("remove",()=>{commit();doc().layers.splice(active,1);followSubjects(doc());refresh()})
bind("editText",()=>lettering(selected()))
bind("reserve",()=>edit(l=>{l.reserve=!l.reserve;$("reserve").setAttribute("aria-pressed",l.reserve)}))
$("mode").onchange=e=>edit(l=>l.mode=e.target.value)
function fitPhoto(l,fill=false){
  const img=press.source(l,true),{w,h}=formats[doc().size]
  l.x=.5;l.y=.5;l.angle=0
  l.w=bound((fill?Math.max:Math.min)(1,h/w*img.width/img.height),.04,6)
}
for(const id of ["fill","fit"]) bind(id,()=>edit(l=>fitPhoto(l,id==="fill")))
for(const id of ["sun","scale","angle","contrast"]) {
  let changing=false
  $(id).oninput=e=>{
    if(!changing)commit()
    changing=true
    const n=Number(e.target.value)
    if(id==="sun")doc().time=n
    else if(id==="scale")selected().w=n/100
    else selected()[id]=n
    schedule(id==="sun")
  }
  $(id).onchange=()=>{changing=false;cancelAnimationFrame(frame);render()}
}
function point(e) {
  const b=$("paper").getBoundingClientRect()
  return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
}
$("compare").oninput=e=>split(+e.target.value)
$("compare").onpointerdown=e=>{
  e.preventDefault()
  if(!e.isPrimary)return
  e.target.setPointerCapture(e.pointerId)
  e.target.focus({preventScroll:true})
}
$("compare").onpointermove=e=>{
  if(e.target.hasPointerCapture(e.pointerId))split(point(e)[0]*100)
}
let drag
$("move").onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0)return
  const [x,y]=point(e)
  const i=press.hit(doc(),x,y)
  if(i!==-1)select(i)
  if(!selected())return
  drag={x,y,x0:selected().x,y0:selected().y,started:false}
  e.currentTarget.setPointerCapture(e.pointerId)
}
$("move").onpointermove=e=>{
  if(!e.isPrimary || !drag||!selected())return
  const [x,y]=point(e)
  if(!drag.started){
    if(Math.hypot(x-drag.x,y-drag.y)<.004)return
    commit()
    drag.started=true
  }
  selected().x=bound(drag.x0+x-drag.x,0,1)
  selected().y=bound(drag.y0+y-drag.y,0,1)
  schedule()
}
$("move").onlostpointercapture=()=>{
  if(drag?.started){cancelAnimationFrame(frame);render()}
  drag=null
}
document.addEventListener("keydown",e=>{
  if($("box").open||busy||!press)return
  if(!$("scene").hidden){if(e.key==="Escape")leaveScene();return}
  if(e.key==="Escape"){select();return}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="z"){
    e.preventDefault()
    e.shiftKey?history(future,past):history(past,future)
    return
  }
  if(e.target!==$("move"))return
  if(e.key==="Enter"||e.key===" "){
    e.preventDefault()
    if(!doc().layers.length)openTray()
    else select(active<1?doc().layers.length-1:active-1)
    return
  }
  if(!selected())return
  const d=e.shiftKey?.04:.005
  const commands={
    ArrowLeft:l=>l.x=bound(l.x-d,0,1), ArrowRight:l=>l.x=bound(l.x+d,0,1),
    ArrowUp:l=>l.y=bound(l.y-d,0,1),ArrowDown:l=>l.y=bound(l.y+d,0,1),
    "+":l=>l.w=bound(l.w+.04,.04,6),"=":l=>l.w=bound(l.w+.04,.04,6),
    "-":l=>l.w=bound(l.w-.04,.04,6),
    "[":l=>l.angle=bound(l.angle-5,-180,180),"]":l=>l.angle=bound(l.angle+5,-180,180)
  }
  if(Object.hasOwn(commands,e.key)){e.preventDefault();edit(commands[e.key])}
  if(e.key==="Delete"||e.key==="Backspace"){e.preventDefault();$("remove").click()}
})
function openSizes(){
  const view=show(t("Paper size"),"cut")
  view.append(element("p",t("Refit the design on the glass. You can reposition any layer after cutting.")))
  const grid=element("div","","choices")
  for(const [key,{name,w,h}] of Object.entries(formats)) {
    const next=resized(doc(),key)
    const b=button("",()=>{commit();pair[0]=next;close();refresh()})
    b.setAttribute("aria-pressed",key===doc().size)
    b.append(press.rinse(next,270),element("span",t(name)),element("small",w+" × "+h))
    grid.append(b)
  }
  view.append(grid,element("p",t("Sizes in pixels. Use a bookmark cut for a 1 ∶ 4 strip.")))
}
bind("format",openSizes)
function openLayers(){
  const view=show(t("Layers"),"layers")
  const grid=element("div","","grid")
  for(let i=doc().layers.length-1;i>=0;i--){
    const l=doc().layers[i],img=press.source(l,true)
    const k=194/Math.max(img.width,img.height)
    const c=surface(Math.max(img.width*k,1),Math.max(img.height*k,1))
    c.drawImage(img,0,0,c.canvas.width,c.canvas.height)
    const b=button("",()=>{close();select(i)})
    b.append(c.canvas,element("span",t(subject(l))))
    grid.append(b)
  }
  view.append(element("p",doc().layers.length?t("Choose a layer to move, resize or remove. The top layer comes first."):t("Ready for a specimen.")),grid,
    row(button(t("Add to print"),openTray,"primary"),button(t("Clear sheet"),()=>{commit();doc().layers=[];doc().autoTitle=true;followSubjects(doc());close();refresh()}),
    button(t("Restore example"),()=>{commit();pair[0]=firstPair()[doc().size==="bookmark"?1:0];close();refresh()})))
}
bind("layers",openLayers)
function openTray(){
  const view=show(t("Specimen drawer"),"drawer")
  const tools=row(button(t("Choose photo"),()=>$("file").click(),"primary"),button(t("Lettering"),()=>lettering()),button(t("Compose"),()=>book.compose()))
  if(supports("camera.capture"))tools.append(button(t("Camera"),capture))
  if(supports("local.cutout"))tools.append(button(t("Cove cutout"),()=>cutout()))
  view.append(tools,element("p",t("Add a layer to the glass, then drag it into place.")),element("h3",t("Pressed plants")))
  inventory({el:element,btn:button,view,press,select:key=>{
    const img=press.plants[key],{w,h}=formats[doc().size]
    addLayer(layer(key,.5,.5,Math.min(.87,.81*h/w*img.width/img.height)))
  }})
}
bind("add",openTray)
function recipeBook(){
  if(!doc().layers.length){openTray();say(t("Add a subject before rinsing."));return}
  recipes({el:element,btn:button,show,press,original:doc(),row,apply:print=>{
    commit()
    Object.assign(doc(),{time:print.time,toner:print.toner,frame:print.frame})
    close();refresh()
    say(t("Recipe applied. Undo restores the previous print."))
  }})
}
bind("test",()=>{
  const view=show(t("Exposure test strip"),"test")
  view.append(element("p",t("Pick a proof to change exposure. Shorter times preserve pale details. Longer times deepen the blue.")))
  const grid=element("div","","choices")
  const start=bound(doc().time-240,30,270)
  const times=[start,start+120,start+240,start+360,start+480]
  const nearest=times.reduce((a,b)=>Math.abs(doc().time-a)<Math.abs(doc().time-b)?a:b)
  for(const time of times.map(n=>n===nearest?doc().time:n)) {
    const b=button("",()=>{commit();doc().time=time;close();refresh()})
    b.setAttribute("aria-pressed",time===doc().time)
    b.append(press.rinse({...doc(),time},360),element("span",clock(time)))
    grid.append(b)
  }
  view.append(grid,row(button(t("Print recipes"),recipeBook,"primary")))
})
bind("help",()=>{
  const view=show(t("Using the press"),"guide")
  view.append(row(button(t("Fieldbook"),book.open,"primary"),button(t("Make a bookmark set"),book.sets)))
  for(const [title,text] of [
    [t("Gather"),t("Eleven walks, six plants each. Mount a full walk to unlock its plate. Pick up to three stems across walks to build a bouquet.")],
    [t("Wash"),t("Use Test strip to try a print recipe or change the border. Wash the paper and choose one of eight finishes on the drying line.")],
    [t("Explore the fieldbook"),t("Choose a seasonal recipe or try today’s study. Each print you save adds its plant stamps to the Album. In Sets, combine three designs on one sheet. Compose turns an idea into local sketches or a reviewed Cove proposal.")],
    [t("Print a passage"),t("In Ask Cove, send selected text to Sunprint and choose Review selection. Highlight the part you want, then keep it for lettering or as an idea. Find it later under Compose.")],
    [t("Arrange"),t("Drag a plant or add one with +. Tap Layers for overlapping stems or a clean sheet. Choose photo accepts PNG, JPEG and WebP. Fit or fill a photo, invert it or isolate dark shapes.")],
    [t("Compare"),t("Slide the metal bar to see the pressed specimens and their rinsed impression. Exposure is a digital simulation. Test strip compares five times.")],
    [t("Make a pair"),t("Tap the smaller print to swap two independent designs. The paper menu resizes the design on the glass. Rinse each one separately to save it.")],
    [t("Keep a print"),t("Rinse opens a full proof. Save print keeps an editable copy in this App, including imported photo layers. Export PNG makes a separate finished image. Save before closing the App.")],
    [t("Keyboard"),t("Focus the print. Enter cycles the layers. Arrows move the selection, Shift increases the step, + and − scale it, and [ or ] rotates it. Escape finishes. Use ⌘ Z or Ctrl Z to undo.")]
  ])view.append(element("h3",title),element("p",text))
})

function lettering(original, suggestion, source="Chat", record=null) {
  const desk=show(original?t("Edit lettering"):t("Lettering"),"lettering")
  const sample=element("div","","proof")
  const {card:view}=spread(desk,sample,t("Impression   /   ")+t(formats[doc().size].name))
  if(suggestion)view.append(element("p",t(source)+t(" · Review this excerpt before placing it.")))
  const words=element("textarea")
  words.rows=3
  words.maxLength=384
  words.dir="auto"
  words.placeholder=t("Held in the light")
  words.setAttribute("aria-label",t("Inscription"))
  words.value=original?.text||shortWords(suggestion||"")
  const family=element("select")
  family.setAttribute("aria-label",t("Lettering style"))
  for(const [key,label] of [["roman",t("Roman")],["italic",t("Italic")],["sans",t("Sans serif")]])family.add(new Option(label,key))
  family.value=original?.font||"italic"
  const count=element("small","","counter")
  const position=element("div","","bank")
  const styles=element("div","","bank type-bank")
  const placement=[[t("Top"),.13],[t("Middle"),.5],[t("Foot"),.86]]
  let y=original?.y??.86
  const preview=()=>{
    const l=original?{...original}:layer("type",.5,.86,doc().size==="bookmark"?.81:.57)
    l.y=y
    l.wrap=true
    l.text=shortWords(words.value.trim())
    const length=Array.from(words.value.trim()).length
    count.textContent=length+" / 96   ·   "+words.value.trim().split("\n").length+t(" / 3 lines")
    const exceeds=l.text!==words.value.trim()
    count.classList.toggle("warning",exceeds)
    words.setAttribute("aria-invalid",exceeds)
    for(const b of styles.children)b.setAttribute("aria-pressed",family.value===b.dataset.font)
    for(const b of position.children)b.setAttribute("aria-pressed",y===Number(b.dataset.y))
    l.font=family.value
    if(!original)l.reserve=true
    if(l.text&&(!original||l.text!==original.text||l.font!==original.font||l.y!==original.y)){
      fitWords(l,doc().size,press.source(l))
    }
    sample.replaceChildren(press.rinse({...doc(),layers:[...doc().layers.filter(item=>item!==original),...(l.text?[l]:[])]},720))
    return l
  }
  for(const option of family.options){
    const b=button(option.text,()=>{family.value=option.value;preview()})
    b.dataset.font=option.value
    styles.append(b)
  }
  for(const [name,value] of placement){
    const b=button(name,()=>{y=value;preview()})
    b.dataset.y=value
    position.append(b)
  }
  family.hidden=true
  words.oninput=family.onchange=preview
  preview()
  const place=button(original?t("Update lettering"):t("Place on print"),()=>{
    if(!words.value.trim())return say(t("Enter a line to print."))
    const l=preview()
    if(l.text!==words.value.trim())return say(t("Keep it to three lines and 96 characters."))
    if(original){edit(item=>Object.assign(item,l));close();select(active)}
    else if(!addLayer(l))return
    if(suggestion&&source==="Chat"){incoming="";$("incoming").hidden=true}
  },"primary")
  const tools=row(place,button(t("Compose from words"),()=>book.compose(words.value)))
  if(record&&db)tools.append(button(t("Try on saved print"),async()=>{
    if(!words.value.trim()||shortWords(words.value.trim())!==words.value.trim())return say(t("Enter up to three short lines."))
    lock(true)
    try{
      const rows=await cove.sql.query("SELECT layout,proof FROM prints WHERE title=? ORDER BY id DESC LIMIT 4",[record.label])
      const matches=rows.filter(row=>Object.keys(languages).some(locale=>itemFor(JSON.parse(row.layout),record.label,locale).content===record.content)&&
        (!record.thumbnail||row.proof===record.thumbnail))
      if(matches.length!==1)return say(t("No unique match in recent prints with this title. Open the print in Prints first."))
      const saved=await restore(matches[0].layout,press.photos)
      const previous=saved.layers.find(l=>l.key==="type")
      if(!previous&&saved.layers.length>=18)return say(t("This print already has 18 layers."))
      if(previous)Object.assign(previous,{text:words.value.trim(),wrap:true,font:family.value})
      else saved.layers.push({...preview(),w:saved.size==="bookmark"?.8:.54,reserve:true})
      const changed=previous||saved.layers.at(-1)
      fitWords(changed,saved.size,press.source(changed))
      const panel=show(t("Review saved layout"))
      const proof=element("div","","proof")
      proof.append(press.rinse(saved,730))
      panel.append(proof,element("p",t("Edit a copy of “")+saved.title+t("”. The original print and the saved Chat card stay unchanged.")),
        row(button(t("Edit on glass"),()=>{
          commit();openPrint(pair,saved);refresh();close()
          incoming="";originalRecord=null;$("incoming").hidden=true
        },"primary"),button(t("Back to wording"),()=>lettering(null,words.value,source,record))))
    }catch{say(t("Could not open the saved layout. Your current design is unchanged."))}
    finally{lock(false)}
  }))
  if(supports("chat.addToDraft"))tools.append(button(t("Ask Chat for words"),()=>{
    const previous=Array.from(desk.childNodes)
    draft(true,doc(),"",()=>{
      show(original?t("Edit lettering"):t("Lettering"),"lettering").append(...previous)
      words.focus()
    })
  }))
  const examples=element("div","","gifts")
  const phrases=["For your next chapter","A little light to keep","From my garden","Keep your place","A page of summer","Meet me in the shade","A note for you","One more chapter","To the next spring","Last light on the lake"]
  let sampleIndex=0,backup
  const resetText=button(t("Reset words"),()=>{
    words.value=backup
    backup=undefined
    resetText.hidden=true
    preview()
    words.focus()
  })
  resetText.hidden=true
  examples.append(button(t("Choose an inscription"),()=>{
    if(backup===undefined)backup=words.value
    words.value=t(phrases[sampleIndex++%phrases.length])
    resetText.hidden=false
    preview()
  }),resetText)
  view.append(marker(t("Set the inscription")),words,count,examples,marker(t("Type specimen")),family,styles,marker(t("Position on paper")),position,tools)
  if(suggestion && suggestion!==words.value)view.append(element("p",t("Only the first three lines or 96 characters are shown. Edit this excerpt freely.")))
  words.focus()
}
bind("type",()=>lettering())
bind("incoming",()=>{if(originalRecord||!book.reviewAnswer(incoming))lettering(null,incoming,"Chat",originalRecord)})
function draft(request,print=doc(),prompt="",resume=null,backName=t("Back to lettering"),present=null){
  const view=show(t("Review Chat draft"),"draft")
  const text=element("textarea")
  text.setAttribute("aria-label",t("Draft text"))
  text.rows=6
  text.dir="auto"
  text.maxLength=6000
  const subjects=(print?.layers||[]).filter(l=>l.key!=="type").map(l=>t(subject(l))).join(", ")
  text.value=prompt?prompt:request&&language==="ja"?"この青写真（"+t(formats[print.size].name)+" "+subjects+"）に添える短い詩を、1 行ずつ 3 案考えてください。":request&&language==="ko"?"이 청사진("+t(formats[print.size].name)+" "+subjects+")에 어울리는 짧은 시구 세 개를 한 줄씩 제안해 주세요.":request&&zh()?"请为这幅"+t(formats[print.size].name)+"蓝晒拟三句诗意题字"+(subjects?"，画面中有"+print.layers.filter(l=>l.key!=="type").map(l=>t(subject(l))).join("、"):"")+"。每句一行，尽量不超过八个字。":request?"Suggest three short, poetic inscriptions for a cyanotype "+t(formats[print.size].name).toLowerCase()+
    (subjects?" featuring "+subjects:"")+". Give each one a single line, under eight words.":itemFor(print,print.title).content
  const add=button(t("Add to Chat draft"),async()=>{
    if(!text.value.trim()){
      if(present)text.closest("details").open=true
      text.focus()
      return say(t("The draft is empty."))
    }
    lock(true)
    try{
      const {ok}=await cove.chat.addToDraft(text.value)
      if(!ok)throw Error()
      lock(false);close();say(t("Added to your Chat draft. Review it there before sending."))
    }catch{say(t("Could not add to the draft. Reopen from the intended Chat or check access."))}
    finally{lock(false)}
  },"primary")
  const tools=row(add)
  if(resume)tools.append(button(backName,resume))
  if(present)return present(view,text,tools)
  view.append(marker(t("To   /   Cove Chat")),element("p",t("Only the text below goes to the composer. Photos stay in Sunprint. Nothing sends automatically.")),text,tools)
}

let serial=0
async function photo(dataUrl,replace=false,cut=false){
  const image=await decode(dataUrl)
  if(!image.width||!image.height||image.width*image.height>50000000)throw Error()
  const k=Math.min(1,2400/Math.max(image.width,image.height))
  const c=surface(Math.max(1,k*image.width),Math.max(1,k*image.height))
  c.imageSmoothingQuality="high"
  c.drawImage(image,0,0,c.canvas.width,c.canvas.height)
  const data=c.canvas.toDataURL(cut||!dataUrl.startsWith("data:image/jpeg")?"image/png":"image/jpeg",.95)
  const asset="import-"+(++serial)
  press.photos.set(asset,{img:c.canvas,dataUrl:data})
  const details={asset,mode:cut?"silhouette":"positive",contrast:100}
  if(replace){edit(l=>Object.assign(l,details));select(active)}
  else{
    const l={...layer("photo"),...details}
    fitPhoto(l)
    if(!doc().layers.length){lock(false);addLayer(l);return}
    const desk=show(t("Place photograph"),"photo")
    const picture=element("div","","proof")
    const trial={...doc(),layers:[l]}
    const {card:view,label}=spread(desk,picture,"")
    const methods=element("div","","process-samples")
    const composition=element("div","","bank")
    let overlap=false
    function revise(){
      const document=overlap?{...trial,layers:[...doc().layers,l]}:trial
      picture.replaceChildren(press.rinse(document,730))
      label.textContent=image.width+" × "+image.height+" px   /   "+(overlap?t("Over the current print"):t("New negative"))
      for(const opt of methods.children)opt.setAttribute("aria-pressed",opt.dataset.mode===l.mode)
      for(const [i,b] of Array.from(composition.children).entries())b.setAttribute("aria-pressed",i===Number(overlap))
    }
    for(const [name,mode] of [[t("Tonal"),"positive"],[t("Negative"),"negative"],[t("Stencil"),"stencil"],[t("Solid"),"silhouette"]]){
      const b=button("",()=>{l.mode=mode;revise()})
      b.dataset.mode=mode
      b.append(press.rinse({...trial,layers:[{...l,mode}]},180),element("span",t(name)))
      methods.append(b)
    }
    composition.append(button(t("Alone"),()=>{overlap=false;revise()}),button(t("Over glass"),()=>{overlap=true;revise()}))
    revise()
    const alone=button(t("Start new print"),()=>{
      commit()
      pair[0]={...trial,title:t("Photo study"),autoTitle:true}
      close()
      refresh(0)
      say(t("Photo on the glass. Undo returns to your previous design."))
    },"primary")
    const add=button(t("Layer on print"),()=>addLayer(l))
    view.append(marker(t("Choose a process")),methods,marker(t("Preview placement")),composition,element("p",t("Try the image alone or over the glass. Your companion print stays untouched.")),row(alone,add))
  }
}
async function receivePhoto(run,cut=false,replace=false){
  lock(true)
  try{
    const url=await run()
    if(url){await photo(url,replace,cut);lock(false);if(replace)select(active)}
  }catch{
    say(cut?t("Cutout unavailable. Try a smaller photo or choose a photo and use Stencil."):t("Could not open the image. Try a JPEG, PNG or WebP under 24 MB and 50 megapixels."))
  }finally{lock(false)}
}
$("file").onchange=e=>{
  const f=e.target.files[0]
  if(!f)return
  e.target.value=""
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>24*1024*1024)return say(t("Choose a JPEG, PNG or WebP under 24 MB."))
  receivePhoto(()=>new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=reject
    reader.readAsDataURL(f)
  }))
}
function capture(){
  receivePhoto(async()=>{
    try{
      const result=await cove.camera.capture(ctx.phone&&!ctx.cameraLooks?{count:1}:{count:1,highResolution:true})
      return result?.photos[0]?.dataUrl
    }catch{say(t("Camera unavailable. Check access or choose a photo."))}
  })
}
function cutout(l){
  receivePhoto(async()=>{
    const source=l?press.photos.get(l.asset):null
    let image=source?.dataUrl
    if(image?.length>5450000){
      const c=surface(source.img.width,source.img.height)
      c.drawImage(source.img,0,0)
      image=c.canvas.toDataURL("image/jpeg",.86)
    }
    const result=await cove.local.cutout(image?{image}:{})
    return result?.dataUrl
  },true,!!l)
}
bind("cutout",()=>cutout(selected()))

function saveAllowed(print){
  return db && writable(ctx) && (!print.layers.some(l=>l.key==="photo") || supports("media.put")&&supports("media.get"))
}
function proof(saved=null,returnToLibrary=null){
  if(!saved&&!doc().layers.length){openTray();say(t("Add a subject before rinsing."));return}
  const desk=show(saved?t("Archived print"):t("Rinsed print"),"proof")
  const print=structuredClone(saved||doc())
  const wrap=element("div","","proof")
  const raw=press.before(print), final=press.rinse(print)
  wrap.append(raw,final)
  const range=element("input")
  range.type="range";range.value="100";range.setAttribute("aria-label",t("Compare before and after"))
  const facts=formats[print.size]
  const {card:view,board}=spread(desk,wrap,t(facts.name)+"   /   "+(t(tones[print.toner]?.name)||t("Prussian blue")))
  const marks=element("dl","","facts")
  for(const [name,value] of [[t("Stock"),t(facts.name)],[t("Resolution"),facts.w+" × "+facts.h+" px"],[t("Density"),facts.dpi+" ppi"],[t("Exposure"),clock(print.time)],[t("Finish"),t(tones[print.toner]?.name)||t("Prussian blue")]]){
    marks.append(element("dt",name),element("dd",value))
  }
  if(print.frame&&print.frame!=="plain")marks.append(element("dt",t("Border")),element("dd",t(edges[print.frame])))
  view.append(marker(t("Printing record")),marks)
  const study=book.studyStatus(print)
  if(study)view.append(element("p",study,"study-check"))
  const compareRow=element("div","","line")
  compareRow.append(element("small",t("Before")),range,element("small",t("Rinsed")))
  board.append(compareRow)
  let wash
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    wash=final.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:950,easing:"ease-out"})
  }
  range.oninput=()=>{wash?.cancel();wrap.style.setProperty("--cover",(100-range.value)+"%")}
  const label=element("label",t("Print title"))
  const title=element("input")
  title.type="text"; title.maxLength=64;title.value=print.title;title.dir="auto"
  const titleBefore=doc().title,autoBefore=doc().autoTitle
  const cancelTitle=()=>{
    if(!saved&&!title.disabled&&title.isConnected&&!busy){
      doc().title=titleBefore
      doc().autoTitle=autoBefore
    }
  }
  // Treat the close button like Escape. Internal transitions can still call close() directly.
  const dismissal=new AbortController()
  $("box").addEventListener("cancel",cancelTitle,{signal:dismissal.signal})
  $("close").addEventListener("click",cancelTitle,{capture:true,signal:dismissal.signal})
  $("box").addEventListener("close",()=>dismissal.abort(),{once:true})
  title.oninput=()=>{
    if(saved)return
    print.title=doc().title=title.value.trim()||t("Untitled")
    print.autoTitle=doc().autoTitle=false
  }
  label.append(title)
  const save=button(t("Save print"),async()=>{
    if(!saveAllowed(print))return say(t("Saving needs an editable connection and photo access for imported images."))
    lock(true)
    try{
      say(t("Saving editable print…"),0)
      await archive(print,thumbnail(press.rinse(print,320)),press.photos)
      doc().title=print.title
      save.disabled=true;save.textContent=t("Saved")
      title.disabled=true
      view.classList.add("sealed")
      say(study?.startsWith(t("Study complete"))?t("Daily study recorded in the Fieldbook."):t("Saved to Prints. The Album now includes these specimens."))
    }catch{say(t("Save interrupted. Check Prints and available space before retrying."))}
    finally{lock(false)}
  },"primary")
  const png=button(t("Export PNG"),async()=>{
    lock(true)
    try{
      say(t("Preparing full-resolution PNG…"),0)
      const dataUrl=await printPNG(press.rinse(print,Infinity),facts)
      const name="Sunprint-"+print.size+"-"+clock(print.time).replace(":","")+".png"
      const result=await cove.media.export({dataUrl,name})
      say(result.downloaded?t("PNG export started."):t("Export canceled."))
    }catch{say(t("Export unavailable. Check file saving access in Cove."))}
    finally{lock(false)}
  })
  const tools=row()
  if(saved){
    title.readOnly=true
    view.classList.add("sealed")
    tools.append(button(t("Back to prints"),returnToLibrary,"primary"))
  }else if(saveAllowed(print))tools.append(save)
  else view.append(element("p",t("Saving requires an editable Cove copy and a connection to the Mac.")))
  const openPNG=button(t("Open PNG"),async()=>{
    lock(true)
    say(t("Preparing full-resolution PNG…"),0)
    const image=element("img")
    image.alt=print.title+" · "+facts.w+" × "+facts.h+" px"
    try{image.src=await printPNG(press.rinse(print,Infinity),facts);await image.decode()}
    catch{say(t("Could not render the full PNG. Close other views and try again."));return}
    finally{lock(false)}
    const previous=Array.from(desk.childNodes)
    const art=show(t("Full-resolution PNG"),"export")
    const paper=element("div","","proof")
    paper.append(image)
    const {card:preview}=spread(art,paper,t("Finished artwork   /   PNG"))
    const zoom=magnify(paper,button)
    preview.append(marker(print.title),element("p",facts.w+" × "+facts.h+" px · "+facts.dpi+" ppi · "+facts.w/facts.dpi+" × "+facts.h/facts.dpi+t(" in"),"facts"),
      element("p",t("Right-click or touch and hold the image to save it where your browser allows.")))
    const back=button(t("Back to proof"),()=>{show(saved?t("Archived print"):t("Rinsed print"),"proof").append(...previous)})
    preview.append(row(zoom,back))
  })
  if(supports("media.export"))tools.append(png)
  tools.append(openPNG)
  if(!saved)tools.append(button(t("Print recipes"),recipeBook))
  if(!saved&&print.size==="bookmark")tools.append(button(t("Make a set"),book.sets))
  if(supports("chat.addToDraft"))tools.append(button(t("Chat draft"),()=>{
    const previous=Array.from(desk.childNodes)
    draft(false,print,"",()=>show(saved?t("Archived print"):t("Rinsed print"),"proof").append(...previous),t("Back to proof"))
  }))
  if(!saved&&print.layers.some(l=>l.key==="photo"))view.append(element("p",t("Save print keeps the photo layers in this App’s local media library.")))
  view.append(label,tools)
}
bind("rinse",()=>proof())
async function library(before=Number.MAX_SAFE_INTEGER,stack=[],term=""){
  const view=show(t("My prints"),"archive")
  browsing=true
  const current=action
  if(!db||ctx.phone&&!ctx.connected){say(t("Reconnect to Cove to open saved prints."),0);return}
  if(supports("ui.reviewContext"))view.append(button(t("Review prints for Chat"),async()=>{
    try{
      const {ok}=await cove.ui.reviewContext()
      if(!ok)throw Error()
    }catch{say(t("Open @Sunprint from Chat to review saved prints."))}
  }))
  const search=element("div","","print-search")
  search.setAttribute("role","search")
  const query=element("input")
  query.type="search";query.maxLength=64;query.value=term
  query.placeholder=t("Find a print by title…");query.setAttribute("aria-label",t("Print search"))
  const find=()=>library(Number.MAX_SAFE_INTEGER,[],query.value.trim())
  const go=button(t("Find"),find,"primary")
  query.onkeydown=e=>{if(!e.isComposing&&e.key==="Enter"){e.preventDefault();find()}}
  search.append(query,go)
  if(term)search.append(button(t("Clear search"),()=>library()))
  view.append(search)
  const prints=element("div","","archive-grid")
  view.append(prints)
  let rows
  try{rows=await recent(5,before,term)}catch{say(t("Could not read the print library. Try reopening Sunprint."));return}
  if(action!==current)return
  if(!rows.length){
    const empty=element("div","","empty-pocket")
    empty.append(element("h3",term?t("No matching prints"):t("A place for your first print")),element("p",term?t("Try a shorter title or clear the search."):t("Rinse a design and choose Save print to keep an editable copy here.")))
    if(!term)empty.append(button(doc().layers.length?t("Proof the current print"):t("Add a specimen"),()=>doc().layers.length?proof():openTray(),"primary"))
    view.append(empty)
  }
  for(const record of rows.slice(0,4)){
    const print=JSON.parse(record.layout)
    const line=element("div","","history")
    const image=element("img")
    if(/^data:image\/(png|webp);base64,/.test(record.proof))image.src=record.proof
    image.alt=""
    const desc=element("div")
    const edit=button(t("Open on glass"),async()=>{
      lock(true)
      try{
        const saved=await restore(record.layout,press.photos)
        commit()
        openPrint(pair,saved)
        refresh()
        lock(false);close();say(t("Opened for editing. Undo returns to your previous design."))
      }catch{say(t("Could not reopen all layers. Check your connection and local photo library."))}
      finally{lock(false)}
    })
    const inspect=button("",async()=>{
      lock(true)
      try{
        const saved=await restore(record.layout,press.photos)
        proof(saved,()=>library(before,stack,term))
      }catch{say(t("Could not read the saved layers. Check the local media library."))}
      finally{lock(false)}
    },"archive-photo")
    inspect.setAttribute("aria-label",t("Inspect ")+record.title)
    inspect.append(image)
    const buttons=row(edit)
    if(supports("chat.addToDraft"))buttons.append(button(t("Chat draft"),()=>draft(false,print,"",()=>library(before,stack,term),t("Back to prints"))))
    if(!ctx.phone&&writable(ctx)){
      buttons.append(button(t("Delete"),()=>{
        const confirm=show(t("Delete this print?"),"danger")
        const thumb=image.cloneNode()
        thumb.className="removal-proof"
        confirm.append(thumb,element("p",t("Remove “")+record.title+t("” and any photo layers used only by this saved print? This cannot be undone.")),
          row(button(t("Cancel"),()=>library(before,stack,term)),button(t("Delete print"),async()=>{
            lock(true)
            try{await discard(record);await library()}
            catch{say(t("Deletion interrupted. Check Prints before retrying."))}
            finally{lock(false)}
          },"danger")))
      },"danger"))
    }
    desc.append(element("h3",record.title),element("small",t(formats[print.size].name)+" · "+clock(print.time)+(print.toner?" · "+t(tones[print.toner].name):"")+" · "+new Date(record.created).toLocaleDateString(language)),buttons)
    line.append(inspect,desc)
    prints.append(line)
  }
  const pages=row()
  if(stack.length)pages.append(button(t("Newer"),()=>library(stack.at(-1),stack.slice(0,-1),term)))
  if(rows.length>4)pages.append(button(t("Older"),()=>library(rows[3].id,[...stack,before],term)))
  view.append(pages)
}
bind("prints",()=>library())

async function handleContext(next){
  const reconnect=ctx.phone&&!ctx.connected&&next.connected
  ctx=next
  if(next.phone&&!next.connected)say(t("Phone disconnected. Saving is paused."))
  if(reconnect){
    db=false
    try{
      await recent(1)
      db=true
      if(browsing)await library()
      else say(t("Reconnected. Your print is still on the glass."))
    }catch{say(t("Reopen Sunprint to refresh your saved work."))}
  }
  if(next.surface!=="panel"){$("quick").hidden=true;return}
  book.receive(next)
  if(!received&&typeof next.suggestedText?.text==="string"&&next.suggestedText.text){
    received=true
    originalRecord=null
    incoming=next.suggestedText.text
  }
  if(next.handoff&&next.handoff.id!==priorHandoff){
    priorHandoff=next.handoff.id
    try{
      const {snapshot,text}=next.handoff
      const trial=text===undefined?null:JSON.parse(text)
      const index=trial?.record??0
      const record=snapshot.items?.[index]
      if(!Number.isInteger(index)||!record||typeof record.content!=="string")throw Error()
      if(trial&&(trial.version!==1||typeof trial.words!=="string"||!complete(trial.words)))throw Error()
      incoming=trial?.words||savedWords(record)||record.label
      if(typeof incoming!=="string")incoming=""
      originalRecord=typeof record.label==="string"?record:null
    }catch{say(t("Could not read that draft. Your print is unchanged."))}
  }
  $("incoming").hidden=!incoming
  panelActions()
}
// Keep the same-origin backdrops decoded before the first page turn.
const backdrops=["herbarium","wash","folio"].map(id=>{
  const image=new Image()
  image.src="assets/"+id+".webp"
  return image
})
async function start(){
  const setup=Promise.all([studio(),...backdrops.map(image=>image.decode())])
  if(window.cove){
    try{
      await cove.ready
      ctx=cove.ui.getContext()
      if(!ctx.phone)await cove.sql.migrate(steps)
      else await recent(1)
      db=true
      if(!ctx.phone)cove.actions.register("prints.list",contextItems)
    }catch{db=false}
  }
  let language="en"
  if(db){
    try{language=(await cove.sql.query("SELECT language FROM preferences WHERE id=1"))[0]?.language||"en"}
    catch{ /* A read-only host can still run the press. */ }
  }
  translate(language)
  setupChoices()
  press=(await setup)[0]
  wireScenes()
  refresh()
  $("studio").inert=false
  if(!db)say(t("Library unavailable. Reopen in Cove to save prints."),6500)
  else say("")
  if(window.cove){
    try{await handleContext(cove.ui.getContext());cove.ui.onContextChange(handleContext)}catch{say(t("Reopen Sunprint to reconnect to Cove."))}
  }
  setInterval(()=>{if(!busy&&!$("box").open)releaseMedia()},60000)
}
start().catch(()=>say(t("Could not prepare this press. Reopen Sunprint."),0))
