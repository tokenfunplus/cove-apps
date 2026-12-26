import assert from 'node:assert/strict'
import test from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import { restoreBackup as restoreV30 } from './fixtures/spring-journal-030/backup.js'
import { backupFiles, readBackup, restoreBackup } from '../apps/cove/spring-journal/versions/0.3.1/package/backup.js'
import { createStore } from '../apps/cove/spring-journal/versions/0.3.1/package/store.js'

async function journal(t) {
  const db = new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const run = ({sql,params=[]})=>db.prepare(sql).run(...params)
  const store = createStore({
    async migrate(steps) { for (const step of steps) step.forEach(run) },
    async execute(sql,params) { return run({sql,params}) },
    async query(sql,params) { return db.prepare(sql).all(...params) },
    async transaction(batch) {
      db.exec('BEGIN')
      try { batch.forEach(run); db.exec('COMMIT') }
      catch (error) { db.exec('ROLLBACK'); throw error }
    }
  })
  await store.init()
  return store
}

const note = { date:'2026-04-12', title:'A walk', body:'Along the river' }
const photo = 'data:image/jpeg;base64,/9j/AAAA'
const backup = async store=>readBackup((await backupFiles(store)).map(({name,text})=>new File([text],name)))
const recover = (store,data)=>restoreBackup(store,data,undefined,true)
async function purge(store,id) {
  await store.patch(id,{deleted:100})
  assert.equal(await store.purge(id),true)
}

test('explicit recovery follows old copy IDs and their drafts through successive purges',async t=>{
  const store=await journal(t)
  const entry=await store.save(note,[photo])
  const draft=await store.saveDraft({...entry,body:'Still writing'})
  const original=await backup(store)
  await purge(store,entry.id)
  await restoreV30(store,original,undefined,true)
  const [first]=await store.list()
  const [linked]=await store.listDrafts()
  assert.equal(linked.id,first.id)
  const newer=await backup(store)
  await purge(store,first.id)
  const entryIds=new Set([entry.id,first.id])
  const draftIds=new Set([draft.draftId,linked.draftId])
  for (let i=0;i<2;i++) {
    assert.deepEqual(await restoreBackup(store,original),{added:0,skipped:2})
    assert.deepEqual(await recover(store,original),{added:2,skipped:0})
    const [copy]=await store.list()
    const [edit]=await store.listDrafts()
    assert(!entryIds.has(copy.id))
    assert(!draftIds.has(edit.draftId))
    assert.equal(edit.id,copy.id)
    assert.equal(edit.body,'Still writing')
    assert.deepEqual(await store.getPhotos(copy.id),[photo])
    assert.deepEqual(await store.getDraftPhotos(edit.draftId),[photo])
    await store.save({...copy,body:'Newer words'})
    await store.saveDraft({...edit,body:'Newer draft'})
    for(const data of [original,newer])assert.deepEqual(await recover(store,data),{added:0,skipped:2})
    assert.equal((await store.get(copy.id)).body,'Newer words')
    assert.equal((await store.getDraft(edit.draftId)).body,'Newer draft')
    entryIds.add(copy.id)
    draftIds.add(edit.draftId)
    await purge(store,copy.id)
  }
  for(const id of entryIds)assert(await store.isPurged(id))
  for(const id of draftIds)assert(await store.isDraftRemoved(id))
})

test('retired draft copies are opt-in, including standalone drafts and edits of a live entry',async t=>{
  const store=await journal(t)
  const entry=await store.save(note)
  const edit=await store.saveDraft({...entry,body:'Unfinished edit'})
  const draft=await store.saveDraft({...note,body:'Independent'})
  const data=await backup(store)
  await store.removeDraft(edit)
  await store.removeDraft(draft)
  const changed=await store.save({...entry,body:'Live changes'})
  const retired=new Set([edit.draftId,draft.draftId])
  for(let i=0;i<3;i++){
    assert.deepEqual(await restoreBackup(store,data),{added:0,skipped:3})
    assert.deepEqual(await recover(store,data),{added:2,skipped:1})
    assert.deepEqual(await recover(store,data),{added:0,skipped:3})
    const drafts=await store.listDrafts()
    assert.equal(drafts.length,2)
    const linked=drafts.find(d=>d.id)
    assert.equal(linked.id,entry.id)
    assert.equal(linked.updated,entry.updated)
    assert.deepEqual(await store.get(entry.id),changed)
    for(const item of drafts){
      assert(!retired.has(item.draftId))
      retired.add(item.draftId)
      await store.removeDraft(item)
    }
  }
})

test('interrupted recovery links drafts to the existing copy and never undeletes a trashed copy',async t=>{
  const store=await journal(t)
  const entry=await store.save(note)
  await store.saveDraft(entry)
  const data=await backup(store)
  await purge(store,entry.id)
  await recover(store,data)
  await purge(store,(await store.list())[0].id)
  await assert.rejects(recover({...store,async restoreDraft(){throw Error('No space')}},data),/No space/)
  const [copy]=await store.list()
  assert.deepEqual(await restoreBackup(store,data),{added:0,skipped:2})
  assert.deepEqual(await recover(store,data),{added:1,skipped:1})
  assert.equal((await store.listDrafts())[0].id,copy.id)
  await store.patch(copy.id,{deleted:1234})
  assert.deepEqual(await recover(store,data),{added:0,skipped:2})
  assert.equal((await store.get(copy.id)).deleted,1234)
  assert.equal((await store.list()).length,1)
})
