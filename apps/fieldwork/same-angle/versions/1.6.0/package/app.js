"use strict"
const dockArt={
 compare:'<rect x="2.5" y="5" width="21" height="16" rx="3"/><path class="inkFill" d="M13 5h7.5q3 0 3 3v10q0 3-3 3H13Z"/><path d="M13 2v22M6 13l2-2m-2 2 2 2"/><path class="knockout" d="m18 11 2 2-2 2"/>',
 sheet:'<rect class="inkFill" x="3.5" y="3.5" width="8" height="8" rx="1.7"/><rect class="inkFill" x="14.5" y="3.5" width="8" height="8" rx="1.7"/><rect class="inkFill" x="3.5" y="14.5" width="8" height="8" rx="1.7"/><path d="m14.5 18 2.8 3 5.5-6"/>',
 guide:'<path class="inkFill" d="M13 6Q8 2 2.5 4.8v16Q8 18 13 22q5-4 10.5-1.2v-16Q18 2 13 6Z"/><path class="knockout" d="M13 6v15M6 9h3m-3 4h3m8-4h3m-3 4h3"/>'
}
const presets={
 Kitchen:['Room overview','Sink & seal','Cabinet fronts','Countertop','Floor edges','Appliances'],
 Entry:['Doorway overview','Lock & handle','Threshold','Wall by door','Floor finish'],
 Bathroom:['Room overview','Basin & taps','Shower grout','Bath seal','Floor edges','Mirror'],
 Lounge:['Room overview','Window ledge','Floor finish','Walls & trim','Sofa fabric']
}
const verdicts=['Already visible','Changed','Unclear','Retake']
const demo=[
 ['Room overview','Changed','A potted herb stands beside three books.','The shelf is empty to the left of the books.','The herb pot is gone in the later photo.'],
 ['Herb shelf','Changed','A clay pot sits near the window.','The books are still there. The pot is gone.','The shelf beside the books is now empty.'],
 ['Tea bowls','Changed','Two tea bowls sit to the right of the books.','Only the blue bowl remains.','Only the blue bowl remains in the later photo.'],
 ['Tile by sink','Unclear','Sunlight falls across the tiles near the tap.','Glare covers the same area.','Glare hides the glaze. Check again in softer light.'],
 ['Lower cabinet','Retake','An indigo towel hangs over the door.','A beige towel covers the same spot.','Retake with the towel off the door.'],
 ['Countertop','','Iron kettle and cutting board on the wood counter.','','']
].map(([name,decision,a,b,note],i)=>({id:'sample'+i,roomId:'sample',room:'Kitchen',name,decision,note,seq:i,pin:DEMO_PINS[i],first:{date:'2024-04-16',note:a,photoId:'first'+i},later:b?{date:'2025-04-15',note:b,photoId:'later'+i}:null}))
let checking=false,tab='compare',roomId='',current='',draft,needOnly=false,token=0
const availability=new Map(Object.keys(STILLS).map(k=>[k,true]))
const sample=()=>roomId==='sample'
const rooms=()=>Array.from(new Map(rows.map(r=>[r.roomId,r.room])),([key,label])=>({key,label})).reverse()
const items=()=>sample()?demo:rows.filter(r=>r.roomId===roomId).sort((a,b)=>a.seq-b.seq)
const spot=()=>items().find(r=>r.id===current)||items()[0]
const canChange=()=>!sample()&&writable()
const awaiting=r=>[r.first,r.later].some(f=>f?.photoId&&!availability.has(f.photoId))
const offline=r=>[r.first,r.later].some(f=>f?.photoId&&availability.get(f.photoId)==='offline')
const fileOk=f=>!!f?.photoId&&availability.get(f.photoId)===true
const hasPair=r=>fileOk(r.first)&&fileOk(r.later)
const reviewed=r=>hasPair(r)&&!!r.note&&verdicts.slice(0,3).includes(r.decision)
const openItem=r=>!reviewed(r)||r.decision==='Unclear'
const stateOf=r=>awaiting(r)?'Checking…':offline(r)?'Unavailable':!fileOk(r.first)?r.first?'Earlier missing':'Need earlier':!fileOk(r.later)?r.later?'Later missing':'Need later':r.decision||'Review pair'
const stateIcon=r=>!openItem(r)?'CircleCheck':hasPair(r)&&r.decision==='Retake'?'RotateCcw':hasPair(r)&&r.decision==='Unclear'?'CircleHelp':'CircleDashed'
const formatNum=i=>String(i+1).padStart(2,'0')
const raw=async id=>id?(Object.hasOwn(STILLS,id)?STILLS[id]:await photos.read(id)):null
async function readImage(id){
 const url=await raw(id)
 return url?photos.load(url):null
}
const mayCapture=()=>!ctx().phone||(writable()&&can('camera.capture')&&can('media.put'))
function roomControl(){
 return `<div class="row room">${act('rooms','<svg aria-hidden="true" class="shoji" width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"><rect x="2" y="2" width="18" height="18" rx="1.6"/><path d="M11 2v18M2 8h18M2 14h18"/><path stroke-width=".95" d="M6.5 2v12M15.5 2v12"/></svg>'+'<span>'+roomText(spot().room)+'</span>'+icon('ChevronDown',14),'roomBtn')}${sample()?'<span class="stamp">AI demo</span>':''}</div>`
}
function meter(){
 const set=items(),count=set.filter(reviewed).length
 return `<div class="line"><h3>Room progress</h3><b>${count}/${set.length} reviewed</b></div>
 <div class="ticks">${set.map(r=>`<span class="${!openItem(r)?'complete':hasPair(r)?'warn':''}"></span>`).join('')}</div>
 <small>${set.filter(r=>r.decision==='Retake').length} retake · ${set.filter(r=>!hasPair(r)).length} incomplete · ${set.filter(r=>r.decision==='Unclear'&&hasPair(r)).length} unclear</small>`
}
function focusStrip(){
 const wrap=$('#rail .spotlist'),s=wrap?.querySelector('.chosen')
 if(!ctx().phone||!s)return
 const rail=wrap.getBoundingClientRect(),cell=s.getBoundingClientRect()
 if(cell.left<rail.left+5||cell.right>rail.right-5)wrap.scrollLeft+=cell.left-rail.left-(wrap.clientWidth-cell.width)/2
}
function spotList(){
 if(ctx().phone)return `<div class="spotlist" role="group" aria-label="Photo positions">${items().map((r,i)=>{
 const empty=!r.first&&!r.later
 const tile=empty?'<span class="thumb planThumb"><small>'+formatNum(i)+'</small><b>'+roomText(r.name)+'</b></span>':thumbnail(r,i)
 return act('spot:'+r.id,tile,'spot '+(r.id===current?'chosen ':'')+(empty?'planned ':'')+(openItem(r)?'attention':''),'aria-pressed="'+(r.id===current)+'" aria-label="'+esc(formatNum(i)+' '+(sample()?tr(r.name):r.name)+' · '+tr(stateOf(r)))+'"')
 }).join('')}${canChange()&&items().length<12?act('addSpot',icon('Plus',16)+'Add spot','moreSpot'):''}</div>`
 return `<div class="bar">${meter()}</div>
 <div class="spotlist">${items().map((r,i)=>act('spot:'+r.id,`${thumbnail(r,i)}<span>${roomText(r.name)}<small>${stateOf(r)}</small></span>${icon(stateIcon(r),18)}`,`spot ${r.id===current?'chosen':''} ${openItem(r)?'attention':''}`,'aria-pressed="'+(r.id===current)+'"')).join('')}</div>
 <div class="line listfoot">${canChange()?act('addSpot',icon('Plus')+'Add spot','link'):act('guide',icon('Info')+'How it works','link')}${sample()&&writable()?act('new','Start a room '+icon('ArrowRight',15),'link'):act('nav:sheet',icon('FileText')+'Room sheet','link')}</div>`
}
function infoView(r){
 if(ctx().phone&&!checking&&!offline(r)){
 if(!r.first&&!r.later)return ''
 if(hasPair(r))return `<div class="visitNotes">${act('showNotes',icon('BookOpenText',18)+'Visit notes'+icon('ChevronDown',17),'noteLink','aria-expanded="false" aria-controls="notes"')}<div id="notes" hidden>${dateCards(r)}</div></div>`
 }
 return dateCards(r)
}
function dateCards(r){
 if(checking||offline(r))return ''
 return `<div class="two cards">${['first','later'].map((k,i)=>{
 const v=r[k],label=i?'Later':'Earlier',bad=v&&!fileOk(v)
 return `<div class="frameCard"><div class="line"><span class="eyebrow">${label}</span>${canChange()&&(mayCapture()||fileOk(v))?tool('visit:'+k,bad||!v?'Camera':'Pencil','Edit '+label.toLowerCase()+' visit','quiet'):''}</div>
 <b>${v?fmt(v.date):'No date yet'}</b><p>${bad?'Photo unavailable. ':''}${v?.note&&!sample()?userText(v.note):esc(v?.note||(i?'Return to this angle.':'Choose a fixed edge.'))}</p>
 ${canChange()&&mayCapture()&&!ctx().phone&&!v?act('visit:'+k,icon('Camera',14)+'Add photo','link'):''}</div>`
 }).join('')}</div>`
}
function reviewBlock(r){
 if(ctx().phone&&!checking&&!offline(r)){
 const review=hasPair(r)&&(canChange()||sample())
 const state=hasPair(r)&&!r.decision?'Ready to review':stateOf(r),hint=!hasPair(r)&&canChange()&&!mayCapture()?'Enable Phone camera and photo access on your Mac to add images.':r.note||(hasPair(r)?'What looks different between these two visits?':!r.first?'Start with a wide view. Add a short note about where you stood.':'Match the earlier angle when you return.')
 return `<div class="observation"><div class="line"><b class="result ${openItem(r)?'todo':r.decision==='Changed'?'observed':''}">${icon(!openItem(r)&&r.decision==='Changed'?'ArrowLeftRight':stateIcon(r),18)}${esc(state)}</b><div class="row">${review?act('review',icon('Pencil',15)+(r.decision?'Edit review':'Review pair'),'link'):''}${!sample()&&canChat()?tool('share','Send','Review this spot for Chat','quiet'):''}</div></div><p>${hint&&hint===r.note&&(!sample()||r.customNote)?userText(hint):esc(hint)}</p></div>`
 }
 if(checking)return '<div class="read" role="status">Opening saved photos…</div>'
 if(offline(r))return '<div class="read">Could not reach the photo library. Reconnect to your Mac and refresh.</div>'
 return `<div class="line verdict"><div class="row"><span class="pill ${openItem(r)?'amber':''}">${icon(stateIcon(r),15)}${stateOf(r)}</span><span>${r.note&&(!sample()||r.customNote)?userText(r.note):esc(r.note||(!hasPair(r)?'Add both photos to compare.':'Write a short note about what you see.'))}</span></div><div class="row">
 ${(canChange()||sample())&&hasPair(r)?act('review',icon('Pencil',14)+(r.decision?'Edit review':'Review pair'),'primary'):''}
 ${!sample()?tool('share','Send','Review this spot for Chat'):''}</div></div>`
}
function nextButton(r){
 if(sample())return act('nav:sheet',icon('FileText',16)+'View report','quiet')
 if(!canChange())return ''
 if(checking)return '<small>Loading photos…</small>'
 if(offline(r))return act('refresh',icon('RefreshCw')+'Retry photos')
 if(!r.first&&!r.later)return act('guide',icon('Focus')+'Framing tips','quiet')
 if(!fileOk(r.first)||!fileOk(r.later)){
 const k=fileOk(r.first)?'later':'first'
 return act('visit:'+k,icon('Camera')+(k==='first'?'Earlier photo':'Later photo'),'primary')
 }
 return act('review',icon('Pencil',15)+(r.decision?'Edit review':'Review pair'),'primary')
}
function nextOpenLink(){
 const set=items(),count=set.filter(openItem).length
 if(set.some(r=>awaiting(r)||offline(r)))return ''
 return set.some(a=>a.id!==current&&openItem(a))?act('unresolved',count+' open '+icon('ArrowRight',15),'link','aria-label="Next spot needing attention, '+count+' open"'):''
}
function comparePhone(r,i){
 const count=items().length
 return `<div class="worktop"><div class="line sceneHead">${roomControl()}${languageTool()}
 <div class="stepper">${tool('step:-1','ChevronLeft','Previous spot','quiet')}<span><b>${formatNum(i)}</b> / ${formatNum(count-1)}</span>${tool('step:1','ChevronRight','Next spot','quiet')}</div></div>
 <div class="line photoTitle"><h1>${roomText(r.name)}</h1>${canChange()?tool('rename','Pencil','Edit spot','quiet'):''}<span class="openLink">${nextOpenLink()}</span></div></div>
 <section class="monitor"><div id="viewer"></div><aside id="rail">${spotList()}</aside>
 <div id="detail">${reviewBlock(r)+infoView(r)}</div></section>`
}
function compare(){
 const i=items().findIndex(r=>r.id===current),r=spot()
 if(ctx().phone)return comparePhone(r,i)
 return `<div class="line intro">${roomControl()}<div class="row"><div id="next">${nextButton(r)}</div>${canChange()?tool('rename','Pencil','Edit spot','quiet'):''}${tool('step:-1','ChevronLeft','Previous spot')}<b>${i+1} / ${items().length}</b>${tool('step:1','ChevronRight','Next spot')}</div></div>
 <div class="workspace"><section class="film">
 <div class="line caption"><h1>${roomText(r.name)}</h1>${items().some(a=>a.id!==current&&openItem(a))?act('unresolved','Next open '+icon('ArrowRight',14),'link'):'<small>Spot '+formatNum(i)+'</small>'}</div>
 <div id="viewer"></div><div id="detail">${reviewBlock(r)+infoView(r)}</div>
 </section><aside id="rail">${spotList()}</aside></div>`
}
function roomSheet(){
 if(ctx().phone)return contactSheet()
 const set=items()
 return `<div class="line intro">${roomControl()}<div class="row">${ctx().phone&&!can('media.export')?'<small>Export from your Mac</small>':act('pdf',icon('FileDown')+'Export PDF','primary')+act('album',icon('FolderArchive')+'Photos ZIP')}</div></div>
 <div class="sheethead"><div class="stack"><h1>Room sheet</h1><p>${sample()?'AI images with fictional dates. Changes reset when you reopen.':'Dates and descriptions are entered manually. Keep the original files separately.'}</p></div><div class="bar">${meter()}</div></div>
 <div class="line splitrow">${seg('filter',[['all','All spots'],['open','Needs attention']],needOnly?'open':'all')}${canChange()?act('addSpot',icon('Plus')+'Add spot'):''}</div>
 <div class="slist">${set.map((r,i)=>needOnly&&!openItem(r)?'':act('spot:'+r.id,`<span class="sheetSpot">${thumbnail(r,i)}<span><small>Spot ${formatNum(i)}</small><b>${roomText(r.name)}</b></span></span>
 ${['first','later'].map((k,j)=>`<span><small>${j?'Later':'Earlier'}</small><b>${fileOk(r[k])?fmt(r[k].date):r[k]?awaiting(r)?'Checking…':offline(r)?'Unavailable':'Photo missing':'Awaiting photo'}</b></span>`).join('')}
 <span class="pill ${openItem(r)?'amber':''}">${icon(stateIcon(r),15)}${stateOf(r)}</span>${icon('ChevronRight')}`,'sheetrow')).join('')||'<p>All pairs have a review and no open flags.</p>'}</div>
 <p class="footnote">The PDF includes all planned spots, dates, notes, manual markers and uncropped previews. ZIP includes the available photos as received from Cove. Database backups omit photos.</p>`
}
function guidePage(){
 if(ctx().phone)return fieldGuide()
 return `<section class="manual"><div class="eyebrow">Field guide / 01</div><h1>Make the second shot match.</h1>
 <div class="tips">${[['Scan','Start wide','Stand in a doorway. Include two fixed edges, such as a cabinet corner and a window sill. Note where you stood.'],['Crosshair','Move closer','Give each detail its own spot. Match height, distance, orientation and light. Include an object of known size.'],['ListChecks','Write it down','Describe what you see on both visits. Record cleanliness separately in words. If glare hides a mark, request a retake.']].map(([k,h,t])=>`<div class="box stack">${icon(k,26)}<h2>${h}</h2><p>${t}</p></div>`).join('')}</div>
 <div class="two context"><div class="stack"><h2>Why pair a photo with a note?</h2><p>In England’s 2024 Private Landlord Survey, landlords who registered deposits directly and withheld some or all of the most recent deposit could give several reasons. These percentages overlap and cannot estimate your risk.</p>
 ${[['Damage to property or contents',63],['Cleaning for the next tenant',59],['Unpaid rent',31]].map(([s,n])=>`<div><div class="line"><span>${s}</span><b>${n}%</b></div><div class="stat"><span style="width:${n}%"></span></div></div>`).join('')}
 <small>English Private Landlord Survey 2024 · Figure 4.10<br>www.gov.uk/government/statistics/english-private-landlord-survey-2024-main-report/english-private-landlord-survey-2024-main-report</small></div>
 <div class="stack"><h2>Compare with care</h2><p>${ctx().phone?'Drag across the photo to compare. Tap a thumbnail to change spots. Use the crosshair to place a mark, then tap the eye to hide it. Zoom in and drag to move both views together. Your original photos stay unchanged.':'Drag across the photo. Use keys 1, 2 and 3 for earlier, split and later. Focus the divider and use the arrow keys to move it. Use the crosshair to mark a detail on both visits. Check each view for alignment. Use the eye or press M to temporarily hide a mark. After zooming, drag the image to pan both views or use the arrow keys away from the divider. Saved photos are unchanged.'}</p>
 <p>“Unclear” counts as reviewed and stays on the attention list. Retakes and missing photos stay incomplete. A comparison records observations only. It cannot establish cause, liability or costs.</p>
 <p>For live alignment, use an available camera guide. On other versions, look at the saved frame before shooting. An existing photo skips alignment.</p>
 <small>Tenancy Deposit Scheme · A guide to inventories, check-in and check-out reports, pp. 8–9 and 26<br>custodial.tenancydepositscheme.com/public/support/1tds-guide-to-inventories-check-in-and-check-out-reports-v11.pdf</small>
 <div class="row">${act('nav:compare','Back to photos '+icon('ArrowRight'),'primary')}</div></div></div></section>`
}
function render(){
 const generation=++token
 if(!roomId||(!sample()&&!items().length))roomId=rooms()[0]?.key||'sample'
 current=spot().id
 checking=!sample()&&!!(spot().first||spot().later)
 resetView()
 document.body.classList.remove('expanded')
 $('#app').innerHTML=nav('Same Angle',[['compare','Compare'],['sheet','Room sheet'],['guide','Field guide']],tab,act('new',icon('Plus')+'New room','primary'))+(tab==='compare'?compare():tab==='sheet'?roomSheet():guidePage())
 if(tab==='guide')return
 if(ctx().phone&&tab==='sheet')revealRows()
 if(tab==='compare'){viewer();focusStrip()}
 verify(generation).catch(()=>toast('Refresh to check your photos.'))
}
async function verify(generation){
 const selected=spot(),set=items(),others=set.filter(r=>r!==selected)
 const show=async r=>{
 for(const key of ['first','later']){
  const id=r[key]?.photoId
  if(!id||generation!==token)continue
  if((r!==selected||tab!=='compare')&&availability.has(id)&&availability.get(id)!=='offline'&&(thumbs.has(id)||Object.hasOwn(STILLS,id)||key==='later'&&fileOk(r.first)&&!(ctx().phone&&tab==='sheet')))continue
  let url
  try{url=await raw(id)}catch{if(generation===token)availability.set(id,'offline');continue}
  if(generation!==token)return
  availability.set(id,!!url)
  if(url&&(!r.first||key==='first'||!fileOk(r.first)||ctx().phone&&tab==='sheet'))await rememberThumb(id,url).catch(()=>{})
  if(generation!==token)return
  if(r===selected&&tab==='compare')loaded[key]=url
 }
 }
 await show(selected)
 if(generation!==token)return
 checking=false
 if(tab==='compare'){if($('#next'))$('#next').innerHTML=nextButton(selected);viewer();$('#detail').innerHTML=reviewBlock(selected)+infoView(selected)}
 for(const r of others){if(generation!==token)return;await show(r)}
 if(generation!==token)return
 if(tab==='compare'){
 const a=document.activeElement?.dataset?.a,offset=$('#rail .spotlist')?.scrollLeft||0
 $('#rail').innerHTML=spotList()
 if(ctx().phone){
 $('#rail .spotlist').scrollLeft=offset
 $('.openLink').innerHTML=nextOpenLink()
 showSplitDemo()
 }
 focusStrip()
 if(a?.startsWith('spot:'))$$('.spot').find(b=>b.dataset.a===a)?.focus({preventScroll:true})
 }
 else if(ctx().phone){
 const room=$('.contactSheet')
 if(room&&!sample()){
 const set=items()
 if(availableCount(set)||set.some(r=>offline(r)||r.first||r.later)){
 room.querySelector('.slist').innerHTML=roomRows(set)
 room.querySelector('.roomMeter').outerHTML=roomProgress(set)
 }
 }
 }
 else $('#app').innerHTML=nav('Same Angle',[['compare','Compare'],['sheet','Room sheet'],['guide','Field guide']],tab,act('new',icon('Plus')+'New room','primary'))+roomSheet()
}


const choices=Object.keys(presets)
const lengthOf=s=>Array.from(s).length
const inputText=id=>val(id).replace(/\s+/g,' ')
const noteLimit=200
function template(){
 if(ctx().phone)return planType()
 $('#templates').innerHTML=seg('preset',choices.map(x=>[x,x]),draft.type)
 $('#spicks').innerHTML=presets[draft.type].map((s,i)=>act('toggle:'+i,icon(draft.picks.has(i)?'CircleCheck':'Circle',16)+s,draft.picks.has(i)?'picked':'','aria-pressed="'+draft.picks.has(i)+'"')).join('')
}
function newRoom(){
 draft={type:'Kitchen',picks:new Set([0,1,2,3,4,5])}
 sheet('Plan a room',`<div id="templates"></div>${field('roomname','Room name',tr('Kitchen'),'e.g. Garden flat · kitchen')}${ctx().phone?'<div class="line planStats"><h3>Spots to photograph</h3><small id="planCount" aria-live="polite"></small></div>':'<p>Choose the angles you want to repeat. You can rename or add spots later.</p>'}<div class="two" id="spicks"></div>`,act('create',icon('Check')+'Create room','primary'))
 template()
 protectForm(()=>[draft.type,[...draft.picks].sort()])
}
function baseRecord(name,seq,room,roomId){return {room,roomId,name,seq,first:null,later:null,note:'',decision:''}}
async function createRoom(){
 const room=inputText('roomname'),copy=idNew(),picks=Array.from(draft.picks).sort((a,b)=>a-b)
 must(writable(),'Enable editing on your Mac.')
 if(!validField(room&&lengthOf(room)<=36,'roomname','Use a room name of 1–36 characters.'))return
 if(!validField(!rooms().some(x=>x.label.toLowerCase()===room.toLowerCase()),'roomname','Use a unique room name.'))return
 must(picks.length,'Select at least one spot.')
 const statements=picks.map(i=>({sql:'INSERT INTO entries (id,rev,body) VALUES (?,1,?)',params:[idNew(),JSON.stringify(baseRecord(tr(presets[draft.type][i]),i,room,copy))]}))
 await cove.sql.transaction(statements)
 await reloadRows()
 roomId=copy;current='';tab='compare';needOnly=false;closeSheet();render();window.scrollTo(0,0);toast(mayCapture()?'Room ready. Start with the earlier photo.':'Room plan saved.')
}
function spotEditor(create){
 const r=spot()
 draft=create?baseRecord('',Math.max(...items().map(r=>r.seq))+1,r.room,roomId):{...r}
 sheet(create?'Add a spot':'Edit spot',`${field('spotname','Spot name',draft.name,'e.g. Lower drawer, window side')}<p>Use a fixed landmark you can identify on both visits.</p>`,(!create&&!ctx().phone?tool('drop','Trash2','Delete spot','quiet'):'')+act('saveSpot','Save spot','primary'))
 protectForm()
}
async function saveSpot(){
 const n=inputText('spotname')
 if(!validField(n&&lengthOf(n)<=45,'spotname','Use a spot name of 1–45 characters.'))return
 if(!validField(!items().some(r=>r.id!==draft.id&&r.name.toLowerCase()===n.toLowerCase()),'spotname','Choose a different spot name.'))return
 must(draft.id||items().length<12,'A room can have up to twelve spots.')
 current=await saveRow({...draft,name:n})
 tab='compare';closeSheet();render();window.scrollTo(0,0)
}
async function cleanup(...ids){
 for(const id of new Set(ids.filter(Boolean)))try{if(!rows.some(r=>r.first?.photoId===id||r.later?.photoId===id)){await photos.removeUnused(id);availability.delete(id);thumbs.delete(id)}}catch{toast('Record saved. Check photo storage on your Mac.')}
}
function dropSpot(){
 const r=draft
 confirmDrop('Delete '+r.name+'?',(items().length===1?'This is the last spot. The room will also be removed. ':'')+'This removes both visits and any photos that are no longer used.',async()=>{
 await deleteRow(r);closeSheet();current='';render();toast('Spot deleted.')
 await cleanup(r.first?.photoId,r.later?.photoId)
 })
}
function paintVisit(){
 const {ref,url,guide,k}=draft
 const panel=(src,label)=>`<div class="take">${src?'<img alt="'+label+'" src="'+src+'">':icon('Camera',28)}<small>${label}</small></div>`
 $('#takes').innerHTML=`<div class="${ref?'two':''}">${ref?panel(ref,'Earlier reference'):''}${panel(url,k==='first'?'Earlier':'Later')}</div><div class="line">
 ${mayCapture()?act('snap',icon('Camera')+(url?'Replace photo':ctx().phone?'Add photo':'Take photo'),'primary'):'<small>Enable Phone camera on Mac to replace a photo.</small>'}
 ${mayCapture()&&ref&&ctx().cameraReference?act('guideToggle',icon('Focus')+(guide?'Guide on':'Guide off'),guide?'picked':'','aria-pressed="'+guide+'"'):''}</div>
 <small>${ref?(ctx().cameraReference?'The live guide is optional. Picking a saved photo skips alignment.':'Use the earlier frame above to match the view. This camera has no live guide.'):'Check the date yourself. It can differ from the day the photo was added.'}</small>`
}
async function visit(k){
 must(!checking&&!offline(spot()),'Reconnect and refresh to open both records first.')
 must(canChange(),'Open a writable room on this Mac.')
 const r=spot(),old=r[k],ref=k==='later'?loaded.first:null
 draft={r,k,old,ref,url:loaded[k],guide:!!ref&&!!ctx().cameraReference}
 sheet(k==='later'?'Later visit':'Earlier visit',`<h3>${roomText(r.name)}</h3><div class="stack" id="takes"></div>
 ${dateField('taken','Date observed',old?.date||today())}
 ${field('observation',ctx().phone?'Visit note':'Visit note · up to 200 characters',old?.note,'Describe the surface and light. Where did you stand?','text','multiline')}
 ${old||!ctx().phone?'<small>An edit clears this pair’s review. Save a ZIP first to keep the previous photo.</small>':''}`,(old&&!ctx().phone?tool('deleteVisit','Trash2','Remove visit','quiet'):'')+act('saveVisit',icon('Check')+'Save to Mac','primary'))
 paintVisit()
 if(ctx().phone)counter('observation')
 protectForm(()=>draft.url!==loaded[k])
}
async function saveVisit(){
 const {url,k,r,old}=draft,date=val('taken'),note=val('observation'),later=k==='later'
 if(!validField(goodDate(date)&&date<=today(),'taken',ctx().phone?'Choose today or an earlier date.':'Use a valid date through today in YYYY-MM-DD.'))return
 if(!validField(later?(!r.first||date>=r.first.date):(!r.later||date<=r.later.date),'taken','The earlier date must be on or before the later date.'))return
 if(!validField(note&&lengthOf(note)<=noteLimit,'observation','Add a visit note of 1–200 characters.'))return
 must(url,'Add a photo before saving this visit.')
 must(url!==loaded[later?'first':'later'],'This is the same file used for the other visit. Choose the photo from this visit.')
 must(canChange(),'Reconnect and enable editing on this Mac.')
 const photoId=url===loaded[k]?old?.photoId:await photos.save(url)
 must(photoId,'Review the photo again before saving.')
 const changed=photoId!==old?.photoId||old?.date!==date||old?.note!==note
 if(changed){
 try{await saveRow({...r,[k]:{photoId,date,note},decision:'',note:'',pin:old?.photoId&&old.photoId!==photoId?null:r.pin})}catch(e){if(photoId!==old?.photoId)await cleanup(photoId);throw e}
 }
 availability.set(photoId,true);closeSheet();render();toast(ctx().phone?'Visit saved on your Mac.':'Visit saved on this Mac.')
 if(photoId!==old?.photoId)await cleanup(old?.photoId)
}
function deleteVisit(){
 const {k,old,r}=draft
 confirmDrop('Remove this visit?','This clears the pair review and removes the photo if no other visit uses it.',async()=>{
 await saveRow({...r,[k]:null,note:'',decision:'',pin:null})
 closeSheet();render();toast('Visit removed.');await cleanup(old.photoId)
 })
}
function verdictList(){
 $('#decisions').innerHTML=verdicts.map((s,i)=>act('decision:'+i,icon(['CircleCheck','CircleDot','CircleHelp','RotateCcw'][i])+s,s===draft.decision?'picked':'','aria-pressed="'+(s===draft.decision)+'"')).join('')
}
function editReview(){
 const r=spot()
 must(!checking&&loaded.first&&loaded.later&&hasPair(r),'Wait for both photos before reviewing.')
 draft={...r}
 if(ctx().phone)return reviewSheet(r)
 sheet('Review this pair',`<div class="two">${['first','later'].map((k,i)=>`<div class="take"><img alt="${i?'Later':'Earlier'}" src="${loaded[k]}"><small>${fmt(r[k].date)}</small></div>`).join('')}</div>
 <div id="decisions" class="two"></div>${field('comment','Comparison note · up to 200 characters',noteInput(r),'Describe the visible change or what is unclear.','text','multiline')}
 <p>${sample()?'Practice edits reset when you reopen. ':''}Choose Retake for a frame that needs replacing. Unclear stays on the attention list.</p>`,act('saveReview','Save review','primary'))
 verdictList()
 protectForm(()=>draft.decision)
}
async function saveReview(){
 must(draft.decision,'Choose a review status.')
 const note=val('comment')
 if(!validField(note&&lengthOf(note)<=noteLimit,'comment','Write a comparison note of 1–200 characters.'))return
 if(sample())Object.assign(spot(),{decision:draft.decision,...(note!==noteInput(spot())?{note,customNote:true}:{})})
 else await saveRow({...draft,note})
 closeSheet();render();toast(sample()?'Practice review updated.':ctx().phone?'Review saved on your Mac.':'Review saved on this Mac.')
}
function reviewText(r){
 if(uiLang!=='en'){
 const report=[r.room+' / '+r.name]
 for(const [i,k] of ['first','later'].entries()){
 const v=r[k],check=v&&!fileOk(v)?' · '+(!availability.has(v.photoId)?localized('Not checked','\u672a\u6838\u5bf9','\u672a\u78ba\u8a8d','Sin comprobar'):localized('Photo unavailable','\u7167\u7247\u4e0d\u53ef\u7528','\u5199\u771f\u306a\u3057','Foto no disponible')):''
 report.push(tr(i?'Later':'Earlier')+' · '+(v?v.date+' · '+v.note+check:localized('No photo','\u6682\u65e0\u7167\u7247','\u5199\u771f\u306a\u3057','Sin foto')))
 }
 report.push(localized('Status','\u72b6\u6001','\u72b6\u614b','Estado')+' · '+tr(stateOf(r)))
 if(r.note)report.push(localized('Comparison','\u5bf9\u6bd4\u5907\u6ce8','\u6bd4\u8f03\u30e1\u30e2','Comparación')+' · '+r.note)
 return report.join('\n')
 }
 return r.room+' / '+r.name+'\n'+['first','later'].map((k,i)=>(i?'Later':'Earlier')+': '+(r[k]?r[k].date+' · '+r[k].note+(fileOk(r[k])?'':!availability.has(r[k].photoId)?' · Photo recorded, not checked':' · Photo unavailable'):'No photo')).join('\n')+'\nStatus: '+(awaiting(r)?(r.decision||'No review')+' · Photos not checked':stateOf(r))+(r.note?'\nComparison: '+r.note:'')
}
function roomPicker(){
 if(ctx().phone)return chooseRoom()
 sheet('Choose a room',`<div class="stack">${[...rooms(),{key:'sample',label:'Kitchen · AI demo'}].map(r=>act('choose:'+r.key,icon('House')+(r.key==='sample'?esc(r.label):userText(r.label))+(r.key===roomId?icon('Check'):''),r.key===roomId?'picked':'')).join('')}</div>`,writable()?act('new',icon('Plus')+'Plan a room','primary'):'')
}
async function albumFiles(){
 const files=[],missing=[]
 for(const [i,r] of items().entries())for(const k of ['first','later']){
 const v=r[k]
 if(!v?.photoId)continue
 const dataUrl=await raw(v.photoId)
 if(!dataUrl){missing.push(formatNum(i));continue}
 files.push({name:formatNum(i)+'-'+(k==='first'?'earlier':'later')+'-'+v.date+'.jpg',dataUrl})
 }
 must(files.length,'There are no available photos in this room.')
 return {files,missing}
}
async function exportRoom(pdf){
 must(can('media.export'),'Open this copy on Mac and allow file export.')
 const name='Same-Angle-'+(sample()?'Demo-':'')+today()
 let data
 if(pdf)data={name:name+'.pdf',dataUrl:await reportPdf(spot().room,items(),readImage,sample())}
 else{
 const {files,missing}=await albumFiles()
 if(missing.length)return sheet('Some photos are missing',`<p>Unavailable photos in spots ${missing.join(', ')} will be omitted. Export ${files.length} available photos?</p>`,act('partial','Export available','primary'))
 data={name:name+'.zip',files}
 }
 const res=await cove.media.export(data)
 if(ctx().phone&&res?.downloaded)closeSheet()
 toast(res?.downloaded?'Download started. Check your files.':'Export cancelled.')
}
Object.assign(actions,{
 nav(v){$('#toast').hidden=true;tab=v;render();window.scrollTo(0,0)},guide(){actions.nav('guide')},
 rooms:roomPicker,choose(id){roomId=id;current='';needOnly=false;closeSheet();actions.nav('compare')},
 unresolved(){
 const list=items(),index=list.findIndex(s=>s.id===current)
 const next=[...list.slice(index+1),...list.slice(0,index)].find(openItem)
 if(next)actions.spot(next.id)
 else toast('No other spots need attention.')
 },
 spot(id){
 const list=items(),direction=Math.sign(list.findIndex(r=>r.id===id)-list.findIndex(r=>r.id===current))
 const wrap=$('#rail .spotlist'),previous=$('#rail .chosen'),left=wrap?.scrollLeft||0
 if(previous&&current===id&&ctx().phone)return
 current=id;actions.nav('compare')
 const next=$('#rail .spotlist')
 if(next&&wrap&&ctx().phone){next.scrollLeft=left;focusStrip()}
 rise($('#viewer'),direction*15,0,196)
 rise($('.photoTitle h1'),direction*11,0,202)
 rise($('#detail'),0,4,206)
 },step(n){const set=items();actions.spot(set[(set.findIndex(r=>r.id===current)+Number(n)+set.length)%set.length].id)},
 new:newRoom,preset(v){if(choices.map(tr).includes(val('roomname'))||!val('roomname'))$('#roomname').textContent=tr(v);draft.type=v;draft.picks=new Set(presets[v].map((_,i)=>i));template();rise($('#spicks'),0,6);markChoice($('.roomTypes .picked svg'))},
 toggle(i){draft.picks.has(+i)?draft.picks.delete(+i):draft.picks.add(+i);template();markChoice($$('[data-a^="toggle:"]')[+i]?.querySelector('.pickCheck'))},
 create:createRoom,rename(){spotEditor(false)},addSpot(){spotEditor(true)},saveSpot,drop:dropSpot,
 visit,guideToggle(){draft.guide=!draft.guide;paintVisit();markChoice($('[data-a=guideToggle] svg'))},
 async snap(){const url=await photos.capture(draft.guide?draft.ref:null);if(url){draft.url=url;paintVisit();rise($('#takes .take:last-child'),0,5)}},
 saveVisit,deleteVisit,review:editReview,decision(i){draft.decision=verdicts[i];verdictList();if(ctx().phone){reviewHint();rise($('#reviewHint'),0,-4);markChoice($('#decisions .picked svg'))}},saveReview,
 showNotes(el){
 const notes=$('#notes')
 notes.hidden=!notes.hidden
 el.setAttribute('aria-expanded',String(!notes.hidden))
 if(!notes.hidden)rise(notes,0,-7)
 if(!notes.hidden)notes.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 },
 share(){share(reviewText(spot()))},closed(){proofObserver.disconnect();draft=null},
 filter(v){needOnly=v==='open';if(ctx().phone){
 const filters=$('.filters')
 filters.querySelector('.seg').outerHTML=seg('filter',[['all','All spots'],['open','Needs attention']],needOnly?'open':'all')
 $('.slist').innerHTML=roomRows(items());revealRows()
 if(scrollY>filters.offsetTop)window.scrollTo(0,filters.offsetTop)
 }else render()},pdf(){return exportRoom(true)},album(){return exportRoom(false)},
 async partial(){const {files}=await albumFiles();const r=await cove.media.export({name:'Same-Angle-partial.zip',files});closeSheet();toast(r?.downloaded?'Download started.':'Export cancelled.')}
})
start(render,()=>rows.map(r=>({label:r.name,detail:r.room,content:reviewText(r)}))).then(()=>{
 const reload=actions.refresh
 actions.refresh=async()=>{thumbs.clear();for(const k of availability.keys())if(!Object.hasOwn(STILLS,k))availability.delete(k);await reload()}
})

