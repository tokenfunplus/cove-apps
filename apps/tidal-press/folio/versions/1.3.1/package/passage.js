'use strict'

const Passage = (() => {
  const maxLength = 1200
  function item(value, language) {
    const content = value.trim()
    const chars = Array.from(content)
    if (!chars.length || chars.length > maxLength || content.includes('\0')) return null
    const preview = Array.from(content.replace(/\s+/g,' '))
    const label = preview.slice(0,56).join('') + (preview.length > 56 ? '…' : '')
    const detail = language === 'zh' ? '摘录 · ' + chars.length + ' 字符' :
      'Excerpt · ' + chars.length + (chars.length === 1 ? ' character' : ' characters')
    return { label, detail, content }
  }

  // The card uses the reviewed text, including line breaks, in document order.
  function fromSnapshot(snapshot) {
    const entry = Array.isArray(snapshot?.items) ? snapshot.items[0] : undefined
    const value = entry?.content ?? snapshot?.text
    const content = typeof value === 'string' && value.trim() ? value : ''
    const language = entry?.detail?.startsWith?.('摘录 · ') ? 'zh' : 'en'
    return { content, language }
  }

  function paginate(content, limit, fits) {
    const chars = Array.from(content)
    const pages = []
    for (let start=0; start<chars.length;) {
      let end = Math.min(start + limit, chars.length)
      if (fits && !fits(chars.slice(start,end).join(''))) {
        let low=start+1, high=end
        while (low<high) {
          const mid=Math.ceil((low+high)/2)
          if (fits(chars.slice(start,mid).join(''))) low=mid
          else high=mid-1
        }
        end=low
      }
      if (end < chars.length) {
        const halfway = start + Math.floor((end-start) * 0.62)
        for (const pattern of [/[.!?。！？\n]/, /[\s，、；]/]) {
          let pos = end
          while (pos > halfway && !pattern.test(chars[pos-1])) pos--
          if (pos > halfway) { end=pos; break }
        }
      }
      pages.push(chars.slice(start,end).join(''))
      start = end
    }
    return pages
  }
  return { maxLength, item, fromSnapshot, paginate }
})()
