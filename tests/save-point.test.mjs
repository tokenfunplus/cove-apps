import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {DatabaseSync} from 'node:sqlite'
import {store,migrations} from '../apps/cove/save-point/versions/1.2.1/package/store.js'
import {empty,branchName,readCard,handoffRow,safeLink,pickLine,suggestion,clip,reviewItems} from '../apps/cove/save-point/versions/1.2.1/package/core.js'

function database(){
  const conn=new DatabaseSync(':memory:')
  const execute=(sql,params=[])=>conn.prepare(sql).run(...params)
  const transaction=stmts=>{
    conn.exec('BEGIN')
    try {
      for(const {sql,params} of stmts)execute(sql,params)
      conn.exec('COMMIT')
    }catch(e){conn.exec('ROLLBACK');throw e}
  }
  return {migrate:steps=>steps.forEach(transaction),query:(sql,params=[])=>conn.prepare(sql).all(...params),execute,transaction}
}
const sample={...empty('Trip deck'),step:'Finish slide 7',note:'Add the ferry schedule',link:'https://example.org/trip'}
const write=id=>({id,stamp:Date.now()})

// Pin each past schema independently of the current implementation.
const legacySchemas=[
  [
    'CREATE TABLE projects (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, ver INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0)',
    'CREATE TABLE points (id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES projects(id), ver INTEGER NOT NULL, stamp INTEGER NOT NULL, step TEXT NOT NULL, note TEXT NOT NULL, link TEXT NOT NULL, UNIQUE(project,ver))',
    'CREATE TABLE clippings (id TEXT PRIMARY KEY, stamp INTEGER NOT NULL, body TEXT NOT NULL, link TEXT NOT NULL)',
    'CREATE TABLE options (name TEXT PRIMARY KEY, value TEXT NOT NULL)'
  ],
  ['ALTER TABLE points ADD COLUMN caption TEXT'],
  [
    "ALTER TABLE projects ADD COLUMN board_rev TEXT NOT NULL DEFAULT ''",
    'ALTER TABLE projects ADD COLUMN board_stamp INTEGER NOT NULL DEFAULT 0',
    'CREATE TABLE quests (project TEXT NOT NULL REFERENCES projects(id), pos INTEGER NOT NULL, task TEXT NOT NULL, done INTEGER NOT NULL, PRIMARY KEY(project,pos))',
    'CREATE INDEX quest_done ON quests(done)',
    'CREATE INDEX point_stamp ON points(stamp)',
    'CREATE TABLE focus_log (id TEXT PRIMARY KEY, ended INTEGER NOT NULL, seconds INTEGER NOT NULL, project TEXT NOT NULL)',
    'CREATE TABLE focus_clock (slot INTEGER PRIMARY KEY, state TEXT NOT NULL)'
  ]
].map(step=>step.map(sql=>({sql})))

function legacyLibrary(stepCount){
  const sql=database()
  const steps=legacySchemas.slice(0,stepCount)
  assert.deepEqual(migrations.slice(0,stepCount),steps)
  sql.migrate(steps)
  const stamp=1700000000000
  sql.execute("INSERT INTO projects(id,name,slug,ver) VALUES('old',?,'trip deck',1)",[sample.name])
  sql.execute("INSERT INTO points(id,project,ver,stamp,step,note,link) VALUES('old','old',1,?,?,?,?)",
    [stamp,sample.step,sample.note,sample.link])
  if(stepCount>=2)sql.execute("UPDATE points SET caption=? WHERE id='old'",[sample.name])
  return {sql,stamp}
}

test('startup steps match migration bytes and read-only actions work with an empty library',async()=>{
  const recipe=JSON.parse(await readFile(new URL('../apps/cove/save-point/versions/1.2.1/package/cove-startup.json',import.meta.url),'utf8'))
  assert.deepEqual(recipe.steps,migrations)
  const app=store(database())
  await app.init()
  assert.deepEqual(await app.context(),{items:[]})
  assert.equal((await app.summary()).text,'0 active projects')
})
test('new checkpoint, edit, reopen, protect history against stale writes and archive safely',async()=>{
  const db=database(),app=store(db)
  await app.init()
  const origin=await app.save(sample,write('new'))
  const update=await app.save({...origin,step:'Finish slide 8'},write('edit'))
  assert.equal((await store(db).recent())[0].step,'Finish slide 8')
  assert.equal(await app.save({...origin,step:'Lost update'},write('stale')),null)
  assert.deepEqual((await app.history(origin.id)).map(x=>x.step),['Finish slide 8','Finish slide 7'])
  assert.equal(await app.archive(origin,true),false)
  assert.equal(await app.remove(update),false)
  assert.equal(await app.archive(update,true),true)
  assert.equal((await app.summary()).text,'0 active projects')
  assert.equal(await app.save(update,write('inactive')),null)
  assert.equal(await app.archive(update,false),true)
  assert.equal((await app.current(update.id)).step,'Finish slide 8')
  await app.archive(update,true)
  assert.equal(await app.remove(update),true)
  assert.equal((await app.slots()).length,0)
  assert.equal((await app.history(origin.id)).length,0)
})
test('a lost SQL response uses its original request ID, duplicate names fail atomically',async()=>{
  const db=database(),app=store(db)
  await app.init()
  const transaction=db.transaction
  db.transaction=statements=>{transaction(statements);throw Error('Connection lost')}
  const point=await app.save(sample,write('one'))
  assert.equal(point.id,'one')
  assert.equal((await app.slots()).length,1)
  await assert.rejects(app.save({...sample,name:' TRIP DECK '},write('two')))
  assert.equal((await app.history('one')).length,1)
  assert.equal(branchName('Trip deck',await app.slots()),'Trip deck copy')
})
test('browser deliveries are idempotent, optional links are trimmed, consumption only follows a valid commit',async()=>{
  const app=store(database())
  await app.init()
  const input={id:'event',text:'Next step: Finish slide 7',url:'https://example.org/trip?auth=unused#section'}
  await app.capture(input)
  await app.capture({...input,text:'wrong'})
  assert.equal(await app.count(),1)
  const row=await app.clip('event')
  assert.equal(row.link,'https://example.org/trip')
  assert.equal(row.body,input.text)
  assert.equal(await app.save({...sample,id:'missing'},write('bad'),'event'),null)
  assert.equal(await app.count(),1)
  await app.save(sample,write('ok'),'event')
  await app.capture(input)
  assert.equal(await app.count(),0)
  assert.equal(await app.clip('event'),undefined)
})
test('saved cards have explicit note variants, no link field, and never follow live changes',async()=>{
  const app=store(database())
  await app.init()
  const point=await app.save(sample,write('note'))
  const snapshot=await app.context()
  assert.equal(snapshot.items.length,2)
  assert(!JSON.stringify(snapshot).includes('example.org'))
  assert.equal(readCard(snapshot.items[0]).note,'')
  assert.equal(handoffRow({snapshot,text:'{"index":1}'}).note,sample.note)
  await app.save({...point,step:'Publish'},write('done'))
  assert.equal(readCard(snapshot.items[0]).step,sample.step)
  assert.equal(handoffRow({snapshot,text:'{"index":-1}'}),null)
  assert.equal(readCard({content:'{}'}),null)
  const items=reviewItems(Array(12).fill({...point,note:'\u6797'.repeat(1200),step:'\u4e00'.repeat(240)}))
  assert(Buffer.byteLength(JSON.stringify(items))<60000)
})
test('links, drafts and model results fail closed on invalid values',()=>{
  assert.equal(safeLink('https://example.org?a=ignored#x'),'https://example.org/')
  for(const url of ['javascript:alert(1)','ftp://example.org','https://u:p@example.org','www.example.org'])assert.equal(safeLink(url),null)
  assert.equal(safeLink(''),'')
  assert.equal(pickLine('Notes\n- [ ] Draft slide 8'),'Draft slide 8')
  assert.equal(suggestion('Fix one thing'), 'Fix one thing')
  for(const r of [null,'?','more\nthan one line','a'.repeat(241)])assert.equal(suggestion(r),'')
  assert.equal(clip('a\uD83D\uDE02',2),'a')
})

test('extract the first actionable cue, ignoring similar words and completed Markdown items',()=>{
  assert.equal(pickLine('Plan\nTodoist board\nNext step: Book a car'),'Book a car')
  assert.equal(pickLine('Plan\r* [x] Pack\r* [ ] Check passport'),'Check passport')
  assert.equal(pickLine('Notes\n[ ] Confirm'),'Confirm')
  assert.equal(pickLine('Notes\n3. [ ] Reply'),'Reply')
  assert.equal(pickLine('Notes\n\u4e0b\u4e00\u6b65\uff1aSend'),'Send')
})

test('upgrade the original database, preserve old rows and index new checkpoint names across renames',async()=>{
  const {sql}=legacyLibrary(1)
  sql.migrate(migrations.slice(1))
  const app=store(sql)
  const legacy=await app.current('old')
  assert.equal(legacy.step,sample.step)
  assert.equal(sql.query('SELECT caption FROM points')[0].caption,null)
  assert.equal((await app.search('deck ferry')).rows[0].step,legacy.step)
  const middle=await app.save({...legacy,name:'Itinerary',step:'Call ferry dock'},write('second'))
  const latest=await app.save({...middle,name:'Route plan',step:'Book room',note:'Ready'},write('third'))
  const result=await app.search('ITINERARY route')
  assert.equal(result.rows.length,1)
  assert.equal(result.rows[0].latest,3)
  assert.equal(result.rows[0].caption,'Itinerary')
  assert.equal((await app.search('dock','latest')).rows.length,0)
  assert.equal((await app.search('dock','older')).rows.length,1)
  assert.equal((await app.search('example.org','latest')).rows[0].ver,3)
  assert.equal((await app.search('','finished')).rows.length,0)
  await app.archive(latest,true)
  assert.equal((await app.search('','finished')).rows.length,3)
  assert.equal((await app.search('','latest')).rows.length,0)
  const branch=await app.save({...empty('Branch'),step:middle.step},write('branch'))
  assert.equal((await app.recent())[0].id,branch.id)
  assert.equal((await app.current(latest.id)).step,'Book room')
})

test('search uses literal punctuation, mixed fields and stable pagination while other windows save',async()=>{
  const app=store(database())
  await app.init()
  let row={...sample,note:'Travel 100%_ \u65c5\u884c'}
  for(let i=1;i<=23;i++)row=await app.save({...row,step:'Draft '+i},write('p'+i))
  assert.equal((await app.search('101%')).rows.length,0)
  assert.equal((await app.search("x' OR 1=1 --")).rows.length,0)
  const page=await app.search('100%_ \u65c5\u884c deck')
  assert.equal(page.rows.length,10)
  assert.equal(page.more,true)
  await app.save({...row,step:'Another step'},write('another'))
  const second=await app.search('draft','all',page.rows.at(-1).cursor)
  const last=await app.search('draft','all',second.rows.at(-1).cursor)
  assert.equal(last.more,false)
  assert.deepEqual([...page.rows,...second.rows,...last.rows].map(r=>r.ver),Array.from({length:23},(_,i)=>23-i))
})

import {parseTasks,templates,period,recapText,localDay,shiftDay,boardLimit} from '../apps/cove/save-point/versions/1.2.1/package/journey.js'

test('a board survives reopening before any checkpoints, protects stale edits, and removes only its own records',async()=>{
  const sql=database(),app=store(sql)
  await app.init()
  const rows=parseTasks('1. Confirm menu\n - [x] Invite guests\r\n* [ ] Order cake\n\n',125)
  assert.deepEqual(rows,[{task:'Confirm menu',done:0},{task:'Invite guests',done:125},{task:'Order cake',done:0}])
  const id=await app.saveBoard(empty('Party'),'',rows,write('party'))
  const [point]=await store(sql).recent()
  assert.equal(point.id,id)
  assert.equal(point.ver,0)
  assert.deepEqual(await app.context(),{items:[]})
  assert.deepEqual(await app.board(id),{rev:'party',tasks:rows})
  assert.equal((await app.slots())[0].completed,1)
  const reversed=rows.toReversed()
  await app.saveBoard(point,'party',reversed,write('edit1'))
  assert.equal(await app.saveBoard(point,'party',[],write('stale')),null)
  assert.deepEqual((await app.board(id)).tasks,reversed)
  const checkpoint=await app.save({...point,step:rows[0].task},write('first'))
  assert.equal(checkpoint.id,id)
  assert.equal(checkpoint.ver,1)
  assert.equal(await app.saveBoard(point,'edit1',[],write('staleProject')),null)
  await app.archive(checkpoint,true)
  assert.equal(await app.saveBoard(checkpoint,'edit1',[],write('archived')),null)
  sql.execute("INSERT INTO focus_log VALUES('a',1,60,?),('b',2,60,'other')",[id])
  sql.execute('INSERT INTO focus_clock VALUES(1,?)',[JSON.stringify({project:'other'})])
  assert.equal(await app.remove(checkpoint),true)
  assert.equal((await app.board(id)),null)
  assert.equal(sql.query('SELECT count(*) AS n FROM quests')[0].n,0)
  assert.equal(sql.query('SELECT project FROM focus_log')[0].project,'other')
  assert.equal(sql.query('SELECT count(*) AS n FROM focus_clock')[0].n,1)
})

test('upgrade from 1.1 keeps checkpoints and supports a full-size board within a single bounded transaction',async()=>{
  const {sql}=legacyLibrary(2)
  sql.migrate(migrations.slice(2))
  const app=store(sql)
  const existing=await app.current('old')
  assert.equal(sql.query('SELECT caption FROM points')[0].caption,sample.name)
  const rows=Array.from({length:boardLimit},()=>({task:'x'.repeat(240),done:0}))
  const transaction=sql.transaction
  sql.transaction=ops=>{assert(ops.length<=64);transaction(ops);throw Error('Lost reply')}
  await app.saveBoard(existing,'',rows,write('tasks'))
  assert.deepEqual((await app.board(existing.id)).tasks,rows)
  assert.equal((await app.current(existing.id)).note,sample.note)
  await assert.rejects(app.saveBoard(existing,'tasks',[...rows,...rows],write('tooMany')))
  assert.throws(()=>parseTasks('x'.repeat(241),1))
})

test('local date filters use Monday weeks, exclude end boundaries, omit notes and links and count logged focus',async()=>{
  const sql=database(),app=store(sql)
  await app.init()
  const day=period('2026-03-08',false),week=period('2026-03-08',true)
  assert.equal(week.label,'2026-03-02 – 2026-03-08')
  assert.equal(week.end,day.end)
  assert.equal(shiftDay(localDay(new Date(day.start)),1),'2026-03-09')
  const point=await app.save(sample,{id:'one',stamp:day.start})
  await app.saveBoard(point,'',parseTasks('[x] Done\nOpen',day.end-1),{id:'q',stamp:day.end-1})
  await app.save({...point,step:'Later'},{id:'two',stamp:day.end})
  sql.execute("INSERT INTO focus_log VALUES('a',?,120,''),('b',?,900,'')",[week.start,day.end])
  const data=await app.recap(day)
  assert.deepEqual([data.completed,data.checkpoints,data.sessions],[1,1,0])
  const all=await app.recap(week)
  assert.equal(all.sessions,1);assert.equal(all.seconds,120)
  const text=recapText(en=>en,week.label,all)
  assert.match(text,/Done/)
  assert.match(text,/Finish slide 7/)
  assert.doesNotMatch(text,/Open|Later|example.org|ferry/)
  assert.match(text,/2 min/)
  assert.match(recapText(en=>en,week.label,{...all,seconds:121}),/2 min 1 sec/)
  for(const t of [en=>en,(_,zh)=>zh]){
    const groups=templates(t)
    assert.equal(groups.length,4)
    for(const [, ...choices] of groups){
      assert.equal(choices.length,3)
      for(const [, ...lines] of choices)assert.equal(parseTasks(lines.join('\n'),1).length,5)
    }
  }
})

test('1.2.1 reopens a 1.2.0 library with its boards, checkpoints, and recap intact',async()=>{
  const {sql,stamp}=legacyLibrary(3)
  assert.deepEqual(migrations,legacySchemas)
  sql.execute("UPDATE projects SET board_rev='board',board_stamp=? WHERE id='old'",[stamp])
  sql.execute("INSERT INTO projects(id,name,slug,ver,board_rev,board_stamp) VALUES('other','Separate','separate',0,'other',?)",[stamp])
  sql.execute("INSERT INTO quests VALUES('old',0,'Plan',?),('old',1,'Book',0),('other',0,'Pending',0)",[stamp])
  sql.execute("INSERT INTO focus_log VALUES('session',?,90,'old')",[stamp])
  const day=period(localDay(new Date(stamp)),false)
  const app=store(sql)
  assert.deepEqual(await app.board('old'),{rev:'board',tasks:[{task:'Plan',done:stamp},{task:'Book',done:0}]})
  assert.deepEqual({...await app.current('old')},{id:'old',name:sample.name,ver:1,archived:0,activity:stamp,stamp,
    step:sample.step,note:sample.note,link:sample.link})
  const recap=await app.recap(day)
  assert.deepEqual([recap.completed,recap.checkpoints,recap.sessions,recap.seconds],[1,1,1,90])
  assert.deepEqual({...recap.tasks[0]},{name:sample.name,body:'Plan',stamp})
  assert.deepEqual({...recap.steps[0]},{name:sample.name,body:sample.step,stamp})
  assert.equal((await app.board('other')).tasks[0].task,'Pending')
})
