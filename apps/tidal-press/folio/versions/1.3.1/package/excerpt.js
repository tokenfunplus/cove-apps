'use strict'

const excerpts = (() => {
  const el = id => document.getElementById(id)
  const article = el('article')
  const dialog = el('excerptDialog')
  const field = el('excerpt')
  const button = el('share')
  const review = el('review')
  const draft = el('toDraft')
  const note = el('shareNote')
  let registered = false, prepared = null, pending = false, selection = ''

  function register() {
    if (!cove.supports('actions.register')) return
    cove.actions.register('excerpt.current', async () => ({
      items: prepared ? [{ ...prepared }] : []
    }))
    registered = true
  }

  function sync() {
    const length = Array.from(field.value.trim()).length
    const valid = Boolean(Passage.item(field.value, language))
    button.classList.toggle('prepared', !!prepared)
    el('forget').hidden = !prepared
    el('forget').disabled = pending
    field.readOnly = pending
    el('excerptCount').textContent = length + ' / ' + Passage.maxLength
    el('excerptCount').classList.toggle('over',length > Passage.maxLength)
    review.hidden = !registered
    review.textContent = available.review ? tr('Review in Chat','在对话中预览') : tr('Prepare excerpt','准备摘录')
    draft.hidden = !available.draft
    review.disabled = draft.disabled = !valid || pending
  }

  function clear() {
    selection = ''
    prepared = null
    field.value = ''
    note.textContent = ''
    sync()
  }

  function selectedText() {
    const range = window.getSelection()
    if (!range?.rangeCount || !article.contains(range.anchorNode) || !article.contains(range.focusNode)) return ''
    if (range.getRangeAt(0).intersectsNode(article.querySelector('.meta'))) return ''
    return range.toString().trim()
  }

  function paragraph() {
    const match = article.querySelector('mark.current')?.closest('p,pre')
    if (match) return match.innerText
    const sections = article.querySelectorAll('p,pre')
    const line = document.querySelector('header').offsetHeight + document.querySelector('.compact').offsetHeight
    for (const section of sections) {
      if (section.getBoundingClientRect().bottom > line) return section.innerText
    }
    return sections[sections.length-1]?.innerText || article.querySelector('h1,h2,h3,h4,h5,h6')?.innerText || ''
  }

  function help() {
    if (Array.from(field.value.trim()).length > Passage.maxLength) {
      return tr('Shorten the passage to 1,200 characters.','请将摘录缩短至 1,200 字符以内。')
    }
    if (!registered && !available.draft) return tr('Copy the passage manually or reopen Folio to connect to Chat.','请手动复制摘录或重新打开 Folio 以连接对话。')
    if (prepared) return tr('Ready in this window. Open Review App context in Cove and load records to choose your excerpt.','摘录已在本窗口备好。请在 Cove 中预览应用上下文，加载并选择摘录。')
    if (!available.draft) return tr('Choose this passage in Cove’s context review to attach a card.','请在 Cove 预览应用上下文时选择这段文字，以附上卡片。')
    return tr('Prepare a card for review or add editable text to a draft. Nothing is sent.','可准备待选卡片，或将可编辑的文字添加到草稿。不会发送消息。')
  }

  button.onpointerdown = () => { selection=selectedText() }
  button.onpointercancel = () => { selection='' }
  button.onclick = () => {
    const chosen = selection || selectedText()
    selection = ''
    if (chosen && chosen !== prepared?.content) prepared = null
    field.value = chosen || prepared?.content || paragraph()
    sync()
    note.textContent = help()
    dialog.showModal()
    field.setSelectionRange(0,0)
    field.scrollTop=0
  }

  field.oninput = () => {
    prepared = null
    sync()
    note.textContent = help()
  }
  el('forget').onclick = () => {
    prepared = null
    sync()
    note.textContent = tr('Cleared from Folio. Existing Chat attachments are unchanged.','已清除待选摘录。已添加到对话的附件不会改变。')
    field.focus()
  }
  dialog.oncancel = e => { if (pending) e.preventDefault() }
  el('closeExcerpt').onclick = () => { if (!pending) dialog.close() }
  dialog.onclose = () => { field.value = '' }

  async function share(asDraft) {
    const item = Passage.item(field.value, language)
    if (!item || pending) return
    pending=true
    sync()
    note.textContent=tr('Preparing excerpt…','正在准备摘录…')
    try {
      if (asDraft) {
        const result=await cove.chat.addToDraft(item.content)
        if (!result?.ok) throw Error('draft')
        dialog.close()
        notice(tr('Excerpt added to the draft. Review it before sending.','摘录已添加到草稿，请核对后再发送。'))
      } else {
        prepared=item
        if (available.review) {
          const result=await cove.ui.reviewContext()
          if (!result?.ok) throw Error('review')
          dialog.close()
        } else {
          note.textContent=help() + tr(' If unavailable, enable Chat access in app settings.','若无法预览，请在应用设置中允许对话权限。')
        }
      }
    } catch {
      if (!asDraft) prepared=null
      note.textContent=tr('Check Chat access in Cove app settings, or copy this passage manually.','请在 Cove 应用设置中检查对话权限，或手动复制摘录。')
    } finally {
      pending=false
      sync()
    }
  }
  review.onclick=()=>share(false)
  draft.onclick=()=>share(true)
  return { register, clear, sync }
})()
