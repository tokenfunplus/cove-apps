// Saved cards use only the host's reviewed snapshot, even if the live entry changes.
function readItem(item) {
  if (typeof item?.label !== 'string' || typeof item.content !== 'string' ||
      !item.content.trim() || (item.detail != null && typeof item.detail !== 'string')) return null
  const zh = /^(\d{4})年(\d{1,2})月(\d{1,2})日(?= · |$)/.exec(item.label)
  const label = zh ? [zh[1],zh[2].padStart(2,'0'),zh[3].padStart(2,'0')].join('-')+item.label.slice(zh[0].length) : item.label
  const parts = /^(\d{4}-\d{2}-\d{2})(?: · (?:(春日手记|Spring Journal) v1|([1-9]\d*)\/([1-9]\d*)))?$/.exec(label)
  if (!parts || (zh && parts[2])) return null
  const date = new Date(parts[1] + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== parts[1]) return null
  const index = Number(parts[3] || 0), total = Number(parts[4] || 0)
  if (!Number.isSafeInteger(total) || index > total) return null
  const entry = { date: parts[1], lang: zh || parts[2] === '春日手记' ? 'zh' : 'en', title: item.detail || '', body: item.content }
  return { entry, index, total, dated:!parts[2]&&!index }
}

// Review may remove, reorder or keep a single item. Only the reviewed array
// defines the page count and reading order, never the original numbering.
export function readSelection(snapshot) {
  if (!Array.isArray(snapshot?.items)) return []
  const entries = [], seen = new Set()
  let total,dated
  for (const item of snapshot.items) {
    const row = readItem(item)
    if (!row || (!row.dated && seen.has(row.index)) || (entries.length &&
        (row.dated !== dated || row.total !== total || row.entry.lang !== entries[0].lang))) return []
    seen.add(row.index)
    dated = row.dated
    total = row.total
    entries.push(row.entry)
  }
  return entries
}

export function readSnapshot(snapshot) {
  return readSelection(snapshot)[0] || null
}

function start(host) {
  const find = selector => document.querySelector(selector)
  const main = find('main')
  const heading = find('h1')
  const text = find('#text')
  const more = find('#more')
  const open = find('#open')
  const nav = find('nav')
  const prev = find('#prev')
  const next = find('#next')
  let zh, previous, lastHeight
  let entries = [], index = 0

  function resize() {
    const expanded = text.classList.contains('expanded')
    more.hidden = !expanded && text.scrollHeight <= text.clientHeight
    const height = Math.min(600, Math.max(120, main.offsetHeight))
    if (height !== lastHeight && host?.supports?.('ui.setInlineHeight')) {
      lastHeight = height
      host.ui.setInlineHeight(height).catch(() => {})
    }
  }
  function expand(value) {
    text.classList.toggle('expanded', value)
    text.tabIndex = value ? 0 : -1
    text.scrollTop = 0
    more.setAttribute('aria-expanded', String(value))
    more.textContent = value ? (zh ? '收起' : 'Show less') : (zh ? '展开全文' : 'Read more')
    resize()
  }
  function update(context) {
    open.hidden = !host?.supports?.('ui.openPanel')
    const reviewed = readSelection(context?.snapshot)
    const key = JSON.stringify(reviewed)
    if (previous === key) return resize()
    previous = key
    entries = reviewed
    show(0)
  }
  function show(page) {
    index = page
    const entry = entries[index]
    zh = entry ? entry.lang === 'zh' : navigator.language.startsWith('zh')
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    find('#brand').textContent = zh ? '春日手记' : 'Spring Journal'
    find('time').textContent = entry?.date || ''
    nav.hidden = entries.length < 2
    nav.setAttribute('aria-label', zh ? '已选手记' : 'Selected entries')
    prev.textContent = zh ? '‹ 上一篇' : '‹ Previous'
    next.textContent = zh ? '下一篇 ›' : 'Next ›'
    prev.disabled = index === 0
    next.disabled = index >= entries.length - 1
    find('#position').textContent = nav.hidden ? '' : (zh ? '已选 ' : 'Selected ') + (index+1) + ' / ' + entries.length
    heading.textContent = entry?.title || ''
    heading.scrollTop = 0
    heading.hidden = !entry?.title
    text.textContent = entry?.body ?? (zh ? '未附上手记文字。' : 'No entry text was attached.')
    open.textContent = zh ? '打开手记 ↗' : 'Open journal ↗'
    find('output').textContent = ''
    expand(false)
  }

  prev.addEventListener('click', () => {
    if (index > 0) show(index-1)
    if (prev.disabled) next.focus({preventScroll:true})
  })
  next.addEventListener('click', () => {
    if (index + 1 < entries.length) show(index+1)
    if (next.disabled) prev.focus({preventScroll:true})
  })
  more.addEventListener('click', () => expand(!text.classList.contains('expanded')))
  open.addEventListener('click', async () => {
    find('output').textContent = ''
    try {
      if ((await host.ui.openPanel())?.ok) return
    } catch {
      // Keep the archived selection readable without an active copy.
    }
    find('output').textContent = zh ? '暂时无法打开手记。' : 'The journal could not open.'
  })
  update(host?.ui?.getContext())
  host?.ui?.onContextChange(update)
  new ResizeObserver(resize).observe(main)
}

if (typeof document !== 'undefined') start(window.cove)
