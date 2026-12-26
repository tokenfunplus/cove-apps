// The standalone edition can be closed in the middle of an IndexedDB commit.
// Keep only unacknowledged input, under a unique lock for each editor window.
const prefix='spring-journal.pending.2.'
async function pendingSlot(offline) {
  const writer=crypto.randomUUID()
  const key=prefix+writer
  let release,lastImages,encoded
  if(offline && navigator.locks)await new Promise((ready,reject)=>{
    navigator.locks.request(key,()=>new Promise(done=>{
      release=done
      ready()
    })).catch(reject)
  })
  return {
    writer,
    write(draft,photos,unchanged){
      if(!offline)return
      // Image arrays are immutable in the editor. Keep a snapshot even while
      // typing, since another window might replace the original attachment.
      if(lastImages!==photos){
        encoded=JSON.stringify(photos)
        lastImages=photos
      }
      try {localStorage.setItem(key,'{"draft":'+JSON.stringify(draft)+',"photos":'+encoded+'}')}
      catch {
        // The emergency slot has less capacity than IndexedDB. If the photo
        // is already durable, at least keep the latest unacknowledged words.
        if(unchanged)try{localStorage.setItem(key,JSON.stringify({draft}))}catch{}
      }
    },
    clear(){if(offline)try{localStorage.removeItem(key)}catch{}},
    close(){this.clear();release?.()}
  }
}
const same=(a,b)=>['title','body','date','art','mood','weather','id'].every(key=>(a[key]||'')===(b[key]||''))
export async function recoverDrafts(store){
  let recovered=0,failed=0,missingPhotos=0
  let keys
  try {keys=Object.keys(localStorage).filter(key=>key.startsWith(prefix))} catch{return {recovered,failed}}
  for(const key of keys){
    const recover=async()=>{
      let raw=localStorage.getItem(key)
      if(!raw)return
      const {draft,photos}=JSON.parse(raw)
      const current=await store.getDraft(draft.draftId)
      const receipt=current?null:await store.draftDisposition(draft.draftId)
      const source=!current&&draft._forkFrom?await store.draftDisposition(draft._forkFrom):null
      if(!receipt?.discarded&&!source?.discarded&&(!draft.id||!(await store.isPurged(draft.id)))){
        const [writer,seq]=(current||receipt)?.revision?.split(':')||[]
        const own=writer && writer===draft._writer && Number.isSafeInteger(draft._seq)
        const alreadySaved=own&&Number(seq)>=draft._seq
        if(alreadySaved){
          if(draft._missingPhotos)missingPhotos++
        }else if(own&&current){
          // A keystroke from this same interrupted editor was persisted. Only
          // advance it if a newer local snapshot had not reached the database.
          await store.saveDraft({...draft,revision:current.revision},photos)
          recovered++
        }else if(receipt || (current && current.revision!==draft.revision)){
          // Older emergency slots omitted unchanged photo bytes. If the
          // source changed, another editor's current images are not evidence
          // of the original attachments. Keep the text and flag the omission.
          const missing=!photos&&!!(draft.photo||draft.photoCount)
          const copies=photos??[]
          const identical=current&&!missing&&same(current,draft)&&
            JSON.stringify(copies)===JSON.stringify(await store.getDraftPhotos(current.draftId))
          if(!identical){
            const fork={...draft,draftId:crypto.randomUUID(),revision:undefined,
              _forkFrom:draft.draftId,_missingPhotos:missing}
            // Publish the new id before writing. An interruption during this
            // recovery must not create another copy on the next launch.
            if(localStorage.getItem(key)!==raw)return
            raw=JSON.stringify({draft:fork,photos:copies})
            localStorage.setItem(key,raw)
            await store.saveDraft(fork,copies)
            if(missing)missingPhotos++
            recovered++
          }
        }else{
          await store.saveDraft(draft,photos)
          if(draft._missingPhotos)missingPhotos++
          recovered++
        }
      }
      if(localStorage.getItem(key)===raw)localStorage.removeItem(key)
    }
    try{
      if(navigator.locks)await navigator.locks.request(key,{ifAvailable:true},lock=>lock && recover())
      else await recover()
    }catch{failed++}
  }
  return {recovered,failed,...(missingPhotos?{missingPhotos}:{})}
}

// Start the first write immediately. While it is in flight keep a single
// replacement snapshot. Every subsequent write uses the acknowledged revision.
export async function draftWriter({store,initial,photos=[],offline,notify}){
  const slot=await pendingSlot(offline)
  let draftId=initial.draftId||crypto.randomUUID()
  let ack=initial.draftId?initial:undefined
  let committedPhotos=initial.id&&!initial.draftId?null:photos
  let pending,flight,error,forkFrom,branched=false,seq=0
  const data=job=>({...job.entry,draftId,revision:ack?.revision,
    ...(forkFrom?{_forkFrom:forkFrom}:{}),
    ...(offline?{_writer:slot.writer,_seq:job.seq}:{})})
  function protect(job){
    if(job)slot.write(data(job),job.photos,job.photos===committedPhotos)
  }
  async function persist(job){
    try{
      ack=await store.saveDraft(data(job),job.photos===committedPhotos?undefined:job.photos)
    } catch(e){
      if(e.code!=='CONFLICT'||!ack)throw e
      // A different editor may have saved the draft as a finished entry.
      // A discard or purge instead closes the source to all stale writers.
      if((await store.draftDisposition(draftId))?.discarded)throw e
      forkFrom=draftId
      draftId=crypto.randomUUID()
      ack=undefined
      committedPhotos=null
      protect(pending)
      ack=await store.saveDraft(data(job),job.photos)
    }
    if(forkFrom){branched=true;forkFrom=undefined}
    committedPhotos=job.photos
  }
  async function drain(){
    while(pending){
      const job=pending
      try{
        await persist(job)
        if(job===pending){
          pending=null
          slot.clear()
          notify(branched?'branched':'saved')
        }else protect(pending)
      }catch(e){
        if(job!==pending)continue
        error=e
        notify('failed',e)
        break
      }
    }
  }
  function run(){
    if(flight)return flight
    error=null
    flight=drain().finally(()=>{
      flight=null
      if(pending&&!error)run()
    })
    return flight
  }
  return {
    get saved(){return ack},
    get pending(){return !!pending},
    update(entry,images=pending?.photos??committedPhotos??photos){
      pending={entry:{...entry},photos:images,seq:++seq}
      protect(pending)
      notify('saving')
      run()
    },
    async flush(){
      while(pending){
        await run()
        if(error)throw error
      }
    },
    async discard(){
      await flight
      if(ack){
        try{await store.removeDraft(ack)}
        catch(e){if(e.code!=='CONFLICT')throw e}
      }
      this.close()
    },
    close(){pending=null;slot.close()}
  }
}

export function splitText(text,limit=32768){
  const parts=[]
  let part='',bytes=0
  for(const ch of text){
    const code=ch.codePointAt(0)
    const length=code<128?1:code<2048?2:code<65536?3:4
    if(bytes+length>limit){parts.push(part);part='';bytes=0}
    part+=ch
    bytes+=length
  }
  if(part)parts.push(part)
  return parts
}
