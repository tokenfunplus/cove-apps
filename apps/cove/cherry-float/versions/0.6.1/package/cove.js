import {languageCode,setLanguage,t,draftText} from './locale.js'
import {readSet} from './sweets.js'
import {record,readMix,cleanName,servings} from './menu.js'

const migrations=[[{sql:'CREATE TABLE floats (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, mix TEXT NOT NULL, UNIQUE(name, mix))'}],[
  {
    "sql": "CREATE TABLE stamps (day TEXT NOT NULL, guest INTEGER NOT NULL, stars INTEGER NOT NULL, PRIMARY KEY(day, guest))"
  },
  {
    "sql": "CREATE TABLE supplies (id INTEGER PRIMARY KEY, settings TEXT NOT NULL)"
  },
  {
    "sql": "CREATE TABLE deliveries (id TEXT PRIMARY KEY)"
  }
],[
  {
    "sql": "CREATE TABLE pairings (id INTEGER PRIMARY KEY AUTOINCREMENT, recipe TEXT NOT NULL UNIQUE)"
  },
  {
    "sql": "CREATE TABLE sweets (guest INTEGER PRIMARY KEY, plate INTEGER NOT NULL)"
  },
  {
    "sql": "CREATE TABLE pending_order (id INTEGER PRIMARY KEY, ticket TEXT NOT NULL)"
  }
],[{sql:'ALTER TABLE floats ADD COLUMN batch INTEGER NOT NULL DEFAULT 1'}],[{sql:'CREATE TABLE preferences (id INTEGER PRIMARY KEY, language TEXT NOT NULL)'}]]
let ctx={},ready=false,opening=false,registered=false
export const supports=method=>Boolean(globalThis.cove?.supports?.(method))
export const canRead=()=>ready
export const canSave=()=>ready && supports('sql.execute') && !ctx.readOnly &&
  (!ctx.phone || (ctx.connected===true && ctx.phoneCanEdit===true))
export const canDelete=()=>canSave()&&!ctx.phone&&supports('ui.confirm')
export function storageNote(){
  if(!globalThis.cove)return 'Open this app in Cove to keep favorites.'
  if(ctx.phone&&!ctx.connected)return 'Phone disconnected. Reconnect to load favorites.'
  if(opening)return 'Loading favorites…'
  if(!ready)return 'Favorites unavailable. Reopen Cherry Float in Cove to reconnect.'
  if(!canSave())return 'Favorites are read-only here. Save on the Mac or enable editing.'
  return ''
}
export async function favorites(before=Number.MAX_SAFE_INTEGER) {
  if(!ready)throw new Error('Storage unavailable')
  const rows=await cove.sql.query('SELECT id, name, mix, batch FROM floats WHERE id < ? ORDER BY id DESC LIMIT 24',[before])
  return rows.flatMap(row=>{
    try{
      const mix=readMix(JSON.parse(row.mix)),name=cleanName(row.name)
      return mix && name ? [{id:row.id,mix,name,n:servings(row.batch)?row.batch:1}]:[]
    }catch{return []}
  })
}
export async function hasFavorite(name,mix,n){
  if(!ready)return false
  const list=await cove.sql.query('SELECT id FROM floats WHERE name = ? AND mix = ? AND batch = ? LIMIT 1',
    [cleanName(name),JSON.stringify(readMix(mix)),n])
  return list.length>0
}
export async function saveFavorite(name,mix,n=1){
  if(!canSave())throw new Error('Saving unavailable')
  return cove.sql.execute('INSERT INTO floats (name, mix, batch) VALUES (?, ?, ?) ON CONFLICT(name, mix) DO UPDATE SET batch = excluded.batch WHERE batch <> excluded.batch',
    [cleanName(name),JSON.stringify(readMix(mix)),servings(n)?n:1])
}
export async function removeFavorite(item){
  if(!canDelete())return false
  const result=await cove.sql.execute('DELETE FROM floats WHERE id = ? AND name = ? AND batch = ?',[item.id,item.name,item.n])
  if(!result.changes)throw new Error('Favorite changed before removal')
  return true
}
async function records(){
  const all=await favorites()
  if(!all.length)return {text:t('No saved floats yet. Serve a float and save it to Favorites first.')}
  const entries=all.map(({name,mix,n})=>({mix,item:record(name,mix,n)}))
  if(languageCode()!=='en')for(const {item} of entries){
    const [contract,...lines]=item.content.split('\n')
    item.content=contract+'\n'+draftText(lines.join('\n'),item.label)
    item.detail=t(item.detail)
  }
  if(cove.actions.thumbnailLimits){
    try{
      const {thumbnails}=await import('./glass.js')
      await thumbnails(entries,cove.actions.thumbnailLimits)
    }catch{
      // The recipe remains usable if the browser cannot encode a thumbnail.
    }
  }
  return {items:entries.map(entry=>entry.item)}
}
async function connect(notify) {
  if(opening||ready||!supports('sql.query')||ctx.phone&&!ctx.connected)return
  opening=true
  try{
    if(!ctx.phone && supports('sql.migrate'))await cove.sql.migrate(migrations)
    // A phone has to read the refreshed copy before saving after a disconnect.
    await cove.sql.query('SELECT id FROM floats ORDER BY id DESC LIMIT 1')
    ready=!ctx.phone||ctx.connected===true
    if(ready&&!languageChanged){
      try{
        const [pref]=await cove.sql.query('SELECT language FROM preferences WHERE id = 1')
        if(!languageChanged&&pref?.language)setLanguage(pref.language)
      }catch{/* Keep the default if this surface cannot read preferences. */}
    }
    if(ready && !registered && supports('actions.register')){
      cove.actions.register('floats.list',records)
      registered=true
    }
  }catch{ready=false}
  finally{opening=false;notify(ctx)}
}
let languageChanged=false,writing=Promise.resolve()
export function chooseLanguage(next){
  languageChanged=true
  setLanguage(next)
  writing=writing.catch(()=>{}).then(async()=>{
    if(!canSave())throw Error('Read-only preferences')
    await cove.sql.execute('INSERT INTO preferences (id, language) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET language = excluded.language',[next])
  })
  return writing
}
export async function start(notify){
  if(!globalThis.cove)return
  await cove.ready
  function change(next){
    const reconnect=ctx.phone&&!ctx.connected&&next.connected
    const first=!ctx.surface
    ctx=next
    if(ctx.phone && !ctx.connected)ready=false
    if(first||reconnect)connect(notify)
    notify(ctx)
  }
  change(cove.ui.getContext())
  cove.ui.onContextChange(change)
}

export async function readPantry(){
  if(!ready)return {}
  const [row]=await cove.sql.query('SELECT settings FROM supplies WHERE id = 1')
  return row?JSON.parse(row.settings):{}
}
export async function savePantry(profile){
  if(!canSave())throw new Error('Pantry storage unavailable')
  await cove.sql.execute('INSERT INTO supplies (id, settings) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET settings = excluded.settings',[JSON.stringify(profile)])
}
export async function stamps(date){
  if(!ready)return []
  return cove.sql.query('SELECT guest, MAX(stars) AS best, MAX(CASE WHEN day = ? THEN stars ELSE 0 END) AS today FROM stamps GROUP BY guest LIMIT 16',[date])
}
export async function stamp(date,guest,stars){
  if(!canSave())throw new Error('Stamp storage unavailable')
  await cove.sql.execute('INSERT INTO stamps (day, guest, stars) VALUES (?, ?, ?) ON CONFLICT(day, guest) DO UPDATE SET stars = MAX(stars, excluded.stars)',[date,guest,stars])
}
export async function delivered(id){
  if(!ready)return false
  return (await cove.sql.query('SELECT id FROM deliveries WHERE id = ? LIMIT 1',[id])).length>0
}
export async function keepSelection(id,name,mix,n=1){
  if(!canSave()||!supports('sql.transaction'))throw new Error('Import storage unavailable')
  const value=readMix(mix)
  if(!value||!cleanName(name))throw new Error('Invalid float')
  await cove.sql.transaction([
    {sql:'INSERT INTO floats (name, mix, batch) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM deliveries WHERE id = ?) ON CONFLICT(name, mix) DO UPDATE SET batch = excluded.batch WHERE batch <> excluded.batch',params:[cleanName(name),JSON.stringify(value),servings(n)?n:1,id]},
    {sql:'INSERT OR IGNORE INTO deliveries (id) VALUES (?)',params:[id]}
  ])
}

export async function saveSet(value){
  const set=readSet(value)
  if(!canSave()||!set)throw new Error('Pairing unavailable')
  return cove.sql.execute('INSERT OR IGNORE INTO pairings (recipe) VALUES (?)',[JSON.stringify(set)])
}
export async function sets(before=Number.MAX_SAFE_INTEGER){
  if(!ready)return []
  const rows=await cove.sql.query('SELECT id, recipe FROM pairings WHERE id < ? ORDER BY id DESC LIMIT 16',[before])
  return rows.flatMap(({id,recipe})=>{
    try{
      const set=readSet(JSON.parse(recipe))
      return set?[{...set,id}]:[]
    }catch{return []}
  })
}
export async function removeSet(id){
  if(!canDelete())return false
  const result=await cove.sql.execute('DELETE FROM pairings WHERE id = ?',[id])
  if(!result.changes)throw new Error('Pairing changed before removal')
  return true
}
export async function sweetStamps(){
  return ready?cove.sql.query('SELECT guest, plate FROM sweets LIMIT 16'):[]
}
export async function stampSweet(guest,plate){
  if(!canSave())throw new Error('Stamp storage unavailable')
  return cove.sql.execute('INSERT OR IGNORE INTO sweets (guest, plate) VALUES (?, ?)',[guest,plate])
}
export async function resumeOrder(){
  if(!canRead())return null
  const [row]=await cove.sql.query('SELECT ticket FROM pending_order WHERE id = 1')
  if(!row)return null
  const {id,misses,hints,mix,date}=JSON.parse(row.ticket)
  if(!Number.isInteger(id)||![misses,hints].every(x=>Number.isInteger(x)&&x>=0)||hints>5||!readMix(mix))return null
  return {id,misses,hints,mix:readMix(mix),date}
}
export async function storeOrder(value){
  if(!canSave())return
  if(!value)return cove.sql.execute('DELETE FROM pending_order WHERE id = 1')
  await cove.sql.execute('INSERT INTO pending_order (id,ticket) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET ticket = excluded.ticket',[JSON.stringify(value)])
}
