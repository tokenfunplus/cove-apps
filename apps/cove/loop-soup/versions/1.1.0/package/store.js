'use strict';
const supports=method=>!!window.cove?.supports?.(method);
const context=()=>cove.ui.getContext();
const editable=()=>!context().readOnly&&(!context().phone||(context().connected&&context().phoneCanEdit));
const canExport=()=>supports('media.export');
const canSave=()=>database&&editable()&&supports('sql.execute')&&(file.kind==='cat'||(supports('media.put')&&supports('media.get')));
const lightPanel=()=>context().surface==='panel'&&!canExport()&&!supports('media.put')&&!supports('ui.reviewContext');
const migration=[[
  {sql:"CREATE TABLE prefs (key TEXT PRIMARY KEY, value TEXT NOT NULL)"},
  {sql:"CREATE TABLE cuts (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, source TEXT NOT NULL, edit TEXT NOT NULL, created INTEGER NOT NULL, preview TEXT)"},
  {sql:"CREATE TABLE deliveries (id TEXT PRIMARY KEY, body TEXT NOT NULL)"}
],[{sql:"ALTER TABLE deliveries DROP COLUMN body"}]];
const defaults={lang:'en',reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,large:false,volume:25,fx:true,mute:true};
let prefs={...defaults},database=false,activeVersion=0;
async function startup(){
  await cove.ready;
  if(!context().phone&&!context().readOnly)await cove.sql.migrate(migration);
  const rows=await cove.sql.query('SELECT key,value FROM prefs LIMIT 20');
  for(const {key,value} of rows){
    if(!Object.hasOwn(defaults,key))continue;
    const val=JSON.parse(value);
    if(typeof val===typeof defaults[key]&&(key!=='lang'||Object.hasOwn(words,val)))prefs[key]=val;
  }
  database=true;
  if(supports('actions.register'))cove.actions.register('loops.review',reviewItems);
}
async function updatePrefs(changes){
  if(editable()&&database)await cove.sql.transaction(Object.entries(changes).map(([k,v])=>({
    sql:"INSERT INTO prefs(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",params:[k,JSON.stringify(v)]
  })));
  Object.assign(prefs,changes);
}
const one=async id=>(await cove.sql.query('SELECT * FROM cuts WHERE id=?',[id]))[0];
const records=(before=Number.MAX_SAFE_INTEGER)=>cove.sql.query('SELECT id,name,edit,created FROM cuts WHERE id<? ORDER BY id DESC LIMIT 12',[before]);
async function reviewItems(){
  const items=[];
  let remaining=860000;
  const rows=await cove.sql.query('SELECT id,name,edit FROM cuts ORDER BY (id=?) DESC,id DESC LIMIT 12',[activeVersion]);
  for(const {id,name,edit} of rows){
    const r=JSON.parse(edit),record=await one(id);
    if(!record)continue;
    const source=JSON.parse(record.source);
    const seq=sequence(source,r);
    const detail=t('direction')+': '+t(r.mode)+' · '+t('fileLimit')+': '+r.limit+' KiB';
    const field=(label,key,value)=>label+(prefs.lang==='en'?'':' / '+t(key))+': '+value;
    // Keep each translation together in a single Cove reference section.
    const translations=Object.values(words).map(l=>
      l.summary.replace('{mode}',l[r.mode]).replace('{size}',r.limit+' KiB')
        .replace('{caption}',()=>JSON.stringify(r.text||''))+' '+l.unmeasured);
    // Lead with the words on screen. Keep library metadata separate from the caption.
    const content=[field('Caption','caption',JSON.stringify(r.text||'')),
      field('Playback direction','direction',t(r.mode)),
      field('Target file size (KiB)','targetKiB',r.limit+' KiB'),
      t('unmeasured'),
      field('Source frames','sourceFrames',source.kind==='photo'?r.order.slice(r.a,r.b+1).map(i=>i+1).join(', '):(r.a+1)+'–'+(r.b+1)),
      field('Duration','runtime',seq.duration.toFixed(2)+' s'),
      field('FPS','fps',seq.fps),
      field('Plays','plays',r.plays||1),
      field('Format','format',r.format==='mp4'?'MP4':'WebM'),
      field('Title','name',JSON.stringify(name)),
      'Saved version: #'+id+' ['+prefs.lang+']',
      ...translations].join('\n');
    // The collapsed Chat card also shows the two settings without relying on a generated answer.
    const label=name+' · #'+id+' · '+t(r.mode)+' · ≤ '+r.limit+' KiB';
    const item={label,detail,content};
    if(record.preview&&remaining>=record.preview.length&&cove.actions.thumbnailLimits?.maxPreviews){
      remaining-=record.preview.length;
      item.previews=[{label:t('flipbook'),image:record.preview,selected:true}];
    }
    items.push(item);
  }
  return {items};
}
async function readImage(url){
  const img=new Image();
  img.src=url;
  await img.decode();
  if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>50000000)throw Error();
  return img;
}
async function saveVersion(name,file,r,progress,signal){
  const {kind,w,h,n,rate}=file;
  const source={kind,w,h,n,rate,sheets:[]};
  if(kind!=='cat'){
    if(!supports('media.put'))throw Error();
    // Group 16 frames per sheet so a full strip needs only eight host writes.
    for(let i=0;i<n;i+=16){
      signal.throwIfAborted();
      const c=canvas(Math.min(4,n-i)*w,Math.ceil(Math.min(n-i,16)/4)*h),ctx=c.getContext('2d');
      for(let j=0;j<16&&i+j<n;j++)ctx.drawImage(raw(file,i+j),j%4*w,Math.floor(j/4)*h);
      const dataUrl=c.toDataURL('image/jpeg',.96);
      c.width=0;
      source.sheets.push((await cove.media.put({dataUrl})).id);
      progress((i+16)/(n+16));
    }
  }
  signal.throwIfAborted();
  const preview=strip(file,r);
  const result=await cove.sql.execute('INSERT INTO cuts(name,source,edit,created,preview) VALUES(?,?,?,?,?)',
    [name,JSON.stringify(source),JSON.stringify(r),Date.now(),preview||null]);
  return result.lastInsertId;
}
async function readVersion(id,signal,progress){
  const row=await one(id);
  if(!row)throw Error();
  const r=JSON.parse(row.edit),file={...JSON.parse(row.source),name:row.name,frames:[]};
  if(file.kind==='cat')file.frames=cat.frames;
  for(const [index,key] of file.sheets.entries()){
    signal.throwIfAborted();
    const img=await readImage((await cove.media.get({id:key})).dataUrl);
    const {w,h}=file;
    for(let j=0;j<16&&file.frames.length<file.n;j++){
      const c=canvas(w,h);
      c.getContext('2d').drawImage(img,j%4*w,Math.floor(j/4)*h,w,h,0,0,w,h);
      file.frames.push(c);
    }
    progress((index+1)/file.sheets.length);
  }
  signal.throwIfAborted();
  return {file,r};
}
async function trash(id){
  const row=await one(id);
  if(!row)return;
  await cove.sql.execute('DELETE FROM cuts WHERE id=?',[id]);
  for(const key of new Set(JSON.parse(row.source).sheets)){
    if(!supports('media.remove'))continue;
    const live=await cove.sql.query('SELECT id FROM cuts WHERE instr(source,?)>0 LIMIT 1',[JSON.stringify(key)]);
    if(!live.length)await cove.media.remove({id:key});
  }
}
function eventOnce(el,event,signal){
  return new Promise((resolve,reject)=>{
    const off=()=>{clearTimeout(timer);el.removeEventListener(event,ok);el.removeEventListener('error',no);signal?.removeEventListener('abort',no)};
    const ok=()=>{off();resolve()};
    const no=()=>{off();reject(signal?.reason||Error())};
    const timer=setTimeout(no,12000);
    el.addEventListener(event,ok);el.addEventListener('error',no);signal?.addEventListener('abort',no);
  });
}
async function videoElement(file){
  const v=document.createElement('video');
  v.muted=true;v.playsInline=true;v.preload='auto';
  const url=await dataURL(file);
  const ready=eventOnce(v,'loadeddata');
  v.src=url;await ready;
  if(!Number.isFinite(v.duration)||v.duration<=0||!v.videoWidth)throw Error();
  return v;
}
function sourceSize(w,h,n){
  const scale=Math.min(1,960/Math.max(w,h),Math.sqrt(36000000/(w*h*n)));
  const width=even(w*scale),height=even(h*scale);
  if(Math.min(w,h)<12||Math.max(w/h,h/w)>5)throw Error();
  return {w:width,h:height};
}
async function sampleVideo(video,name,time,signal,progress){
  const seconds=Math.min(8,video.duration-time);
  const n=clip(Math.round(seconds*16),2,128);
  const {w,h}=sourceSize(video.videoWidth,video.videoHeight,n);
  const frames=[];
  for(let i=0;i<n;i++){
    signal.throwIfAborted();
    const seek=eventOnce(video,'seeked',signal);
    video.currentTime=time+(i+.5)/n*seconds;
    await seek;
    const c=canvas(w,h);
    c.getContext('2d',{alpha:false}).drawImage(video,0,0,w,h);
    frames.push(c);progress((i+1)/n);
  }
  return {kind:'video',name,w,h,n,rate:n/seconds,frames};
}
async function photoRoll(files,signal,progress){
  const frames=[],n=files.length;
  let w,h;
  for(const file of files){
    signal.throwIfAborted();
    const img=await readImage(file.dataUrl||await dataURL(file));
    if(!w)({w,h}=sourceSize(img.width,img.height,n));
    const c=canvas(w,h),ctx=c.getContext('2d',{alpha:false});
    const s=Math.min(w/img.width,h/img.height);
    ctx.fillStyle='#211913';ctx.fillRect(0,0,w,h);
    ctx.drawImage(img,(w-img.width*s)/2,(h-img.height*s)/2,img.width*s,img.height*s);
    frames.push(c);progress(frames.length/n);
  }
  return {kind:'photo',name:'',w,h,n,rate:4,frames};
}
