import {t} from './language.js'

export const db = [[
  {sql:'CREATE TABLE plants (id INTEGER PRIMARY KEY, key TEXT UNIQUE NOT NULL, name TEXT NOT NULL, kind INTEGER NOT NULL, days INTEGER NOT NULL, created INTEGER NOT NULL)'},
  {sql:'CREATE TABLE logs (plant TEXT NOT NULL, day INTEGER NOT NULL, stamp INTEGER NOT NULL, PRIMARY KEY (plant,day))'},
  {sql:'CREATE INDEX entries ON logs(stamp)'}
],[
  {sql:'ALTER TABLE logs ADD COLUMN backfilled INTEGER NOT NULL DEFAULT 0'},
  {sql:'CREATE INDEX log_calendar ON logs(day,stamp)'}
],[
  {sql:"CREATE TABLE preferences (id INTEGER PRIMARY KEY CHECK(id=1), language TEXT NOT NULL)"},
  {sql:"INSERT INTO preferences(id,language) VALUES(1,'en')"}
]]

export async function localLanguage(sql) {
  const [row]=await sql.query('SELECT language FROM preferences WHERE id=1',[])
  return row.language==='zh-CN'?'zh-CN':'en'
}

export function saveLanguage(sql,language) {
  return sql.execute('UPDATE preferences SET language=? WHERE id=1',[language])
}

const dayMs = 86400000
export function today(d=new Date()) {
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/dayMs
}
export function date(day,full=false) {
  const d = new Date(day*dayMs)
  const year=d.getUTCFullYear()
  const yearVisible=full||year!==new Date().getFullYear()
  return t(
    d.toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:yearVisible?'numeric':undefined}),
    (yearVisible?year+'年':'')+(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'
  )
}

// One integer per local calendar day. UTC arithmetic keeps DST out of intervals.
export function isoDate(day) {
  return new Date(day*dayMs).toISOString().slice(0,10)
}

export function parseDate(text) {
  if(!/^\d{4}-\d{2}-\d{2}$/.test(text)||text.startsWith('0000'))return null
  const value=Date.parse(text+'T00:00:00Z')/dayMs
  return Number.isInteger(value)&&isoDate(value)===text?value:null
}

export function monthFor(day,offset=0) {
  const d=new Date(day*dayMs)
  d.setUTCMonth(d.getUTCMonth()+offset,1)
  return {first:d.getTime()/dayMs,weekday:(d.getUTCDay()+6)%7,year:d.getUTCFullYear(),month:d.getUTCMonth()+1}
}

export function next(p) {
  return p.last==null?p.created:p.last+p.days
}

export function validateDate(day,now,recorded) {
  if(!Number.isInteger(day))return t('Enter a valid date, e.g. '+isoDate(now-1)+'.','请输入有效日期，例如 '+isoDate(now-1)+'。')
  if(day>now)return t('Choose a date in the past.','不能补记未来的浇水。')
  if(recorded.has(day))return t('Already watered on this date. Choose another day.','这天已记录浇水，每盆每天只记一次。')
  if(day===now)return t('Use Water in the garden for today.','今天请在花园里点「浇水」。')
  return ''
}

export function listPlants(sql,id) {
  return sql.query('SELECT p.*, (SELECT max(day) FROM logs WHERE plant=p.key) AS last, (SELECT stamp FROM logs WHERE plant=p.key ORDER BY day DESC LIMIT 1) AS lastStamp FROM plants p WHERE p.id>? ORDER BY p.id LIMIT 200',[id])
}

export function listEntries(sql,cursor,plant) {
  const filters=[], params=[]
  if(plant){
    filters.push('l.plant=?')
    params.push(plant)
  }
  if(cursor){
    filters.push('(l.day,l.stamp,l.rowid)<(?,?,?)')
    params.push(cursor.day,cursor.stamp,cursor.rowid)
  }
  return sql.query(
    'SELECT l.rowid AS rowid,l.day,l.stamp,l.backfilled,p.key,p.kind,p.name FROM logs l JOIN plants p ON p.key=l.plant'+
    (filters.length?' WHERE '+filters.join(' AND '):'')+
    ' ORDER BY l.day DESC, l.stamp DESC, l.rowid DESC LIMIT 51',
    params
  )
}

// Compare the original editable fields inside the write, across all open views.
const unchanged='key=? AND name=? AND kind=? AND days=?'
const fields=p=>[p.key,p.name,p.kind,p.days]

export async function savePlant(sql,original,values) {
  const result=original
    ?await sql.execute('UPDATE plants SET name=?,kind=?,days=? WHERE '+unchanged,
      [values.name,values.kind,values.days,...fields(original)])
    :await sql.execute('INSERT INTO plants(key,name,kind,days,created) VALUES(?,?,?,?,?)',
      [...fields(values),today()])
  return result.changes===1
}

export async function deletePlant(sql,original) {
  const params=fields(original)
  await sql.transaction([
    {sql:'DELETE FROM logs WHERE plant IN (SELECT key FROM plants WHERE '+unchanged+')',params},
    {sql:'DELETE FROM plants WHERE '+unchanged,params}
  ])
  return !(await sql.query('SELECT key FROM plants WHERE key=?',[original.key])).length
}

export async function record(sql,key,day,backfilled) {
  const stamp=Date.now()
  const now=today(new Date(stamp))
  if(!Number.isInteger(day)||(backfilled?day>=now:day!==now))return false
  const result=await sql.execute(
    'INSERT INTO logs(plant,day,stamp,backfilled) SELECT key,?,?,? FROM plants WHERE key=? ON CONFLICT(plant,day) DO NOTHING',
    [day,stamp,backfilled?1:0,key]
  )
  return result.changes===1
}

export function removeEntry(sql,key,day,stamp) {
  return sql.execute('DELETE FROM logs WHERE plant=? AND day=? AND stamp=?',[key,day,stamp])
}

// Read the dates and schedule in one statement, so they describe the same state.
export async function schedules(sql,key=null) {
  const rows=await sql.query(
    'SELECT p.name,p.kind,p.days,p.created,'+
    ' (SELECT group_concat(day) FROM (SELECT day FROM logs WHERE plant=p.key ORDER BY day DESC LIMIT 7)) AS recent,'+
    ' (SELECT max(stamp) FROM logs WHERE plant=p.key) AS activity FROM plants p'+
    (key?' WHERE p.key=?':'')+' ORDER BY activity DESC,p.id DESC LIMIT 100',
    key?[key]:[]
  )
  return rows.map(row=>{
    const dates=row.recent==null?[]:row.recent.split(',').map(Number)
    return {...row,dates,last:dates[0]??null}
  })
}
