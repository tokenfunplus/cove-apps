import {tr} from "./language.js"
import {terrain} from "./instruments.js"
import {agendaRows, buildPlan, daysLeft, describePlan, currentCycles, reflection, parsePlan, revisedSteps, maxSteps, safeTask, planPrompt, followUp} from "./plans.js"
import {planRows, readPlans, writePlan} from "./storage.js"
import {shiftDay, wall} from "./clock.js"
import {missions} from "./missions.js"

function el(tag,text,cls) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (cls) node.className = cls
  return node
}

export function planner({$,openSheet,warn,close,notify,supported,canEdit,current,active,celebrate,saveSample}) {
  let m, dates, plans, plan, draft, editing, writing = false, session = 0, request = 0, generating = false
  let pendingChat = [], skippedSteps = false, reviewingChat = false, removed=[], routeIndex=0
  const days = () => daysLeft(m,plan.cycle)
  const allowed = () => !writing && canEdit() && !m?.archived
  const exists = () => !!plan?.revision
  function controls() {
    const supportsAI = supported("ai.generate") || supported("ai.generateLocal")
    $("aiBox").hidden = !supportsAI || !allowed() || !!m?.sample
    $("engine").hidden = !supported("ai.generateLocal") || !supported("ai.generate")
    $("stopAI").hidden = !generating
    $("generate").disabled = generating
    $("checklistDraft").hidden = !!m?.sample || !supported("chat.addToDraft") || !plan?.items?.some(item => !item.done) || editing
    $("savePlan").disabled = !allowed() || generating || draft?.length>maxSteps
    $("stampMemory").disabled = !allowed() || generating
    $("memory").readOnly=!allowed()
    $("localOnly").disabled=generating
    $("aiGoal").readOnly=generating
    $("consoleLink").hidden = editing || generating || !plan?.items?.length || !!m?.sample
    $("pickRoute").hidden = !allowed() || editing || generating
    $("editPlan").hidden = !plan?.items?.length || !exists() || !allowed() || editing || generating
    $("editActions").hidden = !editing
    $("keep").hidden = editing || !!m?.sample
    $("cycle").disabled = editing || writing || generating || ($("memory").value.trim() !== (plan?.memory || ""))
    $("stampFlight").disabled = writing || generating || ($("memory").value.trim() !== (plan?.memory || ""))
    $("replyPlan").hidden = !pendingChat.length
    $("saveSample").hidden = !m?.sample || !canEdit()
    $("routePreview").hidden = !allowed() || !plan || plan.items.length>0 || editing || generating || !!m?.sample
    $("undoStep").hidden = !editing || !removed.length
    $("undoStep").disabled = draft?.length>=maxSteps
    $("addStep").disabled = draft?.length>=maxSteps
    $("planItems").querySelectorAll("input[type=checkbox]").forEach(box => box.disabled = !allowed() || !!m?.sample || generating)
    $("usePrevious").hidden = !plans?.some(row=>row.items.length && row.cycle!==plan?.cycle)
    $("modelLabel").textContent = !supported("ai.generateLocal") ? tr("Uses the model selected in Cove, which may be remote.") :
      !supported("ai.generate") || $("localOnly").checked ? tr("Uses a configured on-device model.") : tr("Uses the model selected in Cove, which may be remote.")
    $("generate").textContent = generating ? tr("Planning…") : tr("Generate plan")
  }
  function stop() {
    if (!generating) return
    request++
    generating=false
    if (supported("ai.cancel")) cove.ai.cancel().catch(()=>{})
    $("aiStatus").textContent = tr("Canceled. Your checklist is unchanged.")
    controls()
  }
  function clear() {
    reviewingChat=false
    session++
    stop()
    editing=false
    draft=null
    $("aiGoal").value=""
    $("planChat").value=""
    $("memory").value=""
  }

  const routes=[["short",tr("Essentials")],["surprise",tr("A little surprise")],["full",tr("Full countdown")]]
  function preview(index) {
    routeIndex=(index+routes.length)%routes.length
    const [code,title]=routes[routeIndex]
    const items=buildPlan(m.theme,days(),code)
    $("routeName").textContent=tr(title)
    $("routeIndex").textContent="0"+(routeIndex+1)+" / 03"
    $("routeList").replaceChildren(...items.map(item=>{
      const li=el("li")
      li.append(el("span",shiftDay(plan.cycle,-item.before).slice(5)),el("bdi",item.text))
      return li
    }))
    $("adoptRoute").textContent=tr("Customize ")+items.length+tr(" steps")
  }
  $("nextRoute").onclick=()=>preview(routeIndex+1)
  $("prevRoute").onclick=()=>preview(routeIndex-1)
  $("adoptRoute").onclick=()=>edit(buildPlan(m.theme,days(),routes[routeIndex][0]))
  function view() {
    const items = editing ? draft : plan.items
    const summary = describePlan(items,plan.cycle,wall(Date.now(),m.zone).date)
    $("aiScope").textContent = tr("Cove receives only the goal below, the ") + missions[m.theme].name.toLowerCase() + tr(" theme and ") + Math.max(0,days()) + tr(" days remaining. Private notes and source text stay here.")
    terrain($("planName").parentElement,m.theme)
    $("planBody").dataset.editing=editing?"true":"false"
    if(!items.length && !editing) preview(routeIndex)
    $("planProgress").parentElement.hidden=!items.length
    $("lampline").replaceChildren(...items.map(item=>el("i",null,item.done?"lit":"")))
    $("planName").textContent = m.title
    $("planWhen").textContent = plan.cycle+" · "+m.zone
    $("planCount").textContent = summary.done+" / "+summary.total
    $("planProgress").max = Math.max(1,summary.total)
    $("planProgress").value = summary.done
    $("focus").textContent = editing ? tr("Adjust the days before launch and the action. Save to start tracking.") :
      !items.length ? tr("Choose a route to start a checklist.") : summary.task ? summary.label+" · "+summary.task : missions[m.theme].cheer
    $("planItems").replaceChildren()
    $("usePrevious").textContent = tr("Reuse last plan")
    $("reviewDraft").hidden=true
    items.forEach((task,i)=>{
      const row = el("div",null,"step")
      if (editing && reviewingChat && task.done) {
        row.append(el("span","✓"),el("bdi",task.text+tr(" · Done")))
      } else if (editing) {
        const offset = el("input")
        offset.type="number"
        offset.min=0
        offset.max=3650
        offset.value=task.before
        offset.setAttribute("aria-label",tr("Days before launch for step ")+(i+1))
        const input = el("textarea")
        input.rows=2
        input.dir="auto"
        input.value=task.text
        input.maxLength=180
        input.setAttribute("aria-label",tr("Step ")+(i+1))
        input.oninput=()=>{task.text=input.value}
        const label=el("label",tr("T−"))
        const when=el("small")
        const setDate=()=>{
          task.before=offset.valueAsNumber
          when.textContent=Number.isInteger(task.before) && task.before>=0 && task.before<=3650 ? shiftDay(plan.cycle,-task.before).slice(5) : tr("Check")
        }
        offset.oninput=setDate
        setDate()
        label.append(offset,when)
        const remove=el("button","×")
        remove.setAttribute("aria-label",tr("Remove step ")+(i+1))
        remove.onclick=()=>{
          removed.push({index:i,item:draft.splice(i,1)[0]})
          view()
          const row=$("planItems").children[Math.min(i,draft.length-1)]
          ;(row?.querySelector("button") || $("undoStep")).focus({preventScroll:true})
        }
        row.append(label,input,remove)
      } else {
        const label = el("label")
        const box = el("input")
        box.type="checkbox"
        box.checked=task.done
        box.onchange=async()=>{
          const items = plan.items.map((item,j)=>j===i ? {...item,done:box.checked} : item)
          if (!(await persist({...plan,items},true))) box.checked=task.done
          else $("planItems").children[i]?.querySelector("input")?.focus({preventScroll:true})
        }
        const info=el("span")
        const description=el("bdi",task.text)
        const due=shiftDay(plan.cycle,-task.before)
        const today=wall(Date.now(),m.zone).date
        const when = el("small",tr("T−")+task.before+" · "+due+(task.done?tr(" · Done"):due===today?tr(" · Today"):due<today?tr(" · Overdue"):""))
        info.append(when,description)
        label.append(box,info)
        row.append(label)
      }
      $("planItems").append(row)
    })
    $("blank").hidden = !!m.sample
    $("cancelPlan").hidden = !!m.sample
    $("savePlan").hidden = !!m.sample
    $("addStep").hidden = !!m.sample
    $("aiBox").open=false
    $("newRoute").textContent = exists() ? tr("Try a new route") : tr("Choose a route")
    $("aiWrap").hidden = editing
    $("editActions").hidden = !editing
    if (editing && items.length>maxSteps) $("focus").textContent=tr("Over 16 steps. Remove a proposed action to save. Completed steps stay checked.")
    $("planStatus").textContent = m.sample ? tr("Sample · Save a mission to track your own steps.") : ""
    controls()
  }

  async function persist(candidate,quiet=false) {
    if (!allowed() || m.sample || generating) return false
    writing=true
    controls()
    warn()
    try {
      plan=await writePlan(cove.sql,m.id,candidate)
      plans=[plan,...plans.filter(p=>p.cycle!==plan.cycle)].sort((a,b)=>b.cycle.localeCompare(a.cycle))
      editing=false
      draft=null
      view()
      $("planStatus").textContent = quiet ? tr("Progress saved") : tr("Plan saved for ")+plan.cycle
      return true
    } catch (error) {
      warn(error.message==="conflict" ? tr("This plan changed elsewhere. Reopen the plan before editing further.") : tr("Could not save this plan. Check your connection and try again."))
      return false
    } finally {writing=false;controls()}
  }

  function edit(items) {
    warn()
    if (m.sample) { plan.items=items; view(); return }
    removed=[]
    draft=items.map(item=>({...item}))
    editing=true
    view()
    $("planItems").scrollIntoView({block:"nearest"})
  }

  function chooseCycle(cycle,fromChat) {
    routeIndex=0
    removed=[]
    plan=plans.find(p=>p.cycle===cycle) || {cycle,items:[],stamp:0,memory:""}
    if (m.sample) plan.items=buildPlan(m.theme,days(),"surprise")
    $("memory").value=plan.memory
    $("memory").readOnly=!canEdit()
    $("memory").placeholder=tr("Keep one detail from this flight…")
    $("stampDate").textContent=plan.stamp ? tr("Recorded ")+wall(plan.stamp,m.zone).date+" · "+plan.cycle : reflection(m.theme)
    $("stampMemory").textContent=plan.stamp ? tr("Update memory") : tr("Save memory")
    $("stampFlight").textContent=days()<=0 ? tr("Celebrate") : tr("Test flight")
    $("aiStatus").textContent=""
    $("aiGoal").value=""
    $("pickRoute").open=!!m.sample || !plan.items.length
    $("planBody").dataset.sample=m.sample?"true":"false"
    for (const button of $("routes").querySelectorAll("[data-route]")) {
      if(m.sample) button.setAttribute("aria-pressed",button.dataset.route==="surprise")
      else button.removeAttribute("aria-pressed")
    }
    reviewingChat=!!fromChat
    if (fromChat) edit(revisedSteps(plan.items,fromChat))
    else view()
  }
  async function start(mission,fromChat,cycle) {
    if (writing) return
    clear()
    const round = session
    m=mission
    plans=[]
    plan=null
    $("planBody").hidden=true
    $("planLoading").hidden=false
    openSheet("planner",tr("Launch plan"),tr("PREPARATION"))
    try {
      const records=mission.sample?[]:await readPlans(cove.sql,mission.id)
      if (round!==session) return
      plans=records
      dates=Array.from(new Set([...currentCycles(m),...plans.map(p=>p.cycle)]))
      $("cycle").replaceChildren(...dates.map((date,i)=>new Option(date+(i===0?tr(" · Current"):tr(" · Earlier")),date)))
      $("cycle").hidden=dates.length<2
      $("planBody").hidden=false
      $("planLoading").hidden=true
      $("cycle").value=dates.includes(cycle)?cycle:dates[0]
      chooseCycle($("cycle").value,fromChat)
    } catch { if (round===session) warn(tr("Could not load this plan. Reopen it to try again.")) }
  }

  $("memory").oninput=controls
  $("cycle").onchange=()=>chooseCycle($("cycle").value)
  $("toPlan").onclick=()=>start(current())
  $("saveSample").onclick=()=>saveSample({...m,seed:plan.items})
  $("editPlan").onclick=()=>edit(plan.items)
  $("cancelPlan").onclick=()=>{reviewingChat=false;editing=false;draft=null;warn();view()}
  $("savePlan").onclick=async()=>{
    const items=draft.map(item=>safeTask(item.text,item.before,item.done))
    if (!items.length || items.length>maxSteps || items.includes(null)) return warn(tr("Use 1–16 steps. Give each a short action and 0–3650 whole days before launch."))
    if (await persist({...plan,items:items.sort((a,b)=>b.before-a.before)}) && reviewingChat) {if (reviewingChat===true) pendingChat=[];reviewingChat=false;controls()}
  }
  $("undoStep").onclick=()=>{
    if(!editing || !removed.length || draft.length>=maxSteps) return
    const {index,item}=removed.pop()
    draft.splice(index,0,item)
    view()
    $("planItems").children[index].querySelector("textarea").focus()
  }
  $("addStep").onclick=()=>{
    draft.push({text:"",before:0,done:false})
    view()
    $("planItems").lastChild.querySelector("textarea").focus()
  }
  $("stampMemory").onclick=async()=>{
    const memory=$("memory").value.trim()
    if (!memory) return warn(tr("Write one memory to save this milestone."))
    if (await persist({...plan,memory,stamp:plan.stamp || Date.now()})) {
      $("stampDate").textContent=tr("Recorded ")+wall(plan.stamp,m.zone).date+" · "+plan.cycle
      $("stampMemory").textContent=tr("Update memory")
      $("planStatus").textContent=tr("Memory saved · ")+plan.cycle
    }
  }
  $("stampFlight").onclick=()=>celebrate(m,days()<=0)
  $("usePrevious").onclick=()=>edit(plans.find(p=>p.cycle!==plan.cycle && p.items.length).items.map(t=>({...t,done:false})))
  $("blank").onclick=()=>edit([{text:"",before:0,done:false}])
  const presets=$("routes").querySelectorAll("[data-route]")
  presets.forEach(b=>b.onclick=()=>{
    if(m.sample) for(const choice of presets) choice.setAttribute("aria-pressed",choice===b)
    edit(buildPlan(m.theme,days(),b.dataset.route))
  })
  $("localOnly").onchange=controls
  $("stopAI").onclick=stop
  $("generate").onclick=async()=>{
    if (generating || !allowed()) return
    const goal=$("aiGoal").value.trim()
    if (!goal) return warn(tr("Describe your goal in one sentence or choose a built-in route."))
    const method = supported("ai.generateLocal") && (!supported("ai.generate") || $("localOnly").checked) ? "generateLocal" : "generate"
    if (!supported("ai."+method)) return warn(tr("Model help is unavailable. Choose a built-in route."))
    warn()
    generating=true
    const serial=++request
    controls()
    $("aiStatus").textContent=tr("Waiting for Cove…")
    try {
      const answer=await cove.ai[method](planPrompt(m.theme,days(),goal))
      if (serial!==request) return
      const report={}
      const items=parsePlan(answer,report).filter(item=>item.before<=Math.max(0,days()))
      if (!items.length) throw new Error()
      reviewingChat="model"
      edit(revisedSteps(plan.items,items))
      $("planStatus").textContent=report.skipped ? tr("Some steps were skipped. Limit 16 steps of 180 characters each.") : tr("Model suggestion · Check each step before saving.")
    } catch {
      if (serial!==request) return
      $("aiStatus").textContent=tr("No usable model plan. Pick a built-in route below or try again.")
      $("pickRoute").open=true
    } finally {if (serial===request) {generating=false;controls()}}
  }
  $("checklistDraft").onclick=()=>{
    $("reviewDraft").hidden=false
    $("planChat").value=followUp(m,plan.cycle,plan.items)
    $("planChat").focus()
    $("planChat").setSelectionRange(0,0)
    $("planChat").scrollTop=0
  }
  $("sendPlan").onclick=async()=>{
    const text=$("planChat").value.trim()
    if (!text || !supported("chat.addToDraft")) return warn(tr("A Chat draft is unavailable or empty."))
    $("sendPlan").disabled=true
    try {
      if (!(await cove.chat.addToDraft(text)).ok) throw new Error()
      $("reviewDraft").hidden=true
      $("planStatus").textContent=tr("Added to your editable Chat draft.")
    } catch {warn(tr("Could not add to Chat. Your draft is still here."))}
    finally {$("sendPlan").disabled=false}
  }
  function reviewChat() {
    openSheet("reply",tr("Review plan"),tr("FROM CHAT"))
    $("chatTarget").replaceChildren(...active().map(item=>new Option(item.title+" · "+item.date,item.id)))
    if (!current().sample) $("chatTarget").value=current().id
    $("chatSteps").textContent=pendingChat.map(t=>tr("T−")+t.before+" · "+t.text).join("\n")
    $("applyReply").disabled=!active().length || !canEdit()
    $("replyHint").textContent=(skippedSteps ? tr("Some steps were skipped. Limit 16 steps of 180 characters each.")+" " : "") +
      (active().length ? tr("Choose a mission. Only unfinished steps will be replaced.") : tr("Save a mission first, then reopen this suggestion."))
  }
  $("replyPlan").onclick=reviewChat
  $("applyReply").onclick=()=>{
    const mission=active().find(item=>item.id===$("chatTarget").value)
    if (mission) start(mission,pendingChat)
  }
  $("dismissPlan").onclick=()=>{pendingChat=[];controls();close()}

  // Show the next actionable step for each active mission, in its own time zone.
  let agendaToken=0
  async function agenda(term) {
    const token=++agendaToken
    const container=$("rows")
    const now=Date.now()
    $("logCount").textContent="–"
    container.replaceChildren(el("p",tr("Checking launch plans…")))
    try {
      const records=agendaRows(await planRows(cove.sql),active(),now)
      if (token!==agendaToken || $("history").hidden || !$("checkTab").matches('[aria-pressed="true"]')) return
      container.replaceChildren()
      let previous
      for (const {mission,cycle,items,summary,remaining} of records) {
        if (!(mission.title+" "+summary.task).toLowerCase().includes(term)) continue
        const group = !summary.next ? tr("Completed") : remaining<=0 ? tr("Due now") : remaining<=7 ? tr("Next seven days") : tr("Later")
        if (previous!==group) {
          container.append(el("h3",group))
          previous=group
        }
        const row=el("div",null,"entry")
        const button=el("button")
        terrain(row,mission.theme)
        const glyph=el("span",null,"logWorld")
        const info=el("div")
        info.append(el("bdi",summary.task||tr("All steps complete")),el("small",mission.title+" · "+summary.done+"/"+items.length+" · "+summary.label))
        button.append(glyph,info)
        button.onclick=()=>start(mission,null,cycle)
        row.append(button)
        container.append(row)
      }
      $("logCount").textContent=String(container.querySelectorAll(".entry").length).padStart(2,"0")
      if (!previous) container.append(el("p",term?tr("No matching actions."):tr("Open Plan next to a saved mission and choose a preparation route. Your next actions will appear here.")))
    } catch {if(token===agendaToken) warn(tr("Could not load the checklist. Try again."))}
  }
  return {
    unsaved:()=>editing || $("memory").value.trim() !== (plan?.memory || ""),
    focus:()=>({mission:m,cycle:plan.cycle}),
    agenda, start, controls, clear, locked:()=>writing,
    receive(tasks,skipped) {
      skippedSteps=skipped
      pendingChat=tasks
      controls()
      if (!$("sheet").open) reviewChat()
      else notify(tr("A plan is ready for review."))
    }
  }
}
