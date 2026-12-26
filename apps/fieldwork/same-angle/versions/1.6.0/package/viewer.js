"use strict"
let showMarks=true,position=56,mode='split',zoom=false,wide=false,loaded={},dragging=null,pan=null,focusX=50,focusY=50
function align(x,y){
 const img=ctx().phone&&zoom?$('.scene .plane img'):null
 const area=img&&imageBox(img)
 const clip=(v,margin)=>{
 const min=Math.min(50,margin*190/.9)
 return Math.max(min,Math.min(100-min,v))
 }
 focusX=clip(x,area?area.left/img.clientWidth:0)
 focusY=clip(y,area?area.top/img.clientHeight:0)
 $('.scene')?.style.setProperty('--anchor',focusX+'% '+focusY+'%')
}
function locate(x){
 position=Math.min(100,Math.max(0,Math.round(x)))
 const v=$('.scene')
 if(!v)return
 v.style.setProperty('--cut',position+'%')
 const handle=$('.divider')
 if(handle){
 for(const flag of $$('.flag')){
  const part=flag.classList.contains('alternate')?100-position:position
  flag.style.visibility=part*v.clientWidth/100>flag.offsetWidth+25?'visible':'hidden'
 }
 }
 if(handle&&ctx().phone){
 const left=position*v.clientWidth/100
 const pad=Math.max(0,Math.min(24-left,24))-Math.max(0,Math.min(left-v.clientWidth+24,24))
 handle.style.setProperty('--push',pad+'px')
 handle.querySelector('.splitPercent').textContent=position+'%'
 }
 handle?.setAttribute('aria-valuenow',position)
 handle?.setAttribute('aria-valuetext',position+'% earlier photo visible')
}
function resetView(){
 showMarks=true;position=ctx().phone?50:56;mode='split';zoom=false;wide=false;loaded={};dragging=null;pan=null;focusX=50;focusY=50
}
function viewer(){
 const a=loaded.first,b=loaded.later,canSplit=a&&b
 const view=mode==='split'&&canSplit?'split':mode==='later'&&b||!a&&b?'later':'first'
 const s=spot(),waiting=checking
 const body=a||b?`${b?drawFrame(b,false):''}
 ${a?'<div class="clip">'+drawFrame(a,true)+'</div>':''}
 ${view!=='later'?'<span class="flag">Earlier<small>'+(ctx().phone?'':' · ')+fmt(s.first.date)+'</small></span>':''}${view!=='first'?'<span class="flag alternate">Later<small>'+(ctx().phone?'':' · ')+fmt(s.later.date)+'</small></span>':''}
 ${view==='split'?`<div class="divider" tabindex="0" role="slider" aria-label="Earlier photo visible" aria-valuemin="0" aria-valuemax="100"><span>${icon('ChevronsLeftRight',22)}</span>${ctx().phone?'<b class="splitPercent" aria-hidden="true"></b>':''}</div>`:''}`:
 `<div class="noView">${icon(waiting?'Images':'Focus',40)}<h2>${waiting?'Loading photos…':s.first||s.later?'Photo unavailable':'Frame your first shot'}</h2>
 <p>${waiting?'Opening the Mac library.':offline(s)?'Reconnect and retry to see this photo.':'Include a fixed edge you can find again.'}</p>
 ${!waiting&&!offline(s)&&!sample()&&writable()&&mayCapture()?act('visit:first',icon('Camera')+'Earlier visit','gold'):''}</div>`
 const box=$('#viewer')
 if(!box)return
 box.className=wide?'wide':''
 box.innerHTML=`${wide&&ctx().phone?'<div class="wideHead"><small>'+roomText(s.room)+'</small><b>'+roomText(s.name)+'</b></div>':''}<div class="scene ${view} ${zoom?'zoom':''} ${showMarks?'':'noMarks'}">${body}</div>
 ${zoom?'<small class="panHint">'+(view==='split'?'Drag to pan both views. Move the handle to compare.':'Drag the image to pan.')+'</small>':''}
 ${canSplit&&!ctx().phone?`<div class="phoneDates" aria-label="Visit dates"><span>${fmt(s.first.date)}</span>${icon('ArrowRight',14)}<span>${fmt(s.later.date)}</span></div>`:''}
 <div class="line toolbar">${canSplit?seg('mode',[['first','Earlier'],['split',ctx().phone?icon('Columns2',17)+'<span>Split</span>':icon('Columns2',14)+'Split'],['later','Later']],view):!checking&&!offline(s)&&canChange()&&mayCapture()&&(a||b)?act('visit:'+(a?'later':'first'),icon('Camera',15)+(a?'Later photo':'Earlier photo'),'primary'):'<small>'+(!a&&!b?ctx().phone?'':'Camera guide':'One available frame')+'</small>'}
 <div class="row">${s.pin&&(a||b)?tool('toggleMarks',showMarks?'Eye':'EyeOff',showMarks?'Hide mark (M)':'Show mark (M)','quiet visibility'):''}${(a||b)&&(canChange()||sample())?act('mark',icon('Crosshair')+'<span>'+(s.pin?'Edit mark':'Mark detail')+'</span>','quiet markTool '+(s.pin?'marked':''),'aria-label="Mark a detail"'):''}${a||b?tool('zoom',zoom?'ZoomOut':'ZoomIn',zoom?'Fit full photo':'Zoom and pan','quiet')+tool('wide',wide?'Minimize2':'Maximize2',wide?'Exit full view':'Expand photos','quiet'):''}</div></div>`
 document.body.classList.toggle('expanded',wide)
 if(ctx().phone&&(a||b)){
 const el=box.querySelector('.scene'),img=el.querySelector('img')
 const size=()=>{
 if(!img.isConnected||!img.naturalWidth)return
 const ratio=img.naturalWidth/img.naturalHeight
 if(wide)el.style.setProperty('--frameRatio',Math.min(1.6,Math.max(.45,ratio)) / (zoom?1.52:1))
 else if(ratio<1)el.style.aspectRatio='1/1'
 }
 if(img.complete)size();else img.addEventListener('load',size,{once:true})
 }
 if(ctx().phone){
 const split=box.querySelector('[data-a="mode:split"]')
 if(split)split.setAttribute('aria-label',view==='split'?'Center divider':'Split photos')
 const mark=box.querySelector('[data-a=toggleMarks]')
 if(mark)mark.setAttribute('aria-pressed',String(showMarks))
 }
 locate(position);align(focusX,focusY);observeScene()
}
Object.assign(actions,{
 toggleMarks(){
 if(!spot().pin)return
 showMarks=!showMarks
 $('.scene').classList.toggle('noMarks',!showMarks)
 if(showMarks)$$('.scene .ring').forEach(markChoice)
 const control=$('[data-a="toggleMarks"]')
 if(control){
 control.innerHTML=icon(showMarks?'Eye':'EyeOff')
 if(ctx().phone)control.setAttribute('aria-pressed',String(showMarks))
 control.setAttribute('aria-label',control.title=showMarks?'Hide mark (M)':'Show mark (M)')
 }
 },
 mode(which){
 if(ctx().phone&&which==='split'&&mode===which){
 stopDemo($('.scene'))
 const previous=position
 locate(50)
 const divider=$('.divider'),clip=$('.scene .clip')
 if(motionOn()&&previous!==50&&divider&&clip){
 const timing={duration:240,easing:glide}
 divider.animate([{left:previous+'%'},{left:'50%'}],timing)
 clip.animate([{clipPath:'inset(0 '+(100-previous)+'% 0 0)'},{clipPath:'inset(0 50% 0 0)'}],timing)
 }
 return
 }
 const previous=mode;mode=which;viewer();if(motionOn()&&previous!==mode){const layer=$('.clip');if(layer&&mode!=='later')layer.animate([{clipPath:'inset(0 '+(previous==='later'?100:previous==='first'?0:100-position)+'% 0 0)'},{clipPath:'inset(0 '+(mode==='first'?0:100-position)+'% 0 0)'}],{duration:195,easing:glide});if(mode==='later')rise($('.after'),0,0,165)}$('[data-a="mode:'+mode+'"]')?.focus({preventScroll:true})},
 zoom(){zoom=!zoom;focusX=focusY=50;if(zoom)centerMark();viewer();if(motionOn())$$('.scene .plane').forEach(p=>p.animate([{scale:zoom?.72:1.2},{scale:1}],{duration:228,easing:glide}));if(ctx().phone&&zoom)requestAnimationFrame(()=>{if(zoom)centerMark()});$('[data-a="zoom"]')?.focus({preventScroll:true})},
 wide(){wide=!wide;viewer();rise($('.scene'),0,5);$('[data-a="wide"]')?.focus({preventScroll:true})}
})
let gesture,gripOffset=0,demoShown=false
// Move just far enough to reveal the missing pot in the kitchen demo.
function showSplitDemo(){
 const scene=$('.scene.split')
 if(demoShown||!sample()||current!=='sample0'||!scene||position!==50||!motionOn())return
 demoShown=true
 scene.classList.add('teach')
}
function stopDemo(scene){
 if(!ctx().phone||!scene?.matches('.split'))return
 const handle=scene.querySelector('.divider'),layer=scene.querySelector('.clip')
 const anims=[...handle.getAnimations(),...layer.getAnimations()]
 if(!anims.length)return
 const offset=handle.getBoundingClientRect().left+handle.offsetWidth/2-scene.getBoundingClientRect().left
 scene.classList.remove('teach')
 anims.forEach(a=>a.cancel())
 locate(offset/scene.clientWidth*100)
}
function pointer(e){
 const rect=dragging.getBoundingClientRect()
 if(ctx().phone)dragging.classList.add('moving')
 locate((e.clientX-rect.left-gripOffset)/rect.width*100)
}
window.addEventListener('resize',()=>{if($('.divider'))locate(position);if(zoom&&ctx().phone)align(focusX,focusY)})
document.addEventListener('pointerdown',e=>{
 const scene=e.target.closest('.scene.split,.scene.zoom')
 if(!scene||!e.isPrimary||e.button!==0)return
 stopDemo(scene)
 dragging=scene
 const grip=e.target.closest('.divider')
 gripOffset=grip&&ctx().phone?e.clientX-grip.getBoundingClientRect().left-grip.offsetWidth/2:0
 scene.setPointerCapture(e.pointerId)
 if(zoom&&!e.target.closest('.divider'))pan={x:e.clientX,y:e.clientY,a:focusX,b:focusY}
 else {
 pan=null
 if(ctx().phone&&!e.target.closest('.divider'))gesture={x:e.clientX,y:e.clientY}
 else pointer(e)
 }
})
document.addEventListener('pointermove',e=>{if(!dragging?.hasPointerCapture(e.pointerId))return;
 if(gesture){if(Math.abs(e.clientX-gesture.x)<Math.max(5,Math.abs(e.clientY-gesture.y)))return;gesture=null}
 if(pan)align(pan.a-(e.clientX-pan.x)*100/(dragging.clientWidth*.9),pan.b-(e.clientY-pan.y)*100/(dragging.clientHeight*.9));else pointer(e)})
document.addEventListener('pointerup',e=>{if(gesture&&dragging?.hasPointerCapture(e.pointerId)&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<6)pointer(e)})
document.addEventListener('lostpointercapture',()=>{dragging?.classList.remove('moving');gesture=null;dragging=null;pan=null;gripOffset=0})
document.addEventListener('keydown',e=>{
 if(!$('#shade').hidden||!$('#viewer')||e.ctrlKey||e.altKey||e.metaKey)return
 if(wide&&e.key==='Escape')return actions.wide()
 if(e.key==='Tab'&&wide){
  const controls=$$('#viewer [tabindex="0"]')
  if(!e.shiftKey&&document.activeElement===controls.at(-1)||e.shiftKey&&document.activeElement===controls[0]){
   e.preventDefault();(e.shiftKey?controls.at(-1):controls[0]).focus()
  }
 }
 if(zoom&&['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.key)&&!e.target.closest('.divider')){
  e.preventDefault();align(focusX+(e.key==='ArrowRight'?10:e.key==='ArrowLeft'?-10:0),focusY+(e.key==='ArrowDown'?10:e.key==='ArrowUp'?-10:0));return
 }
 if(e.key.toLowerCase()==='m'&&!e.repeat)return actions.toggleMarks()
 if(!loaded.first||!loaded.later)return
 const code=e.key.toLowerCase()
 if(['1','2','3'].includes(code)){e.preventDefault();return actions.mode(['first','split','later'][Number(code)-1])}
 if(!e.target.closest('.divider'))return
 stopDemo($('.scene'))
 const step=e.shiftKey?10:2
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
 e.preventDefault()
 locate(code==='home'?0:code==='end'?100:position+(code==='arrowright'?step:-step))
})

