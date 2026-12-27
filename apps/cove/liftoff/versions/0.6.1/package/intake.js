import {tr,chooseText,locale} from "./language.js"
import {suggestions, cleanTitle, missions} from "./missions.js"
import {schedule, resolve, offsetLabel} from "./clock.js"
import {receipt, importBatch} from "./storage.js"

export function envelope(input) {
  if (!input || typeof input.id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(input.id)) return null
  const domain = typeof input.domain === "string" ? input.domain.slice(0,253) : ""
  const base = {id:input.id,domain,key:input.id.toLowerCase()}
  if (input.format === "cove.browser-selection/1" && typeof input.text === "string" && input.text.trim() && input.text.length <= 12000) {
    return {...base,text:input.text,method:"acceptBrowserSelection"}
  }
  if (input.format !== "cove.browser-table/1" || !Array.isArray(input.rows) || !input.rows.length || input.rows.length>500) return null
  if (!Array.isArray(input.headers) || !input.headers.length || input.headers.length>12 || !input.headers.every(s=>typeof s==="string")) return null
  const lines = []
  for (const row of input.rows) {
    if (!Array.isArray(row) || row.length !== input.headers.length || row.some(s=>s!==null && typeof s!=="string")) return null
    lines.push(row.map(value => (value ?? "").replace(/[\r\n]+/g," ")).join("  "))
  }
  const text = lines.join("\n")
  return text.length <= 131072 ? {...base,lines,text,method:"acceptBrowserTable"} : null
}

export function proposals(input, existing) {
  const lines = input.lines || input.text.split(/\r?\n/).filter(line => line.trim())
  const events = lines.flatMap(line => suggestions(line).filter(m=>m.date))
  if (!events.length) events.push(suggestions(input.text)[0])
  const candidates=events.map((event,i)=>({...event,selected:i<32}))
  markDuplicates(candidates,existing)
  return candidates
}

// A correction can turn a previously unique event into a duplicate. Require
// a fresh choice in that case and respect any explicit selection afterwards.
export function markDuplicates(candidates,existing) {
  const seen=new Set(existing.map(signature))
  let deselected=0
  for (const event of candidates) {
    const key=signature(event)
    const duplicate=seen.has(key)
    if (duplicate && !event.duplicate && event.selected) {
      event.selected=false
      deselected++
    }
    event.duplicate=duplicate
    seen.add(key)
  }
  return deselected
}

function signature(m) {
  return [cleanTitle(m.title).normalize().toLowerCase(),m.date,m.time,m.zone].join("\n")
}

function element(tag, text) {
  const el = document.createElement(tag)
  if (text) el.textContent = text
  return el
}

export function intake({$, openSheet, warn, close, notify, supported, canEdit, getRows, onImported, available}) {
  const inbox = new Map(), checks = new Set(), retry = new Map()
  let chatSerial=0
  let active, candidates, page, working = false
  const visibleRows=new Map()

  function update() {
    $("mail").hidden = !inbox.size && !retry.size
    $("mail").textContent = inbox.size ? tr("Review dates · ")+inbox.size : tr("Retry receipt")
    $("import").disabled = !canEdit()
    $("setup").hidden = !supported("ui.openChromeSetup")
    for (const id of ["parse","decline"]) $(id).disabled = !canEdit() || working
    $("commitList").disabled = !canEdit() || working || !candidates?.some(m=>m.selected)
  }
  async function acknowledge(input) {
    if (!input.key) return
    const metadata={key:input.key,id:input.id,method:input.method}
    try {
      if (!supported("ui."+input.method) || !(await cove.ui[input.method](input.id)).ok) throw new Error()
      retry.delete(input.key)
    } catch {
      retry.set(input.key,metadata)
      notify(tr("Handled locally. Retry the browser receipt."))
    }
    update()
  }
  function offer(input) {
    if (inbox.has(input.key)) return
    inbox.set(input.key,input)
    update()
    if (available() && canEdit()) show(input)
    else notify(tr("Dates are waiting for review."))
  }
  async function receive(ctx) {
    update()
    if (ctx.surface !== "panel") return
    for (const payload of [ctx.browserSelection,ctx.browserTable]) {
      if (!payload) continue
      const input = envelope(payload)
      if (!input || !supported("ui."+input.method) || checks.has(input.key) || inbox.has(input.key)) continue
      checks.add(input.key)
      try {
        if (await receipt(cove.sql,input.key)) await acknowledge(input)
        else offer(input)
      } catch {
        notify(tr("Could not check delivery history. Reopen the selection."))
      } finally {checks.delete(input.key)}
    }
  }

  function show(input) {
    active = input
    candidates = proposals(input,getRows())
    page = 0
    openSheet("batch",tr("Review dates"),input.method ? tr("ASK COVE") : input.key ? tr("CHAT") : tr("IMPORT"))
    $("raw").textContent = input.text
    $("domain").textContent = input.method ? tr("Selected on ")+input.domain : input.key ? tr("Shared from Chat") : tr("Pasted text")
    $("snippet").open = true
    $("corrections").open = false
    $("bulkZone").replaceChildren(new Option(tr("Keep individual zones"),""),...Array.from($("zone").options,o=>o.cloneNode(true)))
    $("bulkTime").value = ""
    $("verified").checked = false
    $("duplicates").hidden=true
    draw()
  }
  function count() {
    if (!candidates.some(m=>m.duplicate && !m.selected)) $("duplicates").hidden=true
    $("countDates").textContent=String(candidates.filter(m=>m.selected).length).padStart(2,"0")+" / "+String(candidates.length).padStart(2,"0")+tr(" selected")
    $("commitList").textContent = tr("Save selected (")+candidates.filter(m=>m.selected).length+")"
    update()
  }
  function checkEdits(edited) {
    const previous=candidates.map(m=>m.duplicate)
    if (markDuplicates(candidates,getRows())) $("duplicates").hidden=false
    for (const [index,refresh] of visibleRows) {
      if(index===edited || candidates[index].duplicate!==previous[index]) refresh()
    }
    count()
  }
  function draw() {
    visibleRows.clear()
    $("verified").checked=false
    const start = page*32
    $("batchRows").replaceChildren()
    $("batchIndex").textContent = (start+1)+"–"+Math.min(start+32,candidates.length)+(locale==="en"?" of ":" / ")+candidates.length
    $("earlier").disabled = !page
    $("more").disabled = start+32>=candidates.length
    $("pagination").hidden = candidates.length<=32
    for (const [i,m] of candidates.entries()) {
      if (i < start || i >= start+32) continue
      const row = element("details")
      const head = element("summary")
      const check = element("input")
      check.type = "checkbox"
      check.checked = m.selected
      check.setAttribute("aria-label",tr("Include event ")+(i+1))
      check.onchange = () => {m.selected=check.checked;$("verified").checked=false;count()}
      const summary = element("span")
      const title = element("bdi")
      const sub = element("small")
      summary.append(title,sub)
      head.append(check,summary)
      const body = element("div")
      const source = element("p",m.source)
      source.dir = "auto"
      body.append(source)
      row.append(head,body)
      row.open = candidates.length===1
      function field(label, key, type, options) {
        const wrapper = element("label",label)
        const el = element(options ? "select" : "input")
        if (options) el.append(...options)
        else el.type = type
        el.dataset.key = key
        if (type === "text") {el.maxLength=80; el.dir="auto"}
        if (type === "checkbox") {wrapper.className="check";el.checked=!!m[key]}
        else el.value = String(m[key] ?? "")
        el.oninput = () => {
          m[key] = type === "checkbox" ? el.checked : key === "theme" ? +el.value : el.value
          if (key === "zone") m.unknownZone=false
          $("verified").checked = false
          checkEdits(i)
        }
        wrapper.append(el)
        body.append(wrapper)
        return wrapper
      }
      field(tr("Mission name"),"title","text")
      field(tr("Date"),"date","date")
      field(tr("Local time"),"time","time")
      field(tr("Theme"),"theme","",missions.map(t=>new Option(t.name,String(t.id))))
      field(tr("Repeat every year"),"yearly","checkbox")
      const later = field(tr("Use the second occurrence"),"later","checkbox")
      // Only mount the long zone menu for open rows.
      let initialized = false
      function mount() {
        if (!row.open || initialized) return
        const options = Array.from($("zone").options,o=>o.cloneNode(true))
        if (!options.some(o=>o.value===m.zone)) options.push(new Option(m.zone,m.zone))
        field(tr("Time zone"),"zone","",options)
        initialized = true
      }
      function status() {
        check.checked=m.selected
        title.textContent = m.title || tr("Name needed")
        let suffix
        later.hidden = true
        try {
          const {first} = schedule(m)
          later.hidden = resolve(m.date,m.time,m.zone).matches.length!==2
          suffix = offsetLabel(first.ms,m.zone)
        } catch {suffix = tr("Check date and time")}
        sub.textContent = [m.duplicate && tr("Possible duplicate"),m.date,m.time,m.zone,m.unknownZone && tr("Unrecognized zone in source"),suffix].filter(Boolean).join(" · ")
      }
      visibleRows.set(i,status)
      row.ontoggle = mount
      mount()
      status()
      $("batchRows").append(row)
    }
    count()
  }
  function move(dir) {
    page+=dir
    draw()
    $("batchRows").scrollIntoView({block:"start"})
  }
  $("earlier").onclick = () => move(-1)
  $("more").onclick = () => move(1)
  $("applyZone").onclick = () => {
    for (const m of candidates.filter(m=>m.selected)) {
      if ($("bulkZone").value) {m.zone=$("bulkZone").value;m.unknownZone=false}
      if (!m.time && $("bulkTime").value) m.time=$("bulkTime").value
    }
    $("verified").checked=false
    checkEdits()
    draw()
  }
  $("selectNone").onclick = () => {
    candidates.forEach(m=>m.selected=false)
    draw()
  }
  $("selectPage").onclick = () => {
    candidates.forEach((m,i)=>m.selected=Math.floor(i/32)===page)
    draw()
  }
  async function finish(save) {
    if (working || !canEdit()) return
    const input = active
    const selected = save ? candidates.filter(m=>m.selected) : []
    if (save) {
      if (!selected.length || selected.length>32) return warn(tr("Choose between 1 and 32 dates for this import."))
      for (const m of selected) {
        try {
          if (!cleanTitle(m.title) || !m.date || !m.time) throw new Error(tr("Enter a name, date and local time for this event."))
          schedule(m)
        } catch (error) {
          const index = candidates.indexOf(m)
          page=Math.floor(index/32)
          draw()
          $("batchRows").children[index%32].open=true
          return warn(tr("Event ")+(index+1)+". "+error.message)
        }
      }
      if (!$("verified").checked) return warn(tr("Check each selected date and confirm the time zones."))
    }
    working = true
    update()
    try {
      let first
      const key = input.method ? input.key : undefined
      let prior = key && await receipt(cove.sql,key)
      if (!prior) {
        try {
          first = await importBatch(cove.sql,selected.map(m=>({...m,title:cleanTitle(m.title)})),key)
        } catch (error) {
          prior = key && await receipt(cove.sql,key)
          if (!prior) throw error
        }
      }
      inbox.delete(input.key)
      let stale=false
      if (first || prior === "saved") {
        try {await onImported(first)} catch {stale=true}
      }
      active=null
      candidates=[]
      visibleRows.clear()
      $("raw").textContent=""
      $("pasted").value=""
      $("batchRows").replaceChildren()
      close()
      notify(stale ? tr("Saved. Reopen the flight log to refresh.") : prior ? tr("Delivery already handled.") : save ? tr("Saved ")+selected.length+chooseText(" mission"+(selected.length===1?"":"s")," 个任务","件","개") : tr("Import dismissed"))
      if (key) await acknowledge(input)
    } catch {warn(tr("Could not confirm this import. Check your connection and try again."))}
    finally {working=false;update()}
  }
  $("batch").oninput=()=>warn()
  $("commitList").onclick=()=>finish(true)
  $("decline").onclick=()=>finish(false)
  $("mail").onclick=()=>{
    if (inbox.size) show(inbox.values().next().value)
    else if (retry.size) acknowledge(retry.values().next().value)
  }
  $("import").onclick=()=>{
    $("pasted").value=""
    openSheet("paste",tr("Import dates"),tr("GROUND CONTROL"))
  }
  $("setup").onclick=async()=>{
    try {if (!(await cove.ui.openChromeSetup()).ok) throw new Error()}
    catch {warn(tr("Open Chrome extension settings in Cove to connect Ask Cove."))}
  }
  $("exampleDates").onclick = () => {
    const year = new Date().getFullYear()+1
    $("pasted").value = [year+tr("-05-12 16:30 Asia/Tokyo · Travel day"),year+tr("-05-13 09:15 Asia/Tokyo · Qualifying round"),year+tr("-05-15 18:00 Asia/Tokyo · Grand final")].join("\n")
  }
  $("parse").onclick=()=>{
    if (!$("pasted").value.trim()) return warn(tr("Paste one or more events to review."))
    show({text:$("pasted").value})
  }
  return {receive,update,fromChat:text=>offer({key:"chat-"+(++chatSerial),text:text.slice(0,12000)}),locked:()=>working}
}
