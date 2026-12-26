import {searchEntries} from './search.js'
import {searchItem} from './share.js'
import {stampLabel} from './paper.js'

export function lookupPage({entries,filters,shown,lang,t,back,btn,esc,icon,art,host}){
  const query=filters.question||''
  const result=searchEntries(entries,query)
  const {matches,period,terms,mood,weather,intent}=result
  const rows=intent==='first'?[...matches].reverse():matches
  const select=Boolean(host?.supports?.('chat.addToDraft'))
  const examples=[
    t('上个月我在做啥？','What did I do last month?'),
    t('我上次去杭州是什么时候？','When did I last visit Hangzhou?'),
    t('最近心情怎么样？','How was my mood recently?')
  ]
  const description=[period,...terms,stampLabel(mood,t),stampLabel(weather,t)].filter(Boolean).join(' · ')
  const days=new Set(rows.map(e=>e.date)).size
  const status=t(`找到 ${rows.length} 篇 · ${days} 天`,`${rows.length} entries · ${days} days`)
  return `<section class="pad lookup">
    <header>${back()}<h2>${t('翻找手记','Search journal')}</h2>${art('swallow')}</header>
    <div class="tools">
      <label class="searchbox">${icon('search')}<input id="question" type="search" maxlength="512" placeholder="${t('哪一天，和谁，做了什么？','When, where or with whom?')}" aria-label="${t('搜索手记','Search journal')}" value="${esc(query)}"></label>
      ${btn('find',t('查找','Find'),'link')}
    </div>
    ${!query?`<div class="prompts"><h3>${t('试着这样问','Try asking')}</h3>${examples.map(q=>btn('find',esc(q)+icon('right'),'minor',`data-key="${esc(q)}"`)).join('')}</div>`:`
    <div class="look-summary" role="status"><strong>${status}</strong> <small>${esc(description)}</small></div>
    ${!rows.length?`<p>${t('换个日期、人名或关键词再试试。','Try another date, name or keyword.')}</p>`:''}
    ${rows.slice(0,shown).map((e,i)=>{
      const item=searchItem(e,i,rows.length,lang,true,terms,result)
      return `<div class="match">
        ${select?`<input type="checkbox" name="entry" value="${esc(e.id)}" aria-label="${esc(e.date+' '+(item.detail||item.content.slice(0,28)))}" ${filters.checked?.has(e.id)?'checked':''}>`:''}
        ${btn('read',`<time>${e.date}</time>${item.detail?`<strong>${esc(item.detail)}</strong>`:''}<span>${esc(item.content)}</span>`,'',`data-id="${esc(e.id)}"`)}
      </div>`
    }).join('')}
    ${rows.length>shown?btn('more-lookup',t('查看更多','Show more'),'more-link'):''}
    ${select&&rows.length?`<div class="look-review">${btn('look-preview',icon('share')+t('预览勾选内容','Review selection'),'primary')}</div>`:''}`}
    ${select&&rows.length?`<p class="look-note">${t('加入草稿需要在 Cove 中允许对话引用。','Adding text to Chat requires the chat.attach permission in Cove.')}</p>`:''}
    <p class="look-note">${t('在本机按日期、关键词和印章查找已保存的手记。草稿和最近删除的内容不参与查找。','Matches saved entries on this device by date, words and stamps. Drafts and Trash are excluded.')}</p>
  </section>`
}

export function previewText(entries,filters,lang){
  const result=searchEntries(entries,filters.question)
  const {matches,terms,intent}=result
  if(intent==='first')matches.reverse()
  const selected=matches.filter(e=>filters.checked?.has(e.id))
  if(!selected.length||selected.length!==filters.checked.size)return ''
  function build(brief){
    return selected.map((e,i)=>{
      const {detail,content}=searchItem(e,i,selected.length,lang,brief,terms,result)
      return [e.date,detail,content].filter(Boolean).join('\n')
    }).join('\n\n')
  }
  const full=build(false)
  return new TextEncoder().encode(full).length>16384?build(true):full
}
