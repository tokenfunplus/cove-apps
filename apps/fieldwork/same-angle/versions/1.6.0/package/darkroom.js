'use strict'
// Keep the user's wording separate from the translated sample captions.
const userText=value=>'<span translate="no">'+esc(value)+'</span>'
const roomText=name=>sample()?esc(tr(name)):userText(name)
const noteInput=r=>sample()&&!r.customNote?tr(r.note):r.note
const focusFrame='<svg class="viewfinder" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8V4h5M21.5 8V4h-5M2.5 16v4h5M21.5 16v4h-5"/><rect x="8" y="8" width="8" height="8" rx=".5" transform="rotate(45 12 12)"/></svg>'
function dressSheet(panel){
 const h=panel.querySelector('#sheetName')
 h.insertAdjacentHTML('afterbegin',focusFrame)
}
function dressCalendar(cal){
 const title=cal.closest('.datePage').querySelector('h3')
 if(!title.querySelector('svg'))title.insertAdjacentHTML('afterbegin',focusFrame)
}
function gauge(){
 return Array.from({length:36},(_,i)=>'<path d="M50 1v'+(i%3?3:6)+'" transform="rotate('+10*i+' 50 50)" stroke="currentColor" stroke-width="'+(i%3?1.1:1.7)+'"/>').join('')
}
function lessonTabs(){
 return seg('tip',lessons.map(([title],i)=>[String(i),'<small>0'+(i+1)+'</small>'+title]),String(tipPage))
}
function photoTabs(mode){
 const text=mode==='first'?localized('Show later','\u770b\u540e\u4e00\u6b21','\u5f8c\u306e\u5199\u771f','Ver después'):localized('Show earlier','\u770b\u524d\u4e00\u6b21','\u524d\u306e\u5199\u771f','Ver antes')
 return icon('ArrowLeftRight',15)+text
}
actions.peekLesson=btn=>{
 const scene=btn.closest('.lessonImage'),earlier=scene.classList.toggle('showEarlier')
 btn.innerHTML=photoTabs(earlier?'first':'later')
 btn.setAttribute('aria-pressed',String(earlier))
}
function renderReviewFrame(k,r,single){
 const label=k==='first'?'Earlier':'Later'
 const caption=tr(label)+' · '+localDates(fmt(r[k].date))
 const prompt=single?localized('Show both','\u5e76\u6392\u67e5\u770b','2\u679a\u3092\u8868\u793a','Ver ambas'):localized('Enlarge','\u653e\u5927','\u62e1\u5927','Ampliar')
 const photo=`<span class="proofPhoto"><img src="${loaded[k]}" alt="${label} frame">${r.pin?'<span aria-hidden="true" class="ring" hidden></span>':''}</span>`
 return act('reviewSide:'+(single?'both':k),photo+'<small>'+fmt(r[k].date)+icon(single?'Columns2':'Maximize2',13)+'</small>','proofFrame','aria-label="'+esc(prompt+' · '+caption)+'"')
}
const proofObserver=new ResizeObserver(changes=>{
 for(const item of changes)if(item.target.isConnected)positionMark(item.target,spot().pin)
})
function alignReviewMarks(){
 proofObserver.disconnect()
 if(!spot().pin)return
 for(const image of $$('.proofPhoto img')){
 proofObserver.observe(image)
 if(image.complete)positionMark(image,spot().pin)
 else image.onload=()=>{if(image.isConnected)positionMark(image,spot().pin)}
 }
}
function revealRows(){
 if(!motionOn())return
 $$('.contactSheet .shotRow').slice(0,7).forEach((row,i)=>{
 row.animate([{translate:'0 7px',opacity:.2},{translate:'0 0',opacity:1}],{easing:glide,delay:i*22,duration:210,fill:'backwards'})
 })
}
