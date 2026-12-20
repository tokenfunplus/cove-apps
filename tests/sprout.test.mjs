import assert from 'node:assert/strict'
import test from 'node:test'
import {DatabaseSync} from 'node:sqlite'
import {
  db, today, date, parseDate, isoDate, monthFor, next, validateDate,
  listPlants, listEntries, record, removeEntry, savePlant, deletePlant, localLanguage, saveLanguage, schedules
} from '../apps/fern-studio/sprout/versions/1.3.0/package/watering.js'

import {scheduleItems, readSnapshot, draftText} from '../apps/fern-studio/sprout/versions/1.3.0/package/schedule.js'
import {setLanguage} from '../apps/fern-studio/sprout/versions/1.3.0/package/language.js'

function fixture(t) {
  const store=new DatabaseSync(':memory:')
  t.after(()=>store.close())
  const sql={
    query:(text,params)=>store.prepare(text).all(...params),
    execute:(text,params)=>store.prepare(text).run(...params),
    transaction(statements){
      store.exec('BEGIN')
      try{
        for(const statement of statements)sql.execute(statement.sql,statement.params)
        store.exec('COMMIT')
      }catch(error){
        store.exec('ROLLBACK')
        throw error
      }
    }
  }
  function migrate(steps){
    for(const {sql} of steps)store.exec(sql)
  }
  migrate(db[0])
  for(const key of ['a','b']){
    sql.execute('INSERT INTO plants (key,name,kind,days,created) VALUES (?,?,0,5,?)',[key,key,today()])
  }
  return {sql,upgrade:()=>db.slice(1).forEach(migrate)}
}

test('local calendar days survive DST, leap days and year boundaries',()=>{
  assert.equal(isoDate(today(new Date(2025,2,9,0,30))),'2025-03-09')
  assert.equal(isoDate(today(new Date(2025,10,2,23,30))),'2025-11-02')
  assert.equal(isoDate(parseDate('2024-02-28')+1),'2024-02-29')
  assert.equal(isoDate(parseDate('2026-12-29')+5),'2027-01-03')
  assert.equal(isoDate(monthFor(parseDate('2025-03-31'),-1).first),'2025-02-01')
  assert.equal(monthFor(parseDate('2024-01-01')).weekday,0)
  assert.equal(date(parseDate('2024-02-29'),true),'Feb 29, 2024')
})

test('strict date parsing and distinct errors for invalid, duplicate, current and future dates',()=>{
  for(const value of ['','2023-02-29','0000-01-01','2024-04-31','2024-13-01','2024-01-01T12:00','2024-2-29']){
    assert.equal(parseDate(value),null)
  }
  const now=today(), days=new Set([now-2])
  assert.match(validateDate(null,now,days),/valid date/)
  assert.match(validateDate(now-2,now,days),/Already/)
  assert.match(validateDate(now,now,days),/today/)
  assert.match(validateDate(now+1,now,days),/past/)
  assert.equal(validateDate(now-1,now,days),'')
})

test('upgrade retains old plants and logs, and older entries never displace a newer watering',async t=>{
  const {sql,upgrade}=fixture(t)
  const now=today()
  sql.execute('INSERT INTO logs(plant,day,stamp) VALUES (?,?,?)',['a',now-3,123])
  upgrade()
  const due=async()=>next((await listPlants(sql,0))[0])
  assert.equal(await due(),now+2)
  assert.equal(await record(sql,'a',now-5,true),true)
  assert.equal(await due(),now+2)
  assert.equal(await record(sql,'a',now-1,true),true)
  assert.equal(await due(),now+4)
  const history=await listEntries(sql)
  assert.deepEqual(history.map(({day,backfilled})=>[day,backfilled]),[[now-1,1],[now-3,0],[now-5,1]])
  assert.equal(history[1].stamp,123)
  assert.equal(await record(sql,'a',now,false),true)
  assert.equal(await due(),now+5)
  await removeEntry(sql,'a',now,(await listEntries(sql))[0].stamp)
  assert.equal(await due(),now+4)
  await removeEntry(sql,'a',now-1,(await listEntries(sql,null,'a'))[0].stamp)
  assert.equal(await due(),now+2)
  assert.equal((await listEntries(sql))[0].stamp,123)
})

test('guards per-plant uniqueness and rejects missing plants, future and invalid dates at write time',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  const now=today()
  assert.equal(await record(sql,'a',now-1,true),true)
  assert.equal(await record(sql,'a',now-1,true),false)
  assert.equal(await record(sql,'b',now-1,true),true)
  assert.equal(await record(sql,'removed',now-2,true),false)
  for(const d of [now+1,now,null,NaN,now-2.5])assert.equal(await record(sql,'a',d,true),false)
  assert.equal(await record(sql,'a',now-2,false),false)
  assert.equal((await listEntries(sql)).length,2)
  await removeEntry(sql,'a',now-1,(await listEntries(sql,null,'a'))[0].stamp)
  const [a,b]=await listPlants(sql,0)
  assert.equal(next(a),now)
  assert.equal(next(b),now+4)
})

test('two editors cannot overwrite changes, delete newer data or restore a removed plant',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  const [old]=await listPlants(sql,0)
  await record(sql,old.key,today(),false)
  const edited={...old,name:'New'}
  assert.equal(await savePlant(sql,old,edited),true)
  assert.equal(await savePlant(sql,old,{...old,days:3}),false)
  assert.equal(await deletePlant(sql,old),false)
  assert.equal((await listEntries(sql)).length,1)
  assert.equal(await deletePlant(sql,edited),true)
  assert.equal((await listEntries(sql)).length,0)
  assert.equal(await savePlant(sql,edited,old),false)
  assert.deepEqual((await listPlants(sql,0)).map(p=>p.key),['b'])
})

test('plant journal applies its filter before pagination, even for identical names',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  sql.execute("UPDATE plants SET name='Basil'",[])
  for(let i=1;i<=61;i++){
    for(const key of ['a','b'])await record(sql,key,today()-i,true)
  }
  const first=await listEntries(sql,null,'b')
  const second=await listEntries(sql,first[49],'b')
  const all=first.slice(0,50).concat(second)
  assert.equal(all.length,61)
  assert.ok(all.every((r,i)=>r.key==='b'&&r.day===today()-i-1))
})

test('pagination is ordered by watering date even with identical timestamps',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  for(let i=0;i<34;i++){
    for(const key of ['a','b'])sql.execute('INSERT INTO logs(plant,day,stamp,backfilled) VALUES (?,?,?,1)',[key,today()-i-1,999])
  }
  const first=await listEntries(sql)
  assert.equal(first.length,51)
  const second=await listEntries(sql,first[49])
  const all=first.slice(0,50).concat(second)
  assert.equal(new Set(all.map(r=>r.rowid)).size,68)
  assert.equal(all.length,68)
  assert.ok(all.every((r,i)=>r.day===today()-Math.floor(i/2)-1))
})

test('English defaults and the locale preference survives reads without changing user names',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  assert.equal(await localLanguage(sql),'en')
  await saveLanguage(sql,'zh-CN')
  setLanguage(await localLanguage(sql))
  t.after(()=>setLanguage('en'))
  assert.equal(date(parseDate('2024-02-29'),true),'2024\u5e742\u670829\u65e5')
  assert.equal((await listPlants(sql,0))[0].name,'a')
  assert.equal(readSnapshot(scheduleItems(await schedules(sql,'a')).items[0]).language,'zh-CN')
})

test('undo from another window does not remove a replacement entry',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  const day=today()
  await record(sql,'a',day,false)
  const [old]=await listEntries(sql)
  sql.execute('UPDATE logs SET stamp=stamp+1 WHERE plant=?',['a'])
  assert.equal((await removeEntry(sql,'a',day,old.stamp)).changes,0)
  assert.equal((await listEntries(sql)).length,1)
})

test('saved schedule keeps its original name, order, spacing and last seven dates without live state',async t=>{
  const {sql,upgrade}=fixture(t)
  upgrade()
  for(let n=9;n>0;n--)await record(sql,'a',today()-n,true)
  const before=sql.query('SELECT total_changes() AS n',[])[0].n
  const frozen=scheduleItems(await schedules(sql,'a'))
  assert.equal(frozen.items.length,1)
  assert.equal(sql.query('SELECT total_changes() AS n',[])[0].n,before)
  const item=frozen.items[0]
  assert.match(item.content,/^Plant · a\nIllustration · Monstera\n/)
  assert.doesNotMatch(item.content,/\b(key|rowid|stamp)\b/)
  const [plant]=await listPlants(sql,0)
  await savePlant(sql,plant,{...plant,name:'Revised',days:10})
  await record(sql,'a',today(),false)
  const snapshot=readSnapshot(item)
  assert.equal(snapshot.name,'a')
  assert.equal(snapshot.due,today()+4)
  assert.deepEqual(snapshot.dates,Array.from({length:7},(_,i)=>today()-i-1))
  assert.ok(draftText(snapshot).includes(isoDate(today()+4)))
  const current=readSnapshot(scheduleItems(await schedules(sql,'a')).items[0])
  assert.equal(current.name,'Revised')
  assert.equal(current.due,today()+10)
  const b=readSnapshot(scheduleItems(await schedules(sql,'b')).items[0])
  assert.equal(b.due,today())
  assert.deepEqual(b.dates,[])
})

test('snapshot parser rejects malformed dates, paths and excessive records',()=>{
  const record={plant:'<img>',illustration:'Monstera',asOf:'2026-04-01',nextWatering:'2026-04-10',intervalDays:9,recentWaterings:[]}
  for(const invalid of [{illustration:'../icon.png'},{nextWatering:'2025-04-31'},{intervalDays:-1},{recentWaterings:Array(8).fill('2026-04-01')}]){
    assert.equal(readSnapshot({content:JSON.stringify({...record,...invalid})}),null)
  }
  assert.equal(readSnapshot({content:'{}'}),null)
  assert.equal(readSnapshot(null),null)
  assert.equal(readSnapshot({content:JSON.stringify(record)}).name,'<img>')
})

test('candidate records stay within the host item and encoded byte limits',()=>{
  const plant={kind:0,name:'\u8449'.repeat(32),days:7,last:today(),dates:Array(7).fill(today())}
  const result=scheduleItems(Array(106).fill(plant))
  assert.ok(result.items.length>0&&result.items.length<=100)
  assert.ok(Buffer.byteLength(JSON.stringify(result))<64*1024)
  assert.equal(readSnapshot(result.items.at(-1)).name,plant.name)
})

test('English and Chinese schedules preserve punctuation across locales, without database identifiers',t=>{
  t.after(()=>setLanguage('en'))
  const name='Leaf · #3: "A", \u3001<Bay> / {2}'
  const row={name,kind:4,days:1,last:today(),dates:[today(),today()-4],key:'hidden-key',stamp:8573618}
  for(const locale of ['en','zh-CN']){
    setLanguage(locale)
    const item=scheduleItems([row]).items[0]
    assert.equal(item.content.split('\n').length,6)
    assert.ok(item.content.startsWith((locale==='en'?'Plant':'\u690d\u7269')+' · '+name+'\n'))
    assert.doesNotMatch(item.content,/hidden-key|8573618|recentWaterings|intervalDays/)
    setLanguage(locale==='en'?'zh-CN':'en')
    const parsed=readSnapshot({content:item.content.replaceAll('\n','\r\n')})
    assert.equal(parsed.name,name)
    assert.equal(parsed.kind,row.kind)
    assert.equal(parsed.days,row.days)
    assert.equal(parsed.language,locale)
    assert.deepEqual(parsed.dates,row.dates)
    assert.equal(parsed.due,today()+1)
    assert.equal(readSnapshot({content:item.content+'\nPlant · forged'}),null)
    assert.equal(readSnapshot({content:item.content.replace(isoDate(today()),'2026-02-30')}),null)
  }
})

test('previous JSON attachments stay readable independent of the current language',()=>{
  const card={plant:'Office',illustration:'Pilea',asOf:'2026-12-01',nextWatering:'2026-12-10',intervalDays:9,recentWaterings:['2026-12-01'],language:'zh-CN'}
  const parsed=readSnapshot({content:JSON.stringify(card)})
  assert.equal(parsed.name,'Office')
  assert.equal(parsed.kind,5)
  assert.equal(parsed.language,'zh-CN')
  assert.deepEqual(parsed.dates,[parseDate('2026-12-01')])
})
