'use strict'

const finder = (() => {
  const bar = document.getElementById('findBar')
  const toggle = document.getElementById('find')
  const input = document.getElementById('query')
  const count = document.getElementById('findCount')
  const previous = document.getElementById('previous')
  const next = document.getElementById('next')
  const article = document.getElementById('article')
  let text = '', runs = [], hits = [], index = -1, matchLength = 0
  let offsets
  const replacements = new Map()
  const marks = new Map()

  // Inline formatting can split a single word. Keep offsets into the original
  // text nodes, and only separate blocks and explicit line breaks.
  function collect(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.length) {
        runs.push({ node, start: text.length })
        text += node.parentElement.closest('pre') ? node.data.replace(/[\r\n]/g,'\0') : node.data
      }
      return
    }
    if (node.matches('.meta, .num, figure')) return
    const boundary = node.matches('h1,h2,h3,h4,h5,h6,p,pre,br,hr,li,blockquote')
    if (boundary) text += '\0'
    for (const child of node.childNodes) collect(child)
    if (boundary) text += '\0'
  }

  // Normalize soft wraps only in the index. Map hits back to the unchanged DOM.
  function joinLines() {
    if (!/[\r\n]/.test(text)) return
    offsets = new Uint32Array(text.length + 1)
    const pieces = []
    let start = 0, length = 0
    const eastAsian = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u
    for (const wrap of text.matchAll(/\r\n?|\n/g)) {
      const end = wrap.index
      pieces.push(text.slice(start,end))
      for (let j=start; j<end; j++) offsets[length++]=j
      start = end + wrap[0].length
      if (eastAsian.test(text[end-1]) && eastAsian.test(text[start])) continue
      pieces.push(' ')
      offsets[length++]=end
    }
    pieces.push(text.slice(start))
    for (let j=start; j<=text.length; j++) offsets[length++]=j
    text=pieces.join('')
  }

  function unmark() {
    for (const [wrapper, original] of replacements) wrapper.replaceWith(original)
    replacements.clear()
    marks.clear()
  }

  function highlight() {
    // Limit the number of live DOM elements for very frequent words. Counts
    // and navigation still include every result, even in a 1 MiB document.
    const limit = 3000
    const from = Math.max(0, Math.min(index - limit / 2, hits.length - limit))
    const to = Math.min(hits.length, from + limit)
    let i = from
    const rawOffset = k => offsets ? offsets[k] : k
    for (const { node, start } of runs) {
      if (i >= to) break
      const end = start + node.length
      if (rawOffset(hits[i]) >= end) continue
      const wrapper = document.createElement('span')
      let offset = 0
      while (i < to && rawOffset(hits[i]) < end) {
        const left = Math.max(0, rawOffset(hits[i]) - start)
        const right = rawOffset(hits[i] + matchLength - 1) + 1 - start
        const mark = document.createElement('mark')
        mark.textContent = node.data.slice(left, right)
        if (left > offset) wrapper.append(node.data.slice(offset, left))
        wrapper.append(mark)
        if (!marks.has(i)) marks.set(i, [])
        marks.get(i).push(mark)
        offset = right
        if (right > node.length) break
        i++
      }
      if (offset < node.length) wrapper.append(node.data.slice(offset))
      replacements.set(wrapper, node)
      node.replaceWith(wrapper)
    }
  }

  function move(step) {
    if (!hits.length) return
    for (const mark of marks.get(index) || []) mark.classList.remove('current')
    index = (index + step + hits.length) % hits.length
    if (!marks.has(index)) {
      unmark()
      highlight()
    }
    const current = marks.get(index)
    for (const mark of current) mark.classList.add('current')
    count.textContent = (index + 1) + ' / ' + hits.length
    const box = current[0].getBoundingClientRect()
    const top = bar.getBoundingClientRect().bottom + document.querySelector('.compact').offsetHeight
    if (box.top < top + 18 || box.bottom > innerHeight - 28) {
      window.scrollBy(0, box.top - top - Math.max(12, (innerHeight - top - box.height) / 2))
    }
    update()
  }

  function currentTop() {
    if (bar.hidden || !bar.contains(document.activeElement)) return 0
    const mark = marks.get(index)?.[0]
    if (!mark) return 0
    const { top, bottom } = mark.getBoundingClientRect()
    return bottom <= innerHeight ? top : 0
  }

  function search() {
    unmark()
    hits = []
    index = -1
    const term = input.value
    matchLength = term.length
    if (term.trim()) {
      const literal = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const pattern = new RegExp(literal, 'giu')
      let match
      while ((match = pattern.exec(text))) hits.push(match.index)
    }
    const missing = Boolean(term.trim()) && !hits.length
    count.classList.toggle('missing', missing)
    count.textContent = missing ? tr('No matches','未找到') : ''
    previous.disabled = next.disabled = !hits.length
    move(1)
    if (!hits.length && !bar.hidden) update()
  }

  function open() {
    setMenu(false)
    if (bar.hidden) {
      const selection = window.getSelection()
      const phrase = selection && article.contains(selection.anchorNode) && article.contains(selection.focusNode)
        ? selection.toString().trim() : ''
      collect(article)
      joinLines()
      bar.hidden = false
      document.documentElement.classList.add('finding')
      toggle.setAttribute('aria-expanded', 'true')
      if (phrase && phrase.length <= input.maxLength && !phrase.includes('\n')) {
        input.value = phrase
        search()
      }
      update()
    }
    input.focus({ preventScroll: true })
    input.select()
  }

  function close(restoreFocus = true) {
    if (bar.hidden) return
    input.value = ''
    search()
    text = ''
    offsets = undefined
    runs = []
    bar.hidden = true
    document.documentElement.classList.remove('finding')
    toggle.setAttribute('aria-expanded', 'false')
    if (restoreFocus) {
      toggle.focus({ preventScroll: true })
      update()
    }
  }

  toggle.onclick = () => bar.hidden ? open() : close()
  document.getElementById('closeFind').onclick = () => close()
  input.oninput = event => { if (!event.isComposing) search() }
  input.oncompositionend = search
  previous.onclick = () => move(-1)
  next.onclick = () => move(1)
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || document.querySelector('dialog[open]')) return
    const mod = event.ctrlKey || event.metaKey
    const key = event.key.toLowerCase()
    if (mod && key === 'f' && !event.shiftKey) {
      event.preventDefault()
      open()
    } else if (!bar.hidden && ((key === 'enter' && event.target === input) || (mod && key === 'g'))) {
      event.preventDefault()
      setMenu(false)
      move(event.shiftKey ? -1 : 1)
    } else if (!bar.hidden && key === 'escape' && !document.getElementById('sidebar').classList.contains('show')) {
      event.preventDefault()
      close()
    }
  })

  return { close, currentTop }
})()
