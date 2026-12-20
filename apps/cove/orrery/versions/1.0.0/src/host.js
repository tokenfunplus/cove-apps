import {objects} from './catalog.js'
const api=window.cove
const prefix='orrery:1:'
const slots=[...Object.keys(objects),'enceladus','pole']
const parse=s=>{try{return JSON.parse(s)}catch{return null}}
export const live=!!api
export const supports=key=>!!api?.supports?.(key)
let cache={}, writes=Promise.resolve()
export const read=key=>cache[key]
export function write(key,value){
  cache[key]=value
  const json=JSON.stringify(value)
  const request=writes.then(()=>{
    if(api)return api.sql.execute('INSERT OR REPLACE INTO atlas (key, value) VALUES (?,?)',[key,json])
    localStorage.setItem(prefix+key,json)
  })
  writes=request.catch(()=>{})
  return request
}
export function bookmarks(){
  return slots.map(slot=>cache['mark-'+slot]&&{...cache['mark-'+slot],slot}).filter(record=>record&&Object.hasOwn(objects,record.id)).sort((a,b)=>b.saved-a.saved)
}
async function refresh(){
  const records=await api.sql.query('SELECT key,value FROM atlas')
  cache=Object.fromEntries(records.map(({key,value})=>[key,parse(value)]))
}
export async function init(){
  if(!api){
    for(const key of ['lang','seen','visited',...slots.map(x=>'mark-'+x)])cache[key]=parse(localStorage.getItem(prefix+key))
    return
  }
  await api.ready
  await api.sql.migrate([[{sql:'CREATE TABLE IF NOT EXISTS atlas (key TEXT PRIMARY KEY, value TEXT NOT NULL)'}]])
  await refresh()
  if(supports('actions.register'))await api.actions.register('atlas.saved',async()=>{
    await writes;await refresh()
    const items=bookmarks().map(item=>({label:item.name,detail:item.note,content:JSON.stringify(item)}))
    return items.length?{items}:{text:cache.lang==='zh'?'请先用书签按钮收藏一个视角。':'Save a view with the bookmark button first.'}
  })
}
export async function share(text){return api.chat.addToDraft(text)}
export async function say(text,lang){
  if(supports('speech.speak'))return api.speech.speak({text,language:lang==='zh'?'zh-CN':'en-US',rate:1})
  const synth=window.speechSynthesis
  if(!synth)throw Error('speech')
  const voice=synth.getVoices().find(x=>x.localService&&x.lang.toLowerCase().startsWith(lang))
  if(!voice)throw Error('voice')
  synth.cancel()
  const line=new SpeechSynthesisUtterance(text)
  line.voice=voice;line.lang=voice.lang
  synth.speak(line)
}
export function quiet(){
  if(supports('speech.stop'))return api.speech.stop().catch(()=>{})
  if(!api)window.speechSynthesis?.cancel()
}
