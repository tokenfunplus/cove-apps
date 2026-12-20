import {smooth} from './ring-path.js'
import {flightZoom,legOf,moonSite} from './encounter.js'
import enceladusSources from './enceladus-credits.txt'
import {members} from './figures.js'
import distanceSources from './distance-credits.txt'
import {chart,trail,course} from './hunt.js'
import {view} from './viewer.js'
import {skyIndex,aim,driftTarget,driftApproach,nebulaPreviews} from './drift.js'
import {soundscape} from './music.js'
import starSources from './constellation-credits.txt'
import deepSources from './deep-credits.txt'
import {objects,bodies,isFigure,names,route,routes,stellar,worlds,relief,hasPassage} from './catalog.js'
import {maps} from './planet-maps.js'
import {init,bookmarks,read,write,live,supports,share,say,quiet} from './host.js'
import sources from './credits.txt'
import planetSources from './planet-credits.txt'
import pillarsSources from './pillars-credits.txt'
import helixSources from './helix-credits.txt'
import crabSources from './crab-credits.txt'
import library from './three-license.txt'
const $=id=>document.getElementById(id)
const audio=soundscape()
const icons={
  launch:'<path d="m3 11 18-8-7.8 18-2.7-7.6L3 11Zm7.5 2.4L21 3" stroke-width="1.8"/>',
  climb:'<path d="m4 12 7-7 7 7m-14 6 7-7 7 7" stroke-width="1.8"/>',
  clean:'<path d="M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5"/>',
  reveal:'<path d="M4 9h5V4M20 9h-5V4M9 20v-5H4M15 20v-5h5"/>',
  silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5M21 10l-5 5"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q3 4 0 8M19 5q5 7 0 14"/>',
  seek:'<path d="M10 3q0 8 -8 9 8 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6M16 5h6"/>',
  rocket:'<path d="M21 3 4 10l7 3 3 7zM11 13 21 3"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  save:'<path d="M5.5 4q0-1.5 1.5-1.5h10q1.5 0 1.5 1.5v17l-6.5-4.7L5.5 21Z"/>',
  library:'<path d="M4 4v16M9 4v16M14 4l5 16"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  play:'<path d="M8 5.5 18 12 8 18.5Z" fill="currentColor"/>',
  pause:'<path stroke-width="3" d="M9 5v14M15 5v14"/>',
  fly:'<circle cx="12" cy="12" r="10.75"/><path d="M10 8.5 15.5 12 10 15.5Z"/>',
  stop:'<circle cx="12" cy="12" r="10.75"/><path d="M9 9h6v6H9Z"/>',
  back:'<path d="m11 6-6 6 6 6M20 6l-6 6 6 6"/>',forward:'<path d="m4 6 6 6-6 6m9-12 6 6-6 6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  ask:'<path d="M4 4h16v12H9l-5 4Z"/><path d="M8 9h8m-8 3h4"/>',
  listen:'<path d="M3 13v-2a9 9 0 0 1 18 0v6M3 12h4v8H5q-2 0-2-2ZM21 12h-4v8h2q2 0 2-2Z"/>',
  map:'<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="11" ry="6" transform="rotate(-30 12 12)"/>',
  check:'<path d="m4 13 5 5L20 6"/>'
}
const svg=icon=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.54" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[icon]+'</svg>'
function label(el,txt){if(el.id!=='stage')el.title=txt;el.setAttribute('aria-label',txt)}
function control(id,key,txt,both=false){
  const el=$(id)
  label(el,txt);el.innerHTML=key?svg(key):''
  if(both||!key)el.append(txt)
}
const tr=(a,b)=>zh?b:a
const name=k=>objects[k][+zh]
function elem(tag,text,parent,cls){
  const el=document.createElement(tag)
  if(text)el.textContent=text
  if(cls)el.className=cls
  parent?.append(el)
  return el
}
let notice
function toast(message){
  clearTimeout(notice)
  $('message').textContent=message;$('message').hidden=false
  notice=setTimeout(()=>$('message').hidden=true,2600)
}
let zh=false,id='saturn',active=null,engine,flight=null,speed=0,day=0,paused=false,started=false
let stepTime=0,uiTick=0
const crossingSeconds=19
const stopSeconds=key=>hasPassage(key)?crossingSeconds:18
const tourMinutes=Math.round(route.reduce((sum,key)=>sum+stopSeconds(key),0)/60)
let crossing=false
const pref=matchMedia('(prefers-reduced-motion: reduce)')
const rates=[-120,-30,-7,-1,0,1,7,30,120]
let hunt=null,hiddenUI=false
function toggleUI(value){
  hiddenUI=value
  $('atlas').classList.toggle('cinema',value)
  $('reveal').hidden=!value
  if(!value)$('stage').focus()
}
function huntLabels(){
  $('hunt').hidden=!hunt
  $('depth').hidden=id!=='drift'||!sign||!!hunt
  if(id!=='drift')return
  control('fly',hunt?'stop':'seek',hunt?tr('End hunt','结束寻星'):tr('Star hunt','星座寻踪'),true)
  control('surprise','seek',hunt?tr('Show the target','显示目标'):tr('Find another constellation','寻找下一个星座'))
  if(!hunt)return
  $('target').textContent=signName(hunt.goal)
  $('task').textContent=(hunt.done?tr('Located','已找到'):tr('Find','寻找'))+' · '+(hunt.found.length+Number(!hunt.done))+' / 3'
  control('abandon','close',tr('End hunt','结束寻星'))
}
function endHunt(){
  hunt=null;huntLabels();engine.animate(cruise)
}
function pickGoal(){
  hunt.done=0;hunt.locked=0
  hunt.goal=trail(engine.snapshot(),skyIndex,seen,hunt.found)
  hunt.known=seen.has(hunt.goal.key)
  $('sketch').replaceChildren(chart(hunt.goal))
  huntLabels()
}
function beginHunt(){
  if(hunt)return endHunt()
  setCruise(false)
  hunt={found:[]}
  engine.animate(true)
  pickGoal()
  toast(tr('Look toward the arrow. Hold the pattern in the center.','沿箭头方向拖动视角，让目标图案在中央停留。'))
}
function track(pose,s,ms){
  if(!hunt||paused)return
  const arrow=$('compass').firstElementChild,dist=$('compass').lastElementChild
  if(hunt.done){
    if(ms-hunt.done<1700)return
    if(hunt.found.length===3){
      toast(tr('All three found · ','本轮全部找到 · ')+hunt.found.map(k=>signName(skyIndex.find(q=>q.key===k))).join(' · '))
      endHunt()
    }else pickGoal()
    return
  }
  const c=course(pose,hunt.goal)
  const hit=c.close&&s?.key===hunt.goal.key
  arrow.style.transform='rotate('+(hit?0:c.heading)+'rad)'
  arrow.textContent=hit?'◎':'↑'
  dist.textContent=c.distance+'°'
  if(!hit){hunt.locked=0;return}
  if(!hunt.locked)hunt.locked=ms
  if(ms-hunt.locked<950)return
  if(seen.has(s.key)&&hunt.known)audio.discover()
  hunt.found.push(s.key);hunt.done=ms
  arrow.textContent='✓';dist.textContent=''
  huntLabels()
}
let sound=false,freeze=false,cruise=false,driftState=null,candidate=null,noticed=0,sign=null,coast=0
const visited=new Set(),seen=new Set(),pressed=new Set()
const family=()=>routes.find(r=>r[2].includes(id))
const tab=()=>isFigure(id)?'drift':id==='drift'||id==='galaxy'?id:family()===routes[0]?'system':'pillars'
const signName=s=>zh?s.zh:s.en
function soundLabel(){
  control('audio',sound?'sound':'silent',sound?tr('Mute soundscape','关闭环境音乐'):tr('Play soundscape','播放环境音乐'))
  $('audio').setAttribute('aria-pressed',sound)
}
function helm(){
  huntLabels()
  control('cruise',cruise?'pause':'rocket',cruise?tr('Brake','停止巡航'):tr('Cruise','巡航'),true)
  $('cruise').setAttribute('aria-pressed',cruise)
  control('log',null,seen.size+' / 88')
  label($('log'),tr('Constellation log','星座图鉴'))
  $('kicker').textContent=sign?tr('Constellation','星座')+'  /  '+sign.key:tr('Drag to explore','拖动环顾星空')
  $('title').textContent=sign?signName(sign):name('drift')
}
function setCruise(value){
  cruise=value;engine.animate(value||!!flight||!!hunt||pressed.size>0)
  if(id==='drift')helm()
}
const refreshSave=()=>{
  const marked=!!read(markKey())
  $('save').setAttribute('aria-pressed',marked)
  label($('save'),marked?tr('Saved view · Manage','管理已收藏视角'):tr('Save this view','收藏当前视角'))
}
let scrubbing=false,descent=0,ringMode='',ringPosition=0,destination=1
let blockedLandmark=null,pullback=null,suspended=false,exitHold=0,fromDrift=false,galacticArrival=false
const site=(key,zoom)=>key==='saturn'?moonSite(zoom):key
const markKey=()=>'mark-'+site(id,engine.snapshot().zoom)
const siteName=key=>key==='pole'?tr('South pole','南极'):key==='enceladus'?moonName():name(key)
const moonName=()=>tr('Enceladus','土卫二')
const visibleLeg=()=>legOf(engine.snapshot().zoom)
function ringHud(depth,force=false){
  const enabled=id==='saturn'&&!flight
  const inMotion=enabled&&(descent!==0||depth>.001||scrubbing)
  const step=depth>=2.999?3:depth>=1.999?2:depth>=.999?1:0
  const cue=depth>=3.2?'leave':depth>=2.85?'pole':depth>=1.53?'moon':depth>=.945?'ice':'start'
  const mode=(descent?'flying':suspended?'held':step)+'-'+cue+'-'+inMotion
  const value=Math.round(Math.min(3,depth)*200)*5
  if(enabled&&(+$('altitude').value!==value||force)){
    $('altitude').value=value
    $('altitude').style.setProperty('--fraction',value/30+'%')
  }
  if(!force&&mode===ringMode)return
  ringMode=mode
  $('atlas').classList.toggle('hero',enabled)
  $('atlas').classList.toggle('descending',inMotion)
  $('atlas').classList.toggle('atMoon',enabled&&cue==='moon')
  if(!inMotion&&$('approach').contains(document.activeElement))$('dive').focus({preventScroll:true})
  $('approach').hidden=!inMotion
  $('dive').hidden=!enabled
  $('moonGate').hidden=true
  if(!enabled)return
  refreshSave()
  $('planetbar').hidden=inMotion
  const launch=depth>.001?tr('Resume dive','继续飞入'):tr('Dive into the rings','飞入土星环')
  const names=[launch,tr('Fly to Enceladus','飞向土卫二'),tr('Skim the plumes','飞越喷流'),tr('Leave Saturn','飞离土星')]
  const resume=destination===1?tr('Resume dive','继续飞入'):tr('Resume flight','继续飞行')
  control('dive',descent?'pause':step===3?'climb':'launch',descent?tr('Pause flight','暂停飞行'):suspended?resume:names[step],true)
  const moon=cue==='moon'||cue==='pole'
  $('kicker').textContent=moon?(cue==='moon'?tr('Saturn   /   Ice moon','土星   /   冰卫星'):tr('Enceladus   /   South pole','土卫二   /   南极')):cue==='ice'?tr('Saturn   /   A ring','土星   /   A 环'):name('system')+'   /   06'
  $('title').textContent=moon?(cue==='moon'?moonName():tr('Saturnrise','土星升起')):cue==='ice'?tr('The rings','土星环'):name('saturn')
  for(const k of ['title','info'])label($(k),tr('Explore ','了解')+(moon?moonName():name('saturn')))
  control('orbitEnd',null,tr('Orbit','轨道'))
  control('iceEnd',null,tr('South pole','南极'))
  $('moonGate').lastElementChild.textContent=moonName()+' ↗'
  $('moonGate').setAttribute('aria-label',names[1])
  label($('altitude'),tr('Saturn orbit, A ring, Enceladus, south pole','土星轨道、A 环、土卫二、南极'))
  label($('stage'),tr('Drag to look around. Scroll or hold W or S to fly in and out.','拖动环顾四周，滚动缩放或按住 W、S 键前进和后退。'))
}
function showMoon(point,depth){
  const el=$('moonGate')
  const h=innerHeight,w=innerWidth
  const visible=point&&!flight&&!descent&&depth>.94&&depth<1.24&&point.x>28&&point.x<w-28&&point.y>(w<761?142:96)&&point.y<h-(w<761?222:145)
  el.hidden=!visible
  if(!visible)return
  const r=h*.046+6
  el.style.left=point.x+'px'
  el.style.top=point.y+'px'
  el.style.width=el.style.height=(r*2)+'px'
  el.classList.toggle('flip',point.x+r+137>w)
}
function direct(depth,immediate=false){
  descent=0;destination=1;suspended=false;exitHold=0
  engine.animate(false)
  ringPosition=depth
  engine.adjust({zoom:flightZoom(depth)},immediate)
  if(immediate)ringHud(depth,true)
}
function pilot(target){
  if(id!=='saturn')return
  stopTour()
  const now=engine.snapshot()
  ringPosition=Math.log2(now.zoom)*.5
  suspended=target===null
  if(suspended){
    descent=0;engine.adjust({zoom:now.zoom})
  }else{
    destination=target
    if(pref.matches){
      engine.adjust({pitch:0,yaw:0})
      if(target===4)return depart('system')
      return direct(target,true)
    }
    descent=Math.sign(target-ringPosition)
    engine.adjust({yaw:0,pitch:0})
  }
  engine.animate(!!descent)
  ringHud(Math.max(0,ringPosition),true)
}
function nextLeg(){
  if(descent)return pilot(null)
  if(suspended)return pilot(destination)
  const d=visibleLeg()
  pilot(d>=2.999?4:d>=1.999?3:d>=.999?2:1)
}
function depart(target){
  go(target)
  galacticArrival=target==='galaxy'
  if(pref.matches)return departureLabel()
  pullback={duration:target==='system'?4.45:6.4,progress:0,held:false}
  engine.approach(1)
  engine.animate(true)
  departureLabel()
}
function departureLabel(){
  const active=!!pullback
  const show=active||(id==='system'||galacticArrival)&&!flight
  $('widen').hidden=!show
  $('atlas').classList.toggle('outbound',show)
  $('timeline').hidden=id!=='system'||active
  $('home').hidden=id!=='galaxy'||active
  $('returnDrift').hidden=!fromDrift||flight||id==='saturn'||!$('widen').hidden
  $('atlas').classList.toggle('fromDrift',!$('returnDrift').hidden)
  if(!show)return
  const held=pullback?.held
  const next=galacticArrival?tr('Explore the stars','漫游星空'):tr('Fly to Milky Way','飞向银河系')
  control('widen',!active?galacticArrival?'rocket':'map':held?'play':'pause',!active?next:held?tr('Resume flight','继续飞行'):tr('Pause flight','暂停飞行'),true)
}
function stopDeparture(){
  if(!pullback)return
  pullback=null;engine.approach(0);engine.animate(false);departureLabel()
}
function widen(){
  if(!pullback){
    if(galacticArrival)return go('drift')
    if(pref.matches)return depart('galaxy')
    // Line up the small system in the galactic disk before switching scales.
    clock(0)
    const start=engine.snapshot()
    pullback={start,progress:0,duration:1.14,held:false}
    engine.animate(true)
    return departureLabel()
  }
  pullback.held=!pullback.held
  engine.animate(!pullback.held)
  departureLabel()
}
function passageLabel(progress=engine.snapshot().passage||0){
  const button=$('traverse')
  const text=crossing?tr('Pause flight','暂停飞行'):progress>=1?tr('Replay flight','重新飞行'):progress>0?tr('Resume flight','继续飞行'):tr('Fly through',id==='pillars'?'穿越星柱':'穿越星云')
  if(button.textContent!==text)control('traverse',crossing?'pause':progress?'play':'launch',text,true)
  button.style.setProperty('--passage',progress*100+'%')
}
function setCrossing(run,progress=engine.snapshot().passage||0){
  crossing=run
  engine.animate(run||pressed.size>0)
  passageLabel(progress)
}
function toggleCrossing(){
  const progress=engine.snapshot().passage||0
  pressed.clear()
  if(progress>=1)engine.adjust({passage:0})
  setCrossing(!crossing,progress>=1?0:progress)
}
function manual(reason){
  stopTour();coast=performance.now()+3500
  if(pullback&&reason==='scale')stopDeparture()
  if(reason==='reset'&&hasPassage(id)){
    pressed.clear()
    setCrossing(false,0)
  }
  if(id==='saturn'&&reason==='scale'){
    suspended=false;descent=0;engine.animate(false)
  }
}
function labels(){
  document.documentElement.lang=zh?'zh-CN':'en'
  for(const key of ['system','galaxy','pillars','drift']){
    $(key).textContent=key==='pillars'?tr('Deep Sky','深空'):key==='drift'?tr('Drift','漫游'):name(key)
    $(key).setAttribute('aria-pressed',tab()===key)
  }
  soundLabel()
  control('clean','clean',tr('Hide controls · H','隐藏界面 · H'))
  control('reveal','reveal',tr('Show controls · H','显示界面 · H'))
  label($('brand'),tr('About Orrery and image credits','关于宇宙漫游与图片来源'))
  label($('stage'),tr('Drag to orbit, scroll to zoom. Arrow keys rotate, + and − zoom.','拖动旋转，滚动缩放。方向键旋转，加减键缩放。'))
  label($('lang'),zh?'English':'Simplified Chinese')
  $('lang').textContent=zh?'EN':'ZH'
  control('search','search',tr('Explore the atlas','探索图集'))
  elem('span',tr('Atlas','图集'),$('search'))
  control('save','save','');refreshSave()
  control('library','library',tr('Saved views','收藏夹'))
  $('title').textContent=name(id)
  const about=tr('Explore ','了解')+name(id)
  label($('title'),about)
  control('info','info',about)
  $('kicker').textContent=names.includes(id)&&id!=='sun'?name('system')+'   /   0'+names.indexOf(id):objects[id][2+Number(zh)]
  control('fly',flight?'stop':'fly',flight?tr('Stop flight','结束漫游'):id==='drift'?tr('Flight guide','飞行指南'):tr('Guided flight','导览漫游'),true)
  control('prevPlanet','prev',tr('Previous destination','上一站'))
  control('nextPlanet','next',tr('Next destination','下一站'))
  control('overview','map',tr('Overview','全景'),true)
  control('slower','back',tr('Step toward reverse time','向倒放调速'))
  control('faster','forward',tr('Step toward forward time','向正放调速'))
  control('visible',null,id==='abyss'?tr('Straight','直线光路'):tr('Visible','可见光'))
  control('infrared',null,id==='abyss'?tr('Lensed','引力透镜'):tr('Infrared','近红外'))
  control('home','map',tr('Visit the Sun','前往太阳'),true)
  label($('reset'),tr('Reset view','重置视角'))
  control('plus','plus',tr('Zoom in','放大'))
  control('minus','minus',tr('Zoom out','缩小'))
  control('last','prev',tr('Previous stop','上一站'))
  control('next','next',tr('Next stop','下一站'))
  control('end','close',tr('End flight','结束漫游'))
  control('close','close',tr('Close','关闭'))
  $('spectrum').hidden=id!=='pillars'&&id!=='abyss'
  $('traverse').hidden=!hasPassage(id)||!!flight
  if(!$('traverse').hidden){
    passageLabel()
    control('fly','fly',tr('Nebula tour','星云之旅'),true)
    label($('stage'),tr('Drag to look around. Scroll to zoom. Hold W to fly forward or S to fly back.','拖动环顾四周，滚动缩放。按住 W 前进，按住 S 后退。'))
  }
  $('layout').hidden=!isFigure(id)
  $('helm').hidden=id!=='drift'
  $('depth').hidden=id!=='drift'||!sign||!!hunt
  control('returnDrift','rocket',tr('Back to Drift','返回漫游'),true)
  control('depth','map',tr('Depth','纵深'),true)
  control('face',null,tr('Sky','正面'))
  control('profile',null,tr('Side','侧面'))
  control('backSky','rocket',tr('Drift','返回漫游'),true)
  if(isFigure(id))control('fly','info',tr('Star distances','恒星距离'),true)
  if(id==='drift')helm()
  $('extra').hidden=tab()!=='pillars'||!$('spectrum').hidden
  control('prevExtra','prev',tr('Previous destination','上一站'))
  control('nextExtra','next',tr('Next destination','下一站'))
  if(stellar[id]||worlds[id])control('middle',freeze?'play':'pause',freeze?tr('Play','播放'):tr('Pause','暂停'),true)
  else control('middle','search',tr('Explore','探索'),true)
  control('hold',flight?.held?'play':'pause',flight?.held?tr('Resume flight','继续漫游'):tr('Pause flight','暂停漫游'))
  $('planetbar').hidden=id==='system'||tab()!=='system'
  $('timeline').hidden=id!=='system'
  $('home').hidden=id!=='galaxy'
  $('flight').hidden=!flight
  if(flight){
    $('counter').textContent=String(flight.index+1).padStart(2,'0')+'  /  '+flight.path.length+'   ·   '+name(id)
    $('narrative').textContent=note()
  }
  if(!isFigure(id))for(const el of $('markers').children)(el.querySelector('span')||el).textContent=name(el.dataset.key)+(id==='drift'?' ↗':'')
  timing()
  departureLabel()
  ringHud(id==='saturn'?visibleLeg():0,true)
}
const atMoon=()=>id==='saturn'&&visibleLeg()>=1.53&&visibleLeg()<3.2
const nearIce=()=>id==='saturn'&&visibleLeg()>.84&&visibleLeg()<1.53
function note(){
  if(atMoon())return tr('Look for jets of ice and water vapor rising from fractures near the south pole of Enceladus. They feed Saturn’s faint E ring. Drag to orbit or fly past the vents to look back at Saturn. The size and spacing of the moons are illustrative.','留意土卫二南极的裂缝。冰粒和水汽从这里喷出，为土星暗淡的 E 环补充物质。拖动环绕卫星，或飞越喷流回望土星。卫星大小与间距采用示意比例。')
  if(nearIce())return tr('Look past the moving ice for the blue-white moon Enceladus. Tap the moon or keep flying forward to see its south polar jets. Ice fragments and gaps are enlarged.','透过 A 环里的碎冰，寻找远处蓝白色的土卫二。点按它或继续向前飞，观察南极喷流。冰块大小和间距经过放大。')
  return objects[id][4+Number(zh)]
}
function timing(){
  control('timePlay',speed?'pause':'play',speed?tr('Pause','暂停'):tr('Play','播放'))
  $('rate').textContent=speed?speed+tr(Math.abs(speed)===1?' day/s':' days/s',' 天/秒'):tr('Paused','暂停中')
  label($('rate'),tr('Reset orbital clock','重置公转时间'))
  $('slower').disabled=speed===rates[0];$('faster').disabled=speed===rates.at(-1)
}
function clock(speedNow){
  speed=speedNow
  engine.advance(speed)
  timing()
}
let savedRate=1
const markers={}
function survey(points,s,ms){
  if(s!==candidate){candidate=s;noticed=ms}
  if(!paused&&s!==sign&&ms-noticed>(s?640:220)){
    sign=s
    if(s&&!seen.has(s.key)){
      seen.add(s.key);persist('seen',[...seen]);audio.discover()
      if(!pref.matches)$('title').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:620})
    }
    helm()
  }
  const w=innerWidth,h=innerHeight,small=w<=760
  const visible=new Set()
  const distance=p=>Math.hypot(p.x-w/2,p.y-h/2)
  for(const p of points.sort((a,b)=>distance(a)-distance(b))){
    const margin=Math.min(w*.4,Math.max(name(p.key).length*(zh?7:4)+21,56))
    if(hunt&&p.y<(small?218:178))continue
    if(p.x<margin||p.x>w-margin||p.y<(small?151:120)||p.y>h-(small?251:158))continue
    if(visible.size>=1)break
    visible.add(p.key)
    let btn=markers[p.key]
    if(!btn){
      btn=markers[p.key]=elem('button','',$('markers'),'portal')
      elem('i','',btn)
      elem('span',name(p.key)+' ↗',btn)
      btn.dataset.key=p.key;btn.onclick=()=>go(p.key)
      if(!pref.matches)btn.animate([{opacity:0},{opacity:1}],{duration:380})
    }
    btn.hidden=false
    btn.style.opacity=(cruise||pressed.has('w'))&&distance(p)<Math.min(w,h)*.16?'.16':'1'
    btn.style.left=p.x+'px';btn.style.top=p.y+'px'
  }
  for(const k in markers)if(!visible.has(k))markers[k].hidden=true
}
let dataset
function annotate(points,pose){
  const front=Math.cos(pose.yaw)*Math.cos(pose.pitch)
  $('face').setAttribute('aria-pressed',front>.999)
  $('profile').setAttribute('aria-pressed',front<.35)
  const w=innerWidth,h=innerHeight,small=w<=760
  const occupied=[]
  for(const {key,x,y} of points){
    const home=key==='origin'
    const data=dataset.get(key)
    const text=home?name('system'):data?.label||''
    if(!text)continue
    let el=markers[key]
    if(!el){
      el=markers[key]=elem('div','',$('markers'),'star')
      elem('span','',el);elem('small','',el)
    }
    if(el.langTag!==zh){
      el.firstChild.textContent=text
      el.lastChild.textContent=home?'':distanceLabel(data.ly)
      el.langTag=zh
    }
    const width=Math.max(74,text.length*8+8)
    const left=x+width+20>w?x-width-9:x+15
    const top=y-19
    const show=occupied.length<(small?5:9)&&(!home||front<.87)&&left>4&&left+width<w-3&&top>(small?110:91)&&top<h-(small?193:121)&&
      !occupied.some(q=>Math.abs(q.left-left)<width&&Math.abs(q.top-top)<46)&&
      (home||!points.some(q=>q.key!==key&&q.x>left-4&&q.x<left+width&&Math.abs(q.y-y)<17))
    el.hidden=!show
    if(show){
      el.style.left=left+'px';el.style.top=top+'px'
      occupied.push({left,top})
    }
  }
  for(const k in markers)if(!points.some(q=>q.key===k))markers[k].hidden=true
}
function distanceLabel(ly){return ly?'≈ '+ly.toLocaleString(zh?'zh-CN':'en-US')+tr(' ly',' 光年'):tr('Unknown','未知')}
function project(points,pose,ms,discovery,approach){
  day=pose.days
  if(ms-uiTick>90){
    uiTick=ms
    $('axis').setAttribute('transform','rotate('+(-16+pose.yaw*57)+' 47 47)')
    if(id==='system')$('epoch').textContent=tr('Illustrative scale','比例示意')+'   ·   '+(day>0?'+':'')+Math.round(day)+tr(' d',' 天')
  }
  if(id==='saturn'){
    const depth=legOf(pose.zoom)
    audio.rings(Math.min(1,depth)*(1-smooth(1.09,1.5,depth))+.51*smooth(2.28,2.8,depth)*(1-smooth(3,3.45,depth)))
    if(descent&&Math.abs(depth-destination)<.001){
      descent=0;engine.animate(false)
      engine.adjust({zoom:flightZoom(destination)},true)
      if(destination===4)return depart('system')
      if(destination>1)audio.discover()
    }
    if(!flight){
      ringHud(depth)
      showMoon(points[0],depth)
    }
    return
  }
  if(approach>(id==='system'?.42:.26))return
  if(isFigure(id))return annotate(points,pose)
  if(id==='drift'){track(pose,discovery,ms);return survey(points,discovery,ms)}
  const w=innerWidth,h=innerHeight,narrow=w<=760
  const occupied=[]
  const allowed=['saturn','jupiter','earth','sun','neptune','uranus','mars','venus','mercury']
  for(const key of allowed){
    const p=points.find(el=>el.key===key)
    if(!p){if(markers[key])markers[key].hidden=true;continue}
    const {x,y,radius:r}=p
    let el=markers[key]
    if(!el){
      el=markers[key]=elem('button',name(key),$('markers'),'pin'+(id==='galaxy'?' solar':''))
      el.dataset.key=key
      el.onclick=()=>go(key)
    }
    const size=zh?name(key).length*14+9:name(key).length*(narrow?7:8)+12
    const radius=r*(key==='saturn'?1.7:1)
    const py=y-radius*.78-17
    let show=false
    const leftFirst=x<w*.5&&x>size+20+radius||x>w-size-24-radius
    for(const flip of [leftFirst,!leftFirst]){
      const px=x+(radius*.61+16)*(flip?-1:1)
      const left=flip?px-size:px
      const valid=py>(narrow?118:92)&&py<h-(narrow?164:74)&&left>=3&&left+size<w-3&&
        !occupied.some(q=>q.x<left+size+6&&q.end>left-6&&Math.abs(q.y-py)<28)&&
        !points.some(q=>q.key!==key&&q.x+q.radius>left&&q.x-q.radius<left+size&&Math.abs(q.y-py)<q.radius+6)
      if(!valid)continue
      show=true;el.classList.toggle('flip',flip)
      el.style.left=px+'px';el.style.top=py+'px';occupied.push({x:left,end:left+size,y:py})
      break
    }
    el.hidden=!show
  }
  for(const key of Object.keys(markers))if(!allowed.includes(key))markers[key].hidden=true
}
function band(value){
  $('infrared').setAttribute('aria-pressed',!!value);$('visible').setAttribute('aria-pressed',!value)
  engine.adjust({infrared:value})
}
function go(next,state={},onRoute=false){
  if(!Object.hasOwn(objects,next))return
  if(!onRoute)stopTour()
  if($('sheet').open)$('sheet').close()
  fromDrift=started&&id==='drift'&&!isFigure(next)&&next!=='drift'&&!onRoute
  if(started&&id==='drift'){
    driftState=engine.snapshot()
    if(fromDrift)blockedLandmark=next
  }
  if(next==='drift'&&driftState&&!Object.keys(state).length)state=driftState
  if(hunt)endHunt()
  id=next
  pullback=null;suspended=false;exitHold=0;galacticArrival=false
  scrubbing=false;descent=0;ringPosition=0;destination=1
  candidate=null;sign=null;freeze=false;crossing=false
  pressed.clear();setCruise(false)
  engine.pause(false);audio.scene(id)
  dataset=isFigure(id)?new Map(members(id).map(s=>[s.key,s])):null
  if(route.includes(id)&&!visited.has(id)){visited.add(id);persist('visited',[...visited])}
  clock(0)
  $('markers').replaceChildren()
  for(const k of Object.keys(markers))delete markers[k]
  engine.jump(id,{days:day,...state},started)
  if((id==='system'||id==='galaxy')&&state.approach>0){
    galacticArrival=id==='galaxy'
    pullback={duration:id==='system'?4.45:6.4,progress:1-state.approach,held:true}
  }
  started=true
  band(state.infrared<.5?0:1)
  labels()
}
function stopTour(){
  if(!flight)return
  flight=null
  engine.pause(paused||freeze);engine.animate(false);clock(0);labels()
}
function nextStop(step){
  if(!flight)return
  const index=flight.index+step
  if(index>=flight.path.length){stopTour();toast(tr('Flight complete','漫游结束'));return}
  flight.held=false
  flight.index=(index+flight.path.length)%flight.path.length
  stepTime=0
  go(flight.path[flight.index],{},true)
  if(id==='system')clock(7)
}
function tour(path){
  if(flight)return stopTour()
  if($('sheet').open)$('sheet').close()
  if(!path&&id==='drift')return open('info')
  flight={path:path||[id,...route.filter(k=>k!==id)],index:0}
  stepTime=0;engine.animate(true);nextStop(0)
}
function frame(dt,g){
  if(paused)return
  if(pullback&&!pullback.held){
    pullback.progress=Math.min(1,pullback.progress+dt/pullback.duration)
    if(pullback.start){
      const source=pullback.start,t=smooth(0,.83,pullback.progress)
      g.zoom=source.zoom+(.65-source.zoom)*t
      g.pitch=source.pitch*(1-t)
      g.yaw=source.yaw-Math.atan2(Math.sin(source.yaw),Math.cos(source.yaw))*t
      if(pullback.progress===1)return depart('galaxy')
    }else{
      engine.approach(1-pullback.progress)
      if(pullback.progress===1)stopDeparture()
    }
  }
  if(id==='saturn'&&!flight){
    const thrust=Number(pressed.has('w'))-Number(pressed.has('s'))
    if(thrust||descent){
      const direction=thrust||descent
      const ease=.52+.48*smooth(0,.16,ringPosition)
      const rate=thrust?(ringPosition<1?.29:.205):direction<0?.29:ringPosition<1?.162:ringPosition<2?.123:ringPosition<3?.106:.167
      if(thrust>0&&ringPosition>=3){
        exitHold+=dt
        if(exitHold>1.35&&ringPosition===3){
          pressed.delete('w')
          return pilot(4)
        }
      }else exitHold=0
      const target=thrust?thrust>0?Math.max(3,ringPosition):-.31:destination
      const next=ringPosition+dt*rate*direction*(thrust?1:ease)
      ringPosition=direction>0?Math.min(next,target):Math.max(next,target)
      g.zoom=flightZoom(ringPosition)
    }
  }
  if(hasPassage(id)&&!flight&&(crossing||pressed.size)){
    const speed=crossing?1/crossingSeconds:(Number(pressed.has('w'))-Number(pressed.has('s')))/9
    g.passage=Math.max(0,Math.min(1,g.passage+speed*dt))
    if(crossing&&g.passage===1)setCrossing(false,1)
    else passageLabel(g.passage)
  }
  if(id==='drift'&&(cruise||pressed.size)){
    const previous={x:g.x,y:g.y,z:g.z}
    const aspect=innerWidth/innerHeight
    const f=pressed.has('s')?-1:pressed.has('w')?1:cruise?.46:0
    const r=Number(pressed.has('d'))-Number(pressed.has('a'))
    const p=g.pitch+5*Math.PI/180
    const factor=dt*(pressed.has('shift')?26:10)
    if(cruise&&!pref.matches&&performance.now()>coast&&!driftTarget(g,aspect,blockedLandmark))g.yaw+=dt*.048
    const a=g.yaw
    g.x+=factor*(r*Math.cos(a)-f*Math.sin(a)*Math.cos(p))
    g.z-=factor*(r*Math.sin(a)+f*Math.cos(a)*Math.cos(p))
    g.y+=factor*f*Math.sin(p)
    if(f>0&&!r&&!hunt){
      const proximity=driftApproach(previous,g,aspect,blockedLandmark)
      blockedLandmark=proximity.blocked
      if(proximity.key)return go(proximity.key)
    }
  }
  if(!flight||flight.held)return
  stepTime+=dt
  const u=Math.min(1,stepTime/stopSeconds(id))
  const t=(1-Math.cos(Math.PI*u))/2
  $('progress').style.setProperty('--p',u*100+'%')
  if(hasPassage(id)&&!pref.matches)g.passage=u
  if(u>=1)return nextStop(1)
  if(pref.matches)return
  if(id==='galaxy')engine.adjust({yaw:-t*.72,pitch:.92*t,zoom:1+.42*t})
  else if(id==='abyss')engine.adjust({yaw:2*t,pitch:.88*Math.sin(Math.PI*t*t)-.14*Math.sin(Math.PI*t*2),zoom:1+.13*Math.sin(2*Math.PI*t)})
  else if(id==='binary')engine.adjust({yaw:t<.39?0:t-.39,pitch:.28*Math.sin(2.37*Math.PI*u),zoom:1+.1*t})
  else if(hasPassage(id)){
    if(id==='pillars'&&t>.6&&g.infrared===1)band(0)
  }else if(relief(id))engine.adjust({yaw:-.45*t,pitch:t*.51,zoom:1+1.07*t})
  else if(id==='system')engine.adjust({yaw:t*.5,pitch:.46*t,zoom:1+t*.18})
  else if(id==='saturn')engine.adjust({yaw:0,pitch:0,zoom:flightZoom(smooth(0,.33,u)+smooth(.35,.64,u)+smooth(.65,.99,u))})
  else engine.adjust({yaw:t*1.52,pitch:.27*t,zoom:1+.15*t})
}
function persist(key,value){return write(key,value).catch(()=>toast(tr('Only saved for this session. Check local storage.','仅保存在本次会话，请检查本地存储。')))}
function capture(){
  const suffix=atMoon()?' · '+moonName()+(visibleLeg()>=2.85?tr(' · South pole',' · 南极'):''):nearIce()?tr(' · A ring',' · A 环'):id==='drift'&&sign?' · '+signName(sign):''
  return {id,name:name(id)+suffix,note:(suffix?suffix.slice(3)+' · ':'')+note(),lang:zh?'zh':'en',...engine.snapshot(),saved:Date.now()}
}
async function saveView(){
  if(read(markKey())){open('saved');return}
  await persist(markKey(),capture())
  refreshSave()
  toast(tr('View saved · Open Saved views to return','已收藏，可在收藏夹回到此处'))
}
const content=$('content')
function action(txt,icon,fn,parent=content,cls='action'){
  const b=elem('button','',parent,cls)
  b.innerHTML=svg(icon);b.append(txt);b.onclick=fn
  return b
}
function line(key,detail,run,parent=content,place=key){
  const row=elem('div','',parent,'row'),btn=elem('button','',row,'item')
  btn.dataset.id=place
  const preview=nebulaPreviews[key]||maps[key]
  if(preview&&place===key){
    const image=elem('img','',btn);image.src=preview;image.alt=''
  }else btn.innerHTML=svg('map')
  const text=elem('span',siteName(place),btn);elem('small',detail,text)
  if(visited.has(key)&&place===key){
    const done=elem('b','',btn,'done');done.innerHTML=svg('check');done.title=tr('Visited','已探索')
  }
  btn.onclick=run
  return row
}
function focusSign(s){
  if($('sheet').open){$('sheet').close();if(hunt)endHunt()}
  const target=aim(s,innerWidth/innerHeight)
  if(id!=='drift')return go('drift',{...driftState,...target})
  setCruise(false)
  const here=engine.snapshot().yaw
  target.yaw+=Math.PI*2*Math.round((here-target.yaw)/(Math.PI*2))
  engine.adjust(target)
}
function randomSign(){
  if(hunt)return focusSign(hunt.goal)
  const next=skyIndex.filter(s=>!seen.has(s.key)&&s!==candidate)
  const pool=next.length?next:skyIndex
  focusSign(pool[Math.floor(Math.random()*pool.length)])
}
function log(parent=content,query=''){
  if(!query&&parent===content){
    elem('p',tr('Select any figure to face it. In Star hunt, turn toward the arrow and hold each of three figures in the center. The sparkle button reveals a target.','点选图案可转向对应的星座。开启星座寻踪后，朝箭头指向转动视角，依次对准三个星座。星光按钮可以帮你定位。'),parent)
    action(hunt?tr('End hunt','结束寻星'):tr('Star hunt','星座寻踪'),'seek',()=>{$('sheet').close();beginHunt()})
  }
  const all=skyIndex.filter(s=>(s.en+' '+s.zh+' '+s.key).toLowerCase().includes(query))
  if(!all.length)return
  elem('h3',tr('Constellations','星座')+'   ·   '+seen.size+' / 88',parent)
  const grid=elem('div','',parent,'grid')
  for(const s of all){
    const found=seen.has(s.key)
    const b=elem('button','',grid,found?'found':'')
    b.append(chart(s))
    elem('span',(found?'✓  ':'')+signName(s),b)
    b.dataset.sign=s.key;b.onclick=()=>focusSign(s)
  }
}
function search(){
  const input=elem('input','',content)
  input.type='search';input.placeholder=tr('Find a scene or constellation','搜索天体或星座')
  input.setAttribute('aria-label',input.placeholder)
  const list=elem('div','',content)
  function find(){
    list.replaceChildren()
    const text=input.value.trim().toLowerCase()
    if(!text){
      elem('small',visited.size+' / '+route.length+tr(' sights visited',' 处已探索')+'   ·   '+seen.size+tr(' / 88 constellations',' / 88 个星座'),list)
      action(tr('Grand tour · '+tourMinutes+' min','完整旅程 · '+tourMinutes+' 分钟'),'fly',()=>tour(route),list)
      line('drift',tr('Discover constellations','自由探索星座'),()=>go('drift'),list)
    }
    const moonQuery='Enceladus 土卫二 Saturn south pole 土星南极'
    if(text&&moonQuery.toLowerCase().includes(text)){
      line('saturn',tr('Saturn · Ice moon','土星 · 冰卫星'),()=>go('saturn',{zoom:16}),list,'enceladus')
      line('saturn',moonName()+' · '+tr('Flyby','飞掠'),()=>go('saturn',{zoom:64}),list,'pole')
    }
    for(const r of routes){
      const matches=r[2].filter(k=>[...objects[k].slice(0,4),k,...r.slice(0,2)].join(' ').toLowerCase().includes(text))
      if(!matches.length)continue
      const heading=elem('div','',list,'group')
      elem('h3',r[+zh],heading)
      action(tr('Fly','启程'),'fly',()=>tour(r[2]),heading,'start')
      for(const k of matches)line(k,objects[k][2+Number(zh)],()=>go(k),list)
    }
    log(list,text)
    if(!list.children.length)elem('p',tr('No matching destination.','没有找到匹配的天体。'),list)
    $('sheet').scrollTop=0
  }
  input.oninput=find;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();list.querySelector('.item,.grid button')?.click()}}
  find();input.focus()
}
function saved(){
  if(!bookmarks().length)elem('p',tr('Use the bookmark above a scene to save its camera angle, zoom and time here.','点击画面上方的书签，保存当前视角、缩放和时间。'),content)
  else{
    for(const record of bookmarks()){
      const place=record.slot||record.id
      const row=line(record.id,new Date(record.saved).toLocaleString(zh?'zh-CN':'en-US',{dateStyle:'medium',timeStyle:'short'}),()=>go(record.id,record),content,place)
      const del=action('','close',async()=>{
        await persist('mark-'+place,null);refreshSave();open('saved')
      },row,'mini')
      label(del,tr('Remove ','移除')+siteName(place))
    }
    if(live)elem('p',tr('In Chat, type @Orrery to review and attach a saved 3D view.','在聊天中输入 @Orrery，选择一个已收藏视角并附上互动卡片。'),content)
  }
  action(read(markKey())?tr('Replace saved angle','更新收藏视角'):tr('Save this view','收藏当前视角'),'save',async()=>{
    await persist(markKey(),capture());refreshSave();open('saved')
  })
}
function info(){
  const pic=elem('img','',content,'fig');pic.src=$('stage').toDataURL('image/webp',.83);pic.alt=name(id)
  elem('p',note(),content)
  if(isFigure(id)){
    action(tr('Back to the sky','回到星空'),'rocket',backSky)
    elem('h3',tr('Approximate distance from Earth','距地球约'),content)
    for(const star of [...dataset.values()].sort((a,b)=>a.ly-b.ly)){
      const row=elem('div',star.label||'—',content,'fact')
      elem('span',distanceLabel(star.ly),row)
    }
    elem('small',tr('HYG catalog estimates can vary, especially for distant stars. Stars of unknown distance are placed at a reference depth.','HYG 星表距离为估算值，遥远恒星的误差可能更大。距离未知的恒星使用示意深度。'),content)
  }else if(id==='drift'){
    if(sign)action(tr('Explore in 3D · ','探索纵深 · ')+signName(sign),'map',showDepth)
    if(sign)elem('p',signName(sign)+' · '+sign.key+' · '+sign.en,content)
    action(tr('Discover another constellation','寻找下一个星座'),'seek',randomSign)
    action(tr('Constellation log','星座图鉴'),'library',()=>open('log'))
  }else if(atMoon()||nearIce()){
    const d=visibleLeg()
    action(d<1.53?tr('Fly to Enceladus','飞向土卫二'):d<2.99?tr('Skim the plumes','飞越喷流'):tr('Leave Saturn','飞离土星'),'launch',()=>{
      $('sheet').close();pilot(d<1.53?2:d<2.99?3:4)
    })
    action(tr('Back to Saturn orbit','返回土星轨道'),'climb',()=>{$('sheet').close();pilot(0)})
    if(atMoon())elem('small','NASA / JPL / Space Science Institute · Cassini & Voyager',content)
  }else{
    const group=family(),path=group[2]
    const next=path[(path.indexOf(id)+1)%path.length]
    action(tr('Next · ','下一站 · ')+name(next),'next',()=>go(next))
    action(group[+zh]+' · '+tr('Guided flight','导览漫游'),'fly',()=>tour(path))
  }
  if(bodies[id]&&!atMoon()){
    const [r,orbit,rotation]=bodies[id]
    const stats=[[tr('Equatorial radius','赤道半径'),Math.round(r).toLocaleString(zh?'zh-CN':'en-US')+' km']]
    if(orbit)stats.push([tr('Year','公转周期'),(orbit<2?(orbit*365.256).toFixed(1)+tr(' Earth days',' 地球日'):orbit.toFixed(2)+tr(' Earth years',' 地球年'))],[tr('Rotation','自转周期'),Math.abs(rotation*24).toFixed(1)+tr(' hours',' 小时')])
    for(const [key,value] of stats){const row=elem('div',key,content,'fact');elem('span',value,row)}
  }
  if(id==='helix'||id==='crab'){
    const row=elem('div',tr('Distance from Earth','距地球'),content,'fact')
    elem('span',distanceLabel(id==='helix'?650:6500),row)
  }
  if(id==='pillars')elem('small',tr('Hubble 2014 · Webb 2022 · NASA / ESA / CSA / STScI','哈勃 2014 年 · 韦布 2022 年 · NASA / ESA / CSA / STScI'),content)
  if(live&&supports('chat.addToDraft'))action(tr('Ask Cove about this view','在 Cove 里提问'),'ask',async()=>{
    const what=name(id)+(atMoon()?' · '+moonName():nearIce()?tr(' · A ring',' · A 环'):'')+(id==='drift'&&sign?' · '+signName(sign):'')+(id==='pillars'?($('visible').getAttribute('aria-pressed')==='true'?tr(' in visible light','（可见光）'):tr(' in near infrared','（近红外）')):'')
    try{
      await share(tr('I am exploring '+what+' in Orrery. '+note()+' What should I look for, and why does it look that way?','我正在宇宙漫游中观察'+what+'。'+note()+'我应该留意哪些细节？请解释形成它们的原因。'))
      $('sheet').close();toast(tr('Added to your Chat draft','已添加到聊天草稿'))
    }catch{elem('p',tr('Check Chat permission in App settings and reopen Orrery beside your draft.','请在应用设置中检查聊天权限，并在草稿所在对话中重新打开。'),content)}
  })
  if(live?supports('speech.speak'):!!window.speechSynthesis){
    const btn=action(tr('Listen','听讲解'),'listen',async()=>{
      try{
        await say(name(id)+'. '+note(),zh?'zh':'en')
        if(!live)action(tr('Stop audio','停止播放'),'stop',()=>quiet())
      }catch{btn.textContent=tr('Local voice unavailable · Retry','本地语音不可用，点击重试')}
    })
  }
  action(tr('How to explore & credits','操作指南与来源'),'info',()=>open('about'))
}
function about(){
  elem('p',tr('Drag to orbit. Pinch or scroll to zoom. For a wider view, keep zooming out. Select a planet in the overview or visit the Sun from the galaxy.','拖动旋转，双指或滚轮缩放。持续缩小可进入更广阔的空间。在全景中点选行星，或从银河系前往太阳。'),content)
  elem('p',tr('At the Pillars of Creation, Helix Nebula or Crab Nebula, choose Fly through or hold W or S to travel forward or back. Pause among the Pillars to compare visible and infrared light.','在创生之柱、螺旋星云或蟹状星云中，点击穿越按钮或按住 W、S 键前进和后退。在创生之柱中可随时暂停，对比可见光和近红外影像。'),content)
  elem('p',tr('In the overview, change the simulation speed with the arrows. Tap the rate to reset. Use the globe to restore your camera, or use arrow keys, +, − and 0.','全景下用双箭头调整模拟速度，点击速度重置时间。点击右下角的球体复位视角，也可使用方向键、加减键和 0 键。'),content)
  elem('small',tr('Illustrative distances, circular paths and initial phases. Planet years use JPL data. Close-up spins, moon positions and ice sizes are illustrative. The Milky Way is an artistic reconstruction. Nebula depths and flight paths are illustrative.','距离、圆形轨迹与初始位置为示意。公转周期取自 JPL。近景自转速度、卫星位置和冰块大小为演示效果。银河系为艺术重建，星云深度和飞行路线为艺术模拟。'),content)
  elem('p',objects.drift[4+Number(zh)],content)
  elem('small',tr('Stellar motion, the black hole disk, exoplanet surfaces and free-flight landmarks are artistic models. Use Shift to accelerate and 0 to reset the camera.','恒星动画、黑洞吸积盘、系外行星表面和漫游地标均为艺术模型。按住 Shift 可加速，按 0 复位相机。'),content)
  elem('p','NASA / ESA / CSA / STScI · NASA SVS · Solar System Scope (CC BY 4.0)',content)
  for(const [txt,data] of [['Orrery',sources],['Enceladus',enceladusSources],['Solar System Scope',planetSources],['Hubble & Webb',pillarsSources],[name('helix'),helixSources],[name('crab'),crabSources],['Webb · Deep sky',deepSources],['D3-Celestial',starSources],['HYG',distanceSources],['Three.js',library]]){
    const details=elem('details','',content)
    elem('summary',txt,details);elem('pre',data,details)
  }
}
function open(what){
  stopTour()
  active=what;paused=true;engine.pause(true)
  $('heading').textContent={log:tr('Discovery log','探索记录'),search:tr('Destinations','目的地'),saved:tr('Saved views','收藏夹'),about:tr('About Orrery','关于宇宙漫游'),info:atMoon()?moonName():name(id)}[what]
  if(!$('sheet').open)$('sheet').showModal()
  $('sheet').scrollTop=0;content.replaceChildren()
  ;({log,search,saved,info,about})[what]()
}
function showDepth(){
  if(!sign)return
  go('shape-'+sign.key, {yaw:0,pitch:0})
  engine.adjust({yaw:-1.24,pitch:.36})
}
function backSky(){
  const s=skyIndex.find(q=>q.key===id.slice(6))
  go('drift',{...driftState,...aim(s,innerWidth/innerHeight)})
}
function bind(){
  $('dive').onclick=nextLeg
  $('traverse').onclick=toggleCrossing
  $('widen').onclick=widen
  $('returnDrift').onclick=()=>go('drift')
  $('moonGate').onclick=()=>{$('dive').focus({preventScroll:true});pilot(2)}
  $('altitude').onpointerdown=()=>{scrubbing=true}
  const release=()=>{
    if(!scrubbing)return
    scrubbing=false
    if(id==='saturn')ringHud(visibleLeg(),true)
  }
  window.addEventListener('pointerup',release)
  window.addEventListener('pointercancel',release)
  $('altitude').oninput=e=>direct(+e.target.value/1000,true)
  $('orbitEnd').onclick=()=>pilot(0)
  $('iceEnd').onclick=()=>pilot(3)
  $('depth').onclick=showDepth
  $('face').onclick=()=>engine.adjust({yaw:0,pitch:0,zoom:1})
  $('profile').onclick=()=>engine.adjust({yaw:-1.24,pitch:.36,zoom:1})
  $('backSky').onclick=backSky
  for(const k of ['system','galaxy','pillars','drift'])$(k).onclick=()=>go(k)
  $('audio').onclick=async()=>{
    try{
      const on=!sound
      sound=await audio.enable(on)
      soundLabel()
      if(on&&!sound)throw Error()
    }catch{toast(tr('Audio unavailable','当前无法播放声音'))}
  }
  $('lang').onclick=()=>{zh=!zh;labels();persist('lang',zh?'zh':'en')}
  $('brand').onclick=()=>open('about')
  $('search').onclick=()=>open('search')
  $('title').onclick=$('info').onclick=()=>open('info')
  $('library').onclick=()=>open('saved')
  $('save').onclick=saveView
  $('sheet').onclose=()=>{paused=false;active=null;engine.pause(freeze||!!flight?.held);quiet()}
  $('close').onclick=()=>$('sheet').close()
  $('sheet').onclick=e=>{if(e.target===$('sheet')&&e.clientX<$('sheet').getBoundingClientRect().left)$('sheet').close()}
  $('overview').onclick=()=>id==='saturn'?depart('system'):go('system')
  $('home').onclick=()=>go('sun')
  for(const [key,dir] of [['prevPlanet',-1],['nextPlanet',1],['prevExtra',-1],['nextExtra',1]])$(key).onclick=()=>{
    const keys=tab()==='system'?family()[2].slice(1):route.slice(routes[0][2].length)
    go(keys[(keys.indexOf(id)+dir+keys.length)%keys.length])
  }
  $('middle').onclick=()=>{
    if(relief(id))return open('search')
    stopTour();freeze=!freeze;engine.pause(freeze);engine.animate(!freeze&&pref.matches);labels()
  }
  $('log').onclick=()=>open('log')
  $('cruise').onclick=()=>setCruise(!cruise)
  $('abandon').onclick=endHunt
  $('clean').onclick=()=>toggleUI(true)
  $('reveal').onclick=()=>toggleUI(false)
  $('surprise').onclick=randomSign
  $('hold').onclick=()=>{
    if(!flight)return
    flight.held=!flight.held
    engine.pause(flight.held);engine.animate(!flight.held);labels()
  }
  $('fly').onclick=()=>{
    if(id==='drift')return beginHunt()
    if(isFigure(id))return open('info')
    if(!hasPassage(id)||flight)return tour()
    const path=family()[2],index=path.indexOf(id)
    tour([...path.slice(index),...path.slice(0,index)])
  }
  $('end').onclick=stopTour
  $('last').onclick=()=>nextStop(-1)
  $('next').onclick=()=>nextStop(1)
  $('plus').onclick=()=>engine.scale(1.24)
  $('minus').onclick=()=>engine.scale(1/1.24)
  $('reset').onclick=()=>{
    manual('reset');stopDeparture();blockedLandmark=null
    if(id==='drift')setCruise(false)
    if(id==='saturn')direct(0)
    engine.adjust({zoom:1,yaw:0,pitch:0,x:0,y:0,z:0,passage:0})
  }
  for(const [key,value] of [['visible',0],['infrared',1]])$(key).onclick=()=>{stopTour();band(value)}
  for(const [key,dir] of [['slower',-1],['faster',1]])$(key).onclick=()=>{
    stopTour()
    clock(rates[rates.indexOf(speed)+dir]??0)
  }
  $('timePlay').onclick=()=>{const rate=speed;if(rate)savedRate=rate;stopTour();clock(rate?0:savedRate)}
  $('rate').onclick=()=>{stopTour();clock(0);engine.adjust({days:0});day=0}
  document.addEventListener('keydown',e=>{
    if(active||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='h'||e.key==='H'){toggleUI(!hiddenUI);return}
    if(e.key==='Escape'&&hiddenUI){toggleUI(false);return}
    if(e.key==='Escape'&&isFigure(id)){backSky();return}
    if(e.key==='Escape'&&hunt){endHunt();return}
    if(hasPassage(id)&&e.key==='0'&&e.target!==$('stage')){$('reset').click();return}
    if(hasPassage(id)&&!e.repeat&&['w','s'].includes(e.key.toLowerCase())){
      stopTour()
      pressed.add(e.key.toLowerCase())
      setCrossing(false)
    }
    if(id==='saturn'&&!flight&&['w','s'].includes(e.key.toLowerCase())){
      if(!e.repeat){
        ringPosition=.5*Math.log2(engine.snapshot().zoom)
        pressed.add(e.key.toLowerCase());descent=0;suspended=false;exitHold=0;engine.animate(true)
      }
    }
    if(e.key==='Escape'&&fromDrift&&!flight){go('drift');return}
    if(e.key==='Escape'&&pullback){stopDeparture();return}
    if(e.key==='Escape'&&id==='saturn'&&!flight&&visibleLeg()>.001){pilot(0);return}
    if(id==='drift'&&['w','a','s','d','shift'].includes(e.key.toLowerCase())){
      pressed.add(e.key.toLowerCase());engine.animate(true)
    }
    if(e.key==='Escape'){stopTour();if(id==='drift')setCruise(false)}
    if(e.key==='/'){e.preventDefault();open('search')}
  })
  document.addEventListener('keyup',e=>{
    pressed.delete(e.key.toLowerCase())
    if(e.key.toLowerCase()==='w')exitHold=0
    if(hasPassage(id)&&!pressed.size&&!flight&&!crossing)engine.animate(false)
    if(id==='saturn'&&!pressed.size&&!flight&&!descent)engine.animate(false)
    if(id==='drift'&&!pressed.size&&!cruise&&!hunt)engine.animate(false)
  })
  window.addEventListener('blur',()=>{
    pressed.clear();exitHold=0
    if(hasPassage(id)&&!flight&&!crossing)engine.animate(false)
  })
  $('stage').addEventListener('webglcontextlost',()=>toast(tr('Graphics interrupted. Reopen Orrery to recover.','图形渲染已中断，请重新打开应用。')))
}
async function launch(){
  try{await init()}catch{toast('Local storage unavailable. Changes may not persist.')}
  zh=read('lang')==='zh'
  for(const s of skyIndex)if(read('seen')?.includes(s.key))seen.add(s.key)
  for(const k of route)if(read('visited')?.includes(k))visited.add(k)
  try{
    engine=view($('stage'),{choose:go,project,manual,frame,depart,dive:()=>{if(!flight&&!descent)pilot(1)}})
    bind();go('saturn')
    $('loading').hidden=true
  }catch(e){
    const el=elem('div',tr('Orrery needs WebGL 2. Enable graphics acceleration and reopen the app.','请启用 WebGL 2 和图形加速，然后重新打开。'),$('atlas'))
    el.id='failure'
    console.error('Renderer initialization failed',e.name)
  }
}
launch()
