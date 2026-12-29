'use strict';
let pendingLine=null,delivery=null,lastHandoff=null,lastSuggested=null;
const volumeText=n=>n>=1048576?(n/1048576).toFixed(2)+' MiB':(n/1024).toFixed(1)+' KiB';
const sourceName=()=>file.name||t(file.kind==='cat'?'sample':'photo');
function importFiles(list){
  if(!list.length||sheet.open)return;
  const items=[...list],first=items[0];
  const video=items.length===1&&(/^video\//.test(first.type)||/\.(mp4|webm|mov|m4v)$/i.test(first.name));
  if(items.length>36||items.some(f=>!f.size||f.size>(video?64:24)*1048576||(!video&&!/^image\/(jpeg|png|webp)$/.test(f.type))))return notice('badFile',4800);
  confirmEdit(carry=>video?loadMovie(first,carry):loadPhotos(items,carry),true);
}
function imported(media,carry){
  const r=base(media);
  if(carry){
    Object.assign(r,asRecipe(r,selectionMood(carry)),{text:carry.text,letter:carry.letter,ink:carry.ink,theme:carry.theme,limit:carry.limit,format:carry.format});
  }
  setSource(media,r);
}
function loadPhotos(items,carry){
  run('importWait',async(signal,progress)=>{
    const f=await photoRoll(items,signal,progress);
    signal.throwIfAborted();return ()=>imported(f,carry);
  },'decodeFail');
}
function loadMovie(f,carry){
  run('importWait',async(signal,progress)=>{
    const video=await videoElement(f);signal.throwIfAborted();
    if(video.duration>8)return ()=>selectPart(f,video,carry);
    const cut=await sampleVideo(video,f.name,0,signal,progress);
    signal.throwIfAborted();return ()=>imported(cut,carry);
  },'decodeFail');
}
function selectPart(f,v,carry){
  show('cutWindow','<div id="section"></div>'+field('offset',0,0,v.duration-8,.01,'offset',t('seconds'))+'<p>'+t('sectionInfo')+'</p>',btn('close','','','cancel')+btn('importClip','red','open'));
  $('section').append(v);
  $('section').nextElementSibling.querySelector('input').oninput=e=>{
    v.currentTime=+e.target.value;e.target.style.setProperty('--fill',e.target.value/e.target.max*100+'%');
    e.target.previousElementSibling.textContent=timeText(+e.target.value)+' – '+timeText(+e.target.value+8);
  };
  actions.importClip=()=>{
    const start=+sheet.querySelector('[data-key=offset]').value;
    run('importWait',async(signal,progress)=>{
      const cut=await sampleVideo(v,f.name,start,signal,progress);
      signal.throwIfAborted();return ()=>imported(cut,carry);
    },'decodeFail');
  };
}
$('local').onchange=e=>{importFiles(e.target.files);e.target.value=''};
let dropTimer;
for(const event of ['dragover','drop'])document.addEventListener(event,e=>{
  if(!Array.from(e.dataTransfer.types).includes('Files'))return;
  e.preventDefault();
  if(sheet.open)return;
  $('drop').hidden=event==='drop';clearTimeout(dropTimer);
  if(event==='drop')importFiles(e.dataTransfer.files);
  else dropTimer=setTimeout(()=>$('drop').hidden=true,240);
});
async function capture(){
  if(!supports('camera.capture'))return notice('cameraFail');
  const options=context().phone?{count:context().cameraLooks?3:1}:{count:3,intervalMs:1000,cues:[t('shot1'),t('shot2'),t('shot3')]};
  await run('captureWait',async(signal,progress)=>{
    const reply=await cove.camera.capture(options);
    if(!reply?.photos?.length)return ()=>notice('cancelled');
    const roll=await photoRoll(reply.photos,signal,progress);
    return ()=>setSource(roll);
  },'cameraFail',false);
}
function saveSheet(forReview=false){
  reviewAfter=forReview===true;
  if(!canSave())return notice(editable()?'nextMedia':'readOnly');
  const name=(file.kind==='cat'&&edit.text?edit.text:sourceName().replace(/\.[a-z0-9]{2,5}$/i,'')).replace(/\s+/g,' ').slice(0,52).replace(/[\uD800-\uDBFF]$/,'');
  show('addTitle','<div class="smallshot"></div><label>'+t('name')+'<input id="name" type="text" autofocus maxlength="52" value="'+esc(name)+'"></label><p>'+t(reviewAfter?'saveReviewHint':!canExport()?'nextMac':file.kind==='cat'?'catNote':'saveNote')+'</p>',btn('close','','','cancel')+btn('store','red','save',reviewAfter?'saveReview':'save'));
  sheet.querySelector('.smallshot').append(snapshot(file,edit,current,480));
  $('name').select();$('name').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&!e.repeat)actions.store()};
}
function storeEdit(){
  if(busy||!$('name'))return;
  const name=$('name').value.trim()||t('untitled');
  run('saving',async(signal,progress)=>{
    const stored={...edit};delete stored.heldText;delete stored.autoLine;delete stored.lineNumber;
    const id=await saveVersion(name,file,stored,progress,signal);
    return ()=>{activeVersion=id;dirty=false;saved=digest(edit);
      file={...file,name};
      syncTicket();loadRecent().catch(()=>{});beep(780,.2);
      if(reviewAfter){reviewAfter=false;sharing();return}
      notice(canExport()?t('savedLoop')+' #'+id:'savedMac',5200)};
  },'saveFail',false);
}
let shelfPage=[],sliceBefore;
async function shelf(before=Number.MAX_SAFE_INTEGER,focusId){
  sliceBefore=before;
  const rows=database?await records(before):[];
  if(!rows.length&&shelfPage.length)return shelf(shelfPage.pop());
  const list=rows.map(({id,name,edit,created})=>{
    const r=JSON.parse(edit);
    return '<div class="saved"><button type="button" data-do="restore" data-id="'+id+'"><canvas width="320" height="180"></canvas><span><strong>'+esc(name)+'</strong><small>#'+id+' · '+new Date(created).toLocaleDateString(prefs.lang)+' · '+t(r.mode)+' · '+(r.plays||1)+'×</small></span></button>'+
      (context().phone||!editable()?'':round('remove').replace('data-do','data-id="'+id+'" data-do'))+'</div>';
  }).join('');
  show('shelf',list?'<div class="casework">'+list+'</div>':'<div class="empty"><img src="art/3.webp" alt=""><p>'+t(!canSave()?'emptyMac':!canExport()?'emptySmall':'shelfEmpty')+'</p></div>',
    (shelfPage.length?round('newer','back','back'):'')+(rows.length===12?round('older','right','next'):'')+btn('loadCat','','loop')+(canSave()?btn('save','red','save'):''),'',hide,2);
  if(focusId)sheet.querySelector('[data-do=remove][data-id="'+focusId+'"]')?.focus();
  actions.older=()=>{shelfPage.push(before);shelf(rows.at(-1).id)};
  actions.newer=()=>shelf(shelfPage.pop());
  const section=sheet.querySelector('.casework');
  for(const node of sheet.querySelectorAll('.saved [data-do=restore]')){
    if(!node.isConnected)break;
    const row=await one(+node.dataset.id);
    if(!row?.preview)continue;
    const img=await readImage(row.preview);
    if(!section?.isConnected)break;
    const c=node.querySelector('canvas');
    const w=img.width/4,h=img.height/3,s=Math.min(c.width/w,c.height/h);
    c.getContext('2d').drawImage(img,0,0,w,h,(c.width-w*s)/2,(c.height-h*s)/2,w*s,h*s);
  }
}
async function openSaved(id){
  if(!supports('media.get')){
    const row=await one(id);
    if(!row||JSON.parse(row.source).kind!=='cat')return notice('openOnMac',5200);
  }
  confirmEdit(()=>run('loading',async(signal,progress)=>{
    const {file,r}=await readVersion(id,signal,progress);
    return ()=>setSource(file,r,id);
  },'loadFail'));
}
let reviewing=false,reviewAfter=false;
async function sharing(){
  if(reviewing)return;
  if(!supports('ui.reviewContext'))return notice('chatFail');
  reviewing=true;
  try{
    if(dirty||!activeVersion||!(await records()).length){
      if(!canSave())return notice('nextMedia');
      saveSheet(true);return;
    }
    const result=await cove.ui.reviewContext();
    if(result?.ok===false)notice('reviewStopped',4600);
  }catch{notice('chatFail',4200)}
  finally{reviewing=false}
}
async function receive(ctx){
  if(ctx.phone&&!ctx.connected){notice('connect');return}
  if(ctx.surface!=='panel')return;
  const web=ctx.browserSelection;
  if(web?.format==='cove.browser-selection/1'&&supports('ui.acceptBrowserSelection')){
    if(web.id===delivery)return;
    delivery=web.id;
    const item=pendingLine=selection(web.text,web.id);
    drawIncoming();
    try{
      const seen=await cove.sql.query('SELECT id FROM deliveries WHERE id=?',[web.id]);
      if(pendingLine!==item||context().browserSelection?.id!==web.id)return;
      item.checking=false;
      if(seen.length){item.receipt=true;item.text='';await acceptLine(item);return}
    }catch{item.checking=false;notice('initFail')}
    drawIncoming(true);
    return;
  }
  if(!web){delivery=null;if(pendingLine?.id){pendingLine=null;drawIncoming()}}
  const handoff=ctx.handoff;
  if(handoff&&handoff.id!==lastHandoff){
    lastHandoff=handoff.id;
    const id=Number(handoff.text);
    const item=handoff.snapshot?.items?.find(x=>savedReference(x.content).id===String(id));
    if(!item||!Number.isSafeInteger(id))return;
    pendingLine={cut:id,title:item.label};
    drawIncoming(true);
    return;
  }
  const text=ctx.suggestedText?.text;
  if(!text){lastSuggested=null;return}
  // Chat has no delivery identifier. Retain only a transient fingerprint.
  let key=0;
  for(let i=0;i<text.length;i++)key=(Math.imul(key,31)+text.charCodeAt(i))|0;
  if(lastSuggested===key)return;
  lastSuggested=key;
  // Only Chat answers carry Markdown. Keep the untouched selection for review.
  const plain=ctx.suggestedText.origin==='answer'?text
    .replace(/\[([^\]\n]+)\]\([^\n)]*\)/g,'$1')
    .replace(/(\*\*|__|`|~~)([^\n]+?)\1/g,'$2')
    .replace(/^(?:#{1,6}|>|[-*+]|\d+\.)\s+/gm,'').trim():text;
  pendingLine=selection(plain);
  pendingLine.original=text;
  drawIncoming(true);
}
function selection(raw,id){
  return {id,text:clipCaption(raw),plain:raw,original:raw,truncated:raw.length>96,checking:!!id};
}
function drawIncoming(arrived=false){
  const box=$('suggestion'),item=pendingLine;
  box.hidden=!item;
  box.innerHTML='';
  if(!item)return;
  const title=item.cut?'handoff':item.id?'website':'incoming';
  let controls='';
  if(!item.checking&&!item.busy){
    if(item.receipt)controls=btn('retryLine','mint','loop');
    else controls=(item.cut?btn('fromCard','mint','shelf','restore'):btn('useText','mint','style','editLine'))+btn('dismiss','link','','dismissLine');
  }
  const message=item.busy?t('finishing'):item.receipt?t('retryNote'):item.checking?t('loading'):item.cut?item.title:item.text;
  box.innerHTML='<div class="slipTitle"><img alt="" src="art/0.webp"><b>'+t(title)+'</b></div><div class="slipText" dir="auto">'+esc(message)+'</div>'+
    (item.truncated&&!item.receipt?'<small>'+t(item.text?'truncate':'longWord')+'</small>':'')+'<div class="slipButtons">'+controls+'</div>';
  if(arrived){
    if(sheet.open)notice('waitingLine',4500);
    else box.scrollIntoView({block:'nearest'});
  }
}
async function acceptLine(item){
  if(!item||item!==pendingLine||item.busy||item.checking)return;
  item.busy=true;
  const id=item.id;
  item.text='';item.original=null;item.plain=null;
  if(id){
    item.receipt=true;
    drawIncoming();
    try{
      if(context().browserSelection?.id!==id)throw Error();
      await cove.sql.execute('INSERT INTO deliveries(id) VALUES(?) ON CONFLICT(id) DO NOTHING',[id]);
      if(pendingLine!==item)return;
      if(context().browserSelection?.id!==id)throw Error();
      const result=await cove.ui.acceptBrowserSelection(id);
      if(result?.ok===false)throw Error();
    }catch{
      if(pendingLine===item){item.busy=false;drawIncoming();notice('retryNote',4500)}
      return;
    }
  }
  if(pendingLine===item){pendingLine=null;drawIncoming()}
}
let serving=false;
async function download(payload){
  if(serving)return;
  if(!supports('media.export'))return notice('exportFail',5000);
  serving=true;
  try{
    const result=await cove.media.export(payload);
    if(typeof result?.downloaded!=='boolean')throw Error();
    notice(result.downloaded?(context().nativeFileDialogs?'saved':'download'):'cancelled');
    if(result.downloaded)beep(852,.23);
  }catch{notice('exportFail',5300)}
  finally{serving=false}
}
function frameExport(zip){
  const count=zip?Math.min(seq.length,36):1;
  const files=[];
  for(let i=0;i<count;i++){
    const n=zip?Math.round(i*(seq.length-1)/Math.max(1,count-1)):current;
    files.push({name:'loop-'+String(n+1).padStart(3,'0')+'.jpg',dataUrl:snapshot(file,edit,n,edit.edge).toDataURL('image/jpeg',.92)});
  }
  return download(zip?{name:'loop-frames.zip',files}:files[0]);
}
function serveStart(){
  if(!canExport())return notice(canSave()?'nextMac':'nextMedia',6000);
  const {width,height}=shape(file,edit);
  show('render','<div class="smallshot"></div><div class="specs">'+kv('output',formatName(edit.format)+' · '+width+' × '+height)+kv('loop',playCount(edit)+' · '+packageTime(edit,seq))+kv('budget',edit.limit+' KiB')+
    kv('alt',variants(edit).map(([k])=>t(k)).join(' / '))+'</div><p>'+t(formats.length?'renderHint':'noCodec')+'</p>'+
    '<div class="line formats">'+btn('still','','saveFile')+btn('sequence','','stack')+'</div><p>'+t('zipHint')+'</p>',
    btn('budget','','budget','formatSize')+(formats.length?btn('make','red','render',edit.compare?'make':'prepare'):''),'',hide,4);
  sheet.querySelector('.smallshot').append(snapshot(file,edit,current,480));
}
function cook(){
  run('renderWait',async(signal,progress)=>{
    const results=[],cuts=variants(edit);
    for(const [i,[key,r]] of cuts.entries()){
      try{
        const video=await makeVideo(file,r,signal,(pass,v)=>progress((i+v)/cuts.length,t(key)+' · '+t('attempt')+' '+pass+' · '+Math.round(v*100)+'%'));
        signal.throwIfAborted();results.push({key,...video});
      }catch(e){if(e.name==='AbortError')throw e}
    }
    if(!results.length)throw Error();
    return ()=>resultsSheet(results,results.length<cuts.length);
  },'encodeFail');
}
function resultsSheet(results,partial){
  const tiles=results.map(({key,r,seq,dataUrl,size,width,height},i)=>{
    const fits=size<=r.limit*1024;
    return '<article class="cut"><h3>'+t(key)+'</h3>'+(fits?'<video aria-label="'+t(key)+'" muted loop playsinline preload="auto" src="'+dataUrl+'"></video>':'<img class="poster" alt="'+t('overBudget')+'" src="'+snapshot(file,r,0,340).toDataURL()+'">')+
      '<strong>'+volumeText(size)+'</strong><small>'+width+' × '+height+' · '+seq.fps+' fps · Q'+r.quality+'</small>'+
      '<meter aria-label="'+esc(t('actual'))+'" min="0" max="'+r.limit*1024+'" value="'+size+'"></meter><small class="'+(fits?'ok':'warn')+'">'+t(fits?'inBudget':'overBudget')+' · '+r.limit+' KiB</small>'+
      '<small>'+size.toLocaleString(prefs.lang)+' '+t('bytes')+'</small>'+
      '<button type="button" class="red" data-do="export" data-i="'+i+'" '+(fits?'':'disabled')+'>'+icon('saveFile')+t('saveFile')+' '+formatName(r.format)+'</button>'+
      '<button type="button" class="link" data-do="pick" data-i="'+i+'">'+t('pick')+'</button></article>';
  }).join('');
  show('alt','<div class="results">'+tiles+'</div><p>'+t(partial?'partial':'renderHint')+'</p>',
    btn('budget','','budget','formatSize')+btn('watch','mint','play','play')+btn('close','','','done'),results.length>1?'wide resultsDialog':'',hide,2);
  const movies=[...sheet.querySelectorAll('video')],watch=sheet.querySelector('[data-do=watch]');
  actions.watch=()=>{
    const yes=movies.every(m=>m.paused);
    for(const v of movies)if(yes)v.play().catch(()=>notice('encodeFail'));else v.pause();
    const label=yes?'pause':'play';
    watch.title=t(label);watch.setAttribute('aria-label',t(label));watch.innerHTML=icon(label)+t(label);
  };
  if(!movies.length)watch.hidden=true;else if(!prefs.reduce)actions.watch();
  actions.budget=()=>{onCancel();actions.budget=()=>openEditor('budget');openEditor('budget')};
  actions.export=node=>{
    const item=results[+node.dataset.i];
    if(item.size<=item.r.limit*1024)download({name:'loop-'+item.key+'.'+item.r.format,dataUrl:item.dataUrl});
  };
  actions.pick=node=>{const r=results[+node.dataset.i].r;onCancel();commit(r)};
  onCancel=()=>{movies.forEach(m=>m.pause());delete actions.watch;delete actions.export;delete actions.pick;actions.budget=()=>openEditor('budget');hide()};
  beep(780,.15);
}
function help(){
  const steps=lightPanel()
    ?[['style','caption','panelHint'],['open','website','panelGuide'],['shelf','save',canSave()?'nextMac':'nextMedia'],['export','finishMac','openOnMac']]
    :[['open','open','help1'],['trim','film','help2'],['seam','seam','help3'],['shelf','shelf','help4'],['export','output','help5']];
  const how=steps.map(([art,title,key],i)=>'<li>'+decal(art)+'<div><h3><b>'+(i+1)+'</b>'+t(title)+'</h3><p>'+t(key)+'</p></div></li>').join('');
  show('help','<ol class="booklet">'+how+'</ol>',btn('loadCat','','loop')+btn('close','red','done','done'),'guide');
}
Object.assign(actions,{
  open:()=>$('local').click(),
  camera:()=>confirmEdit(()=>show('camera','<div class="portraits">'+[0,1,2].map(i=>'<figure><img src="art/'+i+'.webp" alt=""><figcaption>'+t('shot'+(i+1))+'</figcaption></figure>').join('')+'</div><p>'+t('cameraHelp')+'</p>',btn('close','','','cancel')+btn('capture','red','camera','camera'),'',hide,1)),
  capture,save:saveSheet,store:storeEdit,shelf:()=>{shelfPage=[];return shelf()},
  restore:node=>{const id=+node.dataset.id;if(sheet.open)hide();openSaved(id)},
  remove:async node=>{
    const id=+node.dataset.id;
    const item=node.closest('.saved');
    const thumb=item.querySelector('canvas');
    const name=item.querySelector('strong').textContent;
    const record=await one(id);
    if(!node.isConnected||!sheet.open)return;
    if(record?.preview){
      const image=await readImage(record.preview).catch(()=>null);
      if(!node.isConnected||!sheet.open)return;
      if(image){
        const w=image.width/4,h=image.height/3,s=Math.min(thumb.width/w,thumb.height/h);
        thumb.getContext('2d').drawImage(image,0,0,w,h,(thumb.width-w*s)/2,(thumb.height-h*s)/2,w*s,h*s);
      }
    }
    show('removeAsk','<div class="caution"><img src="art/3.webp" alt=""><div class="proof"></div></div><strong class="receiptName">#'+id+' · '+esc(name)+'</strong><p>'+t('removeNote')+'</p>',btn('close','','','cancel')+btn('trash','red','remove','remove'),'',()=>shelf(sliceBefore,id),3);
    sheet.querySelector('.proof').append(thumb);
    actions.trash=()=>run('finishing',async()=>{await trash(id);return ()=>{if(activeVersion===id){activeVersion=0;saved='';dirty=true;syncTicket()}loadRecent().catch(()=>{});shelfPage=[];shelf().then(()=>notice('removed'))}},'deleteFail',false);
  },
  share:sharing,render:serveStart,make:cook,sequence:()=>frameExport(true),still:()=>frameExport(false),
  help,loadCat:()=>{hide();confirmEdit(()=>setSource(cat))},
  fromCard:async()=>{
    const item=pendingLine;
    if(!item?.cut||sheet.open)return;
    if(!(await one(item.cut)))return notice('unavailable');
    if(item!==pendingLine)return;
    pendingLine=null;drawIncoming();openSaved(item.cut);
  },
  useText:()=>{
    const item=pendingLine;
    if(!item||item.checking||item.busy||item.receipt||sheet.open)return;
    // The user has taken delivery. Only Apply can change the live edit.
    openEditor('style',{text:item.text,id:item.id,original:item.original,plain:item.plain});
    $('caption').focus({preventScroll:true});
    return acceptLine(item);
  },
  retryLine:()=>acceptLine(pendingLine),
  dismiss:()=>acceptLine(pendingLine)
});
(async()=>{
  let failed=false;
  try{await startup()}catch{failed=true}
  await Promise.all(decals.map(i=>i.decode().catch(()=>{})));
  formats=await SoupCodec.available().catch(()=>[]);
  $('app').hidden=false;
  setSource(cat);requestAnimationFrame(tick);
  new ResizeObserver(drawTrack).observe($('roll'));
  if(failed)notice('initFail',5800);
  if(database){
    const incoming=ctx=>receive(ctx).catch(()=>notice('fail'));
    cove.ui.onContextChange(incoming);incoming(context());
  }
})();
