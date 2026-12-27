import {installDials} from "./picker.js"
import {tr,bindLabels,language,languageKey} from "./language.js"
import {readRecord} from "./missions.js"
import {dateLabel, localZone, wall, progress} from "./clock.js"
import {setDrums} from "./drums.js"
const $ = id => document.getElementById(id)
const supports = key => !!cove.supports?.(key)

bindLabels()
const syncDials=installDials()
async function render() {
  await cove.ready
  const article = document.querySelector("article")
  if (supports("ui.setInlineHeight")) {
    let previous
    new ResizeObserver(() => {
      const height = Math.ceil(article.getBoundingClientRect().height)
      if (previous !== height) {
        previous = height
        cove.ui.setInlineHeight(height).catch(() => {})
      }
    }).observe(article)
  }
  const items = cove.ui.getContext().snapshot?.items
  if (!Array.isArray(items)) throw new Error()
  const records = items.map(readRecord)
  const status=items.find((_,i)=>records[i])?.content?.split("\n")[4]||""
  language(/^(还剩|已过|发射！)/.test(status)?"zh-CN":/^(あと|経過|発射！)/.test(status)?"ja":/^(남은 시간|경과|발사!)/.test(status)?"ko":"en")
  records.forEach((record,i) => {
    if (record) $("pick").add(new Option(record.mission.title,String(i)))
  })
  if (!$("pick").options.length) throw new Error()
  $("pick").hidden = $("pick").options.length < 2
  const face = document.querySelector(".face")
  face.hidden = false
  let local = false
  function update() {
    const {mission,target,at} = records[Number($("pick").value)]
    const zone = local ? localZone() : mission.zone
    const stamp = wall(target.ms,zone)
    const p = progress(target,at)
    document.querySelector("h1").textContent = mission.title
    $("date").textContent = dateLabel(stamp) + " · " + zone
    $("saved").textContent = p.label + tr(" at review · ") + dateLabel(wall(at,zone))
    $("local").textContent = local ? tr("Mission time") : tr("My time")
    $("local").hidden = localZone() === mission.zone
    syncDials()
    setDrums(face,p)
  }
  $("pick").onchange = () => { local = false; update() }
  $("local").onclick = () => {local = !local; update()}
  const draft = supports("ui.openPanelWithDraft")
  $("copy").hidden = !draft && !supports("ui.openPanel")
  if (!draft) $("copy").textContent = tr("Open Liftoff")
  $("copy").onclick = async () => {
    try {
      const result = draft ? await cove.ui.openPanelWithDraft(JSON.stringify({version:1,index:Number($("pick").value)}))
        : await cove.ui.openPanel()
      if (!result.ok) throw new Error()
    } catch { $("error").textContent = tr("Could not open the panel.") }
  }
  languageKey(code=>{
    language(code)
    if(!draft)$("copy").textContent=tr("Open Liftoff")
    if($("error").textContent)$("error").textContent=tr("Could not open the panel.")
    update()
  })
  update()
}
render().catch(() => {
  const empty=()=>{$("date").textContent=tr("No saved mission available. Review a countdown in Liftoff.")}
  languageKey(code=>{language(code);empty()})
  empty()
})
