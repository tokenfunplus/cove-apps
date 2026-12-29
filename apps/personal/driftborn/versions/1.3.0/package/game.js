'use strict';
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
const hud=$('#hud'),ocean=$('#ocean'),layer=$('#layer'),notify=$('#toast'),fault=$('#fault');
const icons={
 jewel:'M3 11 12 2l9 9-9 11-9-11Z M8 11l4-5 4 5-4 6-4-6Z M2 11h6m8 0h6',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20 M12 2C6.5 7 6.5 17 12 22 M12 2c5.5 5 5.5 15 0 20',
 chart:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
 tick:'M4 13l5 5L20 6',orbit:'M21 12a9 9 0 1 1-9-9 M16 6l3-4 1 4 3 1-4 2-2 3-1-4-4-1z',
 zoom:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M7 10.5h7M10.5 7v7',wide:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0 M7 10.5h7',
 mark:'M20 4C8-1 2 9 3 15s11 9 16 3C23 12 19 6 14 6S6 10 8 14s7 3 7 0 M18 3l2 1-1-2 M13 9l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z',
 sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
 gear:'M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10 M10 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14 M5 9l4 1m-4 3 4 1M15 10l4-1m-4 5 4-1',
 arrow:'M4 12h16m-6-6 6 6-6 6',next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',
 close:'M5 5l14 14M5 19 19 5',pause:'M8 5v14M16 5v14',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 2.85L12 13v1.2M12 17v.1',
 dash:'m3 11 18-7-7 17-2.5-8z M8 16l-5 5m11-9 6-7',
 pulse:'M14.6 12a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0M7 7q-4 5 0 10m10-10q4 5 0 10M4 4q-6 8 0 16M20 4q6 8 0 16',
 flag:'M5 21V4q3-2 7 0t8 0v10q-4 2-8 0t-7 0',
 daily:'M3 8q4-4 9 0t9 0M3 13q4-4 9 0t9 0M3 18q4-4 9 0t9 0',
 shuffle:'M3 11a9 9 0 0 1 16-5l2 3V4m0 5h-5M21 13A9 9 0 0 1 5 18l-2-3v5m0-5h5',star:'M12 2l2.7 7.3L22 12l-7.3 2.7L12 22l-2.7-7.3L2 12l7.3-2.7Z'
};
const glyph=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const day=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const clock=sec=>[Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,'0')).join(':');
// Keep the original language indices stable in saved dives.
const languages=[
 {tag:'zh-Hans',name:'简体中文'}, {tag:'en',name:'English'},
 {tag:'ja',name:'日本語'}, {tag:'ko',name:'한국어'}
];
function deviceLanguage(){
 const code=(navigator.language||'en').split(/[-_]/)[0].toLowerCase()
 const index=languages.findIndex(({tag})=>tag.split('-')[0]===code)
 return index<0?1:index
}
const alt=(row,i=db.lang)=>row?.[i]??row?.[1];
const txt=k=>alt(Lex[k])??k;
const species=k=>Species[k]||Bestiary[k];
const nameOf=k=>alt(species(k).name);
const zoneName=n=>txt('zone'+Math.min(3,n));
const stage=n=>['第 '+n+' 阶','Stage '+n,'第'+n+'段階',n+'단계'][db.lang];
const roman=['I','II','III','IV'];
const scores=languages.map(({tag})=>new Intl.NumberFormat(tag));
const num=v=>scores[db.lang].format(Math.floor(v));
const bookSize=()=>Object.keys(db.found).length;
const baseLang=deviceLanguage();
const touchDevice=matchMedia('(pointer:coarse)').matches;
let db={sanctuaries:{},companion:0,runs:{},noGhost:false,visits:{},hide:false,close:false,lang:baseLang,autoLang:true,sound:true,music:1,eco:matchMedia('(prefers-reduced-motion: reduce)').matches,best:0,found:{},kills:{},daily:{date:0,best:0},lineage:0,save:null,record:0};
let game=null,screen='loading',selected=1,bookPage=0,rev=0,writes=Promise.resolve(),readied=false,offline=false,stale=false;
let lastStore=0,anim=0,lastMix=0,frames=0,lastFrame=0,lastPortrait=0,until=0,comboLast=0;
const keys=new Set(),input={x:0,y:0,dash:false,pulse:false};
let stick=null,pointer=null,usingTouch=touchDevice,skillData=[],hudAge=0;
const genes=Sea.lineages,locks=[0,12,36,68];
const guideSize=140,pageCount=guideSize/20;
const unlocked=i=>i===4?Tides.completed(db.runs)===4:locks[i]<=bookSize();

const btn=(id,label,cls='quiet',a='')=>'<button class="'+cls+'" data-act="'+id+'" '+a+'>'+label+'</button>';
const circle=(id,icon,label)=>btn(id,glyph(icon),'circle','aria-label="'+label+'" title="'+label+'"');
const cv=(k,extra='',cls='')=>'<canvas class="'+cls+'" data-art="'+k+'" '+extra+' aria-hidden="true"></canvas>';
const tag=()=>' <div class="over">D R I F T B O R N</div>';
function say(t,len=2){notify.textContent=t;notify.classList.add('shown');until=performance.now()+len*1000}
function status(text){fault.textContent=text;fault.hidden=!text}
function remember(){
 if(!readied||stale||offline)return;
 if(game?.mode==='story'){db.save=game;db.best=Math.max(db.best,game.score)}
 const data=JSON.stringify(db);
 writes=writes.then(async()=>{
  if(stale||offline)return;
  if(!await Profile.write(rev,data)){stale=true;status(txt('changed'));if(screen==='play')pause();return}
  rev++;status('')
 }).catch(()=>status(txt('saving')))
}
async function boot(){
 try{
  const r=await Profile.load();
  if(r){
   rev=r.rev;
   const saved=JSON.parse(r.body);
   Object.assign(db,saved);
   if(saved.music===undefined&&!db.sound)db.music=0;
   const valid=Number.isInteger(saved.lang)&&saved.lang>=0&&saved.lang<languages.length;
   db.autoLang=saved.autoLang===true||!valid;
   db.lang=db.autoLang?deviceLanguage():saved.lang;
  }
  if(db.save)Voyage.init(db.save);
  readied=true;
  Profile.observe(async ctx=>{
   if(ctx?.phone&&ctx.connected===false){offline=true;if(screen==='play')pause();status(txt('offline'))}
   else if(offline){
    try{if(await Profile.revision()!==rev){stale=true;status(txt('changed'));return}offline=false;status('');remember()
    }catch{status(txt('offline'))}
   }
  })
 }catch{status(txt('saving'))}
 if(!db.sound)Sonar.enable(false)
 if(db.daily.date!==day())db.daily={date:day(),best:0};
 home()
}
function clearControls(){
 keys.clear();pointer=null;stick=null;Vision.stick(null);input.x=input.y=0;input.dash=input.pulse=false
}
function show(id,html){
 screen=id;notify.classList.remove('shown');document.documentElement.lang=languages[db.lang].tag;document.title=txt('title');
 document.body.classList.toggle('saver',db.eco);hud.hidden=id!=='play';layer.innerHTML=html;
 clearControls();lastPortrait=0;
 drawThumbs(true);Sonar.mix(game?.region||0,0,0,id!=='play');
}
function home(){
 game=null;
 const has=db.save!==null;
 show('home','<div id="start"><div class="toolbar"><div class="brand">'+glyph('mark')+'DRIFTBORN</div><nav>'+
 circle('languages','globe',txt('language'))+circle('help','help',txt('help'))+circle('audio',db.sound||db.music?'sound':'mute',txt('audioAll'))+circle('settings','gear',txt('settings'))+
 '</nav></div><div class="titleblock"><div class="eyebrow">'+txt('pelagic')+' &nbsp; / &nbsp; 04</div><h1>'+txt('title')+'</h1><p>'+txt('tagline')+'</p><div class="row">'+
 btn('begin',txt(has?'resume':'start')+glyph('arrow'),'primary')+btn('book',glyph('book')+txt('book'),'ghost')+
 '</div>'+(has?btn('reset',txt('new')+' &nbsp; · &nbsp; '+zoneName(db.save.zone)+' &nbsp; '+stage(Math.min(12,db.save.stage+1)),'smalllink'):'')+
 '</div><footer>'+btn('lineage',cv(0,'data-form="'+db.lineage+'"')+'<span><small>'+txt('origin')+'</small><b>'+formLabel(db.lineage)+'</b></span>'+glyph('next'),'origin')+
 btn('chart',glyph('chart')+'<span><small>'+totalVisits()+' / 12</small><b>'+txt('chart')+'</b></span>','chartEntry')+btn('havens',glyph('jewel')+'<span><small>'+Shoal.count(db)+' / 4</small><b>'+txt('havens')+'</b></span>','chartEntry havenEntry')+btn('runs',glyph('flag')+'<span><small>'+Tides.completed(db.runs)+' / 4</small><b>'+txt('runs')+'</b></span>','chartEntry raceEntry')+btn('daily','<span><small>'+txt('best')+' &nbsp; '+num(db.best)+'</small><b>'+txt('daily')+'</b></span>'+glyph('daily'),'record')+'</footer></div>')
}
function panel(id,h,body,cls='',back='back'){
 show(id,'<section class="panel"><div class="box '+cls+'" role="dialog" aria-labelledby="sheet-title">'+tag()+'<div class="line"><h2 id="sheet-title">'+h+'</h2>'+circle(back,'close',txt('back'))+'</div>'+body+'</div></section>')
}
function languageChoices(){
 const choice=(id,label,tag,selected)=>btn('lang-'+id,label+(selected?glyph('tick'):''),selected?'on':'','lang="'+tag+'" aria-pressed="'+selected+'"');
 return '<div class="languages" role="group" aria-label="'+txt('language')+'">'+
  languages.map(({name,tag},i)=>choice(i,name,tag,!db.autoLang&&db.lang===i)).join('')+
  choice('auto',txt('device')+' · '+languages[deviceLanguage()].name,languages[db.lang].tag,db.autoLang)+'</div>'
}
function openLanguages(){
 panel('languages',txt('language'),languageChoices())
}
function chooseLanguage(value){
 const auto=value==='auto', index=auto?deviceLanguage():Number(value)
 if(!Number.isInteger(index)||index<0||index>=languages.length)return
 const fromHome=screen==='languages'
 db.autoLang=auto;db.lang=index
 if(stale||offline||!fault.hidden)status(txt(stale?'changed':offline?'offline':'saving'))
 remember()
 if(fromHome){home();$('[data-act="languages"]').focus({preventScroll:true})}
 else{options();$('.languages [aria-pressed="true"]').focus({preventScroll:true})}
}
function options(){
 const seg=(id,arr,index)=>'<div class="segment">'+arr.map((w,i)=>btn(id+'-'+i,w,i===index?'on':'','aria-pressed="'+(i===index)+'"')).join('')+'</div>';
 panel('settings',txt('settings'),'<div class="setting">'+txt('language')+languageChoices()+'</div><div class="setting">'+txt('sound')+seg('sound',[txt('off'),txt('on')],+db.sound)+'</div><div class="setting">'+txt('music')+seg('music',[txt('off'),txt('quietMusic'),txt('on')],db.music)+'</div><div class="setting">'+txt('quality')+seg('quality',[txt('high'),txt('low')],+db.eco)+'</div><div class="choice">'+btn('back',txt('back'),'primary')+'</div>')
}
function guide(){
 panel('help',txt('help'),[['arrow','moves'],['star','prey'],['dash','dashInfo'],['pulse','pulseInfo'],['chart','navTip'],['zoom','mapKey'],['jewel','gateTip'],['star','rescueTip'],['orbit','benthosTip'],['daily','bossTip'],['pulse','parryTip']].map(([a,k])=>'<div class="tip">'+glyph(a)+'<p>'+txt(k)+'</p></div>').join('')+'<div class="choice">'+btn('back',txt('back'),'primary')+'</div>')
}
function formLabel(i){return i?txt(genes[i]):nameOf(0)}
function lineages(){
 panel('lineage',txt('origin'),'<p>'+txt('memory')+' · '+bookSize()+' / '+guideSize+'</p>'+genes.map((_,i)=>{
  const ok=unlocked(i),n=locks[i];
  return btn('form-'+i,cv(0,'data-form="'+i+'"')+'<span><b>'+formLabel(i)+(i===db.lineage?' ✓':'')+'</b><small>'+(ok?i?txt('d'+genes[i]):txt('base'):i===4?txt('unlockPulse'):txt('found')+' '+n+' / '+guideSize)+'</small></span>','origin form',ok?'':'disabled')
 }).join(''))
}
function guidebook(k){
 if(k)selected=k;else selected=db.recent||Math.max(1,+Object.keys(db.found).at(-1)||1)
 bookPage=Math.floor((selected-1)/20);catalog()
}
// The observation tank runs on its own clock. Paused dives stay frozen.
let tank=null,portraitTime=0;
function chases(id){return ['ambush','lance','flank','pack','intercept','circle'].includes(Instinct.profile(id).style)}
function observe(id){
 if(!db.found[id])return;
 const found=Object.keys(db.found).map(Number),i=found.indexOf(id),food=txt(chases(id)?'chase':'feed');
 selected=id;bookPage=Math.floor((id-1)/20);
 tank={time:0,last:performance.now(),slow:!!tank?.slow,stroke:0,feed:-5,lag:0};
 const side=(dir,index)=>found.length>1?circle('inspect-'+found[(index+found.length)%found.length],dir,txt(dir)):'';
 show('study','<section class="panel"><div class="box study"><div class="line"><div><div class="over">Nº '+String(id).padStart(3,'0')+' &nbsp; / &nbsp; '+txt('book')+'</div><h2>'+nameOf(id)+'</h2></div>'+circle('catalog','close',txt('book'))+'</div>'+
 '<button class="scope" data-act="feed" aria-label="'+food+'"><canvas id="lens"></canvas></button>'+
 '<div class="line">'+side('prev',i-1)+'<div class="inline">'+btn('slow',tank.slow?'0.35×':'1×','mini','aria-label="'+txt('slower')+'" aria-pressed="'+tank.slow+'"')+btn('feed',glyph('star')+food,'mini')+'</div>'+side('next',i+1)+'</div></div></section>')
}
function study(now){
 const el=$('#lens'),v=tank,w=el.clientWidth,h=el.clientHeight,d=Math.min(2,devicePixelRatio);
 if(!w||!h)return;
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 const c=el.getContext('2d'),dt=Math.max(0,Math.min(.085,(now-v.last)*.001))*(v.slow?.35:1);
 v.last=now;v.time+=dt;
 const prof=Instinct.profile(selected),t=v.time,m=t-v.feed,f=m<1.46?Math.sin(Math.PI*(m/1.46))**2:0;
 const hunter=chases(selected);
 if(v.chomp===false&&m>.72){v.chomp=true;if(db.sound)Sonar.play(hunter?'bite':'eat',.53)}
 const ease=k=>Math.min(1,Math.max(0,k))**2*(3-2*Math.min(1,Math.max(0,k)));
 const prep=ease(m/.31)-ease((m-.30)/.26);
 const lunge=ease((m-.32)/.37)-ease((m-.73)/.94);
 const r=Math.min(w*.146,h*.205),cx=w*.514+r*(.135*Math.sin(t*1.39)+(hunter?lunge-.18*prep:.78*f)),cy=h*.5+r*(.16*Math.sin(t*1.67)+prep*.11);
 const heading=.14*Math.cos(t*1.67)-.09*f;
 const bite=m>.49&&m<1.09?Math.sin((m-.49)/.60*Math.PI):0;
 const attack=m<.81?Math.max(0,Math.sin(m*Math.PI/.81)):0,turn=.26*Math.cos(t*1.67)*prof.turn-f*.52;
 v.stroke+=dt*((3.3+selected%5*.38)*prof.cadence+attack*6.1);
 v.lag+=(turn-v.lag)*dt*6;
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 for(let i=0;i<52;i++){
  const q=(i*.618+t*(.019+i%5*.006))%1,a=1.6*i;
  c.globalAlpha=.28+.2*Math.cos(t*1.77+i);
  c.fillStyle=i%5?'#76ffe5':'#ffdc7c';c.beginPath();c.arc(w*(.5+.49*Math.sin(a))+8*Math.sin(q*5),h*(1-q),.6+.42*(i%4),0,Math.PI*2);c.fill()
 }
 c.globalAlpha=1;
 if(hunter&&m>=0&&m<.98){
  const u=ease((m-.46)/.48),a=Math.sin(3.25*m),panic=Math.sin(5.3*m);
  const dx=(w*.514+r*(2.38-.49*a+.22*m))*(1-u)+(cx+.69*r*Math.cos(heading))*u;
  const dy=(cy+r*(.48*panic-.37))*(1-u)+(cy+.69*r*Math.sin(heading))*u;
  c.save();c.globalAlpha=Math.min(1,10*m,8*(.98-m));c.translate(dx,dy);c.rotate(Math.PI+.36*a-2.38*ease((m-.29)/.27));
  c.scale(1+.06*panic,1-.52*u);
  const k=[2,3,1,20,22][selected%5];
  Vision.beast(c,k,r*.328*(1-.91*u),t,{phase:m*10.24,turn:panic*.79,bite:0,speed:.82,lag:a,seed:4,detail:true});c.restore()
  if(m>.41){
   const a=Math.sin(Math.min(1,(m-.41)/.57)*Math.PI);
   c.save();c.translate(cx,cy);c.rotate(heading);
   for(const side of [-1,1])for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(.88*r,r*side*.08);c.quadraticCurveTo(1.25*r,r*side*.16, (1.17+.5*a)*r,side*r*(.35+.14*j));
    c.strokeStyle='rgba(189,255,250,'+a*(.4-j*.091)+')';c.lineWidth=r*.013;c.stroke()
   }
   c.restore()
  }
 }else if(!hunter&&m>=0&&m<.84){
  const dx=r*(2.91-1.21*m/.84);
  c.save();c.translate(w*.536+dx,cy-5*Math.sin(m*9));c.globalAlpha=Math.min(1,(.84-m)*4);
  const light=c.createRadialGradient(0,0,0,0,0,r*.46);
  light.addColorStop(0,'#ffffff');light.addColorStop(.2,'#ffce59');light.addColorStop(1,'#ffc54100');
  c.fillStyle=light;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 c.save();c.translate(cx,cy);c.rotate(heading);if(hunter)c.scale(1-.105*prep+.108*lunge,1+.117*prep-.091*lunge);
 Vision.beast(c,selected,r,t,{speed:.37+attack*.62,turn,lag:v.lag,phase:v.stroke,seed:1.5*selected,bite,detail:true,aim:Math.sin(t*1.63)*.71*(1-attack),charge:prep,lunge:hunter?lunge:attack,gulp:m>.73&&m<1.33?(m-.73)/.60:0});c.restore()
}

function catalog(){
 const id=selected,known=!!db.found[id],p=bookPage*20;
 const note=alt(Instinct.note(id))
 panel('book',txt('book')+' <small class="dim">'+bookSize()+' / '+guideSize+'</small>','<div class="atlas"><div class="detail">'+
 '<div class="over">Nº '+String(id).padStart(3,'0')+' &nbsp; '+(id>120?txt('haven'+Sea.regionOf(id)):id>100?txt('inlet'+Sea.regionOf(id)):zoneName(Sea.regionOf(id)))+'</div>'+
 (known?btn('inspect-'+id,cv(id,'data-view="large"')+'<small>'+txt('observe')+glyph('next')+'</small>','inspect'):cv(id,'data-view="large"','unknown'))+'<h3>'+(known?nameOf(id):txt('unseen'))+'</h3><small class="gold">'+(id>120?Refuge.bookInfo(id):txt('caught')+' &nbsp; '+(db.kills[id]||0))+'</small><p>'+(known?note:txt('unknown'))+'</p>'+Refuge.invitation(id)+'</div><div><div class="atlas-list">'+
 Array.from({length:20},(_,i)=>i+1+p).map(n=>btn('fish-'+n,cv(n,'data-static="1"')+'<span>'+String(n).padStart(3,'0')+'</span>','slot '+(db.found[n]?'':'missing ')+(n===selected?'on':''),'aria-label="'+(db.found[n]?nameOf(n):txt('unseen')+' '+n)+'"')).join('')+
 '</div><div class="pager">'+circle('page-prev','prev',txt('prev'))+'<span class="dim">'+(bookPage+1)+' / '+pageCount+'</span>'+circle('page-next','next',txt('next'))+'</div></div></div>','big')
}
function finishView(){
 const s=game,id=s.cleared?'clear':s.expired?'expired':'lost',daily=s.mode==='daily'
 let info=s.cleared?txt('infiniteTip'):s.expired?txt('today')+' · '+num(db.daily.best):txt('hit')+' · '+(s.why>0?nameOf(s.why):txt('cloud'))
 let options=s.cleared&& !daily?btn('infinite',txt('infinite')+glyph('arrow'),'primary'):!s.revived&&!daily?btn('revive',txt('revive'),'primary'):''
 show('end','<section class="panel"><div class="box">'+tag()+'<h2>'+txt(id)+'</h2><p>'+info+'</p>'+runStats(s)+'<div class="choice">'+options+btn('restart',txt('again'),options?'quiet':'primary')+btn('done',txt('done'),'smalllink')+'</div></div></section>')
}
function runStats(s){
 return [[txt('score'),num(s.score)],[txt('time'),clock(s.age)],[txt('eaten'),s.kills],[txt('highChain'),'× '+s.best],[txt('surveys'),(s.voyage?.earned.length||0)+' / 12'],...(s.mode==='story'?[[txt('rescues'),(s.voyage?.rescues||0)+' / 4']]:[])].map(([a,b])=>'<div class="stat"><span class="dim">'+a+'</span><strong>'+b+'</strong></div>').join('')
}
function pause(){
 if(!game||screen!=='play')return;
 const g=game;
 if(g.shrine){if(!g.cleared)Refuge.paused();else Refuge.result();return}
 if(g.race){Regatta.paused();return}
 let list=Sea.genes.filter(k=>g.genes[k]).map(k=>txt(k)+' '+g.genes[k]).join(' · ');
 list=[...g.voyage.mods.map(k=>alt(Mods[k][0])),list].filter(Boolean).join(' · ');
 panel('pause',txt('paused'),'<p>'+zoneName(g.zone)+' &nbsp; / &nbsp; '+stage(g.stage+1)+'</p>'+runStats(g)+(g.mode==='story'?Refuge.storyRow():'')+(list?'<p class="em">'+list+'</p>':'')+
 '<div class="choice">'+btn('resume',txt('resume')+glyph('arrow'),'primary')+'<div class="inline">'+circle('chart','chart',txt('chart'))+circle('book','book',txt('book'))+circle('help','help',txt('help'))+circle('settings','gear',txt('settings'))+
 btn(g.mode==='story'?'quit':'end-daily',txt(g.mode==='story'?'quit':'dailyEnd'),'mini')+'</div></div>','','resume');
 remember()
}
function draft(){
 const g=game;
 show('evolve','<section class="panel"><div class="box flat"><div class="over">'+zoneName(g.zone)+' &nbsp; / &nbsp; '+stage(g.stage+1)+'</div><h2>'+txt('evolve')+'</h2><p>'+txt('evolveTip')+'</p><div class="cards">'+
 g.offers.map((k,i)=>btn('gene-'+k,cv(0,'data-gene="'+k+'"')+'<div class="over">DNA &nbsp; '+['I','II','III'][g.genes[k]]+'</div><b>'+txt(k)+'</b><small>'+txt('d'+k)+'</small>'+pairHint(g,k)+'<i>'+(i+1)+'</i>','pick')).join('')+
 '</div><div class="line">'+(g.reroll?btn('reroll',glyph('shuffle')+txt('shuffle')+(g.reroll>1?' × '+g.reroll:''),'quiet'):'')+(g.mode==='story'?btn('quit',txt('quit'),'smalllink'):'')+'</div></div></section>')
}
function askReset(){
 panel('reset',txt('reset'),'<p>'+txt('resetTip')+'</p><div class="choice">'+btn('restart',txt('new'),'primary')+btn('back',txt('cancel'))+'</div>')
}
function daily(){
 if(db.daily.date!==day())db.daily={date:day(),best:0};
 panel('daily',txt('daily'),'<p>'+txt('dailyTip')+'</p><div class="stat">'+txt('today')+'<b>'+num(db.daily.best)+'</b></div><div class="choice">'+btn('daily-run',txt('start')+' &nbsp; 03:00 '+glyph('arrow'),'primary')+'</div>')
}
function back(){
 if(screen==='sanctum'||screen==='blessing'){Refuge.exit();return}
 if(screen==='result'){Regatta.menu();return}
 if(screen==='study'){catalog();return}
 if(screen==='chart'){closeChart();return}
 if(screen==='links'){openChart(chartZone);return}
 if(game?.shrine){if(game.cleared)Refuge.result();else Refuge.paused();return}
 if(game){if(game.dead||game.cleared)finishView();else if(game.voyage?.choice)bond();else if(game.offers.length)draft();else{screen='play';pause()}}else home()
}
function play(){
 if(stale||offline)return
 const s=game;
 if(s.race)s.race.hideGhost=db.noGhost;
 else if(!s.shrine){Voyage.init(s);Refuge.prepare(s,0)}
 if(s.voyage?.choice){bond();return}
 if(s.dead||s.cleared){finishView();return}
 if(s.offers.length){draft();return}
 show('play','');hud.classList.toggle('racing',!!(s.race||s.shrine));hud.classList.toggle('sanctuary',!!s.shrine);$('#portal').hidden=true;
 $('#streak').textContent='';$('#rec').classList.remove('upperHint');$('#callout').classList.remove('ahead');$('#bearing').hidden=true;
 $('#orb').innerHTML=cv(0);
 $('#actions').innerHTML=s.shrine?circle('pause','pause',txt('pause')):circle('zoom',db.close?'wide':'zoom',txt('zoom'))+(s.race?'':circle('chart','chart',txt('chart'))+circle('book','book',txt('book')))+circle('pause','pause',txt('pause'));
 $('#bearing').setAttribute('aria-label',txt('chart'));
 $('#moves').innerHTML=['pulse','dash'].map((k,i)=>btn(k,glyph(k)+'<sub>'+(i?'SPACE':'E')+'</sub><b></b>','skill','aria-label="'+txt(k)+'"')).join('');
 skillData=$$('.skill');lastFrame=0;hudAge=-1;drawThumbs(true);updateHud()
}
function start(mode,resume=false){
 if(stale||offline)return
 const seed=mode==='daily'?(day()*982451653)>>>0:Math.floor(Math.random()*4294967295)
 game=resume?db.save:Sea.create(seed,mode,mode==='daily'?0:db.lineage);
 if(mode==='story')db.save=game;
 lastStore=game.age;comboLast=0;Vision.reset(game);play();remember()
}
function event(name,e,value){
 const s=game,p=s.p;
 Shoal.aid(s,name,e);
 if(name==='benthos'){Sonar.play(value===1||value===2?'shield':'discover',.7);return}
 if(name==='rescueStart'){notify.classList.remove('shown');Sonar.play('discover',.6);return}
 if(name==='rescue'){Vision.fx('adapt',e,value,s);Sonar.play('shield',.9);say(txt('rescued')+' · +'+num(value));remember();return}
 if(name==='parry'){say(txt('parried')+(value?' · +'+value:''),1.25);Sonar.play('shield',.9);return}
 Vision.fx(name,e,value,s);progress(name,e,value)
 if(name==='discover'){if(!db.found[e.k]){db.found[e.k]=true;db.recent=e.k;if(locks.includes(bookSize()))say(txt('origin')+' · '+formLabel(locks.indexOf(bookSize())))}return}
 if(name==='bite'){db.found[e.k]=true;db.kills[e.k]=(db.kills[e.k]||0)+1}
 if(name==='bloom')say(txt('bloom'),1.9);
 if(name==='boss')say(txt('bossTip'),3.4);
 if(name==='open')say(txt('open'),1.8)
 if(name==='evolve'||name==='death'||name==='clear'||name==='time'){
  if(s.mode==='story')db.best=Math.max(db.best,s.score);else db.daily.best=Math.max(db.daily.best,s.score)
 }
 if(!['hunt','graze','flicker','time','open','bloom'].includes(name))Sonar.play(name,Math.min(1,(e.r||0)/p.r))
}
function action(key){
 if(!key)return;
 Music.gesture(db.music);
 const [a,b]=key.split('-');
 if(a==='dash'||a==='pulse'){if(screen==='play')input[a]=true;return}
 if(db.sound){Sonar.start();Sonar.play('click')}
 switch(a){
 case 'havens':Refuge.menu();break;
 case 'haven':Refuge.details(+b);break;
 case 'enter':Refuge.enter();break;
 case 'depart':Refuge.start(b==='night');break;
 case 'replay':Refuge.start(game.shrine.night);break;
 case 'leave':Refuge.exit();break;
 case 'buddy':Refuge.select(+b);break;
 case 'zoom':if(game?.shrine)break;db.close=!db.close;$('#actions [data-act="zoom"]').innerHTML=glyph(db.close?'wide':'zoom');remember();break;
 case 'runs':Regatta.menu();break;
 case 'run':Regatta.start(+b);break;
 case 'ghost':db.noGhost=!db.noGhost;remember();if(game?.race)Regatta.paused();else Regatta.menu();break;
 case 'chart':openChart();break;
 case 'region':openChart(+b);break;
 case 'combos':showPairs();break;
 case 'hide':db.hide=!db.hide;remember();openChart(chartZone);break;
 case 'track':route(game||db.save,+b);break;
 case 'chartback':closeChart();break;
 case 'pairback':openChart(chartZone);break;
 case 'bond':if(screen==='bond'&&Voyage.pick(game,+b)){
  play();event('adapt',{x:game.p.x,y:game.p.y,r:game.p.r,kind:+b});Sonar.play('evolve');say(alt(Mods[+b][0]));remember()
 }break;
 case 'begin':start('story',!!db.save);break;
 case 'reset':askReset();break;
 case 'restart':start(game?.mode||'story');break;
 case 'daily':if(b)start('daily');else daily();break;
 case 'end':db.daily.best=Math.max(db.daily.best,game.score);game=null;remember();home();break;
 case 'done':if(game.mode==='story')db.save=null;game=null;remember();home();break;
 case 'quit':remember();home();break;
 case 'audio':
  if(db.sound||db.music){db.previousMix=[db.sound,db.music];db.sound=false;db.music=0}
  else [db.sound,db.music]=db.previousMix||[true,1];
  Music.gesture(db.music);Sonar.enable(db.sound);remember();home();break;
 case 'music':db.music=+b;Music.gesture(db.music);remember();options();break;
 case 'book':if(screen==='play')remember();guidebook();break;
 case 'languages':openLanguages();break;
 case 'lang':chooseLanguage(b);break;
 case 'sound':db.sound=!!+b;Sonar.enable(db.sound);remember();options();break;
 case 'quality':db.eco=!!+b;remember();options();break;
 case 'settings':options();break;
 case 'help':guide();break;
 case 'lineage':lineages();break;
 case 'form':if(unlocked(+b)){db.lineage=+b;remember();home()}break;
 case 'page':selected=((bookPage+(b==='prev'?pageCount-1:1))%pageCount)*20+1;guidebook(selected);break;
 case 'inspect':observe(+b);break;
 case 'catalog':catalog();break;
 case 'feed':if(tank.time-tank.feed>1.34){tank.feed=tank.time;tank.chomp=false}break;
 case 'slow':tank.slow=!tank.slow;$('#layer [data-act="slow"]').textContent=tank.slow?'0.35×':'1×';$('#layer [data-act="slow"]').setAttribute('aria-pressed',String(tank.slow));break;
 case 'fish':guidebook(+b);break;
 case 'pause':pause();break;
 case 'resume':play();break;
 case 'back':back();break;
 case 'reroll':Sea.reroll(game);draft();remember();break;
 case 'gene':if(Sea.choose(game,b)){play();Voyage.onGene(game,event);Sonar.play('evolve');remember()}break;
 case 'revive':if(Sea.revive(game)){Vision.reset(game);play();remember()}break;
 case 'infinite':Sea.infinity(game);Vision.reset(game);play();remember();break;
 }
}

function updateHud(){
 const g=game,p=g.p,b=g.apex;
 function set(selector,value){const el=$(selector);if(el.textContent!==value)el.textContent=value}
 if(g.shrine)Refuge.hud(g,set);
 else if(g.race)Regatta.hud(g,set);
 else diveHud(g,p,b,set);
 skillData.forEach((el,i)=>{
   const cd=i?p.cd:p.pc,max=g.shrine?(i?Sanctuaries.dashTime(g):Sanctuaries.pulseTime(g)):g.race?(i?1.05:1.35):i?Sea.dashTime(g):Sea.pulseTime(g)
   el.classList.toggle('cool',cd>0);el.style.setProperty('--progress',100*(1-cd/max)+'%')
   el.querySelector('b').textContent=cd>0?(cd<=1?Math.max(.1,cd).toFixed(1):Math.ceil(cd)):''
 })
}
function diveHud(g,p,b,set){
 set('#level',stage(g.stage+1))
 set('#health',Math.ceil(p.hp)+' / 100')
 $('#hp').style.width=p.hp+'%';$('#xp').style.width=Math.min(100,g.xp/Sea.needed(g)*100)+'%'
 set('#where b',g.stage%3===1?txt('inlet'+g.zone):zoneName(g.zone))
 set('#where small',g.mode==='daily'?clock(Math.ceil(180-g.age)):(g.cycle?'∞ '+g.cycle+' · ':'')+roman[g.zone]+' / IV  · '+Sea.depth(g)+' m')
 set('#callout',b?(b.nodes.length?(b.guard?txt('charging'):txt('nodes')+'  × '+b.nodes.length):txt('open')+'  '+Math.ceil(b.open)+txt('seconds')):'')
 set('#signs small',txt('score'));set('#signs strong',num(g.score))
 set('#streak',g.combo>=3?'× '+g.combo+'  '+txt('combo'):'')
 $('#streak').style.setProperty('--chain',Math.min(1,g.chain/2.7)*100+'%');
 const trackHint=navigate(g);let hint='';
 if(g.age<4)hint=txt(usingTouch?'touchTip':'moveTip')
 else if(g.age<9)hint=txt('eatTip')
 else if(g.age<15||g.stage===1&&!g.helped)hint=txt(usingTouch?'buttons':'dashTip');
 if(g.age>19)g.helped=true;
 if(g.leafVeil>0)hint=txt('veilActive');else if(g.hidden)hint=txt('hidden')
 else if(g.inFlow)hint=txt('vortex')
 else if(p.slow>0)hint=txt('toxin')
 else if(g.danger>.46&&g.age>5)hint=txt('danger')
 if(trackHint&&!b&&g.age>1.25&&g.danger<.46&&!p.slow)hint=trackHint;
 if(!b&&g.danger<.46&&!p.slow)hint=Rescue.hint(g)||hint;
 if(b&&b.nodes.length)hint=Guardian.hint(g);
 Refuge.portal(g);
 set('#rec',hint)
}
function drawThumbs(force=false){
 if(!force&&screen==='play')return
 for(const el of $$('canvas[data-art]')){
  if(el.dataset.static&&!force)continue;
  let w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)continue
  const scale=Math.min(devicePixelRatio,2)
  if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){el.width=Math.round(w*scale);el.height=Math.round(h*scale)}
  const c=el.getContext('2d'),k=+el.dataset.art,preview=el.hasAttribute('data-form'),gene=el.dataset.gene
  let g=preview?{[genes[+el.dataset.form]]:1}:{...game?.genes}
  if(gene)g[gene]=(g[gene]||0)+1
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);c.save();c.translate(w*(k?.54:.59),h*.50)
  const z=el.dataset.view?1:.92,r=Math.min(w*(k?.225:.241),h*(k?.245:.285))*z
  if(gene){let tint=c.createRadialGradient(0,0,0,0,0,r*2);tint.addColorStop(0,'#5ef7d133');tint.addColorStop(1,'#5ef7d100');c.fillStyle=tint;c.fillRect(-w,-h,2*w,2*h)}
  const mod=el.dataset.mod;
  let adaptation=preview?[]:game?.voyage?.mods||[];
  if(mod!==undefined)adaptation=adaptation.filter(k=>Math.floor(k/2)!==Math.floor(+mod/2)).concat(+mod);
  const profile=Instinct.profile(k);
  c.rotate(-.16);Vision.beast(c,k,r,portraitTime,{adaptation,phase:profile?portraitTime*4.05*profile.cadence+k:undefined,stage:preview?0:game?.stage||0,seed:k*1.5,speed:.45,genes:g,detail:true})
  c.restore()
 }
}
function refresh(){
 Vision.resize();lastPortrait=0;drawThumbs(true)
}
function steer(){
 let x=+keys.has('KeyD')+keys.has('ArrowRight')-keys.has('KeyA')-keys.has('ArrowLeft');
 let y=+keys.has('KeyS')+keys.has('ArrowDown')-keys.has('KeyW')-keys.has('ArrowUp');
 if(x||y){const d=Math.hypot(x,y);x/=d;y/=d}
 else if(stick){x=stick.dx;y=stick.dy}
 else if(pointer){
  const center=game.apex||game.race||game.shrine?Vision.focus(game.p):{x:innerWidth*.5,y:innerHeight*.5};
  let dx=pointer.x-center.x,dy=pointer.y-center.y,d=Math.hypot(dx,dy)
  if(d>12){const m=Math.min(1,(d-12)/73);x=dx/d*m;y=dy/d*m}
 }
 input.x=x;input.y=y
}
function pointerMove(e){
 if(screen!=='play')return;
 if(stick&&stick.id===e.pointerId){
   const dx=e.clientX-stick.x,dy=e.clientY-stick.y,l=Math.max(39,Math.hypot(dx,dy));stick.dx=dx/l;stick.dy=dy/l
 }else if(e.pointerType==='mouse'&&!stick){
  if((game.race||game.shrine)&&!(game.race||game.shrine).frames&&!pointer&&e.type!=='pointerdown')return;
  pointer={x:e.clientX,y:e.clientY};usingTouch=false}
}
ocean.addEventListener('pointerdown',e=>{
 if(screen!=='play')return;
 if(db.sound)Sonar.start();
 if(e.pointerType==='mouse'){
  pointerMove(e);if(e.button===2)input.dash=true
 }else if(!stick){
  usingTouch=true;pointer=null;
  stick={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,dy:0};
  ocean.setPointerCapture(e.pointerId);Vision.stick(stick)
 }
})
ocean.addEventListener('pointermove',pointerMove)
ocean.addEventListener('pointerleave',()=>{pointer=null})
function release(e){if(stick?.id===e.pointerId){stick=null;Vision.stick(null)}}
for(const k of ['pointerup','pointercancel','lostpointercapture'])ocean.addEventListener(k,release);
ocean.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerdown',e=>{const k=e.target.closest('button')?.dataset.act;if(k==='dash'||k==='pulse'){action(k);e.preventDefault()}});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const k=b.dataset.act;
 if((k==='pulse'||k==='dash')&&e.detail!==0)return;action(k)})
addEventListener('keydown',e=>{
 const k=e.code;
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
 if(k==='Escape'||k==='KeyP'&&(screen==='pause'||screen==='play')){
  if(screen==='play')pause();else if(screen==='pause')play();else if(!['home','end','evolve','bond','loading'].includes(screen))back();return
 }
 if(screen==='bond'&&/^Digit[12]$/.test(k)){action('bond-'+(2*game.zone+(+k.at(-1)-1)));return}
 if(screen==='chart'&&k==='KeyM'){closeChart();return}
 if(screen==='evolve'&&/^Digit[123]$/.test(k)){action('gene-'+game.offers[+k.at(-1)-1]);return}
 if(screen==='home'&&k==='Enter'&&!e.target.closest('button')){action('begin');return}
 if(screen!=='play')return
 if(k==='KeyF'&&Shoal.near(game)){action('enter');return}
 if((game.race||game.shrine)&&(k==='KeyM'||k==='KeyB'))return;
 if(k==='KeyM'){action('chart');return}
 if(k==='KeyZ'){action('zoom');return}
 if(k==='KeyE'||k==='KeyQ'){e.preventDefault();action('pulse');return}
 if(k==='Space'||k==='ShiftLeft'||k==='ShiftRight'){e.preventDefault();action('dash');return}
 if(k==='KeyB'){action('book');return}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(k)){keys.add(k);e.preventDefault();pointer=null;usingTouch=false}
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{if(screen==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(screen==='play')pause();else if(game)remember()}lastFrame=0})
addEventListener('resize',refresh)
let carry=0;
function loop(now){
 if(document.hidden){lastFrame=0;requestAnimationFrame(loop);return}
 const active=screen==='play',wait=db.eco?(active?32:53):active?0:28
 if(lastFrame&&now-lastFrame<wait){requestAnimationFrame(loop);return}
 const dt=lastFrame?Math.min(.105,(now-lastFrame)/1000):1/60;lastFrame=now;
 if(active||!game)anim+=dt;
 portraitTime+=dt;if(screen==='study')study(now);
 if(now>=until)notify.classList.remove('shown')
 if(active){
  steer();carry+=dt;
  while(carry>=1/60){
   const player=game.p;
   // Accept a tap in the final 140 ms of a cooldown. Clear it as soon as
   // the skill fires, including on frames that refresh the skill.
   const dashWait=player.cd,pulseWait=player.pc;
   if(game.shrine)Refuge.step(game,1/60);
   else if(game.race)Tides.step(game,input,1/60,Regatta.event);
   else{Voyage.step(game,input,1/60,event);Refuge.prepare(game,1/60)}
   input.dash=input.dash&&dashWait>1/60&&dashWait<=.14;
   input.pulse=input.pulse&&pulseWait>1/60&&pulseWait<=.14;
   carry-=1/60;
   if(game.shrine){
    if(game.cleared&&game.shrine.celebrate>=.9){carry=0;Refuge.result();break}
    continue
   }
   if(game.race){
    if(game.cleared){carry=0;Regatta.finish();break}
    continue
   }
   if(game.dead||game.cleared||game.offers.length||game.voyage.choice){
    carry=0;if(game.dead||game.cleared)finishView();else if(game.voyage.choice)bond();else draft();remember();break
   }
  }
  if(!game.race&&!game.shrine&&game.age-lastStore>6){lastStore=game.age;remember()}
  if(now-hudAge>66&&screen==='play'){updateHud();hudAge=now}
 }
 Music.mix(dt,screen,game?.shrine||screen==='sanctum'||screen==='havens'?2:game?.race||game?.apex?1:0,db.music);
 if(now-lastMix>130){
   const p=game?.p;Sonar.mix(game?.region||0,game?.danger||0,p?Math.min(1,Math.hypot(p.vx,p.vy)/Sea.scale(game)/180):0,!active);lastMix=now
 }
 if(screen==='play'||screen==='home'||active||lastPortrait===0)Vision.frame(anim,game,dt,!active,db.eco,db.close,db.hide);
 if(now-lastPortrait>55){drawThumbs();lastPortrait=now}
 requestAnimationFrame(loop)
}
$('#signs').innerHTML='<small></small><strong></strong>';
status('');Vision.resize();requestAnimationFrame(loop);boot()
