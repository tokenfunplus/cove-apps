'use strict'
const icons={
 heart:'M12 21 3.9 13A5.6 5.6 0 0 1 12 5.2 5.6 5.6 0 0 1 20.1 13Z',
 arrow:'M9 5l7 7-7 7',plus:'M4 12h16M12 4v16',x:'M5 5l14 14M5 19 19 5',check:'M4 12l5 5L20 6',
 star:'m12 2 3 6.5L22 10l-5.2 5 1.2 7-6-3.7-6 3.7 1.2-7L2 10l7-1.5z',
 undo:'M4 11a8 8 0 1 1 2 7M4 4v7h7',redo:'M20 11a8 8 0 1 0-2 7M20 4v7h-7',
 camera:'M5 7h2l1.6-3h6.8L17 7h2q3 0 3 3v7q0 3-3 3H5q-3 0-3-3v-7q0-3 3-3M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 10h.1',
 picture:'M3 6q0-3 3-3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3zM11 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0M4 18l4-4 2 2 6-6 5 5',
 frame:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M7 7h10v8H7zM11 18h2',
 album:'M5 3h14q1 0 1 1v16q0 1-1 1H5q-1 0-1-1V4q0-1 1-1M8 3v18M2.5 8h3M2.5 15h3M12 8h4m-4 4h3',
 dice:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3M8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1',
 sparkle:'M10 3Q9 12 2 13Q9 14 10 22Q11 14 18 13Q11 12 10 3M19 2v6m-3-3h6',
 sticker:'M22 12a10 10 0 1 0-10 10q6 0 10-10M12 22l2-6q.4-2 2.5-2L22 12M8 10h.1M14 9h.1M8 14q1.5 2 3 1',
 print:'M6 8V3h12v5M6 17H4q-2 0-2-2v-5q0-2 2-2h16q2 0 2 2v5q0 2-2 2h-2M6 14h12v7H6zM17 11h1',
 sound:'M3 10h4l5-5v14l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
 mute:'M3 10h4l5-5v14l-5-5H3zM16 9l6 6m0-6-6 6',play:'M6 3l14 9-14 9z',
 globe:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',trash:'M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
 zoom:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6M6 10h8M10 6v8',
 flip:'M12 3v18M8 6l-6 12h6zM16 6l6 12h-6z',tune:'M3 7h8m5 0h5M3 17h5m5 0h8M11 4h5v6h-5zM8 14h5v6H8z',
 swap:'M7 20V4L3 8m14-4v16l4-4',download:'M3 16v5h18v-5M12 3v13m-5-5 5 5 5-5'
}
function I(key,w=18){return `<svg width="${w}" height="${w}" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" stroke-width="${key==='dice'?2.5:1.9}" fill="none" aria-hidden="true"><path d="${icons[key]||icons.star}"/></svg>`}
const ib=(a,k,n,cls='')=>B(a,I(k),'icon '+cls,n)
const artTag=(key,alt='')=>`<img draggable="false" alt="${esc(alt)}" src="${key}.webp">`
function animate(el,frames,duration=360,delay=0,easing='cubic-bezier(.21,.75,.25,1)'){
 if(!reduced.matches&&el?.animate)return el.animate(frames,{duration,easing,delay,fill:'backwards'})
}
let audio
function tone(action){
 if(!P?.sound)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  const t=audio.currentTime
  const play=(hz,end,delay,duration,gain,type='sine')=>{
   const o=audio.createOscillator(),g=audio.createGain(),s=t+delay
   o.type=type;o.frequency.setValueAtTime(hz,s);o.frequency.exponentialRampToValueAtTime(end,s+duration)
   g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(gain,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+duration)
   o.connect(g);g.connect(audio.destination);o.start(s);o.stop(s+duration+.02);o.onended=()=>{o.disconnect();g.disconnect()}
  }
  if(action==='snap'){play(1300,96,0,.09,.1,'triangle');play(720,63,.052,.09,.11,'square');play(370,75,.14,.07,.035)}
  else if(action==='tick')play(720,710,0,.12,.08)
  else if(action==='print'){for(let i=0;i<15;i++)play(85,125,.044*i,.08,.032,'triangle');play(784,800,.75,.17,.045);play(1175,1190,.84,.36,.05)}
  else{play(360,880,0,.116,.048);play(960,1050,.062,.126,.032)}
 }catch{}
}
function home(){
 const instant=nativeAvailable()||browserAvailable()
 const capture=instant?B('quick',I('camera',21)+T('Four shots','四连拍','4連写'),'primary fill',T('Start four automatic shots','自动拍摄四张','自動で4枚撮影'))+B('shoot',voiceButton(),'soft options',T('Voice, effects and timer','语音、特效与倒计时','音声・エフェクト・タイマー')):B('shoot',I('camera',22)+T('Photo booth','开始拍摄','撮影する'),'primary fill')
 const section=(act,icon,title,content)=>`<section><div class="title">${I(icon,18)}<b>${title}</b>${B(act,T('See all','全部','すべて')+I('arrow',13),'all')}</div>${content}</section>`
 $('#app').innerHTML=`<header><img src="logo.webp" class="brand" alt="Pika Roll"><nav>
 ${B('samples',I('picture')+T('Sample rolls','样片','見本'))}
 ${B('play',I('dice')+T('Play','玩法','遊ぶ'))}
 ${B('album',I('album')+T('Album','相册','アルバム'))}
 ${ib('sound',P.sound?'sound':'mute',T('Toggle sounds','切换音效','効果音'))}
 ${B('language',I('globe',16)+L(),'locale')}
 </nav></header>
 <div class="workspace">
 <div class="stage">
 <div class="table">
 <div class="prop star">${artTag('st19')}</div>
 <div class="prop cherry">${artTag('st12')}</div>
 <div class="prop joy">${artTag('st14')}</div>
 ${B('shoot',artTag('camera'),'prop cam',T('Open booth','进入照相馆','撮影ブース'))}
 ${[0,1].map(k=>`<div class="strip side${k}"><div class="print"><canvas width="576" height="1584" id="strip${k}" tabindex="0" role="button" aria-label="${T('Edit strip ','编辑相纸 ','編集 ')+(k?'B':'A')}"></canvas><div class="tape"></div></div></div>`).join('')}
 </div>
 <div class="dock">
 ${ib('undo','undo',T('Undo','撤销','元に戻す'))+ib('redo','redo',T('Redo','重做','やり直す'))}<i></i>
 <span class="edits">${T('Edit','编辑','編集')}</span>${[0,1,2,3].map(i=>B('crop'+i,num(i),'num',T('Edit shot ','编辑照片 ','写真編集 ')+num(i))).join('')}
 <i></i>${ib('zoom','zoom',T('Enlarge','放大查看','拡大'))+ib('reset','trash',T('Reset strip','还原样片','リセット'),'delete')}
 </div></div>
 <aside>
 <div class="sources">${capture+B('open',I('picture',19)+T('Add photos','导入照片','写真を追加'),'soft fill')}</div>
 <div class="switcher">${B('roll0','A')+B('roll1','B')}<span role="status"></span>${B('shuffle',I('dice',15)+T('Surprise me','随机搭配','おまかせ'),'shuffle')}</div>
 ${section('filters','sparkle',T('Film','滤镜','フィルター'),'<div id="films"></div>')}
 ${section('frames','frame',T('Frames','相框','フレーム'),'<div id="papers"></div>')}
 ${section('stickers','sticker',T('Stickers','贴纸','シール'),'<div id="deco"></div>')}
 <div class="foot">${B('text','<b>Aa</b> '+T('Text','题字','文字'),'soft')+B('draw',I('pen',17)+T('Draw','涂鸦','ペン'),'soft')+B('effects',I('sparkle',16)+T('FX','特效','効果'),'soft')+B('export',I('print',20)+T('Print','冲印相纸','プリント'),'primary fill')}</div>
 </aside></div>`
 for(let k=0;k<2;k++)bindStrip($('#strip'+k),k)
 refresh('enter')
}
function filterChoices(list){
 return list.map(i=>B('f'+i,'<canvas width="126" height="94"></canvas><span>'+textOf(Film.names[i])+'</span>','thumb '+(roll().settings.filter===i?'chosen':''))).join('')
}
function filmThumbs(root){
 const f=S.frames[stripIndex(0,S.pick)]
 for(let v of $$(root+' .thumb canvas')){
  const id=+v.parentElement.dataset.a.slice(1)
  transform(v,f,{filter:id,mix:100},1)
 }
}
function paperChoices(ids){
 return ids.map(id=>B('s'+id,(id>=10?'<span style="background:'+plain[id-10]+'"></span>':artTag('p'+id))+(roll().paper===id?I('check',14):''),'swatch '+(roll().paper===id?'chosen':''),paperNames()[id])).join('')
}
const featured=(ids,n,max)=>ids.includes(n)?ids.slice(0,max):[...ids.slice(0,max-1),n]
function controls(){
 $('#films').innerHTML=filterChoices(featured([0,1,2,3,4],roll().settings.filter,5))
 filmThumbs('#films')
 $('#papers').innerHTML=paperChoices(featured([10,0,2,3,1,9,5,7],roll().paper,8))
 $('#deco').innerHTML=[12,19,14,13,6,31,0].map(id=>B('d'+id,artTag('st'+id),'decal',stickerName(id))).join('')
 for(let k=0;k<2;k++){
  const b=$('[data-a=roll'+k+']')
  b.classList.toggle('on',S.pick===k);b.setAttribute('aria-pressed',String(S.pick===k))
  $('.side'+k).classList.toggle('front',S.pick===k)
 }
 $('.switcher span').textContent=T('Editing strip ','正在编辑相纸 ','編集中 ')+(S.pick?'B':'A')
 $('[data-a=undo]').disabled=!undo.length;$('[data-a=redo]').disabled=!redo.length
}
function refresh(effect=''){
 controls()
 for(const k of [0,1]){
  const el=$('#strip'+k)
  paint(el,k)
  const base=el.parentElement
  if(effect==='enter')animate(base,[{opacity:0,transform:'translateY(-16%) rotate(-6deg)'},{opacity:1,transform:'translateY(1.6%) rotate(1.6deg)',offset:.72},{transform:'none'}],720,100*k)
  if(effect==='fade'||effect==='pop'&&S.pick===k)animate(base,[{transform:'scale(.978)'},{transform:'scale(1.018)',offset:.52},{transform:'scale(1)'}],370)
  if(effect==='flash')animate(el,[{filter:'brightness(2.2) contrast(.62)'},{filter:'none'}],480,k*60)
 }
}
function choose(k){
 if(k===S.pick)return
 S.pick=k;selected=-1;controls()
 const el=$('.side'+k+' .print')
 animate(el,[{transform:'translateY(2px)'},{transform:'translateY(-8px)',offset:.4},{transform:'none'}])
}
function quickFilter(id){
 remember()
 roll().settings={...roll().settings,filter:id,mix:100}
 for(const f of S.frames)if(f.fx)f.fx[S.pick]=null
 refresh('flash');progress('filter')
}
function changePaper(r,id){
 if(r.ink===defaultInk(r.paper))r.ink=defaultInk(id)
 r.paper=id
}
function placeSticker(id){
 const a=roll().stickers
 if(a.length>=30)return toast(T('Up to 30 stickers per strip','每条相纸最多 30 张贴纸','シールは30枚までです'))
 remember();const i=a.length
 a.push({id,x:i%2?655:140,y:223+(i*379)%1702,s:193,r:(i%3-1)*.21,flip:false})
 tone('pop');refresh('pop');progress('decorate')
}
function bindStrip(v,k){
 let touch
 function locate(e){
  const b=v.getBoundingClientRect(),a=(k?7:-9)*pi/180,dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2
  return [400+(Math.cos(a)*dx+Math.sin(a)*dy)*800/v.offsetWidth,1100+(-Math.sin(a)*dx+Math.cos(a)*dy)*2200/v.offsetHeight]
 }
 v.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(k);crop(stripIndex(0,k))}}
 v.onpointerdown=e=>{
  if(touch||e.button!==0)return
  const [x,y]=locate(e)
  touch={id:e.pointerId,x,y,other:k!==S.pick,j:roll(k).stickers.findLastIndex(s=>Math.hypot(s.x-x,s.y-y)<s.s*.52)}
  v.setPointerCapture(e.pointerId)
 }
 v.onpointermove=e=>{
  if(!touch||e.pointerId!==touch.id||touch.j<0)return
  const [x,y]=locate(e)
  if(!touch.drag&&Math.hypot(x-touch.x,y-touch.y)<17)return
  const r=roll(k),s=r.stickers[touch.j]
  if(!touch.drag){S.pick=k;remember();touch.drag=true;touch.dx=s.x-touch.x;touch.dy=s.y-touch.y;v.classList.add('dragging')}
  s.x=lim(x+touch.dx,48,752);s.y=lim(y+touch.dy,48,2152);paint(v,k)
 }
 v.onlostpointercapture=e=>{
  if(touch?.id!==e.pointerId)return
  v.classList.remove('dragging')
  const {drag,other,j,y}=touch;touch=null
  if(drag){controls();tone('pop');progress('decorate')}
  else if(other)choose(k)
  else if(j>=0)decorate(j)
  else if(y>2030)captionBox()
  else crop(stripIndex(lim(Math.floor((y-35)/496),0,3),k))
 }
 v.onpointercancel=()=>{v.classList.remove('dragging');touch=null;controls()}
}
function enlarge(){
 modal(T('Roll ','相纸 ','プリント ')+(S.pick?'B':'A'),'<div class="bigPhoto"><canvas width="800" height="2200"></canvas></div>','big')
 const el=$('.bigPhoto canvas');paint(el)
 el.onclick=()=>el.classList.toggle('expanded')
}


listen((a,e)=>{
 if(!S||changing)return
 const [,cmd,arg]=a.match(/^([a-z]+)(.*)$/i),n=+arg
 if(handlePlay(cmd,arg)||handleBooth(cmd,n))return
 switch(cmd){
  case 'language':savePrefs();home();break
  case 'sound':P.sound=!P.sound;savePrefs();e.target.closest('button').innerHTML=I(P.sound?'sound':'mute');tone('pop');break
  case 'roll':choose(n);break
  case 'undo':back(undo,redo);break
  case 'redo':back(redo,undo);break
  case 'zoom':enlarge();break
  case 'crop':crop(e.target.closest('#box')?n:stripIndex(n,S.pick));break
  case 'f':quickFilter(n);break
  case 's':remember();changePaper(roll(),n);refresh('pop');progress('frame');break
  case 'd':placeSticker(n);break
  case 'effects':effectsDesk();break
  case 'filters':tune();break
  case 'frames':paperBox();break
  case 'stickers':decorate();break
  case 'draw':decorate(-1,true);break
  case 'text':captionBox();break
  case 'export':printBox();break
  case 'reset':modal(T('Restore sample photos?','恢复初始样片？','見本に戻しますか？'),'<div class="row">'+B('close',T('Cancel','取消','キャンセル'),'soft')+done('yes',T('Restore','还原','戻す'))+'</div>');break
  case 'yes':remember();S=initial();active=0;closeBox();refresh('enter');break
  case 'shuffle':{
   remember();const id=pick([0,1,2,3,4,5,6,7,8,9].filter(i=>i!==roll().paper))
   changePaper(roll(),id);roll().settings={...blank(),filter:1+Math.floor(Math.random()*15),mix:90}
   for(const f of S.frames)if(f.fx)f.fx[S.pick]=null
   roll().stickers=arrange([pick([1,13,16,23,32]),pick([6,7,30,37]),pick([11,19,20,43]),pick([0,12,15,14])])
   tone('pop');refresh('enter');break
  }
 }
})
document.addEventListener('keydown',e=>{
 if(!S||changing||$('dialog[open]')||e.composedPath().some(el=>el.tagName==='DIALOG'))return
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)back(redo,undo);else back(undo,redo)}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight')choose(e.key==='ArrowLeft'?0:1)
})
;(async()=>{
 P={badges:{},recipes:[],sound:true,...await db.open({})}
 const keys=[...presets,'camera','logo',...locationsList().map((_,i)=>'bg'+(i+1)),...Array.from({length:10},(_,i)=>'p'+i),...Array.from({length:48},(_,i)=>'st'+i)]
 await Promise.all(keys.map(ensure))
 loadBoothPrefs();S=initial();home()
})().catch(e=>{$('#app').textContent=T('Please reopen to load the photo booth.','请重新打开照相馆。','もう一度開いてください。');console.error(e.name)})

