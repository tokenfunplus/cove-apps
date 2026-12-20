'use strict'
const names=['Velvet Room','Still Water','Side B','Night Drive','First Light'],genres=['Rhodes & Jazz','Ambient Piano','Lo-fi Beats','Synthwave','Dawn Jazz'],freq=[89.6,94.2,99.8,105.4,107.6]
const tracks=['Plum Light','Forgotten Room','The Corner Booth','Tail Lights','Last Call on Mercer','Frost on the Pier','Hydrangea Steps','Bayshore Blue','Lime and Honey','Lanterns Adrift','Sunday Polaroid','Glass Elevator','First Light']
const lengths=[77.838,80,80,78.37,102.4,100.8,104.1,101.5,100,100.8,98.2,101.1,72]
const sequence=[0,4,8,1,5,9,2,6,10,3,7,11,12]
const pref=()=>({i:0,track:0,cuts:[0,1,2,3,12],stars:{},likes:[],letters:{},history:[],volume:.55,music:.93,rain:0,sea:0,vinyl:.16,fire:0,tone:0,dimmer:0,motion:true,fx:true,loop:false,mode:'all',scene:-1,tape:[],answers:{},locks:[],tunes:[],heard:[],mixes:[],arrangement:"blend",talk:2,voices:[],rate:.96,season:"auto",weather:"auto",recent:[],position:0,deadline:0})
let S,stopAt=0,cursor=null,quietView=false,lastMeter=0,albumTab='all',frameId=0
const unlocked=()=>Object.keys(S.answers).length===4
const stationOf=i=>i===12?4:i%4
const scene=()=>S.scene===-1?S.i:S.scene
const stations=()=>[0,1,2,3,4].slice(0,unlocked()?5:4)
const available=()=>sequence.slice(0,unlocked()?13:12)
const save=()=>db.save(S),fmt=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const action=(cmd,t,c='soft')=>button(cmd,t,c),row=s=>'<div class="row">'+s+'</div>',hint=s=>'<p class="note">'+s+'</p>'
const iconData={
 mic:'M8 6a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0zM4.5 10v1a7.5 7.5 0 0 0 15 0v-1M12 19v3M8 22h8M9 7h2m2 0h2',
 skip:'M6 6l12 12M18 6 6 18',
 moonBook:'M3 4q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 5v15',
 focus:'M4 9V5h4m8 0h4v4M4 15v4h4m8 0h4v-4M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',

 play:'M6 3L21 12 6 21z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 prev:'M18 5v14L7 12zM5 5h1v14H5z',next:'M6 5v14l11-7zM18 5h1v14h-1z',
 back:'M21 12H3m7-7-7 7 7 7',wide:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',small:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
 scene:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 17l6-7 6 8m-2-3 3-3 4 4M16 7a1 1 0 1 0 .1 0',
 disc:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M5.5 12A6.5 6.5 0 0 1 12 5.5M18.5 12a6.5 6.5 0 0 1-6.5 6.5',
 mail:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 7l9 7 9-7',
 moon:'M21 15A9.6 9.6 0 0 1 9 3a9.5 9.5 0 1 0 12 12zM15 3v6m-3-3h6m1 2v4m-2-2h4',
 radio:'M9.6 12a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0M7.8 7a6.4 6.4 0 0 0 0 10M16.2 7a6.4 6.4 0 0 1 0 10M5 4a10.5 10.5 0 0 0 0 16M19 4a10.5 10.5 0 0 1 0 16',
 sliders:'M4 6h3m4 0h9M4 12h9m4 0h3M4 18h5m4 0h7M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12',muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 star:'M12 21C-8 7 7-1 12 7 17-1 32 7 12 21Z',
 loop:'M3 11V9q0-3 3-3h14l-3-3m3 3-3 3m4 4v2q0 3-3 3H4l3 3m-3-3 3-3',
 tape:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2zM6 19l2-4h8l2 4M5 10a2 2 0 1 1 4 0 2 2 0 1 1-4 0M15 10a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
 lamp:'M5 13L8 4h8l3 9zM12 13v7m-4 0h8m0-7v3',
 plus:'M4 12h16M12 4v16',ok:'M4 12l5 5L20 6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',minus:'M5 12h14'
}
const icon=(id,solid=false)=>'<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+iconData[id]+'"/></svg>'
const tiny=(a,id,name,cl='tiny')=>button(a,icon(id),cl,name)
const sleeve=k=>'<span class="sleeve" style="background-image:url('+(k===12?'city4':'sleeves'+Math.floor(k/4))+'.webp);background-position:'+(k===12?'45% 46%':k%2*100+'% '+(k%4>1?100:0)+'%')+';background-size:'+(k===12?'cover':'200% 200%')+'"></span>'
const views=()=>T(['Tower lights','Moon harbor','Last train','Neon bay','First light'],['塔影河湾','月下渔港','末班电车','霓虹港口','樱花初阳'],['塔の灯','月の港','終電','ネオンの湾','桜の朝'])
const navLabels=()=>T(['Records','Mix','Signals','Letters','Sleep'],['唱片架','混音台','寻台','来信','定时'],['レコード','ミキサー','受信','便り','タイマー'])
function panel(title,html,kind=''){
 studio.stop(true);const d=$('#box');d.className=kind;d.ariaLabel=title;box(title,html)
}
$('#box').addEventListener('close',()=>{
 if($('#box').open)return
 studio.stop(true);mail.close();dj.close();endCall();$('#box').replaceChildren()
})
function mount(){
 const keys=[['prev',T('Previous track','上一首','前の曲')],['play',T('Play','播放','再生')],['next',T('Next track','下一首','次の曲')],['loop',T('Play mode','播放方式','再生モード')],['star',T('Favorite track','收藏曲目','お気に入り')]]
 const markers=Array.from({length:11},(_,i)=>'<span style="left:'+i*10+'%">'+(88+i*2)+'</span>').join('')+stations().map(i=>'<i style="left:'+(freq[i]-88)*5+'%"></i>').join('')
 const leds=button('dj',icon('mic')+'<span>'+T('Studio','主播台','スタジオ')+'</span>','navKey studioKey')+navLabels().map((label,i)=>button(['library','mix','call','letter','timer'][i],icon(['disc','sliders','radio','mail','moon'][i])+'<span>'+label+'</span>','navKey')).join('')
 const transport=keys.map(([id,label])=>button(id,icon(id,!['loop','star'].includes(id)),'lever',label).replace('<button','<button id="'+id+'"')).join('')
 const radio=button('deck','<span id="album"></span><span class="record"></span>','coverArt',T('Now playing','当前曲目','再生曲'))+
 '<div class="speaker"><div class="logoPlate"><span class="station"></span><span class="indicator">ON AIR</span></div><strong class="track"></strong><canvas width="540" height="86" id="meter"></canvas><div class="scrub"><span id="elapsed"></span><input id="progress" type="range" min="0" max="1000" step="1" value="0" disabled aria-label="'+T('Seek','播放进度','再生位置')+'"><span id="total"></span></div></div>'
 const tuner='<div class="glass"><div class="readout"><b id="freq"></b><small>FM</small><span class="time"></span></div><div tabindex="0" role="slider" aria-label="FM" aria-valuemin="88" aria-valuemax="108" class="ruler">'+markers+'<div id="needle"></div></div></div><div class="knob"><div id="dial" role="slider" aria-label="'+T('Tuning','调频','選局')+'" aria-valuemin="88" aria-valuemax="108" tabindex="0"><canvas width="420" height="420"></canvas></div></div>'
 const presets=stations().map(i=>button('s'+i,'<span>'+(i===4?'✧':'M'+(i+1))+'</span> '+freq[i],'preset',names[i])).join('')
 const gain='<div class="vol">'+tiny('mute','sound',T('Mute','静音','消音'),'mute')+'<input type="range" id="volume" aria-label="'+T('Volume','音量','音量')+'" min="0" max="100" value="'+Math.round(S.volume*100)+'"></div>'
 $('#app').innerHTML='<div id="pan"><div id="vista"><canvas width="1504" height="846" id="weather"></canvas><div id="places"></div></div></div><div class="shades"></div>'+
 '<header><div class="brand"><h1>After Hours</h1><span>'+T('MIDNIGHT RADIO','深 夜 私 人 电 台','深 夜 の ラ ジ オ')+'</span></div><div class="tools">'+
 tiny('scenes','scene',T('View and lighting','夜景与灯光','景色と灯り'))+tiny('view',quietView?'small':'wide',T('Window mode','赏景模式','窓辺モード'))+button('language',L(),'tiny lang')+'</div></header>'+
 '<div id="table"><section class="case"><div class="fascia"><div class="display">'+radio+'</div>'+tuner+'<div class="lower"><div class="bank">'+presets+'</div><div class="transport">'+transport+'</div>'+gain+'</div></div><nav>'+leds+'</nav></section>'+
 '<div class="compact">'+tiny('view','small',T('Show radio','展开电台','ラジオに戻る'))+button('deck','','compactInfo')+button('play','','compactPlay')+tiny('next','next',keys[2][1])+'</div></div>'
 dj.mount();night.mount(scene());bindPan()
 $('#progress').oninput=e=>{if(air.song?.duration)air.song.currentTime=air.song.duration*+e.target.value/1000;clock();programme.snapshot()}
 const v=$('#volume')
 v.oninput=()=>{S.volume=v.value/100;updateVolume()}
 v.onchange=save
 for(const el of [$('.ruler'),$('#dial')])setTuner(el)
 lights()
}
function setTuner(el){
 const dial=el.id==='dial';let angle,base,moved,pointer
 const read=e=>{const r=el.getBoundingClientRect();return dial?Math.atan2(e.clientX-r.left-r.width/2,r.top+r.height/2-e.clientY):lim(88+20*(e.clientX-r.left)/r.width,88,108)}
 el.onpointerdown=e=>{
  if(!e.isPrimary)return
  el.setPointerCapture(pointer=e.pointerId);base=freq[S.i];angle=read(e);moved=false;cursor=dial?base:angle;tune(cursor)
  el.classList.add('turning')
 }
 el.onpointermove=e=>{
  if(cursor==null||!el.hasPointerCapture(e.pointerId))return
  const v=read(e),prior=cursor
  if(dial){const delta=Math.atan2(Math.sin(v-angle),Math.cos(v-angle));cursor=lim(cursor+delta*4,88,108);moved=moved||Math.abs(cursor-base)>.29;angle=v}else cursor=v
  if(Math.round(cursor*2)!==Math.round(prior*2))air.tick(cursor)
  tune(cursor)
 }
 el.onpointerup=e=>{
  if(cursor==null||e.pointerId!==pointer)return
  const s=stations(),d=s.map(i=>Math.abs(freq[i]-cursor)),i=dial&&!moved?(S.i+1)%s.length:d.indexOf(Math.min(...d))
  cursor=null;el.classList.remove('turning');preset(i)
 }
 el.onlostpointercapture=()=>{if(cursor!=null){cursor=null;el.classList.remove('turning');tune(freq[S.i])}}
 el.onkeydown=e=>{const a=['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].indexOf(e.key),n=stations().length;if(a>=0){e.preventDefault();preset((S.i+(a<2?-1:1)+n)%n)}}
}
function tune(f){
 $('#needle').style.transitionDuration=cursor==null?'.45s':'0s';$('#needle').style.left=(f-88)*5+'%';$('#freq').textContent=f.toFixed(1)
 drawKnob($('#dial canvas'),(f-98)/4)
 for(const el of [$('#dial'),$('.ruler')])el.setAttribute('aria-valuenow',f.toFixed(1))
}
function dim(){
 $('#app').style.setProperty('--dim',S.dimmer);$('#app').classList.toggle('still',!S.motion);night.still()
}
function updateVolume(){
 const v=$('#volume');v.value=Math.round(100*S.volume)
 v.style.setProperty('--v',v.value+'%');$('.mute').innerHTML=icon(S.volume?'sound':'muted')
 $('.mute').ariaLabel=S.volume?T('Mute','静音','消音'):T('Unmute','恢复音量','音量を戻す')
 if(!S.volume)studio.stop()
 if(air.playing||air.context?.state==='running')air.level(S.volume*falloff())
}
function lights(){
 const j=S.i,k=S.track,on=air.playing,a=$('#app')
 $('.djBadge .portrait').style.backgroundPosition=(j%3*50)+'% '+(j>2?100:0)+'%'
 if($('#miniRain'))$('#miniRain').value=Math.round(S.rain*100)
 a.classList.toggle('lit',on);a.classList.toggle('view',quietView)
 if(cursor==null)tune(freq[j])
 $('#album').innerHTML=sleeve(k)
 $('.station').textContent=names[j];$('.track').textContent=tracks[k];$('.indicator').textContent=air.live?'LIVE':'ON AIR';$('.indicator').title=air.takeTitle
 $('.track').title=tracks[k]+' '+air.takeTitle;$('.compactInfo').innerHTML=sleeve(k)+'<span>'+tracks[k]+'<small>'+freq[j]+' · '+names[j]+'</small></span>'
 const label=on?T('Pause','暂停','一時停止'):T('Play','播放','再生')
 for(let x of $$('.compactPlay,#play')){x.innerHTML=icon(on?'pause':'play',true);x.title=x.ariaLabel=label}
 for(const el of $$('.preset'))el.classList.toggle('active',el.dataset.a==='s'+j)
 const liked=S.likes.includes(k)
 $('#star').innerHTML=icon('star',liked);$('#star').classList.toggle('liked',liked);$('#star').setAttribute('aria-pressed',liked)
 $('#loop').innerHTML=(S.mode==='tape'?icon('tape'):icon('loop'))+(S.mode==='one'?'<sup>1</sup>':S.mode==='station'?'<sup>FM</sup>':'')
 $('#loop').title=$('#loop').ariaLabel=modeName()
 $('[data-a=call]').classList.toggle('caught',unlocked())
 dim();night.show(scene());updateVolume();clock()
}
const falloff=()=>stopAt?lim((stopAt-Date.now())/15000,0,1):1
function modeName(){return {all:T('All records','全部连播','すべての曲'),one:T('Repeat track','单曲循环','一曲リピート'),station:T('Stay on station','频道循环','同じ局'),tape:T('Mixtape','混音带','ミックステープ')}[S.mode]}
function choose(k,mode=S.mode,reset=false){
 const pos=!reset&&air.id===-1&&k===S.track?S.position:0
 if(k!==S.track||reset){programme.track();S.position=0}
 if(!available().includes(k))return
 S.track=k;S.i=stationOf(k);S.cuts[S.i]=k;S.mode=mode==='tape'&&!S.tape.includes(k)?'all':mode
 S.loop=S.mode==='one'
 air.go(k,reset,pos);save()
}
function preset(i){programme.end();choose(S.cuts[i],S.mode==='tape'?'station':S.mode)}
function queue(){return S.session?S.session.order:S.mode==='tape'&&S.tape.length?S.tape:S.mode==='station'?available().filter(k=>stationOf(k)===S.i):available()}
function nextCut(dir=1,manual=false){
 if(S.mode==='one'&&!manual)return S.track
 const list=queue()
 return list[(list.indexOf(S.track)+dir+list.length)%list.length]
}
function advance(dir=1,manual=false){
 if(stopAt&&Date.now()>=stopAt){clock();return}
 if(manual)programme.dismiss()
 choose(nextCut(dir,manual),S.mode,true)
}
function clock(){
 if(!S||!$('#progress'))return
 $('.time').textContent=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false})
 const song=air.id===S.track?air.song:null,v=$('#progress'),head=song?.currentTime??S.position??0,total=song?.duration||lengths[S.track]
 v.disabled=!song?.duration
 if(!v.matches(':active'))v.value=Math.round(head/total*1000)
 v.style.setProperty('--v',v.value/10+'%');$('#elapsed').textContent=fmt(head);$('#total').textContent=fmt(total)
 const left=stopAt-Date.now()
 if(stopAt&&left<=0){programme.expire();return}
 programme.update()
 if(stopAt&&left<15000&&air.playing)air.level(S.volume*falloff())
 $('[data-a=timer] span').textContent=stopAt?fmt(Math.ceil(left/1000)):navLabels()[4]
}
const levels=new Float32Array(36)
function meter(t){
 frameId=requestAnimationFrame(meter)
 if(S&&!document.hidden&&$('#box').open)refreshLP()
 if(!S||document.hidden||t-lastMeter<(reduced.matches||!S.motion?380:air.playing?42:230))return
 lastMeter=t
 const c=$('#meter').getContext('2d'),bins=air.spectrum(),speech=studio.meter()
 $('#app').style.setProperty('--voice',speech)
 c.clearRect(0,0,540,86)
 for(let i=0;i<36;i++){
  const a=1.181**i
  let level=0
  for(let j=Math.floor(a);j<=Math.ceil(a*1.175);j++)level=Math.max(level,bins[j]/258)
  if(studio.active&&speech>0)level=Math.max(level,speech*(.45+.62*Math.abs(Math.sin(i*.14+t/500))))
  levels[i]=Math.max(level,levels[i]-.043)
  for(let n=0;n<9;n++){
   c.fillStyle=n<level*9?(n>6?'#ff713c':'#ffcd7e'):n>0&&n===Math.floor(levels[i]*9)?'#ff9659':'#efae672c'
   c.fillRect(15*i+1,78-n*9,11.25,6)
  }
 }
}
listen(async (a,e)=>{
 if(!S)return
 if(programme.handle(a)||dj.action(a,e)||mail.action(a)||broadcastAction(a)||deskAction(a)||room.action(a))return
 if(a==='deck'){if(!air.playing)choose(S.track);deck();return}
 if(a==='play'){if(air.playing){programme.snapshot();programme.dismiss();air.stop()}else choose(S.track);return}
 if(a==='language'){programme.dismiss();mount();save();return}
 if(/^s\d$/.test(a)){closeBox();preset(+a[1]);return}
 if(a==='prev'||a==='next'){advance(a==='next'?1:-1,true);return}
 if(a==='star'){toggleLike(S.track);return}
 if(a==='loop'){
  programme.end()
  S.mode={all:'one',one:'station',station:'all',tape:'all'}[S.mode];S.loop=S.mode==='one'
  toast(modeName());lights();save();return
 }
 if(a==='mute'){if(S.volume){S.lastVolume=S.volume;S.volume=0}else S.volume=S.lastVolume||.55;updateVolume();save()}
 if(a==='view'){quietView=!quietView;$('.tools [data-a=view]').innerHTML=icon(quietView?'small':'wide');lights();centerView()}

})
setInterval(clock,350)
db.open(pref()).then(v=>{
 S={...pref(),...v}
 if(v.track==null){S.track=v.i||0;S.mode=v.loop?'one':'all';S.likes=Object.keys(v.stars||{}).filter(i=>v.stars[i]).map(Number)}
 studio.init();programme.resume();mount();requestAnimationFrame(meter)
})

function updatePresets(){
 if(!unlocked()||$('.bank [data-a=s4]'))return
 $('.bank').insertAdjacentHTML('beforeend',button('s4','<span>✧</span> 107.6','preset',names[4]))
 $('.ruler').insertAdjacentHTML('beforeend','<i style="left:98%"></i>')
 lights()
}

addEventListener('pagehide',()=>{if(!S)return;programme.snapshot();studio.cancel();studio.stopRecord();studio.stop();if(air.playing)air.stop(true)})
document.addEventListener('visibilitychange',()=>{if(S&&document.hidden)programme.snapshot()})
