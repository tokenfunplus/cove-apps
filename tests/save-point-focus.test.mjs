import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {clockLabel,makeClock,moveClock,remainingMs,focusStore} from '../apps/cove/save-point/versions/1.2.1/package/focus.js'
import {migrations} from '../apps/cove/save-point/versions/1.2.1/package/store.js'

function fixture(){
  const db=new DatabaseSync(':memory:')
  for(const statements of migrations)for(const {sql} of statements)db.exec(sql)
  const sql={
    query:(statement,params=[])=>db.prepare(statement).all(...params),
    transaction(ops){
      db.exec('BEGIN')
      try{
        for(const {sql,params} of ops)db.prepare(sql).run(...params)
        db.exec('COMMIT')
      }catch(e){db.exec('ROLLBACK');throw e}
    }
  }
  return {db,sql,store:focusStore(sql)}
}
test('a focus deadline survives pause and resume without counting paused time',()=>{
  const first=makeClock(25,'focus','board','Take notes',1000)
  assert.equal(clockLabel(remainingMs(first,1000)),'25:00')
  assert.equal(clockLabel(remainingMs(first,1001)),'25:00')
  assert.equal(remainingMs(first,-5000),first.total)
  const paused=moveClock(first,'pause',22000)
  assert.equal(clockLabel(remainingMs(paused,3500000)),'24:39')
  const resumed=moveClock(paused,'resume',3500000)
  assert.equal(remainingMs(resumed,3501000),1478000)
  const finished=moveClock(resumed,'finish',3501000)
  assert.equal(finished.elapsed,22)
  assert.equal(remainingMs(finished),0)
  assert.equal('title' in finished,false)
  assert.throws(()=>makeClock(0,'focus','',''))
  assert.throws(()=>makeClock(121,'focus','',''))
  assert.throws(()=>makeClock(1.5,'focus','',''))
})

test('competing windows cannot overwrite a running timer or double-count a focus session',async()=>{
  const {db,sql,store}=fixture()
  try{
    const now=Date.now()
    const a=makeClock(10,'focus','a','Local text',now-40000)
    const b=makeClock(25,'focus','b','Later',now)
    assert.equal((await store.change(null,a)).ok,true)
    const reopened=focusStore(sql)
    assert.deepEqual(await reopened.get(),a)
    assert.equal((await reopened.change(null,b)).ok,false)
    const paused=moveClock(a,'pause',now-9000)
    await store.change(a,paused)
    assert.equal((await reopened.change(a,moveClock(a,'finish',now))).ok,false)
    assert.equal((await store.today()).n,0)
    const done=moveClock(paused,'finish',now)
    await store.change(paused,done)
    await reopened.change(paused,done)
    assert.equal((await store.today()).n,1)
    assert.equal((await store.today()).seconds,31)
    assert.equal((await store.change(done,null)).ok,true)
    assert.equal(await store.get(),null)
    await reopened.change(null,b)
    await store.change(paused,null)
    assert.deepEqual(await store.get(),b)
    assert.equal(db.prepare('SELECT project FROM focus_log').get().project,'a')
  }finally{db.close()}
})

test('expired sessions end on their actual deadline and breaks do not count',async()=>{
  const {db,store}=fixture()
  try{
    for(const kind of ['break','focus']){
      const start=makeClock(10,kind,'','',1000)
      await store.change(null,start)
      const done=moveClock(start,'finish',88000000)
      assert.equal(done.ended,601000)
      assert.equal(done.elapsed,600)
      await store.change(start,done)
      await store.change(done,null)
    }
    assert.equal(db.prepare('SELECT count(*) AS n FROM focus_log').get().n,1)
    assert.equal((await store.today()).seconds,0)
  }finally{db.close()}
})
