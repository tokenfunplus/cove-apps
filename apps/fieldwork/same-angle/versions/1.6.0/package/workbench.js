'use strict'
let tipPage=0
const availableCount=set=>set.reduce((n,r)=>n+Number(fileOk(r.first))+Number(fileOk(r.later)),0)
function roomProgress(set){
 const open=set.filter(openItem).length,count=set.length-open
 const flags=set.filter(r=>r.decision==='Retake').length
 const missing=set.filter(r=>!hasPair(r)).length
 const checked=set.every(r=>!awaiting(r)&&!offline(r))
 const arc=(count/set.length*100).toFixed(2)
 return `<div class="roomMeter"><div class="dial"><svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><g class="calibration">${gauge()}</g><circle cx="50" cy="50" r="39" stroke="var(--edge)" stroke-width="4"/><circle cx="50" cy="50" r="39" stroke="var(--gold)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="${arc} 100" transform="rotate(-90 50 50)" opacity="${count?1:0}"/></svg><b>${count}<small> / ${set.length}</small></b></div>
 <div><small>Spots cleared</small><h1>${checked?(open?open+' need'+(open===1?'s':'')+' attention':'All spots cleared'):'Checking photos'}</h1>
 <span>${checked?missing+' incomplete · '+flags+' to retake · '+set.filter(r=>r.decision==='Unclear'&&hasPair(r)).length+' unclear':set.some(offline)?'Reconnect and reload this room.':'Opening saved photos…'}</span></div></div>`
}
function pairThumb(v,label){
 const available=fileOk(v),url=available&&(thumbs.get(v.photoId)||STILLS[v.photoId])
 return `<span class="shotThumb">${url?'<img alt="'+label+'" src="'+url+'">':icon(available?'Images':'Camera',17)}</span>`
}
function roomRows(set){
 const row=(r,i)=>{
 const dates=[r.first,r.later].map(v=>v?fmt(v.date):'').filter(Boolean)
 let line=dates.join(' → ')
 if(dates.length===1)line=(r.first?'Earlier':'Later')+' · '+line
 if(!dates.length)line='No visits yet'
 return act('spot:'+r.id,`<span class="duo"><span class="indexNumber">${formatNum(i)}</span>${pairThumb(r.first,'Earlier')+pairThumb(r.later,'Later')}</span>
 <span class="spotLabel"><small class="spotState ${openItem(r)?'flagged':''}">${icon(stateIcon(r),14)}${stateOf(r)}</small><b>${roomText(r.name)}</b><small>${line}</small></span>
 ${icon('ChevronRight',16)}`,'sheetrow shotRow','aria-label="'+esc((sample()?tr(r.name):r.name)+', '+tr(stateOf(r))+', '+tr(line))+'"')
 }
 return set.map((r,i)=>needOnly&&!openItem(r)?'':row(r,i)).join('')||`<div class="completeRoom">${icon('CircleCheck',36)}<h3>All clear</h3><p>Every pair has a review and no open flags.</p>${act('filter:all','Show all spots','link')}</div>`
}
function contactSheet(){
 const set=items()
 return `<div class="contactSheet">
 <div class="line roomStrip">${roomControl()}${languageTool()}${can('media.export')?act('exports',icon('Share2',16)+'Export','shareSheet'):''}</div>
 ${roomProgress(set)}
 <div class="line filters">${seg('filter',[['all','All spots'],['open','Needs attention']],needOnly?'open':'all')}${canChange()&&set.length<12?tool('addSpot','Plus','Add a spot','quiet'):''}</div>
 <div class="slist">${roomRows(set)}</div>
 <p class="footnote">${sample()?'AI images and fictional dates. Edits reset on reopening.':'These dates and notes are entered by hand. Keep the original photos separately.'}${can('media.export')?'':' Export from this copy on your Mac.'}</p></div>`
}
function exportChoices(){
 const set=items(),photos=availableCount(set)
 const option=(key,glyph,label,detail,disabled=false)=>act(key,icon(glyph,23)+'<span><b>'+label+'</b><small>'+detail+'</small></span>'+icon('ArrowUpRight',17),'exportOption','aria-disabled="'+disabled+'"')
 sheet('Export room',`<div class="roll"><div class="line"><b>${roomText(spot().room)}</b><small>${sample()?'AI demo':set.length+' spots'}</small></div>
 <div class="filmFrames">${set.slice(0,6).map((r,i)=>'<span class="negative">'+pairThumb(fileOk(r.first)?r.first:r.later,'Room preview')+'<small>'+formatNum(i)+'</small></span>').join('')}</div>
 <small>${set.length} planned · ${photos} available photos · ${set.filter(reviewed).length} reviewed</small></div>
 <div class="exportList">${option('pdf','FileDown','Room report · PDF','All spots, visit dates, notes, marks and uncropped previews.')+option('album','FolderArchive','Photo archive · ZIP',photos?'Available photos as received from Cove. No marks or notes.':'Add a photo to enable the archive.',!photos)}</div>
 <p>Exports include the entire room even when the list is filtered. Check the images and notes before sharing.</p>`)
}
const lessons=[
 ['Frame','Start wide','Stand at the doorway. Keep two fixed edges visible, like the window frame and the far cupboard. Note where you stood.'],
 ['Align','Match the edges','Return to the same height. Match the shelf and cabinet edge before comparing details. A live guide is available on supported cameras.'],
 ['Review','Describe the change','The pot left of the books is missing in the later view. Record what you see and mark the same point in both shots. Use Retake if the angle is off.']
]
function lesson(){
 const step=tipPage,caption=lessons[step]
 const graphic=step===0?'<path d="M22 57V24H57 M343 24H378V57 M378 243V276H343 M57 276H22V243" stroke-width="3"/><path d="M133 0V300 M267 0V300 M0 100H400 M0 200H400" opacity=".55"/>':step===1?'<path d="M0 118H400 M289 0V300" stroke-dasharray="4 4"/><circle cx="289" cy="118" r="10" stroke-width="2"/><path d="M200 0V300" stroke="#fff" stroke-width="2"/>':'<circle cx="161" cy="107" r="21" stroke-width="2.5"/><path d="M148 98h26l-4 19h-18z" stroke-width="1.5" stroke-dasharray="3 2"/>'
 return `<div class="lessonImage step${step}"><img src="${step===2?STILLS.later0:STILLS.first0}" alt="AI-generated kitchen">${step===1?'<img class="lessonLater" src="'+STILLS.later0+'" alt="Later view">':''}
 <svg viewBox="0 0 400 300" stroke="#ffd26f" stroke-width="1.5" fill="none" aria-hidden="true">${graphic}</svg><span>AI demo</span>${step===2?'<img src="'+STILLS.first0+'" class="lessonBefore" alt="" aria-hidden="true">'+act('peekLesson',photoTabs('later'),'peekLesson','aria-pressed="false"'):''}</div>
 <div class="lessonText"><h2>${caption[1]}</h2><p>${caption[2]}</p></div>`
}
function fieldGuide(){
 return `<section class="fieldGuide">
 <div class="line guideTitle">${focusFrame}<h1>Field guide</h1><small id="lessonNumber">0${tipPage+1} / 03</small>${languageTool()}</div>
 <div class="lessonNav">${lessonTabs()}</div>
 <div id="lesson">${lesson()}</div>
 <div class="line lessonFoot">${act('evidence',icon('Info',16)+'Why take notes?','link')}${act('nav:compare','Back to photos '+icon('ArrowRight',16),'primary')}</div>
 <div class="manualLine">${icon('Columns2',19)}<p>Drag the divider across a detail to compare visits. Tap the selected Split control to center it. Use the crosshair to place a mark. A marker stays at the same relative position in both photos. Zoom to check alignment or tap the eye to hide it.</p></div>
 <div class="manualLine">${icon('Info',19)}<p>Unclear is reviewed but stays on the attention list. Retakes and missing photos are incomplete. A comparison alone cannot establish cause, liability or cost.</p></div>
 </section>`
}
function evidence(){
 sheet('Why take notes?',`<p>In the 2024 English Private Landlord Survey, landlords who registered deposits directly and withheld some or all of the last deposit could choose multiple reasons.</p>
 <div class="evidenceBars">${[['Damage to property or contents',63],['Cleaning for the next tenant',59],['Unpaid rent',31]].map(([s,n])=>`<div><div class="line"><span>${s}</span><b>${n}%</b></div><div class="stat"><span style="width:${n}%"></span></div></div>`).join('')}</div>
 <p>These percentages overlap and cannot estimate your risk. Pair a photo with a dated description of the surface, light and any visible change.</p>
 <div class="referenceSource">English Private Landlord Survey 2024 · Figure 4.10<br>www.gov.uk/government/statistics/english-private-landlord-survey-2024-main-report/english-private-landlord-survey-2024-main-report</div>
 <div class="referenceSource">Tenancy Deposit Scheme · A guide to inventories, check-in and check-out reports, pp. 8–9 and 26<br>custodial.tenancydepositscheme.com/public/support/1tds-guide-to-inventories-check-in-and-check-out-reports-v11.pdf</div>`,act('close','Done','primary'))
}
function planType(){
 const glyphs=['CookingPot','DoorOpen','Bath','Armchair']
 $('#templates').innerHTML='<div class="roomTypes">'+choices.map((s,i)=>act('preset:'+s,icon(glyphs[i],26)+s,s===draft.type?'picked':'','aria-pressed="'+(s===draft.type)+'"')).join('')+'</div>'
 $('#spicks').innerHTML=presets[draft.type].map((s,i)=>act('toggle:'+i,'<span class="pickCheck">'+(draft.picks.has(i)?icon('Check',14):'')+'</span><span>'+s+'</span>',draft.picks.has(i)?'picked':'','aria-pressed="'+draft.picks.has(i)+'"')).join('')
 $('#planCount').textContent=draft.picks.size+' of '+presets[draft.type].length
 $('[data-a="create"]').setAttribute('aria-disabled',String(!draft.picks.size||!writable()))
}
function counter(id){
 const el=$('#'+id),label=el.closest('.field').querySelector('.label')
 const count=document.createElement('span')
 count.className='letterCount';label.append(count)
 const update=()=>{const n=lengthOf(val(id));count.textContent=n+' / '+noteLimit;count.classList.toggle('long',n>noteLimit)}
 el.addEventListener('input',update);update()
}
function reviewPhotos(side='both'){
 const r=spot(),single=side!=='both'
 const choice=seg('reviewSide',[['both','Pair'],['first','Earlier'],['later','Later']],side)
 const take=k=>renderReviewFrame(k,r,single)
 $('#reviewImages').innerHTML=`<div class="reviewNav">${choice}</div><div class="proofRoll ${single?'single':''}">${single?take(side):take('first')+take('later')}</div>`
 alignReviewMarks()
}
function reviewHint(){
 const index=verdicts.indexOf(draft.decision)
 $('#reviewHint').textContent=['Visible in both photos. Describe the detail they share.','Describe the change in the later frame.','This pair stays on the attention list for a closer look.','This spot stays open for another photo.'][index]||'Choose the status that best fits these two photos.'
}
function reviewSheet(r){
 sheet('Review this pair',`<div id="reviewImages"></div>
 <div id="decisions" class="two"></div><p id="reviewHint" aria-live="polite"></p>
 ${field('comment','Comparison note',noteInput(r),'What changed between visits?','text','multiline')}
 ${sample()?'<small>Demo changes reset when you reopen.</small>':''}`,act('saveReview',icon('Check')+'Save review','primary'))
 reviewPhotos();verdictList();reviewHint();counter('comment')
 protectForm(()=>draft.decision)
}
function chooseRoom(){
 const options=rooms().map(r=>{
 const group=rows.filter(item=>item.roomId===r.key)
 return act('choose:'+r.key,icon('House',20)+'<span><b>'+userText(r.label)+'</b><small>'+group.length+' planned · '+group.filter(x=>x.first&&x.later).length+' with both visits</small></span>'+icon(r.key===roomId?'Check':'ChevronRight',18),r.key===roomId?'selectedRoom':'')
 }).join('')
 sheet('Choose a room',`<div class="roomIndex">${options}${act('choose:sample',icon('Images',20)+'<span><b>Kitchen</b><small>AI demo · 6 spots</small></span>'+icon(sample()?'Check':'ChevronRight',18),sample()?'selectedRoom':'')}</div>`,writable()?act('new',icon('Plus')+'Plan a room','primary'):'')
}
Object.assign(actions,{
 exports:exportChoices,reviewSide(v){
 const before=$('.proofRoll').getBoundingClientRect().height
 reviewPhotos(v)
 const roll=$('.proofRoll'),after=roll.getBoundingClientRect().height
 if(motionOn()&&Math.abs(before-after)>1)roll.animate([{height:before+'px'},{height:after+'px'}],{duration:210,easing:glide})
 rise(roll,0,4,165)
 },
 tip(i){
 const n=+i,dir=Math.sign(n-tipPage)
 if(!dir)return
 tipPage=n
 $('.lessonNav').innerHTML=lessonTabs()
 $('#lessonNumber').textContent='0'+(n+1)+' / 03'
 $('#lesson').innerHTML=lesson()
 rise($('.lessonText'),dir*12,0,220)
 if(motionOn())$('.lessonImage').animate([{opacity:.65,translate:dir*10+'px 0'},{opacity:1,translate:'0 0'}],{duration:240,easing:glide})
 },
 evidence
})


let turnLesson
document.addEventListener('pointerdown',e=>{
 const photo=e.target.closest('.lessonImage')
 if(!photo||!e.isPrimary||e.button!==0||e.target.closest('fw-action'))return
 turnLesson={id:e.pointerId,x:e.clientX,y:e.clientY,photo}
 photo.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(turnLesson?.id!==e.pointerId||!motionOn())return
 const dx=e.clientX-turnLesson.x
 if(Math.abs(dx)<Math.abs(e.clientY-turnLesson.y))return
 turnLesson.photo.style.translate=Math.max(-38,Math.min(38,dx*.34))+'px 0'
})
function endLesson(e){
 if(turnLesson?.id!==e.pointerId)return
 const {x,y,photo}=turnLesson,dx=e.clientX-x
 turnLesson=null
 const dir=Math.sign(-dx)
 if(e.type==='pointerup'&&Math.abs(dx)>Math.max(44,Math.abs(e.clientY-y)*1.4)&&tipPage+dir>=0&&tipPage+dir<lessons.length){
  actions.tip(String(tipPage+dir))
 }else{
  const from=photo.style.translate
  photo.style.translate=''
  if(motionOn()&&from)photo.animate([{translate:from},{translate:'0 0'}],{duration:164,easing:glide})
 }
}
document.addEventListener('pointerup',endLesson)
document.addEventListener('pointercancel',endLesson)

