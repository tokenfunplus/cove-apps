import {languageMenu} from './picker.js'
import {copy as put,attr,t,watch,initCopy,draftText} from './locale.js'
import {radio} from './radio.js'
import {patisserie} from './patisserie.js'
import {shop} from './shift.js'
import {home} from './home.js'
import {due} from './pantry.js'
import {specials,seasons,seasonOf} from './shop.js'
import {base,scoop,syrup,sweetness,initial,menu,readMix,label,flavor,count,steps,ticket,cleanName,handoff} from './menu.js'
import {counter,miniature} from './glass.js'
import {matching} from './matching.js'
import {chooseLanguage,start,supports,canRead,canSave,canDelete,favorites,hasFavorite,saveFavorite,removeFavorite,storageNote} from './cove.js'

const $=s=>document.querySelector(s)
const $$=s=>Array.from(document.querySelectorAll(s))
const book=$('#book'),pages=$('#pages')
initCopy()
const language=$('#language')
languageMenu(next=>chooseLanguage(next).catch(()=>notice('Language changed for this visit only.')))
const make=counter($('#drink'))
let mix=initial,name='',n=1,stock=new Set(),serving=false
let timer
function notice(message){
  clearTimeout(timer)
  const el=$('#notice')
  const parent=book.open?book:document.body
  parent.append(el)
  el.hidden=false
  put(el,message)
  timer=setTimeout(()=>el.hidden=true,3600)
}
radio(notice)
const player=$('[data-music-toggle]')
$('.room').prepend(player)
book.addEventListener('close',()=>{
  if(!book.open)$('.room').prepend(language)
  if(!book.open&&book.contains(player))$('.room').prepend(player)
})
for(let j=0;j<39;j++){
  const bubble=document.createElement('b')
  bubble.style.cssText='left:'+(50+(j*59%100-50)*.71)+'%;--d:'+(1+j%4*.82)+'%;--speed:'+(2.4+j%7*.37)+'s;--delay:-'+j*.61+'s'
  $('#bubbles').append(bubble)
}
function paint(kind='',done) {
  const plate=$('#nameplate')
  const title=name||label(mix)
  plate.classList.toggle('original',title==='Melon soda')
  put(plate.firstElementChild,name?()=>title:title)
  plate.firstElementChild.style.fontSize=Math.max(68,Math.min(100,1230/Array.from(title).length))+'%'
  attr(plate,'aria-label',()=> (name?title:t(title))+' · '+t('View recipe'))
  put($('#base span'),base[mix.base].title)
  put($('#scoop span'),scoop[mix.scoop].title)
  for(const b of $$('.slot')){
    b.setAttribute('aria-pressed',b.dataset.syrup?mix.syrup===b.dataset.syrup:mix.toppings.includes(b.dataset.top))
  }
  make(mix,kind,done).catch(()=>{
    finish()
    notice('The glass could not load. Reopen Cherry Float to try again.')
  })
}
function finish(){
  serving=false
  $('#workshop').classList.remove('serving')
  $('#serve').removeAttribute('aria-busy')
}
function update(next,kind='',newName='',quantity=n,pantry=new Set()){
  finish()
  mix=readMix(next)
  name=newName
  n=quantity
  stock=pantry
  counterShop.checkpoint()
  book.close()
  paint(kind)
}
for(const b of $$('.slot'))b.onclick=()=>{
  const {syrup,top}=b.dataset
  if(syrup===mix.syrup)return
  if(syrup)update({...mix,syrup},'syrup')
  else {
    const toppings=mix.toppings.includes(top)?mix.toppings.filter(t=>t!==top):[...mix.toppings,top]
    update({...mix,toppings},top)
  }
}
$('#reset').onclick=()=>update(initial,'menu','',1)
$('#serve').onclick=()=>{
  if(serving)return
  serving=true
  $('#workshop').classList.add('serving')
  $('#serve').setAttribute('aria-busy','true')
  paint('serve',()=>{finish();if(counterShop.active)counterShop.result();else recipe(true)})
}
$('#nameplate').onclick=()=>recipe(false)
let undoTicket
function discardTicket(){
  if(book.dataset.page==='ticket')undoTicket?.()
}
book.addEventListener('cancel',discardTicket)
$('#close').onclick=()=>{discardTicket();book.close()}
book.addEventListener('click',event=>{if(event.target===book){
  const r=book.getBoundingClientRect()
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom){discardTicket();book.close()}
}})
paint()

function el(tag,cls='',text='') {
  const e=document.createElement(tag)
  if(cls)e.className=cls
  if(text)put(e,text)
  return e
}
function button(text,fn,cls='action'){
  const b=el('button',cls,text)
  b.type='button'
  b.onclick=fn
  return b
}
function pressed(b,yes){b.setAttribute('aria-pressed',String(yes))}
function openPage(id,title,subtitle='Cherry Float') {
  if(serving){finish();paint()}
  $('#notice').hidden=true
  put($('#kicker'),subtitle)
  put($('#heading'),title)
  book.dataset.page=id
  const scene=['shift','order','retry','win','bonus','souvenir'].includes(id)?'lounge':
    ['pair','platter'].includes(id)?'terrace':id==='showcase'?'showcase':''
  if(scene)book.dataset.scene=scene
  else delete book.dataset.scene
  if(!scene)$('#close').before(language)
  else $('.room').prepend(language)
  if(scene)$('header').prepend(player)
  else if(book.contains(player))$('.room').prepend(player)
  pages.replaceChildren()
  pages.scrollTop=0
  if(!book.open)book.showModal()
  $('#close').focus({preventScroll:true})
}
function vignette(person,headline,caption){
  const entry=el('div','vignette')
  const photo=el('img')
  photo.src='art/guest-'+person+'.webp'
  attr(photo,'alt','')
  const copy=el('div')
  copy.append(el('strong','',headline),el('span','',caption))
  entry.append(photo,copy)
  return entry
}
// These controls only remove rows in this copy. Cove owns all host permissions.
function removal(trigger,item,pastry=null){
  if(!canDelete()||!book.open||$('#removal'))return Promise.resolve(false)
  const dialog=el('dialog','receipt-inline')
  dialog.id='removal'
  dialog.setAttribute('aria-labelledby','remove-title')
  dialog.setAttribute('aria-describedby','remove-entry remove-summary')
  const header=el('header')
  const title=el('h1','',pastry?'Remove this set?':'Remove this favorite?')
  title.id='remove-title'
  header.append(title)
  const slip=el('section','order')
  const row=el('div','removal-item')
  row.id='remove-entry'
  const image=el('div','order-model')
  image.setAttribute('aria-hidden','true')
  image.append(miniature(item.mix))
  if(pastry)image.append(pastry.image)
  const label=el('div')
  label.append(el('strong','',()=>item.name),el('span','',count(item.n)+' · '+(pastry?pastry.title:flavor(item.mix))))
  row.append(image,label)
  const summary=el('p','',pastry?
    'Remove this pairing from My sets? Your saved floats and stamps will stay in your book.':
    'Remove this recipe from Favorites on this copy? Existing Chat cards will stay as they are.')
  summary.id='remove-summary'
  slip.append(el('div','countermark',pastry?'My sets':'Favorites'),row,summary)
  const foot=el('div','removal-actions')
  const cancel=button('Cancel',()=>dialog.close('cancel'),'action')
  cancel.autofocus=true
  const drop=button('Remove',()=>dialog.close('remove'),'action primary')
  foot.append(cancel,drop)
  dialog.append(header,slip,foot)
  book.append(dialog)
  return new Promise(resolve=>{
    dialog.onclose=()=>{
      const confirmed=dialog.returnValue==='remove'&&canDelete()&&trigger.isConnected&&book.open
      dialog.remove()
      if(!confirmed&&book.open)trigger.focus({preventScroll:true})
      resolve(confirmed)
    }
    dialog.showModal()
    cancel.focus({preventScroll:true})
  })
}
function card(item,fn){
  const b=button('',fn,'card')
  const desc=el('div')
  desc.append(el('strong','',item.saved?()=>item.name:item.name),el('span','',item.note||flavor(item.mix)))
  b.append(miniature(item.mix),desc)
  if(item.guest){
    const image=el('img','patron')
    image.src='art/guest-'+item.id+'.webp'
    attr(image,'alt',item.guest)
    b.append(image)
  }
  return b
}
const ui={el,button,pages,book,openPage,openMenu,card,update,recipe,notice,getMix:()=>mix,getCount:()=>n,getName:()=>name,pressed,reviewText,vignette,removal}
const kitchen=home(ui)
const pastries=patisserie({...ui,kitchen})
const counterShop=shop({...ui,pastries})
pastries.bind(counterShop)
$('#shop').onclick=counterShop.lobby
$('#desserts').onclick=()=>pastries.open()
function openMenu(){
  openPage('menu','House menu','Cherry Float · Seasonal café')
  const shift=button('',counterShop.lobby,'shift-sign')
  shift.append(el('small','','Three guests every day'),el('strong','','Open shop  ›'))
  const tabs=el('div','tabs')
  const shelf=el('div','grid')
  const seasonsBar=el('div','season-bar')
  const info=el('p','intro')
  let season=seasonOf(new Date())
  function show(special){
    pressed(house,!special)
    pressed(calendar,special)
    seasonsBar.hidden=!special
    for(const [i,b] of Array.from(seasonsBar.children).entries())pressed(b,i===season)
    shelf.classList.toggle('seasonal',special)
    put(info,special?'A different four-drink collection for every season. Each one belongs to a regular.':'Choose a float, change any ingredient or serve it as it is.')
    shelf.replaceChildren()
    const list=special?specials.filter(item=>item.season===season):menu
    for(const item of list)shelf.append(card(item,()=>update(item.mix,'menu',t(item.name),1)))
  }
  const house=button('Classics',()=>show(false),'choice')
  const calendar=button('Seasons',()=>show(true),'choice')
  tabs.append(house,calendar,button('Pantry',()=>kitchen.open(),'choice'))
  seasons.forEach((title,i)=>seasonsBar.append(button(title,()=>{season=i;show(true)},'choice')))
  pages.append(shift,tabs,seasonsBar,info,shelf)
  show(false)
}
$('#menu').onclick=openMenu

function pick(group){
  const liquid=group==='base'
  openPage(group,liquid?'Choose the base':'Choose a scoop',liquid?'Base & syrup measure':'Ice cream · 65 g')
  const choices=el('div','grid')
  let draft={...mix}
  function render(){
    for(const b of choices.children)pressed(b,draft[group]===b.dataset.id)
    for(const b of $$('.strength button'))pressed(b,Number(b.dataset.ml)===draft.ml)
    for(const b of choices.children)b.firstElementChild.replaceWith(miniature({...draft,[group]:b.dataset.id}))
  }
  for(const [id,option] of Object.entries(liquid?base:scoop)){
    const b=card({name:option.title,note:option.note,mix:{...mix,[group]:id}},()=>{
      draft[group]=id
      render()
    })
    b.dataset.id=id
    choices.append(b)
  }
  pages.append(choices)
  if(liquid){
    const bar=el('div','strength')
    for(const [ml,title] of Object.entries(sweetness)){
      const b=button(title,()=>{draft.ml=Number(ml);render()},'choice')
      b.dataset.ml=ml
      b.append(el('span','',ml+' ml'))
      bar.append(b)
    }
    pages.append(el('h2','',syrup[mix.syrup].title+' syrup'),bar)
  }
  const apply=button('Apply to glass',()=>{
    if(draft[group]===mix[group]&&draft.ml===mix.ml)book.close()
    else update(draft,group)
  },'action primary full')
  pages.append(apply)
  render()
}
$('#base').onclick=()=>pick('base')
$('#scoop').onclick=()=>pick('scoop')

const matches=matching({...ui,kitchen,pressed,serving:()=>serving})
let pendingHandoff=[]
function previewCard(){
  openPage('handoff','From Chat','Saved selection')
  pages.append(el('p','intro','Choose a recipe to replace the float on the counter. Your saved recipes stay unchanged.'))
  if(!pendingHandoff.length)pages.append(el('p','intro','No readable float in this selection. Try another saved card.'))
  for(const item of pendingHandoff){
    pages.append(card({...item,saved:true,note:count(item.n)+' · '+flavor(item.mix)},()=>{
      update(item.mix,'menu',item.name,item.n)
      pendingHandoff=[]
      recipe()
    }))
  }
}

let revision=0
async function library() {
  openPage('saved','Favorites','Your recipe box')
  const token=++revision
  const toolbar=el('div','row')
  const review=button('Review in Chat',async()=>{
    try{
      if(!(await cove.ui.reviewContext()).ok)throw new Error()
    }catch{notice('Review unavailable. Open Cherry Float with @ in Chat.')}
  })
  review.id='review'
  review.hidden=!supports('ui.reviewContext')
  toolbar.append(button('Save current float',()=>recipe(),'action primary'),review,button('My sets',pastries.library,'link'))
  const list=el('div','favorites')
  const empty=vignette(14,'The first card is yours','Serve a float or import a recipe to start your collection.')
  empty.hidden=true
  const info=el('p','intro','Opening favorites…')
  info.id='favoriteStatus'
  const more=button('Show older recipes',()=>load(),'action full')
  more.hidden=true
  pages.append(toolbar,info,empty,list,more)
  let before
  async function load(){
    more.disabled=true
    try{
      const rows=await favorites(before)
      if(token!==revision)return
      if(!before)empty.hidden=!!rows.length
      put(info,storageNote()||(!rows.length&&!before?'Serve your first float and give it a name to keep it here.':'Choose a float to remake it. Your saved batch size is included.'))
      for(const item of rows){
        const row=el('div','saved-row')
        const remove=button('×',async()=>{
          if(!await removal(remove,item))return
          remove.disabled=true
          try{
            if(await removeFavorite(item)&&pages.contains(remove))await library()
          }catch{notice('Could not confirm removal. Reopen Favorites to check.')}
          finally{remove.disabled=false}
        },'round remove')
        attr(remove,'aria-label',()=>t('Remove')+' '+item.name)
        remove.hidden=!canDelete()
        row.append(card({...item,saved:true,note:count(item.n)+' · '+flavor(item.mix)},()=>update(item.mix,'menu',item.name,item.n)),remove)
        list.append(row)
        before=item.id
      }
      more.hidden=rows.length<24
    }catch{
      put(info,storageNote()||'Could not read favorites. Reopen this app in Cove to try again.')
    }finally{more.disabled=false}
  }
  await load()
}
$('#saved').onclick=library

function recipe(served=false,showList=false){
  openPage('ticket',served?'Freshly served':'Float recipe','Cherry Float · Order ticket')
  let original={name,n,stock:new Set(stock)}
  undoTicket=()=>{
    name=original.name
    n=original.n
    stock=original.stock
    paint()
  }
  const head=el('div','ticket-head')
  const field=el('input')
  field.type='text'
  field.id='name'
  field.value=name||t(label(mix))
  watch(field,()=>{if(!name&&!field.dataset.edited)field.value=t(label(mix))})
  field.autocomplete='off'
  field.dir='auto'
  field.maxLength=80
  const caption=el('label','eyebrow','Name your float')
  caption.htmlFor='name'
  const edit=el('div','edit')
  const line=el('div','row')
  const save=button('♡  Save favorite',async()=>{
    const value=cleanName(field.value)
    if(!value){field.focus();notice('Give this float a name first.');return}
    name=field.value=value
    paint()
    save.disabled=true
    save.dataset.busy='true'
    try{
      const batch=n
      const result=await saveFavorite(value,mix,batch)
      original={...original,name:value,n:batch}
      if(field.value===value&&n===batch){
        put(save,'♥  Saved')
        save.dataset.saved='true'
      }
      if(pages.contains(save))notice(result.changes===0?'Already in Favorites.':'Saved to Favorites.')
    }catch{
      if(pages.contains(save))notice('Save could not be confirmed. Check Favorites before retrying.')
    }finally{
      delete save.dataset.busy
      save.disabled=!canSave()||Boolean(save.dataset.saved)
    }
  },'action primary')
  save.id='save'
  const note=el('p','aside',storageNote())
  note.id='storage'
  note.hidden=!note.textContent
  save.disabled=!canSave()
  const openingName=field.value,openingCount=n
  if(canRead())hasFavorite(openingName,mix,n).then(exists=>{
    if(!exists||!pages.contains(save)||field.value!==openingName||n!==openingCount||save.dataset.busy)return
    put(save,'♥  Saved')
    save.dataset.saved='true'
    save.disabled=true
  }).catch(()=>{})
  field.oninput=()=>{
    field.dataset.edited='true'
    name=cleanName(field.value)
    put(save,'♡  Save favorite')
    delete save.dataset.saved
    save.disabled=!canSave()||Boolean(save.dataset.busy)
    paint()
  }
  const guide=button('Kitchen mode',walkthrough,'link')
  guide.id='guide'
  line.append(save,guide,button('My favorites',library,'link'))
  edit.append(caption,field,line,note)
  head.append(miniature(mix),edit)
  const stepper=el('div','counter')
  function resize(by){
    n+=by
    delete save.dataset.saved
    save.disabled=!canSave()||Boolean(save.dataset.busy)
    put(save,'♡  Save favorite')
    render()
  }
  const minus=button('−',()=>resize(-1),'round')
  const plus=button('+',()=>resize(1),'round')
  attr(minus,'aria-label','One fewer glass')
  attr(plus,'aria-label','One more glass')
  const total=el('output')
  stepper.append(minus,total,plus)
  let shopping=showList
  const tabs=el('div','tabs')
  const directions=button('Recipe',()=>{shopping=false;render()},'choice')
  const list=button('Shopping list',()=>{shopping=true;render()},'choice')
  tabs.append(directions,list)
  const body=el('div','order')
  const pantry=button('Pantry & swaps',()=>kitchen.open(true),'link')
  const footer=el('div','foot')
  const draft=button('',()=>reviewDraft(shopping),'action primary')
  draft.id='draft'
  draft.hidden=!supports('chat.addToDraft')
  const done=button('Back to counter',()=>book.close(),'action')
  footer.append(done,draft)
  pages.append(head,tabs,stepper,body,footer)
  function render(){
    minus.disabled=n<=1
    plus.disabled=n>=12
    put(total,count(n))
    pressed(directions,!shopping);pressed(list,shopping)
    const lines=due(mix,n,kitchen.value)
    body.replaceChildren()
    body.dataset.mode=shopping?'shopping':'recipe'
    body.append(el('div','countermark',shopping?'Market list':'Cherry Float'))
    const prompt=el('p','aside')
    function pending(){
      const left=lines.filter(row=>row.need&&!stock.has(row.id)).length
      put(prompt,left?'Check what you have. Only unchecked items go on the list.':'Everything is on hand.')
      draft.disabled=shopping&&!left
      put(draft,shopping?'Review list for Chat':'Review recipe for Chat')
    }
    if(shopping)body.append(prompt)
    for(const {id,qty,title,need,have,full,fullTitle} of lines){
      const row=el(shopping?'label':'div','ingredient')
      if(shopping){
        const check=el('input')
        check.type='checkbox'
        check.checked=!need||stock.has(id)
        check.disabled=!need
        check.onchange=()=>{check.checked?stock.add(id):stock.delete(id);pending()}
        row.append(check)
      }
      const text=el('span','',shopping?title:fullTitle)
      if(shopping&&have)text.append(el('small','',full.replace(/^\d+/,String(have))+' on hand · '+full+' required'))
      row.append(text,el('i'),el('b','',shopping?qty:full))
      body.append(row)
    }
    if(shopping)body.append(pantry)
    if(!shopping){
      const ordered=el('ol')
      for(const step of steps(mix))ordered.append(el('li','',step))
      body.append(el('h2','','For each glass'),ordered,pantry)
    }
    pending()
  }
  render()
}
// Keep the same glass and step when switching between the list and the guide.
let progress={}
function walkthrough(){
  const key=JSON.stringify([mix,n])
  if(progress.key!==key)progress={key,step:0}
  openPage('kitchen','Kitchen mode',name?()=>name:label(mix))
  const slip=el('section','order guide')
  const back=button('Back to recipe',()=>recipe(),'link')
  const again=button('Previous step',()=>advance(-1))
  const next=button('Mark step done',()=>advance(1),'action primary')
  next.id='advance'
  const line=el('div','foot')
  line.append(again,next)
  const title=el('div','countermark')
  const glass=el('div','glass-model')
  const marks=el('div','guide-stamps')
  marks.setAttribute('aria-hidden','true')
  const prompt=el('p','hand')
  const live=el('div')
  live.setAttribute('aria-live','polite')
  live.append(title,prompt)
  slip.append(glass,marks,live)
  pages.append(back,slip,el('p','aside','Back to the recipe at any time. Your place is saved here.'),line)
  function advance(delta){
    if(progress.step===n*3&&delta>0)progress.step=0
    else progress.step=Math.max(0,Math.min(n*3,progress.step+delta))
    const {step}=progress
    const done=step===n*3
    const i=step%3,cup=Math.floor(step/3)+1
    again.disabled=step===0
    glass.replaceChildren(miniature(mix,done?3:i))
    put(title,done?'Ready to serve':'Glass '+cup+' of '+n+' · Step '+(i+1)+' of 3')
    marks.replaceChildren(...Array.from({length:n},(_,index)=>el('b',index<cup-1?'complete':index===cup-1?'current':'',index<cup-1?'✓':String(index+1))))
    put(prompt,done?count(n)+' · '+flavor(mix):steps(mix)[i])
    put(next,done?'Start mixing':i===2&&cup<n?'Mix another glass':i===2?'Done':'Mark step done')
    pages.scrollTop=0
    const overflow=prompt.getBoundingClientRect().bottom-line.getBoundingClientRect().top+14
    if(overflow>0)pages.scrollTop=Math.min(overflow,live.offsetTop)
  }
  advance(0)
}
function reviewDraft(shopping) {
  const value=ticket(name||label(mix),mix,n,shopping?stock:null,shopping?due(mix,n,kitchen.value).filter(row=>row.need):null)
  reviewText(shopping?'Shopping list':'Recipe',value,()=>recipe(false,shopping))
}
function reviewText(title,value,back,keepName=name){
  openPage('draft',title,'Review Chat draft')
  const field=el('textarea')
  attr(field,'aria-label','Draft text')
  field.value=draftText(value,keepName)
  watch(field,()=>{if(!field.dataset.edited)field.value=draftText(value,keepName)})
  field.oninput=()=>{field.dataset.edited='true'}
  field.maxLength=4000
  field.rows=15
  field.spellcheck=false
  const send=button('Add to draft',async()=>{
    if(!field.value.trim()){notice('Enter some text to add.');return}
    send.disabled=true
    try{
      if(!(await cove.chat.addToDraft(field.value.trim())).ok)throw new Error()
      if(pages.contains(send))book.close()
      notice('Added to your Chat draft. Nothing sent.')
    }catch{
      send.disabled=false
      notice('Could not add to the draft. Check Chat access and the open conversation.')
    }
  },'action primary')
  send.id='add'
  send.hidden=!supports('chat.addToDraft')
  const footer=el('div','foot')
  footer.append(button('Back',back),send)
  pages.append(vignette(2,'Ready for Chat','Edit the slip before adding it to your draft. Only you can send it.'),field,footer)
}

let handoffId,accepted=false,waiting=false
function offer(){
  if(book.open||serving||!waiting)return
  waiting=false
  if(pendingHandoff.length)previewCard()
}
book.addEventListener('close',offer)
let lastStorage
function context(ctx){
  if(ctx.surface)document.body.dataset.surface=ctx.surface
  const status=storageNote()
  if(canRead()&&status!==lastStorage)kitchen.refresh()
  if(!canRead())kitchen.invalidate()
  if($('#keep-pantry'))$('#keep-pantry').disabled=!canSave()
  if(book.open && book.dataset.page==='saved' && status!==lastStorage){
    if(status && $('#favoriteStatus'))put($('#favoriteStatus'),status)
    if(canRead())library()
  }
  lastStorage=status
  if($('#storage')){
    put($('#storage'),storageNote())
    $('#storage').hidden=!storageNote()
  }
  if($('#share-set'))$('#share-set').hidden=!supports('chat.addToDraft')
  const save=$('#save')||$('#save-set')
  if(save)save.disabled=!canSave()||Boolean(save.dataset.saved)||Boolean(save.dataset.busy)
  if($('#add'))$('#add').hidden=!supports('chat.addToDraft')
  if($('#draft'))$('#draft').hidden=!supports('chat.addToDraft')
  if($('#review'))$('#review').hidden=!supports('ui.reviewContext')
  if(!canDelete())$('#removal')?.close('cancel')
  $$('.remove').forEach(b=>b.hidden=!canDelete())
  matches.receive(ctx)
  if(ctx.surface!=='panel')return
  if(ctx.handoff&&ctx.handoff.id!==handoffId){
    handoffId=ctx.handoff.id
    accepted=true
    pendingHandoff=handoff(ctx.handoff)
    if(!pendingHandoff.length){notice('Could not read this saved float. Your glass is unchanged.');return}
    waiting=true
  }else if(!accepted&&!ctx.browserSelection&&typeof ctx.suggestedText?.text==='string'){
    accepted=true
    matches.suggest(ctx.suggestedText)
  }
  offer()
}
start(context).catch(()=>notice('Cove did not connect. Reopen Cherry Float for saving and Chat.'))
