'use strict';
const specials={
  soda:{theme:'soda',mode:'bounce',aspect:'original',speed:1,edge:800,fps:16,blend:0},
  showtime:{theme:'show',mode:'forward',aspect:'wide',speed:1,edge:960,fps:20,blend:.18},
  rush:{theme:'rush',mode:'forward',aspect:'original',speed:1.5,edge:800,fps:20,blend:0}
};
const presets={
  classic:{mode:'forward',aspect:'original',speed:1,edge:800,fps:16,blend:0},
  reaction:{mode:'bounce',aspect:'square',speed:1.5,edge:480,fps:16,blend:0},
  slow:{mode:'forward',aspect:'original',speed:.5,edge:640,fps:16,blend:.18},
  tutorial:{mode:'forward',aspect:'original',speed:1,edge:960,fps:20,blend:0},
  rewind:{mode:'reverse',aspect:'square',speed:1,edge:640,fps:12,blend:0},
  cinema:{mode:'forward',aspect:'wide',speed:1,edge:960,fps:24,blend:.32}
};
const locales=[['en','English'],['zh','简体中文'],['ja','日本語'],['ko','한국어']];
let draft,trial,trialFrame,trialTime,trialPlay=false,seamMode='split',opacity=50,focusPhoto=0,phrase=0,search;
const body=() => sheet.querySelector('.paper');
let lineInReview=null;
const artChoices=d=>choices('theme',d.theme||'plain',['plain','soda',['show','showtime'],'rush'],'themeOptions');
function openEditor(view,line=null){
  lineInReview=line;
  if(line){
    const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'sentence'}):null;
    const raw=line.plain||line.text;
    line.parts=(segmenter?Array.from(segmenter.segment(raw),a=>a.segment):[raw]).flatMap(x=>x.split('\n')).map(x=>x.trim()).filter(x=>x&&x.length<=96);
    line.truncated=raw.length>96;
  }
  editView=view;
  draft=copy(['settings','sound'].includes(view)?prefs:edit);
  if(line)draft=cleanText(draft,line.text);
  trialFrame=current;trialPlay=!prefs.reduce;seamMode='split';focusPhoto=0;opacity=50;
  renderEditor();
}
function previewBox(){
  return '<div class="viewer"><div class="mini"><canvas id="trial"></canvas></div><div class="transport">'+
    round('trial','pause','pause')+round('stepBack','prev','prev')+round('stepAhead','next','next')+
    '<span id="readout"></span><i class="grille"></i></div></div>';
}
function dial(id,value,min,max){
  let ticks='';
  for(let i=0;i<=20;i++)ticks+='<i style="--tick:'+(i*8-80)+'deg"></i>';
  return '<div class="dial" id="'+id+'" aria-hidden="true" style="--turn:'+(-80+160*(value-min)/(max-min))+'deg">'+ticks+'<b></b></div>';
}
function setDial(id,value,min,max){
  $(id)?.style.setProperty('--turn',(-80+160*clip((value-min)/(max-min),0,1))+'deg');
}
function syncScale(k,value){
  if(k==='speed')setDial('speedDial',value,.5,2);
  if(k==='volume')setDial('radioDial',value,0,100);
  if(k==='limit')setDial('sizeDial',Math.log(Math.max(20,value)),Math.log(20),Math.log(32768));
}
function reviewTools(){
  const line=lineInReview;
  if(!line)return '';
  const choose=line.parts.length>1||line.truncated&&line.parts.length;
  return ((line.original?.length>96||line.original!==line.plain)?'<details class="originalLine"><summary>'+t('originalLine')+'</summary><p dir="auto">'+esc(line.original)+'</p></details>':'')+
    (line.truncated?'<p class="cutNote">'+t(line.text?'truncate':'longWord')+'</p>':'')+
    (choose?'<details class="sentenceList" open><summary>'+t('pickSentence')+'</summary>'+line.parts.map((s,i)=>'<button type="button" data-do="sentence" data-i="'+i+'" dir="auto">'+esc(s)+'</button>').join('')+'</details>':'');
}
function editorFields(k,d){
  switch(k){
    case 'settings':return '<div class="languageRack"><h3>'+t('lang')+'</h3>'+choices('lang',d.lang,locales,'langs')+'</div><div class="switchRack">'+check('large',d.large)+check('reduce',d.reduce,'reduced')+'</div><p class="prefNote">'+icon('save')+t('prefHelp')+'</p>';
    case 'sound':return '<div class="tuner"><i></i>'+dial('radioDial',d.volume,0,100)+'<i></i></div>'+field('volume',d.volume,0,100,1,'volume','%')+'<div class="switchRack">'+check('mute',d.mute)+check('fx',d.fx)+'</div><p>'+t('audioHelp')+'</p>';
    case 'loop':return choices('mode',d.mode,['forward','bounce','reverse'])+
      '<div class="speedDeck">'+dial('speedDial',d.speed,.5,2)+field('speed',d.speed,.5,2,.25,'speed','×')+'</div>'+
      (file.kind==='photo'?field('hold',d.hold,.1,1,.05,'hold',t('seconds')):'')+dissolve(d)+'<p>'+t('modeHelp')+'</p>';
    case 'crop':return choices('aspect',d.aspect,['original','square','wide','tall'])+
      field('zoom',d.zoom,1,3,.05,'zoom','×')+field('x',d.x,0,1,.01,'horizontal')+field('y',d.y,0,1,.01,'vertical')+'<p>'+t('dragCrop')+'</p>';
    case 'style':return '<div class="letterPad"><div class="line"><label for="caption">'+t('caption')+'</label><small id="letterCount">'+d.text.length+' / 96</small>'+btn('cue','link','spark')+'</div>'+
      reviewTools()+
      '<textarea id="caption" dir="auto" data-key="text" rows="2" placeholder="'+esc(t('captionHint'))+'">'+esc(d.text)+'</textarea>'+
      choices('ink',d.ink,['white','gold','red'])+'</div>'+field('letter',d.letter,5,17,.5,'textSize')+
      choices('ty',d.ty,[[.16,'upper'],[.5,'mid'],[.84,'lower']])+
      '<h3>'+t('decor')+'</h3>'+artChoices(d)+'<div class="stickerRack"><h3>'+t('stickers')+'</h3><div class="stickers"><button type="button" data-key="sticker" data-v="-1" aria-label="'+t('none')+'" aria-pressed="'+(d.sticker===-1)+'">'+icon('close')+'</button>'+
      stickerNames.map((v,i)=>'<button type="button" data-key="sticker" aria-label="'+t(v)+'" data-v="'+i+'" aria-pressed="'+(d.sticker===i)+'"><img alt="" src="art/'+i+'.webp"></button>').join('')+'</div>'+
      (d.sticker>=0?field('scale',d.scale,15,65,1,'stickerSize','%')+choices('sx',d.sx,[[.2,'left'],[.5,'mid'],[.8,'right']]):'')+'<p>'+t('dragStyle')+'</p></div>';
    case 'budget':return budgetFields(d);
    case 'stack':return '<p>'+t('selectedFrames')+' '+d.order.slice(d.a,d.b+1).map(n=>'#'+(n+1)).join(' · ')+'</p><div class="photos">'+d.order.map((n,i)=>'<button type="button" data-do="photo" data-i="'+i+'" class="'+(i<d.a||i>d.b?'unused':'')+'" aria-pressed="'+(i===focusPhoto)+'"><canvas width="144" height="90"></canvas><span>'+(n+1)+'</span></button>').join('')+
      '</div><div class="line">'+btn('earlier','','back')+btn('later','','right')+round('removeFrame','remove','remove')+'</div>'+field('hold',d.hold,.1,1,.05,'hold',t('seconds'));
    case 'recipes':return '<h3 class="ribbon">'+icon('spark')+t('newMenu')+'</h3><div class="features">'+Object.entries(specials).map(([k,v])=>
      '<button type="button" data-key="recipe" data-v="'+k+'" aria-pressed="'+(d.recipe===k)+'"><canvas aria-hidden="true"></canvas><span><strong>'+t(k)+'</strong><small>'+t(v.mode)+' · '+v.speed+'×</small></span></button>').join('')+'</div><p>'+t('recipeHint')+'</p><div class="recipes">'+Object.entries(presets).map(([k,v],i)=>'<button type="button" data-key="recipe" data-v="'+k+'" aria-pressed="'+(d.recipe===k)+'"><img src="art/'+i+'.webp" alt=""><strong>'+t(k)+'</strong><small>'+v.edge+'px · '+v.fps+' fps</small></button>').join('')+'</div>';
    case 'seam':return seamFields(d);
    default:return '';
  }
}
function dissolve(d){
  return d.mode!=='bounce'?'<h3>'+t('dissolve')+'</h3>'+choices('blend',d.blend,[[0,'hard'],[.18,'mild'],[.32,'long']]):'';
}
function seamFields(d){
  const seq=sequence(file,d);
  return '<div class="line">'+choices('seamMode',seamMode,['split','ghost'])+'<b class="delta">'+t('delta')+' '+difference(file,d).toFixed(1)+'%</b></div>'+
    '<div class="edges '+seamMode+'"><figure><canvas id="tail"></canvas><figcaption>'+t('last')+' · #'+(seq.index(seq.length-1)+1)+'</figcaption></figure>'+
    '<figure><canvas id="head"></canvas><figcaption>'+t('first')+' · #'+(seq.index(0)+1)+'</figcaption></figure></div>'+
    (seamMode==='ghost'?field('opacity',opacity,0,100,1,'mix','%'):'')+
    '<div class="fine">'+['a','b'].map(k=>'<div><b>'+t(k==='a'?'start':'end')+'</b>'+round('less'+k,'back','prev')+'<span>#'+(d[k]+1)+'</span>'+round('more'+k,'right','next')+'</div>').join('')+'</div>'+
    dissolve(d)+'<div class="wrap">'+btn('match','mint','spark')+'</div><p>'+t('matchInfo')+'</p>';
}
function budgetFields(d){
  const sizeOptions=[[100,'100 KiB'],[512,'512 KiB'],[1024,'1 MiB'],[5120,'5 MiB']];
  return (formats.length?'<h3>'+t('format')+'</h3>'+choices('format',d.format,formats.map(x=>[x,formatName(x)]))+(canExport()?'<p class="formatNote">'+t('renderHint')+'</p>':''):'<p>'+t('noCodec')+'</p>')+
    '<div class="register">'+dial('sizeDial',Math.log(Math.max(20,d.limit)),Math.log(20),Math.log(32768))+'<label>'+t('budget')+'<span><input id="limit" aria-label="'+esc(t('budget'))+'" type="number" inputmode="numeric" min="20" max="32768" step="1" value="'+d.limit+'" data-key="limit"> KiB</span></label></div>'+
    choices('limit',d.limit,sizeOptions)+field('edge',d.edge,160,1280,2,'size',' px')+field('fps',d.fps,4,24,1,'fps',' fps')+field('quality',d.quality,20,100,1,'quality','%')+
    check('compare',d.compare,'alt')+'<p>'+t('batchHint')+'</p>';
}
function renderEditor(focus){
  const v=editView,regular=!['settings','sound'].includes(v);
  const expanded=v==='expand';
  const recipe=v==='recipes'?'<div class="picked"><img alt="" src="art/chef.webp"><div><h3>'+t(draft.recipe||'custom')+'</h3><span>'+t(draft.mode)+' · '+draft.speed+'× · '+t(draft.aspect)+'</span><p>'+t('recipeHint')+'</p></div></div>':'';
  const extra=v==='seam'?'<p>'+t('seamHint')+'</p>':v==='budget'?'<p>'+t('budgetHint')+'</p>':recipe;
  const foot=expanded?btn('close','red','done','done'):btn('close','','','cancel')+
    (regular?btn('reset'):'')+btn('apply','red','done');
  const prevScroll=body()?.scrollTop||0;
  const content=regular?'<div class="editor"><div class="view">'+previewBox()+extra+(file.kind==='photo'?'<p id="photoRate"></p>':'')+'</div>'+(expanded?'':'<div class="fields">'+editorFields(v,draft)+'</div>')+'</div>':editorFields(v,draft);
  show(v,content,foot,regular?'wide '+v:'',()=>{
    const selection=lineInReview;
    search?.abort();hide();applyTheme();radio();
    if(selection){draft=null;lineInReview=null;notice('discardLine')}
  },{style:2,crop:1,budget:4,seam:0,sound:4,loop:5,settings:3}[v]??0);
  if(regular){
    if(v==='recipes')for(const [k,special] of Object.entries(specials)){
      const img=sheet.querySelector('button[data-v='+k+'] canvas');
      const shot=snapshot(file,{...draft,...special,x:.5,y:.5,zoom:1},0,320);
      img.width=shot.width;img.height=shot.height;img.getContext('2d').drawImage(shot,0,0);
    }
    if(v==='stack'){
      sheet.querySelectorAll('.photos canvas').forEach((c,i)=>c.getContext('2d').drawImage(raw(file,draft.order[i]),0,0,c.width,c.height));
      for(const [op,disabled] of [['earlier',focusPhoto===0],['later',focusPhoto===draft.order.length-1],['removeFrame',draft.order.length<2]])sheet.querySelector('[data-do='+op+']').disabled=disabled;
    }
    if(v==='seam'){
      const local=sequence(file,draft);
      for(const [id,i] of [['tail',local.length-1],['head',0]]){
        const node=$(id),snap=snapshot(file,draft,i,480,local);
        node.width=snap.width;node.height=snap.height;node.getContext('2d').drawImage(snap,0,0);
      }
      if(seamMode==='ghost')$('head').style.opacity=opacity/100;
      trialFrame=Math.max(0,local.length-Math.min(Math.floor(local.length/2),Math.round(local.fps*.5)));
    }
    if(v==='style')for(const button of sheet.querySelectorAll('.themeOptions button')){
      const key=button.dataset.v;
      if(key!=='plain')button.prepend(badge(key));
    }
    if(v==='style'){
      const tray=sheet.querySelector('.stickerRack');
      sheet.querySelector('.editor').append(tray);
    }
    if(v==='style'||v==='crop')bindPlacement();
    refreshTrial();
    trialTime=performance.now();
    stepDialog=now=>{
      if(!trialPlay||now-trialTime<1000/trial.fps)return;
      trialFrame=(trialFrame+1)%trial.length;
      const windowFrames=Math.min(Math.ceil(trial.length/2),Math.round(trial.fps*.5));
      if(v==='seam'&&trialFrame===windowFrames)trialFrame=trial.length-windowFrames;
      trialTime=now;drawTrial();
    };
    dialogPlay=actions.trial;
  }
  body().scrollTop=prevScroll;
  if(focus)sheet.querySelector(focus)?.focus({preventScroll:true});
}
function refreshTrial(){
  if(!$('trial'))return;
  trial=sequence(file,draft);
  if($('photoRate'))$('photoRate').textContent=trial.fps>draft.fps?t('raised'):trial.fps<draft.fps?t('trimmed'):'';
  const {width,height}=shape(file,draft,editView==='expand'?1280:720);
  $('trial').width=width;$('trial').height=height;
  trialFrame%=trial.length;
  drawTrial();
}
function drawTrial(){
  const c=$('trial');
  outputFrame(c.getContext('2d'),file,draft,trialFrame,trial);
  const {width,height}=shape(file,draft);
  $('readout').textContent=editView==='seam'?'#'+(trial.index(trialFrame)+1)+' · '+(trialFrame<trial.length/2?t('first'):t('last')):
    width+' × '+height+' · '+trial.fps+'\u00a0fps · '+timeText(trial.duration);
  const b=sheet.querySelector('[data-do=trial]'),k=trialPlay?'pause':'play';
  b.innerHTML=icon(k);b.title=t(k);b.setAttribute('aria-label',t(k));
}
function bindPlacement(){
  const c=$('trial');
  let moving=null;
  c.onpointerdown=e=>{
    const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
    const sticker=draft.sticker>=0&&(!draft.text||Math.hypot((x-draft.sx)*b.width,(y-draft.sy)*b.height)<Math.min(b.width,b.height)*draft.scale/160);
    moving={x,y,b,sticker,start:copy(draft)};
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove=e=>{
    if(!moving)return;
    const {x,y,b,sticker,start}=moving;
    const px=(e.clientX-b.left)/b.width,py=(e.clientY-b.top)/b.height;
    if(editView==='crop'){
      const {w,h}=shape(file,draft);
      for(const [k,v] of [['x',w*(x-px)/Math.max(1,file.w-w)],['y',h*(y-py)/Math.max(1,file.h-h)]]){
        const input=sheet.querySelector('input[data-key='+k+']');
        input.value=clip(start[k]+v,0,1);
        draft[k]=+input.value;input.previousElementSibling.textContent=input.value;input.style.setProperty('--fill',input.value*100+'%');
      }
    }else{
      draft[sticker?'sx':'tx']=clip(px,.05,.95);draft[sticker?'sy':'ty']=clip(py,.05,.95);
      sheet.querySelectorAll('[data-key=sx],[data-key=ty]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===draft[b.dataset.key]));
    }
    drawTrial();
  };
  c.onlostpointercapture=()=>moving=null;
}
// Keyboard and assistive focus must not sit behind the pinned transport.
sheet.addEventListener('focusin',e=>{
  if(matchMedia('(min-width:881px)').matches||!e.target.matches(':focus-visible'))return;
  if(!e.target.matches('button,input,textarea')||!e.target.closest('.fields,.stickerRack'))return;
  const view=sheet.querySelector('.view');
  if(!view||getComputedStyle(view).position!=='sticky')return;
  const top=view.getBoundingClientRect().bottom,bottom=body().getBoundingClientRect().bottom;
  const box=e.target.getBoundingClientRect();
  if(box.top<top+4)body().scrollTop-=top-box.top+5;
  else if(box.bottom>bottom-4)body().scrollTop+=box.bottom-bottom+5;
});
sheet.addEventListener('input',e=>{
  const node=e.target,k=node.dataset.key;
  if(!k||!editView)return;
  if(k==='text'){
    if(e.isComposing)return;
    if(lineInReview){lineInReview.truncated=false;sheet.querySelector('.cutNote')?.remove()}
    const final=node.value.length>96&&draft.text.length===96&&node.value.startsWith(draft.text)?draft.text:clipCaption(node.value);
    if(final!==node.value){node.value=final||draft.text;notice('toastCut',4900);if(!final)return}
    draft=cleanText(draft,final);
  }
  const value=node.type==='checkbox'?node.checked:k==='text'?node.value:Number(node.value);
  if(k==='opacity'){opacity=value;$('head').style.opacity=value/100}
  else draft[k]=value;
  if(node.type==='range'){
    node.previousElementSibling.textContent=value+node.dataset.suffix;
    node.style.setProperty('--fill',100*(value-node.min)/(node.max-node.min)+'%');
  }
  if(k==='text')$('letterCount').textContent=value.length+' / 96';
  syncScale(k,value);
  if(k==='limit')sheet.querySelectorAll('button[data-key=limit]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===value));
  if(editView==='sound'){radio(draft);if(!draft.mute&&k==='fx'&&value)beep()}
  if(editView==='settings'){
    document.documentElement.classList.toggle('large',draft.large);
    document.documentElement.classList.toggle('reduce',draft.reduce);
  }
  if(['zoom','fps','edge','speed','quality','hold'].includes(k))delete draft.recipe;
  refreshTrial();
});
sheet.addEventListener('click',e=>{
  const node=e.target.closest('button[data-key]');
  if(!node||!editView)return;
  const k=node.dataset.key,v=node.dataset.v;
  if(k==='seamMode')seamMode=v;
  else if(k==='recipe'){Object.assign(draft,{theme:'plain',mood:'plain'},specials[v]||presets[v],{recipe:v,x:.5,y:.5,zoom:1});trialFrame=0}
  else{
    draft[k]=typeof draft[k]==='number'?Number(v):v;
    if(['mode','aspect','blend','theme'].includes(k))delete draft.recipe;
    if(k==='mode'&&v==='bounce')draft.blend=0;
  }
  renderEditor('button[data-key="'+k+'"][data-v="'+v+'"]');
});
function movePhoto(amount){
  const change=photoChange(draft,focusPhoto,amount);
  if(!change)return;
  const redraw=()=>renderEditor('[data-i="'+focusPhoto+'"]');
  const apply=()=>{
    draft=change.r;focusPhoto=change.focus;
    const local=sequence(file,draft);
    trialFrame=0;trialPlay=false;
    for(let i=0;i<local.length;i++)if(local.index(i)===focusPhoto){trialFrame=i;break}
    redraw();
    drawFrame($('trial').getContext('2d'),file,draft,focusPhoto);
  };
  if(change.entering===undefined)return apply();
  const message=t('changePhotos').replace('{out}',change.leaving+1).replace('{in}',change.entering+1);
  show('stack','<p>'+message+'</p>',btn('close','','','cancel')+btn('swap','red','done','apply'),'',redraw,1);
  actions.swap=apply;
}
Object.assign(actions,{
  trial:()=>{trialPlay=!trialPlay;drawTrial()},
  stepBack:()=>{trialPlay=false;trialFrame=(trialFrame+trial.length-1)%trial.length;drawTrial()},
  stepAhead:()=>{trialPlay=false;trialFrame=(trialFrame+1)%trial.length;drawTrial()},
  sentence:node=>{
    const line=lineInReview?.parts[+node.dataset.i];
    if(!line)return;
    $('caption').value=line;
    $('caption').dispatchEvent(new Event('input',{bubbles:true}));
    sheet.querySelector('.sentenceList').open=false;
    $('caption').focus({preventScroll:true});
  },
  cue:()=>{if(lineInReview){lineInReview.truncated=false;sheet.querySelector('.cutNote')?.remove()}draft=cleanText(draft,t('quip'+(phrase++%6+1)));$('caption').value=draft.text;$('letterCount').textContent=draft.text.length+' / 96';drawTrial()},
  photo:node=>{focusPhoto=+node.dataset.i;trialPlay=false;renderEditor('[data-i="'+focusPhoto+'"]');drawFrame($('trial').getContext('2d'),file,draft,focusPhoto)},
  earlier:()=>movePhoto(-1),later:()=>movePhoto(1),removeFrame:()=>movePhoto(0),
  match:async()=>{
    if(search)return;
    const ctrl=search=new AbortController();
    body().inert=true;sheet.querySelector('footer').inert=true;
    notice('matchBusy');
    try{
      const {a,b}=await closest(file,draft,ctrl.signal);
      const same=a===draft.a&&b===draft.b;
      Object.assign(draft,{a,b});
      renderEditor('[data-do=match]');notice(same?'already':'found');
    }catch(e){if(e.name!=='AbortError')notice('fail')}
    finally{search=null}
  },
  reset:()=>{
    const keys={crop:['x','y','zoom','aspect'],style:['theme','text','tx','ty','sx','sy','scale','sticker','ink','letter'],loop:['speed','mode','hold','blend'],stack:['a','b','order','hold'],seam:['a','b','blend'],budget:['edge','limit','fps','quality','compare'],recipes:['theme',...Object.keys(presets.classic)]};
    for(const k of keys[editView])draft[k]=base(file)[k];
    if(editView==='style')draft=cleanText(draft,'');
    if(editView==='recipes')draft.mood='plain';
    delete draft.recipe;focusPhoto=0;renderEditor('[data-do=reset]');
  },
  apply:async node=>{
    if(!sheet.open||!editView||!node.isConnected)return;
    if(editView==='settings'||editView==='sound'){
      node.disabled=true;
      try{
        await updatePrefs(draft);if(prefs.reduce)resume=false;
        if(edit.autoLine&&!activeVersion)edit.text=t(selectionMood(edit)+'Line'+(edit.lineNumber||0));
        hide();paintAll();radio();
      }catch{node.disabled=false;notice('saveFail')}
    }else{
      if(!Number.isInteger(draft.limit)||draft.limit<20||draft.limit>32768){notice('budgetRule');$('limit').focus();return}
      const incoming=editView==='style'&&lineInReview;
      if(incoming&&lineInReview.truncated&&!lineInReview.text&&!draft.text){notice('longWord');$('caption').focus();return}
      if(editView==='style'&&$('caption').value!==draft.text)draft=cleanText(draft,clipCaption($('caption').value));
      hide();commit(draft);
      if(incoming){lineInReview=null;notice('usedLine')}
      if(seq.fps!==edit.fps)notice(seq.fps>edit.fps?'raised':'trimmed');
    }
  }
});
for(const k of ['loop','crop','style','budget','sound','settings','seam','expand','recipes','stack'])actions[k]=()=>openEditor(k);
for(const k of ['a','b'])for(const op of ['less','more'])actions[op+k]=()=>{
  draft[k]=clip(draft[k]+(op==='less'?-1:1),k==='a'?0:draft.a,k==='a'?draft.b:draft.order.length-1);
  renderEditor('[data-do='+op+k+']');
};
