import {tr,locale} from "./language.js"
import {worlds, sectors, excursion, passport, cleared, land} from "./atlas.js"
import {readPlans,writePlan} from "./storage.js"
import {buildPlan, currentCycles, daysLeft} from "./plans.js"
import {shiftDay, wall} from "./clock.js"
import {missions} from "./missions.js"

const $ = id=>document.getElementById(id)
// Match the CSS image requests, including their credentials mode. Keep the
// decoded images alive while moving between the instrument panels.
const plates = new Map()
function prepare(name) {
  if (plates.has(name)) return plates.get(name)
  const image = new Image()
  image.fetchPriority = "low"
  image.src = "art/"+name+".webp"
  const ready = image.decode().then(()=>image).catch(()=>{
    plates.delete(name)
    return null
  })
  plates.set(name,ready)
  return ready
}
function warmScenes() {
  for (const name of ["museum","worlds","landing","control"]) prepare(name)
}
function element(tag,cls,text) {
  const el=document.createElement(tag)
  if (cls) el.className=cls
  if (text) el.textContent=text
  return el
}
function placeGlobe(el,index) {
  el.style.setProperty("--gx",[2.06,34.07,65.97,97.91][index%4]+"%")
  el.style.setProperty("--gy",[2.8,49.75,96.58][Math.floor(index/4)]+"%")
}
// Draw decoded pixels before showing the room. A CSS background may not be
// painted until a later compositor frame, even after Image.decode().
function paintImage(image,x=0,y=0,w=image.naturalWidth,h=image.naturalHeight){
  const canvas=element("canvas","painted")
  canvas.setAttribute("aria-hidden","true")
  canvas.width=Math.round(w)
  canvas.height=Math.round(h)
  const g=canvas.getContext("2d")
  g.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height)
  return canvas
}
function paintWorld(image,index){
  const w=image.naturalWidth/4.5,h=image.naturalHeight/3.375
  const x=(image.naturalWidth-w)*[.0206,.3407,.6597,.9791][index%4]
  const y=(image.naturalHeight-h)*[.028,.4975,.9658][Math.floor(index/4)]
  return paintImage(image,x,y,w,h)
}
function landscape(el,theme) {
  const {scene}=worlds[theme]
  el.style.backgroundPosition=(scene%2 ? "100%" : "0%")+" "+(scene>=2?"100%":"0%")
}
function makeStamp(record) {
  const world=worlds[record.theme]
  const stamp=element("div","postage")
  const edge=element("div","borderInk")
  const print=element("div","print terrain")
  landscape(print,record.theme)
  const face=element("i","planet")
  placeGlobe(face,record.theme)
  print.append(face)
  const strip=element("div","denomination")
  strip.append(element("strong",null,world.name),element("span",null,missions[record.theme].glyph))
  edge.append(strip,print,element("div","stampText","LIFTOFF  ✦  "+record.cycle))
  stamp.append(edge)
  return stamp
}

export function station({active, current, samples, editable, select, edit, planner, notify}) {
  let surface="pad", mission, plan, selected=0, cycle, started=false, loading=0, writing=false
  let sector=0, destination=0, page=0, starred=false, stamps=[], stamp, previewSteps=new Map()
  function show(next) {
    const changed=surface!==next
    surface=next
    $("app").dataset.room=next
    $("station").hidden=next==="pad"
    document.querySelector(".cabinet").hidden=next!=="pad"
    $("details").hidden=next!=="pad"
    $("stationName").hidden=next==="pad"
    $("stationName").textContent=({control:tr("Mission control"),museum:tr("Planet museum"),touchdown:tr("Landing log"),album:tr("Stamp album"),guide:tr("Field guide"),stampDetail:tr("Space mail")})[next]||""
    for (const panel of document.querySelectorAll(".stationView")) panel.hidden=panel.id!==next
    $("goPad").hidden=next==="pad"
    for(const [id,key] of [["goControl","control"],["goMuseum","museum"]]) $(id).setAttribute("aria-pressed",next===key)
    $("station").setAttribute("aria-label",$("stationName").textContent)
    if(changed) {
      window.scrollTo(0,0)
      if(next!=="pad") $("station").focus({preventScroll:true})
    }
  }
  function rules() {
    if (surface==="control") {
      $("flip").disabled=writing || !mission || (!editable() && !mission.sample)
      $("missionPicker").disabled=writing
      $("stepState").disabled=writing || !plan?.items[selected]?.done || (!editable() && !mission?.sample)
    }
    $("bookTrip").disabled=!editable()
    $("starStamp").disabled=writing || !editable()
    $("recordMemory").disabled=!editable()
    $("stampPrint").hidden=!cove.supports?.("media.export")
  }
  function showState() {
    const items=plan.items
    const step=items[selected]
    const count=items.filter(item=>item.done).length
    const ready=cleared(plan)
    $("control").dataset.complete=ready
    $("ratio").textContent=count+" / "+items.length
    $("radarState").textContent=ready ? tr("ALL GO") : worlds[mission.theme].name
    $("stepNumber").textContent=(mission.sample ? tr("SAMPLE · ") : "")+tr("STEP ")+String(selected+1).padStart(2,"0")
    const left=daysLeft(mission,cycle)-step.before
    const status=left===0?tr("Today"):left<0 && !step.done?tr("Overdue"):tr("T−")+step.before
    $("stepDate").textContent=status+" · "+shiftDay(cycle,-step.before)
    $("stepText").textContent=step.text
    $("stepText").className=step.text.length>110?"compact":step.text.length>65?"medium":""
    $("stepState").textContent=step.done ? tr("✓ Done · Undo") : started ? tr("○ Open") : tr("Suggested")
    $("controlPlan").textContent=mission.sample?tr("Save mission ↗"):started?tr("Edit plan ↗"):tr("Other routes ↗")
    $("flip").textContent=ready ? (mission.sample?tr("Test landing"):tr("Launch")) : !started?tr("Start route"):step.done?tr("Next open"):tr("Mark done")
    $("points").replaceChildren()
    const radius=items.length>10?40:36
    for (const [i,item] of items.entries()) {
      const angle=i/items.length*Math.PI*2-Math.PI/2
      const point=element("button","blip",item.done?"✓":String(i+1))
      point.style.left=50+radius*Math.cos(angle)+"%"
      point.style.top=50+radius*Math.sin(angle)+"%"
      point.setAttribute("aria-label",tr("Step ")+(i+1)+(item.done?tr(", done. "):". ")+item.text)
      point.setAttribute("aria-pressed",selected===i)
      point.dataset.done=item.done
      point.title=item.text
      point.onclick=()=>{if (!writing) {selected=i;showState();$("points").children[i].focus({preventScroll:true})}}
      $("points").append(point)
    }
    $("points").classList.toggle("many",items.length>10)
    rules()
  }

  async function control(m=current(),date) {
    if (writing || !m) return
    const token=++loading
    const target=deployedDate(m,date)
    try {
      const [records,plate]=await Promise.all([m.sample?[]:readPlans(cove.sql,m.id),prepare("control")])
      if(token!==loading) return
      if(!plate) return notify(tr("Could not load the console. Try opening Mission control again."))
      mission=m
      cycle=target
      const record=records.find(r=>r.cycle===cycle)
      started=!!m.sample || !!record?.items.length
      plan=record || {cycle,items:[],memory:"",stamp:0}
      if (!plan.items.length) plan.items=m.sample && previewSteps.has(m.id) ? previewSteps.get(m.id) : buildPlan(m.theme,daysLeft(m,cycle),m.sample?"surprise":"full")
      selected=Math.max(0,plan.items.findIndex(item=>!item.done))
      const picker=$("missionPicker")
      picker.replaceChildren()
      for (const [label,rows] of [[tr("My missions"),active()],[tr("Test flights · not saved"),samples]]) {
        if(!rows.length) continue
        const group=element("optgroup")
        group.label=label
        group.append(...rows.map(row=>new Option(row.title,row.id)))
        picker.append(group)
      }
      $("missionPicker").value=m.id
      show("control")
      showState()
    } catch { notify(tr("Could not open the route. Reopen mission control to retry.")) }
  }

  function deployedDate(m,date) {
    const cycles=currentCycles(m)
    if (date) return date
    return cycles[1]===wall(Date.now(),m.zone).date?cycles[1]:cycles[0]
  }
  function advance(direction) {
    if(writing || !plan) return
    selected=(selected+direction+plan.items.length)%plan.items.length
    showState()
  }
  async function toggle(undo=false) {
    if(writing || !plan || (!mission.sample && !editable())) return
    if(!undo && cleared(plan)) return launch()
    if(!undo && plan.items[selected].done) {
      selected=plan.items.findIndex(t=>!t.done)
      showState()
      return
    }
    const keyboard=$("flip").matches(":focus-visible") || $("stepState").matches(":focus-visible")
    const next={...plan,items:plan.items.map((item,i)=>i===selected && started?{...item,done:!item.done}:item)}
    writing=true
    rules()
    try {
      if(mission.sample) {
        plan=next
        previewSteps.set(mission.id,next.items)
      } else plan=await writePlan(cove.sql,mission.id,next)
      if (started && !undo && !cleared(plan)) selected=plan.items.findIndex(t=>!t.done)
      started=true
      if (surface==="control") showState()
    } catch {notify(tr("The plan could not be saved. Reopen mission control to refresh it."))}
    finally {
      writing=false
      rules()
      if(keyboard && surface==="control" && document.activeElement===document.body) $("flip").focus({preventScroll:true})
    }
  }
  async function launch() {
    writing=true
    rules()
    try {
      const record=mission.sample?{theme:mission.theme,title:mission.title,cycle,sample:true}:await land(cove.sql,mission,plan)
      if (surface!=="control") return
      stamp=record
      landscape($("landscape"),record.theme)
      $("portOfCall").textContent=worlds[record.theme].name
      $("arrivedAt").textContent=record.sample?tr("Test flight · Save a mission to collect stamps"):record.title+" · "+record.cycle
      $("seal").replaceChildren(makeStamp(record))
      $("openStamp").textContent=record.sample?tr("Save mission"):tr("View stamp")
      show("touchdown")
    } catch {notify(tr("Check the latest plan and try launching again."))}
    finally {writing=false;rules()}
  }
  $("missionPicker").onchange=()=>{
    const next=[...active(),...samples].find(item=>item.id===$("missionPicker").value)
    if (next) {select(next);control(next)}
  }
  $("controlPlan").onclick=()=> {
    if (writing) return
    if (mission.sample) edit({...mission,seed:plan.items.map(item=>({...item,done:false}))})
    else planner.start(mission,null,cycle)
  }
  $("stepState").onclick=()=>toggle(true)
  $("flip").onclick=()=>toggle()
  $("forwardStep").onclick=()=>advance(1)
  $("backStep").onclick=()=>advance(-1)
  $("landBack").onclick=()=>control(mission,cycle)
  $("openStamp").onclick=()=>stamp.sample?edit({...mission,seed:plan.items.map(item=>({...item,done:false}))}):detail(stamp)
  let chartImage
  async function museum() {
    const token=++loading
    const [records,backdrop,globes]=await Promise.all([
      passport(cove.sql).catch(()=>null),prepare("museum"),prepare("worlds")
    ])
    if (token!==loading || $("sheet").open) return
    if (!backdrop || !globes) return notify(tr("Could not load the star chart. Try opening the museum again."))
    if(!chartImage){
      $("museum").prepend(paintImage(backdrop))
      chartImage=globes
    }
    if (records) stamps=records
    else notify(tr("Could not refresh stamps. You can still explore."))
    sky(sector)
    show("museum")
  }
  function sky(index) {
    sector=(index+3)%3
    $("sectorTitle").textContent=tr(sectors[sector])
    $("planetKeys").replaceChildren()
    $("sectors").replaceChildren()
    for(const [i,label] of sectors.entries()) {
      const tab=element("button",null,(i+1)+" · "+tr(label))
      tab.setAttribute("aria-pressed",sector===i)
      tab.onclick=()=>{sky(i);$("sectors").children[i].focus({preventScroll:true})}
      $("sectors").append(tab)
    }
    for(const world of worlds.slice(sector*4,sector*4+4)) {
      const key=element("button","world")
      const globe=element("i","planet")
      globe.append(paintWorld(chartImage,world.theme))
      const count=stamps.filter(s=>s.theme===world.theme).length
      const title=element("span",null,world.name)
      const kind=element("small",null,(count?"★ ":"")+missions[world.theme].name)
      key.append(globe,title,kind)
      key.onclick=()=>guide(world.theme)
      key.dataset.world=world.theme
      $("planetKeys").append(key)
      key.title=tr("Explore ")+world.name+" · "+world.title
    }
    $("albumOpen").textContent=tr("Space mail  ·  ")+new Set(stamps.map(s=>s.theme)).size+tr(" / 12 worlds")
  }
  function guide(theme) {
    ++loading
    destination=(theme+12)%12
    sector=Math.floor(destination/4)
    const world=worlds[destination]
    show("guide")
    landscape($("travelArt"),destination)
    placeGlobe($("globe"),destination)
    $("travelTheme").textContent=missions[destination].name
    $("travelName").textContent=world.name
    $("travelPlace").textContent=world.place
    $("catalogNo").textContent=tr("FIELD NOTES  /  ")+String(destination+1).padStart(2,"0")
    $("lore").textContent=world.lore
    $("tripTitle").textContent=world.title
    $("tripIdea").textContent=world.idea
    $("tripSteps").open=false
    $("tripSteps").querySelector("ol").replaceChildren(...world.tasks.map(t=>element("li",null,t)))
    rules()
  }
  $("prevWorld").onclick=()=>guide(destination-1)
  $("nextWorld").onclick=()=>guide(destination+1)
  $("bookTrip").onclick=()=>edit(excursion(destination))
  $("mapBack").onclick=museum
  $("sectorLeft").onclick=()=>sky(sector-1)
  $("sectorRight").onclick=()=>sky(sector+1)
  $("albumOpen").onclick=()=>album(false)
  $("atlasBack").onclick=museum
  $("albumBack").onclick=()=>album(starred,page)
  $("visitAgain").onclick=()=>guide(stamp.theme)
  $("allStamps").onclick=()=>album(false)
  $("starred").onclick=()=>album(true)
  $("albumLeft").onclick=()=>album(starred,page-1)
  $("albumRight").onclick=()=>album(starred,page+1)
  async function album(favorites=false,selectedPage=0) {
    const token=++loading
    try {
      const records=await passport(cove.sql)
      if (token!==loading) return
      stamps=records
    } catch {notify(tr("Could not refresh the collection."));return}
    show("album")
    starred=favorites
    const visible=stamps.filter(s=>!starred || s.star)
    page=Math.max(0,Math.min(Math.ceil(visible.length/6)-1,selectedPage))
    $("allStamps").setAttribute("aria-pressed",!starred)
    $("starred").setAttribute("aria-pressed",starred)
    $("albumLeft").disabled=page===0
    $("albumRight").disabled=(page+1)*6>=visible.length
    $("stamps").replaceChildren()
    if (!visible.length) {
      const empty=element("div","unissued")
      empty.append(element("h3",null,starred?tr("No favorites yet"):tr("Your first postmark")),element("p",null,starred?tr("Open an issued stamp and choose Favorite."):tr("Complete a saved plan in Mission control, then launch to issue your stamp.")))
      const key=element("button","key hot",starred?tr("All stamps"):tr("Mission control"))
      key.onclick=()=>starred?album():control()
      empty.append(key)
      $("stamps").append(empty)
    }
    for (const s of visible.slice(page*6,page*6+6)) {
      const btn=element("button","stampTile")
      btn.append(makeStamp(s),element("span",null,(s.star?"★ ":"")+s.title))
      btn.onclick=()=>detail(s)
      $("stamps").append(btn)
    }
  }
  async function detail(record) {
    const token=++loading
    const linked=active().find(m=>m.id===record.mission)
    let memory
    try {memory=(await readPlans(cove.sql,record.mission)).find(p=>p.cycle===record.cycle)?.memory}
    catch {notify(tr("Could not retrieve the memory."))}
    if (token!==loading) return
    stamp=record
    $("keepsake").replaceChildren(makeStamp(record))
    $("stampType").textContent=missions[record.theme].name.toUpperCase()+"  /  "+record.cycle
    $("stampPlace").textContent=worlds[record.theme].name
    $("stampName").textContent=record.title
    $("stampFacts").textContent=record.total+tr(" steps complete · Issued ")+new Date(record.arrived).toLocaleDateString(locale==="en"?"en-US":locale,{year:"numeric",month:"short",day:"numeric"})
    $("stampMemo").textContent=memory || tr("A place to remember this flight.")
    $("recordMemory").hidden=!linked
    $("recordMemory").textContent=memory?tr("Edit memory"):tr("Add memory")
    $("recordMemory").onclick=()=>planner.start(linked,null,record.cycle)
    $("starStamp").textContent=record.star?tr("★ Favorite"):tr("☆ Favorite")
    $("starStamp").setAttribute("aria-pressed",!!record.star)
    show("stampDetail")
    rules()
  }
  $("starStamp").onclick=async()=>{
    if (!editable() || writing) return
    const record=stamp
    writing=true
    rules()
    try {
      const star=record.star?0:1
      await cove.sql.execute("UPDATE landings SET star=? WHERE id=?",[star,record.id])
      if(surface==="stampDetail" && stamp.id===record.id) await detail({...record,star})
    } catch {notify(tr("Could not update this favorite."))}
    finally {writing=false;rules()}
  }
  $("stampPrint").onclick=async()=>{
    if(!stamp || !cove.supports?.("media.export")) return
    const issue=stamp
    $("stampPrint").disabled=true
    try {
      const dataUrl=await printStamp(issue)
      const result=await cove.media.export({name:"liftoff-"+worlds[issue.theme].name+"-"+issue.cycle+".png",dataUrl})
      notify(result.downloaded?tr("Stamp download started"):tr("Canceled. Your collection is unchanged."))
    } catch {notify(tr("Could not save this stamp. Check Cove access and try again."))}
    finally {$("stampPrint").disabled=false}
  }
  function pad() {++loading;show("pad")}
  $("goPad").onclick=pad
  $("goControl").onclick=()=>control()
  $("goMuseum").onclick=museum
  document.addEventListener("keydown",e=>{
    if(surface==="pad" || $("sheet").open || e.target.tagName==="SELECT" || e.altKey || e.ctrlKey || e.metaKey) return
    if(e.key==="Escape") pad()
    if(e.key!=="ArrowRight" && e.key!=="ArrowLeft") return
    const direction=e.key==="ArrowRight"?1:-1
    if(surface==="control") advance(direction)
    if(surface==="museum") {sky(sector+direction);$("sectors").children[sector].focus({preventScroll:true})}
    if(surface==="guide") guide(destination+direction)
    if(surface==="album") album(starred,page+direction)
  })
  function relabel(){
    if(surface==="pad") return
    const expanded=$("tripSteps").open
    show(surface)
    if(surface==="museum") sky(sector)
    if(surface==="guide") {guide(destination);$("tripSteps").open=expanded}
    if(surface==="album") album(starred,page)
    if(surface==="stampDetail") detail(stamp)
    if(surface==="touchdown"){
      $("arrivedAt").textContent=stamp.sample?tr("Test flight · Save a mission to collect stamps"):stamp.title+" · "+stamp.cycle
      $("openStamp").textContent=stamp.sample?tr("Save mission"):tr("View stamp")
    }
    if(surface==="control"){
      if(mission.sample || !started) {
        const generated=buildPlan(mission.theme,daysLeft(mission,cycle),mission.sample?"surprise":"full")
        plan.items.forEach((entry,i)=>{entry.text=generated[i]?.text || entry.text})
      }
      const groups=$("missionPicker").querySelectorAll("optgroup")
      for(const group of groups)group.label=group===groups[groups.length-1]?tr("Test flights · not saved"):tr("My missions")
      for(const opt of $("missionPicker").options) {
        const sample=samples.find(row=>row.id===opt.value)
        if(sample)opt.textContent=sample.title
      }
      showState()
    }
  }
  return {pad,control,rules,warmScenes,relabel,visible:()=>surface!=="pad",refresh:()=>{
    if(surface==="control" && !writing) {
      const next=active().find(row=>row.id===mission?.id) || (mission?.sample?mission:current())
      control(next,next.id===mission?.id?cycle:undefined)
    }
    if(surface==="stampDetail" && !writing) detail(stamp)
  }}
}

// The souvenir includes the destination and planned day, never a title, task or private memory.
async function printStamp(record) {
  const world=worlds[record.theme]
  const image=new Image()
  image.crossOrigin="anonymous"
  image.src="art/landing.webp"
  await image.decode()
  const card=element("canvas")
  card.width=1080
  card.height=1040
  const g=card.getContext("2d")
  g.fillStyle="#ffedc8"
  g.fillRect(0,0,1080,1040)
  g.globalCompositeOperation="destination-out"
  g.beginPath()
  for (let x=20;x<1080;x+=40) for (const y of [0,1040]) {g.moveTo(x+13,y);g.arc(x,y,13,0,Math.PI*2)}
  for (let y=20;y<1040;y+=40) for (const x of [0,1080]) {g.moveTo(x+13,y);g.arc(x,y,13,0,Math.PI*2)}
  g.fill()
  g.globalCompositeOperation="source-over"
  g.strokeStyle=g.fillStyle="#983312"
  g.lineWidth=5
  g.strokeRect(55,55,970,930)
  g.font="italic bold 121px Georgia,serif"
  g.fillText(world.name,88,190,760)
  g.font="90px serif"
  g.textAlign="right"
  g.fillText(missions[record.theme].glyph,980,186)
  const w=image.naturalWidth/2,h=image.naturalHeight/2
  g.drawImage(image,w*(world.scene%2)+3,h*Math.floor(world.scene/2)+3,w-6,h-6,95,227,890,594)
  g.textAlign="center"
  g.font="bold 61px monospace"
  g.fillText("LIFTOFF  ✦  "+record.cycle,540,927,860)
  return card.toDataURL("image/png")
}
