'use strict';
// The ticket is the main editor. A named version and a downloaded video are
// deliberately separate: only Save version writes media or the local library.
const playCount=r=>r.plays>1?t('playCount').replace('{n}',r.plays):t('onePlay');
const packageTime=(r,s)=>timeText((r.plays||1)*s.duration);
const printLimit=r=>r.limit%1024===0?r.limit/1024+' MiB':r.limit+' KiB';
const cutTitle=()=>file.name?.replace(/\.(?:mp4|mov|webm|m4v)$/i,'')||t(file.kind==='cat'?'quickTitle':'photo');
const asRecipe=(r,mood)=>{
  const motions={oops:['forward',1],rage:['forward',1.5],heart:['forward',.75],rewindIt:['bounce',1.75],plain:['forward',1]};
  const [mode,speed]=motions[mood];
  const next={...r,mood,mode,speed,blend:0,theme:'plain'};
  delete next.recipe;
  if(next.autoLine)next.text=t(mood+'Line'+(next.lineNumber||0));
  return next;
};
function sampleRecipe(){
  return asRecipe({...base(cat),autoLine:true,lineNumber:0},'oops');
}
const selectionMood=r=>r.mood||'plain';
function cleanText(r,value){
  const state={...r,text:value};
  delete state.autoLine;delete state.lineNumber;delete state.heldText;
  return state;
}
function ticket(){
  const line=$('counterSlip');
  line.innerHTML='<div class="lineName"><label for="quickLine">'+t('yourLine')+'</label>'+btn('quip','link','spark','tryLine')+'</div>'+
    '<div class="pencil"><textarea rows="2" dir="auto" id="quickLine" aria-describedby="letters" placeholder="'+esc(t('captionHint'))+'"></textarea><small id="letters"></small></div>'+
    '<div class="extras">'+btn('toggleText','link','','quickNoText')+btn('style','link','style','style')+'</div>'+
    '<div class="vibe"><strong>'+t('moodLabel')+'</strong>'+(lightPanel()?'':btn('recipes','link','recipes'))+'</div>'+
    '<div class="moodRow" role="group" aria-label="'+t('moodLabel')+'">'+moods.map((m,i)=>
      '<button type="button" data-do="mood" data-mood="'+m+'" title="'+t(m+'Note')+'">'+
      (i===4?'<i>'+icon('close')+'</i>':'<img alt="" src="art/'+moodArt[i]+'.webp">')+
      '<span>'+t(m==='plain'?'neutral':m)+'</span></button>').join('')+'</div>'+
    '<div class="replays"><span>'+t('plays')+'</span><div role="group" aria-label="'+t('plays')+'">'+[1,2,3].map(n=>
      '<button type="button" data-do="plays" data-n="'+n+'" aria-label="'+playCount({plays:n})+'">'+n+'×</button>').join('')+'</div><strong id="duration"></strong></div>';
  const input=$('quickLine');
  input.onfocus=()=>{if(edit.autoLine)requestAnimationFrame(()=>{if(document.activeElement===input&&edit.autoLine)input.select()})};
  input.addEventListener('compositionstart',()=>{line.dataset.composing='true'});
  input.addEventListener('compositionend',()=>{delete line.dataset.composing;typeLine(input)});
  input.oninput=e=>{if(!e.isComposing&&!line.dataset.composing)typeLine(input)};
  input.onblur=()=>{typing=false};
  if(!canExport()){
    $('cook').innerHTML=(canSave()?btn('save','red','save'):'')+'<div class="handover"><strong>'+t('finishMac')+'</strong><p>'+t(canSave()?'nextMac':'nextMedia')+'</p></div>';
  }else{
    $('cook').innerHTML=formats.length?'<div class="previewBytes">'+btn('budget','link','budget','formatSize')+'<output id="measured"></output></div>'+
      '<button type="button" class="red" data-do="quickSave">'+icon('saveFile')+'<span id="quickLabel"></span></button>'+
      (context().phone?'<p>'+t('phoneNote')+'</p>':''):btn('render','red','stack','frameOnly');
  }
  $('menu').innerHTML=[['loop','loop'],['crop','crop'],['budget','budget'],...(canExport()&&formats.length?[['render','stack']]:[])].map(([key,glyph])=>btn(key,'tool',glyph,key==='budget'?'formatSize':key)).join('');
  $('finish').innerHTML=(canSave()&&canExport()?btn('save','','save'):'')+(supports('ui.reviewContext')?btn('share','','share'):'');
}
let typing=false,lastTyped=0;
function typeLine(input){
  const text=input.value.length>96&&edit.text.length===96&&input.value.startsWith(edit.text)?edit.text:clipCaption(input.value);
  if(input.value!==text){input.value=text||edit.text;notice('toastCut',5100);if(!text)return}
  if(edit.text===text)return;
  const now=performance.now();
  if(!typing||now-lastTyped>1200){
    undo.push(edit);if(undo.length>60)undo.shift();
  }
  typing=true;lastTyped=now;redo=[];
  edit=cleanText(edit,text);
  dirty=saved!==digest(edit);
  const at=current;
  syncTicket();paint(at);
}
function syncTicket(){
  const input=$('quickLine');
  if(!input)return;
  if(input.value!==edit.text)input.value=edit.text;
  input.placeholder=t(edit.heldText?'hiddenCaption':'captionHint');
  $('letters').textContent=edit.text.length+' / 96';
  const toggle=$('counterSlip').querySelector('[data-do=toggleText]');
  const hidden=!!edit.heldText;
  toggle.querySelector('span').textContent=t(hidden?'quickRestore':'quickNoText');
  toggle.setAttribute('aria-label',toggle.innerText);toggle.title=toggle.innerText;
  toggle.disabled=!(edit.text||hidden);
  for(const el of $('counterSlip').querySelectorAll('[data-mood]'))el.setAttribute('aria-pressed',el.dataset.mood===selectionMood(edit));
  for(const el of $('counterSlip').querySelectorAll('[data-do=plays]'))el.setAttribute('aria-pressed',+el.dataset.n===(edit.plays||1));
  $('duration').textContent=packageTime(edit,seq);
  for(const k of ['undo','redo'])document.querySelector('[data-do='+k+']').disabled=!(k==='undo'?undo:redo).length;
  $('title').textContent=cutTitle();
  $('title').title=$('title').textContent;
  $('tag').textContent=activeVersion?t(dirty?'changed':'savedHere')+' #'+activeVersion:t(file.kind==='cat'?'sampleTag':'localTag');
  $('hint').textContent=t(lightPanel()?'panelHint':file.kind==='cat'&&!activeVersion?'welcome':'trimHint');
  if($('quickLabel')){
    const budget=$('cook').querySelector('button[data-do=budget]');
    budget.title=t('formatSize')+' · '+formatName(edit.format)+' · '+t('budget')+' '+printLimit(edit);
    budget.setAttribute('aria-label',budget.title);
    $('quickLabel').textContent=t('saveAction')+' '+formatName(edit.format);
    queueMeasure();
  }
}
Object.assign(actions,{
  remix:b=>openSaved(+b.dataset.id),
  plays:b=>commit({...edit,plays:+b.dataset.n}),
  quip:()=>{
    const mood=selectionMood(edit);
    const n=edit.autoLine?((edit.lineNumber||0)+1)%4:edit.text===t(mood+'Line0')?1:0;
    commit({...cleanText(edit,t(mood+'Line'+n)),autoLine:true,lineNumber:n});
    if(!prefs.reduce)play(true);
  },
  toggleText:()=>{
    const text=edit.text;
    const r=cleanText(edit,edit.heldText||'');
    if(text)r.heldText=text;
    commit(r);
  },
  mood:b=>{
    const mood=b.dataset.mood;
    const r=asRecipe(edit,mood);
    if(file.kind==='photo'&&file.n===1){
      r.hold=mood==='plain'?.25:1;
      r.speed=mood==='rage'?1:.5;
    }
    commit(r);
    if(!prefs.reduce){paint(0);play(true)}
    else paint(Math.round((seq.length-1)*.38));
  }
});

// At most one idle render. Never save data while the user is editing. A save
// can use only a byte measurement made for this source and this exact recipe.
let idleJob,measureTimer,stamped;
function stopMeasuring(){
  clearTimeout(measureTimer);
  idleJob?.abort();idleJob=null;
}
function measured(){
  return stamped&&stamped.file===file&&stamped.key===digest(edit)?stamped.result:null;
}
function tight(video){
  return video.size>video.r.limit*1024||video.r.edge<Math.min(352,edit.edge);
}
function showMeasure(video){
  if(!$('measured'))return;
  const note=$('measured');
  const warn=tight(video);
  note.innerHTML=icon('mute')+volumeText(video.size)+' / '+printLimit(edit);
  note.title=t('silent')+' · '+t('measured')+' · '+video.width+' × '+video.height+' · '+video.size.toLocaleString(prefs.lang)+' '+t('bytes')+' · '+t('budget')+' '+printLimit(edit);
  note.setAttribute('aria-label',note.title);
  note.classList.toggle('warn',warn);
  $('quickLabel').textContent=warn?t('adjustClip'):t('saveAction')+' '+formatName(video.r.format);
}
function queueMeasure(){
  stopMeasuring();
  const ready=measured();
  if(ready)return showMeasure(ready);
  stamped=null;
  const output=$('measured');
  output.textContent=t('fitting');output.removeAttribute('aria-label');output.title='';output.classList.remove('warn');
  measureTimer=setTimeout(async()=>{
    if(sheet.open||document.hidden||busy||drag||serving)return;
    const ctrl=idleJob=new AbortController(),key=digest(edit),source=file;
    try{
      const result=await makeVideo(source,edit,ctrl.signal,()=>{});
      if(!ctrl.signal.aborted&&source===file&&key===digest(edit)){
        stamped={file:source,key,result};showMeasure(result);
      }
    }catch{
      if(!ctrl.signal.aborted)output.textContent=t('noSound');
    }finally{if(idleJob===ctrl)idleJob=null}
  },700);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stopMeasuring();
  else if(!sheet.open&&$('measured'))queueMeasure();
});
async function saveMeasured(video,smallOK=false){
  if(!video||video!==measured()||busy||serving)return;
  if(tight(video)&&!smallOK)return offerFit(video);
  if(!video.dataUrl||video.size>edit.limit*1024)return;
  if(sheet.open)hide();
  const button=$('cook').querySelector('[data-do=quickSave]');
  button.disabled=true;
  try{
    const filename='loop-'+selectionMood(edit)+(edit.text?'':'-clean')+'.'+video.r.format;
    await download({name:filename,dataUrl:video.dataUrl});
  }finally{
    button.disabled=false;
    if(!sheet.open&&$('measured'))queueMeasure();
  }
}
function offerFit(v){
  const possible=v?.size<=edit.limit*1024;
  const raise=Math.min(32768,Math.max(edit.limit*2,Math.ceil((v?.size||0)/1024*1.4),512));
  const next=raise>edit.limit?'<button type="button" class="mint" data-do="raise">'+t('increase')+' '+printLimit({limit:raise})+'</button>':'';
  const webm=edit.format==='mp4'&&formats.includes('webm');
  show(v?possible?'tiny':'tooHeavy':'exportChoices',
    '<div class="smallshot"></div>'+(v?kv('actual',volumeText(v.size)+' · '+v.width+' × '+v.height)+kv('budget',printLimit(edit)):'')+
    '<p>'+t(v?'sizeTip':'encodeFail')+'</p><div class="fitActions">'+(v?next:'')+
    (v&&edit.plays>1?btn('fewer','','loop'):'')+(webm?btn('webm','','play','useWebM'):'')+
    btn('shorten','','seam','adjustTrim')+btn('sequence','','stack')+'</div>',
    btn('close','','','cancel')+(possible?btn('tinySave','red','saveFile','saveAction'):''),'',hide,3);
  sheet.querySelector('.smallshot').append(snapshot(file,edit,current,420));
  actions.shorten=()=>{hide();$('forkA').focus()};
  actions.tinySave=()=>saveMeasured(v,true);
  const retry=change=>{hide();commit({...edit,...change});actions.quickSave()};
  actions.raise=()=>retry({limit:raise});
  actions.webm=()=>retry({format:'webm'});
  actions.fewer=()=>retry({plays:1});
}
actions.quickSave=()=>{
  if(!canExport()||busy||serving||sheet.open)return;
  const ready=measured();
  if(ready)return saveMeasured(ready);
  const key=digest(edit),source=file;
  return run('renderWait',async(signal,progress)=>{
    let result;
    try{
      result=await makeVideo(file,edit,signal,(pass,v)=>progress(v,t('attempt')+' '+pass+' · '+Math.round(v*100)+'%'));
    }catch(e){
      if(signal.aborted)throw e;
      return ()=>offerFit(null);
    }
    return ()=>{
      if(key!==digest(edit)||source!==file)return;
      stamped={file:source,key,result};showMeasure(result);
      saveMeasured(result);
    };
  },'encodeFail');
};
async function loadRecent(){
  const box=$('recent');
  const record=database?(await records())[0]:null;
  box.replaceChildren();box.hidden=true;
  if(!record)return;
  const row=await one(record.id);
  if(!row||!supports('media.get')&&JSON.parse(row.source).kind!=='cat')return;
  const button=document.createElement('button');
  button.type='button';button.dataset.do='remix';button.dataset.id=row.id;
  button.innerHTML='<b>'+t('remix')+'</b><span>#'+row.id+' · '+esc(row.name)+'</span>'+icon('right');
  if(row.preview){
    const image=await readImage(row.preview).catch(()=>null);
    if(image){
      const chip=canvas(104,64),w=image.width/4,h=image.height/3;
      const scale=Math.min(104/w,64/h);
      chip.getContext('2d').drawImage(image,0,0,w,h,(104-w*scale)/2,(64-h*scale)/2,w*scale,h*scale);
      button.prepend(chip);
    }
  }
  box.replaceChildren(button);box.hidden=false;
}
