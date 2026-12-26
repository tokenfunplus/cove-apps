import {openParts} from './backup.js'
import {stampLabel} from './paper.js'

function periodName(period,lang) {
  const date=new Date(period.slice(0,4)+'-'+(period.slice(5)||'01')+'-01T12:00:00')
  return date.toLocaleDateString(lang==='zh'?'zh-CN':'en-US',
    period.length===4?{year:'numeric'}:{year:'numeric',month:'long'})
}

function review({entries,view,today}) {
  const day=typeof today==='function'?today():today
  const saved=entries.filter(e=>!e.demo&&!e.deleted).sort((a,b)=>a.date.localeCompare(b.date)||a.updated-b.updated)
  const anniversaries=saved.filter(e=>e.date<day&&e.date.slice(5)===day.slice(5)).reverse()
  const annual=view.span==='year'
  const periods=[...new Set(saved.map(e=>e.date.slice(0,annual?4:7)))]
  const period=periods.includes(view.period)?view.period:periods.at(-1)
  const pages=saved.filter(e=>e.date.startsWith(period))
  const index=Math.max(0,pages.findIndex(e=>e.id===view.leaf))
  return {day,saved,anniversaries,annual,periods,period,pages,index}
}

function statistics(pages,t) {
  const days=new Set(pages.map(e=>e.date)).size
  const photos=pages.reduce((n,e)=>n+(e.photoCount??Number(!!e.photo)),0)
  const stars=pages.filter(e=>e.favorite).length
  const count=(n,one,many)=>n+' '+(n===1?one:many)
  return [
    t(pages.length+' 篇手记',count(pages.length,'entry','entries')),
    t(days+' 天',count(days,'day','days')),
    photos&&t(photos+' 张照片',count(photos,'photo','photos')),
    stars&&t(stars+' 篇收藏',count(stars,'favorite','favorites'))
  ].filter(Boolean).join(' · ')
}

function stamps(entry,t) {
  return [entry.mood,entry.weather].filter(Boolean).map(key=>stampLabel(key,t)).filter(Boolean).join(' · ')
}

function heading(entry,t) {
  return entry.title?.trim()||entry.body?.trim().split('\n')[0].slice(0,80)||t('无题','Untitled')
}

function anniversary({day,anniversaries},{t,view,btn,art,esc,icon}) {
  const n=anniversaries.length
  const i=anniversaries.findIndex(e=>e.id===view.anniversary)
  const entry=anniversaries[Math.max(0,i)]
  const date=day.slice(5).replace('-','.')
  const title=t('往年今日','On this day')
  const switcher=n>1?btn('memory',`${Math.max(0,i)+1} / ${n} ${icon('right')}`,'rec-next',
    `data-op="anniversary" aria-label="${t('下一篇往年今日','Next anniversary')}"`):''
  return `<section class="rec-anniversary">
    <div class="rec-kicker"><strong>${title}</strong>${switcher}</div>
    ${entry?btn('read',`
      <span class="rec-ago">${entry.date.slice(0,4)}</span>
      <span class="rec-name">${esc(heading(entry,t))}</span>${icon('right')}`,
      'rec-link',`data-id="${esc(entry.id)}"`):`
      <div class="rec-blank"><time>${date}</time><span>${t('往年的这一天还没有手记。','No entries on this date in past years.')}</span></div>`}
    ${art('swallow')}
  </section>`
}

function navigatorHTML(model,{t,lang,btn,icon}) {
  const {periods,period,annual,pages}=model
  const position=periods.indexOf(period)
  const move=(op,key,label,disabled)=>btn('memory',icon(key),'round',
    `data-op="${op}" aria-label="${label}" ${disabled?'disabled':''}`)
  const menu=periods.length<2?periodName(period,lang):`<details class="rec-menu">
    <summary>${periodName(period,lang)} ${icon('down')}</summary>
    <div>${periods.slice().reverse().map(p=>btn('memory',periodName(p,lang),'',
      `data-op="period" data-period="${p}" aria-pressed="${p===period}"`)).join('')}</div>
    </details>`
  return `<section class="rec-period">
    <div class="rec-modes">
      ${btn('memory',t('月度回顾','Monthly'),'',`data-op="month" aria-pressed="${!annual}"`)}
      ${btn('memory',t('手记年册','Yearbook'),'',`data-op="year" aria-pressed="${annual}"`)}
    </div>
    <div class="rec-selector">
      ${move('earlier','back',t('上一期','Previous period'),position===0)}
      <div class="rec-title">${menu}</div>
      ${move('later','right',t('下一期','Next period'),position===periods.length-1)}
    </div>
    <p class="rec-stats" aria-live="polite">${statistics(pages,t)}</p>
  </section>`
}

function leaf({pages,index},{t,icon,picture,art,esc,btn}) {
  const e=pages[index]
  const image=picture(e)
  const label=stamps(e,t)
  const text=e.body?.trim()||''
  const photoCount=e.photoCount||0
  const visual=image?`<span class="rec-visual${photoCount||e.photo?' rec-photo':''}">${image}
    ${photoCount>1?`<span class="rec-count">${icon('album')} ${photoCount}</span>`:''}</span>`:''
  const entryTitle=e.title?.trim()
  const preview=`<span class="rec-byline"><time>${e.date.replaceAll('-','.')}</time>
    ${label?`<span>${esc(label)}</span>`:''}${e.favorite?icon('heart'):''}</span>
    ${entryTitle?`<strong dir="auto">${esc(entryTitle)}</strong>`:''}
    ${visual}
    ${text?`<span class="rec-text" dir="auto">${esc(text.slice(0,650))}</span>`:''}
    ${!image?art('leaf'):''}
    <span class="rec-open">${t('打开手记','Open entry')} ${icon('right')}</span>`
  const step=(op,key,label,disabled)=>btn('memory',icon(key),'round',
    `data-op="${op}" aria-label="${label}" ${disabled?'disabled':''}`)
  return `<section class="rec-leaf">
    <div class="rec-pager">
      ${step('prev','back',t('上一页','Previous page'),!index)}
      <span aria-live="polite">${t('第 '+(index+1)+' 页，共 '+pages.length+' 页','Page '+(index+1)+' of '+pages.length)}</span>
      ${step('next','right',t('下一页','Next page'),index===pages.length-1)}
    </div>
    ${btn('read',preview,'rec-entry',`data-id="${esc(e.id)}"`)}
  </section>`
}

export function memoryPage(ctx) {
  const {t,btn,ib,art,icon}=ctx
  const model=review(ctx)
  const back=ib('back','back',t('返回','Back'))
  const shuffle=model.saved.length?btn('memory',t('随机翻阅','Shuffle'),'link','data-op="random"'):'<span></span>'
  const header=`<header class="pad">${back}<h2>${t('旧日回顾','Memories')}</h2>${shuffle}</header>`
  if(!model.saved.length)return `<div class="recollection">${header}
    <div class="empty">${art('book')}<p>${t('写下第一篇手记，就能在这里按月、按年重读。','Write your first entry to start a monthly journal and yearbook.')}</p>
    ${btn('new',icon('nib')+t('写日记','Write'),'primary')}</div></div>`
  const download=btn('memory',icon('share')+t('导出本期文字 · TXT','Export this edition · TXT'),'rec-download','data-op="export"')
  return `<div class="recollection">${header}<div class="rec-spread pad">
    <div class="rec-side">${anniversary(model,ctx)}${navigatorHTML(model,ctx)}${art('book')}</div>
    ${leaf(model,ctx)}
    ${download}
  </div></div>`
}

async function exportEdition({pages,period},{lang,t,host,toast}) {
  const name='spring-journal-'+period+'.txt'
  const heading=periodName(period,lang)+' · '+t('春日手记','Spring Journal')
  const notes=pages.map(e=>[
    [e.date,e.favorite?'★':'',stamps(e,t)].filter(Boolean).join(' · '),e.title,e.body
  ].filter(Boolean).join('\n'))
  const text=[heading,statistics(pages,t),'',notes.join('\n\n———\n\n')].join('\n')
  if(new TextEncoder().encode(text).length>1024*1024) {
    return openParts({host,t,files:[{name,text}],title:t('导出本期文字','Export edition')})
  }
  if(host) {
    if(!(await host.files.save({name,text}))?.downloaded)return
  } else {
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
    link.download=name
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
  }
  toast(t('已开始导出文字，不含配图。','Text export started. Images are excluded.'))
}

export function memoryAction(button,ctx) {
  const {view,read,render}=ctx
  const model=review(ctx)
  const {saved,anniversaries,periods,period,pages,index}=model
  if(!saved.length)return render()
  const {op,period:chosen}=button.dataset
  if(op==='export')return exportEdition(model,ctx)
  if(op==='random'){
    const other=saved.filter(e=>e.id!==view.random)
    const picks=other.length?other:saved
    view.random=picks[Math.floor(Math.random()*picks.length)].id
    return read(view.random)
  }
  if(op==='anniversary'&&anniversaries.length){
    const i=Math.max(0,anniversaries.findIndex(e=>e.id===view.anniversary))
    view.anniversary=anniversaries[(i+1)%anniversaries.length].id
  } else if(op==='year'||op==='month'){
    view.span=op
    view.period=pages[index].date.slice(0,op==='year'?4:7)
    view.leaf=pages[index].id
  } else if(op==='next'||op==='prev'){
    const next=pages[index+(op==='next'?1:-1)]
    if(!next)return
    view.leaf=next.id
  } else if(op==='period'||op==='earlier'||op==='later'){
    const target=op==='period'?chosen:periods[periods.indexOf(period)+(op==='later'?1:-1)]
    if(!periods.includes(target))return
    view.period=target
    view.leaf=null
  }
  render()
  if(typeof document==='undefined')return
  const fallback={next:'prev',prev:'next',earlier:'later',later:'earlier'}
  const find=key=>document.querySelector(`.recollection [data-op="${key}"]:not(:disabled)`)
  const control=op==='period'?document.querySelector('.rec-menu summary'):find(op)||find(fallback[op])
  control?.focus({preventScroll:true})
}
