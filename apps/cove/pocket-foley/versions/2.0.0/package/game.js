(() => {
'use strict'
const iconPaths={
  paw:'M5 16C7 12 9 10 12 10S17 12 19 16C22 22 16 20 12 20S2 22 5 16 M3 9a1 2 0 1 0 .1 0 M8 4a1 2 0 1 0 .1 0 M15 4a1 2 0 1 0 .1 0 M20 9a1 2 0 1 0 .1 0',
  workshop:'M3 8H21V21H3Z M9 8V4H15V8 M3 14H21 M10 13H14V16H10Z',
  films:'M3 4H21V20H3Z M7 4V20 M17 4V20 M3 9H7 M3 15H7 M17 9H21 M17 15H21 M7 12H17',
  library:'M2 10V14 M6 6V18 M10 3V21 M14 8V16 M18 5V19 M22 10V14',
  guess:'M3 13V12A9 9 0 0 1 21 12V13 M3 13Q3 11 7 12V20Q3 21 3 18Z M21 13Q21 11 17 12V20Q21 21 21 18Z M10 10A2 2 0 1 1 13 12L12 13V14 M12 17v.1',
  projects:'M2 6Q2 4 4 4H9L11 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z M3 10H21',
  settings:'M3 6H9 M13 6H21 M3 12H14 M18 12H21 M3 18H6 M10 18H21 M9 4V8H13V4Z M14 10V14H18V10Z M6 16V20H10V16Z',
  help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 M9 9A3 3 0 1 1 14 11L12 13V14 M12 17v.1',
  mute:'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
  unmute:'M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M22 9L16 15',
  play:'M6 4L20 12L6 20Z',pause:'M6 5H10V19H6Z M14 5H18V19H14Z',stop:'M5 5H19V19H5Z',
  start:'M5 5V19 M19 5L9 12L19 19Z',prev:'M5 5V19 M18 6L9 12L18 18Z',next:'M19 5V19 M6 6L15 12L6 18Z',
  loop:'M3 11V9Q3 6 6 6H20L17 3 M20 6L17 9 M21 13V15Q21 18 18 18H4L7 21 M4 18L7 15',
  close:'M5 5L19 19 M19 5L5 19',check:'M4 12L10 18L20 6',down:'M6 9L12 15L18 9',
  undo:'M4 10L9 5 M4 10L9 15 M4 10H15A5 5 0 0 1 15 20H10',redo:'M20 10L15 5 M20 10L15 15 M20 10H9A5 5 0 0 0 9 20H14',
  export:'M12 3V15 M7 10L12 15L17 10 M4 15V20H20V15',import:'M12 15V3 M7 8L12 3L17 8 M4 15V20H20V15',
  cueSheet:'M8 5H4V21H20V5H16 M8 3H16V7H8Z M8 12H16 M8 16H14',
  pads:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
  add:'M4 12H20 M12 4V20',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z',
  edit:'M8 7A3 3 0 1 1 2 7A3 3 0 1 1 8 7 M8 17A3 3 0 1 1 2 17A3 3 0 1 1 8 17 M8 8L21 19 M8 16L21 5',
  delete:'M4 6H20 M9 6V3H15V6 M6 6L7 21H17L18 6 M10 10V17 M14 10V17',
  share:'M3 4H21V17H10L5 21V17H3Z M7 9H17 M7 13H14',
  save:'M4 3H16L21 8V21H4Z M8 3V10H16V3 M8 21V14H17V21',
  record:'M8 6A4 4 0 1 1 16 6V11A4 4 0 1 1 8 11Z M5 10A7 7 0 1 0 19 10 M12 17V22 M8 22H16',
  search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10 M15 15L21 21'
}

Object.assign(iconPaths,{bell:'M3 17H21L19 15V10A7 7 0 0 0 5 10V15ZM10 20Q12 23 14 20M12 2V3',mask:'M2 8Q7 5 12 8Q17 5 22 8L21 16Q16 19 12 15Q8 19 3 16ZM6 11L9 12M18 11L15 12',home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',target:'M9 3H3V9M15 3H21V9M21 15V21H15M9 21H3V15M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12'})
const D=Diner,$=s=>document.getElementById(s),dlg=$('paper'),screen=$('screen')
const pref={postcards:{},sheet:[],high:0,nights:0,recent:[],scene:0,stamps:{},vol:60,lang:0,level:0,reduce:false,wins:0,solved:0,played:0}
const word=(k,film=p)=>Words[(film?.scene||0)+k]?.[pref.lang]??Words[k]?.[pref.lang]??k
const icon=k=>iconPaths[k]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${iconPaths[k]}"/></svg>`:''
const btn=(id,label,i='',cls='',more='')=>`<button data-a="${id}" class="${cls}" ${more}>${icon(i)}${label}</button>`
const key=(id,label=id,i='',cls='',opt='')=>btn(id,word(label),i,cls,opt)
const ib=(id,label,i)=>btn(id,'',i,'square',`aria-label="${word(label)}" title="${word(label)}"`)
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]
const supports=k=>!!window.cove?.supports?.(k)
const langNames=['English','简体中文','日本語','한국어']
const seconds=n=>(n/10).toFixed(1)+'s'
const letters=['en','zh-CN','ja','ko']
let scoring=false,mode='home',p,bots,selected=-1,wrong=[],t=0,actors=[],extra=[],moveKeys=new Set()
let filmNo=0,inline=false,playing=false,speed=1,last=0,rem=0,pan=null,zoom=false,follow=true,cam={x:0,y:0,w:D.W,h:D.H}
let anchor=null,pausedByModal=false,hintTimer,dialogKey='',starter,frames=[],caseList=[],outcome='',draft=null,ready=false
let flash=false,findTimer,checked=0,offset=0,routeView=false,compare=false,photos=[],pins=new Map(),excluded=new Set()
const spotlight=()=>mode==='sneak'&&!p.end&&(!playing&&!dlg.open&&!interlude()||flash)
const reduced=()=>pref.reduce||matchMedia('(prefers-reduced-motion:reduce)').matches
const notice=message=>{
  const node=$('toast')
  if(dlg.open)dlg.append(node);else document.body.append(node)
  node.textContent=message;node.hidden=false;clearTimeout(hintTimer)
  hintTimer=setTimeout(()=>{node.hidden=true},2800)
}
const write=(id,data)=>inline?Promise.resolve():Cases.put(id,data).catch(()=>notice(word('fail')))
function savePref(){return write('preferences',pref)}
function frameLimit(){
  if(mode==='hunt')return Math.min(p.t,(p.events[1]??p.t)+23)
  return p.t
}
function initRound(next,type){
  SFX.stop();moveKeys.clear();flash=false;checked=0;clearTimeout(findTimer)
  $('toast').hidden=true
  scoring=false;compare=type==='hunt';offset=0;routeView=false;photos=[];pins.clear();excluded.clear()
  mode=type;anchor=null;p=next;bots=D.crowd(p);selected=-1;wrong=[];extra=[];outcome=''
  t=type==='sneak'?p.t:0;rem=0;last=0;playing=type==='home'||!!next.cover||!!next.buddy;speed=1;follow=true;zoom=false;pan=null
  cam={x:0,y:0,w:D.W,h:D.H}
  render();window.scrollTo(0,0)
}
function lobby(){
  const next=D.start(seed(),pref.level,pref.scene)
  next.trail=null;next.actor=-1
  initRound(next,'home')
}
function live(resume=false,scene=pref.scene,level=pref.level,side=false){
  const game=resume?D.unpack(draft.film):D.start(seed(),level,scene)
  if(resume)Object.assign(game,draft.stats)
  else if(side)game.side=1
  initRound(game,'sneak');SFX.play('meow',1.3)
}
function snapshot(){
  if(mode!=='sneak'||p.end||!p.t||inline)return
  const stats={buddy:p.buddy,bonus:p.bonus,path:p.buddy?p.path:[],cover:p.cover?{...p.cover}:null,heist:p.heist,side:p.side,collect:p.collect,knock:p.knock,heat:p.heat,run:p.run,work:p.work,mask:p.mask,rest:p.rest,blend:p.blend,facing:p.facing}
  draft={film:D.pack(p),stats};write('draft',draft)
}
function saveCase(source){
  if(!inline&&Cases.valid(p))return write('case:'+p.seed,{film:D.pack(p),source})
}
const total=entries=>entries.reduce((n,r)=>n+r.score,0)
const caseIndex=()=>pref.sheet.length%10
function styleFor(scene,i=caseIndex()){
  // A short first case teaches the controls. Change the observation task
  // across a shift, and finish with a combination of all three families.
  const orders=[[2,3,4,5,1,7,3,6],[3,4,2,6,1,5,4,7],[4,2,3,7,1,6,2,5]]
  const sceneRule=scene?1:0
  const k=[sceneRule,...orders[pref.nights%3],8][i]
  return k===1?sceneRule:k
}
function deal(level,scene,practice=false){
  const type=practice?0:styleFor(scene)
  const avoid=pref.recent.slice(-2)
  let r
  for(let i=0;i<28;i++){
    const n=seed(),pair=D.plan(n,level).goals.join('')
    if(i<26&&avoid.includes(pair))continue
    r=D.mystery(n,level,scene,type<2?0:type)
    if(!avoid.includes(r.goals.join('')))break
  }
  if(!practice){
    pref.recent=[...avoid,r.goals.join('')].slice(-2)
    savePref()
  }
  return r
}
function detect(film,level=pref.level,scene=pref.scene){
  if(film&&!Cases.valid(film))return
  initRound(film||deal(level,scene),'hunt')
  scoring=!film&&!inline
  SFX.play('camera')
}
function card(entries){
  return '<div class="punch">'+Array.from({length:10},(_,n)=>{
    const e=entries[n],score=e?.score
    return '<span class="'+(e?'p'+score:n===entries.length?'due':'')+'"><small>'+String(n+1).padStart(2,'0')+'</small><b>'+(e?score===3?icon('star'):score||'×':'')+'</b></span>'
  }).join('')+'</div>'
}
function scoreline(done=false){
  const title=done?(total(pref.sheet)===30?'perfect':'shiftEnd'):'shift'
  return '<div class="report"><div><strong>'+word(title)+'</strong><b>'+total(pref.sheet)+' / 30</b></div>'+card(pref.sheet)+
    '<div><span>'+word('nextCard')+' · '+word('shift'+styleFor(mode==='home'?pref.scene:p.scene))+'</span><strong>'+word('best')+' '+pref.high+'</strong></div></div>'
}
function journal(){
  modal('shift',scoreline(pref.sheet.length===10)+'<p>'+word('shiftHow')+'</p><div class="buttons">'+key('another',pref.sheet.length===10?'startShift':'nextCase','search','red')+key('basic','practiceDiner','films','navy')+'</div>')
}
function beatName(s){return word('flash'+s.target)}
function beatStrip(){
  const beats=D.witness(p).beats
  $('banner').innerHTML=beats.map((s,j)=>btn('beat:'+j,'<i>'+(j+1)+'</i><canvas aria-hidden="true"></canvas><span>'+beatName(s)+'</span>','','beat','aria-label="'+(j+1)+' · '+beatName(s)+'"')).join('')
  $('banner').querySelectorAll('canvas').forEach((el,i)=>Paint.action(el,beats[i].target))
}
function freezeBeat(i){
  if(mode!=='hunt'||!p.rule||!routeView)return
  const s=D.witness(p).beats[i]
  if(!s)return
  offset=s.offset;playing=false;SFX.play('keytap',.88+.16*i);draw();update()
}
function viewTrail(){
  compare=false;routeView=false;mode='reveal';selected=-1;extra=[];wrong=[];follow=true;t=0;playing=true;speed=1.5;render()
}
function resize(){
  const rect=screen.getBoundingClientRect()
  const dpr=Math.min(2,window.devicePixelRatio||1)
  const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr)
  if(!w||!h)return
  if(screen.width!==w||screen.height!==h){screen.width=w;screen.height=h}
  const ratio=rect.width/rect.height
  const focus=zoom?1.55:1
  const vh=Math.min(D.H,D.W/ratio)/focus
  const vw=vh*ratio
  if(Math.abs(cam.w-vw)>.1||Math.abs(cam.h-vh)>.1){
    const x=cam.x+cam.w/2,y=cam.y+cam.h/2
    cam.w=vw;cam.h=vh;center(x,y)
  }
  screen.style.touchAction=zoom?'none':'pan-y'
  screen.dataset.zoom=zoom?'in':'out'
}
function center(x,y){
  cam.x=D.clamp(x-cam.w/2,0,Math.max(0,D.W-cam.w))
  cam.y=D.clamp(y-cam.h/2,0,Math.max(0,D.H-cam.h))
}
function draw(){
  if(!p||!screen.width||dialogKey==='hand')return
  if(p.cover){Paint.watch(screen,p,word,reduced());return}
  if(compare){photos=printPhotos($('photos'));return}
  if(routeView){
    const track=selected>=0&&cam.w<420?D.people(p,bots,D.witness(p).t+offset)[selected]:null
    center(track?D.clamp(track.x,530,670):600,335)
  }else if(follow){
    const a=mode==='sneak'?D.hero(p):mode==='reveal'?D.pt(...p.trail[Math.floor(t)]):selected>=0?D.people(p,bots,t,extra)[selected]:null
    if(a)center(a.x,a.y-18)
    else if(anchor)center(anchor.x,anchor.y-12)
  }
  actors=Paint.draw(screen,{mode,p,bots,company,selected,wrong,extra:routeView?[]:extra,t:routeView?D.witness(p).t+offset:t,reduced:reduced(),cam,word,routeView,tag:excluded.has(selected)?'× '+pins.get(selected):pins.get(selected),spot:spotlight(),aim:mode==='sneak'&&!p.end?destination():null})
  if(mode==='sneak'&&!p.end)arrange()
}
function head(){
  const code=mode==='home'?'':`<small>#${Cases.code(p)}</small>`
  $('head').innerHTML=`<div class="logo"><img src="mascot.webp" alt=""><div><h1>${word('title')}</h1><span>${word('tag')} ${code}</span></div></div>
  <nav>${inline&&frames.length>1?btn('cycle',word('num')+' '+(filmNo+1)) : ''}${!inline&&mode!=='home'?ib('home','home','home'):''}${!inline?key('reels','reels','films','archive','aria-label="'+word('reels')+'"'):''}
  ${ib('sound',pref.vol?'mute':'unmute',pref.vol?'mute':'unmute')}${ib('prefs','prefs','settings')}${ib('help','help','help')}</nav>`
}
// Different props mark the jobs, while the numbers always refer to signs.
function prop(j,scene=p.scene){
  const art=[
    '<g transform="rotate(-11 18 18)"><path fill="#fff7de" d="M5 3H31V13Q26 17 31 21V33H5V21Q10 17 5 13Z"/><path d="M9 8H27V13H9Z" fill="#df341c" stroke="none"/><path d="M12 18H24M12 22H20M10 27H26" stroke-width="2"/></g>',
    '<g transform="rotate(8 18 18)"><path fill="#f7b02c" d="M5 6H31V30Q18 35 5 30Z"/><path fill="#f56928" stroke="none" d="M7 27H29V29Q18 32 7 29Z"/><ellipse fill="#fff49b" rx="13" ry="4" cx="18" cy="6"/><path d="M13 6H19"/><ellipse fill="#fff7cf" cx="18" cy="19" rx="11.4" ry="7" stroke="none"/><path d="M9 16L14 18Q22 12 26 19Q22 26 14 20L9 22Z" fill="#de351f" stroke="none"/><circle cx="22" cy="18" r="1" stroke="none" fill="#271b14"/></g>',
    '<path fill="#236b65" d="M4 4H26V32H4Z"/><path fill="#fc6748" d="M4 4L14 7V29L4 32Z"/><circle fill="#ffe168" cx="10" cy="18" r="1.5"/><path fill="#fff4d7" d="M17 15H24V10L34 18L24 26V21H17Z"/>'
  ]
  if(scene===1)art[1]='<g transform="rotate(-7 18 18)"><rect x="12" y="3" width="12" height="9" fill="#ffd25a" rx="2"/><rect x="2" y="9" width="32" height="23" rx="4" fill="#c53724"/><path d="M9 10V31M27 10V31" stroke="#54271c" stroke-width="4"/><path d="M7 18H11M25 18H29" stroke="#ffdd66"/><rect fill="#fff9de" x="13" y="14" width="10" height="10" transform="rotate(25 18 19)"/></g>'
  if(scene===2)art[1]='<path d="M17 32Q-6 19 4 11Q6 3 14 6Q19 0 24 6Q40 7 32 22L22 32Z" fill="#ed7e79"/><circle cx="18" cy="18" r="10" fill="#8ad9ea"/><circle cx="16" cy="16" r="7" stroke="none" fill="#fffad9"/><path d="M4 25Q18 30 33 25L26 33H10Z" fill="#df4824"/>'
  return '<svg class="prop" viewBox="0 0 36 36" stroke="#251a18" stroke-width="2.3" aria-hidden="true">'+art[j]+'</svg>'
}
const tickets=()=>[0,1,2].map((i)=>btn('scene:'+i,prop(1,i)+'<span>'+word('trip'+i)+'</span>','','place',`aria-pressed="${pref.scene===i}"`)).join('')
function mailIcon(){
  return '<svg class="prop" viewBox="0 0 36 36" fill="#fff4d7" stroke="#211b19" stroke-width="2"><rect x="2" y="6" width="32" height="24" rx="3"/><path d="M3 8L18 22L33 8M3 29L14 18M33 29L22 18" fill="none"/><circle cx="18" cy="20" r="5" fill="#d93f2a"/></svg>'
}
const mailPlace=()=>{const j=D.drop(p);return '#'+(j+1)+' '+word('s'+j)}
function postcardLine(i){return pref.postcards[i]?word('bestTime')+' '+seconds(pref.postcards[i]):word('emptyCard')}
function order(i){
  modal('errand','<canvas class="mailArt" role="img" aria-label="'+word('trip'+i)+'"></canvas><b>'+word('trip'+i)+' · '+postcardLine(i)+'</b><p>'+word('errandNote')+'</p><div class="buttons">'+key('accept:'+i,'takeOrder','mask','red')+key('close','close','close')+'</div>')
  Paint.postcard(dlg.querySelector('canvas'),i,word('trip'+i))
}
function stamps(){
  const lines=[0,1,2].map(i=>{
    const marks=[0,1].map(j=>{
      const rank=pref.stamps[i*2+j]||0
      return '<span class="seal rank'+rank+'">'+icon(j?'search':'mask')+(rank===3?icon('paw'):rank===2?icon('star'):rank?icon('check'):'')+'</span>'
    })
    return btn('scene:'+i,prop(1,i)+'<strong>'+word('trip'+i)+'</strong>'+marks.join(''),'','entry')
  })
  const mail=[0,1,2].map(i=>btn('order:'+i,'<canvas aria-hidden="true"></canvas><b>'+word('trip'+i)+'</b><small>'+postcardLine(i)+'</small>','','postcard '+(pref.postcards[i]?'earned':''))).join('')
  modal('passport','<p>'+word('stampGuide')+' '+word('quietBadge')+'</p>'+lines.join('')+'<h3>'+word('errand')+' · '+word('collectCards')+'</h3><div class="collection">'+mail+'</div><div class="buttons">'+key('close','done','check','red')+'</div>')
  dlg.querySelectorAll('canvas').forEach((el,i)=>Paint.postcard(el,i,word('trip'+i)))
}
const statement=()=>{
  const a=D.witness(p)
  if(a?.beats)return a.beats.map(beatName).join(' → ')
  return a?(a.dir>0?'→ ':'← ')+word((a.dir>0?'right':'left')+(a.carrying?p.scene:0)):''
}
const place=j=>'#'+(p.goals[j]+1)+' '+word('s'+p.goals[j])
const cue=(id,j=p.stage)=>word(id).replace('{place}',place(j))
const destination=()=>D.delivery(p)?D.marks[D.drop(p)]:D.signal(p)?D.relay:D.slot(p,p.stage,0)
const duration=(n)=>Number((n/10).toFixed(1))+[' s',' 秒','秒','초'][pref.lang]
function objective(j){
  const mail=j===1&&D.delivery(p),dance=j===1&&D.signal(p)
  const title=word(mail?'getMail':dance?'goDance':'step'+j)
  const name=mail?mailPlace():dance?word('relay'):place(j)
  const art=mail?mailIcon():dance?icon('star'):prop(j)
  const hint=word(mail?'tryMail':dance?'tryDance':j===2?'tryDoor':j===1?p.scene===1?'getBag':'prepGrab':'hereFirst').replace('{time}',duration(D.need[j]))
  return {title,name,art,hint}
}
function objectiveCard(missed=false){
  if(p.cover)return '<div class="nextJob">'+prop(1)+'<div><strong>'+word('step1')+' · '+place(1)+'</strong><p>'+word('watchHelp')+'</p></div></div>'
  if(p.stage>=3)return ''
  const goal=objective(p.stage)
  return '<div class="nextJob">'+goal.art+'<div><small>'+word(missed?'missedGoal':'nowAt')+'</small><strong>'+goal.title+' · '+goal.name+'</strong><p>'+goal.hint+'</p></div></div>'
}
const targeting=()=>p.path.length&&D.dist(p.path.at(-1),destination())<2
const interlude=()=>p.training&&!playing&&!p.end&&p.t===p.events.at(-1)
const ticketSafe=()=>p.training&&!p.stage
function company(list){
  if(mode!=='sneak'||!p.stage||p.end||p.bonus===p.stage||p.blend||D.signal(p)||D.delivery(p))return []
  if(p.buddy)return [list[p.buddy.i]]
  const h=D.hero(p)
  const a=list.filter(a=>a.i!==p.actor&&[1,3,4].includes(a.pose)&&D.dist(a,h)<385&&D.dist(a,h)>56&&
    a.x>cam.x+23&&a.x<cam.x+cam.w-23&&a.y>cam.y+58&&a.y<cam.y+cam.h-15)
  return a.sort((a,b)=>D.dist(a,h)-D.dist(b,h)).slice(0,3)
}
function join(a){
  if(!a||p.buddy||p.cover||p.end||mode!=='sneak')return
  const h=D.hero(p)
  const stop=D.mix(h,a,Math.max(0,1-60/D.dist(h,a)))
  go(stop)
  p.buddy={i:a.i,pose:a.pose}
  draw();update()
}
function blendIn(){
  const mate=p.buddy
  if(!mate||p.path.length||p.end)return
  const a=D.people(p,bots,p.t)[mate.i]
  p.blend=true
  if(p.bonus!==p.stage&&D.dist(D.hero(p),a)>132){
    p.buddy=null;notice(word('lostCat'));return
  }
  if(!p.rest)return
  if([1,3,4].includes(a.pose))mate.pose=a.pose
  p.trail.at(-1)[2]=mate.pose
  if(p.rest>=12){
    if(p.bonus!==p.stage)SFX.play('meow',1.3,.3)
    p.mask=40;p.bonus=p.stage
  }
}
function guide(){
  if(p.end)return
  const warn=p.seen&&!p.mask
  let now=cue('take'+p.stage),next=word(!p.t?'startHint':'watchOut')
  if(D.delivery(p)&&!warn){
    const here=D.dist(D.hero(p),destination())<65
    now=word(here?(p.blend?'inPocket':'collectMail'):'pickMail').replace('{place}',mailPlace());next=''
  }else if(D.signal(p)&&!warn){
    const there=D.dist(D.hero(p),D.relay)<90
    now=word(there?(p.blend?'signaling':'nowSignal'):'meet');next=''
  }else if(p.scene===1&&p.stage===1&&!warn&&D.dist(D.hero(p),destination())<33&&(!D.tunnel(p).dark||p.blend)){
    now=word(D.tunnel(p).dark?'darkBag':'waitBag');next=''
  }else if(warn){
    now=word(p.alarms.length<D.quota(p)&&p.t-(p.alarms.at(-1)??-200)>=74?'callBell':'escapeLight')
    next=''
  }else if(p.buddy){
    now=p.path.length?word('joinWalk'):p.bonus===p.stage?cue('joined'):word('joinWait');next=''
  }else if(p.scene===2&&p.met&&p.stage===1&&p.t-p.met<19&&!p.path.length){
    now=cue('take1');next=''
  }else if(p.blend){
    now=cue(p.rest>=12?'covered':'early')
    next=''
  }else if(p.work&&!p.path.length&&p.trail.at(-1)[2]!==0){
    now=word('collect'+p.stage)
    next=word(p.stage===1?'prepGrab':'workHint')
  }else if(D.rushing(p)){
    now=word('rush');next=''
  }else if(targeting())now=cue('walking')
  else if(p.t&&p.stage===0)next=word('walkHint')
  if(interlude())next=company(actors).length?word('joinCat'):word(p.stage===1&&!D.delivery(p)&&!D.signal(p)?'quietRoute':'planNext')
  else if(ticketSafe()&&!p.blend&&!p.work)next=word('training')
  set($('task'),now);set($('hint'),next)
  $('guide').classList.toggle('urgent',warn)
}
function stage(){
  if(mode!=='sneak'||p.end){$('staging').innerHTML='';return}
  const j=p.stage,m=D.delivery(p)?D.drop(p):p.goals[j]
  const {title,name,art,hint}=objective(j)
  $('staging').innerHTML=btn('aim',art+'<span><strong>'+title+'</strong><small>'+name+'</small></span><i aria-hidden="true"></i><em id="aimCue"></em>','','aim','aria-label="'+word('goTo').replace('{place}',name)+' · '+title+'" title="'+hint+'"')+'<span id="finder" aria-hidden="true">'+word('youAre')+'</span>'
  $('frame').dataset.edge=D.signal(p)?'top':m<3?'top':'bottom'
}
function arrange(){
  const pin=action('aim')
  if(!pin)return
  const j=p.stage,m=D.delivery(p)?D.drop(p):p.goals[j],goal=D.signal(p)?D.relay:D.marks[m]
  const w=screen.clientWidth,h=screen.clientHeight,x=(goal.x-cam.x)*w/cam.w
  const extraStop=D.delivery(p)||D.signal(p)
  const work=D.delivery(p)?p.collect:D.signal(p)?p.knock:p.work
  const limit=extraStop?10:D.need[j]
  const busy=work&&!p.path.length&&(extraStop?p.blend:!p.blend)
  pin.classList.toggle('busy',!!busy)
  const ratio=busy?Math.min(100,Math.floor(work/limit*100)):0
  const here=D.dist(D.hero(p),destination())<(extraStop?65:30)
  const event=busy?word('waitHere')+' '+duration(limit-work):targeting()?word('inTransit'):
    here&&extraStop?word('hide'):here&&p.scene===1&&j===1&&!D.tunnel(p).dark?word('nextTunnel')+' '+seconds(D.tunnel(p).left):
    here&&!p.blend?word('waitTime').replace('{time}',duration(limit)):word('goHere')
  set($('aimCue'),event)
  pin.style.setProperty('--progress',ratio+'%')
  const badge=$('finder'),a=actors[p.actor]
  const px=(a.x-cam.x)*w/cam.w,py=(a.y-37-cam.y)*h/cam.h
  const r=Paint.radius(screen,cam)
  // When a small viewport puts the cat under the sign, leave the progress ring clear.
  const half=Math.max(pin.offsetWidth,$('aimCue').offsetWidth)*.5
  let cx=D.clamp(x,half+5,w-half-5),dir=x<0?'left':x>w?'right':'here'
  const pad=Math.max(22,50*w/cam.w,spotlight()?r+4:0)
  const crowd=(m<3?py:h-py)<pin.offsetHeight+pad+34&&Math.abs(cx-px)<half+pad
  if(crowd){
    const right=px<w/2
    cx=D.clamp(px+(right?1:-1)*(half+pad+12),half+6,w-half-6)
    dir=right?'left':'right'
  }
  if(pin.dataset.dir!==dir)pin.dataset.dir=dir
  pin.style.left=cx+'px'
  badge.hidden=!spotlight()||px<0||px>w||py<0||py>h
  if(!badge.hidden){
    const gap=badge.offsetHeight+r+14
    const roomTop=py-(m<3?pin.offsetHeight+32:8)
    const above=roomTop>gap||roomTop>h-py-(m<3?8:pin.offsetHeight+32)
    badge.classList.toggle('below',!above)
    badge.style.left=D.clamp(px,badge.offsetWidth/2+5,w-badge.offsetWidth/2-5)+'px'
    badge.style.top=(above?py-r-8:py+r+10)+'px'
  }
}
function findMe(){
  follow=true
  clearTimeout(findTimer)
  flash=true;draw()
  findTimer=setTimeout(()=>{flash=false;if(mode==='sneak')draw()},1350)
}
const pose=j=>word('act'+p.goals[j])
function detectiveHint(){
  if(excluded.has(selected))return word('cleared').replace('{id}',pins.get(selected))
  if(routeView)return word(p.rule?selected<0?'beatNone':pins.size>1?'checkPose':'beatTip':'watchClue')
  if(compare&&playing)return word('reviewAct')
  if(compare&&p.rule&&!wrong.includes(selected))return word(pins.size===1&&selected>=0?'tipPins':'beatsHint')
  if(compare&&D.witness(p)&&!wrong.includes(selected))return selected<0?word('witnessGuide'):word('witnessCheck').replace('{id}',pins.get(selected))
  if(wrong.includes(selected))return word('outOfGuesses')
  if(compare)return selected<0?word('contactHint').replace('{first}',pose(0)).replace('{second}',pose(1)):word('paired').replace('{id}',pins.get(selected))
  const i=p.events.slice(0,2).findIndex(n=>t>=n&&t<n+12)
  if(selected<0)return i<0?word('huntHint'):cue('pickHint',i).replace('{act}',pose(i))
  if(i>=0)checked|=1<<i
  if(checked===3)return word('deduce')
  const other=checked===1?1:0
  return cue('compare',other).replace('{act}',pose(other))
}
function contactSheet(){
  return [0,1].map(j=>'<div class="print"><div class="caption"><b>'+(j+1)+'</b><canvas class="sample" aria-hidden="true"></canvas><div><small>'+place(j)+'</small><strong>'+pose(j)+'</strong></div></div><canvas class="photo" aria-hidden="true"></canvas></div>').join('')
}
function printPhotos(target,proof=false){
  const labelMap=proof?new Map():pins
  const args={p,bots,word,offset:proof?0:Math.floor(offset),excluded:proof?null:excluded,wrong:proof?[]:wrong,selected:proof?p.actor:selected}
  const shots=[]
  for(const [j,photo] of [...target.querySelectorAll('.photo')].entries()){
    const sample=photo.parentElement.querySelector('.sample')
    if(sample.width!==192)Paint.sample(sample,p.goals[j])
    const data=Paint.photo(photo,args,j,labelMap)
    if(data)shots.push({...data,photo})
  }
  return shots
}
function showContact(value,route=false){
  if(mode!=='hunt')return
  if(value!==compare||route!==routeView){offset=0;playing=false}
  compare=value;routeView=route
  const sync=value||route
  if(sync){zoom=false;resize()}
  $('frame').classList.toggle('witness',route)
  const sequence=route&&!!p.rule
  $('banner').classList.toggle('sequence',sequence)
  if(sequence)beatStrip()
  else $('banner').replaceChildren()
  if(action('witness'))action('witness').setAttribute('aria-pressed',route)
  const holder=$('photos')
  showPins()
  if(!holder)return
  holder.hidden=!value
  $('seek').min=value?-10:route?-14:0;$('seek').max=value?0:route?14:frameLimit()
  $('seek').ariaLabel=word(sync?'sync':'replay')
  for(const id of ['back','rate','alarm'])action(id).hidden=sync
  $('tray').classList.toggle('sync',sync)
  action('strike').hidden=!sync
  $('frame').classList.toggle('board',value)
  const control=action('board')
  control.innerHTML=icon(value?'play':'films')+word(value?'fullFilm':'contact')
  screen.setAttribute('aria-label',value?word('portrait')+' '+[0,1].map(j=>place(j)+' · '+pose(j)).join(' / '):word('tag')+' · '+p.n+' '+word('cats'))
}
function showPins(){
  const rack=$('suspects')
  if(!rack)return
  rack.hidden=!routeView||!pins.size
  if(rack.hidden)return
  const key=[...pins.keys()].join('.')+'-'+[...excluded].join('.')+'-'+wrong.join('.')
  if(key!==rack.dataset.key){
    const old=document.activeElement?.dataset.a
    rack.dataset.key=key
    rack.innerHTML=[...pins].map(([id,tag])=>btn('pin:'+id,tag,'',wrong.includes(id)||excluded.has(id)?'ruled':'','aria-label="'+word('marked')+' '+tag+'"')).join('')
    if(old?.startsWith('pin:'))action(old)?.focus({preventScroll:true})
  }
  for(const b of rack.children)b.setAttribute('aria-pressed',String(b.dataset.a==='pin:'+selected))
  const current=action('pin:'+selected)
  if(current&&current.offsetLeft<rack.scrollLeft)rack.scrollLeft=current.offsetLeft
  else if(current&&current.offsetLeft+current.offsetWidth>rack.scrollLeft+rack.clientWidth)rack.scrollLeft=current.offsetLeft+current.offsetWidth-rack.clientWidth+3
}
function inspectPhoto(e){
  const lens=photos.find(({photo})=>{
    const r=photo.getBoundingClientRect()
    return r.left<=e.clientX&&r.right>=e.clientX&&r.top<=e.clientY&&r.bottom>=e.clientY
  })
  if(!lens)return
  const {photo,cam,visible}=lens,r=photo.getBoundingClientRect()
  const x=cam.x+(e.clientX-r.left)*cam.w/r.width,y=cam.y+(e.clientY-r.top)*cam.h/r.height
  const rank=visible.map(a=>[Math.hypot(a.x-x,(a.y-37-y)*.7),a.i]).sort((a,b)=>a[0]-b[0])
  if(rank[0]?.[0]<40)pick(rank[0][1])
}
function labelCat(i){
  if(pins.has(i))return
  const k=pins.size
  pins.set(i,(k<26?'':'A')+String.fromCharCode(65+k%26))
}
function stops(){
  const live=mode==='sneak',n=mode==='hunt'?2:3
  return `<div class="stops">${p.goals.slice(0,n).map((m,j)=>{
    const done=p.events[j]!=null&&(live||p.events[j]<=t)
    const active=live?j===p.stage:!done&&(j===0||t>=p.events[j-1])
    const time=live?'':p.events[j]==null?'':seconds(p.events[j])
    const id=live?'go:'+m:'time:'+j
    if(mode==='hunt')return btn(id,prop(j)+'<span>'+word('got'+j)+'<small>'+time+'  ·  '+word('s'+m)+'</small></span>','','stop event')
    if(live&&active&&D.delivery(p))return btn(id,mailIcon()+'<span>'+word('post')+'<small>'+mailPlace()+'</small></span>','','stop current')
    if(live&&active&&D.signal(p))return btn(id,icon('star')+'<span>'+word('signal')+'<small>'+word('relay')+'</small></span>','','stop current')
    if(live)return btn(id,prop(j)+'<span>'+word('step'+j)+'<small>'+place(j)+'</small></span>'+(done?icon('check'):''),'','stop '+(active?'current':done?'done':''),active?'':'disabled')
    const missed=!time&&j===p.events.length
    const job=missed?objective(j):{title:word('step'+j),name:place(j),art:prop(j)}
    return btn(id,job.art+'<span>'+job.title+'<small>'+job.name+'</small><em>'+ (time||word('notDone'))+'</em></span>','','stop '+(missed?'missed':'') ,time?'':'disabled')
  }).join('')}</div>`
}
function showCover(){
  const q=p.cover
  $('bill').innerHTML='<div class="loot">'+prop(1)+'<div><b>'+word('step1')+'</b> <strong id="pct"></strong><div class="tally"><i></i></div></div></div><div id="cue" role="status"><strong></strong><small></small></div>'+ib('pause','pause','pause')
  $('tools').innerHTML='';$('staging').innerHTML='';$('foot').innerHTML=''
  $('tray').innerHTML=q.cards.map((pose,i)=>btn('pose:'+pose,'<kbd>'+(i+1)+'</kbd><canvas aria-hidden="true"></canvas><span>'+word('match'+pose)+'</span>','','mimic','aria-keyshortcuts="'+(i+1)+'" aria-label="'+word('match'+pose)+'"')).join('')+
    btn('reach','<kbd>'+word('spaceKey')+'</kbd>'+prop(1)+'<span></span>','','grip','aria-keyshortcuts="Space"')
  $('tray').querySelectorAll('canvas').forEach((cv,i)=>Paint.action(cv,q.cards[i]))
  resize();draw();update()
}
function updateCover(){
  const q=p.cover,away=q.phase==='away',back=q.phase==='return',full=q.held===100
  const key=q.phase==='done'?'won1':away?q.reach?'reaching':'awayNow':back?full?'finishLift':'lookBack':q.reason||'watchingYou'
  $('frame').dataset.phase=q.phase
  const label=word('copyCat')+' · '+word('match'+q.other)+' · '+word('you')+' · '+word('step1')
  if(screen.ariaLabel!==label)screen.setAttribute('aria-label',label)
  set($('cue').firstChild,word(key))
  set($('cue').lastChild,q.phase==='done'?'':word(back||q.reach?'keepLoot':q.reason?'clockHelp':q.loud?'shortLook':'softLook'))
  const pct=Math.floor(q.held)+'%'
  if($('pct').textContent!==pct){
    set($('pct'),pct)
    $('bill').style.setProperty('--pct',pct)
  }
  for(const pose of q.cards){
    const b=action('pose:'+pose)
    const held=q.pose===pose?'true':'false'
    if(b.getAttribute('aria-pressed')!==held)b.setAttribute('aria-pressed',held)
  }
  const b=action('reach')
  if(b.getAttribute('aria-pressed')!==String(q.reach))b.setAttribute('aria-pressed',String(q.reach))
  set(b.lastChild,word(q.reach?'pawOut':'reach'))
}
function coverEffect(s){
  if(!s)return
  if(s==='win'){
    p.heist={turn:p.cover.turn,errors:p.cover.mistakes}
    p.cover=null
    playing=!p.training
    rem=0;last=0;moveKeys.clear()
    SFX.play('keys');render();snapshot();screen.focus({preventScroll:true})
    return
  }
  const sound={stash:'meow',bark:'boing',turn:'cup',lift:'keytap',look:'chirp',full:'keys',stop:'step',idle:'step'}
  SFX.play(sound[s],s==='bark'?.8:1.1,.4)
  if(s!=='idle')snapshot()
}
function disguise(move){
  if(!p.cover||p.end||dlg.open)return
  coverEffect(Cover.input(p.cover,move))
  if(p.cover){draw();updateCover()}
}
function render(){
  $('banner').textContent=''
  $('banner').classList.remove('sequence')
  document.documentElement.lang=letters[pref.lang]
  document.body.classList.toggle('less',reduced())
  document.body.dataset.mode=mode;document.body.dataset.scene=p.scene
  head()
  document.body.classList.toggle('counter',!!p.cover)
  if(p.cover){showCover();return}
  const home=mode==='home',live=mode==='sneak',hunt=mode==='hunt'
  const sizes=D.counts.map((n,j)=>btn('size:'+j,`<span><b>${n}</b> ${word('cats')}</span><small>${word(['easy','mid','hard'][j])}</small>`,'','size',`aria-pressed="${pref.level===j}"`)).join('')
  $('bill').innerHTML=home?`<h2>${word('tease')}</h2><div class="sizes">${sizes}</div>`:
    stops()+(live?`<div id="meter"><div><span id="alert"></span><strong id="heat"></strong></div><div class="bar"><i></i></div></div><div class="timer"><b id="clock"></b><small id="wait"></small></div>`:
      hunt?(D.witness(p)?key('witness','witness','search','amber'):'')+key('board','contact','films','navy'):`<div id="status">${icon('films')}<span>${word('filmOnly')}<small>${word('filmDone')} ${p.events.length}/3</small></span></div>`)
  $('tools').innerHTML=ib('zoom','zoom','search')+(live?ib('focus','focus','target'):'')
  stage()
  $('frame').classList.remove('board','witness');$('tray').classList.remove('sync')
  if(hunt)$('staging').innerHTML='<div class="photos" id="photos" hidden>'+contactSheet()+'</div><div id="suspects" hidden></div>'
  if(home){
    $('tray').innerHTML=`<div class="sides">${btn('sneak','<span>'+word('sneak')+'<small>'+word('sneakTag')+'</small></span>','mask','side red')}
      ${btn('hunt','<span>'+word('hunt')+'<small>'+(styleFor(p.scene)>=2?word('nextCase')+' · '+word('shift'+styleFor(p.scene)):word('huntTag'))+'</small></span>','search','side navy')}</div>`
    $('bill').prepend($('tray').firstElementChild)
    $('bill').querySelector('h2').remove()
    $('tray').innerHTML='<div class="tour">'+tickets()+'</div>'+btn('passport',Object.values(pref.stamps).filter(Boolean).length+'/6','star','book', 'aria-label="'+word('passport')+'" title="'+word('passport')+'"')
    $('foot').innerHTML=(draft?key('continue','continue','play','amber'):'')+btn('journal',word('shift')+' '+pref.sheet.length+'/10','cueSheet','shiftLink')+stats()
  }else if(live){
    $('tray').innerHTML=`<div id="guide" aria-live="polite" aria-atomic="true"><strong id="task"></strong> <span id="hint"></span></div><div class="flex">${key('hide','hide','mask','navy')}${key('alarm','alarm','bell','red')}${ib('pause','pause','pause')}</div>`
    $('foot').innerHTML=''
  }else{
    const controls=btn('play','',playing?'pause':'play','navy',`aria-label="${word('play')}"`)+ib('back','back','undo')+
    `<input id="seek" aria-label="${word('replay')}" type="range" min="0" max="${frameLimit()}" value="${Math.round(t)}"><output id="time"></output>`+
    btn('rate',speed+'×','','rate',`aria-label="${word('speed')}"`)
    $('tray').innerHTML=`<div class="controls">${controls}</div><div class="actions">${hunt?key('alarm','alarm','bell','amber')+key('strike','strike','','pencil','disabled')+key('guess','guess','search','red','disabled')+`<strong id="tries"></strong>`:(Cases.valid(p)?key('pass','pass','guess','amber'):'')+(!inline?key('again','again','loop','red'):'')}</div>`
    if(!hunt&&!inline&&!Cases.valid(p))$('tray').querySelector('.actions').insertAdjacentHTML('afterbegin',key('retry','retryRoute','mask','navy'))
    $('foot').innerHTML=hunt?`<span id="guide" aria-live="polite">${word('huntHint')}</span>`:''
  }
  screen.setAttribute('aria-label',word('tag')+' · '+p.n+' '+word('cats'))
  if(hunt)showContact(compare,routeView)
  resize();draw();update()
}
const action=id=>document.querySelector('button[data-a="'+id+'"]')
function stats(){return `<div class="stats">${['played','wins','solved'].map(k=>word(k)+' <b>'+pref[k]+'</b>').join(' · ')}</div>`}
function set(el,s){if(el&&el.textContent!==s)el.textContent=s}
function update(){
  if(p.cover){updateCover();return}
  if(mode==='home')return
  const live=mode==='sneak',panic=D.chaos({...p,alarms:p.alarms.concat(extra)},t)
  const warn=live&&(p.exposed||p.seen&&!p.blend&&!p.mask)
  const alert=warn?'watched':live&&ticketSafe()?'freeTicket':panic.active||D.tunnel(p).dark?'safe':p.mask?'cover':D.rushing(p)?'sprint':'danger'
  if(live){
    set($('clock'),Math.ceil((p.limit-p.t)/10)+'s')
    set($('wait'),!playing&&!p.end?word(interlude()?'betweenStops':'ready'):'')
    set($('alert'),word(alert)+(alert==='cover'&&!p.blend?' '+seconds(p.mask):''));set($('heat'),Math.round(p.heat))
    $('meter').style.setProperty('--heat',p.heat+'%')
    $('meter').classList.toggle('hot',!!warn||p.heat>72)
    guide()
    const b=action('hide')
    if(b.dataset.val!==String(p.blend)){
      b.innerHTML=icon('mask')+'<span>'+word(p.blend?'move':'hide')+'<small>'+word('protect')+'</small></span>';b.dataset.val=p.blend;b.setAttribute('aria-pressed',p.blend)
    }
  }else{
    const sync=compare||routeView
    $('seek').value=Math.floor(sync?offset:t)
    set($('time'),routeView?seconds(Math.floor(D.witness(p).t+offset)):compare?(offset<0?seconds(Math.floor(offset)):word('instant')):seconds(Math.floor(t))+' / '+seconds(frameLimit()))
    const playLabel=word(playing?'pause':sync?'sync':'play')
    const playButton=action('play')
    if(playButton.ariaLabel!==playLabel||!!playButton.textContent!==sync){
      playButton.innerHTML=icon(playing?'pause':'play')+(sync?playLabel:'')
      playButton.ariaLabel=playLabel
    }
    document.querySelectorAll('.stop').forEach((b,j)=>{
      const done=p.events[j]!=null&&t>=p.events[j]
      if(mode==='hunt'){
        const here=!sync&&p.events[j]<=t&&t<p.events[j]+12
        b.classList.toggle('current',here)
        return
      }
      b.classList.toggle('done',done)
      b.classList.toggle('current',!b.disabled&&!done&&(j===0||t>=p.events[j-1]))
    })
    if(mode==='hunt'){
      if(routeView&&$('suspects')?.dataset.live!==[selected,wrong.length,excluded.size].join(':')){
        showPins()
        $('suspects').dataset.live=[selected,wrong.length,excluded.size].join(':')
      }
      const note=action('strike')
      const pinned=excluded.has(selected)
      note.disabled=selected<0||wrong.includes(selected)
      note.setAttribute('aria-pressed',String(pinned))
      set(note,word(pinned?'uncross':'strike'))
      note.hidden=!sync&&!pinned
      action('alarm').hidden=sync||pinned
      action('guess').disabled=note.disabled||pinned
      set($('tries'),3-wrong.length+' '+word('lives'))
      set($('guide'),detectiveHint())
    }
  }
  const bell=action('alarm')
  if(bell){
    const left=(live?D.quota(p):2)-(live?p.alarms:extra).length,cool=live?Math.max(0,(p.alarms.at(-1)??-200)+74-p.t):0
    const safe=live&&ticketSafe()
    bell.disabled=!left||!!cool||safe
    const pulse=warn&&!bell.disabled
    bell.classList.toggle('urgent',pulse)
    const txt=word('alarm')+' '+(cool&&left?Math.ceil(cool/10)+'s':left)
    const desc=word(pulse?'bellReady':safe?'freeTicket':'distract')
    if(bell.dataset.txt!==txt+desc){bell.dataset.txt=txt+desc;bell.innerHTML=icon('bell')+(live?'<span>'+txt+'<small>'+desc+'</small></span>':txt)}
  }
  const n=p.events.findIndex(evt=>evt<=t&&t-evt<12)
  const tm=D.tunnel(p)
  const trip=live&&p.scene===1?word(tm.dark?'tunnel':'nextTunnel')+' '+seconds(tm.left):live&&p.met&&p.t-p.met<18?word('met'):''
  const text=mode==='reveal'&&!Cases.valid(p)&&t>=Math.max(0,p.t-13)?word(p.end):routeView?statement():warn?word(D.pace(p)<1?bell.disabled?'dodgeNow':'react':'watched'):trip?trip:n>=0?word((live?'won':'got')+n):panic.active?word('panic'+panic.kind):warn?word('watched'):''
  if(routeView&&p.rule){
    const beats=D.witness(p).beats
    $('banner').querySelectorAll('.beat').forEach((el,i)=>{
      const delta=Math.abs(Math.floor(offset)-beats[i].offset)
      const active=String(delta<=(beats.length===2?5:3))
      if(el.getAttribute('aria-pressed')!==active)el.setAttribute('aria-pressed',active)
    })
  }else set($('banner'),text)
  $('banner').classList.toggle('warn',!!warn)
}
function go(q){
  if(mode!=='sneak'||p.cover)return
  p.buddy=null;flash=false;p.blend=false;p.path=D.route(D.hero(p),q);playing=true;follow=true;SFX.play('keytap');draw();update()
}
function sign(i){go(i===p.goals[p.stage]?destination():D.marks[i])}
function tick(){
  const before=p.stage,was=p.seen,meet=D.signal(p),mail=D.delivery(p)
  const x=Number(moveKeys.has('right'))-Number(moveKeys.has('left')),y=Number(moveKeys.has('down'))-Number(moveKeys.has('up'))
  if(x||y)p.buddy=null
  D.advance(p,x,y);t=p.t
  if(before!==p.stage)p.buddy=null
  else if(p.buddy)blendIn()
  if(p.seen&&!was&&!p.blend)SFX.play('chirp',.75,.23)
  if(mail&&!D.delivery(p)){SFX.play('bell');render();snapshot();notice(word('pickedMail'))}
  if(meet&&!D.signal(p)){SFX.play('bell');render();snapshot()}
  if(before!==p.stage){
    if(p.training&&!p.end){
      playing=false;moveKeys.clear();rem=0;p.path=[];p.seen=false;p.exposed=false
    }
    // The film holds the second event frame while the player resolves
    // the close-up. Only a successful concealment releases the exit.
    if(before===1&&!p.end){
      p.cover=Cover.start(p);p.path=[];moveKeys.clear();pointer=null;playing=true;rem=0;last=0
      SFX.play('camera',1,.36);render();snapshot();screen.focus({preventScroll:true});return
    }
    SFX.play(before===0?'cup':before===1?'keys':'door');render();snapshot()}
  if(p.end)return finish(p.end)
  if(p.t%20===0)snapshot()
  if(p.trail.at(-1)[2]===0&&p.t%4===0)SFX.play('step',1.2,.11)
}
function soundAt(old){
  if(t<old)return
  for(const [i,k] of p.events.entries())if(old<k&&t>=k)SFX.play(['cup','keys','door'][i])
  const a=D.chaos(p,t)
  if(a.active&&old<a.at)SFX.play(['honk','splash','boing','bubble'][a.kind])
}
function loop(now){
  const elapsed=last?Math.min(now-last,250):0
  if(!ready||document.hidden||dlg.open||!playing){last=now;requestAnimationFrame(loop);return}
  if(elapsed<(mode==='home'?65:33)&&last){requestAnimationFrame(loop);return}
  last=now
  if(p.cover){
    coverEffect(Cover.tick(p.cover,elapsed));update();draw()
    requestAnimationFrame(loop);return
  }
  if(compare||routeView){
    const old=Math.floor(offset),limit=routeView?14:0
    offset=Math.min(limit,offset+elapsed/200)
    if(routeView&&p.rule){
      D.witness(p).beats.forEach((b,i)=>{if(old<b.offset&&offset>=b.offset)SFX.play('keytap',.88+.16*i,.36)})
    }else if(routeView&&old<0&&offset>=0)SFX.play('chirp',.95,.3)
    if(offset===limit){playing=false;SFX.play('camera',1,.2)}
    if(routeView||old!==Math.floor(offset)){draw();update()}
    requestAnimationFrame(loop);return
  }
  const old=t
  if(mode==='home'){if(!reduced())t+=elapsed/100}
  else if(mode==='sneak'){
    rem+=elapsed*D.pace(p)
    while(rem>=100&&playing){rem-=100;tick()}
  }else{
    t=Math.min(frameLimit(),t+elapsed/100*speed)
    if(t>=frameLimit())playing=false
  }
  if(!dlg.open&&t!==old&&!p.cover){
    if(mode!=='home'){soundAt(old);update()}
    draw()
  }
  requestAnimationFrame(loop)
}
function modal(name,body,headline=word(name)){
  if(!dlg.open){starter=document.activeElement;pausedByModal=playing}
  moveKeys.clear();playing=false;dialogKey=name;SFX.stop()
  dlg.dataset.name=name
  dlg.innerHTML=`<div class="paper"><div class="title"><img src="mascot.webp" alt=""><h2 id="paperTitle">${headline}</h2>${ib('close','close','close')}</div>${body}</div>`
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
  dlg.querySelector('button')?.focus({preventScroll:true})
}
function shut(resume=false){
  document.body.append($('toast'));dlg.close();dlg.innerHTML='';dialogKey=''
  playing=resume&&pausedByModal;last=0
  if(starter?.isConnected)starter.focus({preventScroll:true})
}
function dismiss(){
  if(dialogKey==='result'){shut();viewTrail();return}
  if(dialogKey==='hand'){shut();detect(p);return}
  shut(true);draw();update()
}
function pause(){
  if(dlg.open||mode==='home'||inline)return
  snapshot()
  modal('paused',objectiveCard()+`<p>${p.cover?word(p.cover.loud?'shortLook':'softLook'):word(mode==='sneak'?'walkHint':'huntHint')}</p><div class="buttons">${key('resume','resume','play','red')}${key('home','home','home')}</div>`)
}
function settings(){
  modal('prefs',`<div class="languages">${langNames.map((name,i)=>btn('lang:'+i,name,'','',`aria-pressed="${i===pref.lang}"`)).join('')}</div>
    <label class="level">${word('sound')}<output id="level">${pref.vol}%</output><input type="range" id="vol" min="0" max="100" value="${pref.vol}"></label>
    <label class="tick"><input type="checkbox" id="less" ${pref.reduce?'checked':''}>${word('less')}</label>
    <div class="buttons">${key('close','done','check','red')}</div>`)
}
function help(){
  modal('help',[1,...(p.level===0?[7]:[]),2,9,8,3,5,...(p.rule||mode==='home'&&styleFor(p.scene)>=2?[6]:p.scene&&(mode==='home'||D.witness(p))?[4]:[])].map((i,j)=>`<div class="how"><b>0${j+1}</b><p>${word(i===9?'crowdHelp':i===8?'watchHelp':i===7?'welcomeHelp':i===6?'beatHelp':i===4?'hintRoute':'teach'+i)}</p></div>`).join('')+`<div class="buttons">${key('close','done','check','red')}</div>`)
}
function finish(result){
  if(outcome)return
  $('toast').hidden=true
  outcome=result;playing=false;moveKeys.clear()
  const live=mode==='sneak'
  let awarded=0
  const ok=['escaped','found'].includes(result)
  if(!inline){
    pref.played++
    if(scoring){
      if(pref.sheet.length===10)pref.sheet=[]
      pref.sheet.push({score:ok?3-wrong.length:0,scene:p.scene,seed:p.seed})
      if(pref.sheet.length===10){
        pref.high=Math.max(pref.high,total(pref.sheet))
        pref.nights++
      }
    }
    if(ok){
      if(live&&p.side===2)pref.postcards[p.scene]=Math.min(pref.postcards[p.scene]||Infinity,p.t)
      pref[live?'wins':'solved']++
      const n=p.scene*2+Number(!live),rank=live&&!p.alarms.length&&p.heist?.errors===0?3:(live?p.alarms.length<=1:!wrong.length)?2:1
      if((pref.stamps[n]||0)<rank){pref.stamps[n]=rank;awarded=rank}
    }
    savePref()
    if(live){draft=null;write('draft',null)}
    saveCase(p.script?'practice':'yours')
  }
  const detail=live&&result!=='escaped'?word(result==='timeout'?'outOfTime':p.alarms.length<D.quota(p)?'pressBell':'reason'):word('record')+' #'+Cases.code(p)+' · '+p.n+' '+word('cats')
  const hand=Cases.valid(p)
  const mailed=live&&ok&&p.side===2
  draw()
  modal('result',`${!live?'<div class="proofTitle">'+word('proof')+'</div><div class="photos proof">'+contactSheet()+'</div>':''}${mailed?'<canvas class="mailArt prize" aria-hidden="true"></canvas>':''}<div class="receipt"><strong>${mailed?word('kept')+' · '+postcardLine(p.scene):detail}</strong>${awarded?'<div class="award">'+word('stamp')+' · '+word('trip'+p.scene)+icon(awarded===3?'paw':awarded===2?'star':'check')+'</div>':''}${!live&&D.witness(p)?'<div>'+word(p.rule?'beatSolved':'witness')+' '+statement()+'</div>':''}${live&&p.heist?'<div class="resultTime">'+word('turns')+' '+p.heist.turn+' · '+word('stumbles')+' '+p.heist.errors+(!p.heist.errors&&!p.alarms.length?'<b>'+word('blindside')+'</b>':'')+'</div>':''}${p.events.map((t,i)=>`<div class="resultTime">${word('got'+i)}<b>${seconds(t)}</b></div>`).join('')}</div>
    ${live&&!ok?objectiveCard(true):''}${scoring?scoreline(pref.sheet.length===10):''}
    <div class="buttons">${live&&!ok&&!inline?key('retry','retryRoute','mask','amber'):''}${key('reveal','reveal','films','navy')}${!inline?key('again',scoring?pref.sheet.length===10?'startShift':'nextCase':'again','loop','red'):''}
    ${live&&ok&&!inline?key('order:'+p.scene,'errand','star','navy'):''}${hand?key('pass','pass','guess','amber'):''}${hand&&!inline&&supports('ui.reviewContext')?key('share','share','share'):''}${!inline?key('home','home','home'):''}</div>`,word(result))
  if(mailed)Paint.postcard(dlg.querySelector('canvas'),p.scene,word('trip'+p.scene))
  if(!live)printPhotos(dlg,true)
  SFX.play(ok?'bell':'boing',ok?1.15:.78)
}
function hand(){
  if(!Cases.valid(p))return
  screen.getContext('2d').clearRect(cam.x-10,cam.y-10,cam.w+20,cam.h+20)
  modal('hand',`<p>${word(p.rule?'beatHand':'handNote',D.witness(p)?p:null)}</p><div class="buttons">${key('begin','hunt','search','red')}</div>`)
}
async function reels(){
  modal('reels','<p>…</p>')
  caseList=await Cases.list()
  if(dialogKey!=='reels')return
  const records=caseList.map((row,i)=>{
    const r=D.unpack(row.film)
    if(!r)return ''
    return btn('case:'+i,`<b>#${Cases.code(r)}</b><span>${word('trip'+r.scene)} · ${word(row.source)}<small>${r.n} ${word('cats')} · ${seconds(r.t)}</small></span>`,'play','record')
  })
  modal('reels',`<p>${word('handNote',null)}</p>${supports('ui.reviewContext')?key('share','share','share','red')+'<p>'+word('sendNote')+'</p>':''}<div class="files">${records.join('')}</div>`)
}
function jump(time){
  if(compare||routeView)showContact(false)
  playing=false;t=D.clamp(time,0,frameLimit())
  draw();update()
}
function play(){
  if(routeView){if(offset>=14)offset=-14}
  else if(compare){if(offset>=0)offset=-10}
  else if(t>=frameLimit())t=0
  playing=!playing;last=0;draw();update()
}
function missed(i){
  if(!p.rule)return word('nope')
  const mark=pins.get(i)
  for(let j=0;j<2;j++){
    const a=D.people(p,bots,p.events[j])[i],z=D.marks[p.goals[j]]
    if(Math.abs(a.x-z.x)>115||Math.abs(a.y-z.y+2)>89||a.pose!==D.poseAt[p.goals[j]])return word('missPhoto').replace('{id}',mark).replace('{n}',j+1)
  }
  const w=D.witness(p)
  const j=w.beats.findIndex(s=>!D.matches(D.people(p,bots,w.t+s.offset)[i],s.target))
  return j<0?word('beatWrong'):word('missBeat').replace('{id}',mark).replace('{n}',j+1).replace('{act}',beatName(w.beats[j]))
}
function pick(i){
  if(mode!=='hunt')return
  $('toast').hidden=true;playing=false;selected=selected===i?-1:i;checked=0
  if(selected>=0)labelCat(selected)
  follow=true;SFX.play('keytap',1.2);draw();update()
}
async function act(id){
  const [cmd,value]=id.split(':'),i=Number(value)
  SFX.wake()
  if(p.cover&&['hide','alarm','zoom','focus','aim','go'].includes(cmd))return
  switch(cmd){
    case 'pose':disguise(i);break
    case 'reach':disguise('reach');break
    case 'cycle':filmNo=(filmNo+1)%frames.length;detect(frames[filmNo]);break
    case 'passport':stamps();break
    case 'order':order(i);break
    case 'accept':shut();live(false,i,pref.level,true);break
    case 'journal':journal();break
    case 'another':shut();detect();break
    case 'basic':shut();detect(deal(pref.level,0,true));break
    case 'beat':freezeBeat(i);break
    case 'pin':if(routeView&&pins.has(i)&&selected!==i)pick(i);break
    case 'scene':if(dlg.open)shut();pref.scene=i;savePref();lobby();SFX.play(['cup','door','splash'][i]);break
    case 'size':pref.level=i;savePref();lobby();SFX.play('cup',1+i*.15);break
    case 'home':snapshot();shut();lobby();break
    case 'sneak':live();break
    case 'continue':live(true);break
    case 'hunt':detect();break
    case 'go':sign(i);break
    case 'focus':findMe();break
    case 'aim':if(mode==='sneak'&&!p.end)sign(p.goals[p.stage]);break
    case 'witness':
      if(mode!=='hunt'||!D.witness(p))return
      showContact(false,true);offset=-14;last=0;playing=!reduced();draw();update();break
    case 'board':
      if(compare){showContact(false);t=0;anchor=null;follow=true;play()}
      else {showContact(true);SFX.play('camera');draw();update()}
      break
    case 'zoom':zoom=!zoom;resize();draw();break
    case 'pause':pause();break
    case 'hide':
      p.buddy=null;flash=false;p.blend=!p.blend;p.path=[];playing=true;moveKeys.clear();SFX.play('cup');draw();update();break
    case 'alarm':
      if(action('alarm')?.disabled)return
      if(mode==='hunt'){
        if(compare||routeView)showContact(false)
        if(t>=frameLimit())t=0
        if(extra.length<2)extra.push(t)
      }else if(mode==='sneak'){
        if(!D.divert(p))return
        p.seen=false;p.exposed=false
      }
      flash=false;SFX.play('honk',1.19,.36);playing=true;draw();update();break
    case 'strike':
      if(mode!=='hunt'||selected<0||wrong.includes(selected)||!compare&&!routeView&&!excluded.has(selected))return
      if(excluded.has(selected))excluded.delete(selected);else excluded.add(selected)
      playing=false;SFX.play('keytap',.8);draw();update();break
    case 'guess':
      if(mode!=='hunt'||selected<0||wrong.includes(selected)||excluded.has(selected))return
      excluded.delete(selected)
      if(selected===p.actor)return finish('found')
      wrong.push(selected);selected=-1;draw();update()
      if(wrong.length===3)return finish('lost')
      SFX.play('boing',.91);notice(missed(wrong.at(-1)));break
    case 'play':play();break
    case 'back':jump(t-30);break
    case 'time':anchor=D.marks[p.goals[i]];follow=true;jump(p.events[i]);break
    case 'rate':speed=speed===1?1.5:speed===1.5?.5:1;set(action('rate'),speed+'×');break
    case 'reveal':shut();viewTrail();break
    case 'retry':{
      if(inline||!['sneak','reveal'].includes(mode)||!['caught','timeout'].includes(p.end))return
      const fresh=D.start(p.seed,p.level,p.scene)
      if(p.side)fresh.side=1
      shut();initRound(fresh,'sneak');SFX.play('meow',1.3);break
    }
    case 'again':shut();if(p.script||mode==='hunt')detect(null,p.level,p.scene);else live(false,p.scene,p.level,!!p.side);break
    case 'pass':hand();break
    case 'begin':shut();detect(p);break
    case 'reels':snapshot();return reels()
    case 'case':snapshot();shut();detect(D.unpack(caseList[i].film));break
    case 'share':
      try{if((await cove.ui.reviewContext())?.ok)return}catch{}
      notice(word('error'));break
    case 'help':help();break
    case 'prefs':settings();break
    case 'lang':pref.lang=i;savePref();render();settings();action(id).focus();break
    case 'sound':pref.vol=pref.vol?0:65;SFX.set(pref.vol);SFX.wake();SFX.play('cup');savePref();head();action('sound').focus();break
    case 'resume':case 'close':dismiss();break
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-a]')
  if(b&&!b.disabled){
    const cmd=b.dataset.a
    act(cmd).catch(()=>notice(word('fail')))
    // Pointer movement hands the keyboard back to the diner. Tab/Enter
    // navigation keeps native button focus and Space activation.
    if(e.detail&&mode==='sneak'&&(cmd.startsWith('go:')||['aim','alarm','hide','zoom','focus'].includes(cmd)))screen.focus({preventScroll:true})
  }
})
dlg.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
document.addEventListener('input',e=>{
  const {id,value,checked}=e.target
  if(id==='seek'){
    if(compare||routeView){playing=false;offset=Number(value);draw();update()}
    else jump(+value)
  }
  if(id==='vol'){pref.vol=+value;set($('level'),value+'%');SFX.set(pref.vol)}
  if(id==='less'){pref.reduce=checked;document.body.classList.toggle('less',reduced());savePref()}
})
document.addEventListener('change',e=>{
  if(e.target.id==='vol'){savePref();head();SFX.wake();SFX.play('cup')}
})
let pointer
screen.onpointerdown=e=>{
  if(!ready||p.cover||e.button!==0)return
  SFX.wake();screen.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,left:cam.x,top:cam.y,id:e.pointerId}
}
screen.onpointermove=e=>{
  if(pointer?.id!==e.pointerId)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  if(!pointer.drag&&Math.hypot(dx,dy)<6)return
  pointer.drag=true;if(compare||routeView)return
  follow=false;anchor=null
  cam.x=D.clamp(pointer.left-dx*cam.w/screen.clientWidth,0,D.W-cam.w)
  cam.y=D.clamp(pointer.top-dy*cam.h/screen.clientHeight,0,D.H-cam.h)
  draw()
}
screen.onpointercancel=()=>{pointer=null}
screen.onpointerup=e=>{
  if(pointer?.id!==e.pointerId)return
  const drag=pointer.drag;pointer=null
  if(drag)return
  if(compare){inspectPhoto(e);return}
  const rect=screen.getBoundingClientRect()
  const x=cam.x+(e.clientX-rect.left)*cam.w/rect.width,y=cam.y+(e.clientY-rect.top)*cam.h/rect.height
  if(mode==='sneak'){
    if(spotlight()&&Math.hypot(x-actors[p.actor].x,y-actors[p.actor].y+37)<Paint.radius(screen,cam)*cam.w/rect.width){findMe();return}
    const friend=company(actors).find(a=>Math.hypot(x-a.x,(y-a.y+28)*.72)<38)
    if(friend){join(friend);return}
    if(!p.end&&(D.dist(D.pt(x,y),destination())<47||D.signal(p)&&D.dist(D.pt(x,y),D.relay)<86)){go(destination());return}
    const target=D.marks.findIndex((m,i)=>Math.abs(x-m.x)<91&&Math.abs(y-(i<3?72:612))<38)
    if(target>=0)sign(target)
    else go(D.pt(x,y))
  }else{
    const hit=actors.map(a=>[Math.hypot(x-a.x,(y-a.y+38)*.75),a.i]).sort((a,b)=>a[0]-b[0])[0]
    if(hit?.[0]<40&&mode==='hunt')pick(hit[1])
    else if(mode==='home'){SFX.play('meow',.82+(hit[1]%9)*.09);notice(word('start'))}
    else play()
  }
}
const arrows={a:'left',arrowleft:'left',d:'right',arrowright:'right',w:'up',arrowup:'up',s:'down',arrowdown:'down'}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&dlg.open){
    e.preventDefault();e.stopPropagation();if(!e.repeat)dismiss()
    return
  }
  if(!ready||dlg.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input')&&!(routeView&&p.rule&&/^[123]$/.test(e.key)))return
  const k=e.key.toLowerCase(),d=arrows[k]
  SFX.wake()
  if(k==='escape'){e.preventDefault();e.stopPropagation();if(e.repeat)return;if(mode==='sneak')pause();else if(compare||routeView){playing=false;update()}else if(mode==='hunt'||mode==='reveal')jump(t);return}
  if(mode==='home')return
  if(p.cover){
    if(/^[123]$/.test(k)||k===' '&&(!e.target.closest('button')||e.target.closest('#tray'))){
      e.preventDefault()
      if(!e.repeat)disguise(k===' '?'reach':p.cover.cards[Number(k)-1])
    }
    return
  }
  if(d||k===' '&&!e.target.closest('button'))e.preventDefault()
  if(mode==='sneak'&&k==='c'&&!e.repeat){join(company(actors)[0]);return}
  if(mode==='sneak'&&d){flash=false;moveKeys.add(d);playing=true;follow=true;return}
  if(routeView&&p.rule&&/^[123]$/.test(k)){e.preventDefault();freezeBeat(Number(k)-1);return}
  if((compare||routeView)&&d){
    const order=routeView?actors.filter(a=>Math.abs(a.x-600)<175).sort((a,b)=>a.y-b.y).map(a=>a.i):
      [...new Set(photos.flatMap((s,j)=>{
        const z=D.marks[p.goals[j]]
        const outside=a=>Math.abs(a.x-z.x)>115||Math.abs(a.y-z.y+2)>89
        return s.visible.slice().sort((a,b)=>Number(outside(a))-Number(outside(b))||a.x-b.x).map(a=>a.i)
      }))]
    if(order.length){
      const step=d==='left'||d==='up'?-1:1
      const i=order.indexOf(selected)
      const next=i<0?step>0?0:order.length-1:(i+step+order.length)%order.length
      pick(order[next])
    }
    return
  }
  if(mode!=='sneak'&&d){
    if(d==='left'||d==='right')jump(t+(d==='left'?-1:1))
    else if(mode==='hunt')pick((selected+(d==='up'?-1:1)+p.n)%p.n)
    return
  }
  if(e.repeat)return
  if(k===' '&&!e.target.closest('button'))act(mode==='sneak'?'hide':'play')
  if(k==='f'&&mode!=='reveal'&&!compare&&!routeView)act('alarm')
})
document.addEventListener('keyup',e=>moveKeys.delete(arrows[e.key.toLowerCase()]))
function quiet(){
  SFX.stop();moveKeys.clear()
  if(!ready||dlg.open||!playing||mode==='home')return
  if(mode==='sneak')pause()
  else{playing=false;update()}
}
window.addEventListener('blur',quiet)
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()})
window.addEventListener('pagehide',snapshot)
async function init(){
  $('toast').hidden=true
  await cove.ready
  const ctx=cove.ui.getContext()
  inline=ctx.surface==='inline';document.body.classList.toggle('inline',inline)
  if(inline){
    frames=(ctx.snapshot?.items||[]).map(Cases.restore).filter(Boolean)
    if(!frames.length){$('app').textContent=word('old');return}
    detect(frames[0])
    if(supports('ui.setInlineHeight')){
      let height
      new ResizeObserver(()=>{const h=Math.ceil($('app').getBoundingClientRect().height);if(h!==height)cove.ui.setInlineHeight(height=h).catch(()=>{})}).observe($('app'))
    }
  }else{
    Object.assign(pref,await Cases.init())
    draft=await Cases.get('draft')
    cove.actions?.register?.('cats.cases',()=>Cases.review(word))
    lobby()
  }
  SFX.set(pref.vol)
  ready=true
  new ResizeObserver(()=>{resize();draw()}).observe(screen)
  requestAnimationFrame(loop)
}
init().catch(()=>{$('app').textContent=word('fail')})
})()
