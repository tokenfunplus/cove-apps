// The native element remains the single value binding. A stage-owned list handles every interaction.
const pickers = new WeakMap()
let menu,
  sequence = 0

function dismiss(restore = true) {
  if (!menu) return
  const { button, list } = menu
  menu = null
  list.remove()
  button.setAttribute('aria-expanded', 'false')
  button.removeAttribute('aria-controls')
  button.removeAttribute('aria-activedescendant')
  if (restore && button.isConnected) button.focus({ preventScroll: true })
}
function place() {
  if (!menu) return
  const { button, list } = menu
  if (!button.isConnected || !button.getClientRects().length) return dismiss(false)
  const r = button.getBoundingClientRect()
  const width = Math.min(innerWidth - 18, Math.max(178, r.width))
  const below = Math.min(innerHeight - 14, innerHeight - r.bottom - 10),
    above = Math.min(innerHeight - 14, r.top - 10)
  const up = below < Math.min(250, list.scrollHeight) && above > below
  Object.assign(list.style, {
    width: width + 'px',
    left: Math.max(9, Math.min(r.left, innerWidth - width - 9)) + 'px',
    maxHeight: Math.max(70, Math.min(332, up ? above : below)) + 'px',
    top: up ? 'auto' : Math.max(7, r.bottom + 3) + 'px',
    bottom: up ? Math.max(7, innerHeight - r.top + 3) + 'px' : 'auto',
  })
}
function highlight(index) {
  const { button, list } = menu
  const n = list.children.length
  if (!n) return
  menu.index = (index + n) % n
  for (const child of list.children)
    child.classList.toggle('cursor', child === list.children[menu.index])
  const active = list.children[menu.index]
  button.setAttribute('aria-activedescendant', active.id)
  if (active.offsetTop < list.scrollTop) list.scrollTop = active.offsetTop
  if (active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight)
    list.scrollTop = active.offsetTop + active.offsetHeight - list.clientHeight
}
function choose(i) {
  const { select } = menu
  dismiss()
  if (i === select.selectedIndex) return
  select.selectedIndex = i
  select.dispatchEvent(new Event('input', { bubbles: true }))
  select.dispatchEvent(new Event('change', { bubbles: true }))
  syncPickers()
}
function show(select, button) {
  dismiss(false)
  const list = document.createElement('div')
  list.className = 'silk-menu'
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-label', button.getAttribute('aria-label'))
  list.id = 'menu-' + ++sequence
  button.setAttribute('aria-controls', list.id)
  button.setAttribute('aria-expanded', 'true')
  for (const [i, option] of Array.from(select.options).entries()) {
    const item = document.createElement('div')
    item.setAttribute('role', 'option')
    item.setAttribute('aria-selected', String(select.selectedIndex === i))
    item.id = list.id + '-' + i
    item.textContent = option.text
    item.onmousedown = (e) => e.preventDefault()
    item.onclick = () => choose(i)
    list.append(item)
  }
  ;(button.closest('dialog') || document.body).append(list)
  menu = { select, button, list, index: select.selectedIndex }
  button.focus({ preventScroll: true })
  place()
  highlight(select.selectedIndex)
}
function attach(select) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'silk-select'
  button.dataset.picker = select.id || 'field'
  button.setAttribute('role', 'combobox')
  button.setAttribute('aria-expanded', 'false')
  button.setAttribute('aria-haspopup', 'listbox')
  select.classList.add('value-source')
  select.tabIndex = -1
  select.setAttribute('aria-hidden', 'true')
  select.after(button)
  pickers.set(select, button)
  button.onclick = () => (menu?.button === button ? dismiss() : show(select, button))
  button.onkeydown = (e) => {
    if (e.key === 'Tab') {
      dismiss(false)
      return
    }
    if (e.key === 'Escape' && !menu) return
    if (!['Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Escape'].includes(e.key)) return
    e.preventDefault()
    e.stopPropagation()
    if (e.key === 'Escape') return dismiss()
    if (!menu) {
      show(select, button)
      if (!['Home', 'End'].includes(e.key)) return
    }
    if (e.key === 'Enter' || e.key === ' ') return choose(menu.index)
    highlight(
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? select.options.length - 1
          : menu.index + (e.key === 'ArrowUp' ? -1 : 1),
    )
  }
  return button
}
export function syncPickers() {
  if (menu && (!menu.select.isConnected || menu.select.disabled)) dismiss(false)
  for (const s of document.querySelectorAll('select')) {
    const b = pickers.get(s) || attach(s)
    const current = s.options[s.selectedIndex]?.text || '—'
    if (b.textContent !== current) b.textContent = current
    const label =
      s.getAttribute('aria-label') || s.closest('label')?.firstChild?.textContent.trim() || current
    if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label', label)
    if (b.disabled !== s.disabled) b.disabled = s.disabled
    if (b.hidden !== s.hidden) b.hidden = s.hidden
    b.title = s.title || current
  }
}
export function installPickers() {
  new MutationObserver((changes) => {
    if (
      changes.some(
        (c) =>
          c.target instanceof HTMLSelectElement ||
          Array.from(c.addedNodes).some((n) => n.matches?.('select') || n.querySelector?.('select')) ||
          (menu && !menu.button.isConnected),
      )
    )
      syncPickers()
  }).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['disabled', 'hidden'],
  })
  document.addEventListener('change', (e) => {
    if (e.target instanceof HTMLSelectElement) syncPickers()
  })
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (menu && !menu.list.contains(e.target) && !menu.button.contains(e.target)) dismiss(false)
    },
    true,
  )
  document.addEventListener('focusin', (e) => {
    if (menu && e.target !== menu.button) dismiss(false)
  })
  window.addEventListener('resize', () => {
    if (menu) {
      menu.button.scrollIntoView({ block: 'nearest' })
      place()
      highlight(menu.index)
    }
  })
  window.addEventListener(
    'scroll',
    (e) => {
      if (menu && e.target !== menu.list) place()
    },
    true,
  )
  document.addEventListener('close', () => dismiss(false), true)
  syncPickers()
}
