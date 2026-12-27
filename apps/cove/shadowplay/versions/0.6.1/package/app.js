import { bindLanguage, words } from './language.js'
import { dressScores } from './scores.js'
import { installPickers, syncPickers } from './pickers.js'
import { tr, local } from './language.js'
import {
  musicControl,
  silence,
  listen,
  stopTake,
  energy as takeLevel,
  usedSeconds,
  limit,
  rate,
} from './sound.js'
import {
  stories,
  company,
  setRole,
  nextTurn,
  roles,
  motions,
  scenes,
  cue,
  clock,
  length,
  locate,
  startAt,
  limits,
  maxLines,
  clamp,
  estimate,
  guestOf,
  guests,
} from './play.js'
import { paint, loaded, bindStage } from './stage.js'
import { Library } from './library.js'
import { Dubbing } from './voices.js'
import { sheets } from './sheets.js'

const $ = (id) => document.getElementById(id)
const stage = $('stage')
const sdk = window.cove
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const library = sdk ? new Library(sdk) : null
const model = {
  play: structuredClone(stories[0]),
  original: 0,
  i: 0,
  time: 0,
  dirty: false,
  id: null,
  revision: null,
  get line() {
    return this.play.lines[this.i]
  },
  get total() {
    return length(this.play)
  },
  running: false,
  solo: false,
  ready: false,
}
let timer,
  lastPaint = 0,
  hits = [],
  actor = 'f',
  highlight = '',
  repaint = true
function notify(text) {
  $('notice').hidden = false
  $('notice').textContent = text
  clearTimeout(timer)
  timer = setTimeout(() => ($('notice').hidden = true), 3900)
}
const voice = new Dubbing(sdk, notify)
const dialogs = sheets({
  model,
  library,
  sdk,
  voice,
  notify,
  refresh,
  changed,
  keep,
  select,
  load,
  edit,
  start,
  pause,
})
installPickers()
const restoreLanguage = bindLanguage(
  () => {
    pause()
    dressScores()
    if (!model.dirty && !model.id && model.original >= 0)
      model.play = structuredClone(stories[model.original])
    dialogs.translate()
    for (const [key, values] of Object.entries({ who: roles, scene: scenes, motion: motions })) {
      values.forEach((name, i) => ($(key).options[i].text = tr(name)))
    }
    silence()
    syncPickers()
    refresh()
  },
  async (locale) => {
    try {
      await library.setLanguage(locale)
    } catch {
      notify(local('Language changed for this session only.', '语言仅在本次打开期间生效。'))
    }
  },
)
musicControl(notify, pause)
$('duet').onclick = () => dialogs.duet()
let lastEdit
function keep() {
  lastEdit = { lines: model.play.lines.map((l) => ({ ...l, pose: { ...l.pose } })), i: model.i }
  $('undo').disabled = false
}
$('undo').onclick = () => {
  if (!lastEdit) return
  pause()
  model.play.lines = lastEdit.lines
  model.i = lastEdit.i
  lastEdit = null
  $('undo').disabled = true
  model.time = startAt(model.play, model.i)
  changed()
  refresh()
}
const controls = ['who', 'scene', 'motion', 'seconds', 'light']
for (const [key, values] of Object.entries({ who: roles, scene: scenes, motion: motions })) {
  values.forEach((name, i) => $(key).add(new Option(tr(name), i)))
}

function drawWave() {
  const c = $('wave').getContext('2d')
  const total = model.total,
    x = 10 + (700 * model.time) / total
  c.clearRect(0, 0, 720, 160)
  c.lineCap = 'round'
  c.shadowColor = '#ec7800'
  c.shadowBlur = 4
  c.lineWidth = 5
  // Derive the score from each line's duration and characters, with a gap at cue boundaries.
  const count = 66
  for (let j = 0; j < count; j++) {
    const at = j / (count - 1)
    const { line, progress } = locate(model.play, total * at)
    const value = line.text.codePointAt(Math.floor(progress * line.text.length)) || 0
    const strength = line.take
      ? takeLevel(line.take, progress * line.seconds)
      : value > 32
        ? Math.abs(Math.sin(value * 3.1 + j * 7.32))
        : 0
    const h =
      1 +
      Math.sin(Math.PI * at) ** 0.4 *
        Math.sin(progress * Math.PI) ** 0.58 *
        (7 + 43 * strength ** 3) *
        (line.who === 2 ? 0.67 : 1)
    const tx = 10 + 700 * at
    c.strokeStyle = tx < x ? '#fff1a1' : '#ffc242'
    c.beginPath()
    c.moveTo(tx, 80 - h)
    c.lineTo(tx, 80 + h)
    c.stroke()
  }
  c.strokeStyle = c.fillStyle = '#fff3db'
  c.shadowColor = '#ffb44a'
  c.shadowBlur = 10
  c.beginPath()
  c.moveTo(x, 14)
  c.lineTo(x, 153)
  c.stroke()
  c.beginPath()
  c.arc(x, 12, 10, 0, 2 * Math.PI)
  c.fill()
  $('seek').max = total
  $('seek').value = model.time
  $('seek').setAttribute('aria-valuetext', clock(model.time) + tr(' of ') + clock(total))
  $('time').textContent = clock(model.time > 0 || model.running ? model.time : total)
}

function renderLines() {
  const list = $('cues')
  list.replaceChildren(
    ...model.play.lines.map((line, i) => {
      const btn = document.createElement('button')
      const span = document.createElement('span')
      btn.textContent = i + 1 + ' · ' + tr(roles[line.who]) + (line.take ? ' ◉' : '')
      span.dir = 'auto'
      span.textContent = line.text || tr('Silent pause')
      btn.append(span)
      btn.onclick = () => select(i)
      return btn
    }),
  )
  $('add').disabled = $('duplicate').disabled = model.play.lines.length >= maxLines
  $('remove').disabled = model.play.lines.length === 1
}
function current() {
  $('now').textContent = model.play.title + (model.dirty ? ' *' : '')
  $('place').textContent = tr('Line ') + (model.i + 1) + ' / ' + model.play.lines.length
  const line = model.line
  if (company(line) && (actor === 'g' || (company(line).length === 1 && actor === 'r'))) actor = 'f'
  stage.setAttribute(
    'aria-label',
    words(
      'Puppet stage. F selects left and R right. Move with arrows. Press ? for controls.',
      '戏台。F 选左角，R 选右角。方向键移动，问号查看操作。',
      '舞台。F で左、R で右の役を選択。矢印で移動、? で操作方法。',
      '무대. F는 왼쪽, R은 오른쪽 배역을 선택합니다. 방향키로 이동하며 ?로 도움말을 엽니다.',
    ),
  )
  for (const [i, btn] of [...$('cues').children].entries()) {
    btn.setAttribute('aria-pressed', String(i === model.i))
    if (i === model.i && !$('desk').hidden) {
      const track = $('cues')
      const x = btn.offsetLeft - track.offsetLeft
      if (x - track.scrollLeft < 0 || x + btn.offsetWidth > track.scrollLeft + track.clientWidth)
        track.scrollLeft = btn.offsetLeft - track.offsetLeft - 6
    }
  }
  $('lineLabel').textContent =
    tr('Line ') +
    (model.i + 1) +
    tr(' of ') +
    model.play.lines.length +
    ' · ' +
    clock(startAt(model.play, model.i))
  $('take').textContent = line.take
    ? tr('Voice · ') + (line.take.pcm.length / rate).toFixed(1) + tr('s')
    : tr('Add voice')
  $('take').classList.toggle('inked', !!line.take)
  $('seconds').min = line.take ? Math.ceil(line.take.pcm.length / rate) : 1
  $('words').value = line.text
  controls.forEach((key) => ($(key).value = line[key]))
  $('lamp').textContent = line.light + '%'
  $('earlier').disabled = model.i === 0
  $('later').disabled = model.i === model.play.lines.length - 1
  $('reset').disabled = !Object.keys(line.pose).length
  $('motion').disabled = line.who === 2
  syncPickers()
  $('motion').title = line.who === 2 ? tr('Both puppets listen during narration.') : ''
}
function refresh() {
  $('title').textContent = model.play.title + (model.dirty ? ' *' : '')
  $('save').disabled = !model.ready || !library?.canWrite()
  $('save').title = $('save').disabled
    ? tr('Storage unavailable or read only')
    : tr('Save to your library')
  renderLines()
  current()
  drawWave()
  repaint = true
}
function changed() {
  $('now').textContent = model.play.title + ' *'
  model.dirty = true
  $('title').textContent = model.play.title + ' *'
  $('reset').disabled = !Object.keys(model.line.pose).length
  repaint = true
}
function load({ play, original = -1, id = null, revision = null }, index = 0) {
  pause()
  lastEdit = null
  $('undo').disabled = true
  dialogs.resetTour()
  Object.assign(model, {
    play: structuredClone(play),
    original,
    id,
    revision,
    i: index,
    time: startAt(play, index),
    dirty: false,
  })
  refresh()
}
function edit(open) {
  $('desk').hidden = !open
  document.querySelector('main').classList.toggle('edit', open)
  document.querySelector('[data-open=script]').setAttribute('aria-expanded', open)
  if (open) current()
}
function select(i, time = startAt(model.play, i)) {
  pause()
  model.i = i
  model.time = time
  current()
  drawWave()
  repaint = true
}

function pause() {
  scrubbing = false
  model.running = false
  model.solo = false
  stopTake()
  voice.stop()
  $('play').classList.remove('playing')
  $('play').setAttribute('aria-label', tr('Play'))
  $('play').title = tr('Play · Space')
  $('rehearse').textContent = tr('Rehearse line')
  $('caption').hidden = true
  repaint = true
}
function playLine() {
  stopTake()
  if (!model.line.take) return voice.start(model.line)
  try {
    listen(model.line.take, model.time - startAt(model.play, model.i))
  } catch {
    notify(tr('Voice playback unavailable. Captions will continue.'))
  }
}
function start(solo = false) {
  silence()
  if (model.running) return pause()
  if (solo || model.time >= model.total) select(solo ? model.i : 0)
  if (voice.engine !== 'captions' && !model.line.take) model.time = startAt(model.play, model.i)
  model.solo = solo
  model.running = true
  $('play').classList.add('playing')
  $('play').setAttribute('aria-label', tr('Pause'))
  $('play').title = tr('Pause · Space')
  if (solo) $('rehearse').textContent = tr('Stop')
  $('notice').hidden = true
  playLine()
  lastPaint = performance.now()
  repaint = true
}

let scrubbing = false
let captionSource, captionSize, captionChunks
function caption(line, progress) {
  const size = stage.clientWidth < 470 ? 43 : stage.clientWidth < 750 ? 64 : 91
  if (line.text !== captionSource || size !== captionSize) {
    captionSource = line.text
    captionSize = size
    captionChunks = []
    let chunk = '',
      units = 0
    for (const { segment } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(
      line.text,
    )) {
      if (units >= size || (units >= size * 0.75 && segment === ' ')) {
        captionChunks.push(chunk)
        chunk = ''
        units = 0
      }
      chunk += segment
      units += /[^\x00-\xff]/.test(segment) ? 1.65 : 1
    }
    captionChunks.push(chunk)
  }
  const preparing = voice.state === 'preparing' || voice.state === 'review'
  const label = tr(roles[line.who]) + (preparing ? ' …' : '')
  const text =
    captionChunks[Math.min(captionChunks.length - 1, Math.floor(progress * captionChunks.length))]
  $('caption').hidden = !text.trim()
  const [who, words] = $('caption').children
  if (who.textContent !== label) who.textContent = label
  if (words.textContent !== text) words.textContent = text
}

function tick(now) {
  requestAnimationFrame(tick)
  if (!repaint && document.querySelector('dialog').open) return
  if (
    !repaint &&
    (now - lastPaint < (model.running ? 32 : 64) || ((reduced.matches || scrubbing) && !model.running))
  )
    return
  const delta = (now - lastPaint) / 1000
  lastPaint = now
  repaint = false
  if (model.running) {
    const end = startAt(model.play, model.i + 1)
    if (voice.state === 'playing' || voice.state === 'idle') model.time += clamp(delta, 0, 0.25)
    if (voice.state !== 'idle') model.time = Math.min(end - 0.04, model.time)
    if (model.time >= end) {
      if (model.solo || model.i === model.play.lines.length - 1) {
        const full = !model.solo
        model.time = model.solo ? startAt(model.play, model.i) : model.total
        pause()
        if (full) dialogs.curtain()
      } else {
        model.i++
        model.time = end
        current()
        playLine()
      }
    }
    drawWave()
  }
  const progress = locate(model.play, model.time).progress
  if (model.running) caption(model.line, progress)
  const energy = model.line.take
    ? takeLevel(model.line.take, progress * model.line.seconds)
    : (voice.state === 'idle' && voice.engine !== 'captions') ||
        voice.state === 'preparing' ||
        voice.state === 'review'
      ? 0
      : voice.level
  hits = paint(stage, model.line, {
    t: scrubbing || (model.running && voice.engine === 'captions') ? model.time : now / 1000,
    progress: model.running || scrubbing ? progress : 0,
    level: model.running ? energy : scrubbing ? null : 0,
    reduced: reduced.matches,
    highlight,
  })
}
function pose(fields) {
  Object.assign(model.line.pose, fields)
  changed()
}
bindStage(stage, {
  hits: () => hits,
  human: () => !!company(model.line),
  begin(key) {
    pause()
    keep()
    highlight = key
    actor = key[0]
    return model.line.pose
  },
  pose,
  end() {
    highlight = ''
    repaint = true
  },
})
$('seek').oninput = (e) => {
  const time = +e.target.value
  select(locate(model.play, time).i, time)
  scrubbing = true
  if (time < model.total) caption(model.line, locate(model.play, time).progress)
}
$('play').onclick = () => start()
$('rehearse').onclick = () => start(true)
$('closeDesk').onclick = () => edit(false)
$('reset').onclick = () => {
  pause()
  keep()
  model.line.pose = {}
  changed()
}
let writing = false
$('words').onblur = () => {
  writing = false
}
$('words').oninput = (e) => {
  pause()
  if (!writing) {
    keep()
    writing = true
  }
  const line = model.line
  line.text = e.target.value.replace(/[\r\n]+/g, ' ')
  if (line.text !== e.target.value) e.target.value = line.text
  if (!line.take) line.seconds = estimate(line.text)
  $('seconds').value = line.seconds
  $('cues').children[model.i].lastChild.textContent = line.text || tr('Silent pause')
  changed()
  model.time = startAt(model.play, model.i)
  drawWave()
}
for (const key of controls) {
  $(key).addEventListener(key === 'seconds' ? 'change' : 'input', (e) => {
    pause()
    keep()
    const value = +e.target.value
    const line = model.line
    if (key === 'who') setRole(line, value)
    else line[key] = key === 'seconds' ? clamp(Math.round(value), +$('seconds').min, 60) : value

    if (key === 'light') $('lamp').textContent = value + '%'
    model.time = startAt(model.play, model.i)
    changed()
    if (key !== 'light') refresh()
  })
}
for (const id of ['add', 'duplicate', 'remove', 'earlier', 'later']) {
  $(id).onclick = () => {
    pause()
    const { lines } = model.play
    const i = model.i,
      l = model.line
    if (id === 'duplicate' && l.take && usedSeconds(model.play) + l.take.pcm.length / rate > limit)
      return notify(tr('A play holds 90 seconds of voice. Add a blank line instead.'))
    keep()
    if (id === 'remove') {
      if (lines.length === 1) return
      lines.splice(i, 1)
      model.i = Math.min(i, lines.length - 1)
    } else if (id === 'earlier' || id === 'later') {
      const to = clamp(i + (id === 'earlier' ? -1 : 1), 0, lines.length - 1)
      lines.splice(to, 0, ...lines.splice(i, 1))
      model.i = to
    } else {
      if (lines.length >= maxLines) return
      lines.splice(i + 1, 0, id === 'add' ? nextTurn(l) : structuredClone(l))
      model.i++
    }
    model.time = startAt(model.play, model.i)
    changed()
    refresh()
    if (id === 'add') $('words').focus()
  }
}
for (const button of document.querySelectorAll('[data-open]')) {
  const key = button.dataset.open
  button.onclick = () => (key === 'script' ? edit($('desk').hidden) : dialogs[key]())
}
for (const id of ['save', 'mic', 'scenes', 'paste', 'receive']) $(id).onclick = () => dialogs[id]()

document.addEventListener('keydown', (e) => {
  if (document.querySelector('main').inert) return
  if (
    document.querySelector('dialog').open ||
    e.metaKey ||
    e.ctrlKey ||
    e.altKey ||
    e.target.closest('input,select,textarea')
  )
    return
  if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
    e.preventDefault()
    start()
    return
  }
  if (e.key === '?') return dialogs.help()
  if (e.key === 'Escape') return pause()
  if (e.target !== stage) return
  const key = e.key.toLowerCase()
  if (key === 'g' && guestOf(model.line)) {
    actor = 'g'
    notify(tr(guests[guestOf(model.line)]) + tr(' selected. Move with arrows.'))
    return
  }
  if (key === 'f' || key === 'r') {
    const slot = key === 'f' ? 0 : 1
    const cast = company(model.line) || [0, 1]
    if (cast[slot] === undefined) return
    actor = key
    notify(tr(roles[cast[slot]]) + tr(' selected. Move with arrows.'))
    return
  }
  const movement = {
    arrowright: ['x', 6],
    arrowleft: ['x', -6],
    arrowup: ['y', -6],
    arrowdown: ['y', 6],
    a: ['Head', -3],
    d: ['Head', 3],
    w: ['Arm', -4],
    s: ['Arm', 4],
    q: ['Body', -3],
    e: ['Body', 3],
    z: [actor === 'f' ? 'Tail' : 'Ear', -4],
    x: [actor === 'f' ? 'Tail' : 'Ear', 4],
    c: ['Paw', -4],
    v: ['Paw', 4],
  }
  if (!Object.hasOwn(movement, key)) return
  e.preventDefault()
  pause()
  const [joint, amount] = movement[key],
    name = actor + joint
  if (!Object.hasOwn(limits, name) || (actor === 'g' && !guestOf(model.line))) return
  keep()
  pose({ [name]: clamp((model.line.pose[name] || 0) + amount, ...limits[name]) })
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
reduced.onchange = () => {
  repaint = true
}
async function init() {
  await loaded
  edit(window.innerWidth <= 620)
  refresh()
  requestAnimationFrame(tick)
  if (!sdk) return notify(tr('Preview only. Open in Cove to use your library and voices.'))
  try {
    await sdk.ready
    await library.open()
    const preference = await library.language().catch(() => null)
    if (preference && preference !== 'en') restoreLanguage(preference)
    model.ready = true
    refresh()
    sdk.ui.onContextChange(dialogs.context)
    dialogs.context(sdk.ui.getContext())
  } catch {
    notify(tr('Could not open the Cove library. Reopen in Cove to retry. Rehearsal still works.'))
  }
}
// The library and scene picker both draw thumbnails. Wait for the decoded
// artwork and the saved language before accepting the first interaction.
init()
  .catch(() => notify(tr('The stage could not load. Reopen Shadowplay to retry.')))
  .finally(() => {
    const main = document.querySelector('main')
    main.inert = false
    main.removeAttribute('aria-busy')
  })
