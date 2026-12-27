import {installDials} from "./picker.js"
import {tr,bindLabels,language,zoneLabel,languageKey,validLanguage} from "./language.js"
import {paintBay,terrain,timeControls} from "./instruments.js"
import {station} from "./station.js"
import {planner} from "./planner.js"
import {intake} from "./intake.js"
import {parsePlan} from "./plans.js"
import {postcard} from "./postcard.js"
import {localZone, wall, schedule, progress, resolve, offsetLabel, dateLabel, shiftDay} from "./clock.js"
import {missions, samples, cleanTitle, suggestions, readRecord, calendar} from "./missions.js"
import {steps, uid, save, list, selectMission, review} from "./storage.js"
import {setDrums} from "./drums.js"
import {observatory} from "./observatory.js"

bindLabels()
const syncDials=installDials()
const $ = id => document.getElementById(id)
const supported = method => !!cove.supports?.(method)
const demo = samples()
const sceneReady = observatory(document.querySelector("#launch canvas"))
const modes = [tr("Countdown"), tr("Total hours"), tr("Target date")]
const sections = ["editor","history","info","sharing","decision","planner","batch","paste","reply"]
const tabs = Array.from($("tabs").children)
let context, scene, rows = [], current, scheduleForCurrent, mode = 0, prevTick
let busy = false, refreshing = false, disconnected = false, version, pending = false
let editor, draftTheme, activeTab = 0, dirty = false, selectedSource, shared
let incoming = [], lastSuggestion, lastActivation
let messageTimer, cheerTimer
const canEdit = () => !disconnected && !context.readOnly && (!context.phone || (context.connected && context.phoneCanEdit))
const active = () => rows.filter(m => !m.archived).sort((a,b) => b.favorite-a.favorite || b.updated-a.updated)
const options = () => current?.sample ? demo : active()

const dials=timeControls(()=>{dirty=true;warn();forecast()},warn)
const sharedUI = {$,openSheet,warn,close,notify,supported,canEdit}
const plans = planner({...sharedUI,active,current:()=>current,saveSample:edit,
  celebrate:(mission,celebration) => {choose(mission); fly(celebration)}
})
const decks = station({active,current:()=>current,samples:demo,editable:canEdit,select:choose,edit,planner:plans,notify})
$("consoleLink").onclick=()=>{
  if (plans.unsaved()) return warn(tr("Save your edits first to track them in Mission control."))
  const {mission,cycle}=plans.focus()
  choose(mission)
  decks.control(mission,cycle)
}
const imports = intake({...sharedUI,getRows:()=>rows,available:()=>!$("sheet").open && !busy,
  onImported:async id=>{
    rows=await list(cove.sql)
    decks.pad()
    display(active().find(item=>item.id===id) || active()[0] || demo[0])
  }
})

function notify(text, persistent = false) {
  clearTimeout(messageTimer)
  $("message").hidden = false
  $("message").textContent = text
  if (!persistent) messageTimer = setTimeout(() => $("message").hidden = true, 3200)
}

function warn(message = "") {
  $("alert").hidden = !message
  $("alert").textContent = message
  if (message) $("alert").scrollIntoView({block:"nearest"})
}

function openSheet(section, title, label) {
  for (const id of sections) $(id).hidden = section !== id
  $("sheet").dataset.panel = section
  $("heading").textContent = title
  $("serial").textContent = label
  warn()
  if (!$("sheet").open) $("sheet").showModal()
  $("sheet").scrollTop = 0
  $("close").focus({preventScroll:true})
}
function close() {
  const panelWasOpen=$("sheet").open
  plans.clear()
  $("sheet").close()
  if (panelWasOpen) decks.refresh()
  dirty = false
  editor = null
  shared = null
  selectedSource = null
  if (pending && !busy) refresh(true)
}
function tryClose() {
  if (busy || plans.locked() || imports.locked()) return
  if (!$("planner").hidden && plans.unsaved()) {
    return confirmChoice(tr("Discard changes?"), tr("Your unsaved plan or memory will be discarded."), tr("Discard"), close,
      () => openSheet("planner",tr("Launch plan"),tr("PREPARATION")))
  }
  if (dirty && !$("editor").hidden) {
    confirmChoice(tr("Discard changes?"), tr("The unsaved changes to this mission will be lost."), tr("Discard"), close, () => openSheet("editor",tr("Mission setup"),tr("FLIGHT PLAN")))
  } else if (!$("decision").hidden) $("cancel").click()
  else close()
}
function confirmChoice(title, question, label, yes, no) {
  openSheet("decision", title, tr("CONFIRMATION"))
  $("question").textContent = question
  $("accept").textContent = label
  $("accept").onclick = yes
  $("cancel").onclick = no
  $("cancel").focus()
}
$("close").onclick = tryClose
$("sheet").oncancel = e => {e.preventDefault();tryClose()}
$("sheet").addEventListener("click", e => {
  if (e.target !== $("sheet")) return
  const r = $("sheet").getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) tryClose()
})

function rules() {
  decks.rules()
  imports.update()
  plans.controls()
  const allowed = canEdit()
  for (const id of ["new","fastNew","fastImport","create","edit","favorite","archive","amend","save"]) $(id).disabled = !allowed || busy
  $("ignite").disabled = !!current?.sample && !allowed
  $("incoming").hidden = !allowed || !incoming.length
  $("append").hidden = !supported("chat.addToDraft")
  $("review").hidden = !supported("ui.reviewContext") || rows.length === 0
  $("png").hidden = !supported("media.export")
  $("file").hidden = !supported("files.save")
  $("shareHint").textContent = !$("append").hidden
    ? tr("Only the text above goes into the editable draft. Private logs stay here.")
    : tr("You can select the preview and copy it. A Chat draft is unavailable on this surface.")
}

function tick(force = false) {
  if (!current) return
  const now = Date.now()
  let {target} = scheduleForCurrent
  const crossed = prevTick !== undefined && prevTick < target.ms && now >= target.ms
  if (now < prevTick || (current.yearly && now >= target.ms+60000)) {
    scheduleForCurrent = schedule(current, now)
    target = scheduleForCurrent.target
    force = true
  }
  const p = progress(target,now,mode)
  setDrums($("drums"),p,force)
  $("state").textContent = p.state === "past" ? tr("T+") : p.state === "due" ? tr("NOW") : tr("T−")
  $("when").textContent = (current.sample ? tr("Sample · ") : "") + dateLabel(target) + " · " + current.zone.replaceAll("_"," ")
  const flightLabel = p.state === "past" ? tr("Replay") : p.state === "due" ? tr("Liftoff!") : tr("Test flight")
  $("ignite").textContent = current.sample ? tr("Set date") : flightLabel
  $("flight").textContent = flightLabel
  $("launch").title = flightLabel
  $("launch").setAttribute("aria-label",flightLabel + tr(" for ") + current.title)
  if (!$("info").hidden) {
    if (force) updateInfo()
    $("counter").textContent = p.label
  }
  if (crossed && p.state === "due") fly(true)
  prevTick = now
}

function display(m, force = true) {
  current = m
  scheduleForCurrent = schedule(m)
  prevTick = undefined
  const theme = missions[m.theme]
  scene.setTheme(theme)
  clearTimeout(cheerTimer)
  $("cheer").hidden = true
  $("badge").textContent = theme.glyph
  $("name").textContent = m.title
  $("title").title = m.title + tr(" · Open flight log")
  $("title").setAttribute("aria-label",m.title + tr(" · Open flight log"))
  $("favorite").setAttribute("aria-pressed",!!m.favorite)
  $("favorite").title = m.favorite ? tr("Remove from favorites") : m.sample ? tr("Save as a favorite") : tr("Add to favorites")
  $("edit").title = m.sample ? tr("Customize sample") : tr("Edit mission")
  $("ignite").dataset.saved = !m.sample
  for (const id of ["prev","next"]) $(id).disabled = options().length < 2
  rules()
  tick(force)
}
function choose(m) {
  if (!m || busy) return
  if ($("sheet").open) decks.pad()
  close()
  display(m)
  if (canEdit() && !m.sample) {
    const s = selectMission(m.id)
    cove.sql.execute(s.sql,s.params).catch(() => notify(tr("Could not remember this selection.")))
  }
}
function step(by) {
  const items = options()
  if (items.length > 1) choose(items[(items.findIndex(m => m.id === current.id)+by+items.length)%items.length])
}
function fly(automatic = false) {
  scene.launch()
  const text = automatic || Date.now() >= scheduleForCurrent.target.ms ? missions[current.theme].cheer : tr("All systems go!")
  $("cheer").hidden = false
  $("cheer").textContent = text
  clearTimeout(cheerTimer)
  cheerTimer = setTimeout(() => $("cheer").hidden = true,4600)
}
function switchMode(index, quiet = false) {
  mode = (index+3)%3
  $("knob").style.setProperty("--angle",[0,76,-76][mode]+"deg")
  for(const [i,lamp] of Array.from($("lamps").children).entries()) lamp.setAttribute("aria-pressed",mode===i)
  $("knob").setAttribute("aria-label",tr(modes[mode])+tr(". Turn to change display"))
  if (!quiet) { tick(true); notify(tr(modes[mode])) }
}
$("prev").onclick = () => step(-1)
$("next").onclick = () => step(1)
$("launch").onclick = () => fly()
$("ignite").onclick = () => current.sample ? edit(current) : fly()
$("edit").onclick = () => edit(current)
$("new").onclick = $("create").onclick = () => edit()
$("favorite").onclick = () => {
  if (current.sample) edit({...current,favorite:1})
  else store({...current,favorite:!current.favorite},current.favorite ? tr("Removed from favorites") : tr("Added to favorites"))
}
Array.from($("lamps").children).forEach((lamp,i) => lamp.onclick = () => switchMode(i))
let pointer, dragged
$("knob").onpointerdown = e => {
  dragged = false
  pointer = {id:e.pointerId, x:e.clientX, mode}
  $("knob").setPointerCapture(e.pointerId)
}
$("knob").onpointermove = e => {
  if (pointer?.id !== e.pointerId || Math.abs(e.clientX-pointer.x)<11) return
  const next = (pointer.mode+(e.clientX-pointer.x > 0 ? 1 : 2))%3
  dragged = true
  if (next !== mode) switchMode(next)
}
$("knob").onlostpointercapture = () => pointer = null
$("knob").onclick = e => {if(!dragged || !e.detail) switchMode(mode+1)}
document.addEventListener("keydown",e => {
  if (decks.visible() || $("sheet").open || !current || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault()
    const n = e.key === "ArrowLeft" ? -1 : 1
    if (e.target === $("knob")) switchMode(mode+n)
    else step(n)
  }
})

async function store(m, message = tr("Mission saved")) {
  if (busy || !canEdit()) return
  busy = true
  rules()
  try {
    const focus = m.archived ? (active().find(item => item.id !== m.id)?.id || "") : m.id
    if (m.seed) m.seedCycle=schedule(m).target.date
    await save(cove.sql, m, focus)
    rows = await list(cove.sql)
    display(rows.find(row => row.id === focus) || active()[0] || demo[0])
    if (selectedSource) incoming = incoming.filter(item => item !== selectedSource)
    selectedSource = null
    close()
    if(m.seed || decks.visible() && !m.updated) decks.control(current)
    notify(message)
  } catch (error) {
    const message = error.message === "conflict"
      ? tr("This mission changed elsewhere. Copy your edits and reopen it.")
      : tr("Could not confirm the save. Check the flight log and your connection before retrying.")
    if ($("sheet").open) warn(message)
    else notify(message)
    pending = true
  } finally {
    busy = false
    rules()
    if (pending && !$("sheet").open) refresh(true)
  }
}

function updateInfo() {
  const m = current, theme = missions[m.theme], {target,first} = scheduleForCurrent
  terrain($("briefScreen"),m.theme)
  $("stamp").textContent = (m.sample ? tr("SAMPLE  /  ") : "") + theme.name.toUpperCase()
  $("subject").textContent = m.title
  $("itinerary").textContent = dateLabel(target) + "\n" + m.zone + " (" + offsetLabel(target.ms,m.zone)+")"
  const elapsed = Math.floor((Date.now()-first.ms)/86400000)
  $("origin").textContent = (m.yearly ? tr("Every year from ") + m.date : tr("One flight")) +
    (elapsed>0 ? " · " + elapsed.toLocaleString("en-US") + tr(" days since the start") : "") +
    (target.shifted ? tr(" · Adjusted for a clock change") : "")
  $("memo").textContent = m.note || ""
  $("idea").textContent = "✦  " + theme.idea
  $("amend").textContent = m.sample ? tr("Set date") : tr("Edit")
}
function openInfo() {
  updateInfo()
  openSheet("info",tr("Mission brief"),tr("FLIGHT ") + String(current.theme+1).padStart(2,"0"))
  tick()
}
$("details").onclick = $("drums").onclick = openInfo
$("amend").onclick = () => edit(current)
$("flight").onclick = () => {close();fly()}

function themeChoice(index, suggest = false) {
  const theme = missions[index]
  if (suggest) {
    if (!$("titleInput").value.trim() || missions.some(m => m.title === $("titleInput").value))
      $("titleInput").value = theme.title
    $("yearly").checked = theme.yearly
    dirty = true
  }
  draftTheme = index
  paintBay(theme)
  $("note").placeholder = theme.prompt
  Array.from($("themes").children).forEach((button,i) => button.setAttribute("aria-pressed",i===index))
  if (suggest) forecast()
}
for (const theme of missions) {
  const button = document.createElement("button")
  button.type = "button"
  const glyph = document.createElement("span")
  glyph.textContent = theme.glyph
  glyph.setAttribute("aria-hidden","true")
  button.append(glyph,theme.name)
  button.onclick = () => themeChoice(theme.id,true)
  $("themes").append(button)
}

function plan() {
  return {
    ...editor, title:cleanTitle($("titleInput").value), theme:draftTheme, date:$("date").value, time:$("time").value,
    zone:$("zone").value, yearly:$("yearly").checked, later:$("later").value==="1",
    note:$("note").value.trim()
  }
}
function forecast() {
  syncDials()
  $("fold").hidden = true
  try {
    const m = plan()
    if (!m.date || !m.time) throw new Error(tr("Choose a date and local time to see the countdown."))
    const {matches} = resolve(m.date,m.time,m.zone)
    if (matches.length === 2) {
      $("fold").hidden = false
      const i = +m.later
      $("later").replaceChildren(...matches.map((ms,k) => new Option((k?tr("Second"):tr("First"))+" · "+offsetLabel(ms,m.zone),String(k))))
      $("later").selectedIndex = i
    }
    const {target} = schedule(m)
    dials.update(target)
    $("forecast").textContent = dateLabel(target) + " · " + progress(target).label +
      (m.yearly && m.date.endsWith("02-29") ? tr(". Feb 28 in non-leap years.") : "") +
      (target.shifted ? tr(" · Moved forward for daylight saving.") : "")
    return true
  } catch (error) {
    dials.update(null)
    $("forecast").textContent = error.message
    return false
  }
}
$("missionForm").oninput = () => {dirty=true;warn();forecast()}
$("titleInput").onkeydown = e => {if (e.key === "Enter" && !e.isComposing) $("save").click()}
$("save").onclick = e => {
  e.preventDefault()
  if (!forecast()) { $("time").focus(); return warn(tr("Check the launch time before saving.")) }
  const m = plan()
  if (!m.title) { $("titleInput").focus(); return warn(tr("Name your mission before saving.")) }
  if ($("fold").hidden) m.later = false
  store(m)
}
$("archive").onclick = () => confirmChoice(tr("Archive mission?"), tr("Keep the mission in the archive and remove it from the dial. Unsaved changes will be discarded."), tr("Archive"),
  () => store({...editor,archived:true},tr("Mission archived")), () => openSheet("editor",tr("Edit mission"),tr("FLIGHT PLAN")))
function zones() {
  const available = Intl.supportedValuesOf?.("timeZone") || []
  const values = [...new Set([localZone(),"UTC",...available])]
  $("zone").replaceChildren(...values.map(zone => new Option(zoneLabel(zone),zone)))
}
function edit(m, fromChat = false) {
  if (!canEdit()) return
  const existing = m?.updated && !fromChat
  const zone = m?.zone || localZone()
  selectedSource = fromChat ? m : null
  editor = existing ? m : {id:uid(),favorite:!!m?.favorite,seed:m?.seed}
  $("seed").hidden=!editor.seed
  $("source").hidden = !fromChat
  if (fromChat) {
    $("quote").textContent = m.source
    $("choices").hidden = incoming.length < 2
    $("choices").replaceChildren(...incoming.map((n,i) => new Option((i+1)+". "+(n.title || n.date || tr("New mission")),String(i))))
    $("choices").selectedIndex = incoming.indexOf(m)
    $("hint").textContent = m.unknownZone ? tr("Unknown time zone. Check the suggested local zone.") : tr("Check the name, date and time zone before saving.")
  }
  $("titleInput").value = m?.title || ""
  $("date").value = m ? m.date : shiftDay(wall(Date.now(),zone).date,7)
  $("time").value = m ? m.time : "09:00"
  if (!Array.from($("zone").options).some(opt => opt.value === zone)) $("zone").add(new Option(zone,zone))
  $("zone").value = zone
  $("later").replaceChildren(new Option(tr("First"),"0"),new Option(tr("Second"),"1"))
  $("later").value = m?.later ? "1" : "0"
  $("yearly").checked = !!(m?.yearly ?? true)
  $("note").value = m?.note || ""
  $("archive").hidden = !existing
  $("save").textContent = existing ? tr("Save changes") : tr("Save mission")
  themeChoice(m?.theme || 0)
  dials.reset()
  forecast()
  dirty = false
  openSheet("editor", fromChat ? tr("Review mission") : existing ? tr("Edit mission") : tr("New mission"),tr("FLIGHT PLAN"))
}
$("choices").onchange = () => {
  const chosen = incoming[$("choices").selectedIndex]
  if (!dirty) return edit(chosen,true)
  $("choices").selectedIndex = incoming.indexOf(selectedSource)
  confirmChoice(tr("Switch event?"), tr("Discard unsaved edits to this event?"), tr("Switch"), () => edit(chosen,true),
    () => openSheet("editor",tr("Review mission"),tr("FLIGHT PLAN")))
}

function showHistory() {
  const now = Date.now()
  tabs.forEach((tab,i) => tab.setAttribute("aria-pressed",i === activeTab))
  const term = $("search").value.trim().toLowerCase()
  $("logCount").nextElementSibling.textContent=activeTab===5?tr("Plans"):tr("Flights")
  if (activeTab===5) return plans.agenda(term)
  const items = (activeTab === 4 ? demo : rows).filter(m => {
    if (!m.title.toLowerCase().includes(term)) return false
    if (activeTab === 3) return m.archived
    if (m.archived) return false
    return activeTab === 1 ? m.favorite : true
  }).map(m => {
    const {target} = schedule(m,now)
    return { m, target, p:progress(target,now) }
  }).filter(({p}) => activeTab !== 2 || p.state === "past")
  items.sort((a,b) => {
    if (a.p.state === "past" && b.p.state === "past") return b.target.ms - a.target.ms
    if (a.p.state === "past") return 1
    if (b.p.state === "past") return -1
    return a.target.ms - b.target.ms
  })
  $("logCount").textContent=String(items.length).padStart(2,"0")
  $("rows").replaceChildren()
  if (!items.length) {
    const empty = document.createElement("p")
    empty.textContent = term ? tr("No matches. Try a shorter name.") : [
      tr("Save a mission to start your flight log."),
      tr("Tap the silver heart to keep a mission here."),
      tr("Completed one-time missions will appear here."),
      tr("No archived missions yet.")
    ][activeTab]
    $("rows").append(empty)
  }
  for (const {m,target,p} of items) {
    const row = document.createElement("div")
    row.className = "entry"
    const button = document.createElement("button")
    const glyph = document.createElement("span")
    terrain(row,m.theme)
    const [year,month,day]=target.date.split("-")
    const calendar=document.createElement("span")
    calendar.className="logDay"
    const number=document.createElement("strong")
    number.textContent=day
    calendar.append([tr("JAN"),tr("FEB"),tr("MAR"),tr("APR"),tr("MAY"),tr("JUN"),tr("JUL"),tr("AUG"),tr("SEP"),tr("OCT"),tr("NOV"),tr("DEC")][Number(month)-1],number,year)
    button.append(calendar)
    glyph.setAttribute("aria-hidden","true")
    glyph.className="logWorld"
    const data = document.createElement("div")
    const title = document.createElement("bdi")
    title.textContent = m.title
    const detail = document.createElement("small")
    detail.textContent = (m.favorite ? "♥ " : "") + dateLabel(target) + " · " + m.zone.replaceAll("_"," ") + " · " + p.label
    data.append(title,detail)
    button.append(glyph,data)
    button.onclick = () => {
      if (m.archived) {
        const note = document.createElement("p")
        note.textContent = m.note || tr("No private log.")
        note.dir = "auto"
        if (data.lastChild === detail) data.append(note)
        else data.lastChild.remove()
      } else choose(m)
    }
    row.append(button)
    if (!m.archived) {
      const plan = document.createElement("button")
      plan.textContent=tr("Plan")
      plan.setAttribute("aria-label",tr("Plan for ")+m.title)
      plan.onclick=()=>plans.start(m)
      row.append(plan)
    }
    if (m.archived && canEdit()) {
      const restore = document.createElement("button")
      restore.textContent = tr("Restore")
      restore.onclick = () => store({...m,archived:false},tr("Mission restored"))
      row.append(restore)
    }
    $("rows").append(row)
  }
}
tabs.forEach((tab,i) => tab.onclick = () => { activeTab = i;showHistory() })
$("search").oninput = showHistory
$("title").onclick = $("log").onclick = () => {
  activeTab = current.sample ? 4 : 0
  $("search").value = ""
  showHistory()
  openSheet("history",tr("Flight log"),tr("MISSION INDEX"))
}

$("share").onclick = () => {
  const now = Date.now()
  shared = {mission:current,target:schedule(current,now).target}
  postcard($("postcard"),scene,current,shared.target,now)
  $("draft").value = [
    current.title + " · " + progress(shared.target,now).label,
    dateLabel(shared.target) + " · " + current.zone + " (" + offsetLabel(shared.target.ms,current.zone) + ")",
    (current.yearly ? tr("Every year from ") + current.date + " · " : "") + tr("As of ") + new Date(now).toISOString().slice(0,16).replace("T"," ") + " UTC"
  ].join("\n")
  $("calendarInfo").textContent = tr("One hour starting ") + dateLabel(shared.target) + " · " + current.zone +
    tr(". This occurrence only. Remove the final .txt before importing into Calendar.")
  rules()
  openSheet("sharing",tr("Share mission"),tr("TRANSMISSION"))
}
async function transfer(button, invoke, check, text) {
  button.disabled = true
  warn()
  try {
    const result = await invoke()
    if (!$("sheet").open || $("sharing").hidden) return
    if (check(result)) {close();notify(text)}
    else warn(tr("Canceled. Your mission is unchanged."))
  } catch {
    if (!$("sharing").hidden) warn(tr("Could not complete this request. Check Cove access and try again."))
  } finally {
    button.disabled = false
  }
}
$("append").onclick = () => {
  if (!$("draft").value.trim()) return warn(tr("Write a countdown to share first."))
  transfer($("append"), () => cove.chat.addToDraft($("draft").value.trim()), r => r.ok, tr("Added to your Chat draft"))
}
$("review").onclick = () => transfer($("review"), () => cove.ui.reviewContext(), r => r.ok, tr("Select records in Cove"))
$("png").onclick = () => transfer($("png"), () => cove.media.export({
  name:"liftoff-" + shared.target.date + ".png", dataUrl:$("postcard").toDataURL("image/png")
}), r => r.downloaded, tr("Postcard download started"))
$("export").onclick = () => transfer($("export"), () => cove.files.save({
  name:"liftoff-" + shared.target.date + ".ics.txt", text:calendar(shared.mission, shared.target)
}), r => r.downloaded, tr("Download started · Remove .txt to import"))

function receive(ctx) {
  if (ctx.surface !== "panel") return
  const handoff = ctx.handoff
  let events
  if (handoff && lastActivation !== handoff.id) {
    lastActivation = handoff.id
    const items = handoff.snapshot?.items
    const parsed = Array.isArray(items) ? items.slice(0,32).map(item => readRecord(item)) : []
    let pick
    if (typeof handoff.text === "string" && handoff.text.length <= 4096) {
      try {
        const choice = JSON.parse(handoff.text)
        if (choice?.version === 1 && Number.isInteger(choice.index) && parsed[choice.index]) pick = choice.index
      } catch { /* Keep the complete selection available for review. */ }
    }
    events = parsed.flatMap((record,i) => record && (pick === undefined || pick === i)
      ? [{...record.mission,source:items[i].content}] : [])
    if (!events.length) notify(tr("Could not read that saved selection."))
  } else if (ctx.suggestedText?.text && lastSuggestion !== ctx.suggestedText.text) {
    lastSuggestion = ctx.suggestedText.text
    const report={}
    const steps=parsePlan(lastSuggestion,report)
    if (steps.length) return plans.receive(steps,report.skipped)
    events = suggestions(lastSuggestion)
    if (events.length>1) return imports.fromChat(lastSuggestion)
  }
  if (!events?.length) return
  incoming = incoming.concat(events).slice(-64)
  rules()
  if (!$("sheet").open && canEdit()) edit(events[0],true)
  else notify(tr("An event is ready for review."))
}
$("incoming").onclick = () => edit(incoming[0],true)

async function refresh(force = false) {
  if (busy || refreshing || context?.phone && !context.connected) return
  if ($("sheet").open) { pending = true;return }
  refreshing = true
  try {
    const next = supported("sql.dataVersion") ? await cove.sql.dataVersion() : undefined
    if (!force && next === version) return
    const all = await list(cove.sql)
    const preferred=await preferredLanguage()
    if (busy || $("sheet").open) {pending = true;return}
    version = next
    pending = false
    if(!viewLanguage && preferred!==document.documentElement.lang && !writingLanguage)applyLanguage(preferred)
    rows = all
    disconnected = false
    const updated = active().find(m => m.id === current?.id)
    if (!current?.sample && (!updated || current.revision !== updated.revision)) display(updated || active()[0] || demo[0])
    rules()
  } catch {
    pending = true
    if (context.phone) disconnected = true
    rules()
    notify(tr("Could not refresh. Check your connection."))
  } finally { refreshing = false }
}

function handleContext(ctx) {
  const old = context
  context = ctx
  document.documentElement.dataset.surface=ctx.surface
  if(ctx.surface==="panel" && $("language").parentElement!==$("panelTools"))$("panelTools").append($("language"))
  else if(ctx.surface!=="panel" && $("language").parentElement===$("panelTools"))document.querySelector(".strip nav").before($("language"))
  $("fastNew").disabled=$("fastImport").disabled=!canEdit()
  if (ctx.phone && !ctx.connected) {
    disconnected = true
    notify(tr("Phone offline · Saving paused"),true)
  } else if (ctx.phone && old && !old.connected) {
    // Recheck the current copy before enabling an interrupted phone edit.
    disconnected = true
    list(cove.sql).then(all => {
      if (!context.connected) return
      rows = all
      disconnected = false
      rules()
      notify(tr("Connected · Saved missions refreshed"))
      refresh(true)
    }).catch(() => notify(tr("Reconnect and reopen Liftoff."),true))
  } else if (ctx.phone && !ctx.phoneCanEdit && old?.phoneCanEdit !== false) {
    notify(tr("Read only · Enable phone edits on your Mac"))
  }
  rules()
  imports.receive(ctx)
  receive(ctx)
}

async function open() {
  await cove.ready
  context = cove.ui.getContext()
  if (context.phone && !context.connected) {
    notify(tr("Waiting for your Mac to reconnect…"),true)
    await new Promise(resolve => {
      const stop = cove.ui.onContextChange(next => {
        if (next.connected) {
          context = next
          queueMicrotask(() => {stop(); resolve()})
        }
      })
    })
  }
  scene = await sceneReady
  if (!context.phone) await cove.sql.migrate(steps)
  if (!context.phone && supported("actions.register")) cove.actions.register("missions.list", input => review(cove.sql,input))
  if (supported("sql.dataVersion")) version = await cove.sql.dataVersion()
  rows = await list(cove.sql)
  applyLanguage(await preferredLanguage())
  const [selection] = await cove.sql.query("SELECT mission FROM selection WHERE slot=1")
  switchMode(0,true)
  display(active().find(m => m.id === selection?.mission) || active()[0] || demo[0],false)
  $("app").inert = false
  if ("requestIdleCallback" in window) window.requestIdleCallback(decks.warmScenes,{timeout:500})
  else setTimeout(decks.warmScenes,40)
  $("message").hidden = true
  handleContext(cove.ui.getContext())
  cove.ui.onContextChange(handleContext)
  setInterval(() => { if (!document.hidden) tick() },500)
  setInterval(() => { if (!document.hidden && supported("sql.dataVersion")) refresh(pending) },6000)
  document.addEventListener("visibilitychange", () => {if (!document.hidden) {tick();refresh(true)}})
}
open().catch(() => notify(tr("Unable to open Liftoff. Reconnect and reopen the app in Cove."),true))

let writingLanguage=0,viewLanguage=false
async function preferredLanguage(){
  try {
    const [row]=await cove.sql.query("SELECT value FROM settings WHERE key='language'")
    return validLanguage(row?.value)
  } catch {return "en"}
}
function applyLanguage(code){
  language(code)
  for(const m of demo)m.title=missions[m.theme].title
  for(const [i,key] of Array.from($("themes").children).entries())key.lastChild.data=missions[i].name
  zones()
  syncDials()
  if(!current)return
  switchMode(mode,true)
  display(current,false)
  decks.relabel()
  syncDials()
}
languageKey(async code=>{
  if($("sheet").open)return
  writingLanguage++
  try {
    applyLanguage(code)
    viewLanguage=!canEdit()
    if(!viewLanguage) await cove.sql.execute("INSERT INTO settings(key,value) VALUES ('language',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",[code])
    else notify(tr("Read only. Language changed for this view only."))
  }catch{viewLanguage=true;notify(tr("Language changed for this view. Could not save the preference."))}
  finally{writingLanguage--}
})

$("fastNew").onclick=()=>edit()
$("fastAgenda").onclick=()=>{$("log").click();$("checkTab").click()}
$("fastImport").onclick=()=>$("import").click()
