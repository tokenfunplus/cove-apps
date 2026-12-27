import {edges} from "./styles.js"
import {t,language} from "./locale.js"
import {formats,clock,subject,tones} from "./press.js"
import {decode} from "./specimens.js"

export const steps = [
  [
    {
      "sql": "CREATE TABLE prints (id INTEGER PRIMARY KEY, title TEXT NOT NULL, created INTEGER NOT NULL, layout TEXT NOT NULL, proof TEXT NOT NULL)"
    }
  ],
  [
    {
      "sql": "CREATE TABLE clippings (delivery TEXT PRIMARY KEY, words TEXT NOT NULL, created INTEGER NOT NULL)"
    },
    {
      "sql": "CREATE TABLE editions (id INTEGER PRIMARY KEY, title TEXT NOT NULL, trio TEXT NOT NULL, created INTEGER NOT NULL)"
    }
  ],
  [
    {
      "sql": "CREATE TABLE mounts (specimen TEXT PRIMARY KEY, mounted INTEGER NOT NULL, memo TEXT NOT NULL)"
    },
    {
      "sql": "CREATE TABLE gathering (id INTEGER PRIMARY KEY, picks TEXT NOT NULL)"
    }
  ],
  [
    {
      "sql": "CREATE TABLE preferences (id INTEGER PRIMARY KEY, language TEXT NOT NULL)"
    }
  ]
]
export const supports = key => Boolean(window.cove?.supports?.(key))
export const writable = ctx => !ctx.readOnly && (!ctx.phone || (ctx.connected && ctx.phoneCanEdit))

export function itemFor(doc,title,locale=language) {
  const tr=key=>t(key,locale)
  const {name,w,h}=formats[doc.size]
  const plants=doc.layers.filter(l=>l.key!=="type").map(l=>tr(subject(l)))
  const words=doc.layers.filter(l=>l.key==="type").map(l=>l.text)
  const label=title||tr("Untitled print")
  const detail=tr(name)+" · "+w+" × "+h+" px\n"+tr("Exposure ")+clock(doc.time)
  const content=[label,detail,...(doc.frame&&doc.frame!=="plain"?[tr("Border — ")+tr(edges[doc.frame])]:[]),...(doc.toner&&doc.toner!=="blue"?[tr("Finish — ")+tr(tones[doc.toner].name)]:[]),...(plants.length?[tr("Subjects — ")+plants.join(["zh-CN","ja"].includes(locale)?"、":", ")]:[]), ...words.map(text=>tr("Inscription — ")+text)].join("\n")
  return {label,detail,content}
}

export async function recent(limit=4, before=Number.MAX_SAFE_INTEGER, search="") {
  if(search)return cove.sql.query("SELECT id,title,created,layout,proof FROM prints WHERE id < ? AND instr(lower(title),lower(?))>0 ORDER BY id DESC LIMIT ?",[before,search,limit])
  return cove.sql.query("SELECT id,title,created,layout,proof FROM prints WHERE id < ? ORDER BY id DESC LIMIT ?",[before,limit])
}
export async function contextItems(){
  const items=[], caps=cove.actions.thumbnailLimits
  let budget=Math.min(caps?.totalURLBytes||0,155000)
  for (const end of [0,1]) {
    const rows=await recent(4,end?items.at(-1).id:Number.MAX_SAFE_INTEGER)
    for (const {id,title,layout,proof} of rows) {
      const item=itemFor(JSON.parse(layout),title)
      if(caps && proof.startsWith("data:image/webp;base64,") && proof.length<budget &&
        proof.length*.75<caps.maxBytes && caps.maxSide>=320){
        item.thumbnail=proof
        budget-=proof.length
      }
      items.push({...item,id})
    }
    if(rows.length<4) break
  }
  if(!items.length) return {text:t("No finished prints yet. Rinse and save a print in Sunprint first.")}
  return {items:items.map(({id,...item})=>item)}
}

export function thumbnail(canvas) {
  let quality=.77
  let result=canvas.toDataURL("image/webp",quality)
  while(result.length>27500 && quality>.22) {
    quality-=.14
    result=canvas.toDataURL("image/webp",quality)
  }
  if (result.length>36000) {
    const small=document.createElement("canvas")
    small.width=canvas.width/3;small.height=canvas.height/3
    small.getContext("2d").drawImage(canvas,0,0,small.width,small.height)
    result=small.toDataURL("image/png")
  }
  return result
}

async function persistPhotos(documents,photos) {
  const saved=structuredClone(documents)
  const files=new Map()
  for(const doc of saved)for(const l of doc.layers){
    if(l.key!=="photo")continue
    if(!files.has(l.asset)) {
      const {id}=await cove.media.put({dataUrl:photos.get(l.asset).dataUrl})
      files.set(l.asset,id)
    }
    l.asset=files.get(l.asset)
  }
  return saved
}
export async function archive(doc, proof, photos) {
  const [saved]=await persistPhotos([doc],photos)
  await cove.sql.execute("INSERT INTO prints (title,created,layout,proof) VALUES (?,?,?,?)",
    [saved.title,Date.now(),JSON.stringify(saved),proof])
}

export async function restore(layout,photos) {
  const doc=JSON.parse(layout)
  if(!formats[doc.size]||!Array.isArray(doc.layers)||doc.layers.length>18)throw Error("Invalid print")
  for (const l of doc.layers) {
    if(l.key!=="photo"||photos.has(l.asset)) continue
    const file=await cove.media.get({id:l.asset})
    if(!file)throw Error("Missing photo")
    photos.set(l.asset,{img:await decode(file.dataUrl),dataUrl:file.dataUrl})
  }
  return doc
}

export async function discard(record){
  await cove.sql.execute("DELETE FROM prints WHERE id=?",[record.id])
  await pruneMedia([JSON.parse(record.layout)])
}
async function pruneMedia(docs){
  const assets=new Set(docs.flatMap(doc=>doc.layers.filter(l=>l.key==="photo").map(l=>l.asset)))
  if(!supports("media.remove"))return
  for (const id of assets) {
    const references=await cove.sql.query("SELECT id FROM prints WHERE instr(layout,?)>0 LIMIT 1",[JSON.stringify(id)])
    if(references.length)continue
    const shared=await cove.sql.query("SELECT id FROM editions WHERE instr(trio,?)>0 LIMIT 1",[JSON.stringify(id)])
    if(!shared.length)await cove.media.remove({id})
  }
}

export async function saveEdition(title,designs,photos,paper="a4"){
  const trio=await persistPhotos(designs,photos)
  await cove.sql.execute("INSERT INTO editions (title,trio,created) VALUES (?,?,?)",[title,JSON.stringify({paper,docs:trio}),Date.now()])
}
export async function deleteEdition(id){
  const [record]=await cove.sql.query("SELECT trio FROM editions WHERE id=?",[id])
  if(!record)return
  await cove.sql.execute("DELETE FROM editions WHERE id=?",[id])
  const trio=JSON.parse(record.trio)
  await pruneMedia(trio.docs||trio)
}

// Keep only the short inscription the reader chose. An empty string is a
// dismissal receipt, so redelivering the same ID can never resurrect the text.
export function browserInbox({pending,acknowledged,error}){
  let current=null, acked=null, running=false, retry=false
  function supportsDelivery(){
    return supports("ui.acceptBrowserSelection")
  }
  async function process(){
    if(running){retry=true;return}
    running=true
    try{
      do{
        retry=false
        const delivery=current
        if(!delivery||!supportsDelivery()||delivery.id===acked)break
        try{
          const [record]=await cove.sql.query("SELECT words FROM clippings WHERE delivery=?",[delivery.id])
          if(current?.id!==delivery.id)continue
          if(!record){pending(delivery);continue}
          if(!(await cove.ui.acceptBrowserSelection(delivery.id))?.ok)throw Error("Receipt pending")
          acked=delivery.id
          if(current?.id===delivery.id)acknowledged(delivery.id)
        }catch{
          if(current?.id===delivery.id)error(delivery.id)
        }
      }while(retry)
    }finally{running=false}
  }
  return {
    receive(context){
      const d=context.browserSelection
      if(context.surface!=="panel"||d?.format!=="cove.browser-selection/1"||
        !supportsDelivery()||typeof d.id!=="string"||!d.id||d.id.length>128||
        typeof d.text!=="string"||d.text.length>12000)return
      current={id:d.id,text:d.text,domain:typeof d.domain==="string"?d.domain.slice(0,255):""}
      return process()
    },
    async decide(id,words){
      if(!current||id!==current.id||!supportsDelivery())throw Error("Selection changed")
      await cove.sql.execute("INSERT INTO clippings (delivery,words,created) VALUES(?,?,?) ON CONFLICT(delivery) DO NOTHING",[id,words,Date.now()])
      const [stored]=await cove.sql.query("SELECT words FROM clippings WHERE delivery=?",[id])
      if(!stored)throw Error("No receipt")
      await process()
      return stored.words
    },
    retry:process
  }
}
