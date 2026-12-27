import { picker, languageMenu } from './pickers.js'
import { tr, t4, setLanguage } from './locale.js'
import {
  itemLanguage,
  daysOf,
  defaults,
  duration,
  labelDate,
  parseItem,
  range,
  sum,
  weekdays,
} from './core.js'
import { drawDay, drawFrame, heights, loadArt, xGrid } from './loom.js'

const get = (selector) => document.querySelector(selector)
const frame = get('#frame')
const open = get('#open')
const language = get('#language')
setLanguage('en')
const status = get('[role=status]')
const supports = (feature) => window.cove?.supports?.(feature)
const buttons = []
let week, days, selected

function announce(message) {
  status.textContent = message
  status.hidden = !message
}

function select(index) {
  selected = index
  const day = days[index]
  get('#day').textContent = t4(
    weekdays[index] + ', ' + labelDate(day.date),
    labelDate(day.date) + ' ' + weekdays[index],
    labelDate(day.date) + '（' + weekdays[index] + '）',
    labelDate(day.date) + ' (' + weekdays[index] + ')',
  )
  get('#time').textContent = duration(day.seconds)
  buttons.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index))
    button.tabIndex = i === index ? 0 : -1
  })
}

function show(item) {
  week = item.week
  days = daysOf(week, item.rows)
  get('#week').textContent = range(week, true)
  get('#total').textContent = duration(sum(days)) + tr(' total')
  const ctx = get('canvas').getContext('2d')
  ctx.setTransform(1, 0, 0, 1, 0, -100)
  drawFrame(ctx)
  const sizes = heights(days)
  days.forEach((day, i) => {
    if (day.seconds) drawDay(ctx, day, i, sizes[i], defaults, 0)
    const label = labelDate(day.date, true) + ' · ' + duration(day.seconds)
    buttons[i].setAttribute('aria-label', label)
    buttons[i].title = label
  })
  select(days.reduce((best, day, i) => (day.seconds > days[best].seconds ? i : best), 0))
  announce('')
}

function makeButtons() {
  weekdays.forEach((name, i) => {
    const button = document.createElement('button')
    button.style.left = (xGrid[i] / 1068) * 100 + '%'
    button.style.width = ((xGrid[i + 1] - xGrid[i]) / 1068) * 100 + '%'
    button.onclick = () => select(i)
    button.onkeydown = (event) => {
      const direction = { ArrowLeft: -1, ArrowRight: 1, Home: -i, End: 6 - i }[event.key]
      if (typeof direction !== 'number') return
      event.preventDefault()
      select((i + 7 + direction) % 7)
      buttons[selected].focus()
    }
    buttons.push(button)
    frame.append(button)
  })
}

function updateControls() {
  const passDay = supports('ui.openPanelWithDraft')
  open.hidden = !passDay && !supports('ui.openPanel')
  open.textContent = passDay ? tr('Open live day') : tr('Open App')
}

open.onclick = async () => {
  open.disabled = true
  try {
    const result = supports('ui.openPanelWithDraft')
      ? await cove.ui.openPanelWithDraft(JSON.stringify({ version: 1, week, date: days[selected].date }))
      : await cove.ui.openPanel()
    if (!result?.ok) throw new Error()
    announce('')
  } catch {
    announce(tr('Could not open the panel. Your saved week is still here.'))
  } finally {
    open.disabled = false
  }
}

// Size the finished card, never the short loading message. A host resize
// can move the conversation under a pointer that is already over a day.
async function revealCard() {
  const article = get('article')
  const main = get('main')
  article.style.visibility = 'hidden'
  article.hidden = false
  try {
    if (!supports('ui.setInlineHeight')) return
    let lastHeight = 0
    const resize = async () => {
      const height = Math.max(120, Math.min(600, Math.ceil(main.getBoundingClientRect().height)))
      if (height === lastHeight) return
      lastHeight = height
      try {
        await cove.ui.setInlineHeight(height)
      } catch {
        lastHeight = 0
      }
    }
    await document.fonts.ready
    const layout = async () => {
      await resize()
      // Allow the parent to lay out and anchor Chat before exposing hit targets.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await resize()
    }
    await Promise.race([layout(), new Promise((resolve) => setTimeout(resolve, 600))])
    new ResizeObserver(resize).observe(main)
  } finally {
    article.style.visibility = ''
  }
}
async function start() {
  await cove.ready
  const items = cove.ui.getContext().snapshot?.items
  setLanguage(itemLanguage(items?.[0]))
  const records = Array.isArray(items) ? items.map(parseItem).filter(Boolean) : []
  if (!records.length) {
    announce(tr('No saved week to display. Use View saved data to read this selection.'))
    return
  }
  await loadArt()
  makeButtons()
  let current = 0
  function render() {
    if (records.length > 1) {
      const weeks = picker(
        records.map((r, i) => [i, range(r.week, true)]),
        current,
      )
      weeks.id = 'weeks'
      weeks.setAttribute('aria-label', tr('Saved weeks'))
      get('#weeks')?.remove()
      get('#week').hidden = true
      get('#week').after(weeks)
      weeks.onchange = () => {
        current = Number(weeks.value)
        show(records[current])
      }
    }
    show(records[current])
    updateControls()
  }
  languageMenu(language, (next) => {
    const day = selected
    setLanguage(next)
    render()
    select(day)
  })
  render()
  cove.ui.onContextChange(updateControls)
  await revealCard()
}

start().catch(() => announce(tr('Could not open the saved week. Reopen this card to try again.')))
