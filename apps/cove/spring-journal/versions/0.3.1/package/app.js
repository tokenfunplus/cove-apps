import {lookupPage,previewText} from './lookup.js'
import {createStore} from './store.js'
import {clearShare,setupSharing,shareEntry} from './share.js'
import {compressPhoto} from './photos.js'
import {draftWriter,recoverDrafts,splitText} from './drafts.js'
import {openBackup,openParts} from './backup.js'
import {memoryPage,memoryAction} from './memories.js'
import {art,artNames,choices,icon,esc,examples,today,printDate,matches,moods,weather,stampLabel,stampIcon} from './paper.js'

const $ = selector => document.querySelector(selector)
const page = $('#page'), tabs = $('#tabs'), dialog = $('#sheet'), notice = $('#notice'), picker = $('#file')
const host = window.cove
const prefs = {lang:'zh', theme:'system', size:'normal', name:'', cover:'auto', shield:'off'}
const t = (zh,en) => prefs.lang==='zh' ? zh : en
const labels = () => ({
  home:t('首页','Home'), album:t('相册','Album'), me:t('我的','Me'),
  entries:t('手记目录','Journal index'), favorites:t('我的收藏','Favorites'), trash:t('最近删除','Trash'),
  settings:t('阅读设置','Reading'),theme:t('外观','Theme'),export:t('备份与恢复','Backup & restore'),
  lookup:t('翻找手记','Search journal'),drafts:t('草稿箱','Drafts'),memories:t('旧日回顾','Memories'),
  shield:t('隐私遮挡','Privacy screen'),off:t('手动','Manual'),on:t('自动','Automatic'),
  cover:t('封面','Cover'), auto:t('随季节更换','Seasonal'),spring:t('春游','Spring'), summer:t('荷塘','Summer'), autumn:t('拾秋','Autumn'), winter:t('初雪','Winter'),
  language:t('语言','Language'), system:t('跟随系统','System'),light:t('浅色','Light'),dark:t('深色','Dark'),
  normal:t('标准','Regular'),large:t('大','Large'),larger:t('特大','Larger'), zh:'简体中文',en:'English'
})
let store, records=[], drafts=[], view='home', edit, active, route=[], filters={}, shown=24
let calendarMonth=today().slice(0,7)
let toastTimer, writer, photos=[], chunks, working=false, processing=false, dirty=false
const live = () => records.filter(r=>!r.deleted)
const current = id => records.find(e=>e.id===id) || examples(t).find(e=>e.id===id)
const hasWords = e => Boolean(e.body.trim() || e.title.trim())
const nonempty = e => Boolean(hasWords(e)||e.photo||e.art||e.mood||e.weather)
const titleOf = e => e.title.trim()||e.body.trim().split('\n')[0].slice(0,60)||t('无题','Untitled')
const byDate = e => printDate(e.date,prefs.lang)
const btn = (action,body,cls='',extras='') => `<button type="button" data-act="${action}" class="${cls}" ${extras}>${body}</button>`
const ib = (action,symbol,label,cls='') => btn(action,icon(symbol),'round '+cls,`aria-label="${esc(label)}" title="${esc(label)}"`)
const back = () => ib('back','back',t('返回','Back'))
const add = () => btn('new',icon('nib')+t('写日记','Write'),'primary write')
const count = n => t(n+' 篇',n===1?'1 entry':n+' entries')
const section = (name,action='') => `<div class="section"><h2>${name}</h2>${action}</div>`
const empty = (symbol,copy,action='')=>`<div class="empty">${art(symbol)}<p>${copy}</p>${action}</div>`
const labelArt = key => t(...artNames[key])
const byteCount = text => new TextEncoder().encode(text).length

let undoEntry
function toast(message,undoTarget) {
  clearTimeout(toastTimer)
  undoEntry=undoTarget
  const undoId=undoTarget?.id
  notice.hidden=false
  notice.innerHTML=esc(message)+(undoId?btn('undo',t('撤销','Undo'),'','data-id="'+esc(undoId)+'"'):'')
  toastTimer=setTimeout(()=>{notice.hidden=true},undoId?6500:3300)
}
function errorText(error) {
  switch(error?.code) {
    case 'STORAGE_FULL':return t('空间不足，请先备份，再清理最近删除或减少照片。','Storage full. Back up first, then empty Trash or remove photos.')
    case 'BODY_LIMIT':return t('正文超过 32 KiB，请分篇保存。','Text exceeds 32 KiB. Split this entry to save.')
    case 'CONFLICT':return t('其他窗口已改动这篇手记。请另存一份或重新打开。','This entry changed elsewhere. Save a copy or reopen it.')
    case 'BAD_PHOTO':return t('无法读取照片，请选用 JPG、PNG 或 WebP。','Choose a readable JPG, PNG or WebP photo.')
    case 'PHOTO_LIMIT':return t('照片过大，请选用 20 MB 以内的较小照片。','Choose a smaller photo under 20 MB.')
    default:return t('操作未完成，请检查可用空间或权限后重试。','Could not finish. Check storage and permissions, then retry.')
  }
}
function modal(heading,html) {
  dialog.innerHTML=`<div class="section"><h2 id="dialog-heading">${heading}</h2>${ib('close','close',t('关闭','Close'))}</div>${html}`
  if(!dialog.open)dialog.showModal()
}
function confirmBox(heading,copy,action,ok) {
  modal(heading,`<p>${copy}</p><div class="actions">${btn('close',t('取消','Cancel'))}${btn(action,ok,'primary')}</div>`)
}
function decorate() {
  const root=document.documentElement
  root.dataset.appearance=prefs.theme
  root.dataset.size=prefs.size
  root.lang=t('zh-Hans','en')
  document.title=t('春日手记','Spring Journal')
}
function change(next,id,remember=true) {
  clearShare()
  if(remember)route.push({view,active,filters,shown,calendarMonth,scroll:window.scrollY})
  view=next
  active=id
  filters={}
  shown=24
  render()
  window.scrollTo(0,0)
  page.focus({preventScroll:true})
}
function tab(next) {
  route=[]
  if(next==='home')calendarMonth=today().slice(0,7)
  change(next,undefined,false)
}
function previous() {
  clearShare()
  if(!route.length)return tab('home')
  const prev=route.pop()
  view=prev.view
  active=prev.active
  filters=prev.filters
  shown=prev.shown
  calendarMonth=prev.calendarMonth
  render()
  window.scrollTo(0,prev.scroll)
}
function render() {
  decorate()
  $('#book').dataset.view=view
  tabs.hidden=!['home','album','me'].includes(view)
  tabs.innerHTML=tabs.hidden?'':['home','album','me'].map(k=>btn(k,icon(k)+labels()[k],'tab',k===view?'aria-current="page"':'')).join('')
  if(view==='read'&&!current(active))return previous()
  if(view==='home')page.innerHTML=homePage()
  else if(view==='me')page.innerHTML=profilePage()
  else if(view==='edit')page.innerHTML=editPage()
  else if(view==='read')page.innerHTML=readPage(current(active))
  else if(view==='album')page.innerHTML=albumPage()
  else if(view==='lookup')page.innerHTML=lookupPage({entries:live(),filters,shown,lang:prefs.lang,t,back,btn,esc,icon,art,host})
  else if(view==='drafts')page.innerHTML=draftPage()
  else if(view==='memories')page.innerHTML=memoryPage({entries:live(),t,lang:prefs.lang,btn,ib,art,icon,esc,picture,item,view:filters,today})
  else page.innerHTML=listPage()
  if($('#results'))fillResults()
  if(view==='edit'){
    $('#body').value=edit.body
    if(edit.draftId)draftStatus(t('草稿已保存','Draft saved'))
  }
  loadPictures(page)
  const space=$('#journal-space')
  if(space)showUsage(space)
}
async function showUsage(space){
  // This estimate is advisory. A failed read must not block writing or backup.
  const usage=await store.usage().catch(()=>null)
  if(!usage||!space.isConnected)return
  const {used,limit}=usage
  if(view==='home'){
    if(!limit||used<limit*.75)return
    const percent=Math.min(100,Math.round(100*used/limit))
    space.innerHTML=`<span>${t('手记空间已用约 '+percent+'%','About '+percent+'% of storage used')}</span>`+
      btn('export',t('备份手记','Back up journal')+icon('right'),'link')
  }else{
    const size=n=>n<1024*1024?Math.ceil(n/1024)+' KiB':Number((n/1048576).toFixed(1))+' MiB'
    const total=host&&limit?' / '+size(limit):''
    space.textContent=t('已用约 '+size(used)+total,'Approx. '+size(used)+total+' used')
  }
}
const photoObserver = new IntersectionObserver(items=>{
  for(const item of items)if(item.isIntersecting){
    const img=item.target
    photoObserver.unobserve(img)
    store.getPhoto(img.dataset.photo,Number(img.dataset.index)||0).then(data=>{if(data && img.isConnected)img.src=data})
      .catch(()=>{if(img.isConnected)toast(t('照片暂时无法加载','Could not load photo'))})
  }
},{rootMargin:'80px'})
function loadPictures(scope) {
  photoObserver.disconnect()
  scope.querySelectorAll('img[data-photo]').forEach(img=>photoObserver.observe(img))
}
function picture(e,index=0) {
  if(e.photo&&index!==-1)return `<img alt="${t('手记照片','Journal photo')} ${index+1}" data-photo="${esc(e.id)}" data-index="${index}">`
  if(e.art||e.stamp)return art(e.art||e.stamp)
  return ''
}
function item(e) {
  const date=e.date.slice(5).replace('-','.')
  const image=picture(e)
  const stamp=image||`<time class="folio"><b>${e.date.slice(-2)}</b>${t(Number(e.date.slice(5,7))+' 月',new Date(e.date+'T12:00').toLocaleString('en',{month:'short'}))}</time>`
  const excerpt=e.title?e.body.trim().split('\n')[0]:e.body.trim().split('\n').slice(1).join(' ').trim()
  return btn('read',`<span class="thumb">${stamp}</span><span class="summary"><span class="entry-line"><strong>${esc(titleOf(e))}</strong>${e.favorite?icon('heart'):''}${image?`<i class="dots"></i><time>${date}</time>`:''}</span>
    ${excerpt?`<span class="excerpt">${esc(excerpt.slice(0,160))}</span>`:''}</span>`,'entry',`data-id="${esc(e.id)}"`)
}
function season(){
  return prefs.cover==='auto'?['winter','spring','summer','autumn'][Math.floor((new Date().getMonth()+1)%12/3)]:esc(prefs.cover)
}
function visibleDrafts(){
  const ids=new Set(live().map(row=>row.id))
  return drafts.filter(row=>!row.id||ids.has(row.id))
}
function draftLink() {
  const list=visibleDrafts()
  if(!list.length)return ''
  return list.length===1?btn('resume',icon('pencil')+`<span>${t('继续草稿','Resume draft')} · ${esc(titleOf(list[0]))}</span>`+icon('right'),'draft-link',`data-id="${esc(list[0].draftId)}"`):
    btn('drafts',icon('pencil')+`<span>${labels().drafts} · ${list.length}　${esc(titleOf(list[0]))}</span>`+icon('right'),'draft-link')
}
function draftPage(){
  const list=visibleDrafts()
  return `<div class="list-page pad"><header>${back()}<h2>${labels().drafts}</h2>${ib('new','nib',t('新手记','New entry'))}</header><hr>
    ${list.length?list.map(d=>{
      const key=`data-id="${esc(d.draftId)}"`
      const detail=[d.date,d.id?t('修改中','Editing'):'',d.photoCount?t(d.photoCount+' 张照片',d.photoCount+' photos'):''].filter(Boolean).join(' · ')
      return `<div class="draft-row">${btn('resume',`<span class="entry-line"><strong>${esc(titleOf(d))}</strong></span><small>${detail}</small>`,'draft-summary',key)}
      ${btn('discard-ask',icon('trash'),'round',`${key} aria-label="${t('删除草稿','Delete draft')}"`)}</div>`
    }).join(''):empty('kite',t('没有未完成的手记。','No unfinished entries.'),add())}</div>`
}

function homePage() {
  const entries=live()
  const all='<span class="look-open">'+ib('lookup','search',labels().lookup)+btn('entries',t('全部','All')+icon('right'),'minor')+'</span>'
  return `<div class="spread">
    <section class="cover-page"><div class="cover" data-season="${season()}">
      <h1>${t('春日手记','Spring Journal')}</h1>
      <div class="today">${printDate(today(),prefs.lang)}</div>
      ${ib('calendar','cal',t('按日期查找','Browse by date'),'calendar')}
    </div><div class="cover-action">${add()}${entries.length?btn('memories',labels().memories+icon('right'),'revisit'):''}</div></section>
    <section class="recent pad"><aside id="journal-space" role="status"></aside>${draftLink()}${section(entries.length?t('最近手记','Recent entries'):t('手记示例','Sample entries'),entries.length?all:'')}
    ${(entries.length?entries.slice(0,5):examples(t)).map(item).join('')}
    <section class="desktop-calendar">${monthGrid()}</section>
    </section></div>`
}
function profilePage() {
  const entries=live()
  function row(key,illustration,detail='') {
    return btn(key,art(illustration)+`<strong>${labels()[key]}</strong><small>${esc(detail)}</small>`+icon('right'),'setting')
  }
  return `<div class="spread"><section class="owner">
    <div class="inscription"><h1>${t('我的','Me')}</h1>
    ${btn('rename',`<span>${t('姓名','Name')}</span><b>${esc(prefs.name||t('写名字','Sign here'))}</b>`+icon('pencil'),'sign')}
    <p>${t('已写下 '+entries.length+' 篇手记',count(entries.length))}</p></div></section>
    <section class="settings pad">
    ${row('lookup','glasses')}${row('entries','book')}${row('drafts','kite',count(visibleDrafts().length))}${row('favorites','heart',count(entries.filter(e=>e.favorite).length))}
    ${row('memories','swallow')}${row('trash','bin')}
    ${btn('export',art('letter')+`<span><strong>${labels().export}</strong><small id="journal-space"></small></span>`+icon('right'),'setting backup-row')}
    ${row('shield','moon',labels()[prefs.shield])}<hr>
    ${row('cover','blossom',labels()[prefs.cover])}
    ${row('settings','glasses',labels()[prefs.size])}${row('theme','palette',labels()[prefs.theme])}
    ${row('language','leaf',labels()[prefs.lang])}
    </section></div>`
}
function searchBox() {
  return `<label class="searchbox">${icon('search')}<input id="query" type="search" value="${esc(filters.query)}" placeholder="${t('标题、正文或日期','Text or date')}" aria-label="${t('搜索手记','Search journal')}"></label>`
}
function monthControl(entries) {
  const months=[...new Set(entries.map(e=>e.date.slice(0,7)))]
  if(filters.month&&!months.includes(filters.month))months.unshift(filters.month)
  const label=m=>m?printDate(m+'-01',prefs.lang,true):t('所有月份','All months')
  return `<span class="month"><select id="month" aria-label="${t('月份','Month')}">
    ${['',...months].map(m=>`<option value="${m}" ${m===(filters.month||'')?'selected':''}>${label(m)}</option>`).join('')}</select></span>`
}
function albumPage() {
  const media=live().filter(e=>e.art||e.photo)
  const types={all:t('全部','All'),photos:t('照片','Photos'),art:t('插画','Art')}
  return `<div class="pad album-page">
    <div class="album-head"><h1>${t('相册','Album')}</h1>${art('swallow')}${monthControl(media)}</div>
    <div class="filters">${Object.keys(types).map(k=>btn('filter',types[k],'',`data-key="${k}" aria-pressed="${(filters.type||'all')===k}"`)).join('')}
    ${ib('search','search',t('搜索','Search'))}</div>
    ${filters.search?searchBox():''}<div id="results"></div>
  </div>`
}
function listPage() {
  return `<div class="list-page pad"><header>${back()}<h2>${labels()[view]}</h2>${ib('calendar','cal',t('按日期查找','Browse by date'))}</header>
    <div class="tools">${searchBox()}${filters.day?btn('reset',filters.day+icon('close'),'chip'):monthControl(source())}</div>
    <hr><div id="results"></div></div>`
}
function source() {
  if(view==='trash')return records.filter(r=>r.deleted).sort((a,b)=>b.deleted-a.deleted)
  if(view==='favorites')return live().filter(r=>r.favorite)
  if(view==='album')return live().filter(e=>e.art||e.photo)
  return live()
}
function fillResults() {
  const input=source()
  const found=matches(view==='trash'?input.map(e=>({...e,deleted:0})):input,filters)
    .filter(e=>!filters.day || e.date===filters.day)
  const media=view==='album'?found.flatMap(e=>{
    const images=filters.type==='art'?[]:Array.from({length:e.photoCount||(e.photo?1:0)},(_,index)=>({...e,index}))
    if(e.art&&filters.type!=='photos')images.push({...e,index:-1})
    return images
  }):found
  const rows=media.slice(0,shown)
  const out=$('#results')
  if(!found.length) {
    if(filters.day&&!filters.query&&view==='entries')out.innerHTML=empty('leaf',t('这一天还没有手记。','No entry on this date.'),btn('for-day',t('写这一天','Write for this day'),'primary'))
    else if(input.length)out.innerHTML=empty('leaf',t('没有符合条件的手记。','No matching entries.'),btn('reset',t('清除筛选','Clear filters'),'link'))
    else if(view==='album')out.innerHTML=empty('kite',t('写日记时加一张照片或插画，就会出现在这里。','Add a photo or illustration to an entry to see it here.'),add())
    else if(view==='trash')out.innerHTML=empty('bin',t('没有已删除的手记。','Trash is empty.'))
    else if(view==='favorites')out.innerHTML=empty('heart',t('点手记上的爱心，把它收藏在这里。','Tap the heart on an entry to save it here.'))
    else out.innerHTML=empty('book',t('写下第一篇手记吧。','Start your first entry.'),add())
  } else if(view==='album') {
    out.innerHTML=`<div class="prints">${rows.map(e=>btn('read',`<span class="mount"><span class="picture">${picture(e,e.index)}</span></span><span class="caption"><strong>${esc(titleOf(e))}</strong><time>${e.date.slice(5).replace('-','.')}</time></span>`,'print',`data-id="${esc(e.id)}" data-index="${e.index}"`)).join('')}</div>`
  } else {
    let month
    out.innerHTML=rows.map(e=>{
      const m=e.date.slice(0,7)
      const heading=month!==m && view!=='trash'?`<h3>${printDate(e.date,prefs.lang,true)}</h3>`:''
      month=m
      return heading+item(e)
    }).join('')
  }
  if(view==='entries'&&filters.day&&found.length)out.insertAdjacentHTML('afterbegin',btn('for-day',icon('nib')+t('写这一天','Write for this day'),'link'))
  if(media.length>shown)out.insertAdjacentHTML('beforeend',btn('more',t('查看更多','Show more'),'more-link'))
  loadPictures(out)
}

function stamps(e) {
  return [e.mood,e.weather].filter(key=>stampLabel(key,t)).map(key=>`<span class="stamp">${stampIcon(key)}${stampLabel(key,t)}</span>`).join('')
}
function writingDate(e,interactive) {
  const date=interactive?btn('date',byDate(e)+icon('down'),'date-control'):byDate(e)
  const badges=stamps(e)
  return `<div class="date-row">${date}${badges?interactive?btn('stamps',badges,'badges'):`<span class="badges">${badges}</span>`:art('leaf')}</div>`
}
function attachment(e,editable) {
  function frame(content,index){
    const label=index===-1?t('移除插画','Remove art'):t('移除照片 ','Remove photo ')+(index+1)
    const remove=editable?btn('remove',icon('close'),'round',`data-index="${index}" aria-label="${label}"`):''
    return `<figure class="attachment ${index===-1?'drawing':'photo'}" data-image="${index}">${content}${remove}</figure>`
  }
  const images=editable?photos.map((photo,i)=>frame(`<img src="${esc(photo)}" alt="${t('照片','Photo')} ${i+1}">`,i)):
    Array.from({length:e.photoCount||0},(_,i)=>frame(picture(e,i),i))
  if(e.art)images.push(frame(art(e.art),-1))
  return images.join('')
}
function editPage() {
  return `<article class="writing pad">
    <header>${back()}<h2>${edit.id?t('编辑手记','Edit entry'):t('写日记','Write')}</h2>${btn('save',t('完成','Done'),'link')}</header>
    ${writingDate(edit,true)}
    <input id="title" maxlength="120" autocomplete="off" aria-label="${t('标题','Title')}" placeholder="${t('标题（可不填）','Title (optional)')}" value="${esc(edit.title)}">
    <div class="ruled"><textarea rows="1" id="body" autocomplete="off" aria-label="${t('正文','Journal text')}" placeholder="${t('今天，想记下什么？','What would you like to remember?')}"></textarea></div>
    <div id="attachment">${attachment(edit,true)}</div>
    <div class="editor-foot"><div class="status-line"><small id="capacity"></small><small id="state" role="status"></small></div>
    <div class="tools edit-tools">
    ${btn('pick',icon('album')+t('照片','Photo'))}${btn('art',icon('brush')+t('插画','Art'))}${btn('stamps',stampIcon('sunny')+t('心情天气','Mood & sky'))}
    </div></div></article>`
}

function readPage(e) {
  const canShare = !e.demo && !e.deleted && hasWords(e) && host?.supports?.('ui.reviewContext')
  const buttons=e.demo?add():e.deleted?
    btn('restore',t('恢复','Restore'),'link')+btn('purge',t('永久删除','Delete forever'),'minor'):
    btn('edit',icon('pencil')+t('编辑','Edit'))+
    (canShare?btn('share',icon('share')+t('在对话中预览文字','Review text in Chat')):'')+
    ib('delete','trash',t('删除','Delete'))
  return `<article class="writing pad">
    <header>${back()}<h2>${e.demo?t('示例手记','Sample entry'):e.deleted?labels().trash:t('手记','Journal')}</h2>
    ${!e.demo&&!e.deleted?ib('favorite','heart',e.favorite?t('取消收藏','Unfavorite'):t('收藏','Favorite'),e.favorite?'active':''):'<span></span>'}</header>
    ${writingDate(e,false)}
    ${e.title?`<h1 class="entry-title">${esc(e.title)}</h1>`:''}
    <div class="ruled"><div class="body-copy" dir="auto">${esc(e.body)}</div>${attachment(e,false)}</div>
    <div class="editor-foot"><div class="tools read-tools">${buttons}</div></div></article>`
}
async function openEditor(existing) {
  let target=existing||{date:today(),title:'',body:'',art:'',photo:false}
  const isDraft=!!target.draftId
  if(isDraft || target.id){
    const reread=()=>isDraft?store.getDraft(target.draftId):store.get(target.id)
    const latest=await reread()
    if(!latest || (!isDraft && latest.deleted)|| (isDraft && latest.id && (await store.get(latest.id))?.deleted)){
      await refresh()
      return toast(t('这一篇已被移除。','This item has been removed.'))
    }
    target=latest
    const key=isDraft?'revision':'updated'
    photos=target.photo?(isDraft?await store.getDraftPhotos(target.draftId):await store.getPhotos(target.id)):[]
    if(target.photo && (target[key] !== (await reread())?.[key] || photos.length!==target.photoCount))
      return toast(t('照片已在别处更改，请重新打开。','Photos changed elsewhere. Reopen this item.'))
  }else photos=[]
  dirty=false
  edit={...target}
  writer=await draftWriter({store,initial:edit,photos,offline:!host,notify:saveState})
  change('edit')
  updateCapacity()
  $('#body').focus({preventScroll:true})
  $('#body').setSelectionRange(edit.body.length,edit.body.length)
  $('#body').scrollTop=$('#body').scrollHeight
}
function draftStatus(message,error=false) {
  const label=$('#state')
  if(label){
    label.textContent=message
    label.classList.toggle('active',error)
  }
}
function saveState(state,error){
  const labels={
    saved:t('草稿已保存','Draft saved'),saving:t('正在保存…','Saving…'),
    branched:t('另一窗口也有修改，已另存草稿','Changes saved as a separate draft')
  }
  if(state==='failed')draftStatus(t('草稿未保存。','Draft not saved. ')+errorText(error),true)
  else if(!processing)draftStatus(labels[state])
}
function updateCapacity(){
  const size=byteCount(edit.body)
  $('#capacity').textContent=size>24576?t(`还可写 ${32768-size} 字节`,`${32768-size} bytes left`):''
}
function modified(){
  dirty=true
  updateCapacity()
  writer.update(edit,photos)
}
async function leaveEditor(discard=false) {
  if(discard)await writer.discard()
  else {
    if(dirty)await writer.flush()
    writer.close()
  }
  edit=null
  writer=null
  photos=[]
  chunks=null
  dirty=false
  previous()
  await refresh()
}
async function saveEntry(copy=false) {
  if(!nonempty(edit))return toast(t('写点文字或添加一张图。','Write something or add a picture.'))
  const target={...edit,title:edit.title.trim()}
  if(copy) {
    delete target.id
    delete target.updated
    target.deleted=0
  }
  let saved
  try {
    if(!copy)await writer.flush()
    let draft=writer.saved
    if(copy && draft && (await store.getDraft(draft.draftId))?.revision!==draft.revision)draft=undefined
    saved=await store.save(target,copy?photos:undefined,draft)
    if(draft)drafts=drafts.filter(d=>d.draftId!==draft.draftId)
  } catch(error) {
    if(error.code==='CONFLICT'&&!copy) {
      confirmBox(t('手记在另一窗口有变动','This entry has changed'),errorText(error),'save-copy',t('另存一份','Save a copy'))
      return
    }
    throw error
  }
  writer.close()
  writer=null
  dirty=false
  edit=null
  photos=[]
  chunks=null
  remember(saved)
  if(route.at(-1)?.view==='read')route.pop()
  change('read',saved.id,false)
  if(copy)await refresh().catch(()=>{})
  toast(t('手记已保存','Entry saved'))
}
function remember(saved) {
  records=records.filter(e=>e.id!==saved.id)
  records.push(saved)
  records.sort((a,b)=>b.date.localeCompare(a.date)||b.updated-a.updated)
}
function updateMedia(images,key=edit.art) {
  photos=images
  edit.art=key
  edit.photo=!!photos.length
  edit.photoCount=photos.length
  $('#attachment').innerHTML=attachment(edit,true)
  modified()
}
async function attach(files) {
  if(!files.length||view!=='edit')return
  if(processing||working)return toast(t('正在处理上一批照片，请稍后再添加。','Please wait, then add these photos again.'))
  processing=true
  page.querySelectorAll('button').forEach(button=>button.disabled=true)
  let issue,added=0
  const capacity=6-photos.length
  try{
    for(const file of files){
      if(photos.length>=6)break
      draftStatus(t('正在本机压缩照片','Compressing locally')+' '+(added+1)+' / '+Math.min(files.length,capacity))
      try{
        const url=await compressPhoto(file)
        updateMedia([...photos,url])
        $('#attachment').scrollLeft=$('#attachment').scrollWidth
        added++
      }catch(error){issue=error}
    }
    await writer.flush()
    const summary=t(`已添加 ${added} 张，原图未改动。`,`Added ${added}. Originals unchanged. `)
    if(files.length>capacity||issue){
      const reason=issue?errorText(issue):t('每篇最多 6 张。','Up to 6 photos per entry.')
      toast(t(`已添加 ${added} 张，${files.length-added} 张未添加。`,`Added ${added}, skipped ${files.length-added}. `)+reason)
    }else toast(summary)
    draftStatus(writer.saved?t('草稿已保存','Draft saved'):'')
  }catch(error){saveState('failed',error)}
  finally{
    processing=false
    page.querySelectorAll('button').forEach(button=>button.disabled=false)
  }
}
function chooseArt() {
  modal(t('选择一幅插画','Choose an illustration'),`<div class="art-grid">${choices.map(key=>btn('set-art',art(key)+`<span>${labelArt(key)}</span>`,edit.art===key?'picked':'',`data-key="${key}"`)).join('')}</div>`)
}
function chooseStamps(){
  const group=(list,field)=>`<div class="stamp-grid">${list.map(key=>btn('stamp',stampIcon(key)+stampLabel(key,t),'',`data-key="${key}" data-pref="${field}" aria-pressed="${edit[field]===key}"`)).join('')}</div>`
  modal(t('今天的心情','Mood'),group(moods,'mood')+`<h2>${t('天气','Weather')}</h2>`+group(weather,'weather')+`<div class="actions"><small>${t('再点一次取消','Tap again to clear')}</small>${btn('close',t('完成','Done'),'primary')}</div>`)
}
function offerSplit(value){
  chunks=splitText(value)
  const count=chunks.length
  modal(t('单篇最多 32 KiB','32 KiB per entry'),`<p>${t('本篇已保留原文。这段新文字可以另存为 '+count+' 篇草稿。','The existing text is unchanged. Save the new text in '+count+' separate drafts?')}</p>
  <div class="actions">${btn('close',t('取消','Cancel'))}${btn('split',t('另存草稿','Save drafts'),'primary')}</div>`)
}
async function saveChunks(){
  chunks.total??=chunks.length
  while(chunks.length){
    const body=chunks[0]
    await store.saveDraft({date:edit.date,title:t('分篇 ','Part ')+(chunks.total-chunks.length+1)+' / '+chunks.total,body})
    chunks.shift()
  }
  drafts=await store.listDrafts()
  toast(t('已分篇保存到草稿箱','Saved to Drafts'))
}

function shield(){
  if($('#curtain').open)return
  flush()
  clearShare()
  notice.hidden=true
  const curtain=$('#curtain')
  curtain.innerHTML=`${art('book')}<h1>${t('春日手记','Spring Journal')}</h1>
    <button class="primary">${t('翻开手记','Open journal')}</button>`
  curtain.querySelector('button').onclick=()=>curtain.close()
  curtain.showModal()
}
function choosePreference(key) {
  if(key==='shield'){
    const mode=value=>btn('set-pref',labels()[value]+(prefs.shield===value?icon('check'):''),'option',`data-pref="shield" data-key="${value}"`)
    return modal(labels().shield,`<p>${t('按 ⌘ / Ctrl + Shift + . 随时合上手记。自动模式还会在页面转到后台时遮住内容。','Press ⌘ / Ctrl + Shift + . to hide this journal. Automatic mode also covers the page when it goes into the background.')}</p>
      <p><small>${t('仅遮挡画面，任何人都能点开。手记和备份没有加密。','Anyone can reopen this screen. The journal and backups are unencrypted.')}</small></p>
      ${mode('off')}${mode('on')}<div class="actions">${btn('hide',t('现在合上','Cover now'),'primary')}</div>`)
  }
  if(key==='cover'){
    const choice=value=>btn('set-pref',(value==='auto'?'':`<i class="cover-thumb" data-season="${value}"></i>`)+labels()[value]+(prefs.cover===value?icon('check'):''),'option',`data-pref="cover" data-key="${value}"`)
    return modal(labels().cover,choice('auto')+`<div class="covers">${['spring','summer','autumn','winter'].map(choice).join('')}</div>`)
  }
  const options={theme:['system','light','dark'],size:['normal','large','larger'],lang:['zh','en']}
  const heading={size:labels().settings,theme:labels().theme,lang:'语言 · Language'}
  modal(heading[key],options[key].map(value=>btn('set-pref',labels()[value]+(prefs[key]===value?icon('check'):''),'option',`data-pref="${key}" data-key="${value}"`)).join(''))
}
async function setPreference(key,value) {
  Object.assign(prefs,await store.setPrefs({[key]:value}))
  dialog.close()
  render()
}
function moveMonth(month,delta) {
  const date=new Date(month+'-01T12:00:00')
  date.setMonth(date.getMonth()+delta)
  if(date.getFullYear()<1||date.getFullYear()>9999)return month
  return today(date).slice(0,7)
}
function monthGrid() {
  const base=new Date(calendarMonth+'-01T12:00:00')
  const last=new Date(base)
  last.setMonth(last.getMonth()+1,0)
  const days=new Set((view==='home'?live():source()).map(e=>e.date))
  const titles=t(['日','一','二','三','四','五','六'],['Su','Mo','Tu','We','Th','Fr','Sa'])
  const dates=Array.from({length:last.getDate()},(_,i)=>{
    const date=calendarMonth+'-'+String(i+1).padStart(2,'0')
    const label=printDate(date,prefs.lang)+(days.has(date)?t(' 有手记',' with entries'):'')
    return btn('day',i+1,'day'+(days.has(date)?' marked':'')+(date===today()?' current':''),`data-key="${date}" aria-label="${label}"`)
  }).join('')
  return `<div class="month-bar">${ib('earlier','back',t('上月','Previous month'))}
    <strong>${printDate(calendarMonth+'-01',prefs.lang,true)}</strong>${ib('later','right',t('下月','Next month'))}</div>
    <div class="week">${titles.map(s=>'<b>'+s+'</b>').join('')}${'<i></i>'.repeat(base.getDay())}${dates}</div>`
}
function calendar() {
  const editing=view==='edit'
  calendarMonth=editing?edit.date.slice(0,7):filters.month||filters.day?.slice(0,7)||calendarMonth
  modal(editing?t('手记日期','Entry date'):t('按日期查找','Find a day'),`<div class="dialog-calendar">${monthGrid()}</div>
    <div class="actions calendar-actions"><input type="text" id="day" required placeholder="YYYY-MM-DD" autocomplete="off" aria-label="${t('选择日期','Choose date')} (YYYY-MM-DD)" value="${selectedDay()}">
    ${btn('day',editing?t('确定','Set date'):t('查看','View'),'primary')}</div>`)
}
// The illustrated calendar already owns day selection. Keep a typed date
// alongside it for keyboard users instead of opening a second calendar.
function checkDay(field){
  const day=field.value
  const valid=/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day
  field.setCustomValidity(valid?'':t('请按 YYYY-MM-DD 输入有效日期。','Enter a valid date in YYYY-MM-DD format.'))
  return valid
}
function selectedDay(){
  const target=view==='edit'?edit.date:filters.day||today()
  return target.startsWith(calendarMonth)?target:calendarMonth+'-01'
}
function syncGrid(){
  document.querySelectorAll('.desktop-calendar,.dialog-calendar').forEach(el=>el.innerHTML=monthGrid())
}
async function refresh(background=false){
  const [entries,waiting,settings]=await Promise.all([store.list(),store.listDrafts(),store.getPrefs()])
  if(view==='edit'||(background && (working||$('dialog[open]')||document.activeElement?.tagName==='INPUT')))return
  records=entries
  drafts=waiting
  Object.assign(prefs,settings)
  render()
}

let preview
async function act(button) {
  const {act:action,id,key,pref}=button.dataset
  const e=current(active)
  if(dialog.open&&!['rename-save','stamp','day','earlier','later','set-pref'].includes(action))dialog.close()
  switch(action) {
    case 'close':return
    case 'home':case 'album':case 'me':return tab(action)
    case 'entries':case 'favorites':case 'trash':case 'drafts':case 'memories':return change(action)
    case 'lookup':change('lookup');$('#question').focus();return
    case 'find':{
      const question=(key||$('#question').value).trim()
      filters={question,checked:new Set()}
      shown=24
      render()
      if(!question)$('#question').focus()
      return
    }
    case 'more-lookup':shown+=24;render();return
    case 'look-preview':{
      const text=previewText(live(),filters,prefs.lang)
      if(!text)return toast(t('请先勾选要引用的手记。','Select entries to review.'))
      if(byteCount(text)>16384)return toast(t('超过 16 KiB，请减少勾选篇数。','Over 16 KiB. Choose fewer entries.'))
      preview=text
      return modal(t('核对引用文字','Review text'),`<pre class="look-copy">${esc(text)}</pre>
        <p class="look-note">${t('只将以上文字添加到当前对话草稿，不会自动发送。','Only this text will be added to your current chat draft. Nothing is sent.')}</p>
        <div class="actions">${btn('close',t('取消','Cancel'))}${btn('look-add',t('加入对话草稿','Add to draft'),'primary')}</div>`)
    }
    case 'look-add':{
      const text=preview
      preview=undefined
      if(!text||text!==previewText(await store.list(),filters,prefs.lang)){
        toast(t('手记已变动，请刷新后重选。','Entries changed. Review again.'))
        return refresh()
      }
      try{
        await host.chat.addToDraft(text)
        filters.checked.clear()
        render()
        toast(t('已加入对话草稿，尚未发送。','Added to draft. Nothing sent.'))
      }catch{toast(t('无法加入草稿，请从对话打开并检查权限。','Open from Chat and check permissions.'))}
      return
    }
    case 'memory':return memoryAction(button,{entries:live(),view:filters,t,lang:prefs.lang,today,host,toast,render,read:id=>change('read',id)})
    case 'read':{
      const index=button.dataset.index
      change('read',id)
      if(index!==undefined && index!=='0')page.querySelector(`[data-image="${index}"]`)?.scrollIntoView({block:'center'})
      return
    }
    case 'calendar':return calendar()
    case 'earlier':case 'later':{
      calendarMonth=moveMonth(calendarMonth,action==='earlier'?-1:1)
      syncGrid()
      if(dialog.open){
        $('#day').value=selectedDay()
        checkDay($('#day'))
      }
      const grid=dialog.open?'.dialog-calendar':'.desktop-calendar'
      $(grid+' [data-act="'+action+'"]')?.focus({preventScroll:true})
      return
    }
    case 'day':{
      const day=key||$('#day').value
      if(!key&&!checkDay($('#day')))return $('#day').reportValidity()
      if(!day||!/^(\d{4})-\d\d-\d\d$/.test(day))return
      calendarMonth=day.slice(0,7)
      dialog.close()
      if(view==='edit'){
        edit.date=day
        $('.date-row').outerHTML=writingDate(edit,true)
        modified()
        return
      }
      if(view==='home'){
        const selected=live().filter(e=>e.date===day)
        if(!selected.length)return openEditor({date:day,title:'',body:'',art:'',photo:false})
        if(selected.length===1)return change('read',selected[0].id)
        change('entries')
      }
      filters={day}
      shown=24
      return render()
    }
    case 'search':
      filters.search=!filters.search
      filters.query=''
      render()
      return $('#query')?.focus()
    case 'filter':
      filters.type=key
      shown=24
      return render()
    case 'reset':filters={};shown=24;return render()
    case 'more':shown+=24;return fillResults()
    case 'new':return openEditor()
    case 'for-day':return openEditor({date:filters.day,title:'',body:'',art:'',photo:false})
    case 'edit':return openEditor(e)
    case 'resume':return openEditor({draftId:id})
    case 'back':
      if(view!=='edit')return previous()
      if(!dirty)return leaveEditor()
      if(!edit.id&&!edit.draftId&&!nonempty(edit))return leaveEditor(true)
      modal(t('离开编辑页','Leave the editor'),`<p>${t('保留草稿，下次可以接着写。放弃会删除这篇草稿。','Keep this draft to continue later. Discard removes the entire draft.')}</p>
        ${writer.pending&&hasWords(edit)?btn('rescue',icon('share')+t('另存当前文字为 TXT','Save current text as TXT'),'link'):''}
        <div class="actions">${btn('discard',t('放弃草稿','Discard draft'),'link')}${btn('keep',t('保留草稿','Keep draft'),'primary')}</div>`)
      return
    case 'rescue':return openParts({host,t,files:[{name:'spring-draft-'+edit.date+'.txt',text:[edit.date,edit.title,edit.body].join('\n')}]})
    case 'keep':return leaveEditor()
    case 'discard':return leaveEditor(true)
    case 'discard-ask':
      confirmBox(t('舍弃草稿？','Discard draft?'),t('这篇草稿会永久删除，已完成的手记不受影响。','This draft will be removed permanently. Saved entries are unaffected.'),'discard-draft',t('舍弃','Discard'))
      dialog.querySelector('[data-act=discard-draft]').dataset.id=id
      return
    case 'discard-draft':
      await store.removeDraft(drafts.find(d=>d.draftId===id))
      return refresh()
    case 'split':
      try{await saveChunks()}catch(error){
        modal(t('还有文字未保存','Some text is not saved'),`<p>${errorText(error)}</p>
        <div class="actions">${btn('split-export',t('导出剩余文字','Export remaining text'),'link')}${btn('split',t('重试','Retry'),'primary')}</div>`)
      }
      return
    case 'split-export':return openParts({host,t,files:[{name:'spring-draft-'+edit.date+'.txt',text:chunks.join('')}]})
    case 'save':case 'save-copy':return saveEntry(action==='save-copy')
    case 'date':return calendar()
    case 'pick':return picker.click()
    case 'art':return chooseArt()
    case 'remove':{
      const index=Number(button.dataset.index)
      return index<0?updateMedia(photos,''):updateMedia(photos.filter((_,i)=>i!==index))
    }
    case 'set-art':return updateMedia(photos,key)
    case 'stamps':return chooseStamps()
    case 'stamp':
      edit[pref]=edit[pref]===key?'':key
      $('.date-row').outerHTML=writingDate(edit,true)
      modified()
      return chooseStamps()
    case 'favorite':
      clearShare()
      remember(await store.patch(e.id,{favorite:!e.favorite}))
      render()
      return toast(e.favorite?t('已取消收藏','Removed from favorites'):t('已收藏','Added to favorites'))
    case 'delete':{
      const trashed=await store.patch(e.id,{deleted:Date.now()},e)
      remember(trashed)
      previous()
      return toast(t('已移入最近删除','Moved to trash'),trashed)
    }
    case 'undo':case 'restore':{
      const target=action==='undo'?undoEntry:e
      if(!target?.deleted)return
      remember(await store.patch(target.id,{deleted:0},target))
      if(action==='restore')previous()
      else if(view!=='edit')render()
      return toast(t('已恢复','Restored'))
    }
    case 'purge':return confirmBox(t('永久删除？','Delete forever?'),t('这篇手记、配图和相关草稿都将被清除，无法恢复。','This removes the entry, its image and any draft of it. This cannot be undone.'),'confirm-purge',t('永久删除','Delete forever'))
    case 'confirm-purge':
      if(await store.purge(e.id,e)){
        drafts=drafts.filter(d=>d.id!==e.id)
        records=records.filter(r=>r.id!==e.id)
        previous()
        toast(t('已永久删除','Deleted permanently'))
      }
      return
    case 'settings':return choosePreference('size')
    case 'hide':return shield()
    case 'shield':case 'cover':return choosePreference(action)
    case 'theme':return choosePreference('theme')
    case 'language':return choosePreference('lang')
    case 'set-pref':return setPreference(pref,key)
    case 'rename':
      modal(t('我的名字','My name'),`<input id="name" maxlength="24" autocomplete="off" aria-label="${t('姓名','Name')}" value="${esc(prefs.name)}"><div class="actions">${btn('rename-save',t('完成','Done'),'primary')}</div>`)
      return $('#name').focus()
    case 'rename-save':return setPreference('name',$('#name').value.trim())
    case 'export':return openBackup({store,host,t,toast,refresh:()=>refresh(),month:filters.month||'',lang:prefs.lang})
    case 'share':
      try {await shareEntry(host,e,prefs.lang)} catch(error) {toast(error.message)}
      return
  }
}

document.addEventListener('click',async event=>{
  const button=event.target.closest('button[data-act]')
  if(!button||working||processing)return
  notice.hidden=true
  working=true
  if(['save','save-copy','discard','keep','split'].includes(button.dataset.act))page.inert=true
  try {await act(button)}
  catch(error) {
    if(dialog.open)dialog.close()
    if(error.code==='CONFLICT'&&['delete','undo','restore','confirm-purge'].includes(button.dataset.act)){
      await refresh().catch(()=>{})
      return toast(t('这篇手记已在其他窗口变动，操作已取消。请核对最新内容。','This entry changed in another window. Action cancelled. Review the latest version.'))
    }
    toast(errorText(error))
  } finally {working=false;page.inert=false}
})
document.addEventListener('input',event=>{
  const {id,value}=event.target
  if(id==='day'&&checkDay(event.target)){
    if(calendarMonth!==value.slice(0,7)){
      calendarMonth=value.slice(0,7)
      syncGrid()
    }
    return
  }
  if(id==='question'&&filters.question&&value!==filters.question){
    filters.checked.clear()
    page.querySelectorAll('.match,.look-summary,.look-review,.more-link,.look-summary+p').forEach(node=>node.remove())
  }
  if(id==='query'){filters.query=value;shown=24;fillResults();return}
  if(view!=='edit'||!['body','title'].includes(id))return
  if(id==='body'&&byteCount(value)>32768){
    event.target.value=edit.body
    offerSplit(event.data||value)
    return
  }
  edit[id]=value
  modified()
})
document.addEventListener('change',event=>{
  const {id,value}=event.target
  if(view==='lookup'&&event.target.name==='entry'){
    if(event.target.checked)filters.checked.add(value)
    else filters.checked.delete(value)
  }
  if(id==='month'){
    filters.month=value
    shown=24
    render()
    queueMicrotask(()=>$('#month')?.focus({preventScroll:true}))
  }
  if(id==='file'){attach([...picker.files]);picker.value=''}
})
document.addEventListener('paste',event=>{
  if(view==='edit'&&!$('dialog[open]')&&event.clipboardData.files.length){
    event.preventDefault()
    attach([...event.clipboardData.files])
  }else if(event.target.id==='body'){
    const body=event.target
    const value=event.clipboardData.getData('text/plain')
    if(byteCount(body.value.slice(0,body.selectionStart)+value+body.value.slice(body.selectionEnd))>32768){
      event.preventDefault()
      offerSplit(value)
    }
  }
})
document.addEventListener('dragover',event=>{
  if(event.dataTransfer.types.includes('Files')){
    event.preventDefault()
    if(view==='edit'&&!dialog.open)page.classList.add('drag')
  }
})
document.addEventListener('dragleave',event=>{if(!event.relatedTarget)page.classList.remove('drag')})
document.addEventListener('drop',event=>{
  page.classList.remove('drag')
  if(event.dataTransfer.files.length){
    event.preventDefault()
    if(!$('dialog[open]'))attach([...event.dataTransfer.files])
  }
})
document.addEventListener('keydown',event=>{
  if(event.isComposing||$('dialog[open]:not(#sheet)'))return
  if((event.metaKey||event.ctrlKey)&&event.shiftKey&&event.code==='Period'){
    event.preventDefault()
    return shield()
  }
  if(dialog.open){
    if(event.key==='Enter'&&event.target.id==='day'){
      event.preventDefault()
      return $('.calendar-actions .primary').click()
    }
    if(event.target.matches('.dialog-calendar .day')){
      const offset={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[event.key]
      if(offset&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
        event.preventDefault()
        const date=new Date(event.target.dataset.key)
        date.setUTCDate(date.getUTCDate()+offset)
        if(date.getUTCFullYear()<1||date.getUTCFullYear()>9999)return
        const field=$('#day')
        field.value=date.toISOString().slice(0,10)
        field.dispatchEvent(new Event('input',{bubbles:true}))
        $('.dialog-calendar [data-key="'+field.value+'"]')?.focus()
        return
      }
    }
    if(event.key==='Enter'&&event.target.id==='name')$('[data-act="rename-save"]').click()
    return
  }
  if(event.key==='Enter'&&event.target.id==='question')return $('[data-act="find"]').click()
  if(event.key==='Escape'&&$('header [data-act="back"]'))$('header [data-act="back"]').click()
  if(!event.metaKey&&!event.ctrlKey)return
  const key=event.key.toLowerCase()
  if(view==='edit'&&(key==='s'||key==='enter')){
    event.preventDefault()
    $('[data-act="save"]').click()
  } else if(key==='f'&&['home','me','lookup'].includes(view)){
    event.preventDefault()
    if(view!=='lookup')change('lookup')
    $('#question').focus()
  } else if(key==='f'&&['entries','album','trash','favorites'].includes(view)){
    event.preventDefault()
    if(!$('#query'))$('[data-act="search"]').click()
    $('#query')?.focus()
  }
})
function flush(){
  if(writer?.pending)writer.flush().catch(error=>saveState('failed',error))
}
window.addEventListener('pagehide',flush)
window.addEventListener('beforeunload',event=>{
  if(writer?.pending||processing){
    flush()
    event.preventDefault()
    event.returnValue=true
  }
})
function syncWindow(){
  if(!store||!$('#book').dataset.view||working||processing||document.hidden||view==='edit'||$('dialog[open]'))return
  refresh(true).catch(error=>toast(errorText(error)))
}
window.addEventListener('focus',syncWindow)
$('#curtain').addEventListener('close',syncWindow)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(prefs.shield==='on')shield()
    else flush()
  }else syncWindow()
})

async function start() {
  try {
    if(!host){
      const color=matchMedia('(prefers-color-scheme: dark)')
      const apply=()=>{document.documentElement.dataset.coveTheme=color.matches?'dark':'light'}
      apply()
      color.addEventListener('change',apply)
    }
    if(host) {
      await host.ready
      const surface=ctx=>{document.documentElement.dataset.surface=ctx.surface}
      surface(host.ui.getContext())
      host.ui.onContextChange(surface)
    } else if(location.protocol!=='file:' && window.parent!==window)throw new Error('Host unavailable')
    store=createStore(host?.sql)
    await store.init()
    const recovery=host?null:await recoverDrafts(store)
    await refresh()
    setupSharing(host,store,prefs.lang)
    if(recovery?.missingPhotos)toast(t('已找回草稿文字，部分原照片无法确认，请重新添加。','Draft text recovered. Some original photos could not be verified. Please add them again.'))
    else if(recovery?.failed)toast(t('中断的草稿仍待恢复。请检查空间，重新打开。','Pending draft recovery. Check storage and reopen.'))
    else if(recovery?.recovered)toast(t('已找回中断的草稿','Interrupted drafts recovered'))
  } catch {
    page.innerHTML=empty('book',t('手记未能加载。请重新打开应用。','Could not load the journal. Reopen the app.'))
  }
}
start()
