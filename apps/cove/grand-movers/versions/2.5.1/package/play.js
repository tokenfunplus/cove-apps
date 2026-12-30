(async()=>{
'use strict';
const $=id=>document.getElementById(id),{langs,t}=Words,M=Motor,A=Studio,ui=$('dialog'),host=window.cove;
const defaults={lang:'en',music:24,sound:true,slow:false,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,ghost:true};
const settings={...defaults},builds=[0,1,2,3].map(M.stock),bests=[],previous=[],slots=[];
let fieldOpen=false,launchTap=false,history=[],lastSnap=-1;
let kickTap=false,ejectTap=false,cast=null,skillTap=false,pinTap=false,careTap=false;
let d=builds[0],track=0,axle=1,db,queue=Promise.resolve(),pointer=null,photo=null,tempRun,oldRun;
let run=null,recording=[],ghost=null,clock=0,budget=0,last=0,action=0,actionEnd=0,finishAt=0,paused=false,opener,timer,accepted='',sharePick;
const active=new Map(),music=new Audio('landing.mp3');music.loop=true;
const supports=x=>!!host?.supports?.(x);
const btn=(id,label=t(id),kind='')=>'<button id="'+id+'" class="'+kind+'">'+label+'</button>';
const actions=(...items)=>'<div class="actions">'+items.join('')+'</div>';
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const secs=v=>v.toFixed(2)+'s';
const total=()=>M.tracks.reduce((sum,_,i)=>sum+(bests[i]?.score||0),0)+' / '+M.tracks.length*3+' ★';
const pct=(x,n=track)=>Math.floor(100*M.clamp(x/M.tracks[n].finish,0,1))+'%';
function text(id,s){if($(id).textContent!==s)$(id).textContent=s}
function state(k){return active.size&&[...active.values()].includes(k)}
function inputs(){return {live:true,launchPod:launchTap,aux:!!state("aux"),rescue:kickTap,eject:ejectTap,care:careTap||state('care'),release:pinTap||state('release'),fire:state('fire'),skill:skillTap||!!state('skill'),gas:state('gas'),brake:state('brake'),turn:+!!state('down')-!!state('up')}}
function release(k){
 if(k===undefined){launchTap=kickTap=ejectTap=skillTap=pinTap=careTap=false;active.clear();pointer=null}else active.delete(k);
 for(const el of document.querySelectorAll('[data-input]'))el.classList.toggle('held',!!state(el.dataset.input));
}
let audio,awake=false;
function mix(){
 music.volume=settings.music/100;
 if(!settings.sound||paused||document.hidden||!awake||!settings.music)music.pause();
 else if(music.paused)music.play().catch(()=>{});
}
function click(f=180,vol=.045,end=.09){
 if(!settings.sound||paused||document.hidden||!awake||!window.AudioContext)return;
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const osc=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
  osc.type='triangle';osc.frequency.value=f;osc.frequency.exponentialRampToValueAtTime(f*.55,now+end);
  v.gain.setValueAtTime(vol,now);v.gain.exponentialRampToValueAtTime(.0001,now+end);
  osc.connect(v);v.connect(audio.destination);osc.start();osc.stop(now+end);
 }catch{}
}
function unavailable(){text('store',t('session'));$('store').hidden=false}
async function packRun(s){
 if(s.length<46000||!window.CompressionStream)return s;
 const blob=await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
 let x='';for(let i=0;i<blob.byteLength;i+=8192)x+=String.fromCharCode(...new Uint8Array(blob,i,Math.min(8192,blob.byteLength-i)));
 return '~'+btoa(x)
}
async function unpackRun(s){
 if(!s.startsWith('~'))return JSON.parse(s);
 const data=Uint8Array.from(atob(s.slice(1)),a=>a.charCodeAt(0));
 return JSON.parse(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).text())
}
function put(slot,value){
 if(!db)return;
 const data=JSON.stringify(value);
 queue=queue.then(async()=>db.execute('INSERT OR REPLACE INTO axleworks (slot,data) VALUES (?,?)',[slot,await packRun(data)])).catch(unavailable);
}
function remember(){sharePick=null;if(d.i<4)put('garage',{i:d.i,track,builds,trial:d!==builds[d.i]?d:undefined})}
function item(n,car,r){
 if(car.i===4)return null;
 const code=M.code(car,n,r?.road),title=t('track'+n)+' · '+t(car.i);
 const result=r?(r.track>=7?metric(r)+' · '+(r.done==='win'?stars(r.score):t(r.done)):r.done==='win'?stars(r.score)+' · '+secs(r.time):pct(r.x,n)+' · '+t(r.done)):'';
 return {label:title,detail:code+(result?' · '+result:''),content:[t('code')+' · '+code,title,car.pod?t('pod')+' · '+t(car.pod.i)+' × '+car.pod.w.length+' · '+car.pod.parts.map(v=>t('part'+v[0])).join(', '):'',result,r?metric(r):'',car.w.map((q,i)=>t('wheel')+' '+(i+1)+' · '+q.slice(0,3).join(', ')+(q[3]?' · '+t('made'):'')).join('\n'),t('power')+' '+car.power+' · '+t('spring')+' '+car.spring+' · '+t('tyre'+car.tyre),...(car.train||[]).map(([id,x,y,p,j,h,size])=>t(id)+' · '+t('joint'+j)+' · '+t('driveType'+h)+' · '+size+'% · '+x+', '+y),...(car.parts||[]).map(([id,x,y,r])=>t('part'+id)+' · '+x+', '+y+' · '+r+'°'),n>=7&&n<=11?t('ramp')+' '+(car.ramp||24)+'°':'',t('about'+n),document.documentElement.lang].filter(Boolean).join('\n')};
}
async function restore(){
 if(!host)return unavailable();
 await host.ready;
 const ctx=host.ui.getContext();
 if(ctx.readOnly||ctx.phone&&!ctx.phoneCanEdit)return unavailable();
 if(!ctx.phone)await host.sql.migrate([
   [{sql:'CREATE TABLE workshop (slot TEXT PRIMARY KEY, data TEXT NOT NULL)'}],
   [{sql:'CREATE TABLE deliveries (job INTEGER PRIMARY KEY, best INTEGER NOT NULL, fast REAL NOT NULL, stamp INTEGER NOT NULL, reel TEXT NOT NULL)'}],
   [{sql:'CREATE TABLE axleworks (slot TEXT PRIMARY KEY, data TEXT NOT NULL)'}]
 ]);
 db=host.sql;
 const available=new Set((await db.query('SELECT slot FROM axleworks LIMIT 480',[])).map(r=>r.slot));
 for(const slot of ['prefs','garage','road','cast','slots','shelf','prints','trophy',...M.tracks.flatMap((_,i)=>['best'+i,'last'+i])]){
  if(!available.has(slot))continue;
  const [row]=await db.query('SELECT data FROM axleworks WHERE slot=?',[slot]);if(!row)continue;
  const s=await unpackRun(row.data);
  if(slot==='prefs')Object.assign(settings,s);
  else if(slot==='trophy'&&s)Object.assign(album,{badges:s.badges||0,stamp:s.stamp,far:s.far,toss:s.toss,rolls:s.rolls,air:s.air});
  else if(slot==='shelf'||slot==='prints'){
   if(Array.isArray(s))album[slot==='shelf'?'cars':'snaps']=s.filter(v=>M.valid(v?.d)&&v.d.i<4&&(slot==='shelf'?typeof v.name==='string':v.frames?.length&&M.tracks[v.track])).slice(0,slot==='shelf'?12:6);
  }
  else if(slot==='slots'&&Array.isArray(s)&&s.length<=2&&s.every(v=>!v||M.valid(v)&&v.i<4))slots.push(...s);
  else if(slot==='road'&&M.validRoad(s))M.setRoad(s);
  else if(slot==='cast'&&Array.isArray(s)&&Number.isInteger(s[0])&&s[0]>=13&&s[0]<=34&&(s.length===1||s.length===2&&M.profileOk(s[1])))cast=s;
  else if(slot==='garage'&&s.builds?.length===4&&s.builds.every((car,i)=>M.valid(car)&&car.i===i)){
   builds.splice(0,4,...s.builds);d=s.trial&&s.trial.i===s.i&&M.valid(s.trial)?s.trial:builds[s.i]||builds[0];track=M.tracks[s.track]?s.track:0;
  }else if(s&&M.valid(s.d)&&s.d.i<4&&s.frames?.length&&(s.track!==6||s.road===M.tracks[6].road))(slot.startsWith('best')?bests:previous)[+slot.slice(4)]=s;
 }
 host.actions?.register?.('wheels.list',async()=>{
  await queue;
  const list=[sharePick,item(track,d),...previous.map((r,n)=>r&&item(n,r.d,r)),...bests.map((r,n)=>r&&item(n,r.d,r))];
  const items=[];
  for(const v of list)if(v&&!items.some(o=>o.content===v.content))items.push(v);
  return {items:items.slice(0,10)};
 });
}
function modal(title,html,face='point'){
 release();clearInterval(timer);if(!ui.open)opener=document.activeElement;
 $('heading').textContent=title;
 $('heading').previousElementSibling.src='art/'+face+'.webp';
 $('inner').innerHTML=html;
 if(!ui.open)ui.showModal();
 ui.scrollTop=0;$('close').focus({preventScroll:true});
}
function close(){
 clearInterval(timer);if(ui.open)ui.close();
 $('inner').replaceChildren();last=0;
 if(opener?.isConnected)opener.focus({preventScroll:true});
}
$('heading').insertAdjacentHTML('beforebegin','<img alt="">');
$('close').onclick=close;
ui.oncancel=e=>{e.preventDefault();close()};
ui.onclick=e=>{if(e.target===ui){const r=ui.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
function tip(s){text('status',s)}
function pose(n=1){action=n;actionEnd=performance.now()+610;draw()}
function select(i){axle=i;refresh();pose();click()}
function refresh(){
 $('rescueBox').hidden=$('castOff').hidden=$('field').hidden=$('auxiliary').hidden=true;
 axle=M.clamp(axle,0,d.w.length-1);
 const mount=document.querySelector('.axle');
 if(mount.children.length!==d.w.length){
  mount.innerHTML=d.w.map((w,i)=>'<button id="'+(i===0?'rear':i===d.w.length-1?'front':'mid'+i)+'"></button>').join('');
 }
 mount.classList.toggle('many',d.w.length>2);
 for(const [i,b] of [...mount.children].entries()){
  b.textContent=d.w.length===2?t(i?'front':'rear'):String(i+1);
  b.setAttribute('aria-label',t('wheel')+' '+(i+1));b.setAttribute('aria-pressed',i===axle);b.onclick=()=>select(i);
 }
 $('slow').hidden=track<7;
 $('slow').setAttribute('aria-label',t('slow'));
 $('slow').title=t('slow');
 $('slow').setAttribute('aria-pressed',settings.slow);
 $('forge').textContent=t('forge');
 $('care').hidden=![12,14,18].includes(track);
 $('release').hidden=!d.train?.length;
 text('release',t('release')+' · J');
 $('skill').hidden=![3,5,17,24].includes(track)&&!d.parts?.some(p=>p[0]===2)&&!d.train?.some(v=>v[7]===3);
 $('fire').hidden=!d.parts?.some(p=>p[0]<2)&&!d.train?.some(v=>[1,2,8].includes(v[7])||v[4]===6);
 $('fire').classList.remove('cool');$('skill').classList.remove('cool');
 text('fire',t('fire')+' · F');text('skill',t(track===3?'throw':'hop')+' · E');
 $('track').title=t('tracks');
 const chip=document.createElement('canvas');chip.width=50;chip.height=50;chip.setAttribute('aria-hidden','true');
 $('forge').prepend(chip);const icon=chip.getContext('2d');icon.translate(25,25);
 A.tyre(icon,[0,0,16,d.w[axle][3]||'qfqfqfqfqfqfqfqfaa'],d.tyre);
 for(const el of $('bodies').children)el.setAttribute('aria-pressed',+el.dataset.car===d.i);
 for(const key of ['radius','spring','power']){
  const v=key==='radius'?d.w[axle][2]:d[key];
  $(key).value=v;text(key+'Out',v+'');
 }
 text('tyre',t('tyre'+d.tyre)+' ⟳');
 text('track',t('modes')+' · '+t('track'+track)+(bests[track]?' '+stars(bests[track].score):''));
 $('replay').disabled=!lastRun();
 $('reset').disabled=false;
 $('ghost').setAttribute('aria-pressed',settings.ghost);
}
function translate(){
 document.documentElement.lang=settings.lang;
 for(const k of ['title','reset','replay','code','ghost'])text(k,t(k));
 $('outlaw').innerHTML='<canvas aria-hidden="true"></canvas>'+t('outlaw');Junk.prop(A.setup($('outlaw').firstChild,109,87),7,54,43,97);
 for(const [id,n] of [['construct',8],['vault',10]]){
  $(id).innerHTML='<canvas aria-hidden="true"></canvas>'+t(id);
  Mischief.icon($(id).firstChild,n);
 }
 for(const [id,n] of [['kit',0],['flight',3]]){
  $(id).innerHTML='<canvas aria-hidden="true"></canvas>'+t(id==='kit'?'kit':'airshow');
  Rig.sticker(n,$(id).firstChild);
 }
 text('go',t('go')+'  ▶');text('back',t('garage'));text('restart','↻ '+t('again'));
 text('mute',settings.sound?'♫':'×♫');
 for(const [key,label] of Object.entries({settings:'settings',help:'help',mute:'sound',pause:'pause',close:'close',bench:'drag',race:'race'})){
  $(key).title=t(label);$(key).setAttribute('aria-label',t(label));
 }
 $('bodies').innerHTML=builds.map((_,i)=>'<button data-car="'+i+'"><canvas></canvas><span>'+t(i)+'</span></button>').join('')+
  '<button class="tool" id="sketch" data-car="4"><strong>✎</strong>'+t(4)+'</button><button class="tool" id="photo"><strong>▧</strong>'+t('photo')+'</button>';
 for(const el of $('bodies').querySelectorAll('[data-car]:not(.tool)')){
  const i=+el.dataset.car;A.thumb(el.querySelector('canvas'),builds[i]);
  el.onclick=()=>{d=builds[i];photo=null;tempRun=null;select(1);remember();tip(t('drag'))};
 }
 $('sketch').onclick=()=>trace(false);$('photo').onclick=()=>trace(true);
 $('tune').innerHTML=['radius','spring','power'].map(k=>'<label for="'+k+'">'+t(k)+' <output id="'+k+'Out"></output><input id="'+k+'" type="range" min="'+({radius:13,spring:0,power:20})[k]+'" max="'+(k==='radius'?34:100)+'"></label>').join('');
 for(const k of ['radius','spring','power']){
  $(k).oninput=()=>{if(k==='radius'){d.w[axle][2]=+$(k).value;separate(d)}else d[k]=+$(k).value;refresh();pose()};
  $(k).onchange=()=>{remember();click(269)};
 }
 for(const el of document.querySelectorAll('[data-input]')){
  const k=el.dataset.input;
  el.innerHTML=t(k)+' <kbd>'+({up:'A / ←',down:'D / →',gas:'W / ␣',brake:'S / ↓'})[k]+'</kbd>';
 }
 tip(t(run?'ready':track>=7?'about'+track:'drag'));refresh();
}
function diagnosis(b){
 if(b.track>=16)return 'hint'+b.track;
 if(b.track>=11&&b.done!=='stuck')return 'hint'+b.track;
 if(b.track>=7&&b.done!=='stuck'){
  if(b.done==='off')return b.error>0?'overjump':'lowjump';
  if(b.done==='splash')return b.x<890?'lowjump':'overjump';
  if(b.done==='tumble')return b.track===10?'spinTip':'level';
  return 'about'+b.track;
 }
 const rear=b.d.w[0],front=b.d.w.at(-1);
 if(b.done==='wide')return b.error>0?'far':'short';
 if(b.done==='unthrown')return 'about3';
 if(b.done==='crack')return 'gentle';
 if(b.done==='fall')return b.track===5?'about5':'miss';
 if(b.done==='over')return 'park';
 if(b.done==='flip')return b.track===2?'gust':'tip';
 if(b.done==='late')return 'timeout';
 if((b.contacts&2)&&front[2]<25&&(!b.grip.at(-1)||!(b.contacts&1)))return 'nose';
 if((b.contacts&1)&&rear[2]<25&&!b.grip[0])return 'tail';
 if(b.scrape>.13&&Math.abs(b.rub)>b.g.w*.23){
  const wheel=b.rub>0?front:rear;
  if(wheel[2]<25)return b.rub>0?'nose':'tail';
  if(wheel[1]<b.g.h*.44)return b.rub>0?'drop':'dropRear';
 }
 if(b.d.tyre===1)return 'snowGrip';
 if(Math.max(front[2],rear[2])>27)return 'torque';
 if(b.d.power<91)return 'slip';
 if(b.d.spring<50)return 'bounce';
 return 'runup';
}
function draw(){
 if(!run)A.garage($('bench'),d,axle,photo,settings.reduce?0:action,pointer?.layout);
 else{
  let shade=null;
  if(ghost&&settings.ghost){
   const f=ghost.frames[Math.floor(run.time*12)];
   if(f)shade={...M.pose(f),g:ghost.g,d:ghost.d};
  }
  const idx=run.crash&&finishAt?Math.min(recording.length-1,recording.length-run.crash+Math.floor((performance.now()-finishAt)/83)):null;
  const body=idx==null?run:{...run,...M.pose(recording[idx])};
  A.race($('race'),body,photo,idx==null?shade:null,settings.reduce?0:finishAt?(performance.now()-finishAt)/1000:0,false,settings.reduce);
  text('timer',secs(run.time));text('coins',track>=7?track===8?'◎ '+M.count(run.tokens)+'/3':track===10?'↻ '+run.flips:track===9?'◎ 69 m':(d.ramp||24)+'°':track===3?'◎':track===4?'◒ '+Math.round(run.health)+'%':'⬡ '+M.count(run.tokens)+'/3');text('dist',track>=7?run.launched?run.distance.toFixed(1)+' m':Math.round(Math.abs(run.u)*.25)+' km/h':pct(run.box?.x??run.x));
  if(track>=11){
   text('coins',track===11?run.buses+'/10':track===12?Math.round(run.health)+'%':track===14?run.flock+'/5':track===15&&run.range?run.range.toFixed(1)+'m':Math.round(Math.abs(run.u)*.25)+' km/h');
   text('dist',track===11?run.distance.toFixed(1)+' m':pct(run.x));
  }
  if(track>=16){
   text('coins',wildStat(run));text('dist',track===16?t('stages')+' '+(1+run.crew):pct(run.x));
  }
  $('rescueBox').hidden=!run.sos;
  if(run.sos){
   $('ejectWheel').hidden=!run.ejectable;text('sos',t('rescueTime')+'  '+Math.ceil(run.sos));
   text('rescue',t('kick')+' X ×'+run.tries);text('ejectWheel',t('ejectWheel')+' V');
  }
  const live=run.d,can=M.canLaunch(run);
  $('field').classList.toggle('ready',!!(run.bag.length&&!run.built));
  $('castOff').hidden=!can||!!run.sos||!!run.done;
  $('field').hidden=!!run.done||!(run.walk||run.pilot||run.rider&&track!==20);
  text('field',t('fix')+' '+run.bag.length+' · B');
  text('castOff',t(live.pod?'launchPod':'jumpOut')+' · V');
  if(run.sos&&can)text('ejectWheel',t(live.pod?'launchPod':'jumpOut')+' V');
  $('auxiliary').hidden=!live.split||!run.nodes?.length;text('auxiliary',t('aux')+' · G');
  if(run.pilot||run.walk){
   $('care').hidden=$('release').hidden=true;
   $('fire').hidden=run.walk||!live.parts?.some(v=>v[0]<2||v[0]===13);
   $('skill').hidden=!run.walk&&!run.g.fit[2]&&track!==5;
  }
  if(!run.walk&&!run.pilot&&!run.rider&&(run.g.fit[13]||hasRam(live)))$('fire').hidden=false;
  if(run.rider){
   $('care').hidden=$('release').hidden=$('fire').hidden=true;
   $('skill').hidden=false;text('skill',t('hop')+' · E');
  }
  const salvage=!!(run.pilot||run.rider||run.walk);
  if(salvage){
   $('care').hidden=!run.scrap.length&&!run.pull;
   text('care',t('pull')+' · C');$('care').classList.toggle('cool',!!run.catchWait);
  }
  if(!salvage&&!$('care').hidden){
   text('care',t(track===14?'crumb':'braceIt')+' · C ×'+run.charges);
   $('care').classList.toggle('held',!!run.protect);
   $('care').classList.toggle('cool',!run.protect&&!run.charges);
  }
  if(run.nodes){
   const num=run.nodes.filter(v=>!v.open).length; text('release',t('release')+' · J '+num);
   $('release').classList.toggle('cool',!num);
  }
  if(!$('fire').hidden){
   const fuel=track===16&&run.stage?run.stage.fuel/run.stage.maxFuel:Math.max(0,...[run,...(run.nodes||[]).map(v=>v.q)].filter(v=>!v.free&&(v.g.fit[0]||v.g.fit[1])).map(v=>v.fuel/v.maxFuel));
   const reel=hasRam(live);
   text('fire',t(run.g.fit[13]?'grapple':reel?'ramFire':'fire')+' · F'+(!reel&&!run.g.fit[13]||fuel?' '+Math.ceil(fuel*100)+'%':''));
   if(reel&&!fuel)$('fire').classList.remove('cool');
   $('fire').classList.toggle('cool',!reel&&!run.g.fit[13]&&fuel<=0);
  }
  if(!$('skill').hidden&&track!==3)$('skill').classList.toggle('cool',!!run.special||(!run.contact&&track!==17));
  if(run.time&&!run.done&&!run.holdForKey){
   tip(run.sos?t('rescueHelp'):run.walk?t('walking'):run.got&&run.time-run.got<.61?t('gathered')+' × '+run.bag.length+' · '+t('fix')+' B':track===22&&run.pilot?t(run.salvaged?'afterFix':'nowFix'):run.rider?t('riding'):track===16?(run.stage?t(run.stage.fuel?'launchTip':run.crew?'dropNow':'goal16'):t('hint16')):track>=17?t('about'+track):run.lag>.68?t(diagnosis(run)):track>=11?t(run.breaks?'loose':'about'+track):track>=7?t(run.launched?(track===10?'spinTip':track===9&&run.g.fit[4]?'brakeTip':'landTip'):'about'+track):track===3?t(run.box?'flight':'aim'):track===4?t('egg')+' '+Math.round(run.health)+'% · '+t('target')+' 13s':track===5?t('air')+' '+secs(run.airtime)+' / 1.8s':track===1&&run.x>2520?t('park'):track===2&&run.t.jets.some(([x])=>run.x>x-286&&run.x<x+86)?t('gust'):t('target')+' '+secs(run.t.par)+'  ·  '+Math.round(Math.abs(run.u)*.25)+' km/h');
  }
 }
}
function point(canvas,e){
 const r=canvas.getBoundingClientRect();
 return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
}
const bench=$('bench');
function hub(e){
 const {x,y,scale}=pointer?.layout||A.layout(d),[u,v]=point(bench,e);
 return [(u*1200-x)/scale,(v*480-y)/scale-6];
}
function separate(car){
 if(car.w.length!==2)return;
 const [l,r]=car.w,dx=l[2]+r[2]+1,bound=Math.min(84,Math.max(36,Math.floor(M.geometry(car).w*.5)+7));
 if(r[0]-l[0]>=dx)return;
 const centre=Math.round((r[0]+l[0])/2);
 l[0]=M.clamp(centre-Math.floor(dx/2),-bound,bound-dx);
 r[0]=l[0]+dx;
}
function moveWheel(x,y){
 const w=d.w[axle],g=M.geometry(d),before=d.w[axle-1],after=d.w[axle+1];
 const maxX=Math.min(85,Math.max(38,Math.floor(g.w*.5)+7)),maxY=Math.min(56,Math.floor(g.h*.5)+7);
 const gap=v=>d.w.length===2?Math.min(2*maxX-2,w[2]+v[2]+1):Math.min(18,w[2]+v[2]);
 const lo=before?Math.min(maxX,before[0]+gap(before)):-maxX,hi=after?Math.max(-maxX,after[0]-gap(after)):maxX;
 if(lo<=hi)w[0]=Math.round(M.clamp(x,lo,hi));
 w[1]=Math.round(M.clamp(y,-Math.min(28,Math.floor(g.h*.39)),maxY));
 pose();
}
bench.onpointerdown=e=>{
 if(e.button||pointer)return;
 const [x,y]=hub(e),dist=d.w.map(([u,v])=>Math.hypot(x-u,y-v));
 const i=dist.indexOf(Math.min(...dist));
 if(dist[i]>M.extent(d.w[i])+15)return;
 e.preventDefault();bench.focus({preventScroll:true});bench.setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,layout:A.layout(d),dx:d.w[i][0]-x,dy:d.w[i][1]-y};
 select(i);
};
bench.onpointermove=e=>{
 if(pointer?.id!==e.pointerId)return;
 const [x,y]=hub(e);moveWheel(x+pointer.dx,y+pointer.dy);
};
bench.onpointerup=bench.onlostpointercapture=bench.onpointercancel=e=>{
 if(pointer?.id===e.pointerId){pointer=null;remember();draw();click(310)}
};
$('forge').onclick=()=>Lathe.wheelshop({car:d,index:axle,saved:cast,modal,actions,btn,close,reduce:settings.reduce,
 apply(car,i,mould){
  const trial=d!==builds[d.i];d=car;if(d.i<4&&!trial)builds[d.i]=d;
  cast=mould;put('cast',cast);close();select(i);remember();tip(t('fitHint'));
 }});
$('tyre').onclick=()=>{d.tyre^=1;refresh();pose();remember()};
$('reset').onclick=()=>{
 const base=M.stock(d.i);if(d.i===4)base.poly=d.poly;else if(d===builds[d.i])builds[d.i]=base;d=base;
 refresh();remember();pose(2);tip(t('drag'));
};
$('mute').onclick=()=>{settings.sound=!settings.sound;text('mute',settings.sound?'♫':'×♫');mix();put('prefs',settings)};
const album={cars:[],snaps:[]};
function assemble(daily=false,preview=0){
 const factory=!daily&&builds[d.i]===d;
 const a=Forge.day(),car=daily?M.stock(a.i):d;
 if(daily){car.power=90;car.w=[[-49,21,23],[49,21,23]];if(a.track===11||a.track===15)car.parts=[[0,-30,-10,0]]}
 Forge.workshop({d:car,img:daily?null:photo,track:preview||(daily?a.track:track),preview,modal,btn,actions,click,apply:(car,n,test,sample)=>{
  if(sample||daily){photo=null;tempRun=null}
  d=car;if(factory&&!sample&&d.i<4)builds[d.i]=d;
  close();track=n;refresh();remember();tip(t('about'+n));pose(2);if(test)start();
 }});
}
$('construct').onclick=()=>assemble();
$('outlaw').onclick=()=>assemble(false,22);
function hasRam(z){return z.train?.some(v=>v[4]===6||v[4]===7)||z.lines?.some(l=>l[0]===3)}
function openField(){
 if(!run||run.done||ui.open||fieldOpen||!run.lot&&$('field').hidden)return;
 fieldOpen=true;release();last=budget=0;
 const leave=()=>{fieldOpen=false;release();last=budget=0;$('race').focus({preventScroll:true})};
 Rescue.bay({run,click,reroll:()=>{
  leave();const next=structuredClone(d);next.power=20+(next.power-19+Math.floor(Math.random()*80))%81;
  d=next;remember();start();
 },exit:()=>{leave();if(run.lot)workshop()},save:(built,bag)=>{
  leave();M.refit(run,built,bag);refresh();draw();tip(t('backRoad'));run.holdForKey=true;checkpoint(true);
 }});
}
$('field').onclick=openField;
function checkpoint(force=false){
 if(!force&&run.time<lastSnap+.23)return;
 const {trace,...s}=run;
 history.push([structuredClone(s),recording.length]);lastSnap=run.time;
 if(history.length>14)history.shift();
}
function rewind(){
 if(!history.length||fieldOpen||!run)return;
 const idx=Math.max(0,history.findLastIndex(([q])=>q.time<=run.time-1.95));
 const [s,count]=history[idx];const oldTrace=run.trace;history.length=idx+1;
 run=structuredClone(s);run.trace=oldTrace;recording.length=count;
 close();release();finishAt=budget=last=0;lastSnap=run.time;paused=false;
 text('pause','Ⅱ');$('pause').setAttribute('aria-label',t('pause'));$('pause').title=t('pause');
 refresh();draw();mix();$('race').focus({preventScroll:true});tip(t('takeWheel'));
 run.holdForKey=true;
}
function trophy(){
 const day=Forge.day();
 const totals=[['lose',(album.far||0).toFixed(1)+' m'],['spinMax',album.rolls||0],['air',(album.air||0).toFixed(2)+' s'],['tossMax',(album.toss||0).toFixed(1)+' m']];
 return '<div class="card trophy"><canvas id="boot"></canvas><div><b>'+total()+'</b><p>'+totals.map(([name,v])=>t(name)+' '+v).join(' · ')+'</p></div></div>'+
 '<div class="card daily"><b>'+t('daily')+(album.stamp===day.j?' ✓':'')+'</b> · '+t('track'+day.track)+' · '+t(day.i)+'<p>'+t('budget')+'</p>'+actions(btn('today',t('construct')+' ▶','green'))+'</div>';
}
function honours(){
 const got=album.badges||0;
 return '<details id="honours" class="card"><summary>'+t('badges')+' · '+(got.toString(2).split('1').length-1)+'/8 ★</summary><div>'+Array.from({length:8},(_,i)=>'<span class="'+(got&(1<<i)?'won':'')+'"><canvas aria-hidden="true"></canvas>'+(got&(1<<i)?'✓ ':'○ ')+t('badge'+i)+'</span>').join('')+'</div></details>';
}
function vault(wall=false){
 const list=wall?album.snaps:album.cars;
 modal(t('vault'),actions(btn('showGarage',t('collection'),!wall?'green':''),btn('showPhotos',t('polaroids'),wall?'green':''))+
 (wall?'<div class="card">'+t('photoNote')+'</div>':trophy()+honours()+(d.i!==4?
 '<div id="saveCar"><input id="nickname" type="text" autocomplete="off" maxlength="32" aria-label="'+t('nickname')+'" placeholder="'+t('nickname')+'">'+btn('keep',t('storeCar')+' '+list.length+'/12','green')+'</div>':'<div class="card">'+t('private')+'</div>'))+
 '<div id="shelf">'+list.map((v,j)=>'<div class="print"><button data-view="'+j+'"><canvas></canvas><span></span></button><div class="row">'+btn('restore'+j,wall?t('again'):t('loadCar'),'green')+btn('remove'+j,'×')+'</div></div>').join('')+'</div>'+(!list.length?'<div class="card">'+t(wall?'emptyWall':'emptyShelf')+'</div>':''),'prize');
 $('showGarage').onclick=()=>vault(false);$('showPhotos').onclick=()=>vault(true);
 if(!wall){
  Mischief.icon($('boot'),10);
  const medals=()=>document.querySelectorAll('#honours canvas').forEach((v,i)=>Circus.piece(A.setup(v,90,85),[11,7,9,4,1,10,0,3][i],45,43,64));
  $('honours').ontoggle=medals;
  $('today').onclick=()=>assemble(true);
  if($('keep')){
   $('keep').disabled=list.length>=12;
   $('keep').onclick=()=>{
    if(list.length>=12)return;
    list.unshift({track,road:track===6?M.tracks[6].road:undefined,name:$('nickname').value.trim()||t(d.i)+' '+(list.length+1),d:structuredClone(d)});
    put('shelf',album.cars);click(500);vault();
   };
   $('nickname').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('keep').click()};
  }
 }
 list.forEach((v,j)=>{
  const el=ui.querySelector('[data-view="'+j+'"]'),canvas=el.querySelector('canvas');
  el.querySelector('span').textContent=wall?t(v.rider?'rolling':v.track===15&&v.done==='win'?'tossMax':v.done)+' · '+t('track'+v.track):v.name;
  if(wall){
   const b=M.spawn(v.d,v.track);
   if(v.road){const old=M.tracks[6].road;M.setRoad(v.road);b.t={...M.tracks[6]};M.setRoad(old)}
   A.race(canvas,{...b,...M.pose(v.frames[Math.max(0,v.frames.length-10)]),time:v.time},null,null,0,true,true);
  }else Mischief.drawBuild(A.setup(canvas,424,190),v.d,null,424,190);
  $('restore'+j).onclick=()=>{
   if(v.road&&v.road!==M.tracks[6].road){challenge(M.code(v.d,v.track,v.road));return}
   d=structuredClone(v.d);if(M.tracks[v.track])track=v.track;tempRun=photo=null;workshop();remember();if(wall)start();
  };
  el.onclick=()=>{if(wall)report(v,true);else $('restore'+j).click()};
  const del=$('remove'+j);del.setAttribute('aria-label',t('delete')+' '+el.querySelector('span').textContent);
  del.onclick=()=>{
   if(!del.dataset.sure){del.dataset.sure=1;del.textContent=t('delete');del.classList.add('red');return}
   list.splice(j,1);put(wall?'prints':'shelf',list);vault(wall);
  };
 });
}
$('vault').onclick=()=>vault();
function film(b){
 const data=M.wreck(b).frames;
 for(let j=0;j<data.length;j++){
  const f=M.frame(b);
  if(typeof f.at(-1)!=='object')f.push({});
  Object.assign(f.at(-1),{bits:data[j],clap:(j+1)*.05,rest:b.rest});
  recording.push(f);
 }
 return data.length;
}

function kit(){
 BoltShop.workshop({car:d,img:photo,track,modal,actions,btn,click,slots,pin:(i,v)=>{slots[i]=v;put('slots',slots)},apply:(car,test)=>{
  close();const trial=d!==builds[d.i];d=car;if(!trial&&d.i!==4)builds[d.i]=d;
  remember();refresh();pose();tip(t('about'+track));if(test)start();
 }});
}
$('kit').onclick=kit;
$('flight').onclick=()=>{
 const route=track>=7&&track<=11?track:11;
 modal(t('airshow'),'<div class="routes">'+[11,7,8,9,10].map(i=>'<button data-event="'+i+'" class="option" aria-pressed="'+(i===route)+'"><canvas></canvas><span>'+t('track'+i)+' '+stars(bests[i]?.score||0)+'<small>'+t('about'+i)+'</small></span></button>').join('')+'</div><div id="loan" class="card"><canvas></canvas><div><b id="kitname"></b><p id="rule"></p></div></div>'+actions(btn('own',t('own')),btn('rent',t('rent'),'green'),btn('launch',t('launch'),'red')),'prize');
 let n=route;
 const choices=ui.querySelectorAll('[data-event]');
 function select(i){
  n=i;
  for(const el of choices)el.setAttribute('aria-pressed',+el.dataset.event===n);
  const v=n===11?M.machine(0):M.build(n-7),g=M.geometry(v),c=A.setup($('loan').firstChild,300,196);
  if(n===11)Mischief.drawBuild(c,v,null,300,196);else{c.translate(150,108);c.scale(1.32,1.32);
  A.car(c,v,g,{x:g.cx,y:g.cy,s:[],spin:[],a:0})}
  text('kitname',t(n===11?'plan0':'set'+(n-7))+' · '+t(v.i)+' · '+v.ramp+'°');
  text('rule',t('goal'+n)+' '+t('quick'+(n===11?0:n-7))+(bests[n]?' · '+t('best')+' '+metric(bests[n]):''));
 }
 for(const b of choices){const i=+b.dataset.event;A.route(b.firstChild,i);b.onclick=()=>select(i)}
 select(n);
 $('own').onclick=()=>{choose(n);n===11?assemble():kit()};
 $('rent').onclick=()=>{d=n===11?M.machine(0):M.build(n-7);photo=null;choose(n);n===11?assemble():kit()};
 $('launch').onclick=()=>{d=n===11?M.machine(0):M.build(n-7);photo=null;choose(n);start()};
};
function choose(n){
 track=n;tempRun=null;close();refresh();remember();tip(t('about'+track));click();
}
function useRoad(s){
 if(s!==M.tracks[6].road){
  M.setRoad(s);put('road',s);previous[6]=bests[6]=undefined;tempRun=null;
 }
}
function road(){Lathe.roadshop({modal,actions,btn,close,apply:s=>{useRoad(s);choose(6)}})}
$('track').onclick=()=>{
 modal(t('tracks')+' · '+total(),'<div class="routes">'+[22,23,24,25,26,27,20,16,17,18,19,21,11,12,13,14,15,7,8,9,10,3,4,5,6,0,1,2].map(n=>'<button class="option" data-track="'+n+'" aria-pressed="'+(n===track)+'"><canvas width="240" height="152"></canvas><span>'+t('track'+n)+(bests[n]?' '+stars(bests[n].score):'')+'<small>'+t('about'+n)+'</small></span></button>').join('')+'</div><div class="card">'+t('goal')+'</div>','grin');
 for(const b of ui.querySelectorAll('[data-track]')){
  const n=+b.dataset.track;A.route(b.querySelector('canvas'),n);b.onclick=()=>n===6?road():n>=16?pick(n):choose(n);
 }
};
function pick(n){
 modal(t('track'+n),'<canvas id="tryIt" width="540" height="201"></canvas><div class="card"><p>'+t('about'+n)+'</p><p>'+t('goal'+n)+'</p></div>'+actions(btn('useCurrent',t('mine')),btn('blueprint',t('plan'+(n-11))+' ▶','red')),'point');
 Mischief.drawBuild(A.setup($('tryIt'),540,201),M.machine(n-11),null,540,201);
 $('useCurrent').onclick=()=>choose(n);
 $('blueprint').onclick=()=>assemble(false,n);
}
$('help').onclick=()=>modal(t('help'),'<div class="card"><p>'+t('podHelp')+'</p><p>'+t('liveHelp')+'</p><p>'+t('rescueHelp')+'</p><p>'+t('assemblyHelp')+'</p><p>'+t('kitHint')+'</p><p>'+t('slow')+'</p><p>'+t('formHelp')+'</p><p>'+t('how')+'</p><p>'+t('drive')+'</p><p>'+t('goal')+'</p><p>'+t('local')+'</p></div>'+actions(btn('ok',t('close'),'green')));
ui.addEventListener('click',e=>{if(e.target.id==='ok')close()});
$('settings').onclick=()=>{
 let lang=settings.lang;
 modal(t('settings'),'<div class="card">'+['sound','reduce','ghost'].map(k=>'<label>'+t(k)+'<input type="checkbox" id="set'+k+'" '+(settings[k]?'checked':'')+'></label>').join('')+
  '<label>'+t('music')+'<input type="range" id="volume" value="'+settings.music+'"></label></div><b>'+t('lang')+'</b>'+
  actions(...langs.map((l,i)=>'<button data-lang="'+l+'" aria-pressed="'+(l===lang)+'">'+['English','简体中文','日本語','한국어'][i]+'</button>'))+actions(btn('ok',t('cancel')),btn('save',t('save'),'green')),'listen');
 for(const b of ui.querySelectorAll('[data-lang]'))b.onclick=()=>{lang=b.dataset.lang;for(const v of ui.querySelectorAll('[data-lang]'))v.setAttribute('aria-pressed',v===b)};
 $('save').onclick=()=>{
  Object.assign(settings,{lang,music:+$('volume').value,sound:$('setsound').checked,reduce:$('setreduce').checked,ghost:$('setghost').checked});
  close();translate();mix();draw();put('prefs',settings);
 };
};

function start(){
 close();release();refresh();budget=last=finishAt=0;paused=false;
 run=M.spawn(structuredClone(d),track);text('pause','Ⅱ');$('pause').setAttribute('aria-label',t('pause'));$('pause').title=t('pause');
 recording=[M.frame(run)];history=[];lastSnap=-1;if(!run.lot)checkpoint(true);oldRun=bests[track]||previous[track];
 if(track>=7&&settings.ghost){run.record=bests[track]?.distance;run.trace=oldRun?.frames}
 ghost=oldRun?{...oldRun,g:M.geometry(oldRun.d)}:null;
 $('ghost').disabled=!ghost;
 bench.hidden=$('shop').hidden=$('track').disabled=true;
 $('race').hidden=$('drive').hidden=$('dashboard').hidden=false;
 $('go').blur();$('race').tabIndex=0;$('race').focus({preventScroll:true});
 tip(track===16?t('launchTip'):(Forge.match(d,track)?t('daily')+' · ':'')+t('ready')+(track?' · '+t('about'+track):''));mix();draw();click();if(run.lot)openField();
}
function workshop(){
 close();release();run=null;paused=false;finishAt=0;mix();
 bench.hidden=$('shop').hidden=$('track').disabled=false;
 $('drive').hidden=$('race').hidden=$('dashboard').hidden=true;
 refresh();tip(t(track>=7?'about'+track:'drag'));bench.focus({preventScroll:true});draw();
}
function lastRun(){return d.i===4?(tempRun?.track===track?tempRun:null):previous[track]||bests[track]}
function pause(){
 if(!run||ui.open||fieldOpen)return;
 if(run.done){finishAt=0;report(lastRun());return}
 modal(t('pause'),'<div class="card"><p>'+t('about'+track)+'</p><p>'+t(track>=7||[3,4,5].includes(track)?'goal'+track:'goal')+'</p><p>'+t('drive')+'</p></div>'+actions(btn('exit',t('garage')),run.time>.3?btn('rewind',t('rewind')):'',btn('resetRun',t('again')),btn('ok',t('resume'),'green')));
 if($('rewind'))$('rewind').onclick=rewind;
 $('exit').onclick=workshop;$('resetRun').onclick=start;
}
$('go').onclick=$('restart').onclick=start;
$('back').onclick=workshop;$('pause').onclick=pause;
$('slow').onclick=()=>{settings.slow=!settings.slow;refresh();put('prefs',settings);draw()};
$('ghost').onclick=()=>{settings.ghost=!settings.ghost;run.record=settings.ghost?bests[track]?.distance:undefined;run.trace=settings.ghost?oldRun?.frames:undefined;refresh();put('prefs',settings);draw()};
function rank(r){
  return r.track===16?r.distance:r.track===20?r.smash*100-r.time:r.track===19?r.crew*100-r.time:r.track===15?r.range:r.track===11||r.track===7?r.distance:r.track===8?M.count(r.tokens)*1000-r.time:r.track===9?-Math.abs(r.error):r.track===10?r.flips*1000+r.distance:-r.time;
}
function finish(){
 sharePick=null;release();finishAt=performance.now();
 if(!run.rider&&(run.done!=='win'||track===15))run.crash=film(run);
 const r={track,built:run.built,escaped:run.escaped,found:run.found,crew:run.crew,smash:run.smash,rider:run.rider,rescued:run.rescued,d:structuredClone(d),maxAir:run.maxAir,crash:run.crash,range:run.range,buses:run.buses,breaks:run.breaks,flock:run.flock,done:run.done,x:run.box?.x??run.progress,road:track===6?run.t.road:undefined,error:run.error,distance:run.distance,flips:run.flips,health:track===18||track===12?Math.floor(run.health):Math.round(run.health),airtime:run.airtime,time:run.time,tokens:run.tokens,score:M.score(run),frames:recording,
   prior:oldRun?{crew:oldRun.crew,smash:oldRun.smash,rider:oldRun.rider,buses:oldRun.buses,range:oldRun.range,flock:oldRun.flock,health:oldRun.health,distance:oldRun.distance,track,flips:oldRun.flips,error:oldRun.error,tokens:oldRun.tokens,x:oldRun.x,time:oldRun.time,score:oldRun.score}:null,
   reason:diagnosis(run)};
 if(d.i===4)tempRun=r;
 else{
  Forge.collect(album,r);
  if(r.crash||r.rider||r.escaped||r.built)put('prints',album.snaps);
  const {far,toss,air,stamp,rolls,badges}=album;put('trophy',{far,toss,air,stamp,rolls,badges});
  previous[track]=r;put('last'+track,r);
  const old=bests[track];
  if(r.score&&(!old||r.score>old.score||r.score===old.score&&rank(r)>rank(old))){
   bests[track]=r;put('best'+track,r);
  }
 }
 text('pause','▶');$('pause').setAttribute('aria-label',t('replay'));$('pause').title=t('replay');
 tip(t(run.done));click(run.done==='win'?587:112,.11,.4);
}
function wildStat(b){
 if(b.track>=22)return (b.built?"⚒ "+b.built+"  ":"")+"◆ "+M.count(b.tokens)+"/3";
 switch(b.track){
  case 16:return (b.distance||0).toFixed(1)+' m';
  case 17:return '⚓ '+M.count(b.tokens)+'/3';
  case 18:return '♥ '+Math.floor(b.health)+'%';
  case 19:return '⚙ ×'+(b.crew||0);
  case 20:return (b.tokens?'★ ':'☆ ')+(b.smash||0)+'/22';
  case 21:return '⚡ '+M.count(b.tokens)+'/3';
 }
}
function metric(r){
 if(r.track>=16)return wildStat(r);
 if(r.track===11)return r.buses+'/10 · '+r.distance.toFixed(1)+' m';
 if(r.track===12)return t('icing')+' '+r.health+'%';
 if(r.track===13)return pct(r.x,13)+' · '+t('lost')+' '+(r.breaks||0);
 if(r.track===14)return t('birds')+' '+r.flock+'/5';
 if(r.track===15)return t('tossMax')+' '+(r.range||0).toFixed(1)+' m';
 if(r.track>=7){
  const m=(r.distance||0).toFixed(1)+' m';
  if(r.track===8)return '◎ '+M.count(r.tokens)+'/3 · '+m;
  if(r.track===9&&r.error!==undefined)return '◎ '+(r.error>0?'+':'')+(r.error/10).toFixed(1)+' m';
  return r.track===10?'↻ '+(r.flips||0)+' · '+m:m;
 }
 if(r.track===3)return r.error===undefined?t('unthrown'):'◎ ±'+Math.abs(Math.round(r.error));
 if(r.track===4)return t('egg')+' '+r.health+'%';
 if(r.track===5)return '⬡ '+M.count(r.tokens)+'/3 · '+t('air')+' '+secs(r.airtime||0);
 return t('nuts')+' '+M.count(r.tokens)+'/3';
}
function report(r,show=false){
 if(!r)return;
 const win=r.done==='win',privateRun=r.d.i===4,next=(r.track+1)%M.tracks.length;
 modal(t(win&&r.rider?'rolling':win&&r.track===15?'salvage':win&&r.track>=7&&r.track<=11?'landed':win&&r.track===3?'bull':r.done),'<div class="stats">'+t('track'+r.track)+' · '+stars(r.score)+'</div>'+
  '<canvas id="movie" width="1200" height="510"></canvas><div class="row"><button id="play">▶ '+t('replay')+'</button><input id="seek" style="min-width:50px;flex:1" type="range" min="0" max="'+(r.frames.length-1)+'" aria-label="'+t('replay')+'"></div>'+
  '<div class="card"><div class="row"><b>'+t(r.d.i)+(r.track>=7||r.track===3?'':' · '+pct(r.x,r.track))+'</b><b>'+metric(r)+'</b><b>'+secs(r.time)+(r.track>=7||[3,5].includes(r.track)?'':' / '+secs(M.tracks[r.track].par))+'</b></div>'+
  (r.prior?'<p class="compare">'+t(r.prior.score?'best':'last')+' · '+(r.track>=7?metric(r.prior):r.prior.score?stars(r.prior.score)+' '+secs(r.prior.time):pct(r.prior.x,r.track))+'</p>':'')+'<p>'+(win?r.track>=7||[3,4,5].includes(r.track)?t('goal'+r.track):(r.tokens===7?'★ ':'☆ ')+t('nuts')+' · '+(r.time<=M.tracks[r.track].par?'★ ':'☆ ')+t('target')+(privateRun?'':' · '+total()):t(r.reason))+'</p>'+(privateRun?'<p>'+t('private')+'</p>':'')+'</div>'+
  (r.newBadges?.length?'<div class="snapline">★ '+r.newBadges.map(j=>t('badge'+j)).join(' · ')+'</div>':'')+(win&&Forge.match(r.d,r.track)?'<div class="snapline">✓ '+t('daily')+'</div>':'')+(r.crash?'<div class="snapline">'+t('snap'+(r.track===12?1:r.track===14?2:r.track===15?3:r.track===11?4:r.track%4))+'</div>':'')+
  (r.built||r.escaped||r.crash?'<div class="gazette"><canvas id="witness"></canvas><span><small>'+t('gazette')+'</small>'+t(r.built?'newsFix':r.escaped?'newsPod':'news'+(r.track%3))+'</span></div>':'')+
  actions(!show&&history.length&&run?.time>.3?btn('rewind',t('rewind')):'',btn('edit',t('garage')),r.track>=11||r.d.train?.length?btn('rebuild',t('construct'),'green'):r.track>=7||r.d.parts?.length?btn('modify',t('kit'),'green'):'',btn('retry',t('again'),'red'),privateRun?'':btn('raceCode',t('code')))+(win&&!show?actions(btn('continue',t('track'+next)+'  ➜','green')):''),win?'prize':'oops');
 if($('rewind'))$('rewind').onclick=rewind;
 if($('witness'))Junk.prop(A.setup($('witness'),95,103),r.built?11:9,47,52,r.built?67:86);
 const base=M.spawn(r.d,r.track);
 if(r.road&&r.road!==M.tracks[6].road){const old=M.tracks[6].road;M.setRoad(r.road);base.t={...M.tracks[6]};M.setRoad(old)}
 $('movie').classList.toggle('snapshot',!!r.crash);
 let index=r.frames.length-1;
 function paint(){
  A.race($('movie'),{...base,...M.pose(r.frames[index]),time:(index+(r.cut||0))/12},privateRun?photo:null,null,0,true,settings.reduce);
  $('seek').value=index;
 }
 function stop(){clearInterval(timer);timer=null;$('play').textContent='▶ '+t('replay')}
 paint();stop();
 $('play').onclick=()=>{
  if(timer)return stop();
  if(index===r.frames.length-1)index=0;
  paint();$('play').textContent='Ⅱ '+t('pause');
  timer=setInterval(()=>{if(++index>=r.frames.length){index--;stop();return}paint()},1000/12);
 };
 $('seek').oninput=()=>{stop();index=+$('seek').value;paint()};
 $('edit').onclick=workshop;
 if($('rebuild'))$('rebuild').onclick=()=>{workshop();if(show){d=structuredClone(r.d);track=r.track;refresh();draw()}assemble()};
 if($('modify'))$('modify').onclick=()=>{workshop();kit()};
 if($('continue'))$('continue').onclick=()=>{workshop();if(next===6)road();else if(next>=16)pick(next);else choose(next)};
 $('retry').onclick=()=>{if(r.road&&r.road!==M.tracks[6].road){challenge(M.code(r.d,r.track,r.road));return}const trial=d!==builds[d.i];track=r.track;d=structuredClone(r.d);if(d.i<4&&!trial)builds[d.i]=d;refresh();remember();start()};
 if($('raceCode'))$('raceCode').onclick=()=>challenge(M.code(r.d,r.track,r.road),r);
 if(show)$('play').click();
}
$('replay').onclick=()=>report(lastRun(),true);
const keys={KeyG:'aux',KeyX:'rescue',KeyV:'eject',KeyC:'care',KeyJ:'release',KeyF:'fire',KeyE:'skill',KeyW:'gas',ArrowUp:'gas',Space:'gas',KeyS:'brake',ArrowDown:'brake',KeyA:'up',ArrowLeft:'up',KeyD:'down',ArrowRight:'down'};
function hold(source,key){
 if(!run||fieldOpen||ui.open||run.done)return;
 if(key==='eject'&&!run.sos&&M.canLaunch(run))key='launchPod';
 if(key==='launchPod'){if(!M.canLaunch(run))return;launchTap=true}
 if(key==='aux'&&$('auxiliary').hidden)return;
 if(key==='fire'&&$('fire').hidden)return;if(key==='rescue'||key==='eject'){
  if(!run.sos)return;
  if(key==='eject'){if(!run.ejectable)return;ejectTap=true}else kickTap=true;
 }
 if(key==='care'){if($('care').hidden)return;careTap=true}if(key==='release'){if($('release').hidden)return;pinTap=true}if(key==='skill'){if($('skill').hidden)return;skillTap=true}active.set(source,key);
 document.querySelector('[data-input="'+key+'"]').classList.add('held');
}
for(const el of document.querySelectorAll('[data-input]')){
 // Pedals use pointer events only. Suppress the compatibility click before a
 // result dialog can appear under a finger that is still holding the pedal.
 el.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);hold(e.pointerId,el.dataset.input)};
 el.oncontextmenu=e=>e.preventDefault();
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>release(e.pointerId);
}
window.onkeydown=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||$('bay'))return;
 if(ui.open){
  if(e.code==='KeyZ'&&$('rewind')&&!e.repeat&&!e.target.matches('input,select'))$('rewind').click();
  if(e.code==='KeyR'&&$('retry')&&!e.repeat)$('retry').click();
  return;
 }
 if(!run){
  if(e.target===bench&&e.code.startsWith('Arrow')){
   e.preventDefault();const [x,y]=d.w[axle];moveWheel(x+(e.code==='ArrowRight'?2:e.code==='ArrowLeft'?-2:0),y+(e.code==='ArrowDown'?2:e.code==='ArrowUp'?-2:0));remember();
  }else if(e.target===bench&&e.code==='Enter')start();
  return;
 }
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
 if(e.code==='KeyB'&&!e.repeat){e.preventDefault();openField();return}
 if(e.code==='KeyZ'&&!e.repeat&&run.time>.3){e.preventDefault();rewind();return}
 if(e.code==='KeyQ'&&track>=7&&!e.repeat){e.preventDefault();$('slow').click();return}
 if(e.code==='KeyR'&&!e.repeat){start();return}
 if(e.code==='Space'&&e.target.matches('button')&&e.target.dataset.input===undefined)return;
 const key=(e.code==='Space'||e.code==='Enter')&&e.target.dataset.input||keys[e.code];
 if(key){e.preventDefault();if(!e.repeat)hold(e.code,key)}
};
window.onkeyup=e=>release(e.code);
window.onblur=()=>{paused=true;release();last=0;mix();if(run?.time)pause()};
window.onfocus=()=>{paused=false;mix()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.onblur();else window.onfocus()});
for(const name of ['pointerdown','keydown'])window.addEventListener(name,()=>{paused=false;awake=true;mix()},true);
function loop(now){
 requestAnimationFrame(loop);
 if(ui.open||paused||fieldOpen||document.hidden){last=0;return}
 const dt=last?Math.min(.09,(now-last)*.001):0;last=now;clock+=dt;
 if(!run){
  if(action&&!pointer&&now>actionEnd){action=0;draw()}
  return;
 }
 if(run.done){
  if(finishAt&&now-finishAt>(settings.reduce?20:run.crash?1540:540)){finishAt=0;report(lastRun());return}
  if(finishAt)draw();return;
 }
 if((!run.time||run.holdForKey)&&!active.size&&!skillTap&&!pinTap&&!careTap&&!launchTap)return;run.holdForKey=false;
 const tumbling=!settings.reduce&&run.wreckAt!=null&&run.time-run.wreckAt<.92&&!run.sos;
 budget+=dt*(tumbling?.37:!run.sos&&track>=7&&settings.slow&&(run.x>300||track===16)?.5:1);
 const k=inputs(),gather=run.found||0,saved=run.rescued,smash=run.smash,tokens=run.tokens,hit=run.hit,breaks=run.breaks,charges=run.charges;
 while(budget>=M.dt&&!run.done){
  M.step(run,k);k.launchPod=launchTap=k.eject=k.rescue=kickTap=ejectTap=skillTap=pinTap=careTap=false;budget-=M.dt;
  if(Math.floor(run.time*12)>=recording.length||run.done)recording.push(M.frame(run));
 }
 if(!run.done)checkpoint();
 if(!saved&&run.rescued)click(324,.065,.23);
 if(run.found>gather&&(!run.lastClink||run.time-run.lastClink>.19)){click(660,.046,.098);run.lastClink=run.time}
 if(run.smash>smash)click(548+run.smash*14,.036,.12);
 if(run.tokens!==tokens)click(811,.075,.2);
 if(run.charges<charges)click(446,.065,.19);
 if(run.breaks>breaks)click(91,.085,.21);
 if(run.hit!==hit)click(95,.067,.2);
 if(run.done)finish();
 draw();
}

function challenge(value='',r){
 modal(t('code'),'<input type="text" id="entry" autocomplete="off" spellcheck="false" maxlength="760" aria-label="'+t('code')+'" placeholder="AW2-…"><div id="preview" class="card"></div>'+
 actions(btn('ok',t('cancel')),supports('ui.reviewContext')?btn('share'):'',btn('apply',t('try'),'green'))+'<span id="err" role="status"></span>');
 const input=$('entry');input.value=value;
 function update(){
  const a=M.parse(input.value);
  $('apply').disabled=!a;
  if($('share'))$('share').hidden=!a||input.value!==value||!value;
  text('preview',a?t(a.d.i)+' · '+t('track'+a.track)+(a.d.pod?' · '+t('pod')+' '+t(a.d.pod.i):'')+' · '+t('wheel')+' × '+a.d.w.length+' · '+t('power')+' '+a.d.power+' · '+t('spring')+' '+a.d.spring+(a.track>=7&&a.track<=11?' · '+t('ramp')+' '+(a.d.ramp||24)+'°':'')+(a.d.parts?.length?' · '+a.d.parts.map(q=>t('part'+q[0])).join(' / '):''):input.value?t('invalid'):d.i===4?t('private'):t('code'));
  if(a){
   $('preview').insertAdjacentHTML('afterbegin','<canvas id="sample" width="420" height="214"></canvas>');
   const c=A.setup($('sample'),420,214),g=M.geometry(a.d),scale=Math.min(2,187/Math.max(...a.d.w.map(q=>Math.abs(q[0])+M.extent(q))),118/Math.max(...a.d.w.map(q=>q[1]+6+M.extent(q))));
   if(a.road){$('preview').insertAdjacentHTML('beforeend','<canvas class="roadPreview" id="sketchRoad" width="460" height="80"></canvas>');A.preview($('sketchRoad'),a.road)}
   if(a.d.train?.length||a.d.pod)Mischief.drawBuild(c,a.d,null,420,214);else{c.translate(210,a.d.parts?.length?110:89);const k=a.d.parts?.length?Math.min(scale,1.04):scale;c.scale(k,k);
   A.car(c,a.d,g,{x:g.cx,y:g.cy,a:0,spin:[0,0],s:[0,0]})}
  }
 }
 update();input.oninput=update;input.onclick=()=>input.select();
 input.onkeydown=e=>{if(e.key==='Enter')$('apply').click()};
 $('apply').onclick=()=>{
  const a=M.parse(input.value);if(!a)return;
  if(a.road)useRoad(a.road);d=a.d;builds[d.i]=d;photo=tempRun=null;track=a.track;remember();workshop();
 };
 if($('share'))$('share').onclick=async()=>{
  const a=M.parse(input.value);if(!a)return;
  const el=$('share');el.disabled=true;
  sharePick=item(a.track,a.d,r);
  try{if(!(await host.ui.reviewContext()).ok)throw Error()}
  catch{if($('err'))text('err',t('fail'))}
  finally{el.disabled=false}
 };
}
$('code').onclick=()=>challenge(d.i===4?'':M.code(d,track));
function trace(usePhoto){
 modal(t(usePhoto?'photo':4),'<div class="card">'+t('trace')+' '+t('local')+'</div>'+
  (usePhoto?'<div class="picker"><label for="file">'+t('choose')+'<input id="file" type="file" accept="image/jpeg,image/webp,image/png" aria-label="'+t('choose')+'"></label><span id="filename" dir="auto" role="status">PNG · JPG · WebP</span></div>':'')+
  '<canvas id="trace" width="780" height="480" tabindex="0"></canvas><span class="error" id="error" role="alert"></span>'+
  actions(btn('undo'),btn('clear'),btn('build',t('build'),'green')));
 const cam=$('trace'),w=780,h=480;
 cam.setAttribute('aria-label',t('trace')+' '+t('keys'));
 let pts=[],source=null,pId,loading=0,cursor=null;
 ui.addEventListener('close',()=>{source?.close();source=null},{once:true});
 function paint(){
  const c=cam.getContext('2d');
  c.fillStyle='#214a47';c.fillRect(0,0,w,h);
  for(let x=15;x<w;x+=30)for(let y=15;y<h;y+=30){c.fillStyle='#f9eac650';c.fillRect(x,y,3,3)}
  if(source){
   const s=Math.min(w/source.width,h/source.height);
   c.drawImage(source,(w-source.width*s)/2,(h-source.height*s)/2,source.width*s,source.height*s);
  }
  if(pts.length){
   c.beginPath();for(const p of pts)c.lineTo(...p);
   c.lineWidth=6;c.strokeStyle='#ffbf4c';c.stroke();c.closePath();c.fillStyle='#ffe6aa42';c.fill();
   c.setLineDash([8,7]);c.strokeStyle='#fff4ce';c.lineWidth=3;c.stroke();c.setLineDash([]);
   c.fillStyle='#ff8048';c.beginPath();c.arc(...pts[0],10,0,7);c.fill();
  }
  if(cursor){
   const [x,y]=cursor;c.strokeStyle='#ffedaa';c.lineWidth=3;c.beginPath();
   c.moveTo(x-13,y);c.lineTo(x+13,y);c.moveTo(x,y-13);c.lineTo(x,y+13);c.stroke();
  }
  $('build').disabled=pts.length<3||usePhoto&&!source;
  $('clear').disabled=$('undo').disabled=!pts.length;
 }
 cam.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','Space','Backspace'].includes(e.code))return;
  e.preventDefault();cursor??=[w/2,h/2];
  const step=e.shiftKey?8:30;
  cursor[0]=M.clamp(cursor[0]+step*((e.code==='ArrowRight')-(e.code==='ArrowLeft')),0,w);
  cursor[1]=M.clamp(cursor[1]+step*((e.code==='ArrowDown')-(e.code==='ArrowUp')),0,h);
  if(e.code==='Backspace')pts.pop();
  else if((e.code==='Enter'||e.code==='Space')&&!e.repeat&&pts.length<160)pts.push([...cursor]);
  paint();
 };
 cam.onblur=()=>{cursor=null;if(cam.isConnected)paint()};
 function mark(e){
  const [a,b]=point(cam,e),x=M.clamp(a*w,0,w),y=M.clamp(b*h,0,h),last=pts.at(-1);
  if(!last||Math.hypot(last[0]-x,last[1]-y)>12){
   pts.push([x,y]);if(pts.length>160)pts=pts.filter((p,i)=>!(i%2));paint();
  }
 }
 cam.onpointerdown=e=>{if(e.button)return;cursor=null;pId=e.pointerId;cam.setPointerCapture(pId);mark(e)};
 cam.onpointermove=e=>{if(pId===e.pointerId)mark(e)};
 cam.onpointerup=cam.onpointercancel=cam.onlostpointercapture=()=>{pId=null};
 $('clear').onclick=()=>{pts=[];paint()};$('undo').onclick=()=>{pts.pop();paint()};
 if(usePhoto)$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const key=++loading;text('filename',file.name);
  source?.close();source=null;pts=[];paint();
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12582912)throw Error();
   const bm=await createImageBitmap(file);
   if(!cam.isConnected||key!==loading){bm.close();return}
   if(bm.width*bm.height>32000000){bm.close();throw Error()}
   source=bm;paint();text('error','');
  }catch{if(cam.isConnected&&key===loading)text('error',t('badPhoto'))}
 };
 $('build').onclick=()=>{
  const box=M.bounds(pts),s=Math.min(155/box.w,106/box.h),base=M.stock(4);
  base.poly=pts.filter((_,i)=>!(i%Math.ceil(pts.length/80))).map(([x,y])=>[Math.round((x-box.x)*s),Math.round((y-box.y)*s)]);
  if(Math.min(box.w,box.h)<24||!M.valid(base)){text('error',t('wrong'));return}
  base.w=base.w.map((q,i)=>[(i?1:-1)*Math.round(Math.min(56,box.w*s*.36)),Math.round(box.h*s*.35),22]);separate(base);
  photo=null;
  if(source){
   cursor=null;pts=[];paint();photo=document.createElement('canvas');photo.width=Math.ceil(box.w);photo.height=Math.ceil(box.h);
   photo.getContext('2d').drawImage(cam,box.x,box.y,box.w,box.h,0,0,photo.width,photo.height);
   source.close();
  }
  d=base;tempRun=null;sharePick=null;close();refresh();pose();tip(t('private'));
 };
 paint();
}
function context(ctx){
 const msg=ctx.handoff;
 if(ctx.surface!=='panel'||!msg?.id||msg.id===accepted)return;
 accepted=msg.id;
 if(M.parse(msg.text||''))challenge(msg.text);
}
await Promise.all([restore().catch(unavailable),A.ready]);
translate();draw();
const header=document.querySelector('header'),rack=$('rack');
const refit=new ResizeObserver(()=>requestAnimationFrame(()=>{
 const h=Math.ceil(header.getBoundingClientRect().height+rack.getBoundingClientRect().height)+3;
 $('game').style.setProperty('--occupied',h+'px');
}));
refit.observe(header);refit.observe(rack);
$('game').inert=false;document.documentElement.dataset.ready='yes';
if(host?.ui){host.ui.onContextChange(context);context(host.ui.getContext())}
new ResizeObserver(()=>requestAnimationFrame(()=>{draw();for(const el of document.querySelectorAll('#bodies canvas'))A.thumb(el,builds[el.parentNode.dataset.car])})).observe($('game'));
requestAnimationFrame(loop);
})();
