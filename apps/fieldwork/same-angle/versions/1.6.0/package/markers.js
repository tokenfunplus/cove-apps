'use strict'
const thumbs=new Map()
const clamp=v=>Math.max(0,Math.min(1,v))
function thumbnail(r,i){
 const key=[r.first?.photoId,r.later?.photoId].find(id=>id&&availability.get(id)===true)
 const src=key&&(thumbs.get(key)||STILLS[key])
 return `<span class="thumb">${src?'<img draggable="false" alt="" src="'+src+'">':icon('Camera',16)}<small>${formatNum(i)}</small></span>`
}
async function rememberThumb(id,url){
 if(!url||thumbs.has(id)||Object.hasOwn(STILLS,id))return
 const image=await photos.load(url)
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=150;c.height=108
 const ratio=Math.max(150/image.naturalWidth,108/image.naturalHeight),w=image.naturalWidth*ratio,h=image.naturalHeight*ratio
 g.drawImage(image,(150-w)/2,(108-h)/2,w,h)
 if(thumbs.size>=36)thumbs.delete(thumbs.keys().next().value)
 thumbs.set(id,c.toDataURL('image/jpeg',.82))
}
function imageBox(img){
 const w=img.clientWidth,h=img.clientHeight,scale=Math.min(w/img.naturalWidth,h/img.naturalHeight)
 if(!img.naturalWidth||!w||!h)return null
 const width=img.naturalWidth*scale,height=img.naturalHeight*scale
 return {left:(w-width)/2,top:(h-height)/2,width,height}
}
function positionMark(img,point){
 const marker=img.nextElementSibling
 if(!marker?.matches('.ring'))return
 const rect=imageBox(img)
 if(!rect||!point){marker.hidden=true;return}
 marker.hidden=false
 marker.style.left=(rect.left+point.x*rect.width)+'px'
 marker.style.top=(rect.top+point.y*rect.height)+'px'
}
function paintRings(){
 const r=spot()
 if(!r)return
 for(const el of $$('.scene .plane img')){
  const paint=()=>positionMark(el,r.pin)
  if(el.complete)paint();else el.onload=paint
 }
}
const observer=new ResizeObserver(entries=>{
 for(const {target} of entries){
  if(!target.isConnected)continue
  if(target.matches('.scene')){paintRings();locate(position)}
  if(target.matches('#pinboard')&&target.querySelector('img'))positionMark(target.querySelector('img'),draft?.pin)
 }
})
function drawFrame(url,first){
 const label=first?'Earlier':'Later'
 return `<div class="plane ${first?'before':'after'}"><img draggable="false" alt="${label} view" src="${url}"><span class="ring" hidden aria-hidden="true"></span></div>`
}
function observeScene(){
 observer.disconnect()
 const s=$('.scene')
 if(s)observer.observe(s)
 paintRings()
}
function centerMark(){
 const p=spot().pin,img=$('.scene .plane:not(.after) img')||$('.scene .plane img')
 if(!img||!p||!showMarks)return
 const rect=imageBox(img)
 if(!rect)return
 const x=(rect.left+rect.width*p.x)/img.clientWidth*100,y=(rect.top+rect.height*p.y)/img.clientHeight*100
 align((1.9*x-50)/.9,(1.9*y-50)/.9)
}
function markEditor(){
 must(loaded.first||loaded.later,'Load a photo to place a mark.')
 const r=spot(),options=[['first','Earlier'],['later','Later']].filter(([k])=>loaded[k])
 draft={r,pin:r.pin?{...r.pin}:null,side:options[0][0]}
 sheet('Mark a detail',`<div class="line"><b>${roomText(r.name)}</b><div id="pinMode"></div></div>
 <div id="pinboard" tabindex="0" role="button" aria-label="Mark a point on the photo. Use arrow keys to adjust the marker."></div>
 <div class="line"><small id="pinLabel" aria-live="polite"></small>${act('unpin',icon('X',14)+'Clear mark','link')}</div>
 <p>${ctx().phone?'Hold and drag for a closer look. Check the same point in both photos. The mark appears on the report only.':'Tap the photo or use arrow keys. Check the same relative position in each frame. The marker appears on the report. Original photos stay clean.'}</p>`,
 act('close','Cancel','quiet')+act('keepPin',icon('Check')+(sample()?'Apply to demo':'Save mark'),'primary'))
 const board=$('#pinboard')
 const update=()=>{
 if(!board.isConnected||!draft)return
 const {pin}=draft
 positionMark(board.querySelector('img'),pin)
 $('#pinLabel').textContent=pin?Math.round(pin.x*100)+'% across · '+Math.round(pin.y*100)+'% down':'No mark placed'
 }
 function draw(){
 const {side}=draft
 $('#pinMode').innerHTML=options.length>1?seg('pinSide',options,side):''
 board.innerHTML=`<img alt="Selected view" src="${loaded[side]}" draggable="false"><span class="ring" hidden></span>`
 const image=board.querySelector('img');image.onload=update;update()
 }
 function point(e){
 const box=board.getBoundingClientRect(),area=imageBox(board.querySelector('img'))
 if(!area)return
 draft.pin={x:clamp((e.clientX-box.left-area.left)/area.width),y:clamp((e.clientY-box.top-area.top)/area.height)}
 update()
 if(ctx().phone){
 const img=board.querySelector('img')
 let lens=board.querySelector('.lens')
 if(!lens){lens=document.createElement('canvas');lens.className='lens';lens.width=lens.height=216;board.appendChild(lens)}
 lens.hidden=false
 lens.style.left=e.clientX-box.left>box.width/2?'12px':'auto'
 lens.style.right=e.clientX-box.left>box.width/2?'auto':'12px'
 const g=lens.getContext('2d'),scale=6*area.width/img.naturalWidth
 g.fillStyle='#16191d';g.fillRect(0,0,216,216)
 const w=scale*img.naturalWidth,h=scale*img.naturalHeight
 g.drawImage(img,108-draft.pin.x*w,108-draft.pin.y*h,w,h)
 g.strokeStyle='#1b1b1b';g.lineWidth=8;g.beginPath();g.arc(108,108,17,0,Math.PI*2);g.stroke()
 g.strokeStyle='#ffdc9e';g.lineWidth=4;g.stroke()
 }
 }
 board.onlostpointercapture=()=>{const lens=board.querySelector('.lens');if(lens)lens.hidden=true}
 board.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;board.setPointerCapture(e.pointerId);point(e)}
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))point(e)}
 board.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
 e.preventDefault()
 let {x,y}=draft.pin||{x:.5,y:.5}
 const n=e.shiftKey ? .05 : .005
 draft.pin={x:clamp(x+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0)),y:clamp(y+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0))}
 update()
 }
 actions.pinSide=v=>{draft.side=v;draw()}
 actions.unpin=()=>{draft.pin=null;update()}
 actions.keepPin=async()=>{
 const {pin}=draft
 if(sample())r.pin=pin
 else await saveRow({...r,pin})
 closeSheet()
 showMarks=true
 if(!sample())render()
 else viewer()
 toast(pin?'Marked on the comparison and PDF.':'Mark cleared.')
 }
 draw();observer.observe(board)
 protectForm(()=>draft.pin)
}
actions.mark=markEditor

