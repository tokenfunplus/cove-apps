'use strict'

const get = id => document.getElementById(id)
const quote = get('passage')
const previous = get('cardPrevious')
const next = get('cardNext')
const type = get('cardType')

async function readCard() {
  await cove.ready
  const { content, language } = Passage.fromSnapshot(cove.ui.getContext().snapshot)
  const tr = (en, zh) => language === 'zh' ? zh : en
  document.documentElement.lang = tr('en','zh-CN')
  get('edition').textContent = tr('Reading excerpt','阅读摘录')
  if (!content) {
    quote.textContent=tr('No passage was attached.','没有附上摘录。')
    type.hidden=true
    return
  }
  let page=0, pages=[]
  type.setAttribute('aria-label',tr('Large type','大字号'))
  previous.setAttribute('aria-label',tr('Previous page','上一页'))
  next.setAttribute('aria-label',tr('Next page','下一页'))
  function render(step) {
    page=(page + step + pages.length) % pages.length
    quote.textContent=pages[page]
    quote.scrollTop=0
    get('position').textContent=(page + 1)+' / '+pages.length
  }
  function layout() {
    if (!quote.clientWidth || !quote.clientHeight) return
    const offset=pages.slice(0,page).join('').length
    quote.setAttribute('aria-busy','true')
    // Measure in the actual display font. Keep the first word of this page
    // visible after changing the type size or resizing a saved card.
    pages=Passage.paginate(content,600,piece=>{
      quote.textContent=piece
      return quote.scrollHeight<=quote.clientHeight
    })
    get('pager').hidden=pages.length===1
    let remaining=offset
    page=0
    while (page<pages.length-1 && remaining>=pages[page].length) remaining-=pages[page++].length
    render(0)
    quote.removeAttribute('aria-busy')
  }
  previous.onclick=()=>render(-1)
  next.onclick=()=>render(1)
  type.onclick=()=>{
    type.setAttribute('aria-pressed',String(quote.classList.toggle('large')))
    layout()
  }
  document.addEventListener('keydown',event=>{
    if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
      event.preventDefault()
      render(event.key==='ArrowRight' ? 1 : -1)
    }
  })
  if (cove.supports('ui.setInlineHeight')) {
    quote.textContent=content
    const height=Math.min(410,Math.max(235,quote.scrollHeight+140))
    cove.ui.setInlineHeight(height).catch(()=>{})
  }
  layout()
  new ResizeObserver(layout).observe(quote)
}
readCard().catch(()=>{ quote.textContent='Reopen this card to load the saved passage.' })
