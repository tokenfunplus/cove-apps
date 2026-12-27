import {tr,cities,zoneLabel} from "./language.js"
import {worlds} from "./atlas.js"
import {localZone, wall, dateLabel, offsetLabel, resolve} from "./clock.js"

const $=id=>document.getElementById(id)
export function terrain(node,theme){
  const world=worlds[theme]
  node.style.setProperty("--terrainX",world.scene%2?"100%":"0%")
  node.style.setProperty("--terrainY",world.scene>=2?"100%":"0%")
  node.style.setProperty("--globeX",[2.06,34.07,65.97,97.91][theme%4]+"%")
  node.style.setProperty("--globeY",[2.8,49.75,96.58][Math.floor(theme/4)]+"%")
}
export function paintBay(theme){
  terrain($("themeScene"),theme.id)
  $("themeCode").textContent=tr("DESTINATION  /  ")+String(theme.id+1).padStart(2,"0")
  $("worldTitle").textContent=worlds[theme.id].name
  $("worldSubtitle").textContent=theme.name
}

export function turnTime(date,time,minutes){
  const stamp=date+"T"+time+":00.000Z"
  const then=Date.parse(stamp)
  if (!Number.isFinite(then) || new Date(then).toISOString()!==stamp) return null
  const next=new Date(then+minutes*60000)
  const year=next.getUTCFullYear()
  if(year<1000||year>9999) return null
  const yyyy=next.toISOString()
  return {date:yyyy.slice(0,10),time:yyyy.slice(11,16)}
}
export function zoneMatches(zones,text,home){
  const term=text.trim().replaceAll("_"," ").toLowerCase()
  if (!term) return [...new Set([home,"UTC","America/New_York","Europe/London","Asia/Tokyo","Australia/Sydney"])].filter(zone=>zones.includes(zone))
  return zones.filter(zone=>(zone.replaceAll("_"," ")+" "+(cities[zone]||"")).toLowerCase().includes(term)).slice(0,8)
}

export function timeControls(change,warn){
  let stack=[],last,repair
  const capture=()=>({date:$("date").value,time:$("time").value,zone:$("zone").value,later:$("later").value})
  const record=()=>{
    const now=capture()
    if(last && Object.keys(last).some(key=>now[key]!==last[key])){
      stack.push(last)
      if(stack.length>30) stack.shift()
    }
    last=now
    $("undoTime").disabled=!stack.length
  }
  function apply(fields,undo=false){
    if (!fields) {warn(tr("Set a date and time between years 1000 and 9999 first."));return}
    for (const [id,value] of Object.entries(fields)) $(id).value=value
    if(!undo) record()
    else {last=capture();$("undoTime").disabled=!stack.length}
    change()
  }
  for(const [key,minutes] of [["dayBack",-1440],["dayNext",1440],["weekNext",10080],["timePrev",-15],["timeNext",15]]) {
    $(key).onclick=()=>apply(turnTime($("date").value,$("time").value,minutes))
  }
  function chooseZone(zone){
    if(!$("keepInstant").checked){apply({zone,later:"0"});return true}
    try {
      const {date,time,later}=last
      const source=resolve(date,time,last.zone)
      const instant=source.matches[+later]??source.matches[0]
      if(!Number.isFinite(instant))throw new Error()
      const converted=wall(instant,zone)
      const fold=resolve(converted.date,converted.time,zone).matches.indexOf(instant)
      if(fold<0)throw new Error()
      apply({date:converted.date,time:converted.time,zone,later:String(fold)})
      return true
    }catch{
      warn(tr("Fix the current date or local time before converting zones."))
      return false
    }
  }
  $("zone").addEventListener("input",e=>{
    e.stopPropagation()
    const next=$("zone").value
    $("zone").value=last.zone
    chooseZone(next)
  })
  for(const id of ["date","time","later"]) $(id).addEventListener("input",record)
  $("undoTime").onclick=()=>{if(stack.length)apply(stack.pop(),true)}
  $("fixTime").onclick=()=>{if(repair)apply(repair)}
  function search(open,focus=true){
    $("zoneSearch").hidden=!open
    $("findZone").setAttribute("aria-expanded",open)
    $("findZone").textContent=open?tr("Close"):tr("Find city")
    if(open){
      $("city").value=""
      populate()
      $("city").focus()
    } else if(focus) $("findZone").focus({preventScroll:true})
  }
  function populate(){
    const choices=zoneMatches([...$("zone").options].map(o=>o.value),$("city").value,localZone())
    const keep=$("keepInstant").checked
    $("zoneHelp").textContent=keep?(tr("Choosing a city converts the date and time.")) : tr("Keep the date and clock time in the chosen city.")
    const rack=$("matches")
    rack.replaceChildren()
    for (const zone of choices){
      const button=document.createElement("button")
      button.textContent=zoneLabel(zone)
      const output=document.createElement("small")
      try {
        if(keep){
          const source=resolve(last.date,last.time,last.zone)
          const instant=source.matches[+last.later]??source.matches[0]
          output.textContent=Number.isFinite(instant)?dateLabel(wall(instant,zone)):(tr("Fix the time first"))
        }else{
        const info=resolve($("date").value,$("time").value,zone)
        output.textContent=info.matches.length===0?tr("Skipped hour"):offsetLabel(info.matches[0],zone)+(info.matches.length===2?tr(" · Repeats"):"")
        }
      } catch {output.textContent=tr("Fix the time first")}
      button.append(output)
      button.onclick=()=>{if(chooseZone(zone))search(false)}
      rack.append(button)
    }
    if(!choices.length) rack.textContent=tr("No matching city. Try a nearby city or use the time zone list.")
  }
  $("findZone").onclick=()=>search($("zoneSearch").hidden)
  $("city").oninput=e=>{e.stopPropagation();populate()}
  $("zoneSearch").onkeydown=e=>{
    if (e.key==="Escape") {e.preventDefault();e.stopPropagation();search(false)}
    if (e.target===$("city") && e.key==="Enter" && !e.isComposing){e.preventDefault();$("matches").querySelector("button")?.click()}
  }
  return {
    reset(){$("keepInstant").checked=false;stack=[];last=capture();$("undoTime").disabled=true;search(false,false)},
    update(target){
      const {date,time,zone}=capture()
      const status=$("comparison")
      repair=null
      status.textContent=""
      $("forecast").parentElement.dataset.invalid=!target
      $("date").setAttribute("aria-invalid",String(!target))
      $("time").setAttribute("aria-invalid",String(!target))
      if(target){
        const home=localZone()
        const other=zone===home?"UTC":home
        status.textContent=(zone===home?"UTC":home.replaceAll("_"," "))+" · "+dateLabel(wall(target.ms,other))
      } else {
        try {
          const resolved=resolve(date,time,zone)
          if(!resolved.matches.length){
            const next=wall(resolved.forward,zone)
            repair={date:next.date,time:next.time}
            $("fixTime").textContent=tr("Move to ")+next.time
          }
        } catch {}
      }
      $("fixTime").hidden=!repair
      if (!$("zoneSearch").hidden) populate()
    }
  }
}
