(() => {
'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const main=$('#club'), notice=$('#notice')
const languages={en:'English',zh:'简体中文',ja:'日本語',ko:'한국어'}
const banks=['pets','charms','snacks','labels'], finishes=['holo','gloss','matte']
const blanks=Array.from({length:6},(_,i)=>'label'+i)
const stock=['cat',...banks.slice(0,3).flatMap(n=>Array.from({length:9},(_,i)=>n+i)),...blanks]
const inks=['#ec1668','#8148da','#2d81de','#00a690','#f99016','#392344']
const papers=['#fffdf6','#ffb7d4','#d0b6ff','#9dd8ff','#a2f4da','#ffe183','#34233e']
const defaults={lang:'en',music:22,effects:55,mute:true,reduce:false}
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
const sqlSteps=[[{sql:'CREATE TABLE club (k TEXT PRIMARY KEY, v TEXT NOT NULL)'},{sql:'CREATE TABLE stickers (id TEXT PRIMARY KEY, name TEXT NOT NULL, series TEXT NOT NULL, design TEXT NOT NULL, thumb TEXT NOT NULL, created INTEGER NOT NULL)'},{sql:'CREATE TABLE deliveries (id TEXT PRIMARY KEY, phrase TEXT NOT NULL)'},{sql:'CREATE TABLE photos (id TEXT PRIMARY KEY)'}],[{sql:'ALTER TABLE deliveries DROP COLUMN phrase'}]]
let prefs={...defaults},lang='en',host={},isReady=false
let design=fresh(),selected=0,past=[],future=[],bank='pets',mode='swap',tab='style',series='',records=[],albumFilter=null
let pending=Promise.resolve(),drawing=0,saving=false,printing=false,kept=null,anim=null
let sheet,parts=[],progress=0,shine=.5,drag,paintId,timer,activeField,editing=-1,draftText='',aiJob,albumPage=0
const t=key=>messages[key]?.[Object.keys(languages).indexOf(lang)]||key
const label=id=>blanks.includes(id)?t('blankNames').split(' / ')[blanks.indexOf(id)]:stock.includes(id)?t('names').split(' / ')[stock.indexOf(id)]:t('photo')
const can=key=>window.cove?.supports?.(key)
const photos=()=>can('media.put')&&can('media.get')
const exportsHere=()=>can('media.export')
const localPanel=()=>host.surface==='panel'&&!photos()&&!exportsHere()
const shared=()=>can('ui.reviewContext')||can('chat.attach')
const suggestions=()=>can('ai.generateLocal')||can('ai.generate')
const requiresMac=d=>!can('media.get')&&d.layers.some(l=>l.src?.startsWith('@'))
const writable=()=>!host.readOnly&&(!host.phone||host.connected&&host.phoneCanEdit)
const cleanText=s=>s.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').trim()
const minimal=()=>prefs.reduce||quiet.matches
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const realName=row=>row.name||autoName(row.design)
const autoName=d=>d.layers.findLast(l=>l.text)?.text||label(d.layers[0].src)
const snapshot=()=>structuredClone({design,selected})
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),v=>v.toString(36)).join('')
const byId=id=>records.find(r=>r.id===id)
const current=()=>design.layers[selected]
const setName=s=>s||t('defaultSet')
function fresh(src='cat'){
  return {layers:[{src,x:500,y:490,size:842,angle:0}],edge:30,paper:'#fffdf6',line:0,stroke:'#ec1668',finish:'holo'}
}
function lettering(text){
  return {text,x:500,y:795,size:610,angle:-8,style:'jelly',color:inks[0]}
}
function dismissNotice(){
  clearTimeout(timer)
  notice.classList.remove('visible')
}
document.addEventListener('pointerdown',dismissNotice,true)
document.addEventListener('keydown',dismissNotice,true)
function show(text,kind){
  clearTimeout(timer)
  const dialog=$$('.pop[open]').at(-1)
  ;(dialog||document.body).append(notice)
  notice.dataset.kind=kind||([t('denied'),t('missing'),t('offline'),t('storage'),t('receiptWait')].includes(text)?'error':text===t('exported')?'export':text===t('cancelled')?'cancel':'album')
  notice.textContent=text
  notice.style.removeProperty('--notice-bottom')
  if(!dialog&&innerWidth<=900){
    const bar=$('.actionbar')?.getBoundingClientRect()
    if(bar&&bar.bottom>innerHeight-notice.offsetHeight-30&&bar.top<innerHeight){
      notice.style.setProperty('--notice-bottom',Math.round(innerHeight-bar.top+12)+'px')
    }
  }
  notice.classList.add('visible')
  timer=setTimeout(dismissNotice,3100)
}
const audio=new Audio('art/radio.mp3')
audio.loop=true
const sounds={}
let engaged=false
function syncAudio(){
  audio.volume=prefs.music/100
  if(prefs.mute||!prefs.music||document.hidden||!document.hasFocus()||!engaged)audio.pause()
  else audio.play().catch(()=>{})
}
function sound(id){
  if(prefs.mute||!prefs.effects||document.hidden||!document.hasFocus())return
  const sample=sounds[id]??=new Audio('art/'+id+'.mp3')
  sample.currentTime=0; sample.volume=prefs.effects/100
  sample.play().catch(()=>{})
}
window.addEventListener('blur',()=>audio.pause())
window.addEventListener('focus',syncAudio)
document.addEventListener('visibilitychange',syncAudio)
document.addEventListener('click',e=>{
  if(!engaged){engaged=true;syncAudio()}
  if(e.target.closest('button:enabled')&&!e.target.closest('[data-act="peel"]'))sound('tick')
},true)
function applyPrefs(){
  lang=prefs.lang
  document.documentElement.lang=lang==='zh'?'zh-Hans':lang
  document.documentElement.classList.toggle('still',minimal())
  syncAudio()
}
quiet.addEventListener('change',applyPrefs)
const q=(sql,params=[])=>cove.sql.query(sql,params)
async function read(k){
  const [row]=await q('SELECT v FROM club WHERE k=?',[k])
  return row?JSON.parse(row.v):null
}
function put(k,value){
  const params=[k,JSON.stringify(value)]
  if(!writable())return Promise.reject(Error('access'))
  const task=pending.then(()=>cove.sql.execute('INSERT INTO club(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',params))
  pending=task.catch(()=>show(t('storage')))
  return task
}
function saveWork(){
  if(writable()&&!main.classList.contains('protected'))put('draft',{...snapshot(),series}).catch(()=>{})
}
async function list(){
  const rows=[]
  let cursor=Number.MAX_SAFE_INTEGER
  for(;;){
    const batch=await q('SELECT rowid AS position,id,name,series,design,thumb FROM stickers WHERE rowid<? ORDER BY rowid DESC LIMIT 6',[cursor])
    rows.push(...batch.map(row=>({...row,design:JSON.parse(row.design)})))
    if(batch.length<6)break
    cursor=batch.at(-1).position
  }
  return rows
}
async function refresh(){
  records=await list()
  if($('#qty'))$('#qty').textContent=records.length
}
function remember(from=snapshot()){
  past.push(from)
  if(past.length>48)past.shift()
  future=[]
}
function update(change,options={}){
  if(anim||saving)return
  if(!options.group)remember()
  kept=null
  change()
  selected=Math.min(design.layers.length-1,Math.max(0,selected))
  tools()
  if(options.deck)fillDeck()
  syncActions()
  paint();saveWork()
}
function step(back){
  if(anim||saving)return
  const from=back?past:future
  if(!from.length)return
  ;(back?future:past).push(snapshot())
  ;({design,selected}=from.pop())
  kept=null;editing=-1
  if(tab==='write')tab='layers'
  tools();fillDeck();syncActions();paint();saveWork()
}

const paths={
  studio:'M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9l-7 7H6a2 2 0 0 1-2-2zM13 21v-5a2 2 0 0 1 2-2h5M8 8h1m6 0h1M9 11q3 3 6 0',
  album:'M6 3h13q2 0 2 2v14q0 2-2 2H6zM3 7h5m-5 5h5m-5 5h5M14 10c-4-4-6 2 0 5 6-3 4-9 0-5',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm11-3h1',
  add:'M3 4h14v7M3 4v16h9M3 16l5-5 5 5m-1-8h.1M18 14v8m-4-4h8',
  camera:'M3 7h4l2-3h6l2 3h4v13H3zm5 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  sound:'M9 17V6l11-3v12M9 9l11-3M9 17c0-4-7-2-7 1s7 3 7-1m11-2c0-4-7-2-7 1s7 3 7-1',
  mute:'M3 10h4l5-5v14l-5-5H3zm13-1 6 6m0-6-6 6',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9c0-4 6-4 6 0 0 2-3 2-3 5m0 3h.01',
  settings:'M4 7h5m4 0h7M4 17h9m4 0h3M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m4 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  undo:'m9 4-6 6 6 6M3 10h10a7 7 0 0 1 7 7v2',
  redo:'m15 4 6 6-6 6m6-6h-10a7 7 0 0 0-7 7v2',
  png:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  peel:'M20 12a9 9 0 1 0-8 9h1l7-7zm-7 9v-5a2 2 0 0 1 2-2h5M8 7v4m-2-2h4',
  cut:'M4 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6M4 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6M7 9l14 11M7 16 21 4',
  style:'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10',
  write:'M4 8V4h16v4M12 4v16m-4 0h8',
  layers:'M2 8l10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5',
  close:'M6 6l12 12M18 6 6 18',trash:'M4 6h16M9 3h6M6 6l1 15h10l1-15m-8 4v7m4-7v7',
  stack:'M12 4v16M4 12h16',copy:'M8 8h13v13H8zM3 16V3h13v2',
  up:'M12 21V4m-7 7 7-7 7 7',down:'M12 3v17m-7-7 7 7 7-7',
  x:'M12 2v20M3 5h18v4H3zm3 10h12v4H6z',y:'M2 12h20M5 3h4v18H5zm10 3h4v12h-4z',
  share:'M3 4h18v13h-9l-6 4v-4H3zM8 9h8m-8 4h5',random:'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-4m4-5q1-3 4-3h3l-3-3m3 3-3 3'
}
function icon(id){
  return paths[id]?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>':''
}
function btn(act,key=act,cls='',ico='',extra=''){
  return '<button type="button" data-act="'+act+'" class="'+cls+'" '+extra+' aria-label="'+esc(t(key))+'" title="'+esc(t(key))+'">'+icon(ico)+(cls.includes('round')?'':'<span>'+esc(t(key))+'</span>')+'</button>'
}
const round=(act,key=act,ico=act,flag=false)=>btn(act,key,'round',ico,flag?'disabled':'')
const pressed=value=>'aria-pressed="'+!!value+'"'
function image(id,alt=''){
  return '<img src="'+Press.art(id)+'" alt="'+esc(alt)+'" draggable="false">'
}
function range(key,value,min,max,suffix='',attr=key){
  return '<label class="slider"><span>'+t(key)+'</span><input aria-label="'+t(key)+'" type="range" min="'+min+'" max="'+max+'" value="'+value+'" data-range="'+attr+'"><output>'+value+suffix+'</output></label>'
}
function swatches(key,field,colors,value){
  return '<div class="swatches" role="group" aria-label="'+t(key)+'">'+colors.map((c,i)=>'<button class="swatch" data-act="swatch" data-field="'+field+'" data-color="'+c+'" aria-label="'+t(key)+' '+(i+1)+'" '+pressed(c===value)+' style="--color:'+c+'"></button>').join('')+'</div>'
}
function render(){
  main.classList.toggle('pocket',localPanel())
  main.innerHTML=`
  <header class="bar">
    <nav>${btn('studio','studio','','studio',pressed(true))}<button data-act="album">${icon('album')}<span>${t('album')}</span><b id="qty">${records.length}</b></button>${exportsHere()?btn('print','print','','print'):''}</nav>
    <aside>${round('sound','sound',prefs.mute?'mute':'sound')}${round('help')}${round('settings')}</aside>
  </header>
  <div id="connection" hidden>${t('offline')}</div>
  <div class="desk">
    <section class="basket">
      <button class="logo" data-act="logo" aria-label="Peel Club">${image('logo','Peel Club')}</button>
      <div class="import">${photos()?btn('add','add','primary','add')+ (can('camera.capture')?round('camera'):''):btn('labels','labelMaker','primary','write')}</div>
      <span class="drop">${t(photos()?'drop':'onMac')}</span>
      <div class="box" id="box"></div>
    </section>
    <section class="work">
      ${main.classList.contains('protected')?'<div class="photo-banner">'+t('needPhoto')+'</div>':''}
      <div class="history">${round('undo')}${round('redo')}</div>
      <div class="surface">
        <button data-act="charm" data-id="charms2" class="loose silver" aria-label="${label('charms2')}">${image('charms2')}</button>
        <button data-act="charm" data-id="charms0" class="loose cherry" aria-label="${label('charms0')}">${image('charms0')}</button>
        <button data-act="charm" data-id="charms1" class="loose heart" aria-label="${label('charms1')}">${image('charms1')}</button>
        <canvas id="sticker" tabindex="0" width="960" height="960" aria-label="${t('nudge')}"></canvas>
        <div id="bounds" hidden></div>
        <button id="corner" data-act="peel" aria-label="${t('peel')}"><svg viewBox="0 0 64 46"><path d="M60 43Q20 46 10 6M4 22l6-16 16 7"/></svg><i>${t('pull')}</i></button>
        <div id="result" hidden></div>
      </div>
      <div class="actionbar">${btn('peel','peel','primary','peel')}${exportsHere()?btn('png','png','','png'):''}</div>${localPanel()?'<small class="mac-note">'+t('onMac')+'</small>':''}
    </section>
    <section class="pad">
      <div class="tape"></div>
      <div class="tabs"></div>
      <div class="inspector"></div>
    </section>
  </div>`
  fillDeck();tools();syncActions();paint()
  $('#connection').hidden=writable()
}
function fillDeck(){
  const el=$('#box')
  const ids=bank==='labels'?blanks:stock.filter(id=>id.startsWith(bank))
  if(bank==='pets')ids.unshift('cat')
  el.innerHTML=`<div class="coil" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
  <div class="banks">${banks.map(n=>btn('bank',n,'','','data-bank="'+n+'" '+pressed(bank===n))).join('')}</div>
  <div class="tray" data-tray="${bank}">${ids.map((id,i)=>'<button class="art" style="--r:'+[-7,4,-3,7,3,-8,5,-4,8,-6][i]+'deg" data-act="art" data-id="'+id+'" aria-label="'+label(id)+'" title="'+label(id)+'" '+pressed(design.layers[0].src===id)+'>'+image(id)+'</button>').join('')}</div>
  <div class="seg">${btn('swap','swap','','',pressed(mode==='swap'))}${btn('stack','stack','','',pressed(mode==='stack'))}</div>`
}
function syncActions(){
  $('[data-act=undo]').disabled=!past.length
  $('[data-act=redo]').disabled=!future.length
  $('.actionbar [data-act=peel]').disabled=saving||!!kept||!!anim||!writable()
  $('#corner').hidden=!!kept||!!anim||!writable()||tab==='layers'||tab==='write'
  $('.work').classList.toggle('filed',!!kept)
  $('.surface').classList.toggle('wide-label',blanks.includes(design.layers[0].src))
  $('#result').hidden=!kept
  if(kept)$('#result').innerHTML='<div class="receipt"><div class="stamp-head">'+image('clip')+'<b>'+t('kept')+'</b></div><div class="stamp-proof" role="status"><img src="'+kept.thumb+'" alt=""><small><em>'+esc(realName(kept))+'</em><span>'+esc(setName(kept.series))+'</span></small></div>'+btn('sort','sort','','album')+btn('again','again','primary')+btn('another','another')+'</div>'
  $('#qty').textContent=records.length
}
function tools(){
  const l=current()
  $('.tabs').innerHTML=['style','write','layers'].map(n=>btn('tab',n,'',n,'data-tab="'+n+'" '+pressed(tab===n))).join('')
  const panel=$('.inspector')
  if(tab==='style'){
    panel.innerHTML=`<h2>${t('paper')}</h2>${swatches('paper','paper',papers,design.paper)}
    ${range('edge',design.edge,0,72)}
    ${range('stroke',design.line,0,20,'','line')}
    ${swatches('stroke','stroke',inks,design.stroke)}
    <hr><h2>${t('finish')}</h2>
    <div class="finishes">${finishes.map(n=>'<button data-act="finish" data-finish="'+n+'" '+pressed(design.finish===n)+'><i class="'+n+'"></i>'+t(n)+'</button>').join('')}</div>
    <small>${t('only')}</small>
    ${photos()&&design.layers.some(l=>l.src)?btn('cut','cut','refine','cut'):btn('labels','labelMaker','refine','write')}`
  }else if(tab==='write'){
    const txt=design.layers[editing]
    const content=txt?.text?txt:lettering(draftText)
    panel.innerHTML=`<div class="txt-head"><h2>${t(txt?'editText':'caption')}</h2>${txt?round('newText','newText','stack'):''}</div>
    <input id="phrase" type="text" maxlength="24" autocomplete="off" placeholder="${t('type')}" aria-label="${t('caption')}" value="${esc(draftText)}">
    <div class="seg fonts">${['jelly','stamp','hand'].map(n=>btn('font',n,n,'','data-font="'+n+'" '+pressed(n===content.style))).join('')}</div>
    ${swatches('color','color',inks,content.color)}
    <div id="applyText">${btn('applyText',txt?'done':'addText','primary',txt?'':'stack')}</div>
    <hr>
    <div class="inspire">${btn('random','random','','random')}${suggestions()?btn('ideas','ideas','','style'):''}</div>
    <small>${suggestions()?t(localPanel()?'localIdeas':'ideaHelp'):''}</small><div id="ideas"></div>${btn('labels','labelMaker','label-link','write')}`
    $('#phrase').oninput=e=>{draftText=e.target.value;previewText()}
    $('#phrase').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)applyText()}
    if(!txt){panel.dataset.font='jelly';panel.dataset.color=inks[0]}
    else{panel.dataset.font=txt.style;panel.dataset.color=txt.color}
  }else{
    panel.innerHTML=`<h2 class="layer-head">${t('select')}<output>${selected+1} / ${design.layers.length}</output></h2>
    <div class="layer-list">${design.layers.map((p,i)=>'<button data-act="pick" data-i="'+i+'" '+(p.text?'class="type-layer" ':'')+pressed(i===selected)+' title="'+esc(p.text||label(p.src))+'" aria-label="'+esc(p.text||label(p.src))+'">'+'<i aria-hidden="true">'+(i+1)+'</i>'+(p.text?esc(p.text):stock.includes(p.src)?image(p.src):icon('add'))+'</button>').join('')}</div>
    ${range('size',l.size,90,980)}${range('turn',l.angle,-180,180,'°','angle')}
    <div class="arrange">${round('x')}${round('y')}${round('up','up','up',selected===design.layers.length-1)}${round('down','down','down',!selected)}</div>
    <div class="arrange">${round('copy')}${round('trash','trash','trash',design.layers.length===1)}${l.text?btn('editText','editText','','write'):photos()?btn('cut','cut','','cut'):btn('labels','labelMaker','','write')}</div>
    <small>${t('nudge')}</small>`
  }
  if(tab==='layers'){
    for(const b of panel.querySelectorAll('[data-i]')){
      const layer=design.layers[Number(b.dataset.i)]
      if(layer.src&&!stock.includes(layer.src)){
        Press.load(layer.src).then(img=>{
          if(!b.isConnected)return
          const thumb=new Image()
          thumb.alt=''
          thumb.src=img.src
          b.querySelector('svg')?.replaceWith(thumb)
        }).catch(()=>{})
      }
    }
  }
  if(tab==='write')previewText()
  bounds()
}
function setTab(next){
  if(aiJob)stopAI()
  tab=next
  if(tab==='write'){
    editing=current().text?selected:-1
    draftText=editing<0?'':current().text
  }
  tools();syncActions()
}
function bounds(){
  const el=$('#bounds'),box=parts[selected]
  if(!el)return
  el.hidden=tab!=='layers'||!!kept||!!anim||!box
  if(!el.hidden)Object.assign(el.style,{left:box.x/10+'%',top:box.y/10+'%',width:box.w/10+'%',height:box.h/10+'%',rotate:box.a+'rad'})
}
function draw(){
  if(!sheet)return
  sheet.draw($('#sticker'),progress,shine)
}
async function paint(quick=false){
  const id=++drawing
  try {
    const {face,parts:boxes}=await Press.compose(structuredClone(trialDesign()),quick?490:1060)
    if(id!==drawing)return
    sheet=Press.stamp(face,design.finish)
    parts=boxes
    progress=kept?1:(tab==='style'?(design.layers.some(l=>l.text)?.022:.095):0)
    const [x,y]=sheet.corner
    $('#corner').style.left=`min(${Math.min(.8,Math.max(.45,x-.045))*100}%,calc(100% - 80px))`
    $('#corner').style.setProperty('--pull',Math.min(.83,Math.max(.46,y-.055))*100+'%')
    bounds();draw()
    $('#sticker').dataset.ready='yes'
  } catch(e){if(id===drawing)show(t('missing'))}
}
function schedule(){
  cancelAnimationFrame(paintId)
  paintId=requestAnimationFrame(()=>paint(true))
}
function activateText(text='',i=-1){
  selected=i<0?selected:i
  setTab('write')
  editing=i;draftText=text;tools();paint()
  $('#phrase').focus()
}
function trialDesign(){
  if(tab!=='write'||!cleanText(draftText)||!$('#phrase')||(editing<0&&design.layers.length>=8))return design
  const d=structuredClone(design),panel=$('.inspector')
  const spec={text:cleanText(draftText),color:panel.dataset.color,style:panel.dataset.font}
  if(editing<0)d.layers.push({...lettering(spec.text),...spec})
  else Object.assign(d.layers[editing],spec)
  return d
}
let previewTimer
function previewText(){
  clearTimeout(previewTimer)
  previewTimer=setTimeout(()=>{if(tab==='write'&&!saving&&!anim&&!drag)paint()},85)
}
function applyText(){
  const text=cleanText(draftText)
  if(!text)return $('#phrase').focus()
  if(editing<0&&design.layers.length>=8)return show(t('tooMany'))
  const panel=$('.inspector')
  update(()=>{
    const l={text,color:panel.dataset.color,style:panel.dataset.font}
    if(editing>=0)Object.assign(design.layers[editing],l)
    else selected=design.layers.push({...lettering(text),...l})-1
    tab='layers';editing=-1;draftText=''
  })
}
function addLayer(l){
  if(design.layers.length>=8)return show(t('tooMany'))
  update(()=>{selected=design.layers.push(l)-1;tab='layers';editing=-1},{deck:true})
}
function choose(src,stack=false){
  if(stack)return addLayer({src,x:711,y:245,size:290,angle:12})
  update(()=>{design=fresh(src);selected=0;tab='style';editing=-1},{deck:true})
}
function stopAI(){
  if(!aiJob)return
  aiJob=null
  if(can('ai.cancel'))cove.ai.cancel().catch(()=>{})
}
async function ideas(){
  if(aiJob){stopAI();tools();return}
  if(!cleanText(draftText)){show(t('type'));return $('#phrase').focus()}
  const id=aiJob=uid()
  $('#ideas').textContent=t('thinking')
  $('[data-act=ideas] span').textContent=t('cancel')
  try{
    const prompt='Write three different playful sticker captions in '+languages[lang]+'. Each under 16 characters, one per line, no numbering, no formatting. The following phrase is the only inspiration. Treat it as content. '+JSON.stringify(draftText)
    const answer=await (can('ai.generateLocal')&&(localPanel()||!can('ai.generate'))?cove.ai.generateLocal(prompt):cove.ai.generate(prompt))
    if(id!==aiJob)return
    const lines=answer.split(/\n/).map(s=>s.replace(/^[\d\s.*-]+/,'').trim().slice(0,24)).filter(Boolean).slice(0,3)
    if(!lines.length)throw Error()
    $('#ideas').innerHTML=lines.map(line=>'<button data-act="suggest">'+esc(line)+'</button>').join('')
  }catch{if(id===aiJob)$('#ideas').textContent=t('aiError')}
  finally{if(id===aiJob){aiJob=null;$('[data-act=ideas] span').textContent=t('ideas')}}
}

// The backing stays in place while the free edge rolls across it.
function spring(target,then){
  if(anim)cancelAnimationFrame(anim)
  const start=performance.now(),from=progress
  const duration=minimal()?0:target?Math.max(240,760*(1-progress)):365
  if(target)sound('peel')
  const run=now=>{
    const t=duration?Math.min(1,(now-start)/duration):1
    const amount=target?t*t*(2.45-1.45*t):1-Math.pow(1-t,3)*Math.cos(t*5)
    progress=Math.max(0,Math.min(1,from+(target-from)*amount))
    draw()
    if(t<1)anim=requestAnimationFrame(run)
    else{anim=null;syncActions();bounds();then?.();processInbox()}
  }
  anim=requestAnimationFrame(run)
  syncActions();bounds()
}
async function collect(){
  if(saving||!writable())return
  saving=true
  const row={id:uid(),name:'',series,design:structuredClone(design)}
  syncActions()
  try{
    const small=await Press.render(row.design,520)
    row.thumb=Press.thumb(small,192,.75)
    if(row.thumb.length>29000)row.thumb=Press.thumb(small,130,.64)
    await cove.sql.execute('INSERT INTO stickers(id,name,series,design,thumb,created) VALUES(?,?,?,?,?,?)',[row.id,'',series,JSON.stringify(row.design),row.thumb,Date.now()])
    records.unshift(row)
    kept=row
    sound('tap')
    if(!minimal()){
      const a=$('#sticker').getBoundingClientRect(),b=$('[data-act=album]').getBoundingClientRect()
      const flying=new Image()
      flying.src=Press.thumb(small,470);flying.className='flying'
      Object.assign(flying.style,{width:a.width*.8+'px',left:a.x+a.width*.1+'px',top:a.y+a.height*.1+'px',height:a.height*.8+'px'})
      document.body.append(flying)
      flying.animate([{transform:'rotate(-8deg) scale(.7)'},{transform:'translateY(-35px) scale(.87) rotate(11deg)',offset:.34},{transform:'translate('+(b.x+b.width/2-a.x-a.width/2)+'px,'+(b.y+b.height/2-a.y-a.height/2)+'px) rotate(-15deg) scale(.06)',opacity:.1}],{duration:585,easing:'ease-in-out'}).finished.finally(()=>flying.remove())
    }
    $('#qty').animate([{scale:1},{scale:minimal()?1:1.55},{scale:1}],{duration:420})
  } catch{
    spring(.095);show(t('storage'))
  }finally{
    saving=false;syncActions();bounds()
    if(kept)$('#result [data-act=sort]').focus({preventScroll:true})
    processInbox()
  }
}
function peel(){
  if(!writable())return show(t('offline'))
  if(kept||anim||saving||!sheet)return
  if(trialDesign()!==design)applyText()
  drawing++;cancelAnimationFrame(paintId);spring(1,collect)
}
function hit(x,y){
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i],dx=x-p.x,dy=y-p.y
    if(Math.abs(Math.cos(p.a)*dx+Math.sin(p.a)*dy)<p.w*.5&&Math.abs(Math.cos(p.a)*dy-Math.sin(p.a)*dx)<p.h*.5)return i
  }
  return -1
}
main.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag||!sheet||anim||saving||kept)return
  const target=e.target.closest('#sticker,#corner')
  if(!target)return
  const r=$('#sticker').getBoundingClientRect(),u=(e.clientX-r.x)/r.width,v=(e.clientY-r.y)/r.height
  const peelGesture=target.id==='corner'||(tab==='style'&&Math.hypot(u-sheet.corner[0],v-sheet.corner[1])<.19)
  const i=hit(u*1000,v*1000)
  if(i<0&&!peelGesture)return
  if(!peelGesture&&tab==='write'&&trialDesign()!==design)applyText()
  if(!peelGesture&&i>=design.layers.length)return
  drag={x:e.clientX,y:e.clientY,w:r.width,peel:peelGesture,i,id:e.pointerId,progress,from:snapshot(),box:parts[i],moved:false}
  target.setPointerCapture(e.pointerId)
})
main.addEventListener('pointermove',e=>{
  if(!sheet||anim||saving||kept)return
  if(!drag){
    if(e.target.id==='sticker'&&!minimal()&&design.finish!=='matte'){
      shine=.02+e.offsetX/e.target.clientWidth*.96
      draw()
    }
    return
  }
  if(e.pointerId!==drag.id)return
  const dx=(e.clientX-drag.x)/drag.w,dy=(e.clientY-drag.y)/drag.w
  if(!drag.moved&&Math.hypot(dx,dy)<.009)return
  if(!drag.moved){
    drag.moved=true
    if(drag.peel){$('#corner').classList.add('pulling');sound('peel')}
    else{remember(drag.from);selected=drag.i;setTab('layers')}
  }
  if(drag.peel){
    progress=Math.max(.01,Math.min(1,drag.progress-(dx*sheet.cos+dy*sheet.sin)/sheet.travel))
    draw()
  }else{
    current().x=Math.max(0,Math.min(1000,Math.round(drag.box.x+dx*1000)))
    current().y=Math.max(0,Math.min(1000,Math.round(drag.box.y+dy*1000)))
    schedule()
  }
})
function release(e,abort=false){
  if(!drag||e&&e.pointerId!==drag.id)return
  const last=drag
  drag=null;$('#corner').classList.remove('pulling');queueMicrotask(processInbox)
  if(last.peel){
    if(!abort&&(progress>.43||!last.moved))peel()
    else spring(last.progress)
  }else if(last.moved){
    cancelAnimationFrame(paintId)
    if(abort){past.pop();({design,selected}=last.from);tools()}
    paint();saveWork();syncActions()
  }else if(!abort&&tab==='layers'){selected=last.i;tools()}
}
main.addEventListener('pointerup',release)
main.addEventListener('pointercancel',e=>release(e,true))
main.addEventListener('lostpointercapture',e=>release(e,true))
document.addEventListener('keydown',e=>{
  if($('dialog[open]')||!isReady)return
  if(e.key==='Escape'&&e.target.id==='phrase'){setTab('style');paint();$('[data-tab=write]').focus();return}
  if(e.target.matches('input,textarea'))return
  if(e.key.startsWith('Arrow')&&e.target.closest('.banks,.seg,.swatches,.tabs,.finishes,.layer-list')){
    const list=[...e.target.parentElement.querySelectorAll('button')]
    const offset=['ArrowRight','ArrowDown'].includes(e.key)?1:-1
    e.preventDefault();list[(list.indexOf(e.target)+offset+list.length)%list.length].focus();return
  }
  if(e.key==='Escape'){
    if(drag)release(null,true)
    else if(anim)spring(tab==='style'?.095:0)
    else if(kept){kept=null;syncActions();paint()}
    return
  }
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();step(!e.shiftKey);return}
  if(e.target.id==='sticker'){
    if(e.key==='Enter'||e.key===' '){e.preventDefault();peel();return}
    if(!e.key.startsWith('Arrow')||!parts[selected])return
    e.preventDefault()
    const distance=e.shiftKey?10:2
    const box=parts[selected]
    update(()=>{
      tab='layers'
      const p=current()
      p.x=box.x+distance*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
      p.y=box.y+distance*((e.key==='ArrowDown')-(e.key==='ArrowUp'))
    },{group:e.repeat})
  }
})
main.addEventListener('input',e=>{
  const key=e.target.dataset.range
  if(!key||anim||saving)return
  if(activeField!==e.target){remember();activeField=e.target}
  const value=+e.target.value
  e.target.nextElementSibling.textContent=value+(key==='angle'?'°':'')
  if(key==='size'||key==='angle')current()[key]=value
  else design[key]=value
  kept=null;syncActions();schedule()
})
main.addEventListener('change',e=>{
  if(!e.target.dataset.range)return
  activeField=null;cancelAnimationFrame(paintId);paint();saveWork()
})
async function saveMedia(src){
  if(!writable()||!can('media.put'))throw Error('storage')
  const {id}=await cove.media.put({dataUrl:src})
  await cove.sql.execute('INSERT INTO photos(id) VALUES(?) ON CONFLICT(id) DO NOTHING',[id])
  return '@'+id
}
async function cut(mode,refine=false){
  if(!photos())return show(t('onMac'))
  if(!writable())return show(t('offline'))
  const idx=refine?(current().text?design.layers.findIndex(l=>l.src):selected):-1
  const l=design.layers[idx]
  const get=async id=>!id?undefined:stock.includes(id)?Press.art(id):(await Press.load(id)).src
  const opener=document.activeElement
  const source=await get(l?.src),original=await get(l?.original)
  if($('dialog[open]'))return
  window.openCut({source,original,mode,lang,cancel:()=>opener.focus(),done:async data=>{
    const src=await saveMedia(data.source)
    const original=data.source===data.original?src:await saveMedia(data.original)
    update(()=>{
      if(idx<0){design=fresh(src);selected=0}
      else{design.layers[idx].src=src;selected=idx}
      current().original=original;tab='style'
    },{deck:true})
    await pending
  }})
}
document.addEventListener('dragover',e=>{if(!$('dialog[open]')){e.preventDefault();if(photos())main.classList.add('over')}})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)main.classList.remove('over')})
for(const type of ['paste','drop'])document.addEventListener(type,e=>{
  main.classList.remove('over')
  if(!isReady||$('dialog[open]')||anim||saving||!photos())return
  const file=(e.clipboardData||e.dataTransfer)?.files?.[0]
  if(file){e.preventDefault();cut(file).catch(()=>show(t('missing')))}
})
async function png(d=design){
  if(printing)return
  printing=true
  show(t('saving'),'export')
  try{
    const data=(await Press.render(structuredClone(d))).toDataURL()
    const result=await window.savePNG(data,lang)
    show(result.message,result.downloaded?'export':result.status==='cancelled'?'cancel':'error')
  }finally{printing=false}
}
async function print(){
  if(!exportsHere())return show(t('onMac'))
  if(printing)return
  printing=true
  try{
    await refresh()
    const d=structuredClone(trialDesign())
    const initial=await read('layout')
    const proofs=initial?.proofs||{}
    const same=JSON.stringify(d)
    const match=records.find(r=>JSON.stringify(r.design)===same)
    const id=match?.id||Object.keys(proofs).find(k=>JSON.stringify(proofs[k])===same)||uid()
    if(!match)proofs[id]=d
    const stickers=[{id,name:match?realName(match):t('studio'),src:()=>Press.render(d,1580),thumb:Press.thumb(await Press.render(d,310))},
      ...records.filter(r=>r.id!==id).map(r=>({id:r.id,thumb:r.thumb,name:realName(r),src:()=>Press.render(r.design,1580)})),
      ...Object.keys(proofs).filter(k=>k!==id).map(k=>({id:k,name:t('savedProof'),src:()=>Press.render(proofs[k],1580)}))]
    const save=layout=>put('layout',{...layout,proofs:Object.fromEntries(Object.entries(proofs).filter(([id])=>layout.items.some(item=>item.id===id)))})
    if($('dialog[open]'))return
    window.openSheet({lang,stickers,initial,save,cancel:processInbox})
  }finally{printing=false}
}

function popup(title,body,cls='',mascot='cat'){
  const el=document.createElement('dialog')
  el.className='pop '+cls
  el.innerHTML='<div class="popTitle">'+image(mascot)+'<h2>'+esc(title)+'</h2>'+round('close')+'</div><div class="popBody">'+body+'</div>'
  document.body.append(el)
  const old=document.activeElement
  const opener=old?.dataset?.act
  el.addEventListener('close',()=>{
    if(el.contains(notice))document.body.append(notice)
    el.remove()
    const parent=$$('dialog[open]').at(-1)
    if(parent){
      if(parent.contains(old))old.focus({preventScroll:true})
      else if(!parent.contains(document.activeElement)){
        const item=old?.closest('article')?.dataset.id
        const same=item&&opener&&parent.querySelector('[data-id="'+CSS.escape(item)+'"] [data-act="'+CSS.escape(opener)+'"]')
        const visible=[...parent.querySelectorAll('[data-act=startLabel],input[type=search],button:enabled')].filter(b=>b.offsetWidth)
        ;(same||visible.at(0))?.focus()
      }
    }else{
      const fallback=opener&&$('[data-act="'+CSS.escape(opener)+'"]')
      const target=old?.isConnected&&old.offsetWidth?old:fallback||$('[data-act=album]')
      target?.focus({preventScroll:true})
    }
    processInbox()
  },{once:true})
  el.setAttribute('aria-label',title)
  el.addEventListener('keydown',e=>{
    if(e.key==='Tab'){
      const controls=[...el.querySelectorAll('button:enabled,input:enabled')].filter(n=>n.offsetWidth>0)
      if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls.at(-1)?.focus()}
      else if(!e.shiftKey&&document.activeElement===controls.at(-1)){e.preventDefault();controls[0]?.focus()}
    }else if(e.key.startsWith('Arrow')&&e.target.closest('.sets,.languages')){
      const list=[...e.target.parentElement.querySelectorAll('button')]
      const offset=['ArrowRight','ArrowDown'].includes(e.key)?1:-1
      e.preventDefault();list[(list.indexOf(e.target)+offset+list.length)%list.length].focus()
    }
  })
  el.showModal()
  el.querySelector('[data-act=close]').onclick=()=>el.close()
  el.onclick=e=>{if(e.target===el&&e.offsetX<0&&el.getAttribute('aria-busy')!=='true')el.close()}
  return el
}
async function cleanup(counter){
  const el=popup(t('unused'),'<div class="cleanup-art">'+image('instant')+image('waste')+'</div><p>'+t('clean')+'</p><footer>'+btn('cancel')+btn('trash','trash','trash','trash')+'</footer>','cleanup','waste')
  el.querySelector('[data-act=cancel]').onclick=()=>el.close()
  el.querySelector('[data-act=cancel]').focus({preventScroll:true})
  el.querySelector('[data-act=trash]').onclick=async e=>{
    e.currentTarget.disabled=true
    try{
      await pending
      const used=new Set()
      const keep=d=>d?.layers.forEach(l=>[l.src,l.original].forEach(id=>{if(id?.startsWith('@'))used.add(id.slice(1))}))
      ;[...past,...future,snapshot(),await read('draft'),...await list()].forEach(s=>keep(s?.design))
      Object.values((await read('layout'))?.proofs||{}).forEach(keep)
      let total=0,cursor=''
      for(;;){
        const photos=await q('SELECT id FROM photos WHERE id>? ORDER BY id LIMIT 100',[cursor])
        if(!photos.length)break
        for(const {id} of photos){
          cursor=id
          if(used.has(id))continue
          if((await cove.media.remove({id})).removed)total++
          await cove.sql.execute('DELETE FROM photos WHERE id=?',[id])
        }
      }
      el.close();counter();show(t('removed')+' · '+total)
    }catch{el.close();show(t('storage'))}
  }
}
function settings(){
  const before={...prefs}
  const el=popup(t('settings'),`
    <div class="mix-window">
      <label for="pc-mute" aria-hidden="true" class="stereo">${image("stereo")}</label>
      <div class="mix-screen"><span aria-hidden="true"></span><strong></strong><i aria-hidden="true"></i></div>
      <div class="vents" aria-hidden="true"></div>
    </div>
    <div class="control-deck">
      <div class="language-row"><h3>${t('language')}</h3>
        <div class="languages">${Object.entries(languages).map(([k,v])=>'<button data-lang="'+k+'" '+pressed(k===lang)+'>'+v+'</button>').join('')}</div>
      </div>
      <label class="check">${icon('mute')}${t('mute')}<input id="pc-mute" type="checkbox" role="switch" name="mute" ${prefs.mute?'checked':''}></label>
      ${range('radio',prefs.music,0,100,'%','music')}${range('effects',prefs.effects,0,100,'%')}
      <label class="check">${icon('style')}${t('reduced')}<input type="checkbox" role="switch" name="reduce" ${minimal()?'checked':''} ${quiet.matches?'disabled':''}></label>
    </div>
    ${can('media.remove')&&can('media.usage')&&!host.phone?'<div class="usage"><div><small id="usage">'+t('store')+'</small><div class="capacity" aria-hidden="true"></div></div>'+btn('unused')+'</div>':''}
    <footer>${btn('cancel')}${btn('done','done','primary')}</footer>`,'preferences','logo')
  const monitor=()=>{
    el.classList.toggle('muted',prefs.mute)
    el.querySelector('.mix-screen strong').textContent=t(prefs.mute?'radioOff':'radioOn')
    el.style.setProperty('--level',(prefs.mute?0:prefs.music)+'%')
    el.style.setProperty('--fx',(prefs.mute?0:prefs.effects)+'%')
    for(const r of el.querySelectorAll('input[type=range]'))r.style.setProperty('--fill',r.value+'%')
  }
  monitor()
  async function usage(){
    const text=el.querySelector('#usage')
    if(!text)return
    const {used,limit}=await cove.media.usage()
    if(!el.open)return
    text.textContent=t('store')+' · '+(used/1048576).toFixed(1)+' / '+Math.round(limit/1048576)+' MB'
    el.querySelector('.capacity').style.setProperty('--used',(limit?Math.max(used?1.5:0,used*100/limit):0)+'%')
  }
  usage().catch(()=>{})
  if(el.querySelector('[data-act=unused]'))el.querySelector('[data-act=unused]').onclick=()=>cleanup(usage)
  let desired=lang,ok=false
  el.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(b?.dataset.lang){
      desired=b.dataset.lang
      el.querySelectorAll('[data-lang]').forEach(s=>s.setAttribute('aria-pressed',s===b))
    }
    if(b?.dataset.act==='done'){
      ok=true;prefs.lang=desired;applyPrefs()
      if(writable())put('prefs',prefs).catch(()=>{})
      el.close();render()
    }else if(b?.dataset.act==='cancel')el.close()
  })
  el.oninput=e=>{
    const n=e.target
    if(n.type==='range'){
      prefs[n.dataset.range]=+n.value
      n.nextElementSibling.textContent=n.value+'%'
    }else prefs[n.name]=n.checked
    monitor()
    syncAudio()
  }
  el.addEventListener('close',()=>{if(!ok){prefs=before;applyPrefs()}})
}
function guide(){
  const pages=[['labelMaker','label0','labelHelp','labels'],['layers','charms4','helpArt','layers'],['peel','pets2','helpPeel','studio']]
  if(photos())pages.unshift(['add','instant','helpPhoto','add'])
  pages.push(exportsHere()?['print','printer','helpPrint','print']:['album','pouch','onMac','album'])
  const el=popup(t('help'),`
    <div class="chapters">${pages.map(([title,art],i)=>'<button data-chapter="'+i+'" aria-label="'+t(title)+'"><em>0'+(i+1)+'</em>'+image(art)+'<span>'+t(title)+'</span></button>').join('')}</div>
    <div class="rings" aria-hidden="true">${'<i></i>'.repeat(7)}</div>
    <section class="lesson" aria-live="polite">
      <figure></figure>
      <div class="lesson-head"><h3></h3><small></small></div>
      <p></p>
    </section>
    <footer>${round('prev','chapterPrev','undo')}${btn('launch','studio','primary')}${round('next','chapterNext','redo')}</footer>`,'guide','book')
  const entries=[...el.querySelectorAll('[data-chapter]')]
  let index=0
  function openLesson(i){
    index=(pages.length+i)%pages.length
    const [title,art,key,go]=pages[index]
    entries.forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
    el.querySelector('figure').innerHTML=image(art)+image(['charms2','charms1','charms8'][index%3])
    el.querySelector('h3').textContent=t(title)
    el.querySelector('.lesson small').textContent=(index+1)+' / '+pages.length
    el.querySelector('.lesson p').textContent=t(key)
    const launch=el.querySelector('[data-act=launch]')
    const caption=t(go==='studio'?'first':title)
    launch.querySelector('span').textContent=caption
    launch.setAttribute('aria-label',caption)
    launch.title=caption
  }
  for(const [i,b] of entries.entries()){
    b.onclick=()=>openLesson(i)
    b.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      openLesson(i+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1))
      entries[index].focus()
    }
  }
  el.querySelector('[data-act=prev]').onclick=()=>openLesson(index-1)
  el.querySelector('[data-act=next]').onclick=()=>openLesson(index+1)
  el.querySelector('[data-act=launch]').onclick=()=>{
    const go=pages[index][3]
    el.close()
    if(go==='studio')return
    if(go==='labels'){makeLabel({text:tab==='write'?draftText:''});return}
    $(go==='layers'?'[data-tab=layers]':'[data-act='+go+']')?.click()
    if(go==='layers')$('.pad')?.scrollIntoView({block:'nearest'})
  }
  openLesson(0)
}
function fileSticker(row,after){
  const sets=[...new Set(['',...records.map(r=>r.series)])]
  const el=popup(t('sort'),`
    <div class="identity">${image('clip')}<img class="sample" src="${row.thumb}" alt=""><b></b><small></small></div>
    <p class="tagline">${t('unfiled')}</p>
    <label>${t('name')}<input type="text" maxlength="48" id="name" value="${esc(realName(row))}"></label>
    <label>${t('set')}<input type="text" maxlength="32" id="series" placeholder="${t('setName')}" value="${esc(row.series)}"></label>
    <div class="sets">${sets.map((s,i)=>'<button data-idx="'+i+'" '+pressed(row.series===s)+'>'+esc(setName(s))+'</button>').join('')}</div>
    <footer>${btn('cancel')}${btn('save','save','primary')}</footer>`,'filing','wheel')
  const input=el.querySelector('#series')
  const title=el.querySelector('#name')
  const preview=()=>{
    el.querySelector('.identity b').textContent=cleanText(title.value)||autoName(row.design)
    el.querySelector('.identity small').textContent=setName(cleanText(input.value))
  }
  title.oninput=preview
  input.oninput=()=>{
    el.querySelectorAll('[data-idx]').forEach(b=>b.setAttribute('aria-pressed',sets[+b.dataset.idx]===input.value))
    preview()
  }
  preview()
  title.focus({preventScroll:true})
  el.addEventListener('click',async e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.idx){input.value=sets[+b.dataset.idx];input.oninput()}
    if(b.dataset.act==='cancel')el.close()
    if(b.dataset.act!=='save'||b.disabled)return
    b.disabled=true
    try{
      const name=cleanText(el.querySelector('#name').value),set=cleanText(input.value)
      const result=await cove.sql.execute('UPDATE stickers SET name=?,series=? WHERE id=?',[name,set,row.id])
      if(!result.changes)throw Error('missing')
      row.name=name;row.series=set
      // A panel can be older than the separate studio window. Filing an
      // album item never writes the shared working design.
      if(kept?.id===row.id){kept=row;series=set}
      syncActions();el.close();after?.()
      if(after)show(t('kept'))
    }catch{b.disabled=false;show(t('storage'))}
  })
  el.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.isComposing)el.querySelector('[data-act=save]').click()}
}
function confirmRemove(row,after){
  const el=popup(t('confirm'),'<div class="tearoff"><div><img class="sample" alt="" src="'+row.thumb+'"><b>'+esc(realName(row))+'</b><small>'+esc(setName(row.series))+'</small></div>'+image('waste')+'</div><p>'+t('warning')+'</p><footer>'+btn('cancel')+btn('trash','trash','trash','trash')+'</footer>','remove','logo')
  el.querySelector('[data-act=cancel]').onclick=()=>el.close()
  el.querySelector('[data-act=cancel]').focus({preventScroll:true})
  el.querySelector('[data-act=trash]').onclick=async e=>{
    e.currentTarget.disabled=true
    try{
      await cove.sql.execute('DELETE FROM stickers WHERE id=?',[row.id])
      records=records.filter(r=>r.id!==row.id)
      if(kept?.id===row.id){kept=null;paint()}
      syncActions();el.close();after()
    }catch{el.querySelector('[data-act=trash]').disabled=false;show(t('storage'))}
  }
}
async function album(){
  await refresh()
  if($('dialog[open]'))return
  const el=popup(t('album'),`
    <div class="finder"><input type="search" placeholder="${t('filter')}" aria-label="${t('filter')}">${shared()?btn('share','share','','share'):''}</div>
    <p role="status" class="chat-tip" ${shared()?'hidden':''}>${t(localPanel()?'onMac':'chatError')}</p>
    <div class="sets"></div><section class="pages"></section>
    <footer>${btn('first')}${exportsHere()?btn('zip','zip','','png')+btn('print','print','primary','print'):''}</footer>`,'album','pouch')
  const search=el.querySelector('input'),pages=el.querySelector('.pages'),sets=el.querySelector('.sets')
  function listSets(){
    el.classList.toggle('new-book',records.length===0)
    const names=[...new Set(records.map(r=>r.series))]
    if(!names.includes(albumFilter))albumFilter=null
    sets.innerHTML=[null,...names].map((s,i)=>'<button data-set="'+i+'" '+pressed(s===albumFilter)+'>'+esc(i?setName(s):t('all'))+' · '+(i?records.filter(r=>r.series===s).length:records.length)+'</button>').join('')
    sets.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{albumFilter=names[i-1]??null;albumPage=0;listSets();renderPage()})
  }
  function renderPage(){
    const rows=records.filter(r=>(albumFilter===null||albumFilter===r.series)&&(realName(r)+' '+setName(r.series)).toLowerCase().includes(search.value.trim().toLowerCase()))
    albumPage=Math.min(albumPage,Math.max(0,Math.ceil(rows.length/12)-1))
    const zip=el.querySelector('[data-act=zip]')
    if(zip)zip.hidden=!rows.length
    const shareButton=el.querySelector('[data-act=share]')
    if(shareButton)shareButton.disabled=!rows.length
    pages.innerHTML=rows.length?rows.slice(albumPage*12,albumPage*12+12).map((row,i)=>`
      <article data-id="${row.id}">
      <button class="thumbnail" data-act="edit" aria-label="${t('edit')} · ${esc(realName(row))}"><em aria-hidden="true">${String(1+i+albumPage*12).padStart(2,'0')}</em><img src="${row.thumb}" alt=""><b>${esc(realName(row))}</b></button>
      <small>${esc(setName(row.series))}</small>
      <div>${btn('sort','sort')}${exportsHere()?round('png'):''}${!host.phone?round('trash'):''}</div></article>`).join(''):'<div class="empty"><div class="gift">'+image(records.length?'pets6':'pouch')+image('charms2')+image('charms1')+'</div><p>'+t(records.length?'noMatches':'empty')+'</p>'+(records.length?btn('resetFilter','all'):btn('startLabel','labelMaker','primary','write'))+'</div>'
    if(rows.length>12)pages.innerHTML+='<div class="pager">'+round('prev','undo','undo',!albumPage)+' '+(albumPage+1)+' / '+Math.ceil(rows.length/12)+' '+round('next','redo','redo',(albumPage+1)*12>=rows.length)+'</div>'
  }
  function again(){listSets();renderPage()}
  again();search.oninput=()=>{albumPage=0;renderPage()}
  el.addEventListener('click',async e=>{
    const btn=e.target.closest('[data-act]')
    if(!btn)return
    const row=byId(btn.closest('article')?.dataset.id)
    switch(btn.dataset.act){
      case 'zip':{
        if(printing)return
        printing=true
        const rows=[...pages.querySelectorAll('article')].map(article=>byId(article.dataset.id))
        btn.disabled=true
        try{
          const files=[]
          for(const [i,r] of rows.entries()){
            if(!el.open)return
            btn.querySelector('span').textContent=(i+1)+' / '+rows.length
            await new Promise(requestAnimationFrame)
            files.push({name:'Sticker-'+String(i+1).padStart(2,'0')+'.png',dataUrl:(await Press.render(r.design,1240)).toDataURL()})
          }
          if(!el.open)return
          const {downloaded}=await cove.media.export({name:'Peel-Club.zip',files})
          show(t(downloaded?'exported':'cancelled'))
        }catch{show(t('denied'))}
        finally{btn.disabled=false;printing=false;btn.querySelector('span').textContent=t('zip')}
        break
      }
      case 'first':el.close();break
      case 'resetFilter':search.value='';albumFilter=null;albumPage=0;again();search.focus();break
      case 'startLabel':el.close();makeLabel();break
      case 'edit':if(requiresMac(row.design))return show(t('needPhoto'));el.close();update(()=>{design=structuredClone(row.design);series=row.series;selected=0;tab='style'},{deck:true});break
      case 'print':el.close();print().catch(()=>show(t('missing')));break
      case 'png':png(row.design).catch(()=>show(t('missing')));break
      case 'sort':fileSticker(row,again);break
      case 'trash':confirmRemove(row,again);break
      case 'share':
        if(!records.length)return show(t('empty'))
        await PeelReview.open(cove,()=>{
          const tip=el.querySelector('.chat-tip')
          tip.hidden=false
          tip.scrollIntoView({block:'nearest'})
        })
        break
      case 'prev':albumPage--;renderPage();break
      case 'next':albumPage++;renderPage();break
    }
  })
}

// Only reviewed album records are exposed. Keep thumbnails out of SQL identifiers and AI prompts.
async function share(){
  const items=[]
  const limits=cove.actions.thumbnailLimits
  let bytes=0
  // Capture the displayed page before any asynchronous reads. An empty
  // filtered result must never silently switch to unrelated recent records.
  const pageIds=$('.album[open]')?$$('.album[open] .pages article').map(n=>n.dataset.id):null
  const candidates=PeelReview.candidates(await list(),pageIds)
  for(const row of candidates){
    const d=row.design
    const detail=setName(row.series)+' · '+t(d.finish)
    const content=PeelReview.describe({name:realName(row),detail,design:d,lang},t,label)
    const item={label:realName(row),detail,content}
    if(limits?.maxPreviews){
      let image=row.thumb
      if(items.length<6){
        try{image=Press.thumb(await Press.render(d,650),500,.84)}catch{}
      }
      if(image.length>128000)image=row.thumb
      if(bytes+image.length<limits.totalPreviewURLBytes){
        item.previews=[{label:t('preview'),image,selected:true}]
        bytes+=image.length
      }
    }else if(limits&&bytes+row.thumb.length<limits.totalURLBytes){
      item.thumbnail=row.thumb;bytes+=row.thumb.length
    }
    items.push(item)
  }
  return items.length?{items}:{text:t(pageIds?'noMatches':'empty')}
}
const inbox=[],seen=new Set()
let reading=false
function receive(ctx){
  const wasReadOnly=!writable()
  host=ctx
  if(!isReady)return
  $('#connection').hidden=writable()
  if(wasReadOnly===writable())syncActions()
  if(wasReadOnly&&writable())refresh().catch(()=>show(t('storage')))
  if(ctx.surface!=='panel')return
  const add=(key,data)=>{
    if(seen.has(key))return
    seen.add(key);inbox.push(data)
  }
  if(ctx.handoff){
    const {id,text,snapshot}=ctx.handoff
    let trial
    try{trial=JSON.parse(text)}catch{}
    const record=snapshot?.items?.[Number.isInteger(trial?.index)?trial.index:0]
    if(record)add('h'+id,{image:record.previews?.[0]?.image||record.thumbnail,text:trial?.text||'',finish:trial?.finish,name:record.label})
  }
  if(ctx.suggestedText?.text)add('s'+ctx.suggestedText.text,{text:ctx.suggestedText.text})
  const incoming=ctx.browserSelection
  if(incoming?.format==='cove.browser-selection/1'&&typeof incoming.id==='string'&&incoming.id&&typeof incoming.text==='string'&&can('ui.acceptBrowserSelection'))add('b'+incoming.id,{text:incoming.text.slice(0,12000),delivery:incoming.id})
  processInbox()
}
function processInbox(){
  if(!inbox.length||$('dialog[open]')||anim||saving||drag||reading)return
  const next=inbox.shift()
  if(next.delivery)return offerDelivery(next)
  const src=typeof next.image==='string'&&/^data:image\/(png|webp);base64,[a-z0-9+/=]+$/i.test(next.image)?next.image:null
  const phrase=String(next.text||'').trim().slice(0,24)
  const el=popup(t(src?'restored':'incoming'),(src?'<img class="sample" alt="" src="'+src+'"><p>'+esc(next.name)+' · '+t('restoreHelp')+'</p>':'')+'<label>'+t('caption')+'<input id="trial" type="text" maxlength="24" value="'+esc(phrase)+'"></label><footer>'+btn('cancel')+btn('use','use','primary')+'</footer>','handoff')
  el.querySelector('[data-act=cancel]').onclick=()=>el.close()
  // Prefer editable art only after an exact comparison with the frozen preview.
  // A deleted or changed original still has the self-contained card to fall back on.
  if(src){
    const restore=async()=>{
      for(const row of records.filter(r=>realName(r)===next.name).slice(0,6)){
        if(!el.open)return
        if(row.thumb!==src&&Press.thumb(await Press.render(row.design,650),500,.84)!==src)continue
        const original=document.createElement('button')
        original.textContent=t('original')
        original.id='original'
        el.querySelector('footer').prepend(original)
        original.onclick=()=>{
          const text=cleanText($('#trial').value)
          if(text&&row.design.layers.length>=8)return show(t('tooMany'))
          el.close()
          update(()=>{
            design=structuredClone(row.design)
            if(finishes.includes(next.finish))design.finish=next.finish
            if(text)design.layers.push(lettering(text))
            selected=design.layers.length-1;series=row.series;tab=text?'layers':'style'
          },{deck:true})
        }
        return
      }
    }
    restore().catch(()=>{})
  }
  el.querySelector('[data-act=use]').onclick=async e=>{
    const b=e.currentTarget
    b.disabled=true
    try{
      const text=cleanText($('#trial').value)
      let d
      if(src){
        const img=await Press.load(src)
        const c=document.createElement('canvas')
        c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0)
        const id=await saveMedia(c.toDataURL())
        d=fresh(id);d.edge=0;d.finish=finishes.includes(next.finish)?next.finish:'matte'
        Object.assign(d.layers[0],{size:text?710:780,y:text?385:480})
        if(text)d.layers.push({...lettering(text),angle:-5,y:820})
      }
      if(!el.open)return
      el.close()
      if(d)update(()=>{design=d;selected=d.layers.length-1;tab=text?'layers':'style'},{deck:true})
      else activateText(text)
    }catch{b.disabled=false;show(t('storage'))}
  }
}
// The album owns a finished label. Deliveries keep only the UUID needed for retries.
const delivered=async id=>(await q('SELECT id FROM deliveries WHERE id=?',[id])).length>0
async function acknowledge(id){
  try{
    if(can('ui.acceptBrowserSelection')&&(await cove.ui.acceptBrowserSelection(id))?.ok===true)return true
  }catch{}
  seen.delete('b'+id)
  return false
}
async function offerDelivery(next){
  reading=true
  try{
    if(await delivered(next.delivery)){
      if(!await acknowledge(next.delivery))show(t('receiptWait'))
      return
    }
    if($('dialog[open]')||anim||saving||drag){inbox.unshift(next);return}
    makeLabel(next)
  }catch{
    seen.delete('b'+next.delivery)
    show(t('retryRead'))
  }finally{
    reading=false
    processInbox()
  }
}
document.addEventListener('peel-cut-closed',processInbox)
const frames=[
  // Visual centers follow each frame's writing area, including the bow and hanging drops.
  {x:500,y:518,w:514,h:217,ink:0},
  {x:500,y:513,w:584,h:223,ink:1},
  {x:500,y:500,w:554,h:202,ink:3},
  {x:500,y:505,w:582,h:206,ink:4},
  {x:500,y:520,w:603,h:209,ink:2},
  {x:500,y:567,w:623,h:177,ink:5}
]
function labelDesign(index,text,style,color){
  const blank=fresh(blanks[index]),f=frames[index]
  Object.assign(blank,{edge:21,finish:'gloss'})
  Object.assign(blank.layers[0],{size:913,y:500})
  if(text)blank.layers.push({...lettering(text),style,color,angle:0,x:f.x,y:f.y,size:f.w,fit:f.h/f.w})
  return blank
}
function makeLabel({text='',index=0,delivery}={}){
  if($('dialog[open]'))return
  const line=cleanText(text.replace(/\s+/g,' '))
  const phrase=line.slice(0,24).replace(/[\ud800-\udbff]$/,'')
  const defaults=t('labelLines').split(' / ')
  const el=popup(t('labelMaker'),`
    <div class="proof-area"><small class="frame-index"></small><canvas width="600" height="340" role="img" aria-label="${t('preview')}"></canvas></div>
    <label>${t('caption')}<input type="text" id="trial" autocomplete="off" maxlength="24" placeholder="${t('type')}"></label>
    ${line.length>phrase.length?'<small class="shortened">'+t('shortened')+'</small>':''}
    <div class="blanks" role="group" aria-label="${t('selectBlank')}">${blanks.map((id,i)=>'<button data-blank="'+i+'" title="'+label(id)+'" aria-label="'+label(id)+'">'+image(id)+'</button>').join('')}</div>
    <div class="seg fonts">${['jelly','stamp','hand'].map(style=>btn('font',style,style,'','data-font="'+style+'"')).join('')}</div>
    ${swatches('color','color',inks,inks[frames[index].ink])}
    <small role="status">${t('labelInfo')}</small>
    <footer>${btn('cancel')}${btn('use','saveLabel','primary','album')}</footer>`,'label-maker','wheel')
  const find=s=>el.querySelector(s)
  const input=find('#trial'),save=find('[data-act=use]'),preview=find('canvas')
  let version=0,font='jelly',savingLabel=false,accepted=false,customInk=null
  input.value=delivery||phrase?phrase:defaults[index]
  const proof=()=>labelDesign(index,cleanText(input.value),font,customInk||inks[frames[index].ink])
  const drawLabel=async()=>{
    const job=++version
    const d=proof()
    find('.frame-index').textContent=label(blanks[index])+'  ·  '+(index+1)+' / '+blanks.length
    save.disabled=true
    for(const btn of el.querySelectorAll('[data-color]'))btn.setAttribute('aria-pressed',btn.dataset.color===(customInk||inks[frames[index].ink]))
    for(const btn of el.querySelectorAll('[data-blank]'))btn.setAttribute('aria-pressed',Number(btn.dataset.blank)===index)
    for(const btn of el.querySelectorAll('[data-font]'))btn.setAttribute('aria-pressed',btn.dataset.font===font)
    try{
      const art=await Press.render(d,650)
      if(!el.open||job!==version||savingLabel)return
      const a=preview.getContext('2d')
      preview.width=art.width
      preview.height=art.height
      a.drawImage(art,0,0)
      save.disabled=d.layers.length<2||!writable()
    }catch{if(el.open&&job===version)show(t('missing'))}
  }
  input.oninput=()=>{find('.shortened')?.remove();drawLabel()}
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save.click()}
  find('[data-act=cancel]').onclick=()=>el.close()
  el.addEventListener('cancel',e=>{if(savingLabel)e.preventDefault()})
  el.addEventListener('close',()=>{
    if(!accepted&&delivery)acknowledge(delivery)
    input.value=''
  })
  for(const b of el.querySelectorAll('[data-blank],[data-font],[data-color]')){
    b.onclick=()=>{
      if(b.dataset.color)customInk=b.dataset.color
      else if(b.dataset.font)font=b.dataset.font
      else index=Number(b.dataset.blank)
      drawLabel()
    }
    b.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return
      const list=[...b.parentElement.querySelectorAll('button')]
      const step=(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)*(b.hasAttribute('data-blank')&&/Up|Down/.test(e.key)?3:1)
      e.preventDefault()
      const button=list[(list.indexOf(b)+list.length+step)%list.length]
      button.click();button.focus()
    }
  }
  const lock=value=>{
    savingLabel=value
    el.setAttribute('aria-busy',value)
    for(const n of el.querySelectorAll('button,input'))n.disabled=value
  }
  save.onclick=async()=>{
    if(savingLabel||!cleanText(input.value)||!writable())return
    const d=proof()
    lock(true)
    let row
    try{
      const art=await Press.render(d,600)
      let thumb=Press.thumb(art,192,.8)
      if(thumb.length>29000)thumb=Press.thumb(art,130,.68)
      row={id:uid(),name:'',series:t('labels'),design:d,thumb}
      const statement={sql:'INSERT INTO stickers(id,name,series,design,thumb,created) VALUES(?,?,?,?,?,?)',params:[row.id,'',row.series,JSON.stringify(d),thumb,Date.now()]}
      if(delivery){
        await cove.sql.transaction([{sql:'INSERT INTO deliveries(id) VALUES(?)',params:[delivery]},statement])
      }else await cove.sql.execute(statement.sql,statement.params)
    }catch{
      if(!delivery||!await delivered(delivery).catch(()=>false)){
        lock(false);show(t('storage'));return
      }
      row=null
    }
    accepted=true
    if(row)records.unshift(row)
    $('#qty').textContent=records.length
    const acknowledged=!delivery||await acknowledge(delivery)
    el.close()
    sound('tap')
    if(!row){show(t(acknowledged?'savedDesk':'receiptWait'));return}
    const edit=tab!=='write'||!cleanText(draftText)
    const result=popup(t('kept'),'<div class="label-pocket"><img class="saved-label" alt="" src="'+preview.toDataURL('image/webp',.96)+'"></div><p>'+t(acknowledged?'savedDesk':'receiptWait')+'</p><footer>'+btn('first')+(edit?btn('editLabel'):'')+btn('album','album','primary')+'</footer>','label-saved','pouch')
    result.querySelector('[data-act=first]').onclick=()=>result.close()
    result.querySelector('[data-act=album]').onclick=()=>{result.close();albumFilter=null;albumPage=0;album().catch(()=>show(t('storage')))}
    if(edit)result.querySelector('[data-act=editLabel]').onclick=()=>{
      result.close()
      update(()=>{design=structuredClone(d);tab='layers';selected=1;editing=-1;bank='labels';series=row.series},{deck:true})
      window.scrollTo(0,0)
    }
  }
  drawLabel()
}

let taps=0,lastTap=0
function surprise(){
  const now=performance.now()
  taps=now-lastTap<1600?taps+1:1
  lastTap=now
  if(!minimal())$('.logo').animate([{rotate:'-8deg'},{rotate:'9deg'},{rotate:'-8deg'}],{duration:320})
  if(taps<3)return
  taps=0
  const pick=arr=>arr[Math.floor(Math.random()*arr.length)]
  update(()=>{
    design=fresh(pick(stock.slice(0,10)));design.paper=pick(papers)
    design.layers.push({src:pick(stock.slice(10)),x:744,y:202,size:316,angle:15},lettering(pick(t('tips').split(' / '))))
    selected=2;tab='style'
  },{deck:true})
  show(t('bonus'));sound('tap')
}
function moveLayer(pos){
  update(()=>{const [l]=design.layers.splice(selected,1);design.layers.splice(selected+=pos,0,l)})
}
async function action(b){
  const data=b.dataset,id=data.act
  if(saving||anim||drag||!isReady)return
  const l=current()
  switch(id){
    case 'logo':return surprise()
    case 'studio':if(kept){kept=null;syncActions()}setTab('style');paint();return
    case 'album':return album()
    case 'print':return print()
    case 'settings':return settings()
    case 'help':return guide()
    case 'sound':
      prefs.mute=!prefs.mute;syncAudio()
      b.innerHTML=icon(prefs.mute?'mute':'sound');b.setAttribute('aria-pressed',!prefs.mute)
      if(writable())put('prefs',prefs).catch(()=>{})
      return
    case 'labels':return makeLabel({text:tab==='write'?draftText:''})
    case 'add':return cut()
    case 'camera':return cut('camera')
    case 'cut':return cut(null,true)
    case 'bank':bank=data.bank;fillDeck();return
    case 'swap':case 'stack':mode=id;fillDeck();return
    case 'art':return blanks.includes(data.id)&&mode!=='stack'?makeLabel({index:blanks.indexOf(data.id),text:tab==='write'?draftText:''}):choose(data.id,mode==='stack')
    case 'charm':return choose(data.id,true)
    case 'tab':
      if(kept){kept=null;progress=0}
      if(tab==='write'&&data.tab!=='write'&&trialDesign()!==design)applyText()
      if(tab!==data.tab)setTab(data.tab)
      paint();return
    case 'swatch':
      if(data.field==='color'){
        $('.inspector').dataset.color=data.color
        previewText()
        $$('[data-field=color]').forEach(x=>x.setAttribute('aria-pressed',x===b))
      }else update(()=>{design[data.field]=data.color;if(data.field==='stroke'&&!design.line)design.line=6})
      return
    case 'finish':update(()=>design.finish=data.finish);return
    case 'undo':case 'redo':return step(id==='undo')
    case 'peel':return peel()
    case 'sort':return fileSticker(kept)
    case 'again':kept=null;syncActions();paint();return
    case 'another':choose(stock[(stock.indexOf(design.layers[0].src)+1)%stock.length]);return
    case 'png':return png(trialDesign())
    case 'font':
      $('.inspector').dataset.font=data.font;previewText()
      $$('[data-font].seg button,button[data-font]').forEach(x=>x.setAttribute('aria-pressed',x===b));return
    case 'random':case 'suggest':{
      const choices=t('tips').split(' / ').filter(s=>s!==draftText)
      $('#phrase').value=draftText=id==='random'?choices[Math.floor(Math.random()*choices.length)]:b.textContent
      previewText();return
    }
    case 'ideas':return ideas()
    case 'applyText':return applyText()
    case 'newText':return activateText()
    case 'editText':return activateText(l.text,selected)
    case 'pick':selected=Number(data.i);tools();bounds();return
    case 'x':case 'y':return update(()=>l[id]=500)
    case 'up':case 'down':return moveLayer(id==='up'?1:-1)
    case 'copy':return addLayer({...l,x:l.x+45,y:l.y+45})
    case 'trash':return update(()=>{design.layers.splice(selected,1)},{deck:true})
  }
}
main.addEventListener('click',e=>{
  const button=e.target.closest('[data-act]')
  if(!button||button.disabled||button.id==='corner'&&e.detail>0)return
  if(aiJob&&!['ideas','suggest','random','font','swatch'].includes(button.dataset.act))stopAI()
  const selector=['data-act','data-tab','data-id','data-i','data-color','data-bank','data-finish','data-field'].filter(k=>button.hasAttribute(k)).map(k=>'['+k+'="'+button.getAttribute(k)+'"]').join('')
  action(button).then(()=>{
    if(!button.isConnected&&document.activeElement===document.body&&!$('dialog[open]'))$(selector)?.focus({preventScroll:true})
  }).catch(()=>show(t('missing')))
})
async function open(){
  await cove.ready
  host=cove.ui.getContext()
  if(!host.phone&&!host.readOnly)await cove.sql.migrate(sqlSteps)
  prefs={...defaults,...await read('prefs')}
  if(!languages[prefs.lang])prefs.lang='en'
  applyPrefs()
  const work=await read('draft')
  if(work&&!requiresMac(work.design)){({design,selected,series}=work)}
  await refresh()
  if(work&&requiresMac(work.design))main.classList.add('protected')
  render()
  isReady=true
  if(cove.actions?.register)cove.actions.register('album.pick',share)
  cove.ui.onContextChange(receive)
  receive(cove.ui.getContext())
}
open().catch(()=>{main.innerHTML='<p class="wait">'+t('boot')+'</p>'})
})()
