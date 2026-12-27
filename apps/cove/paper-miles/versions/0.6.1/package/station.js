import {t} from "./language.js"
import {mapPicker} from "./map-picker.js"
import {travelLocales} from "./travel-locales.js"
import {newStops,routes,stopById,stopText,sampleIds} from "./routes.js"
import {discoveries} from "./trails-zh.js"
import {day,pad,displayKind,originalStory,today} from "./journal.js"
import {europe} from "./europe.js"
import {photoURL} from "./prints.js"
import {mission} from "./atlas.js"
import {stamp} from "./fieldcraft.js"
import {icon} from "./icons.js"

const japan=[
  ["tower","Chestnut","Which winter snack stayed in a coat pocket until March?"],
  ["lake","Thermos lid","What tiny mirror held a mountain just before a sip?"],
  ["shore","Tram ticket","What went between two pages and still brings back the sound of a bell?"],
  ["hills","Bicycle","What did the travelers have to push uphill before they could watch the balloons?"],
  ["ferry","Lemon soda","What drink marked the passing of time on the pier?"],
  ["maple","Maple leaf","What small red passenger rode on a stranger’s shoulder?"],
  ["forest","Paper map","What came back with tooth marks pointing to the grove?"],
  ["snow","Footprints","What trace of the gardener did the travelers follow across the bridge?"]
]
const archive=new Map([
  ...japan.map(([id,secret,clue])=>[id,{secret,clue}]),
  ...europe.map(entry=>[entry.scene,entry]),
  ...newStops.map(s=>[s.id,{scene:s.id,secret:s.en[3],clue:s.en[4]}])
])
export const storyKey=p=>p.kind==="example" && archive.has(p.id)
export function markable(p) {
  return storyKey(p) || (p.kind==="memory" && !!(p.story.trim() || p.photos.length))
}
export const markSlot=(stories,index)=>stories?-index-1:index+1
export function imprint(id,slot,ink,angle) {
  return {
    sql:"INSERT INTO impressions(id,slot,ink,angle) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET slot=excluded.slot,ink=excluded.ink,angle=excluded.angle",
    params:[id,slot,ink,angle]
  }
}
export function question(id) {
  if(!archive.has(id)) return null
  const keys=stopById.has(id)?[...stopById.keys()]:[...archive.keys()].slice(0,16)
  const i=keys.indexOf(id)
  function text(k,n){
    const stop=stopById.get(k)
    return stop?t(...stopText(stop,n+3)):t(archive.get(k)[n?"clue":"secret"],discoveries[k][n],travelLocales.ja.discoveries[k][n],travelLocales.ko.discoveries[k][n])
  }
  const entry={...archive.get(id),secret:text(id,0),clue:text(id,1),story:originalStory(id)}
  const distractors=[]
  for(let offset=3;distractors.length<2 && offset<keys.length;offset+=4){
    const other=text(keys[(i+offset)%keys.length],0)
    if(other!==entry.secret && !distractors.includes(other))distractors.push(other)
  }
  distractors.splice((i*7+2)%3,0,entry.secret)
  return {...entry,options:distractors}
}
const palette={Carmine:"#a32822",Indigo:"#244c82",Pine:"#17635b"}
function seal(p,color) {
  const die=stamp(mission(p.quest)?.scene||p.scene)
  if(color) {
    const original=die.getAttribute("stroke")
    die.setAttribute("stroke",color)
    for(const item of die.querySelectorAll("[fill]")) if(item.getAttribute("fill")===original) item.setAttribute("fill",color)
  }
  die.setAttribute("aria-hidden","true")
  return die
}

// Positions are percentages of the printed plate, below each landmark.
const pins={
  jiangnan:[[17,33],[50,34],[82,32],[16,74],[50,77],[84,69]],
  silkroad:[[17,34],[50,36],[83,33],[16,70],[50,72],[83,71]],
  iceland:[[15,37],[47,37],[82,36],[84,70],[47,74],[15,73]],
  nile:[[16,34],[49,34],[82,34],[83,73],[50,72],[16,73]],
  morocco:[[17,34],[50,36],[83,35],[16,74],[50,74],[83,73]],
  rockies:[[17,35],[50,35],[83,34],[83,71],[50,73],[17,71]],
  peru:[[16,34],[50,34],[83,34],[15,78],[47,75],[84,75]],
  zealand:[[16,34],[50,35],[83,34],[15,76],[50,78],[84,76]]
}
const coords={
  ...Object.fromEntries(routes.map(r=>[r.id,Object.fromEntries(r.stops.map((s,i)=>[s.id,pins[r.id][i]]))])),
  japan:{tower:[72,51],lake:[50,29],shore:[72,77],hills:[86,23],ferry:[21,69],maple:[26,50],forest:[48,66],snow:[13,23]},
  europe:{lisbon:[16,72],paris:[17,28],amsterdam:[48,25],zermatt:[34,46],prague:[84,23],venice:[74,48],cinque:[44,73],santorini:[84,70]}
}
export function atlasFor(id,items){
  if(sampleIds.includes(id))return id
  const counts=new Map()
  for(const p of items){
    const id=stopById.get(p.scene)?.route.id || (Object.hasOwn(coords.europe,p.scene)?"europe":"japan")
    counts.set(id,(counts.get(id)||0)+1)
  }
  return [...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a))[0]||"japan"
}
export function station({db,root,make,btn,tool,pic,path,editable,current,commit,read,close,notice,prompts,add,record,makePlan}) {
  let open="",route,pass
  const shell=document.querySelector("#desk")
  const stage=document.querySelector("#stage")
  const view=(name)=>{
    if(!open) {
      root.hidden=false
      stage.hidden=true
      shell.classList.add("exploring")
      root.focus({preventScroll:true})
    }
    open=name
    root.dataset.view=name
    for(const [id,scene] of [["#visaOpen","passport"],["#mapOpen","map"]]) {
      document.querySelector(id).setAttribute("aria-pressed",String(name===scene))
    }
    root.replaceChildren()
  }
  function leave(){
    if(!open) return
    const activator=open==="map"?"#mapOpen":"#visaOpen"
    open=""
    shell.classList.remove("exploring")
    stage.hidden=false
    root.hidden=true
    root.replaceChildren()
    document.querySelector(activator).focus({preventScroll:true})
    for(const id of ["#mapOpen","#visaOpen"]) document.querySelector(id).removeAttribute("aria-pressed")
    close()
  }
  function visit(p,expanded=true){
    leave()
    read(p,expanded)
  }

  function trailBoard(p=(open==="map" && db.pages.find(item=>item.id===route.selected))||current()) {
    const story=storyKey(p)
    const slots=db.impressions.find(m=>m.id===p.id)
    pass={origin:p.id,story,chosen:markable(p)?p.id:null,leaf:slots?Math.floor((Math.abs(slots.slot)-1)/6):0,ink:"Carmine",mode:"book"}
    drawBook()
  }
  function drawBook(fresh) {
    view("passport")
    const {story,leaf}=pass
    const pool=db.books.flatMap(book=>db.pages.filter(p=>p.journey===book.id && markable(p) && !!storyKey(p)===story))
    const marks=db.impressions.filter(m=>pool.some(p=>p.id===m.id))
    const pages=Math.max(1,Math.ceil(pool.length/6),...marks.map(m=>Math.ceil(Math.abs(m.slot)/6)))
    pass.leaf=Math.min(leaf,pages-1)
    const placed=id=>marks.find(m=>m.id===id)
    const chosen=pool.find(p=>p.id===pass.chosen) || pool.find(p=>!placed(p.id)) || pool[0]
    pass.chosen=chosen?.id
    const mark=chosen && placed(chosen.id)
    const book=make("section",null,"arrival-desk")
    book.setAttribute("aria-label",t("Passport · ","旅行护照 · ")+(story?t("Story stamps","故事印章"):t("My visits","我的足迹")))
    const left=make("div",null,"visa-left")
    const title=make("div",null,"passport-title")
    title.append(make("span",t("PAPER  MILES    ✦    TRAVEL  OFFICE","PAPER MILES  ✦  旅行邮局"),"letterpress"),make("h1",t("Passport","旅行护照")))
    const tabs=make("div",null,"book-tabs")
    for(const [label,flag] of [[t("Story stamps","故事印章"),true],[t("My visits","我的足迹"),false]]) {
      const tab=btn(label,()=>{
        pass={...pass,story:flag,leaf:0,chosen:null,mode:"book"}
        drawBook()
      })
      tab.setAttribute("aria-pressed",String(story===flag))
      tabs.append(tab)
    }
    title.append(tabs)
    const select=make("div",null,"stamp-picker")
    const cycle=by=>{
      pass.chosen=pool[(pool.indexOf(chosen)+by+pool.length)%pool.length].id
      pass.mode="book"
      drawBook()
    }
    if(chosen){
      const pick=btn("",()=>{pass.mode=pass.mode==="wallet"?"book":"wallet";drawBook()},null,"selected-die")
      const lines=make("div")
      lines.append(make("small",mark?t("Stamped  ·  Choose another","已盖章 · 换一枚"):t("Choose a stamp","选择印章")),make("strong",chosen.place),make("small",day(chosen.visited)))
      pick.append(seal(chosen,palette[pass.ink]),lines,icon("down"))
      select.append(tool(t("Previous stamp","上一枚印章"),"back",()=>cycle(-1)),pick,tool(t("Next stamp","下一枚印章"),"next",()=>cycle(1)))
    }else if(editable()){
      select.append(btn(t("Add a memory","记录回忆"),()=>{leave();add()},"plus","primary"))
    }
    const inks=make("div",null,"ink-pots")
    inks.append(make("b",t("Ink","印泥")))
    for(const [name,color] of Object.entries(palette)) {
      const ink=btn("",()=>{pass.ink=name;drawBook()})
      ink.title=t(name,({Carmine:"胭脂红",Indigo:"靛蓝",Pine:"松绿"})[name])
      ink.setAttribute("aria-label",ink.title+t(" ink","印泥"))
      ink.setAttribute("aria-pressed",String(name===pass.ink))
      ink.style.setProperty("--pigment",color)
      inks.append(ink)
    }
    inks.append(make("span",t(marks.length+" / "+pool.length+" placed","已盖 "+marks.length+" / "+pool.length,marks.length+" / "+pool.length+" 押印済み",marks.length+" / "+pool.length+"개 찍음")))
    left.append(title,select,inks)
    const right=make("div",null,"visa-right")
    const heading=make("h2",pass.mode==="wallet"?t("Ticket wallet","票夹"):story?t("Story collection","故事收藏"):t("Arrival stamps","到访印章"))
    const hint=make("p",pass.mode==="wallet"?t("Select a page to use its stamp.","选一页，取出对应的印章。"):!chosen?t("Save a note or photo to start your own collection.","保存一段文字或一张照片，收集第一枚印章。"):!editable()?t("View a stamp to read its page.","点开印章，阅读对应书页。"):mark?t("Choose a new space to move this stamp.","点选空格，把这枚印章移过去。"):matchMedia("(max-width:760px)").matches?t("Tap a space to stamp.","轻点空格盖章。"):t("Tap a space or drag the wooden stamp.","点选空格，或把木柄印章拖到空格上。"))
    const top=make("div",null,"visa-heading")
    top.append(heading,hint)
    right.append(top)
    const decorate=btn(t("Daily prompts","每日探索"),()=>{leave();prompts()},"mountains","field-tab")
    const tray=make("div",null,"visa-grid")
    const footer=make("div",null,"leaf-controls")
    const handle=btn("",()=>notice(t("Choose a stamp on the left, then tap an empty space.","先选一枚印章，再点选空格。")),null,"handle")
    handle.setAttribute("aria-label",t("Drag wooden stamp to an empty space","将木柄印章拖到空格上"))
    handle.title=t("Drag onto an empty space","拖到空格上")
    if(pass.mode==="wallet") {
      tray.className="ticket-wallet"
      for(const p of pool){
        const link=btn("",()=>{
          pass.chosen=pass.origin=p.id
          if(placed(p.id)) pass.leaf=Math.floor((Math.abs(placed(p.id).slot)-1)/6)
          pass.mode="book"
          drawBook()
        },null,"wallet-ticket")
        const label=make("span")
        label.append(make("b",p.place),make("small",day(p.visited)))
        link.append(pic(path(p.scene)),label)
        if(placed(p.id)) link.append(icon("check"))
        tray.append(link)
      }
      footer.append(btn(t("Back to stamps","返回印章页"),()=>{pass.mode="book";drawBook()},"back"))
    }else if(pass.mode==="detail" && mark){
      tray.className="stamp-detail"
      const art=pic(path(chosen.scene),chosen.place)
      if(chosen.photos.length)photoURL(chosen.photos[0]).then(src=>{if(src && art.isConnected)art.src=src})
      const sealArt=seal(chosen,palette[mark.ink])
      const remove=btn(t("Lift stamp","取下印章"),()=>{
        if(!editable())return
        commit([{sql:"UPDATE impressions SET slot=NULL WHERE id=?",params:[chosen.id]}],t("Stamp lifted. The memory is safe.","已取下印章，回忆仍在书中。"),()=>{
          pass.mode="book"
          drawBook()
        })
      })
      tray.append(art,sealArt,make("h3",chosen.place),make("small",day(chosen.visited)),make("p",chosen.caption||chosen.story))
      tray.append(btn(t("Read page","读这一页"),()=>visit(chosen),"book","primary"))
      if(editable()) tray.append(remove)
      footer.append(btn(t("Back to stamps","返回印章页"),()=>{pass.mode="book";drawBook()},"back"))
    }else{
      for(let i=0;i<6;i++){
        const n=pass.leaf*6+i
        const slot=markSlot(story,n)
        const old=marks.find(m=>m.slot===slot)
        const p=old && pool.find(p=>p.id===old.id)
        const spot=btn("",()=>{
          if(p){
            pass.chosen=pass.origin=p.id
            pass.ink=old.ink
            pass.mode="detail"
            drawBook()
          }else if(chosen && editable()){
            const angle=[-11,8,4,-7,10,-4][i]
            commit([imprint(chosen.id,slot,pass.ink,angle)],t(chosen.place+" stamped","已盖上「"+chosen.place+"」印章",chosen.place+"のスタンプを押しました",chosen.place+" 도장을 찍었어요"),()=>{
              pass.chosen=pool.find(entry=>!placed(entry.id) && entry!==chosen)?.id||chosen.id
              drawBook(slot)
            })
          }
        },null,"stamp-slot")
        spot.dataset.spot=slot
        if(p) {
          spot.classList.add("has-stamp")
          spot.setAttribute("aria-label",t("View stamp · ","查看印章 · ")+p.place)
          spot.style.setProperty("--tilt",old.angle+"deg")
          spot.style.setProperty("--inked",palette[old.ink])
          spot.append(seal(p,palette[old.ink]),make("b",p.place),make("small",p.visited||t("Undated","日期未定")))
          if(db.finds.has(p.id))spot.append(make("em","✦"))
          if(fresh===slot) spot.classList.add("pressed")
        }else {
          spot.disabled=!chosen || !editable()
          spot.setAttribute("aria-label",t("Stamp space ","盖章位置 ")+(n+1))
          const emboss=make("span",null,"emboss")
          emboss.append(make("span","＋"),make("small",pad(n+1)))
          spot.append(emboss)
        }
        tray.append(spot)
      }
      function sheet(dir){
        pass.leaf+=dir
        drawBook()
        root.querySelector(".visa-grid").classList.add("fanned")
      }
      const prev=tool(t("Previous passport page","护照上一页"),"back",()=>sheet(-1))
      const next=tool(t("Next passport page","护照下一页"),"next",()=>sheet(1))
      prev.dataset.step="back"
      next.dataset.step="next"
      prev.disabled=pass.leaf===0
      next.disabled=pass.leaf===pages-1
      footer.append(prev,make("span",pad(pass.leaf+1)+" / "+pad(pages)),next)
      if(chosen && editable()) dragStamp(handle,tray)
    }
    right.append(tray,footer)
    book.append(left,right,decorate)
    if(pass.mode==="book" && chosen && editable()) book.append(handle)
    root.append(book)
    if(!fresh && document.activeElement===document.body)root.focus({preventScroll:true})
    if(fresh) requestAnimationFrame(()=>tray.querySelector(".pressed")?.focus({preventScroll:true}))
  }

  function dragStamp(handle,tray){
    let ghost,target
    const move=e=>{
      if(!ghost)return
      ghost.style.left=e.clientX+"px"
      ghost.style.top=e.clientY+"px"
      target?.classList.remove("ready")
      target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".stamp-slot:not(.has-stamp)")
      target?.classList.add("ready")
    }
    handle.onpointerdown=e=>{
      if(e.button!==0)return
      handle.setPointerCapture(e.pointerId)
      ghost=pic("art/handle.webp")
      ghost.className="rubber-stamp"
      root.append(ghost)
      move(e)
    }
    handle.onpointermove=move
    handle.onpointerup=()=>{
      const spot=target
      if(ghost){ghost.remove();ghost=null}
      target?.classList.remove("ready")
      target=null
      if(spot && tray.contains(spot)) { handle.onclick=null; spot.click() }
    }
    handle.onpointercancel=handle.onlostpointercapture=()=>{
      ghost?.remove()
      ghost=null
      target?.classList.remove("ready")
      target=null
    }
  }
  // Example pins align with individual landmarks. Personal pages use a schematic route in book order.
  function map(p=(open==="passport" && db.pages.find(item=>item.id===pass.origin))||current(),mode="route"){
    route={selected:p.id,book:p.journey,mode,misses:new Set(),expanded:false,paused:false}
    drawMap()
  }
  function drawMap(relabeling=false){
    view("map")
    const pages=db.pages.filter(p=>p.journey===route.book)
    const p=pages.find(item=>item.id===route.selected)||pages[0]
    const index=pages.indexOf(p)
    const start=Math.floor(index/8)*8
    const stops=pages.slice(start,start+8)
    const atlas=atlasFor(route.book,pages)
    const locations=stops.map(item=>Object.hasOwn(coords[atlas],item.id)?item.id:item.scene)
    const themed=new Set(locations).size===locations.length && locations.every(key=>Object.hasOwn(coords[atlas],key))
    const layout=[[17,22],[48,23],[82,24],[72,46],[28,48],[17,72],[47,68],[79,72]]
    const points=stops.map((_,i)=>themed?coords[atlas][locations[i]]:layout[i])
    const stories=pages.filter(storyKey)
    const found=stories.filter(item=>db.finds.has(item.id))
    const game=route.mode!=="route"
    const solved=db.finds.has(p.id)
    const next=by=>map(pages[(index+by+pages.length)%pages.length])
    const fold=make("section",null,"atlas-desk")
    fold.dataset.land=atlas
    fold.setAttribute("aria-label",themed?t("Illustrated journey map","手绘旅行地图"):t("Illustrated page index","手绘书页索引"))
    const art=make("div",null,"atlas-sheet")
    art.style.backgroundImage="url(art/"+atlas+"-atlas.webp), url(art/"+atlas+"-mini.webp)"
    if(!themed && !game)art.append(make("span",t("Illustrated index  ·  Pins follow page order","手绘索引 · 按书页顺序标记"),"index-ribbon"))
    const options=db.books.flatMap(book=>{
      const items=db.pages.filter(s=>s.journey===book.id)
      if(!items.length)return []
      const personal=!sampleIds.includes(book.id)
      const stories=items.filter(storyKey)
      return [{id:book.id,title:book.title,personal,art:"art/"+atlasFor(book.id,items)+"-mini.webp",
        count:personal?items.length:stories.length,found:stories.filter(s=>db.finds.has(s.id)).length}]
    })
    const nav=mapPicker({options,selected:route.book,choose:id=>map(db.pages.find(s=>s.journey===id))})
    fold.append(art,nav)
    const sub=stories.length?t("Lost & found  ·  ","旅途寻宝 · ")+found.length+" / "+stories.length: t("Page index  ·  ","书页索引 · ")+pages.length
    const tally=btn(sub,()=>map(p,game?"route":"collection"),game?"close":"tiles","tally")
    fold.append(tally)
    if(!game && stories.length && editable()){
      const plan=btn(t("Plan this trip","用这条路线","旅の予定を作る","여행 계획 만들기"),()=>makePlan(stories,db.books.find(b=>b.id===route.book)),"pen","plan-route")
      fold.append(plan)
    }
    if((!themed || pins[atlas]) && stops.length>1) {
      const line=document.createElementNS("http://www.w3.org/2000/svg","svg")
      line.setAttribute("viewBox","0 0 100 66.6667")
      line.setAttribute("aria-hidden","true")
      const d=points.map(([x,y],i)=>i===0?"M"+x+" "+y*2/3:"Q"+(points[i-1][0]+x)/2+" "+((y+points[i-1][1])/3+5)+" "+x+" "+y*2/3).join("")
      for(const stroke of ["#fff2d1","#963a24"]){
        const track=document.createElementNS(line.namespaceURI,"path")
        track.setAttribute("d",d)
        track.setAttribute("stroke",stroke)
        track.setAttribute("stroke-width",line.childNodes.length?".4":".7")
        if(line.childNodes.length)track.setAttribute("stroke-dasharray","1.1 .7")
        line.append(track)
      }
      art.append(line)
    }
    for(const [i,s] of stops.entries()){
      const [x,y]=points[i]
      const pin=btn("",()=>map(s),null,"atlas-pin")
      pin.style.left=x+"%"
      pin.style.top=y+"%"
      pin.setAttribute("aria-label",t("Select ","选择地点 ")+s.place+" · "+(start+i+1))
      pin.setAttribute("aria-pressed",String(s===p))
      pin.append(make("i",pad(start+i+1)),make("b",s.place))
      if(db.finds.has(s.id))pin.append(make("em","✦"))
      if(s.kind==="plan")pin.classList.add("planned")
      art.append(pin)
    }
    const example=storyKey(p)
    const ticket=make("section",null,"station-slip")
    const thumb=pic(path(p.scene))
    if(p.photos.length)photoURL(p.photos[0]).then(src=>{if(src && thumb.isConnected)thumb.src=src})
    const lead=make("div",null,"stub-title")
    const cap=[themed?t("Stop","旅站"):t("Page","书页"),pad(index+1)+"/"+pad(pages.length),"·",displayKind(p),p.photos.length?"· "+p.photos.length+t(" photos"," 张照片"):""]
    if(p.photos.length===1)cap[4]=t("· 1 photo","· 1 张照片")
    const when=make("span",cap.join(" "),"letterpress")
    lead.append(when,make("h2",p.place),make("p",p.caption||day(p.visited)))
    const actions=make("div",null,"stub-buttons")
    actions.append(btn(t("Read page","读这一页"),()=>visit(p),"book","secondary"))
    if(example)actions.append(btn(solved?t("Keepsake","纪念品"):t("Find keepsake","寻找纪念品"),()=>map(p,"question"),"mountains","primary"))
    else if(p.kind==="plan"){
      const entry=pages.find(s=>s.planned===p.id)
      if(entry)actions.append(btn(t("View visit","查看回忆"),()=>map(entry),"next","primary"))
      else if(editable()) actions.append(btn(t("Record visit","记录到访"),()=>{leave();record(p)},"pen","primary"))
    }else if(markable(p)) actions.append(btn(t("Stamp visit","盖到访章"),()=>trailBoard(p),"passport","primary"))
    else if(editable()) actions.append(btn(t("Add notes","补写笔记"),()=>{leave();read(p,true);document.querySelector("#noteEdit").click()},"pen","primary"))
    const prev=tool(t("Previous stop","上一站"),"back",()=>next(-1))
    const forward=tool(t("Next stop","下一站"),"next",()=>next(1))
    prev.dataset.step="back"
    forward.dataset.step="next"
    prev.disabled=forward.disabled=pages.length===1
    ticket.append(prev,thumb,lead,actions,forward)
    fold.append(ticket)
    if(game){
      const card=make("section",null,"keepsake")
      card.classList.toggle("east",points[index-start][0]<50)
      const close=tool(t("Close ticket","收起票券"),"close",()=>map(p))
      close.classList.add("ticket-close")
      card.append(close,make("span",route.mode==="collection"?sub:t("Lost & found   /   ","旅途寻宝  /  ")+pad(index+1),"letterpress"))
      if(route.mode==="collection"){
        card.classList.add("collector")
        card.append(make("h2",stories.length?t("Keepsake box","纪念品盒"):t("Page tickets","书页票夹")))
        const shelf=make("div",null,"ticket-wallet")
        for(const item of pages) {
          const prize=db.finds.has(item.id) && question(item.id)
          const link=btn("",()=>map(item,storyKey(item)?"question":"route"),null,"wallet-ticket")
          const lines=make("span")
          lines.append(make("b",item.place),make("small",prize?prize.secret:storyKey(item)?t("Find keepsake","寻找纪念品"):displayKind(item)+" · "+day(item.visited)))
          link.append(prize?seal(item):pic(path(item.scene)),lines,icon(prize?"check":"next"))
          shelf.append(link)
        }
        card.append(shelf)
      }else{
        const q=question(p.id)
        const result=solved && route.mode!=="practice"
        const description=make("p",q.story,"find-story")
        card.append(make("h2",result?q.secret:p.place))
        if(result){
          const graphic=make("div",null,"treasure")
          graphic.append(pic(path(p.scene)),seal(p,palette.Carmine))
          card.append(graphic,make("strong",t("Found in "+p.place,"拾于"+p.place,p.place+"で発見",p.place+"에서 발견")),description)
          const pair=make("div",null,"reward-pair")
          const remaining=[...stories.slice(stories.indexOf(p)+1),...stories.slice(0,stories.indexOf(p))].find(s=>!db.finds.has(s.id))
          pair.append(btn(t("Stamp passport","护照盖章"),()=>trailBoard(p),"passport","primary"))
          if(remaining)pair.append(btn(t("Next clue","下一条线索"),()=>map(remaining,"question"),"next"))
          else pair.append(btn(t("All found","已集齐"),()=>map(p,"collection"),"tiles"))
          card.append(pair,btn(t("Play again","再玩一次"),()=>map(p,"practice"),null,"replay"))
        }else{
          const hint=btn(route.expanded?t("Hide story","收起故事"):t("Read the story","读故事"),()=>{
            route.expanded=!route.expanded
            description.hidden=!route.expanded
            hint.textContent=description.hidden?t("Read the story","读故事"):t("Hide story","收起故事")
            hint.setAttribute("aria-expanded",String(!description.hidden))
          },null,"read-hint")
          hint.setAttribute("aria-expanded",String(route.expanded))
          description.hidden=!route.expanded
          const miss=t("Try another. The story holds a clue.","再猜猜，故事里藏着线索。")
          const paused=t("Correct! Editing is paused, so this find won’t be saved.","答对了！目前无法编辑，暂时不能保存这件纪念品。")
          const status=make("p",route.paused?paused:route.misses.size?miss:"","answer-status")
          status.setAttribute("role","status")
          const options=make("div",null,"answers")
          for(const [index,option] of q.options.entries()){
            const choice=btn(option,()=>{
              if(option!==q.secret){
                choice.disabled=true
                route.paused=false
                route.misses.add(index)
                status.textContent=miss
                return
              }
              if(!editable() && !solved){
                route.paused=true
                status.textContent=paused
                return
              }
              if(solved){map(p,"question");return}
              commit([{sql:"INSERT INTO finds(id,found) VALUES(?,?) ON CONFLICT(id) DO NOTHING",params:[p.id,today()]}],t("Keepsake collected","已收下纪念品"),()=>map(p,"question"))
            })
            choice.disabled=route.misses.has(index)
            options.append(choice)
          }
          card.append(make("p",q.clue,"clue"),hint,description,options,status)
        }
      }
      fold.append(card)
      if(!relabeling)requestAnimationFrame(()=>{
        close.focus({preventScroll:true})
        if(matchMedia("(max-width:760px)").matches)card.scrollIntoView({block:"nearest"})
      })
    }
    root.append(fold)
    if(!game && document.activeElement===document.body)root.focus({preventScroll:true})
    document.querySelector("#live").textContent=t(p.place+", stop "+(index+1)+" of "+pages.length,p.place+"，第 "+(index+1)+" 站，共 "+pages.length+" 站",p.place+"、全"+pages.length+"駅の"+(index+1)+"駅目",p.place+" · 총 "+pages.length+"곳 중 "+(index+1)+"번째")
  }
  function key(e){
    if(e.target.tagName==="SELECT")return
    if(e.key==="Escape"){
      if(open==="map" && route.mode!=="route"){route.mode="route";drawMap()}
      else if(open==="passport" && pass.mode!=="book"){pass.mode="book";drawBook()}
      else leave()
    }
    if(["ArrowLeft","ArrowRight"].includes(e.key)){
      const step=e.key==="ArrowRight"?"next":"back"
      e.preventDefault()
      root.querySelector('[data-step="'+step+'"]')?.click()
    }
  }
  function relabel(){
    if(!open)return
    const scrolls=()=>[root,...root.querySelectorAll(".ticket-wallet,.keepsake,.stamp-detail")]
    const positions=scrolls().map(el=>el.scrollTop)
    if(open==="map")drawMap(true)
    else drawBook()
    scrolls().forEach((el,i)=>{el.scrollTop=positions[i]||0})
  }
  return {map,passport:trailBoard,relabel,leave,key,active:()=>open}
}
