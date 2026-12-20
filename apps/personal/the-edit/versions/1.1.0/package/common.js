'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lim=(v,a,b)=>Math.max(a,Math.min(v,b)),pick=a=>a[Math.floor(Math.random()*a.length)];
let lang=/^zh/.test(navigator.language)?1:/^ja/.test(navigator.language)?2:0,tt;
const T=(...a)=>a[lang]||a[0],L=()=>['EN','简中','日本語'][lang],esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),button=(a,t,c='',hint='')=>'<button type="button" class="'+c+'" data-a="'+a+'"'+(hint?' aria-label="'+esc(hint)+'" title="'+esc(hint)+'"':'')+'>'+t+'</button>';
const closeBox=()=>$('#box').close(),box=(title,content)=>{let d=$('#box');document.body.append($('#toast'));d.innerHTML=button('close','×','x',T('Close','关闭','閉じる'))+'<h2>'+title+'</h2>'+content;if(!d.open)d.showModal();d.scrollTop=0};
function toast(text){const e=$('#toast');($('#box').open?$('#box'):document.body).append(e);e.textContent=text;clearTimeout(tt);tt=setTimeout(()=>{document.body.append(e);e.textContent=''},2900)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function listen(fn){document.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='close'){closeBox();return}if(a==='language'){lang=(lang+1)%3;document.documentElement.lang=['en','zh-CN','ja'][lang]}fn(a,e)})}
const db=(()=>{
 const schema=[[{sql:"CREATE TABLE pages(id INTEGER PRIMARY KEY, body TEXT NOT NULL)"}]]
 const err=()=>toast(T('Save unavailable. Reopen to check this copy.','未能保存，请重新打开核对。','保存できません。開き直して確認してください。'))
 const pageSize=48000, budget=244000, encoder=new TextEncoder()
 const query=(sql,params=[])=>cove.sql.query(sql,params)
 const headRow=async()=> (await query('SELECT body FROM pages WHERE id=0'))[0]?.body??null
 const stmt=(sql,...params)=>({sql,params})
 const size=op=>encoder.encode(JSON.stringify(op)).length+1
 const marks=n=>Array(n).fill('?').join(',')
 const ids=([first,length])=>Array.from({length:Math.ceil(length/pageSize)},(_,j)=>first-j)
 const check=ok=>{if(!ok)throw Error('Invalid wardrobe data')}
 let head=null,images=new Map(),ready=false,stale=false,pending=null,running=null
 function unchanged(value){
  if(head!==value){stale=true;throw Error('Stale wardrobe')}
 }
 function checkImage(k,src){
  check(Number.isSafeInteger(+k)&&+k>=20&&String(+k)===k)
  check(typeof src==='string'&&src.length<120000&&/^data:image\/[a-z0-9.+-]+;base64,[a-z0-9+/]+=*$/i.test(src))
 }

 async function readRevision(revision,loaded){
  const {count}=JSON.parse(revision)
  check(Number.isInteger(count)&&count>0&&count<=128)
  // Legacy pages hold up to 48,000 Unicode code points, including inline images.
  let raw=''
  for(let n=1;n<=count;n++){
   const [row]=await query('SELECT body FROM pages WHERE id=?',[n])
   check(row);raw+=row.body
  }
  const state=JSON.parse(raw),wanted=[]
  for(const item of Object.values(state.own||{})){
   if(!item._image)continue
   const [first,length]=item._image
   check(Number.isSafeInteger(first)&&first<0&&Number.isInteger(length)&&length>0&&length<120000)
   wanted.push(...ids(item._image))
  }
  check(wanted.length<=180&&new Set(wanted).size===wanted.length)
  const pages=new Map()
  for(let n=0;n<wanted.length;n+=5){
   const keys=wanted.slice(n,n+5)
   const rows=await query('SELECT id,body FROM pages WHERE id IN ('+marks(keys.length)+')',keys)
   for(const {id,body} of rows)pages.set(id,body)
  }
  for(const [k,item] of Object.entries(state.own||{})){
   if(item._image){
    const ref=item._image
    item.src=ids(ref).map(id=>pages.get(id)).join('')
    check(item.src.length===ref[1])
    loaded.set(k,{src:item.src,ref})
    delete item._image
   }
   checkImage(k,item.src)
  }
  return state
 }
 async function read(){
  // Another window can commit while we read several pages. If its new
  // revision has fewer pages, even a missing row can be transient. Retry
  // only when the head changed, never when a stable save is damaged.
  let revision=await headRow()
  for(let attempt=0;attempt<3;attempt++){
   if(revision===null)return null
   const loaded=new Map()
   let state
   try{state=await readRevision(revision,loaded)}
   catch(error){
    const newer=await headRow()
    if(revision===newer)throw error
    revision=newer
    continue
   }
   const latest=await headRow()
   if(latest===revision){head=revision;images=loaded;return state}
   revision=latest
  }
  throw Error('Wardrobe changed during loading')
 }
 async function open(def){
  try{
   let state
   if(window.cove){
    await cove.ready
    await cove.sql.migrate(schema)
    state=await read()
   }else{
    head=localStorage.getItem(document.title)
    if(head!==null)state=JSON.parse(head)
   }
   state??=def
   lang=state.lang??lang
   document.documentElement.lang=['en','zh-CN','ja'][lang]
   ready=true
   return state
  }catch{stale=true;err();return def}
 }

 // Preserve a snapshot of mutable metadata without serializing the immutable
 // image strings every time an outfit changes.
 function snapshot(data){
  if(!window.cove)return JSON.stringify({...data,lang})
  const own={},sources=new Map()
  for(const [k,{src,...info}] of Object.entries(data.own||{})){
   if(images.get(k)?.src!==src||!src)checkImage(k,src)
   own[k]=info;sources.set(k,src)
  }
  check(sources.size<=60)
  return {raw:JSON.stringify({...data,lang,own}),sources}
 }
 async function persist(copy){
  if(!window.cove){
   unchanged(localStorage.getItem(document.title))
   localStorage.setItem(document.title,copy);head=copy
   return
  }
  unchanged(await headRow())
  const state=JSON.parse(copy.raw),nextImages=new Map(),add=[],keep=[]
  // Allocate below every occupied page, including an interrupted writer's
  // unpublished pages. A new image gets consecutive descending negative IDs.
  let cursor=(await query('SELECT coalesce(min(id),0) AS lo FROM pages'))[0].lo
  const top=cursor
  for(const [k,src] of copy.sources){
   let image=images.get(k)
   if(!image||image.src!==src){
    image={src,ref:[cursor-1,src.length]}
    for(let n=0;n<src.length;n+=pageSize)add.push([--cursor,src.slice(n,n+pageSize)])
   }
   state.own[k]._image=image.ref
   nextImages.set(k,image)
   keep.push(...ids(image.ref))
  }
  // Code-point boundaries protect supplementary characters. A state row
  // also fits the host's JSON response limit with worst-case escaping.
  const chunks=JSON.stringify(state).match(/[\s\S]{1,32000}/gu)
  check(chunks.length<=128)
  const next=JSON.stringify({tag:Math.random().toString(36).slice(2)+Date.now(),count:chunks.length})
  const prior='(SELECT body FROM pages WHERE id=0) IS ?'
  const write=(id,body,tag)=>stmt('INSERT INTO pages(id,body) SELECT ?,? WHERE '+prior,id,body,tag)
  const publish=[
   head===null?stmt('INSERT INTO pages(id,body) VALUES(0,?) ON CONFLICT(id) DO NOTHING',next):
    stmt('UPDATE pages SET body=? WHERE id=0 AND body=?',next,head),
   stmt('DELETE FROM pages WHERE id>0 AND '+prior,next)
  ]
  const prune=stmt('DELETE FROM pages WHERE id<0'+(keep.length?' AND id NOT IN ('+marks(keep.length)+')':'')+' AND '+prior,...keep,next)
  const direct=[...publish,...add.map(([id,body])=>write(id,body,next)),...chunks.map((body,i)=>write(i+1,body,next)),prune]
  if(direct.length<=64&&direct.reduce((n,op)=>n+size(op),0)<=budget){
   await cove.sql.transaction(direct)
  }else{
   // Stage oversized saves behind the current head. A single commit promotes
   // the state pages and discards obsolete images. The old view stays readable
   // throughout, including if a batch is interrupted or another writer wins.
   const start=cursor
   for(const body of chunks)add.push([--cursor,body])
   // Reserve the lowest ID first so overlapping saves allocate disjoint
   // ranges even between batches. A simultaneous collision rolls back.
   add.unshift(add.pop())
   let staged=false
   try{
    let batch=[],bytes=0
    for(const [id,body] of add){
     const op=write(id,body,head),cost=size(op)
     if(batch.length>=64||bytes+cost>budget){
      await cove.sql.transaction(batch);staged=true
      batch=[];bytes=0
     }
     batch.push(op);bytes+=cost
    }
    await cove.sql.transaction(batch);staged=true
    await cove.sql.transaction([...publish,
     stmt('UPDATE pages SET id=?-id WHERE id BETWEEN ? AND ? AND '+prior,start,cursor,start-1,next),prune])
   }catch(error){
    if(staged)try{
     await cove.sql.transaction([stmt('DELETE FROM pages WHERE id BETWEEN ? AND ? AND '+prior,cursor,top-1,head)])
    }catch{} // A later successful save also collects orphaned staging rows.
    throw error
   }
  }
  if(await headRow()!==next){stale=true;throw Error('Write conflict')}
  head=next;images=nextImages
 }
 async function flush(){
  try{
   while(pending!==null){
    const copy=pending;pending=null
    await persist(copy)
   }
   return true
  }catch{pending=null;err();return false}
  finally{running=null}
 }
 async function save(data){
  if(!ready||stale){err();return false}
  try{pending=snapshot(data)}catch{err();return false}
  running??=Promise.resolve().then(flush)
  return running
 }
 return {open,save}
})();
document.addEventListener('close',e=>{if(e.target.id==='box'&&$('#toast'))document.body.append($('#toast'))},true);
