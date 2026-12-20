import { view, rest } from './viewer.js'
import { moonSite } from './encounter.js'
import { objects, relief, hasPassage } from './catalog.js'

const $ = id => document.getElementById(id)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const card = document.querySelector('.postcard')
let engine, records = [], index = 0, saved, progress = null
const tr = (en, zh) => saved.lang === 'zh' ? zh : en

function parse(item) {
  if (typeof item?.content !== 'string' || item.content.length > 8192) return null
  try {
    const value = JSON.parse(item.content)
    if (typeof value?.id !== 'string' || !Object.hasOwn(objects, value.id)) return null
    if (typeof value.infrared === 'boolean') value.infrared = +value.infrared
    const pose = {}
    for (const k of Object.keys(rest)) {
      if (['x','y','z','passage'].includes(k) && value[k] === undefined) value[k]=0
      if (!Number.isFinite(value[k]) || Math.abs(value[k]) > 1e8) return null
      pose[k] = value[k]
    }
    if (Number.isFinite(value.approach) && ['system','galaxy'].includes(value.id)) pose.approach = Math.min(1, Math.max(0, value.approach))
    if (pose.zoom <= 0 || typeof value.note !== 'string' || value.note.length > 4096) return null
    return { id: value.id, pose, lang: value.lang === 'zh' ? 'zh' : 'en', note: value.note }
  } catch {
    return null
  }
}

function label(id, text) {
  const button = $(id)
  button.title = text
  button.setAttribute('aria-label', text)
}
function playState(active) {
  $('replay').querySelector('span').textContent = active ? tr('Stop', '\u505c\u6b62') : tr('Replay', '\u56de\u653e')
  $('replay').querySelector('path').setAttribute('d', active ? 'M4 4H16V16H4Z' : 'M5 3 16 10 5 17Z')
  engine.animate(active)
}
function cancel() {
  if (progress === null) return
  progress = null
  playState(false)
}
function restore() {
  cancel()
  engine.adjust(saved.pose)
}
function toggleNote(open) {
  if (!open) $('note').textContent = saved.note || objects[saved.id][saved.lang === 'zh' ? 5 : 4]
  $('info').setAttribute('aria-expanded', String(open))
  $('note').hidden = !open
}

// Move the camera around the saved view without advancing its clock.
function frame(dt, goal) {
  if (progress === null) return
  progress = Math.min(1, progress + dt / 6)
  const phase = Math.PI * 2 * progress
  const wave = .5 - .5 * Math.cos(phase)
  const { id, pose } = saved
  if (id === 'saturn') {
    goal.yaw = pose.yaw * (1 - wave)
    goal.pitch = pose.pitch * (1 - wave)
    const other = pose.zoom >= 50 ? 16 : pose.zoom >= 8 ? 64 : pose.zoom > 2 ? 1 : 4
    goal.zoom = pose.zoom * Math.pow(other / pose.zoom, wave)
    if (progress === 1) restore()
    return
  }
  if (id === 'pillars' || id === 'abyss') goal.infrared = pose.infrared + (1 - 2 * pose.infrared) * wave
  if (hasPassage(id)) {
    // Make a short excursion along the path and return to the exact saved depth.
    goal.passage = pose.passage + (pose.passage > .5 ? -.26 : .26) * wave
    if (progress === 1) restore()
    return
  }
  const nebula = relief(id)
  goal.yaw = pose.yaw + (nebula ? (pose.yaw > 0 ? -.98 : .98) : 1.45) * wave
  goal.pitch = pose.pitch + (pose.pitch > .25 ? -.36 : .35) * wave
  goal.zoom = pose.zoom + (1 - pose.zoom) * wave * .45
  if(nebula)goal.yaw=Math.max(-1.4,Math.min(1.4,goal.yaw))
  if (progress === 1) restore()
}

function select(i) {
  cancel()
  index = (i + records.length) % records.length
  saved = records[index]
  const { id, lang, pose } = saved
  const data = objects[id], offset = lang === 'zh' ? 1 : 0
  document.documentElement.lang = offset ? 'zh-CN' : 'en'
  const site = id === 'saturn' ? moonSite(pose.zoom) : id
  const moon = site === 'enceladus' || site === 'pole'
  $('name').textContent = moon ? tr('Enceladus','土卫二') : data[offset]
  $('kind').textContent = site === 'pole' ? tr('South pole','南极') : moon ? tr('Saturn · Ice moon','土星 · 冰卫星') : id === 'saturn' && pose.zoom > 3.2 && pose.zoom < 8.34 ? tr('A ring', 'A 环') : data[2 + offset]
  $('open').querySelector('span').textContent = tr('Open atlas', '\u6253\u5f00\u56fe\u96c6')
  $('counter').textContent = (index + 1) + ' / ' + records.length
  document.querySelector('nav').hidden = records.length === 1
  label('sky', data[offset] + tr(' \u00b7 Drag or use the arrow keys to rotate. Use + and \u2212 to zoom.', ' \u00b7 \u62d6\u52a8\u6216\u6309\u65b9\u5411\u952e\u65cb\u8f6c\uff0c\u6309 + \u6216 \u2212 \u7f29\u653e\u3002'))
  label('info', tr('Observation notes', '\u89c2\u6d4b\u7b14\u8bb0'))
  label('prev', tr('Previous bookmark', '\u4e0a\u4e00\u4e2a\u6536\u85cf'))
  label('next', tr('Next bookmark', '\u4e0b\u4e00\u4e2a\u6536\u85cf'))
  label('reset', tr('Restore saved view', '\u6062\u590d\u6536\u85cf\u89c6\u89d2'))
  toggleNote(false)
  playState(false)
  engine.jump(id, pose, false)
}

$('prev').onclick = () => select(index - 1)
$('next').onclick = () => select(index + 1)
$('info').onclick = () => toggleNote($('note').hidden)
$('reset').onclick = restore
$('replay').onclick = () => {
  if (progress !== null) return restore()
  toggleNote(false)
  restore()
  if (motion.matches) {
    const { yaw, pitch, infrared } = saved.pose
    engine.adjust({
      yaw: yaw + (relief(saved.id) && yaw > 0 ? -.8 : .8),
      pitch: pitch + (pitch > .25 ? -.3 : .3),
      infrared: saved.id === 'pillars' ? 1 - infrared : infrared,
    })
    return
  }
  progress = 0
  playState(true)
}
$('open').onclick = async () => {
  try {
    const result = await cove.ui.openPanel()
    if (result?.ok === false) throw Error('Panel unavailable')
  } catch {
    $('note').textContent = tr('Open Orrery from My apps.', '\u8bf7\u4ece\u201c\u6211\u7684\u5e94\u7528\u201d\u6253\u5f00 Orrery\u3002')
    toggleNote(true)
  }
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  toggleNote(false)
  if (progress !== null) restore()
})
function start(context) {
  $('open').hidden = !cove.supports?.('ui.openPanel')
  if (engine) return
  const snapshot = context.snapshot
  const items = Array.isArray(snapshot?.items) ? snapshot.items : []
  records = items.map(parse).filter(Boolean)
  if (!records.length) {
    $('status').textContent = items.map(item => item?.content).join('\n\n') || snapshot?.text || 'No saved views attached.'
    return
  }
  try {
    card.hidden = false
    engine = view($('sky'), { card: true, manual: cancel, frame })
    select(0)
    $('status').textContent = ''
  } catch {
    card.hidden = true
    $('status').textContent = records.map(r => objects[r.id][r.lang === 'zh' ? 1 : 0] + '\n' + r.note).join('\n\n')
  }
}
async function boot() {
  await cove.ready
  start(cove.ui.getContext())
  cove.ui.onContextChange(start)
}
boot().catch(() => { $('status').textContent = 'Reopen this answer to view the saved sky.' })
