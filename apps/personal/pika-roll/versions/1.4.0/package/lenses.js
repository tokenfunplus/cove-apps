'use strict'
const lensIds=['none','sakura','hearts','sparkle','bubbles','confetti','film','rainbow','snow']
const lensTitles=()=>tr('Clean|Sakura|Hearts|Starlight|Bubbles|Confetti|Light leak|Prism|Snow','无特效|樱吹雪|甜心|星芒|泡泡|彩纸|胶片漏光|彩虹棱镜|初雪','なし|桜吹雪|ハート|星の光|バブル|紙吹雪|光漏れ|プリズム|初雪')
const spoken=['en-US','zh-CN','ja-JP']
const voiceCode=()=>spoken[P.voice]
const voiceLabels=()=>['English','中文','日本語',T('Off','关闭','オフ')]
function voiceButton(){
 return I('tune',16)+'<span>'+T('Setup','拍摄设置','撮影設定')+'</span>'
}
function loadBoothPrefs(){
 if(![0,1,2,3].includes(P.voice))P.voice=3
 if(!lensIds.includes(P.effect))P.effect='none'
 if(!validMasks(P.faceMasks))P.faceMasks=[0,0]
 P.portrait=portraitPrefs(P.portrait)
 if(P.voiceEngine!=='local')P.voiceEngine='device'
 seconds=[0,3,5,10].includes(P.timer)?P.timer:3
 if(voiceCode()&&seconds<3)seconds=3
}
function storeBoothPrefs(){
 P.timer=seconds
 const b=$('aside .options')
 if(b)b.innerHTML=voiceButton()
 const sound=$('nav [data-a=sound]')
 if(sound)sound.innerHTML=I(P.sound?'sound':'mute')
 savePrefs()
}
const enhancedCamera=()=>{
 const [major,minor]=String(window.cove?.sdkVersion||'').split('.').map(Number)
 return major>1||major===1&&minor>=20
}
function mountFX(stage,effect){
 const canvas=cv(960,640),source=stage.querySelector('video,canvas')
 canvas.className='lensOverlay';canvas.setAttribute('aria-hidden','true')
 canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;object-fit:contain'
 source?.after(canvas)
 let cancel,dead=false
 const update=i=>{
  cancel?.()
  if(dead)return
  if(effect&&effect!=='none')cancel=animateCameraEffect(canvas,effect,i,source)
 }
 const ready=()=>update(0)
 if(source?.tagName==='VIDEO')source.addEventListener('loadedmetadata',ready,{once:true})
 ready()
 return {shot:update,stop(){dead=true;cancel?.();source?.removeEventListener('loadedmetadata',ready);canvas.remove()}}
}
let visual,stopPortrait,spokenPreview,previewIndex=0
function stopVisual(){stopPortrait?.();stopPortrait=null;visual?.stop();visual=null}
function stopExample(){
 if(spokenPreview==='sdk')window.cove?.speech?.stop().catch(()=>{})
 else if(spokenPreview&&window.speechSynthesis)window.speechSynthesis.cancel()
 spokenPreview=null
}
$('#box').addEventListener('close',()=>{if(!$('#box').open){stopVisual();stopExample()}})
window.addEventListener('pagehide',stopExample)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopExample()})
async function hearVoice(){
 const language=voiceCode()
 if(!language)return
 stopExample()
 const text=promptList()[0]
 const warn=()=>toast(T('No local voice. Check speech access and language.','请检查朗读权限和本机语音包。','読み上げの許可や音声を確認してください。'))
 try{
  if(window.cove){
   if(!window.cove.supports?.('speech.speak'))return warn()
   spokenPreview='sdk'
   const result=await window.cove.speech.speak({text,language,rate:1})
   if(!result.started)spokenPreview=null
  }else{
   const synth=window.speechSynthesis,voices=synth?.getVoices().filter(v=>v.localService)
   const match=voices?.find(v=>v.lang===language)||voices?.find(v=>v.lang.split('-')[0]===language.split('-')[0])
   if(!match||synth.speaking||synth.pending)return warn()
   const phrase=new SpeechSynthesisUtterance(text);phrase.lang=language;phrase.voice=match
   phrase.onend=()=>{if(spokenPreview===phrase)spokenPreview=null}
   phrase.onerror=()=>{if(spokenPreview===phrase){spokenPreview=null;warn()}}
   spokenPreview=phrase;synth.speak(phrase)
  }
 }catch{spokenPreview=null;warn()}
}
const visualFrame=()=>'<div class="studioFrame"><canvas width="720" height="480" id="fxPhoto"></canvas></div>'
function showLens(effect,i=0,masks=P.faceMasks,p=P.portrait,baseOnly=false){
 if(!baseOnly)stopVisual()
 const k=S.pick,f=S.frames[stripIndex(i,k)],v=$('#fxPhoto')
 transform(v,{...f,lens:null,masks:null,portraits:[p,p]},f.fx?.[k]||roll().settings,i+1)
 if(baseOnly)return
 stopPortrait=movingPortrait(v,f,masks,p)
 visual=mountFX(v.parentElement,effect);visual.shot(i)
}
function effectOptions(value){
 return '<div class="lensOptions">'+lensTitles().map((name,i)=>B('fx'+i,'<canvas width="168" height="110"></canvas><span>'+name+'</span>',lensIds[i]===value?'marked':'')).join('')+'</div>'
}
function thumbnails(value){
 const bgs=['#c9a8b9','#b94d76','#ce86a1','#705283','#4189c1','#784daa','#9b4029','#9c7ccb','#408daa']
 $$('.lensOptions button').forEach((el,i)=>{
  const canvas=el.querySelector('canvas'),c=ctx(canvas)
  const g=c.createLinearGradient(10,0,154,113);g.addColorStop(0,bgs[i]);g.addColorStop(1,i===4||i===8?'#99e6fa':'#ffc1be')
  c.fillStyle=g;c.fillRect(0,0,168,110)
  if(i===0){
   c.strokeStyle='#ffffffdb';c.lineWidth=5;c.beginPath();c.arc(84,36,19,0,pi*2);c.moveTo(70,50);c.lineTo(98,22);c.stroke()
  }else{drawCameraEffect(c,lensIds[i],168,110,1,1.8);lensMark(c,i)}
  el.setAttribute('aria-pressed',String(value===lensIds[i]))
 })
}
function effectsDesk(){
 const k=S.pick
 const current=i=>S.frames[stripIndex(i,k)],editor={}
 let p=portraitPrefs(current(previewIndex).portraits?.[k]),newBeauty=false,newScene=false
 let effect=current(previewIndex).lens?.[k]||'none',masks=current(previewIndex).masks?.[k]||[0,0],changedFace=false,changedFx=false
 modal(T('Photo effects','照片特效','写真エフェクト')+' · '+stripName(),
 `<div class="lensDesk"><div>${visualFrame()}
 <div class="switch fxNav">${[0,1,2,3].map(i=>B('see'+i,num(i),i===previewIndex?'on':'soft')).join('')}</div>
 <p class="sub">${T('Choose an effect for all four photos on this strip. The originals stay intact.','应用至当前相纸的四格，原图保留，可随时切换。','編集中の4枚に適用します。元の写真はそのままです。')}</p></div>
 <div><div class="effectPanel"></div><div class="row lensAction">${B('close',T('Cancel','取消','キャンセル'),'soft')+done('keepfx')}</div></div></div>`,'wide')
 const mark=(baseOnly=false)=>{
   showLens(effect,previewIndex,masks,p,baseOnly)
   $$('.lensOptions button').forEach((el,i)=>{el.classList.toggle('marked',lensIds[i]===effect);el.setAttribute('aria-pressed',String(lensIds[i]===effect))})
   $$('.fxNav button').forEach((el,i)=>el.className=i===previewIndex?'on':'soft')
 }
 const controls=()=>setupEffects(effect,masks,(fx,pair,kind,style)=>{
  if(kind==='compare')return showLens(effect,previewIndex,masks,style,true)
  if(kind==='scene'||kind==='beauty'||kind==='slider'){
   p=style
   if(kind==='scene')newScene=true
   else newBeauty=true
   return mark(kind!=='scene')
  }
  if(kind==='fx')changedFx=true
  if(kind==='mask')changedFace=true
  effect=fx;masks=pair;mark()
 },true,p,editor)
 controls();mark()
 $$('.fxNav button').forEach((el,i)=>el.onclick=()=>{
  previewIndex=i
  const style=portraitPrefs(current(i).portraits?.[k])
  if(!newScene){p.scene=style.scene;p.wide=style.wide}
  if(!newBeauty)p.levels=style.levels
  if(!changedFx)effect=current(i).lens?.[k]||'none'
  if(!changedFace)masks=current(i).masks?.[k]||[0,0]
  controls();mark()
 })
 $('[data-a=keepfx]').onclick=()=>{
  if(changedFace||changedFx||newScene||newBeauty)remember()
  for(const f of S.frames){
   if(newScene||newBeauty){
    const pair=[...(f.portraits||[null,null])],style=portraitPrefs(pair[k])
    if(newScene){style.scene=p.scene;style.wide=p.wide}
    if(newBeauty)style.levels=copy(p.levels)
    pair[k]=style;f.portraits=pair
   }
   if(changedFx){const pair=[...(f.lens||['none','none'])];pair[k]=effect;f.lens=pair}
   if(changedFace){const pair=[...(f.masks||[[0,0],[0,0]])];pair[k]=masks.slice();f.masks=pair}
  }
  closeBox();refresh('pop')
 }
}

function lensMark(c,id){
 c.save();c.translate(84,36);c.lineCap='round';c.lineJoin='round'
 c.shadowColor='#440c4340';c.shadowOffsetY=2;c.shadowBlur=4
 const circle=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
 function star(x,y,r){
  c.save();c.translate(x,y);c.fillStyle='#fff5ba';c.strokeStyle='#fffef9';c.lineWidth=1.8
  c.beginPath();c.moveTo(0,-r)
  for(let i=0;i<4;i++){c.quadraticCurveTo(.11*r,-.11*r,r,0);c.rotate(.5*pi)}
  c.closePath();c.fill();c.stroke();c.restore()
 }
 if(id===1){
  const petal=c.createLinearGradient(0,-26,0,0)
  petal.addColorStop(0,'#fff9fe');petal.addColorStop(1,'#ff7492')
  c.fillStyle=petal;c.lineWidth=1.4;c.strokeStyle='#fff2eb'
  for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-22,-17,-8,-36,0,-21);c.bezierCurveTo(8,-36,22,-17,0,0);c.fill();c.stroke();c.rotate(pi*.4)
  }
  circle(0,0,5,'#ffe774');star(28,-15,6)
 }else if(id===2){cut(c,14,0,1,54,-.13);star(-26,-12,7)}
 else if(id===3){star(-6,3,23);star(17,-14,10);star(19,14,5)}
 else if(id===4){
  for(const [x,y,r] of [[-7,3,21],[16,-14,9],[22,9,6]]){
   const glass=c.createRadialGradient(x-3,y-3,2,x,y,r)
   glass.addColorStop(0,'#ffffff16');glass.addColorStop(.72,'#a6f4ffe6');glass.addColorStop(.92,'#ffcaec');glass.addColorStop(1,'#ffffff')
   circle(x,y,r,glass);c.shadowBlur=0;c.shadowOffsetY=0;circle(x-r*.36,y-r*.43,r*.18,'white')
  }
 }else if(id===5){
  c.rotate(.72);c.fillStyle='#ffdb7a';c.strokeStyle='#fff6dc';c.lineWidth=2
  c.beginPath();c.moveTo(0,28);c.lineTo(-14,-3);c.lineTo(14,-3);c.closePath();c.fill();c.stroke()
  c.strokeStyle='#ff4771';c.lineWidth=5
  for(const i of [0,1]){c.beginPath();c.moveTo(-9+3*i,6+i*9);c.lineTo(10-i*5,1+i*10);c.stroke()}
  for(let i=0;i<6;i++){c.strokeStyle=['#fff','pink','#eaff8a'][i%3];c.beginPath();c.moveTo((i-3)*4,-10);c.lineTo((i-3)*8,-19-i%3*4);c.stroke()}
 }else if(id===6){
  c.rotate(-.23);c.lineWidth=3;c.strokeStyle='#fff6e3';c.strokeRect(-26,-18,52,36)
  for(let i=0;i<6;i++)for(const y of [-13,10]){c.fillStyle='#ffdab6';c.fillRect(-22+8*i,y,4,4)}
  star(1,0,10)
 }else if(id===7){
  c.lineWidth=5
  for(let i=0;i<5;i++){c.strokeStyle=['#ff7493','#ffd693','#ffffc9','#91ffd4','#b9e7ff'][i];c.beginPath();c.arc(0,10,28-5*i,pi,pi*2);c.stroke();c.shadowBlur=0}
  for(const x of [-24,24]){circle(x,11,8,'white');circle(x+8,13,6,'#fff6ea');circle(x-8,13,5,'#edfeff')}
 }else if(id===8){
  c.strokeStyle='white';c.lineWidth=3.6
  for(let i=0;i<6;i++){c.rotate(pi/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-24);c.moveTo(-7,-17);c.lineTo(0,-11);c.lineTo(7,-17);c.stroke()}
  circle(0,0,5,'#bffffc')
 }
 c.restore()
}
