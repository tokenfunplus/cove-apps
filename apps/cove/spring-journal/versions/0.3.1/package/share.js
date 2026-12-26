import {searchEntries} from './search.js'
import {stampLabel} from './paper.js'

// The single-entry review is scoped to a short-lived selection in this frame.
let selection
const registered = new WeakSet()
const ttl = 5 * 60 * 1000

export function clearShare() {
  selection = undefined
}

function record(entry, lang) {
  const zh = lang === 'zh'
  const label = entry.date + (zh ? ' · 春日手记 v1' : ' · Spring Journal v1')
  const hasBody = entry.body.trim().length > 0
  const item = { label, content: hasBody ? entry.body : entry.title }
  if (hasBody && entry.title) item.detail = entry.title
  return { items: [item] }
}

function checkSize(result, lang) {
  // Count the escaped selection as the Go host will encode it.
  const serialized = JSON.stringify(result).replace(/[<>&\u2028\u2029]/g, '\\u0000')
  const { content, detail = '' } = result.items[0]
  if (new TextEncoder().encode(serialized).length > 16 * 1024 ||
      (detail + content).split(/\r\n?|\n/).length > 3900) {
    throw new Error(lang === 'zh'
      ? '这篇手记太长，无法完整分享。请复制需要的段落。'
      : 'This entry is too long to share in full. Copy the passages you need instead.')
  }
}

export function setupSharing(cove, store, lang) {
  if (!cove?.actions?.register || registered.has(cove)) return
  cove.actions.register('journal.review', async () => {
    const selected = selection
    if (!selected || selected.host !== cove || Date.now() >= selected.until) return { items: [] }
    const saved = await store.get(selected.id)
    if (selection !== selected || Date.now() >= selected.until) return { items: [] }
    // A second window may have edited or removed this entry during review.
    if (!saved || saved.deleted || saved.updated !== selected.updated ||
        JSON.stringify(record(saved, selected.lang)) !== JSON.stringify(selected.result)) {
      clearShare()
      throw new Error((selected.lang || lang) === 'zh'
        ? '这篇手记有变动，请重新打开后再分享。'
        : 'This entry changed. Reopen the saved entry to share it.')
    }
    return selected.result
  })
  cove.actions.register('journal.search', async input => {
    if (!input?.query?.trim() || input.query.length>512) return {items:[]}
    const saved = await store.list()
    const settings = await store.getPrefs()
    return searchPage(saved,input,settings.lang || lang)
  })
  registered.add(cove)
}

export async function shareEntry(cove, entry, lang) {
  clearShare()
  const zh = lang === 'zh'
  if (!entry?.id || entry.deleted || !entry.updated || !(entry.title.trim() || entry.body.trim())) {
    throw new Error(zh ? '请先保存手记文字。' : 'Save an entry with text first.')
  }
  const result = record(entry, lang)
  checkSize(result, lang)
  const pending = { host: cove, id: entry.id, updated: entry.updated, result, lang, until: Date.now() + ttl }
  selection = pending
  try {
    if (registered.has(cove) && cove.supports?.('ui.reviewContext')) {
      const review = await cove.ui.reviewContext()
      if (review?.ok) return true
    }
  } catch {
    // Keep host errors, which may include request details, out of the UI.
  }
  if (selection === pending) clearShare()
  throw new Error(zh
    ? '无法打开对话预览，请检查 Cove 中的对话权限。'
    : 'Review unavailable. Check the Chat permission in Cove.')
}

function encodedSize(value) {
  const escaped=JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,'\\u0000')
  return new TextEncoder().encode(escaped).length
}

// Use the accepted occurrences from retrieval. A synonym may differ from
// the words in the question, and an earlier literal mention may be a denial.
function excerpt(text,limit,zh,terms=[],positions) {
  const fits=value=>encodedSize(value)<=limit && value.split(/\r\n?|\n/).length<=3500
  if(fits(text))return text
  const suffix=zh?'…〔节选〕':'… [excerpt]'
  if(positions&&!positions.length)return zh?'〔正文略〕':'[Body omitted]'
  const lower=text.toLowerCase()
  const hits=positions??terms.map(term=>lower.indexOf(term.toLowerCase())).filter(i=>i>=0)
  const anchors=[...hits].sort((a,b)=>a-b)
  // Group nearby hits. For a long entry keep context on both sides of
  // each matching passage, not an arbitrary prefix from an unrelated day.
  function clip(width){
    const ranges=[]
    for(const hit of anchors.length?anchors:[0]){
      let start=Math.max(0,hit-Math.floor(width/3)),end=Math.min(text.length,hit+width)
      if(start&&/[\udc00-\udfff]/.test(text[start]))start--
      if(end<text.length&&/[\udc00-\udfff]/.test(text[end]))end++
      const last=ranges.at(-1)
      if(last&&last.end>=start)last.end=Math.max(last.end,end)
      else ranges.push({start,end})
    }
    return ranges.map(({start,end})=>(start?'… ':'')+text.slice(start,end).trim()).join('\n')+suffix
  }
  let low=0,high=anchors.length?Math.min(600,limit):Math.min(text.length,limit)
  while(low<high){
    const mid=Math.ceil((low+high)/2)
    if(fits(clip(mid)))low=mid
    else high=mid-1
  }
  if(!low&&anchors.length>1)return excerpt(text,limit,zh,terms,[anchors[0]])
  return clip(low)
}

export function searchItem(entry,index,total,lang,brief=false,terms=[],result) {
  const positions=result?.positions.get(entry)
  const zh=lang==='zh'
  const t=(cn,en)=>zh?cn:en
  const [year,month,day]=entry.date.split('-')
  const date=zh?year+'年'+Number(month)+'月'+Number(day)+'日':entry.date
  const label=date+' · '+(index+1)+'/'+total
  const metadata=[entry.mood,entry.weather].filter(Boolean).map(key=>stampLabel(key,t)).filter(Boolean).join(' · ')
  const hasBody=!!entry.body.trim()
  const text=hasBody?entry.body:entry.title
  const words=text.trim()?excerpt(text,brief?280:12000,zh,terms,hasBody?positions?.body:positions?.title):''
  const content=[metadata,words].filter(Boolean).join('\n')||t('〔无文字〕','[No text]')
  const item={label,content}
  if(entry.title.trim()&&entry.body.trim())item.detail=excerpt(entry.title,brief?96:1500,zh,terms,positions?.title.length?positions.title:undefined)
  return item
}

export function searchPage(entries,{query,offset=0,brief=false},lang) {
  const items=[]
  if(typeof query!=='string'||!query.trim()||query.length>512||!Number.isSafeInteger(offset)||offset<0)return {items}
  const result=searchEntries(entries,query)
  const {matches,intent,terms}=result
  if(intent==='first')matches.reverse()
  let bytes=16
  for(let i=offset;i<matches.length&&items.length<40;i++){
    const item=searchItem(matches[i],i,matches.length,lang,brief,terms,result)
    bytes+=encodedSize(item)+1
    if(bytes>60000)break
    items.push(item)
  }
  return {items}
}
