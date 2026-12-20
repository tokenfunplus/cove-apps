'use strict'
const slider=(id,label,min,max,value,step=1)=>`<label class="slider"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"><output>${value}</output></label>`
const done=(action,label=T('Apply','应用','決定'))=>B(action,I('check',17)+label,'primary')
const stripName=()=>T('Strip ','相纸 ','プリント ')+(S.pick?'B':'A')
const frameName=i=>T('Shot ','第 ','写真 ')+num(i)+T('',' 格','')
function selection(i){return B('crop'+i,num(i),i===active?'on':'soft',frameName(i))}
function crop(i){
 active=i
 const f=draft={...S.frames[i]},[,,w,h]=bounds(i,roll()),r=roll(),k=S.pick
 modal(T('Edit photo','编辑照片','写真を編集')+' · '+num(i),
 `<div class="cropDesk"><div>
 <div class="switch">${S.frames.map((_,j)=>selection(j)).join('')}</div>
 <div class="cropCanvas"><canvas id="crop" width="${w}" height="${h}"></canvas></div>
 <p class="sub">${T('Drag to reframe · Pinch or zoom','拖动调整构图 · 双指缩放','ドラッグで移動 · ピンチで拡大')}</p></div>
 <div class="sideTools">${slider('zoom',T('Zoom','缩放','ズーム'),1,4,f.z,.01)}
 <div class="row">${B('mirror',I('flip')+T('Flip','镜像','反転'),'soft fill')+B('rotate',I('redo')+T('Rotate','旋转','回転'),'soft fill')}</div>
 <div class="row">${B('next',I('swap')+T('Move down','下移一格','下へ'),'soft fill')+B('center',I('undo')+T('Reset','居中还原','戻す'),'soft fill')}</div>
 ${B('single',I('tune')+T('This photo’s colour','仅调整这一格的色调','この写真の色を調整'),'soft')}
 <div class="row">${B('swap',I('picture')+T('Replace','替换照片','写真変更'),'soft fill')}${nativeAvailable()||browserAvailable()?B('retake',I('camera')+T('Retake','补拍此格','撮り直す'),'soft fill'):''}</div>
 ${done('done')}</div></div>`,'wide')
 const v=$('#crop'),draw=()=>{
  transform(v,f,f.fx?.[k]||r.settings,i+1)
  $('#zoom').value=f.z;$('#zoom+output').textContent=f.z.toFixed(2)+'×'
 }
 draw()
 $('#zoom').oninput=e=>{f.z=+e.target.value;draw()}
 $('[data-a=mirror]').onclick=()=>{f.mirror=!f.mirror;draw()}
 $('[data-a=rotate]').onclick=()=>{f.q=(f.q+1)%4;draw()}
 $('[data-a=center]').onclick=()=>{Object.assign(f,{z:1,u:0,v:0,mirror:false,q:0});draw()}
 $('[data-a=done]').onclick=()=>{remember();S.frames[i]=f;closeBox();refresh('pop')}
 $('[data-a=next]').onclick=()=>{remember();const j=(i+1)%4;S.frames[i]=S.frames[j];S.frames[j]=f;active=j;closeBox();refresh('fade')}
 $('[data-a=single]').onclick=()=>tune(i,f)
 const touches=new Map()
 let prev,dist
 function points(){const [a,b]=[...touches.values()];return [a,b&&Math.hypot(a[0]-b[0],a[1]-b[1])]}
 v.onpointerdown=e=>{
  touches.set(e.pointerId,[e.clientX,e.clientY]);v.setPointerCapture(e.pointerId);[prev,dist]=points()
 }
 v.onpointermove=e=>{
  if(!touches.has(e.pointerId))return
  touches.set(e.pointerId,[e.clientX,e.clientY])
  const [p,next]=points()
  if(dist&&next)f.z=lim(f.z*next/dist,1,4)
  else{
   let dx=(p[0]-prev[0])*(f.mirror?-1:1),dy=p[1]-prev[1]
   for(let n=0;n<f.q;n++)[dx,dy]=[dy,-dx]
   const a=f.q%2?v.offsetHeight:v.offsetWidth,b=f.q%2?v.offsetWidth:v.offsetHeight,{w,h}=f.source
   const scale=Math.max(a/w,b/h)*f.z
   f.u=lim(f.u-(scale*w>a+.5?2*dx/(scale*w-a):0),-1,1)
   f.v=lim(f.v-(scale*h>b+.5?2*dy/(scale*h-b):0),-1,1)
  }
  prev=p;dist=next;draw()
 }
 v.onlostpointercapture=e=>{touches.delete(e.pointerId);[prev,dist]=points()}
}
function tune(i=-1,f=S.frames[stripIndex(0,S.pick)]){
 const single=i>=0,k=S.pick
 const settings={...(single&&f.fx?.[k]||roll().settings)}
 const keys=['mix','light','contrast','warmth','saturation','grain','glow','vignette','leak']
 const labels=tr('Mix|Light|Contrast|Warmth|Chroma|Grain|Bloom|Vignette|Light leak','强度|曝光|对比度|色温|饱和度|颗粒|柔光|暗角|漏光','強さ|露出|コントラスト|色温度|彩度|粒子|光彩|周辺減光|光漏れ')
 const [,,w,h]=bounds(i,roll())
 modal(T('Film lab','胶片暗房','フィルムラボ')+' · '+stripName()+(single?' / '+num(i):''),`<div class="lab">
 <div class="labLeft">
 <canvas width="${w}" height="${h}" id="grade"></canvas>
 <div class="row"><b id="filmName"></b>${B('compare',T('Hold for original','按住对比原片','長押しで元画像'),'soft')}</div>
 ${slider('mix',labels[0],0,100,settings.mix)}
 <div class="row">${B('zero',T('Reset','还原','戻す'),'soft')+done('graded',single?T('Apply to this shot','应用至这一格','この写真に適用'):T('Apply to all four','应用至整条','4枚に適用'))}</div>
 </div>
 <div class="labRight">
 <div class="switch">${B('tones',T('Presets','滤镜','フィルター'),'on')+B('tweak',I('tune',16)+T('Adjust','手动调整','調整'),'soft')}</div>
 <div class="filterGrid">${filterChoices(Film.names.map((_,i)=>i)).replaceAll('data-a="f','data-a="look')}</div>
 <div class="sliders" hidden>${keys.slice(1).map((key,j)=>slider(key,labels[j+1],j<4?-100:0,100,settings[key])).join('')}</div>
 </div></div>`,'wide')
 const v=$('#grade'),index=single?i:stripIndex(0,k)
 let queued=false
 const draw=(original=false)=>{
  transform(v,f,settings,index+1,original)
  $('#filmName').textContent=textOf(Film.names[settings.filter])
  for(const id of keys){$('#'+id).value=settings[id];$('#'+id+'+output').textContent=settings[id]}
  $$('.filterGrid button').forEach((b,j)=>b.classList.toggle('chosen',settings.filter===j))
 }
 draw()
 $$('.filterGrid canvas').forEach((el,id)=>{
  transform(el,f,{filter:id,mix:100},index+1)
  el.parentElement.onclick=()=>{settings.filter=id;settings.mix=100;draw();animate(v,[{opacity:.62},{opacity:1}],220)}
 })
 const switchPanel=manual=>{
  $('.sliders').hidden=!manual;$('.filterGrid').hidden=manual
  $('[data-a=tones]').className=manual?'soft':'on';$('[data-a=tweak]').className=manual?'on':'soft'
 }
 $('[data-a=tones]').onclick=()=>switchPanel(false)
 $('[data-a=tweak]').onclick=()=>switchPanel(true)
 $('[data-a=zero]').onclick=()=>{Object.assign(settings,blank(),{filter:0,mix:100});draw()}
 const compare=$('[data-a=compare]')
 compare.onpointerdown=e=>{compare.setPointerCapture(e.pointerId);draw(true)}
 compare.onlostpointercapture=()=>draw()
 compare.onkeydown=e=>{if(e.key===' ')draw(true)}
 compare.onkeyup=()=>draw()
 for(const id of keys)$('#'+id).oninput=e=>{
  settings[id]=+e.target.value
  if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;if(v.isConnected)draw()})}
 }
 $('[data-a=graded]').onclick=()=>{
  remember()
  if(single){
   f.fx=[...(f.fx||[null,null])];f.fx[k]=settings;S.frames[i]=f
  }else{
   roll().settings=settings
   for(const p of S.frames)if(p.fx)p.fx[k]=null
  }
  closeBox();refresh('flash');progress('filter')
 }
}


function paperBox(caption=false){
 const r=copy(roll())
 const preview='<div class="tray"><canvas id="testPaper" width="488" height="1342"></canvas></div>'
 const shapes=tr('Straight|Soft|Round|Cinema|Stitch','直角|圆角|胶囊|电影|缝线','角|丸み|カプセル|シネマ|縫い目')
 const choices=paperChoices([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]).replaceAll('data-a="s','data-a="paper')
 modal((caption?T('Lettering','题字与日期','タイトルと日付'):T('Frame shop','相框屋','フレーム'))+' · '+stripName(),
 `<div class="paperDesk">${preview}<div class="styles">
 ${caption?`<label class="field">${T('Caption','相纸题字','タイトル')}<input id="cap" maxlength="32" value="${esc(r.caption)}"></label>
 <div class="fontRow">${[0,1,2,3].map(j=>B('font'+j,'Aa','soft font'+j)).join('')}</div>
 <label class="field">${T('Date or note','日期或短句','日付・ひとこと')}<input id="when" maxlength="24" value="${esc(r.date)}"></label>
 <div class="row">${B('today',T('Today','今天','今日'),'soft')+B('noDate',T('Hide date','不显示','日付なし'),'soft')}</div>
 <label class="row">${T('Ink','墨色','インク')}<input id="ink" type="color" value="${r.ink}"></label>`:
 `<b id="paperName"></b>
 <div class="materials">${choices}</div>
 <div class="shapes">${shapes.map((shape,i)=>B('edge'+i,shape,'soft')).join('')}</div>
 ${slider('border',T('Width','留边','余白'),34,85,r.pad)}`}
 <div class="row">${B('close',T('Cancel','取消','キャンセル'),'soft')+done('write')}</div>
 </div></div>`,'mid')
 const v=$('#testPaper')
 const draw=()=>{
  const old=roll();S.rolls[S.pick]=r
  try{paint(v)}finally{S.rolls[S.pick]=old}
  if(caption)$$('.fontRow button').forEach((b,i)=>b.classList.toggle('on',r.font===i))
  else{
   $('#paperName').textContent=paperNames()[r.paper]
   $$('.materials button').forEach((b,i)=>{b.classList.toggle('chosen',r.paper===i);b.querySelector('svg')?.remove();if(r.paper===i)b.insertAdjacentHTML('beforeend',I('check',14))})
   $$('.shapes button').forEach((b,i)=>b.classList.toggle('on',r.edge===i))
   $('#border+output').textContent=r.pad
  }
 }
 if(caption){
  $$('.fontRow button').forEach((b,i)=>b.onclick=()=>{r.font=i;draw()})
  for(let [id,key] of [['cap','caption'],['when','date'],['ink','ink']])$('#'+id).oninput=e=>{r[key]=e.target.value;draw()}
  $('[data-a=today]').onclick=()=>{r.date=$('#when').value=today();draw()}
  $('[data-a=noDate]').onclick=()=>{r.date=$('#when').value='';draw()}
 }else{
  $$('.materials button').forEach((b,i)=>b.onclick=()=>{changePaper(r,i);draw()})
  $$('.shapes button').forEach((b,i)=>b.onclick=()=>{r.edge=i;draw()})
  $('#border').oninput=e=>{r.pad=+e.target.value;draw()}
 }
 $('[data-a=write]').onclick=()=>{remember();S.rolls[S.pick]=r;closeBox();refresh('fade');if(!caption)progress('frame')}
 draw()
}
function captionBox(){paperBox(true)}
function printBox(){
 const formats=tr('Current strip|Both strips|2 × 2 postcard|Square cover','当前单条|双条并排|四格明信片|方形封面','今の一枚|2列セット|4コマカード|スクエア')
 const sizes=['1200 × 3300','2496 × 3390','2364 × 1824','2364 × 2364']
 modal(T('Print shop','冲印室','プリントショップ'),`<div class="printShop"><div class="machine">
 <div class="feed"></div><div id="output"></div></div>
 <div class="layouts">
 ${formats.map((label,i)=>B('layout'+i,'<span>'+label+'</span><small>'+sizes[i]+'</small>')).join('')}
 <p class="sub">${T('Two strips, two different edits. Grid formats use the active strip.','双条保留两份独立调色，拼图取当前相纸。','2列は別々の色を保持。カードは編集中の一枚から。')}</p>
 ${B('save',I('print')+T('Print JPEG','冲印 JPEG','JPEG を作成'),'primary')}</div></div>`,'mid')
 let kind=0
 function display(index){
  kind=index
  $$('.layouts button:not(.primary)').forEach((b,i)=>b.classList.toggle('on',index===i))
  const v=sheet(index,false);$('#output').replaceChildren(v)
  animate(v,[{transform:'translateY(-103%)'},{transform:'translateY(-79%)',offset:.26},{transform:'translateY(-27%)',offset:.72},{transform:'translateY(0)'}],690,0,'cubic-bezier(.32,.04,.48,1)')
 }
 $$('.layouts button:not(.primary)').forEach((b,i)=>b.onclick=()=>display(i))
 $('[data-a=save]').onclick=async e=>{
  const b=e.currentTarget;b.disabled=true;tone('print')
  const v=$('#output canvas')
  animate(v,[{transform:'translateY(-8%)'},{transform:'translateY(2%) rotate(-1deg)'},{transform:'translateY(0)'}],620)
  await new Promise(resolve=>setTimeout(resolve,reduced.matches?20:520))
  if(!$('#box').open||!b.isConnected)return
  try{
   const out=sheet(kind)
   progress('print');closeBox()
   await savePhoto(out,'Pika-Roll-'+(kind+1)+'.jpg',lang)
  }catch{toast(T('Unable to print. Try a single strip.','冲印失败，请试试单条相纸。','プリントできません。1列でお試しください。'))}
  finally{b.disabled=false}
 }
 display(0)
}

