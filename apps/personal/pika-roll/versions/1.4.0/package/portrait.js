'use strict'
const softPresets=[[0,0,0,0],[33,22,17,18],[52,38,14,14],[38,19,30,34]]
const locationsList=()=>tr('Mt. Fuji|Tokyo Tower|Kyoto|Paris|Santorini|London','富士山|东京塔|京都金阁寺|巴黎铁塔|圣托里尼|伦敦大本钟','富士山|東京タワー|金閣寺|パリ|サントリーニ|ロンドン')
const retouchLabels=()=>tr('Smoothing|Brightening|Slimming|Eye size','磨皮|美白|瘦脸|大眼','美肌|明るさ|小顔|目の大きさ')
const levelsValid=v=>Array.isArray(v)&&v.length===2&&[...v].every(r=>Array.isArray(r)&&r.length===4&&[...r].every(x=>Number.isInteger(x)&&x>=0&&x<=100))
const usesBeauty=p=>p.levels.some(row=>row.some(Boolean))
function portraitPrefs(value){
 const scene=value?.scene
 return {wide:value?.wide!==false,levels:levelsValid(value?.levels)?copy(value.levels):[softPresets[0].slice(),softPresets[0].slice()],
  scene:Number.isInteger(scene)&&scene>=0&&scene<=6?scene:0}
}
function portraitHost(){
 const [a,b]=String(window.cove?.sdkVersion||'').split('.').map(Number)
 return a>1||a===1&&b>=22
}
const subjectMasks=new WeakMap()
let segmenter,retoucher
function cutout(source){
 let saved=subjectMasks.get(source)
 if(!saved){
  segmenter??=FaceKit.segment()
  const {im,x,y,w,h}=source,mask=segmenter(im,x,y,w,h)
  saved=cv(mask.width,mask.height)
  ctx(saved).drawImage(mask,0,0)
  subjectMasks.set(source,saved)
 }
 return saved
}
function processPortrait(v,f,p){
 if(!p)return
 if(usesBeauty(p)){
  retoucher??=FaceKit.createBeautyRenderer()
  retoucher(v,photoPoses(f,v).map(pt=>({...pt,opacity:1})),p.levels)
 }
 const bg=art['bg'+p.scene]
 if(!bg)return
 const {w,h}=f.source,mask=cutout(f.source),m=cv(v.width,v.height),c=ctx(m)
 const a=f.q%2?v.height:v.width,b=f.q%2?v.width:v.height,s=Math.max(a/w,b/h)*f.z
 c.translate(v.width/2,v.height/2)
 if(f.mirror)c.scale(-1,1)
 c.rotate(f.q*pi/2)
 c.drawImage(mask,-a/2-(w*s-a)*(f.u+1)/2,-b/2-(h*s-b)*(f.v+1)/2,w*s,h*s)
 FaceKit.compositePortrait(v,m,bg,false,p.wide)
 m.width=0
}
function portraitOptions(p){
 const options={beauty:copy(p.levels)}
 if(p.scene){
  const v=cv(960,640),c=ctx(v)
  c.drawImage(art['bg'+p.scene],0,0,v.width,v.height)
  options.widePortrait=p.wide
  options.backdrop=c.getImageData(0,0,v.width,v.height).data
 }
 return options
}
const whoNames=()=>tr('Together|Left|Right','两人一起|左边|右边','ふたり|左|右')
const personChoice=target=>'<div class="duet">'+whoNames().map((v,i)=>B('who'+i,v,i===target?'chosen':'')).join('')+'</div>'
const looksNames=()=>tr('Off|Natural|Glow|Doll','关闭|自然|透亮|甜美','オフ|ナチュラル|透明感|ドール')
function sliderBar(p,target){
 const values=p.levels[target===2?1:0]
 const presets=looksNames().map((t,i)=>B('look'+i,t)).join('')
 return personChoice(target)+'<div class="looks">'+presets+'</div><div class="retouchGrid">'+
 retouchLabels().map((name,i)=>`<label class="sliderLine"><span>${name}</span><input type="range" data-level="${i}" min="0" max="100" step="1" value="${values[i]}" aria-label="${name}"><output></output></label>`).join('')+'</div>'+
 '<div class="portraitNote">'+B('compare',T('Hold to compare','按住对比','長押しで比較'),'compare')+
 B('clearlook',T('Reset','全部归零','リセット'),'resetBeauty')+'</div>'
}
function portraitReadout(panel,p,target){
 const levels=p.levels,side=target===2?1:0
 panel.querySelectorAll('[data-level]').forEach((input,i)=>{
  const v=levels[side][i]
  input.value=v
  input.style.setProperty('--amount',v+'%')
  const different=!target&&levels[0][i]!==levels[1][i]
  input.nextElementSibling.textContent=different?levels[0][i]+' / '+levels[1][i]:v
 })
 panel.querySelectorAll('.looks button').forEach((button,i)=>{
  const match=levels.every((row,j)=>target&&target-1!==j||row.every((v,k)=>v===softPresets[i][k]))
  button.setAttribute('aria-pressed',String(match))
 })
 panel.querySelector('[data-a=beauty] i')?.toggleAttribute('hidden',!usesBeauty(p))
}
function travelPanel(p){
 return '<div class="sceneryGrid">'+locationsList().map((name,i)=>
 B('scene'+(i+1),'<canvas width="300" height="176"></canvas><span>'+name+'</span>',p.scene===i+1?'checked':'')).join('')+
 '</div><div class="travelTools">'+B('scene0',T('Original','原背景','元の背景'),p.scene?'':'chosen')+
 B('framing',T('Wide shot','旅行构图','広角'),p.wide?'chosen':'')+
 B('credit',T('Photo credits','图片来源','写真の出典'))+'</div>'
}
function drawLocations(panel,p){
 const toggle=panel.querySelector('[data-a=framing]')
 toggle.disabled=!p.scene
 toggle.setAttribute('aria-pressed',String(p.scene>0&&p.wide))
 panel.querySelectorAll('.sceneryGrid button').forEach((b,i)=>{
  const v=b.querySelector('canvas')
  ctx(v).drawImage(art['bg'+(i+1)],0,0,v.width,v.width*2/3)
  b.setAttribute('aria-pressed',String(p.scene===i+1))
 })
}
function comparePortrait(panel,p,redraw){
 const button=panel.querySelector('.compare')
 if(!button)return
 let comparing=false
 function compare(on){
  if(comparing===on)return
  comparing=on
  button.classList.toggle('held',on)
  redraw(on?{scene:p.scene,wide:p.wide,levels:[softPresets[0],softPresets[0]]}:p)
 }
 button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);compare(true)}
 button.onlostpointercapture=button.onpointercancel=button.onblur=()=>compare(false)
 button.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();compare(true)}}
 button.onkeyup=()=>compare(false)
}
