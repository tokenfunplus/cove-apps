'use strict'
const hasStudioSDK=()=>{
 const [a,b]=String(window.cove?.sdkVersion||'').split('.').map(Number)
 return a>1||a===1&&b>=21
}
const validMasks=v=>Array.isArray(v)&&v.length===2&&[...v].every(n=>Number.isInteger(n)&&n>=0&&n<15&&(n&3)!==3)
const faceCache=new WeakMap()
let sampleFace
function sourceFaces(src){
 if(faceCache.has(src))return faceCache.get(src)
 const {im,x,y,w,h}=src
 let found=[]
 try{
  if(im.pikaFaces?.length){
   found=im.pikaFaces.map(p=>({...p,x:p.x*w,y:p.y*h,span:p.span*w}))
  }else{
   sampleFace??=FaceKit.createFaceSampler()
   found=sampleFace(im,x,y,w,h).map((p,slot)=>({...p,slot,motion:0}))
  }
 }catch{}
 faceCache.set(src,found)
 return found
}
function photoPoses(f,v){
 const {w,h}=f.source,a=f.q%2?v.height:v.width,b=f.q%2?v.width:v.height
 const factor=Math.max(a/w,b/h)*f.z,angle=f.q*pi/2,flip=f.mirror?-1:1
 const poses=sourceFaces(f.source).map(p=>{
  const dx=p.x*factor-(w*factor-a)*(f.u+1)/2-a/2,dy=p.y*factor-(h*factor-b)*(f.v+1)/2-b/2
  return {...p,x:v.width/2+flip*(Math.cos(angle)*dx-Math.sin(angle)*dy),
    y:v.height/2+Math.sin(angle)*dx+Math.cos(angle)*dy,
    angle:(angle+p.angle)*flip,yaw:p.yaw*flip,span:p.span*factor,motion:p.motion*flip}
 })
 if(poses.length===2){
  const [a,b]=poses,gap=Math.abs(a.x-b.x)/(a.span+b.span)
  for(const p of poses)p.gap=gap
 }
 return poses
}
function paintPoses(c,poses,masks,t,style){
 c.save()
 if(style?.scene&&style.wide){
  const scale=FaceKit.travelScale
  c.translate(c.canvas.width*(1-scale)/2,c.canvas.height*(1-scale))
  c.scale(scale,scale)
 }
 for(const p of poses)if(masks[p.slot])FaceKit.drawFaceArt(c,p,masks[p.slot],t??p.time??1.72,p.slot,reduced.matches)
 c.restore()
}
function movingPortrait(canvas,f,masks,style=P.portrait){
 if(!masks?.some(Boolean))return
 const poses=photoPoses(f,canvas)
 const marker=document.createElement('span')
 marker.className='faceCount'
 const n=poses.length
 marker.textContent=n?T(n===1?'1 face':'2 faces',n+' 人',n+'人'):T('No face in this photo','这张照片未检测到人脸','顔が見つかりません')
 const v=cv(canvas.width,canvas.height),c=ctx(v)
 v.className='facePreview'
 v.setAttribute('aria-hidden','true')
 canvas.after(v)
 if(canvas.id==='fxPhoto')canvas.parentElement.append(marker)
 let ticket
 function tick(t){
  c.clearRect(0,0,v.width,v.height)
  paintPoses(c,poses,masks,t/1000,style)
  if(poses.length&&!reduced.matches&&v.isConnected)ticket=requestAnimationFrame(tick)
 }
 tick(performance.now())
 return ()=>{cancelAnimationFrame(ticket);v.remove();marker.remove()}
}
function maskPic(v,bit){
 const c=ctx(v),x=v.width/2,y=bit===2?82:bit===1?74:47,span=bit===2?31:bit===1?35:53
 const g=c.createLinearGradient(0,0,v.width,v.height)
 const [start,end]=({1:['#f8a6b6','#ffe4b6'],2:['#bba6e9','#f8d9ff'],4:['#f9b4c5','#fce7ec'],8:['#62c6c8','#c9f2f1']})[bit]
 g.addColorStop(0,start);g.addColorStop(1,end);c.fillStyle=g;c.fillRect(0,0,v.width,v.height)
 function oval(x,y,w,h,fill){
  c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fillStyle=fill;c.fill()
 }
 for(const side of [-1,1]){
  c.save();c.translate(x+side*81,y-15*side);c.scale(.8,1.25)
  c.fillStyle='#fff9';c.fill(new Path2D('M0 -9 Q1 0 10 0 Q1 1 0 9 Q-1 1 -10 0 Q-1 -1 0 -9'));c.restore()
 }
 oval(x,y+span*.22,span*1.1,span*1.01,'#fff8e9')
 for(const side of [-1,1]){
  oval(x+side*span*.5,y,span*.079,span*.107,'#53324a')
  oval(x+side*span*.5+1,y-1,span*.024,span*.028,'#fff')
 }
 c.beginPath();c.arc(x,y+span*.12,span*.14,.4,pi-.4);c.strokeStyle='#773741';c.lineWidth=2.6;c.lineCap='round';c.stroke()
 FaceKit.drawFaceArt(c,{x,y,span,angle:0,yaw:0,smile:.7,motion:0},bit,1.2,bit===2?1:0)
}
let effectTab='ambient',faceTarget=0
function newMasks(pair,bit,target){
 const group=target===0?[0,1]:[target-1]
 const remove=group.every(i=>pair[i]&bit)
 return pair.map((mask,i)=>!group.includes(i)?mask:!bit?0:remove?mask&~bit:bit<4?(mask&~3)|bit:mask|bit)
}
function setupEffects(effect,masks,refresh,editing=false,style=P.portrait,editor={}){
 const p=portraitPrefs(style)
 let tab=editing?(editor.tab||(usesBeauty(p)?'beauty':p.scene?'travel':masks.some(Boolean)?'facemode':'ambient')):effectTab
 let target=editing?(editor.target||0):faceTarget
 const panel=$('.effectPanel')
 const ids=['ambient','facemode','beauty','travel']
 const notify=kind=>refresh(effect,masks,kind,copy(p))
 function render(){
  const names=tr('Cat ears|Bunny ears|Blush|Shades','猫耳|兔耳|腮红|墨镜','ねこ耳|うさ耳|チーク|サングラス')
  const titles=tr('Mood|Faces|Beauty|Places','氛围|人脸|美颜|背景','雰囲気|フェイス|美肌|背景')
  const applied=[effect!=='none',masks.some(Boolean),usesBeauty(p),p.scene]
  const header='<div class="fxTabs">'+ids.map((a,i)=>B(a,titles[i]+'<i '+(applied[i]?'':'hidden')+'></i>',a===tab?'active':'')).join('')+'</div>'
  const facePanel=()=>personChoice(target)+'<div class="maskGrid">'+[1,2,4,8].map((bit,i)=>B('mask'+bit,'<canvas width="208" height="112"></canvas><span>'+names[i]+'</span>')).join('')+
    '</div><div class="pairActions">'+B('pair',T('Cat + bunny','猫兔双人组','ねこ＆うさぎ'),'duoPreset')+B('mask0',T('Clear','清除','クリア'),'clearFace')+'</div>'
  panel.innerHTML=header+(tab==='beauty'?sliderBar(p,target):tab==='travel'?travelPanel(p):tab==='facemode'?facePanel():effectOptions(effect))
  panel.querySelectorAll('.fxTabs button,.duet button').forEach(b=>b.setAttribute('aria-pressed',String(b.matches('.active,.chosen'))))
  if(tab==='ambient')thumbnails(effect)
  if(tab==='travel')drawLocations(panel,p)
  if(tab==='beauty'){
   portraitReadout(panel,p,target)
   comparePortrait(panel,p,override=>refresh(effect,masks,'compare',override))
  }
  panel.querySelectorAll('.maskGrid button').forEach((el,i)=>{
   const bit=1<<i,applied=masks.map(v=>Boolean(v&bit))
   const state=target?applied[target-1]:applied[0]===applied[1]?applied[0]:'mixed'
   maskPic(el.querySelector('canvas'),bit)
   el.setAttribute('aria-pressed',String(state))
   if(state==='mixed')el.insertAdjacentHTML('beforeend','<em>'+whoNames()[applied[0]?1:2]+'</em>')
  })
 }
 panel.oninput=e=>{
  if(!e.target.matches('[data-level]'))return
  const i=+e.target.dataset.level
  for(let side=0;side<2;side++)if(!target||target===side+1)p.levels[side][i]=+e.target.value
  portraitReadout(panel,p,target)
  notify('slider')
 }
 panel.onchange=e=>{if(e.target.matches('[data-level]'))notify('beauty')}
 panel.onclick=e=>{
  const a=e.target.closest('button')?.dataset.a
  if(!a)return
  e.stopPropagation()
  if(a==='credit'){showLocationCredits();return}
  if(a==='compare')return
  if(ids.includes(a))tab=a
  else if(a.startsWith('who'))target=+a.slice(3)
  else if(a.startsWith('look')||a==='clearlook'){
   const index=a==='clearlook'?0:+a.slice(4)
   for(let i=0;i<2;i++)if(!target||target===i+1)p.levels[i]=softPresets[index].slice()
   notify('beauty')
  }
  else if(a==='framing'){p.wide=!p.wide;notify('scene')}
  else if(a.startsWith('scene')){p.scene=+a.slice(5);notify('scene')}
  else if(a==='pair'){masks=[5,6];target=0;notify('mask')}
  else if(a.startsWith('mask')){masks=newMasks(masks,+a.slice(4),target);notify('mask')}
  else if(a.startsWith('fx')){effect=lensIds[+a.slice(2)];notify('fx')}
  if(editing){editor.tab=tab;editor.target=target}
  else{effectTab=tab;faceTarget=target}
  render()
  const next=panel.querySelector('[data-a="'+a+'"]')
  next?.focus({preventScroll:true})
  if(next&&!reduced.matches)animate(next,[{transform:'scale(.94)'},{transform:'scale(1)'}],175)
 }
 render()
}
function enginePanel(){
 if(!voiceCode()||!nativeAvailable()||!hasStudioSDK()||mode===3)return ''
 return '<div class="voiceEngine">'+[T('Device voice','系统语音','端末の音声'),T('Cove local TTS','Cove 本地模型','Cove ローカル')].map((s,i)=>B('engine'+i,s,(P.voiceEngine==='local')===Boolean(i)?'chosen':'')).join('')+'</div>'+
 (P.voiceEngine==='local'?'<small class="modelHint">'+T('Choose an installed voice in the next step.','下一步可选择已安装的模型和音色。','次の画面でインストール済みの音声を選択できます。')+'</small>':'')
}
