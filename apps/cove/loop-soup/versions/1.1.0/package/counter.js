'use strict';
const glyphs={
  open:'M2 19V5h7l2 3h10v3M2 19l3-8h17l-3 8H2Z',
  camera:'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  shelf:'M3 4h18v16H3ZM3 9h18M9 13h6',
  sound:'M9 17V5l12-2v12M9 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 15a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
  mute:'M9 17v-5m0-6V5l12-2v11M9 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0M3 3l18 18',
  settings:'M3 6h3m4 0h11M3 12h10m4 0h4M3 18h4m4 0h10M6 4h4v4H6ZM13 10h4v4h-4ZM7 16h4v4H7Z',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 2.8 0 1 1 4 3q-1 .5-1 2m0 3h.1',
  prev:'M5 5v14M19 5 9 12l10 7Z',next:'M19 5v14M5 5l10 7-10 7Z',play:'M6 4v16l14-8Z',pause:'M6 5h4v14H6zM15 5h4v14h-4z',
  loop:'M3 12V9a3 3 0 0 1 3-3h14m-4-4 4 4-4 4M21 12v3a3 3 0 0 1-3 3H4m4-4-4 4 4 4',
  seam:'M3 5h6v14H3zM15 5h6v14h-6zM12 3v1m0 4v1m0 4v1m0 4v2',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
  undo:'M4 10h11a6 6 0 0 1 0 12M4 10l6-6m-6 6 6 6',redo:'M20 10H9a6 6 0 0 0 0 12M20 10l-6-6m6 6-6 6',
  crop:'M6 2v16h16M2 6h16v16',
  style:'M3 8V5h13v3M9.5 5v14M6 19h7M18 10v7m-3-3.5h6',
  budget:'M4 20a10 10 0 1 1 16 0ZM12 15l5-6M5 13h1M8 8l1 1m3-3v1m6 6h1',
  right:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
  share:'M3 4h18v13H10l-5 4v-4H3ZM8 10h.1m4 0h.1m4 0h.1',
  save:'M4 3h13l3 3v15H4ZM8 3v6h8V3M8 21v-7h8v7',
  saveFile:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',
  recipes:'M3 6q4-3 9 0 5-3 9 0v14q-4-3-9 0-5-3-9 0ZM12 6v14',
  render:'M2 14h20q-2 7-10 7T2 14ZM7 10q-3-2 0-4t0-4m5 8q-3-2 0-4t0-4m5 8q-3-2 0-4t0-4',
  spark:'M12 2q0 9 10 10-10 1-10 10-1-9-10-10 9-1 10-10Z', done:'M3 13l6 6L21 5', remove:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7',
  stack:'M2 7l10-4 10 4-10 4ZM2 12l10 4 10-4M2 17l10 4 10-4'
};
const icon=k=>glyphs[k]?'<svg aria-hidden="true" viewBox="0 0 24 24" class="i-'+k+'"><path d="'+glyphs[k]+'"/></svg>':'';
const t=k=>words[prefs.lang]?.[k]??words.en[k]??k;
const btn=(k,kind='',symbol='',label=k)=>'<button type="button" data-do="'+k+'" class="'+kind+'" aria-label="'+esc(t(label))+'" title="'+esc(t(label))+'">'+icon(symbol)+(kind.includes('round')?'':'<span>'+esc(t(label))+'</span>')+'</button>';
const round=(k,s=k,label=k)=>btn(k,'round',s,label);
const formatName=k=>k==='webm'?'WebM':'MP4';
const timeText=n=>n.toFixed(2)+t('seconds');
const clockText=i=>timeText(i*(file.kind==='photo'?edit.hold:1/file.rate));
const kv=(k,v)=>'<div class="kv"><strong>'+t(k)+'</strong><span>'+esc(v)+'</span></div>';
const field=(key,value,min,max,step=1,label=key,suffix='')=>'<label class="range"><span>'+t(label)+'</span><output>'+value+suffix+'</output><input style="--fill:'+(100*(value-min)/(max-min))+'%" aria-label="'+esc(t(label))+'" data-key="'+key+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" data-suffix="'+suffix+'"></label>';
const choices=(key,value,list,extra='')=>'<div class="choices choice-'+key+' '+extra+'">'+list.map(item=>{
  const [v,label]=Array.isArray(item)?item:[item,item];
  return '<button type="button" data-key="'+key+'" data-v="'+v+'" aria-pressed="'+(v===value)+'">'+(key==='lang'?'<small aria-hidden="true">'+v.toUpperCase()+'</small>':'')+esc(t(label))+'</button>';
}).join('')+'</div>';
const check=(key,yes,label=key)=>'<label class="check">'+decal(key)+'<span>'+t(label)+'</span><input type="checkbox" aria-label="'+esc(t(label))+'" data-key="'+key+'" '+(yes?'checked':'')+'></label>';
const digest=r=>JSON.stringify(r);
let file=cat, edit=base(cat),current=0,playing=false,seq=sequence(file,edit),lastTick=0;
let formats=[],saved='',undo=[],redo=[],busy=false,dirty=false,editView=null;
let toastTimer,chefTimer,soundEngine,seenTips=0,resume=false,onCancel,stepDialog,dialogPlay;
const sheet=$('sheet'),stage=$('movie'),music=$('music');
const actions={};
stage.insertAdjacentHTML('beforebegin',projectorWings());
function notice(key,stamp=3200){
  const node=$('status');
  node.hidden=false;node.textContent=t(key);
  node.dataset.mood=/fail|badFile|Rule|unavailable|readOnly|unsavable|retryNote/i.test(key)?'oops':/saved|removed|usedLine|found/.test(key)?'happy':'tip';
  if(sheet.open)sheet.append(node);
  else document.body.append(node);
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>node.hidden=true,stamp);
}
function beep(freq=520,duration=.1,type='sine'){
  if(prefs.mute||!prefs.fx||!window.AudioContext||document.hidden)return;
  try{
    const a=soundEngine??=new AudioContext(),o=a.createOscillator(),g=a.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,a.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq*1.25,a.currentTime+duration);
    g.gain.setValueAtTime(prefs.volume*.0016,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+duration);
    o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+duration);
  }catch{}
}
function radio(state=prefs){
  music.volume=state.volume/100*.62;
  if(state.mute||document.hidden||!document.hasFocus()||!state.volume)music.pause();
  else music.play().catch(e=>{if(e.name!=='AbortError')notice('soundFail')});
}
addEventListener('blur',()=>music.pause());
addEventListener('focus',()=>radio(editView==='sound'?draft:prefs));
document.addEventListener('visibilitychange',()=>radio(editView==='sound'?draft:prefs));
let origin;
function show(title,content,foot='',kind='',cancel=hide,face=0){
  if(!sheet.open){
    stopMeasuring();
    origin=document.activeElement;
    resume=playing;play(false);sheet.showModal();
  }
  sheet.dataset.station=title;
  sheet.dataset.case=kind==='working'?'pot':({
    settings:'switches',sound:'radio',help:'book',shelf:'display',render:'order',addTitle:'order',alt:'order',
    budget:'scale',style:'paint',recipes:'book',loop:'timer',crop:'lens',seam:'splicer',stack:'splicer',
    removeAsk:'warning',newTitle:'warning',camera:'lens',cutWindow:'lens'
  }[title]||'pot');
  const stamp=['settings','sound','help','shelf','alt','addTitle'].includes(title)||kind==='working'
    ?'<img src="art/'+face+'.webp" alt="">':decal(title);
  if($('status')){$('status').hidden=true;document.body.append($('status'))}
  onCancel=cancel;stepDialog=dialogPlay=null;
  sheet.className=kind;
  sheet.innerHTML='<div class="checker"></div><div class="cap">'+stamp+'<h2 id="heading">'+esc(t(title==='budget'?'formatSize':title))+'</h2><i class="grille"></i>'+round('close')+'</div><div class="paper">'+content+'</div>'+(foot?'<footer>'+foot+'</footer>':'');
  (sheet.querySelector('[autofocus]')||sheet.querySelector('button')).focus({preventScroll:true});
}
function hide(){
  if($('status'))document.body.append($('status'));
  sheet.close();sheet.innerHTML='';editView=stepDialog=dialogPlay=onCancel=null;
  play(resume);
  if($('measured'))queueMeasure();
  const last=origin;origin=null;
  queueMicrotask(()=>{
    if(sheet.open||!last||last===document.body)return;
    const key=last.dataset.do;
    const returnTo=last.isConnected?last:key&&document.querySelector('#app [data-do="'+key+'"]');
    (returnTo||document.querySelector('#app [data-do=style]'))?.focus({preventScroll:true});
  });
  if(pendingLine&&!pendingLine.busy)requestAnimationFrame(()=>{if(!sheet.open&&!$('suggestion').hidden)$('suggestion').scrollIntoView({block:'nearest'})});
}
sheet.addEventListener('cancel',e=>{e.preventDefault();onCancel?.()});
function confirmEdit(ok,importing=false){
  if(!dirty)return ok();
  const mayKeep=importing&&(edit.text||selectionMood(edit)!=='plain');
  show('newTitle','<div class="caution"><img src="art/1.webp" alt=""><div class="proof"></div></div><strong class="receiptName"></strong><p>'+t(canSave()?'newNote':'unsavable')+'</p>'+(mayKeep?check('keepLine',true):''),btn('close','','','cancel')+(canSave()?btn('save','mint','save'):'')+btn('replace','red'),'',
    hide,1);
  sheet.querySelector('.proof').append(snapshot(file,edit,current,360));
  sheet.querySelector('.receiptName').textContent=sourceName();
  actions.replace=()=>{
    const carry=sheet.querySelector('input[data-key=keepLine]')?.checked?edit:null;
    hide();ok(carry);
  };
}
async function run(title,fn,error,allowCancel=true){
  if(busy)return;
  busy=true;
  const ctrl=new AbortController();
  const abort=()=>{if(allowCancel)ctrl.abort()};
  show(title,'<div class="wait"><div class="hotplate"><i></i><img src="art/chef.webp" alt=""></div><progress id="meter" aria-label="'+esc(t(title))+'" max="1"></progress><strong role="status" id="pass"></strong></div>',allowCancel?btn('abort','','close'):'','working',abort);
  actions.abort=abort;
  if(!allowCancel){
    sheet.querySelector('[data-do=close]').hidden=true;
    $('heading').tabIndex=-1;$('heading').focus();
  }
  const progress=(v,label='')=>{if($('meter')){$('meter').value=v;$('pass').textContent=label||Math.round(v*100)+'%'}};
  try{
    const after=await fn(ctrl.signal,progress);
    if(allowCancel)ctrl.signal.throwIfAborted();
    busy=false;hide();
    after?.();
  }catch(e){
    busy=false;hide();
    notice(e.name==='AbortError'?'cancelled':error,4900);
  }
}
function applyTheme(){
  document.documentElement.lang=({zh:'zh-Hans'})[prefs.lang]||prefs.lang;
  document.documentElement.classList.toggle('large',prefs.large);
  document.documentElement.classList.toggle('reduce',prefs.reduce);
}
function setSource(newFile,r=newFile===cat?sampleRecipe():base(newFile),fromShelf=0){
  activeVersion=fromShelf;typing=false;
  file=newFile;edit=r;
  if(!formats.includes(edit.format))edit.format=formats[0]||'webm';
  saved=fromShelf?digest(edit):'';dirty=!fromShelf&&file.kind!=='cat';
  undo=[];redo=[];current=0;
  paintAll();play(!prefs.reduce);beep(606);
}
function commit(r,prior=edit){
  typing=false;
  if(digest(prior)===digest(r))return;
  undo.push(prior);if(undo.length>60)undo.shift();redo=[];
  installEdit(r);beep(455);
}
function installEdit(r){
  edit=r;dirty=saved!==digest(r);current=0;
  refresh();drawTrack();
}
function paintAll(){
  applyTheme();
  document.documentElement.classList.toggle('compactHost',lightPanel());
  $('files').innerHTML=lightPanel()?btn('recipes','red','recipes'):btn('open','red','open')+(supports('camera.capture')?round('camera'):'');
  $('utility').innerHTML=btn('shelf','','shelf')+round('sound',prefs.mute?'mute':'sound')+round('help')+round('settings');
  $('controls').innerHTML=round('play')+round('prev')+round('next')+'<output id="counter"></output><div class="grow"></div>'+btn('seam','seam','seam')+round('expand');
  $('controls').querySelector('[data-do=play]').classList.add('mainplay');
  $('tracktop').innerHTML='<strong id="forkinfo"></strong><div class="grow"></div>'+(file.kind==='photo'?btn('stack','','stack'):'')+round('undo')+round('redo');
  $('chef').setAttribute('aria-label',t('tip'));
  $('chef').title=t('tip');
  ticket();
  loadRecent().catch(()=>{});
  drawIncoming();
  $('drop').textContent=t('pickInfo');
  $('filmGate').querySelector('span').textContent=t('finalFrame');
  refresh();drawTrack();play(playing);
}
function badge(theme){
  const image=canvas(116,116);
  image.setAttribute('aria-hidden','true');
  drawSpecial(image.getContext('2d'),theme,.12,true);
  return image;
}
function refresh(){
  seq=sequence(file,edit);
  const r=edit;
  syncTicket();
  const {width,height}=shape(file,r,960);
  document.documentElement.classList.toggle('portraitFilm',height>width);
  $('filmGate').style.setProperty('--ratio',width/height);
  stage.title=height>width?t('frameHelp'):'';
  stage.setAttribute('aria-label',t('preview')+(stage.title?' · '+stage.title:''));
  if(stage.width!==width||stage.height!==height){stage.width=width;stage.height=height}
  updateMarks();paint(0);
}
function updateMarks(){
  $('forkinfo').textContent=t('start')+'  '+clockText(edit.a)+'   /   '+t('end')+'  '+clockText(edit.b+1);
  $('marks').innerHTML='<span>'+clockText(0)+'</span><b>'+seq.length+' '+t('frames')+' · '+timeText(seq.duration)+'</b><span>'+clockText(edit.order.length)+'</span>';
  const n=edit.order.length;
  for(const [id,k] of [['forkA','a'],['forkB','b']]){
    const a=k==='a',node=$(id);
    node.setAttribute('aria-label',t(a?'start':'end'));
    node.setAttribute('aria-valuenow',edit[k]+1);
    node.setAttribute('aria-valuemin',a?1:edit.a+1);
    node.setAttribute('aria-valuemax',a?edit.b+1:n);
    node.style.left=(edit[k]+(a?0:1))/n*100+'%';
    node.innerHTML='<svg viewBox="0 0 32 53" aria-hidden="true"><path d="M5 2h3l1 15h3l1-15h5l1 15h3l1-15h4v18q0 6-7 9l1 17q0 5-5 5t-5-5l1-17Q5 26 5 20Z" fill="#fff1cb" stroke="#261b12" stroke-width="2.4"/></svg>';
  }
  $('roll').style.setProperty('--a',edit.a/n*100+'%');
  $('roll').style.setProperty('--b',(edit.b+1)/n*100+'%');
  $('trim').style.left=edit.a/n*100+'%';$('trim').style.right=(n-edit.b-1)/n*100+'%';
}
function drawTrack(){
  const c=$('thumbs'),ctx=c.getContext('2d'),n=edit.order.length;
  const portrait=file.w<file.h;
  const slots=clip(Math.round($('roll').clientWidth/(portrait?34:74)),4,26);
  const photos=file.kind==='photo',count=photos?Math.min(n,slots):slots;
  const w=c.width/count,h=c.height;
  ctx.fillStyle='#211912';ctx.fillRect(0,0,c.width,h);
  for(let i=0;i<count;i++){
    const index=count===1?0:Math.round(i/(count-1)*(n-1));
    const f=raw(file,edit.order[index]);
    if(portrait||photos){
      // A whole portrait in its own cell. Include top and bottom landmarks
      // and keep the source aspect ratio even for a four-picture roll.
      const cell=$('thumbs').clientWidth/count,viewH=$('thumbs').clientHeight;
      const ratio=file.w/file.h,drawH=Math.min(viewH,Math.max(1,cell-2)/ratio);
      const drawW=drawH*ratio;
      const W=drawW/cell*w,H=drawH/viewH*h;
      ctx.fillStyle=i%2?'#4f3a2f':'#39271f';ctx.fillRect(i*w+1,0,w-2,h);
      ctx.drawImage(f,i*w+(w-W)/2,(h-H)/2,W,H);
      if(photos&&cell>68){
        ctx.fillStyle='#f6d9a3';ctx.font='bold '+Math.ceil(11*h/viewH)+'px monospace';
        ctx.fillText(index+1,i*w+8*w/cell,32);
      }
    }else{
      const s=Math.max(w/file.w,h/file.h);
      ctx.drawImage(f,(file.w-w/s)/2,(file.h-h/s)/2,w/s,h/s,i*w+2,0,w-4,h);
    }
  }
}
function paint(i,exact){
  current=clip(i,0,seq.length-1);
  const ctx=stage.getContext('2d'),at=exact??seq.index(current);
  if(exact==null)outputFrame(ctx,file,edit,current,seq);else drawFrame(ctx,file,edit,at,-1,0,true,current/seq.length);
  $('needle').style.left=(at+.5)/edit.order.length*100+'%';
  $('counter').textContent=timeText(current/seq.fps)+' / '+timeText(seq.duration);
}
function play(yes){
  playing=yes;lastTick=performance.now();
  const button=document.querySelector('#controls [data-do=play]');
  if(!button)return;
  const label=yes?'pause':'play';
  button.innerHTML=icon(label);button.title=t(label);button.setAttribute('aria-label',t(label));
}
function tick(now){
  if(playing&&!document.hidden&&!sheet.open){
    const step=Math.floor((now-lastTick)*seq.fps/1000);
    if(step>0){paint((current+step)%seq.length);lastTick+=step*1000/seq.fps}
  }
  if(sheet.open&&!document.hidden)stepDialog?.(now);
  requestAnimationFrame(tick);
}
function nudge(k,v){
  const r={...edit};
  r[k]=k==='a'?clip(v,0,r.b):clip(v,r.a,r.order.length-1);
  return r;
}
let drag=null;
$('roll').onpointerdown=e=>{
  if(drag||e.button!==0)return;
  e.preventDefault();
  const node=e.target.closest('.fork'),key=node?(node.id==='forkA'?'a':'b'):null;
  const box=$('roll').getBoundingClientRect();
  drag={key,box,start:edit,pointer:e.pointerId,x:e.clientX};
  if(node)node.focus({preventScroll:true});
  $('roll').setPointerCapture(e.pointerId);play(false);
  if(!key)moveFork(e);
};
function moveFork(e){
  if(!drag||e.pointerId!==drag.pointer)return;
  const {key,box,start,x}=drag;
  if(key){
    stopMeasuring();
    const val=start[key]+Math.round((e.clientX-x)/box.width*edit.order.length);
    edit=nudge(key,val);seq=sequence(file,edit);updateMarks();
    paint(key==='a'?0:seq.length-1,edit[key]);
  }else{
    const at=clip(Math.floor((e.clientX-box.left)/box.width*edit.order.length),edit.a,edit.b);
    let best=0;
    for(let i=0;i<seq.length;i++)if(Math.abs(seq.index(i)-at)<Math.abs(seq.index(best)-at))best=i;
    paint(best,at);
  }
}
$('roll').onpointermove=moveFork;
$('roll').onlostpointercapture=()=>{
  if(!drag)return;
  const {key,start}=drag;drag=null;
  if(key){commit(edit,start);syncTicket();paint(key==='a'?0:seq.length-1,edit[key])}
};
$('roll').onpointercancel=()=>{if(drag){edit=drag.start;drag=null;refresh()}};
$('roll').onkeydown=e=>{
  const k=e.target.id==='forkA'?'a':'b';
  const v={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Home:-Infinity,End:Infinity}[e.key];
  if(v){e.preventDefault();e.stopPropagation();play(false);commit(nudge(k,edit[k]+v));paint(k==='a'?0:seq.length-1,edit[k])}
};
Object.assign(actions,{
  close:()=>onCancel?.(),play:()=>play(!playing),next:()=>{play(false);paint((current+1)%seq.length)},
  prev:()=>{play(false);paint((current+seq.length-1)%seq.length)},
  undo:()=>{if(undo.length){redo.push(edit);installEdit(undo.pop())}},
  redo:()=>{if(redo.length){undo.push(edit);installEdit(redo.pop())}},
});
stage.onclick=actions.play;
$('chef').onclick=()=>{
  beep(620+90*(seenTips%3),.16);
  if(++seenTips%5===0){openEditor('style');draft=cleanText(draft,t('secretLine'));draft.sticker=0;renderEditor();notice('secret');return}
  clearTimeout(chefTimer);$('chef').classList.add('jump');$('hint').textContent=t('tip'+(seenTips%3+1));
  chefTimer=setTimeout(()=>{$('chef').classList.remove('jump');$('hint').textContent=t(lightPanel()?'panelHint':file.kind==='cat'?'welcome':'trimHint')},2400);
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');
  if(!el||el.disabled)return;
  const action=actions[el.dataset.do];
  if(action&&$('status')&&!sheet.open)$('status').hidden=true;
  if(action)Promise.resolve().then(()=>action(el)).catch(()=>notice('fail'));
});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')||e.altKey||e.isComposing||e.keyCode===229)return;
  if(sheet.open){
    if(dialogPlay&&e.code==='Space'&&!e.target.closest('button')){e.preventDefault();dialogPlay()}
    return;
  }
  if(e.metaKey||e.ctrlKey){
    if(e.key.toLowerCase()==='z'){e.preventDefault();actions[e.shiftKey?'redo':'undo']()}
    return;
  }
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();actions.play()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();actions[e.key==='ArrowRight'?'next':'prev']()}
});
