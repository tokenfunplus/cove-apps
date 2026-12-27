import { tr, code, t4, languages, weekdays } from './locale.js'
import { asDate, dateOK, labelDate, localDate, monday, shift } from './core.js'

let nextId = 0
const node = (tag, text) => {
  const n = document.createElement(tag)
  if (text) n.textContent = text
  return n
}
const control = (text, action) => {
  const b = node('button', text)
  b.type = 'button'
  b.onclick = action
  return b
}
function commit(target, value) {
  if (target.value === value) return
  target.value = value
  for (const type of ['input', 'change']) target.dispatchEvent(new Event(type, { bubbles: true }))
}

// Keep the popover in the same document, above the active sheet even on narrow panels.
function popup(trigger, title) {
  const dialog = node('dialog')
  dialog.className = 'needle-case'
  dialog.id = 'picker-' + ++nextId
  dialog.setAttribute('aria-label', title)
  const head = node('header')
  const dismiss = () => {
    dialog.close()
    dialog.remove()
    trigger.setAttribute('aria-expanded', 'false')
    trigger.removeAttribute('aria-controls')
    trigger.focus({ preventScroll: true })
  }
  const close = control('×', dismiss)
  close.setAttribute('aria-label', tr('Close'))
  head.append(node('h3', title), close)
  dialog.append(head)
  dialog.oncancel = (e) => {
    e.preventDefault()
    dismiss()
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      return dismiss()
    }
    if (e.key !== 'Tab') return
    const a = [...dialog.querySelectorAll('button:not([disabled]):not([tabindex="-1"])')]
    const edge = e.shiftKey ? 0 : a.length - 1
    if (document.activeElement === a[edge]) {
      e.preventDefault()
      a[e.shiftKey ? a.length - 1 : 0].focus()
    }
  }
  dialog.onclick = (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss()
  }
  document.body.append(dialog)
  trigger.setAttribute('aria-expanded', 'true')
  trigger.setAttribute('aria-controls', dialog.id)
  dialog.showModal()
  return { dialog, dismiss }
}
function prepare(button, show) {
  button.setAttribute('aria-haspopup', 'dialog')
  button.setAttribute('aria-expanded', 'false')
  button.onclick = show
  button.onkeydown = (e) => {
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault()
      e.stopPropagation()
      show()
    }
  }
}

export function languageMenu(trigger, onChoose) {
  picker(Object.entries(languages), code, trigger)
  trigger.onchange = () => {
    const next = trigger.value
    trigger.value = code
    if (next !== code) onChoose(next)
  }
}

export function picker(options, value, languageButton) {
  const trigger = languageButton || control('')
  const caption = node('span')
  if (!languageButton) {
    trigger.className = 'choose-value'
    trigger.setAttribute('role', 'combobox')
    trigger.append(caption)
  }
  const render = () => {
    caption.textContent = options.find(([id]) => String(id) === trigger.value)?.[1] || ''
    trigger.setAttribute('aria-description', caption.textContent)
  }
  trigger.value = String(value)
  if (!languageButton) {
    trigger.addEventListener('change', render)
    render()
  }
  prepare(trigger, () => {
    const title = languageButton
      ? t4('Language', '语言', '言語', '언어')
      : trigger.getAttribute('aria-label') || trigger.labels[0]?.firstChild.textContent || caption.textContent
    const { dialog, dismiss } = popup(trigger, title)
    const list = node('div')
    list.className = 'swatch-list'
    list.setAttribute('role', 'listbox')
    list.setAttribute('aria-label', title)
    let cursor = Math.max(
      0,
      options.findIndex(([id]) => String(id) === trigger.value),
    )
    const items = options.map(([id, name], i) => {
      const btn = control(name, () => {
        dismiss()
        commit(trigger, String(id))
      })
      btn.dataset.value = String(id)
      if (languageButton) {
        btn.lang = id
        btn.dataset.language = id
      }
      btn.setAttribute('role', 'option')
      btn.setAttribute('aria-selected', String(i === cursor))
      return btn
    })
    function focus(pos) {
      cursor = (pos + items.length) % items.length
      items.forEach((item, i) => (item.tabIndex = i === cursor ? 0 : -1))
      items[cursor].focus({ preventScroll: true })
      items[cursor].scrollIntoView({ block: 'nearest' })
    }
    let search = '',
      last = 0
    list.onkeydown = (e) => {
      const pos = {
        ArrowDown: cursor + 1,
        ArrowUp: cursor - 1,
        ArrowLeft: cursor - 1,
        ArrowRight: cursor + 1,
        Home: 0,
        End: items.length - 1,
        PageDown: Math.min(cursor + 6, items.length - 1),
        PageUp: Math.max(0, cursor - 6),
      }[e.key]
      if (Number.isInteger(pos)) {
        e.preventDefault()
        focus(pos)
      } else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey) {
        const now = Date.now()
        search = (now - last > 700 ? '' : search) + e.key.toLowerCase()
        last = now
        const i = items.findIndex((item) => item.textContent.toLowerCase().startsWith(search))
        if (i >= 0) focus(i)
      }
    }
    list.append(...items)
    dialog.append(list)
    focus(cursor)
  })
  return trigger
}

export function calendarField(field, label) {
  const box = node('div')
  box.className = 'calendar-field'
  const trigger = control('')
  trigger.setAttribute('aria-label', t4('Open calendar', '打开日历', 'カレンダーを開く', '달력 열기'))
  trigger.className = 'date-trigger'
  const id = 'day-' + ++nextId
  field.id = id
  label.htmlFor = id
  box.append(field, trigger)
  label.append(box)
  const show = () => {
    const { dialog, dismiss } = popup(trigger, t4('Choose date', '选择日期', '日付を選択', '날짜 선택'))
    let cursor = dateOK(field.value) ? field.value : localDate()
    const bar = node('div'),
      month = node('strong'),
      grid = node('div'),
      foot = node('div')
    bar.className = 'month-bar'
    grid.className = 'month-grid'
    grid.setAttribute('role', 'group')
    foot.className = 'month-foot'
    month.setAttribute('aria-live', 'polite')
    function move(delta, focus = true) {
      const d = asDate(cursor)
      const day = d.getDate()
      d.setDate(1)
      d.setMonth(d.getMonth() + delta)
      d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()))
      render(localDate(d), focus)
    }
    function choose(day) {
      dismiss()
      commit(field, day)
    }
    function turn(label, text, n) {
      const b = control(text, () => move(n, false))
      b.setAttribute('aria-label', label)
      return b
    }
    function render(day, focus = true) {
      if (!dateOK(day)) return
      cursor = day
      month.textContent = asDate(day).toLocaleDateString(code === 'en' ? 'en-US' : code, {
        month: 'long',
        year: 'numeric',
      })
      grid.setAttribute('aria-label', month.textContent)
      grid.replaceChildren(...weekdays.map((d) => node('span', d)))
      const begin = monday(day.slice(0, 8) + '01')
      let active
      for (let i = 0; i < 42; i++) {
        const date = shift(begin, i)
        const b = control(String(+date.slice(-2)), () => choose(date))
        b.setAttribute('aria-label', labelDate(date, true))
        b.setAttribute('aria-pressed', String(date === field.value))
        b.dataset.date = date
        if (date === localDate()) b.setAttribute('aria-current', 'date')
        b.classList.toggle('adjacent', date.slice(0, 7) !== day.slice(0, 7))
        b.disabled = !dateOK(date)
        b.tabIndex = date === day ? 0 : -1
        if (date === day) active = b
        grid.append(b)
      }
      if (focus) active?.focus()
    }
    bar.append(
      turn(t4('Previous year', '上一年', '前年', '이전 연도'), '«', -12),
      turn(t4('Previous month', '上个月', '前月', '이전 달'), '‹', -1),
      month,
      turn(t4('Next month', '下个月', '翌月', '다음 달'), '›', 1),
      turn(t4('Next year', '下一年', '翌年', '다음 연도'), '»', 12),
    )
    grid.onkeydown = (e) => {
      const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
      if (n) render(shift(cursor, n))
      else if (e.key === 'Home' || e.key === 'End') render(shift(monday(cursor), e.key === 'Home' ? 0 : 6))
      else if (e.key === 'PageUp' || e.key === 'PageDown')
        move((e.key === 'PageDown' ? 1 : -1) * (e.shiftKey ? 12 : 1))
      else return
      e.preventDefault()
    }
    foot.append(
      control(t4('Today', '今天', '今日', '오늘'), () => choose(localDate())),
      control(tr('Cancel'), dismiss),
    )
    dialog.append(bar, grid, foot)
    render(cursor)
  }
  prepare(trigger, show)
  field.onkeydown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      show()
    }
  }
}
