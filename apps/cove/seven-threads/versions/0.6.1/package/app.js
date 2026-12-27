import { picker as pick, calendarField, languageMenu } from './pickers.js'
import { tr, code, t4, minuteSuffix, badClock, normalizeLanguage, setLanguage } from './locale.js'
import { attachMusic } from './music.js'
import { makeSampler, dress, bobbin, motif, prepareCloth } from './sampler.js'
import {
  localDate,
  defaults,
  asDate,
  monday,
  shift,
  range,
  labelDate,
  weekdays,
  dateOK,
  shades,
  sample,
  elapsed,
  digits,
  duration,
  sum,
  daysOf,
  reportText,
  parseItem,
} from './core.js'
import {
  loadArt,
  drawFrame,
  drawDay,
  heights,
  xGrid,
  needle,
  spool,
  stitch,
  clock,
  tray,
  swatch,
  canvas,
  printWeek,
  palettes,
} from './loom.js'
import {
  steps,
  uid,
  readState,
  remove,
  restore,
  add,
  update,
  setting,
  tick,
  finish,
  recentWeeks,
} from './store.js'
import { designs } from './embroidery.js'
import { makeScenes } from './scenes.js'
import { makeStudio } from './studio.js'
import { importer } from './imports.js'
import { measure, clockText, readMinute, total } from './atelier.js'

const $ = (id) => document.getElementById(id)
const icons = {
  music:
    'M9 17V5l11-2v12M9 8l11-2M9 17a3.3 2.8 -16 1 1-6.6 1.4A3.3 2.8 -16 1 1 9 17ZM20 15a3.3 2.8 -16 1 1-6.6 1.4A3.3 2.8 -16 1 1 20 15Z',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6L6 18',
  hoop: 'M9 4V2h6v2M3 13a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9 16l7-8m-7 2 6 6',
  album: 'M4 4h16v17H4zM8 2v4m8-4v4M4 8h16m-8 3 3 3-3 3-3-3z',
  plus: 'M12 4v16M4 12h16',
  calendar: 'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM3 10h18M8 3v4m8-4v4M8 14h2m4 0h2M8 17h2',
  spool:
    'M5 3h14q3 2 0 4H5Q2 5 5 3ZM5 17h14q3 2 0 4H5q-3-2 0-4ZM6 7v10m12-10v10M6 11l12-3M6 15l12-3M10 17l8-2',
  book: 'M12 6q-4-3-10-2v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15M5 9l4 1M5 13l4 1M15 10l4-1M15 14l4-1',
  export: 'M4 15v3q0 3 3 3h10q3 0 3-3v-3M12 3v12M6 9l6-6 6 6',
  check: 'M4 12l5 5L20 6',
}
function el(tag, cls = '', content = '') {
  const node = document.createElement(tag)
  node.className = cls
  node.textContent = content
  return node
}
function icon(node) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const path = document.createElementNS(svg.namespaceURI, 'path')
  path.setAttribute('d', icons[node.dataset.icon])
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('aria-hidden', 'true')
  svg.append(path)
  node.append(svg)
  return node
}
function mark(name) {
  const node = el('i')
  node.dataset.icon = name
  return icon(node)
}
document.querySelectorAll('i[data-icon]').forEach(icon)
const sheet = $('sheet'),
  body = $('body')
const supports = (method) => window.cove?.supports?.(method) === true
const ctx = (id) => $(id).getContext('2d')
setLanguage('en')
const state = {
  week: monday(localDate()),
  threads: [],
  entries: [],
  days: [],
  watch: {},
  prefs: {},
  active: 's0',
  sample: false,
  pal: 0,
  host: {},
  busy: false,
  version: null,
  syncing: false,
  serial: 0,
  pending: null,
  handoff: null,
  seen: new Set(),
  started: false,
}
const findThread = (id) => state.threads.find((a) => a.id === id) || state.threads[0]
const active = () => findThread(state.active)
const canWrite = () =>
  !state.host.readOnly &&
  (!state.host.phone || (state.host.connected && state.host.phoneCanEdit)) &&
  !state.syncing &&
  !state.refreshFailed
const viewingNow = () => state.week === monday(localDate())
const defaultDate = () => (viewingNow() ? localDate() : state.week)
const running = () => !!state.watch.start
const hasWatch = () => !!state.watch.activity
const contentRows = () => (state.sample ? sample(state.week) : state.entries)
function undoEntry() {
  const last = state.undo
  if (last)
    return save(last.statement, {
      week: monday(last.date),
      message: t4(
        'Last change undone.',
        '已撤销上次更改。',
        '直前の変更を取り消しました。',
        '마지막 변경을 취소했어요.',
      ),
      undo: null,
    })
}
function announce(message, undo) {
  clearTimeout(announce.timeout)
  $('toast').textContent = message
  if (undo) $('toast').append(button(t4('Undo', '撤销', '元に戻す', '실행 취소'), undoEntry, 'undo'))
  $('toast').hidden = false
  announce.timeout = setTimeout(() => ($('toast').hidden = true), undo ? 5400 : 3200)
}
function warn(message) {
  if (!sheet.open) return announce(message)
  $('error').textContent = message
  $('error').hidden = false
  $('error').scrollIntoView({ block: 'nearest' })
}
let cancelConfirmation
function close() {
  if (state.busy) return
  if (cancelConfirmation) return cancelConfirmation()
  sheet.close()
}
function wrap(action) {
  return async (event) => {
    event?.preventDefault()
    if (state.busy) return
    $('error').hidden = true
    try {
      await action(event)
    } catch {
      warn(tr('Could not complete that action. Check the connection and try again.'))
    }
  }
}
function bind(id, fn) {
  $(id).onclick = wrap(fn)
}
function button(name, fn, cls = 'line') {
  const b = el('button', cls, name)
  b.type = 'button'
  b.onclick = wrap(fn)
  return b
}
const mainButton = (name, fn) => button(name, fn, 'primary')
function group(cls, ...nodes) {
  const box = el('div', cls)
  box.append(...nodes.filter(Boolean))
  return box
}
const desc = (s) => el('p', '', s)
const actions = (...list) => group('actions', ...list)
const pair = (...list) => group('pair', ...list)
function label(title, input) {
  const l = el('label', '', title)
  if (input.classList.contains('date-text')) {
    calendarField(input, l)
    l.querySelector('.date-trigger').append(mark('calendar'))
  } else {
    if (input.classList.contains('choose-value')) input.setAttribute('aria-label', title)
    l.append(input)
  }
  return l
}
function input(type, value, props = {}) {
  const n = el('input')
  if (type === 'time') {
    n.type = 'text'
    n.placeholder = t4('HH:MM', '时:分', '時:分', '시:분')
    n.pattern = '([01][0-9]|2[0-3]):[0-5][0-9]'
    n.inputMode = 'numeric'
    n.maxLength = 5
    n.className = 'time-text'
    n.addEventListener('input', () => {
      if (/^\d{3,4}$/.test(n.value)) n.value = n.value.slice(0, 2) + ':' + n.value.slice(2)
    })
  } else n.type = type
  Object.assign(n, props)
  n.value = value
  return n
}
const dateField = (date) =>
  input('text', date, {
    className: 'date-text',
    placeholder: t4('YYYY-MM-DD', '年-月-日', '年-月-日', '연-월-일'),
    maxLength: 10,
    required: true,
  })
const number = (value, min, max) =>
  input('number', value, { min, max, step: 1, required: true, inputMode: 'numeric' })
function area(value, rows, maxLength) {
  return Object.assign(el('textarea'), { value, rows, maxLength })
}
const threadSelect = (id) =>
  pick(
    state.threads.map((a) => [a.id, a.name]),
    id,
  )
function toggle(title, checked = false) {
  const c = input('checkbox', 'yes', { checked })
  const l = el('label', 'toggle')
  l.append(c, document.createTextNode(title))
  return [l, c]
}
function open(title, ...nodes) {
  cancelConfirmation = null
  $('title').textContent = title
  $('error').hidden = true
  $('toast').hidden = true
  body.replaceChildren(...nodes.filter(Boolean))
  dress(sheet, body, title)
  if (!sheet.open) sheet.showModal()
  $('title').focus({ preventScroll: true })
  sheet.scrollTop = 0
}
sheet.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return
  const stops = [...sheet.querySelectorAll('button,input,textarea,summary,[tabindex]')].filter(
    (n) => n.tabIndex >= 0 && !n.disabled && n.getClientRects().length,
  )
  if (!stops.length) return
  if (
    (event.shiftKey && [stops[0], $('title')].includes(document.activeElement)) ||
    (!event.shiftKey && document.activeElement === stops.at(-1))
  ) {
    event.preventDefault()
    stops[event.shiftKey ? stops.length - 1 : 0].focus()
  }
})
sheet.addEventListener('cancel', (event) => {
  if (state.busy || cancelConfirmation) event.preventDefault()
  if (!state.busy) cancelConfirmation?.()
})
sheet.addEventListener('click', (event) => {
  if (event.target !== sheet) return
  const box = sheet.getBoundingClientRect()
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    close()
})
bind('close', close)
function confirmLocal(title, question, name, apply) {
  // Return the original controls so a canceled deletion preserves unsaved edits.
  const previous = $('title').textContent
  const fields = [...body.children]
  const scroll = sheet.scrollTop
  const focus = document.activeElement
  function restore() {
    open(previous, ...fields)
    sheet.scrollTop = scroll
    focus?.focus({ preventScroll: true })
  }
  open(title, desc(question), actions(button(tr('Cancel'), restore), mainButton(name, apply)))
  cancelConfirmation = restore
}

async function refresh(week = state.week) {
  if (!dateOK(week) || !dateOK(shift(week, 6))) throw Error('Date outside range')
  const serial = ++state.serial
  const version = supports('sql.dataVersion') ? await cove.sql.dataVersion() : null
  const data = await readState(cove.sql, week)
  if (state.serial !== serial) return
  const nextLanguage = normalizeLanguage(state.languageOverride || data.prefs.language)
  if (nextLanguage !== document.documentElement.lang && (!sheet.open || !state.started)) {
    setLanguage(nextLanguage)
    drawFrame(ctx('frame'))
    state.music?.()
  }
  for (const a of data.threads) {
    a.rawName = a.name
    if (
      defaults.some((d) => d.id === a.id && d.name === a.name) &&
      !data.threads.some((b) => b !== a && b.name === tr(a.name))
    )
      a.name = tr(a.name)
  }
  Object.assign(state, data, { week, version, refreshFailed: false, refreshWeek: null })
  state.active = findThread(state.watch.activity || state.prefs.active || state.active).id
  state.pal = Number(state.prefs.pal) || 0
  state.sample = viewingNow() && !state.entries.length && state.prefs.sample !== 'off' && !hasWatch()
  state.lastDate = localDate()
  state.days = daysOf(week, contentRows())
  render()
}
// The host limits requests in one-second windows. A failed read after a
// commit must never send the transaction again or leave its submit button live.
async function readAfterCommit(read) {
  try {
    return await read()
  } catch {
    if (sheet.open) sheet.close()
    $('log').disabled = true
    announce(tr('Saved.') + ' ' + tr('Refreshing…'))
    await new Promise((resolve) => setTimeout(resolve, 1100))
    return read()
  }
}
async function save(statements, { week = state.week, after, claim, undo, message = tr('Saved.') } = {}) {
  if (state.busy) return
  if (!canWrite())
    return warn(tr('Editing is unavailable. Check the phone connection and editing access on your Mac.'))
  state.busy = true
  let wrote = false
  try {
    if (Array.isArray(statements)) {
      await cove.sql.transaction(statements)
      wrote = true
      if (
        claim &&
        !(await readAfterCommit(() => cove.sql.query('SELECT id FROM stitches WHERE id=?', [claim]))).length
      ) {
        wrote = false
        await refresh()
        return warn(tr('The timer changed in another window. Close this sheet to see its current state.'))
      }
    } else {
      const result = await cove.sql.execute(statements.sql, statements.params || [])
      if (!result.changes) {
        await refresh()
        return warn(tr('This changed in another window. Close this sheet and reopen the entry.'))
      }
    }
    if (undo !== undefined) state.undo = undo
    wrote = true
    await readAfterCommit(() => refresh(week))
    if (sheet.open) sheet.close()
    if (message) announce(message, undo)
    if (after) after()
  } catch {
    if (!wrote)
      return warn(tr('Save could not be verified. Check your records and editing access before retrying.'))
    if (sheet.open) sheet.close()
    state.refreshFailed = true
    state.refreshWeek = week
    render()
    announce(tr('Saved.') + ' ' + tr('Retry refresh'))
  } finally {
    state.busy = false
  }
}
const ui = {
  state,
  active,
  findThread,
  open,
  close,
  button,
  group,
  mainButton,
  desc,
  mark,
  el,
  chip,
  label,
  number,
  toggle,
  threadSelect,
  actions,
  pair,
  save,
  refresh,
  warn,
  area,
  pick,
  canWrite,
  supports,
  sheet,
  announce,
  entryView,
  dayView,
  summaryView,
  timerReview,
  exportView,
  input,
  dateField,
  renderNotice,
}
const sampler = makeSampler(ui)
const studio = makeStudio(ui, sampler)
const imports = importer(ui, studio)
const scenes = makeScenes(ui, studio)
languageMenu($('language'), (next) =>
  wrap(async () => {
    if (!canWrite()) {
      state.languageOverride = next
      await refresh()
      return
    }
    state.languageOverride = null
    await save(setting('language', next), { message: '' })
  })(),
)
bind('studio', () => scenes.show('studio'))
bind('album', () => scenes.show('weeks'))
bind('planner', studio.planOverview)
function setup() {
  state.music = attachMusic(announce)
  drawFrame(ctx('frame'))
  $('firstStitch').append(motif(4), el('strong'), el('span'))
  tray(ctx('tray'))
  for (let i = 0; i < 7; i++) {
    const b = button('', () => dayView(i), '')
    const w = xGrid[i + 1] - xGrid[i]
    b.style.left = xGrid[i] / 10.68 + '%'
    b.style.width = w / 10.68 + '%'
    b.append(canvas(w, 563))
    b.onkeydown = (e) => {
      const target = { ArrowLeft: (i + 6) % 7, ArrowRight: (i + 1) % 7, Home: 0, End: 6 }[e.key]
      if (Number.isInteger(target)) {
        e.preventDefault()
        $('days').children[target].focus()
      }
    }
    $('days').append(b)
  }
  for (let i = 0; i < 3; i++) {
    const b = button('', () => choose(b.dataset.id), '')
    const full = canvas(409, [119, 118, 120][i]),
      mini = canvas(251, 120)
    full.className = 'full'
    mini.className = 'mini'
    b.append(full, mini, el('span'))
    $('spools').append(b)
  }
}
// The timer is a temporary stitch. Only confirmed entries feed reports and prints.
function drawColumns(days, force) {
  const hs = heights(days)
  days.forEach((day, i) => {
    const b = $('days').children[i]
    const pending = day.date === state.watch.date && day.seconds !== state.days[i].seconds
    const goal = $('firstStitch').hidden ? 0 : state.budgets.reduce((n, p) => n + p.minutes[i], 0)
    const tip =
      (day.seconds ? duration(day.seconds) : goal ? duration(goal * 60) + tr(' planned') : tr('Log time')) +
      (pending ? tr(' · Timer') : '')
    if (!force && b.dataset.time === tip && b.dataset.height === String(hs[i])) return
    b.dataset.height = String(hs[i])
    const c = b.firstChild.getContext('2d')
    c.resetTransform()
    c.clearRect(0, 0, c.canvas.width, c.canvas.height)
    c.translate(-xGrid[i], -276)
    drawDay(c, day, i, hs[i], state.threads, state.pal)
    if (goal) {
      c.save()
      c.fillStyle = '#f3dfbd'
      c.fillRect(xGrid[i] + 10, 722, c.canvas.width - 20, 48)
      c.textAlign = 'center'
      c.font = 'bold 32px Georgia, serif'
      c.fillStyle = '#852719'
      c.fillText(duration(goal * 60), xGrid[i] + c.canvas.width / 2, 756, c.canvas.width - 20)
      c.restore()
    }
    b.setAttribute('aria-label', labelDate(day.date, true) + ', ' + tip + (state.sample ? tr(' sample') : ''))
    b.dataset.time = tip
    b.style.setProperty('--top', (500 - Math.max(60, hs[i])) / 5.63 + '%')
  })
  return hs
}
function renderInvitation() {
  const invite = $('firstStitch')
  invite.hidden = !!(state.entries.length || state.sample || hasWatch())
  if (invite.hidden) return
  const planned = state.budgets.reduce((n, b) => n + total(b.minutes), 0)
  invite.querySelector('strong').textContent = planned
    ? duration(planned * 60) + tr(' planned')
    : viewingNow()
      ? tr('Your first stitch')
      : tr('An open week')
  invite.lastChild.textContent = canWrite()
    ? planned
      ? tr('Pick a day to log time against your plan.')
      : tr('Choose a day to log time.')
    : tr('No time recorded yet.')
}
function render() {
  renderInvitation()
  const pool = state.threads.slice(0, 3)
  if (!pool.includes(active())) pool[2] = active()
  pool.forEach((a, i) => {
    const b = $('spools').children[i]
    b.dataset.id = a.id
    b.title = a.name + ' · ' + tr(shades[a.shade].name)
    b.setAttribute('aria-label', a.name)
    b.setAttribute('aria-pressed', String(a.id === state.active))
    b.querySelector('span').textContent = a.name
    for (const node of b.querySelectorAll('canvas')) {
      spool(node.getContext('2d'), a, state.pal, a.id === state.active, node.className === 'mini')
    }
  })
  $('range').textContent = range(state.week)
  $('range').title = range(state.week, true) + tr(' · Go to date')
  $('sample').hidden = !state.sample
  $('today').hidden = viewingNow()
  $('sample').disabled = !canWrite()
  $('log').disabled = !canWrite()
  $('export').disabled = !sum(state.days)
  $('stitch').disabled = !canWrite()
  $('clock').disabled = !canWrite()
  $('prev').disabled = !dateOK(shift(state.week, -7))
  $('next').disabled = !dateOK(shift(state.week, 13))
  const label = running() ? tr('Pause') : hasWatch() ? tr('Resume') : tr('Stitch time')
  $('stitch').setAttribute('aria-label', label + ' · ' + active().name)
  $('stitch').dataset.done = 'no'
  $('stitch').title = label + ' · ' + active().name
  stitch($('stitch').firstChild.getContext('2d'), label)
  $('clock').title = hasWatch() ? tr('Review and finish timer') : tr('Focus rhythms')
  drawTimer(true)
  renderNotice()
  scenes.render()
}
function drawTimer(force = false) {
  if (!force && (!state.started || !running() || document.hidden)) return
  const stage = measure(state.watch)
  const seconds = hasWatch() ? Math.floor(stage.ms / 1000) : 0
  const shown = state.watch.focus ? stage.remaining : seconds
  if ($('rhythm')) $('rhythm').textContent = studio.focusStatus()
  if ($('focusStage')) $('focusStage').textContent = studio.focusStatus()
  if (state.watch.focus && stage.done && $('stitch').dataset.done !== 'yes') {
    $('stitch').title = tr('Review rhythm')
    $('stitch').dataset.done = 'yes'
    $('stitch').setAttribute('aria-label', tr('Review rhythm'))
    stitch($('stitch').firstChild.getContext('2d'), tr('Review'))
  }
  if (!force) scenes.tick()
  if (!force && drawTimer.seconds === shown) return
  drawTimer.seconds = shown
  $('clock').setAttribute('aria-label', $('clock').title + ' · ' + digits(shown))
  clock($('clock').firstChild.getContext('2d'), shown)
  const matched = state.days.findIndex((day) => day.date === (state.watch.date || localDate()))
  const i = state.sample || matched < 0 ? 6 : matched
  const visible = state.days.slice()
  if (hasWatch() && matched >= 0 && seconds) {
    const day = state.days[i]
    const entry = { date: day.date, activity: state.watch.activity, seconds }
    visible[i] = { ...day, entries: [...day.entries, entry], seconds: day.seconds + seconds }
  }
  const hs = drawColumns(visible, force)
  const c = ctx('needle')
  c.clearRect(0, 0, 1068, 1024)
  if (state.days.length) {
    const lift = running() && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 6 * (seconds % 2) : 0
    needle(c, i, hs[i] || 61, lift)
  }
  if ($('elapsed')) $('elapsed').textContent = digits(seconds)
}
function renderNotice() {
  const n = $('notice')
  n.replaceChildren()
  if (state.refreshFailed) n.append(button(tr('Retry refresh'), () => checkChanges(true)))
  else if (!canWrite())
    n.append(
      desc(
        state.syncing
          ? tr('Refreshing…')
          : state.host.phone && !state.host.connected
            ? tr('Disconnected. Reconnect to refresh your sampler.')
            : tr('View only. Enable editing on your Mac to save changes.'),
      ),
    )
  imports.notice(n)
  if (state.host.surface === 'panel' && !hasWatch() && canWrite() && !state.pending) {
    const last = state.lastStitch
    const quick = button(
      last
        ? t4('Repeat', '再记一次', 'もう一度', '다시 기록') +
            ' · ' +
            findThread(last.activity).name +
            ' · ' +
            duration(last.seconds)
        : t4('Log time today', '记下今天的时间', '今日の時間を記録', '오늘 시간 기록'),
      () => entryView(localDate(), last || null, last ? 'repeat' : 'add'),
    )
    quick.id = 'quick-log'
    quick.prepend(mark('plus'))
    n.append(quick)
  }
  if (state.watch.focus && running()) {
    const rhythm = button(studio.focusStatus(), timerReview)
    rhythm.id = 'rhythm'
    n.append(rhythm)
  } else if (state.budgets.length && !hasWatch()) {
    const planned = state.budgets.reduce((n, b) => n + total(b.minutes), 0)
    const logged = sum(state.entries.filter((e) => state.budgets.some((b) => b.activity === e.activity)))
    const name = state.budgets.length === 1 ? findThread(state.budgets[0].activity).name + ' · ' : ''
    const progress = button(
      name + duration(logged) + tr(' of ') + duration(planned * 60) + tr(' planned'),
      studio.planOverview,
    )
    progress.prepend(mark('check'))
    progress.append(mark('right'))
    progress.title = tr('Review this week’s plan')
    n.append(progress)
    const today = state.days.findIndex((day) => day.date === localDate())
    if (today >= 0 && state.budgets.some((b) => b.minutes[today])) {
      const daily = button(tr('Today’s plan'), () => dayView(today))
      daily.prepend(mark('calendar'))
      n.append(daily)
    }
  }
  if (state.watch.design) n.append(button(tr('Return to studio'), () => scenes.show('studio')))
  if (state.handoff) n.append(button(tr('Open saved week'), openHandoff))
  if (hasWatch() && !running()) n.append(button(tr('Paused · Review & save'), timerReview))
  if (hasWatch() && monday(state.watch.date) !== state.week)
    n.append(button(tr('Timer · ') + labelDate(state.watch.date), () => refresh(monday(state.watch.date))))
  n.hidden = !n.childNodes.length
}
function choose(id) {
  if (hasWatch() && state.watch.activity !== id) return switchTimer(id)
  if (id === state.active) return threadsView()
  if (!canWrite()) {
    state.active = id
    render()
    close()
    return
  }
  return save(setting('active', id), { message: findThread(id).name + tr(' selected.') })
}
function dayView(i) {
  const day = state.days[i],
    isSample = state.sample
  const rows = group('rows')
  day.entries.forEach((r) => {
    const a = findThread(r.activity)
    const row = button('', () => entryView(r.date, r, isSample ? 'copy' : 'edit'), 'row')
    row.append(chip(a, r.motif), el('span', '', a.name), el('strong', '', duration(r.seconds)), mark('right'))
    if (r.startMinute != null) row.children[1].append(el('small', '', clockText(r.startMinute)))
    const piece = designs.find((p) => p.id === r.design)
    if (piece) row.children[1].append(el('small', '', piece.name + tr(' · Studio')))
    if (r.note) row.children[1].append(el('small', '', r.note))
    row.disabled = !canWrite()
    rows.append(row)
  })
  const next = button(tr('Next day'), async () => {
    if (i === 6) await refresh(shift(state.week, 7))
    dayView((i + 1) % 7)
  })
  const log = canWrite() ? mainButton(tr('Log time'), () => entryView(day.date)) : null
  open(
    labelDate(day.date, true),
    el('p', 'key', duration(day.seconds) + (state.sample ? tr(' · Sample') : '')),
    day.seconds && sampler.dailyStrip(day),
    state.sample
      ? desc(
          tr(
            'These are example stitches. Select one to copy it or log your own time. Your first entry puts the sample away.',
          ),
        )
      : null,
    hasWatch() && day.date === state.watch.date && button(tr('Review unsaved timer'), timerReview),
    studio.forDay(day.date),
    day.entries.length
      ? rows
      : desc(tr('No saved stitches yet. Choose a thread and add the time you spent.')),
    actions(next, log),
  )
}
function chip(a, tile, pal = state.pal) {
  const c = canvas(120, 65)
  swatch(c.getContext('2d'), a, pal, tile)
  return c
}
function newWatch(activity) {
  return { activity, date: localDate(), start: Date.now(), ms: 0 }
}
async function toggleTimer() {
  const t = state.watch
  if (t.focus && !running() && measure(t).done) return timerReview()
  if (running())
    return save(tick(t, { ...t, start: null, ms: elapsed(t) }), { message: '', after: timerReview })
  const next = hasWatch() ? { ...t, start: Date.now() } : newWatch(state.active)
  return save(tick(t, next), {
    week: monday(next.date),
    message: hasWatch() ? tr('Timer resumed.') : active().name + tr(' timer started. Tap Pause to finish.'),
  })
}
function switchTimer(id) {
  const t = state.watch,
    name = findThread(id).name
  open(
    t4(
      'Switch to ' + name + '?',
      '切换到「' + name + '」？',
      '「' + name + '」に切り替えますか？',
      '‘' + name + '’ 실로 바꿀까요?',
    ),
    desc(
      duration(Math.floor(measure(t).ms / 1000)) +
        tr(' on ') +
        active().name +
        tr('. Reassign the whole timer or save this session and start the next one.'),
    ),
    button(tr('Reassign timer'), () =>
      save(tick(t, { ...t, activity: id }), {
        message: t4(
          'Timer moved to ' + name + '.',
          '已切换到「' + name + '」。',
          '「' + name + '」にタイマーを移しました。',
          '‘' + name + '’ 실로 타이머를 옮겼어요.',
        ),
      }),
    ),
    mainButton(tr('Save & start ') + name, () => {
      const row = {
        id: uid(),
        date: t.date,
        activity: t.activity,
        seconds: Math.max(1, Math.floor(measure(t).ms / 1000)),
        note: '',
      }
      return save(finish(t, row, newWatch(id)), {
        claim: row.id,
        week: monday(localDate()),
        message: tr('Session saved. ') + name + tr(' timer started.'),
      })
    }),
  )
}
function timerReview() {
  if (!hasWatch()) return studio.focusList()
  if (running() && state.watch.focus && measure(state.watch).done) return toggleTimer()
  if (!running()) return entryView(state.watch.date, null, 'timer')
  const time = el('p', 'key', digits(Math.floor(measure(state.watch).ms / 1000)))
  const focusStage = desc(studio.focusStatus())
  focusStage.id = 'focusStage'
  time.id = 'elapsed'
  open(
    tr('Timing ') + active().name,
    time,
    state.watch.focus && focusStage,
    desc(
      tr('Started ') +
        labelDate(state.watch.date, true) +
        tr('. The timer keeps counting when you close the app.'),
    ),
    actions(button(tr('Keep running'), close), mainButton(tr('Pause & review'), toggleTimer)),
  )
}
function entryView(date, old = null, mode = 'add') {
  const timer = mode === 'timer',
    editing = mode === 'edit'
  const t = state.watch
  const seconds = timer ? Math.max(1, Math.floor(measure(t).ms / 1000)) : old?.seconds || 1800
  const day = dateField(date),
    activity = threadSelect(old?.activity || state.active)
  const mins = number(Math.floor(seconds / 60), 0, Math.max(1440, Math.floor(seconds / 60))),
    sec = number(seconds % 60, 0, 59)
  const note = area(old?.note || '', 2, 160)
  const startTime = input('time', clockText(old?.startMinute))
  note.placeholder = tr('Optional, kept in this app')
  const choices = group('choices')
  let motif = old?.motif || ''
  function patternList() {
    const a = findThread(activity.value)
    const patterns = shades[a.shade].patterns
    if (!patterns.includes(motif))
      motif =
        patterns[
          (state.entries.filter((r) => r.date === day.value).length +
            ((asDate(day.value || date).getDay() + 6) % 7)) %
            patterns.length
        ] || patterns[0]
    choices.replaceChildren()
    for (const tile of patterns) {
      const b = button(
        '',
        () => {
          motif = tile
          for (const node of choices.children) node.setAttribute('aria-pressed', String(node === b))
        },
        '',
      )
      b.setAttribute('aria-label', tr(tile))
      b.setAttribute('aria-pressed', String(tile === motif))
      b.title = tr(tile)
      b.append(chip(a, tile))
      choices.append(b)
    }
  }
  activity.onchange = patternList
  patternList()
  const shortcuts = group(
    'chips',
    ...[15, 30, 45, 60, 90].map((n) =>
      button(
        n + minuteSuffix(),
        () => {
          mins.value = n
          sec.value = 0
        },
        '',
      ),
    ),
  )
  async function commit() {
    if (!dateOK(day.value) || !dateOK(monday(day.value)) || !dateOK(shift(monday(day.value), 6)))
      return warn(tr('Choose a valid date.'))
    const total = Number(mins.value) * 60 + Number(sec.value)
    if (!mins.checkValidity() || !sec.checkValidity() || !total || total > Math.max(86400, seconds))
      return warn(tr('Use whole minutes and seconds, from 1 second up to 24 hours.'))
    if (!startTime.checkValidity()) return warn(badClock())
    const startMinute = readMinute(startTime.value)
    if (startMinute != null && startMinute * 60 + total > 86400)
      return warn(tr('Split time at midnight or clear the start time.'))
    const row = {
      startMinute,
      id: editing ? old.id : uid(),
      date: day.value,
      activity: activity.value,
      seconds: total,
      note: note.value.trim(),
      motif,
    }
    const statements = timer
      ? finish(t, row)
      : editing
        ? update(row, old)
        : [add(row), setting('sample', 'off')]
    await save(statements, {
      week: monday(row.date),
      claim: timer ? row.id : null,
      undo: {
        statement: editing ? update(old, row) : remove({ ...row, design: timer ? t.design : null }),
        date: editing ? old.date : row.date,
      },
      message:
        timer && t.design && scenes.isStudio()
          ? ''
          : t4(
              duration(total) + ' saved to ' + labelDate(row.date) + '.',
              labelDate(row.date) + '已记录 ' + duration(total) + '。',
              labelDate(row.date) + 'に' + duration(total) + 'を記録しました。',
              labelDate(row.date) + '에 ' + duration(total) + ' 기록했어요.',
            ),
      after: timer && t.design ? () => scenes.saved(row, t.design) : undefined,
    })
  }
  let extra
  if (editing)
    extra = button(
      tr('Delete'),
      () =>
        confirmLocal(
          tr('Remove this stitch?'),
          duration(seconds) + tr(' on ') + labelDate(date, true) + tr(' will be removed.'),
          tr('Delete'),
          () =>
            save(remove(old), {
              message: tr('Stitch removed.'),
              undo: { statement: restore(old), date: old.date },
            }),
        ),
      'danger',
    )
  if (timer)
    extra = button(
      tr('Discard'),
      () =>
        confirmLocal(tr('Discard timer?'), duration(seconds) + tr(' will be lost.'), tr('Discard'), () =>
          save(tick(t, null), { message: tr('Timer discarded.') }),
        ),
      'danger',
    )
  const commitButton = mainButton(editing ? tr('Save changes') : tr('Save time'), commit)
  commitButton.disabled = !canWrite()
  open(
    timer
      ? (measure(t).done ? tr('Rhythm finished · ') : tr('Timer paused · ')) + digits(seconds)
      : editing
        ? tr('Edit stitch')
        : mode === 'repeat'
          ? t4('Repeat last stitch', '再记一次', '前回と同じ内容で記録', '지난 기록 다시 쓰기')
          : old
            ? tr('Copy sample stitch')
            : tr('Log time'),
    sampler.entry({
      day,
      activity,
      mins,
      sec,
      choices,
      getTile: () => motif,
      shortcuts,
      notes: group(
        'entry-notes',
        mode === 'repeat' &&
          desc(
            t4(
              'Only the thread, time spent and pattern carry over. Review before saving.',
              '仅沿用绣线、时长和花样。请核对后再保存。',
              '前回の糸、所要時間、模様だけを引き継ぎます。内容を確認して保存してください。',
              '지난 기록의 실, 소요 시간, 무늬만 가져왔어요. 확인 후 저장해 주세요.',
            ),
          ),
        mode === 'add' &&
          state.lastStitch &&
          button(
            t4('Use last stitch', '沿用上次', '前回の内容を使う', '지난 기록 가져오기') +
              ' · ' +
              findThread(state.lastStitch.activity).name +
              ' · ' +
              duration(state.lastStitch.seconds),
            () => {
              const last = state.lastStitch
              activity.value = last.activity
              motif = last.motif
              mins.value = Math.floor(last.seconds / 60)
              sec.value = last.seconds % 60
              activity.dispatchEvent(new Event('change'))
            },
          ),
        state.sample
          ? desc(tr('Only your own entries are saved. The sample disappears with your first stitch.'))
          : null,
        timer
          ? desc(
              tr('Adjust the date or elapsed time before saving. A session counts toward its selected day.'),
            )
          : null,
        (timer ? t.design : old?.design) &&
          desc(
            tr('This time also counts toward ') +
              (designs.find((p) => p.id === (timer ? t.design : old?.design))?.name || tr('your design')) +
              tr(' in the collection.'),
          ),
      ),
      fields: [
        pair(label(tr('Date'), day), label(tr('Thread'), activity)),
        pair(label(tr('Minutes'), mins), label(tr('Seconds'), sec)),
        shortcuts,
        group('', el('legend', '', tr('Stitch pattern')), choices),
        !timer && label(tr('Local start · optional'), startTime),
        label(tr('Private note'), note),
      ],
      buttons: actions(
        extra,
        timer &&
          !measure(t).done &&
          button(tr('Resume'), () =>
            t.revision === state.watch.revision
              ? toggleTimer()
              : warn(tr('The timer changed. Reopen the timer to continue.')),
          ),
        commitButton,
      ),
    }),
  )
}
bind('prev', () => refresh(shift(state.week, -7)))
bind('next', () => refresh(shift(state.week, 7)))
bind('today', () => refresh(monday(localDate())))
bind('range', () => {
  const day = dateField(defaultDate())
  open(
    tr('Find a week'),
    label(tr('Any day in the week'), day),
    actions(
      button(tr('This week'), async () => {
        await refresh(monday(localDate()))
        close()
      }),
      mainButton(tr('Go to week'), async () => {
        if (!dateOK(day.value) || !dateOK(monday(day.value)) || !dateOK(shift(monday(day.value), 6)))
          return warn(tr('Choose a valid date.'))
        await refresh(monday(day.value))
        close()
      }),
    ),
  )
})
bind('sample', () => save(setting('sample', 'off'), { message: tr('Ready for your first stitch.') }))
bind('log', () => entryView(defaultDate()))
bind('clock', timerReview)
bind('stitch', toggleTimer)
function threadsView() {
  const rows = group('rows')
  for (const a of state.threads) {
    const b = button('', () => (a.id === state.active ? close() : choose(a.id)), 'row')
    b.append(
      bobbin(a, state.pal, a.id === state.active),
      el('span', '', a.name),
      a.id === state.active ? mark('check') : mark('right'),
    )
    b.setAttribute('aria-label', tr('Select ') + a.name)
    const edit = button(tr('Edit'), () => threadEdit(a), '')
    edit.setAttribute('aria-label', tr('Edit ') + a.name)
    rows.append(group('pair thread', b, canWrite() && edit))
  }
  const colors = group('choices swatches')
  palettes.forEach((p, i) => {
    const b = button(
      tr(p.name),
      () =>
        canWrite()
          ? save(setting('pal', String(i)), { message: tr(p.name) + tr(' palette selected.') })
          : close(),
      '',
    )
    b.prepend(chip(state.threads[0], null, i))
    b.setAttribute('aria-pressed', String(i === state.pal))
    b.disabled = !canWrite()
    colors.append(b)
  })
  open(
    tr('Thread box'),
    desc(tr('Choose an activity for the timer. An extra spool takes the third place in the tray.')),
    !hasWatch() && button(tr('Focus rhythms'), studio.focusList),
    rows,
    canWrite() && state.threads.length < 16 && button(tr('New thread'), () => threadEdit()),
    button(tr('Hem patches'), studio.patchBook),
    el('h3', '', tr('Dye palette')),
    colors,
  )
}
function threadEdit(old) {
  const name = input('text', old?.name || '', { maxLength: 22, placeholder: tr('Activity name') })
  const tone = pick(
    shades.map((s, i) => [i, tr(s.name)]),
    old?.shade ?? state.threads.length % shades.length,
  )
  const patterns = group('choices')
  function show() {
    const a = { shade: Number(tone.value) }
    patterns.replaceChildren(...shades[a.shade].patterns.map((tile) => chip(a, tile)))
  }
  show()
  tone.onchange = show
  const commit = () => {
    const value = name.value.trim()
    if (!value) return warn(tr('Give this thread a name.'))
    if (
      state.threads.some(
        (a) =>
          a.id !== old?.id && [a.name, a.rawName].some((name) => name.toLowerCase() === value.toLowerCase()),
      )
    )
      return warn(tr('Choose a different name for this thread.'))
    const id = old?.id || uid()
    const changes = old
      ? {
          sql: 'UPDATE threads SET name=?,shade=? WHERE id=? AND name=? AND shade=?',
          params: [value === old.name ? old.rawName : value, Number(tone.value), id, old.rawName, old.shade],
        }
      : { sql: 'INSERT INTO threads(name,shade,id) VALUES(?,?,?)', params: [value, Number(tone.value), id] }
    return save(old || hasWatch() ? changes : [changes, setting('active', id)], {
      after: threadsView,
      message: '',
    })
  }
  const remove =
    old &&
    old.id.length > 2 &&
    button(
      tr('Delete'),
      async () => {
        const [used] = await cove.sql.query('SELECT id FROM stitches WHERE activity=? LIMIT 1', [old.id])
        const [planned] = await cove.sql.query('SELECT week FROM budgets WHERE activity=? LIMIT 1', [old.id])
        if (used || planned || state.watch.activity === old.id)
          return warn(
            tr(
              'Keep this thread while it has saved stitches, plans or an active timer. You can rename it instead.',
            ),
          )
        confirmLocal(tr('Delete thread?'), tr('This unused thread will leave your tray.'), tr('Delete'), () =>
          save(
            {
              sql: 'DELETE FROM threads WHERE id=? AND NOT EXISTS (SELECT 1 FROM stitches WHERE activity=?) AND NOT EXISTS (SELECT 1 FROM watch WHERE activity=?)',
              params: [old.id, old.id, old.id],
            },
            { message: tr('Thread deleted.') },
          ),
        )
      },
      'danger',
    )
  open(
    old ? tr('Edit thread') : tr('New thread'),
    label(tr('Activity'), name),
    label(tr('Dye'), tone),
    patterns,
    old && desc(tr('Renaming or changing the dye also updates earlier stitches for this activity.')),
    actions(remove, button(tr('Back'), threadsView), mainButton(tr('Save thread'), commit)),
  )
}
bind('threads', threadsView)
bind('schedule', () => imports.scheduleView())
function summaryView() {
  const days = state.days,
    rows = contentRows(),
    total = sum(days)
  const sorted = state.threads
    .map((a) => ({ ...a, seconds: sum(rows.filter((r) => r.activity === a.id)) }))
    .filter((a) => a.seconds)
    .sort((a, b) => b.seconds - a.seconds)
  const review =
    supports('ui.reviewContext') &&
    button(tr('Review saved weeks'), async () => {
      const result = await cove.ui.reviewContext()
      if (!result.ok) warn(tr('Open Seven Threads from Chat to review saved weeks.'))
    })
  open(
    state.sample ? tr('Sample summary') : tr('Weekly summary'),
    sampler.week(rows, sorted),
    state.sample &&
      desc(tr('Example stitches · Select a spool to explore one activity. Only saved time goes to Chat.')),
    group(
      'tool-rack',
      button(tr('Plan vs. actual'), studio.planOverview),
      button(tr('Week archive'), studio.archive),
      button(tr('Hem patches'), studio.patchBook),
      total
        ? button(tr('Print preview'), exportView)
        : canWrite() && button(tr('Log time'), () => entryView(defaultDate())),
      total && !state.sample && mainButton(tr('Draft weekly report'), reportView),
      mainButton(tr('Plan next week'), studio.nextWeek),
      !state.sample && review,
      state.undo &&
        canWrite() &&
        button(
          t4('Undo last entry change', '撤销上次记录更改', '直前の変更を元に戻す', '마지막 기록 변경 취소'),
          undoEntry,
        ),
    ),
  )
}
function reportView() {
  const rows = state.entries.slice(),
    week = state.week
  const output = area('', 8, 3800)
  const choices = state.threads
    .filter((a) => rows.some((r) => r.activity === a.id))
    .map((a) => {
      const [l, c] = toggle(a.name)
      return { a, l, c }
    })
  const [daily, includeDays] = toggle(tr('Daily totals'), true)
  function write() {
    output.value = reportText(
      week,
      rows,
      choices.filter((o) => o.c.checked).map((o) => o.a),
      includeDays.checked,
    )
  }
  for (const c of [includeDays, ...choices.map((o) => o.c)]) c.onchange = write
  write()
  const send = supports('chat.addToDraft')
    ? mainButton(tr('Add to Chat draft'), async () => {
        if (!output.value.trim()) return warn(tr('Enter some text to add to your draft.'))
        if (new TextEncoder().encode(output.value).length > 16384)
          return warn(tr('Shorten the draft to 16 KiB.'))
        if (send.disabled) return
        send.disabled = true
        try {
          const result = await cove.chat.addToDraft(output.value)
          if (!result.ok) throw Error('Draft unavailable')
          close()
          announce(tr('Added to your editable Chat draft.'))
        } catch {
          warn(tr('Could not add to Chat. Check Chat access or copy the text below.'))
        } finally {
          send.disabled = false
        }
      })
    : desc(tr('Chat draft access is unavailable here. You can select and copy this text.'))
  open(
    tr('Weekly report'),
    desc(
      tr(
        'All names are hidden by default. Select activities to use only their totals and names. Changing the selection rebuilds the draft.',
      ),
    ),
    group('choices', ...choices.map((c) => c.l)),
    daily,
    label(tr('Editable draft'), output),
    desc(tr('No notes or schedule text are included. Review and send separately in Chat.')),
    send,
  )
}
bind('summary', summaryView)
function exportView() {
  const week = state.week
  const patch = studio.selectedPatch()
  const print = printWeek(week, state.days, state.threads, state.pal, state.sample, patch)
  print.className = 'print'
  print.setAttribute('role', 'img')
  print.setAttribute('aria-label', tr('Time blanket for ') + range(week, true))
  const download = mainButton(tr('Export PNG'), async () => {
    if (download.disabled) return
    download.disabled = true
    try {
      const name = 'Seven-Threads-' + week + '.png'
      const result = await cove.media.export({ name, dataUrl: print.toDataURL('image/png') })
      if (result.downloaded) {
        close()
        announce(tr('Export started.'))
      } else warn(tr('Export canceled.'))
    } catch {
      warn(
        tr(
          'Export not confirmed. Allow file saving in this app’s Cove permissions or use the image menu to save a copy.',
        ),
      )
    } finally {
      download.disabled = false
    }
  })
  let preview = print
  if (!supports('media.export')) {
    preview = new Image()
    preview.alt = print.getAttribute('aria-label')
    preview.className = 'print'
    preview.onerror = () => preview.replaceWith(print)
    preview.src = print.toDataURL('image/png')
  }
  open(
    tr('Time blanket'),
    preview,
    desc(
      tr(
        '1,602 × 1,536 PNG · Includes the week, total time and stitch patterns. Activity names and notes stay private.',
      ),
    ),
    !state.sample &&
      button(patch ? tr('Hem patch · ') + patch.name : tr('Choose hem patch'), studio.patchBook),
    supports('media.export')
      ? download
      : desc(
          tr(
            'Use the image menu to save a copy here. Reviewed PNG export is available with file access in an installed copy of Cove.',
          ),
        ),
  )
}
bind('export', exportView)
async function openHandoff() {
  if (!state.handoff) return
  const { week, date } = state.handoff
  await refresh(week)
  state.handoff = null
  renderNotice()
  if (date) dayView(state.days.findIndex((d) => d.date === date))
  else summaryView()
}
function delivery(host) {
  if (host.surface !== 'panel') return
  if (host.handoff && !state.seen.has(host.handoff.id)) {
    const { snapshot, id, text } = host.handoff
    state.seen.add(id)
    const records = Array.isArray(snapshot?.items) ? snapshot.items.map(parseItem).filter(Boolean) : []
    let target = records[0],
      date
    if (typeof text === 'string' && text.length < 4096) {
      try {
        const trial = JSON.parse(text)
        const record = records.find((item) => item.week === trial.week)
        if (trial.version === 1 && record && dateOK(trial.date) && monday(trial.date) === record.week) {
          target = record
          date = trial.date
        }
      } catch {}
    }
    if (target) {
      state.handoff = { week: target.week, date }
      if (!sheet.open && !state.busy)
        openHandoff().catch(() => announce(tr('Open the saved week to try again.')))
    } else announce(tr('No saved week found in this selection.'))
  }
  imports.context(host)
}
async function checkChanges(force = false) {
  if (
    !state.started ||
    state.busy ||
    state.syncing ||
    (!force && document.hidden) ||
    (state.host.phone && !state.host.connected)
  )
    return
  try {
    if (
      force ||
      state.refreshFailed ||
      state.lastDate !== localDate() ||
      (supports('sql.dataVersion') && state.version !== (await cove.sql.dataVersion()))
    ) {
      state.syncing = true
      await refresh(state.refreshWeek || state.week)
    }
  } catch {
    if (force && state.host.phone) state.refreshFailed = true
    if (force) announce(tr('Could not refresh. Check the connection and try again.'))
  } finally {
    if (state.syncing) {
      state.syncing = false
      render()
    }
  }
}
function context(host) {
  const granted = host.phone && host.phoneCanEdit && !state.host.phoneCanEdit
  const reconnect = state.host.phone && !state.host.connected && host.connected
  const changed =
    host.readOnly !== state.host.readOnly ||
    host.phoneCanEdit !== state.host.phoneCanEdit ||
    host.connected !== state.host.connected
  state.host = host
  document.documentElement.dataset.surface = host.surface
  if (!state.started) return
  if (reconnect || granted) checkChanges(true)
  else if (changed) render()
  delivery(host)
  renderNotice()
}
async function start() {
  await cove.ready
  state.host = cove.ui.getContext()
  if (!state.host.phone) await cove.sql.migrate(steps)
  if (!state.host.phone) cove.actions.register('weeks.list', () => recentWeeks(cove.sql))
  await Promise.all([loadArt(), prepareCloth()])
  setup()
  let opening = false
  async function openView(host) {
    state.host = host
    if (opening) return
    if (state.host.phone && !state.host.connected) {
      $('loading').textContent = tr('Reconnect to your Mac to open Seven Threads.')
      return
    }
    opening = true
    try {
      await refresh()
      state.started = true
      $('loading').hidden = true
      document.querySelector('main').hidden = false
      context(cove.ui.getContext())
    } catch {
      $('loading').textContent = tr(
        'Could not load the sampler. Reopen Seven Threads on your Mac, then try again.',
      )
    } finally {
      opening = false
    }
  }
  cove.ui.onContextChange((host) => {
    if (state.started) context(host)
    else openView(host)
  })
  if (!state.started) await openView(cove.ui.getContext())
  setInterval(() => drawTimer(), 500)
  setInterval(() => checkChanges(), 4000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkChanges(true)
  })
}
start().catch(() => {
  $('loading').textContent = tr(
    'Could not open Seven Threads. Reopen the app in Cove and check the connection.',
  )
})
