import assert from 'node:assert/strict'
import test from 'node:test'
import { searchPage, setupSharing } from '../apps/cove/spring-journal/versions/0.3.1/package/share.js'
import { readSelection } from '../apps/cove/spring-journal/versions/0.3.1/package/inline.js'
import { previewText } from '../apps/cove/spring-journal/versions/0.3.1/package/lookup.js'

const entry = {id:'private-id',date:'2026-05-01',body:'May walk',title:'Hills',photo:true,media:['private-photo']}
const query = '2026\u5e745\u6708\u6211\u5728\u505a\u5565\uff1f'
const bytes = value => Buffer.byteLength(JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,'\\u0000'))

test('only explicit search accesses live saved text, without photos, IDs, deleted or draft records', async()=>{
  const actions = new Map()
  const host = {actions:{register(name,fn){actions.set(name,fn)}}}
  let reads=0
  const store = {
    async getPrefs(){return {lang:'zh'}},
    async list(){reads++;return [entry,{...entry,deleted:12},{...entry,draft:true},{...entry,demo:true},{...entry,date:'2026-06-01'}]}
  }
  setupSharing(host,store,'en')
  assert.equal(actions.size,2)
  assert.deepEqual(await actions.get('journal.review')(),{items:[]})
  assert.equal(reads,0)
  const result=await actions.get('journal.search')({query})
  assert.deepEqual(result.items,[{label:'2026\u5e745\u67081\u65e5 · 1/1',content:'May walk',detail:'Hills'}])
  assert.equal(reads,1)
  assert.deepEqual(searchPage([entry],{query:query+'\u8bf7\u6309\u65e5\u671f\u9010\u6761\u5217\u51fa\u3002'},'zh'),result)
  assert.deepEqual(await actions.get('journal.search')({query:''}),{items:[]})
  assert.equal(reads,1)
})

test('paging respects escaped payload budgets and keeps literal matches in long text',()=>{
  const rows=Array.from({length:85},(_,i)=>({...entry,id:String(i),title:String(i),body:'<&>'.repeat(4000)+' Saw Mia at lunch.'}))
  for(const brief of [false,true]){
    const titles=[]
    while(titles.length<rows.length){
      const page=searchPage(rows,{query:'Mia',brief,offset:titles.length},'en')
      assert.ok(page.items.length>0&&page.items.length<=40)
      assert.ok(bytes(page)<65536)
      for(const item of page.items){
        assert.ok(bytes({items:[item]})<=16384)
        assert.match(item.content,/Mia/)
        assert.match(item.content,/excerpt/)
        titles.push(item.detail)
      }
    }
    assert.deepEqual(titles,rows.map(r=>r.title))
  }
})

test('first and latest searches order pages by diary date and retain same-day reviewed cards',()=>{
  const rows=[{...entry,body:'I met Mia at work.'},{...entry,date:'2024-05-01',body:'I met Mia in college.'}]
  const first=searchPage(rows,{query:'When did I first meet Mia?'},'en')
  assert.match(first.items[0].label,/^2024/)
  assert.match(searchPage(rows,{query:'When did I last meet Mia?'},'en').items[0].label,/^2026/)
  const dates=[{label:'2026\u5e745\u67081\u65e5',content:'One'},{label:'2026\u5e745\u67081\u65e5',content:'Two'}]
  assert.deepEqual(readSelection({items:dates}).map(e=>e.body),['One','Two'])
})

test('an older host preview never expands the selection after changes or falls back to all records',()=>{
  const filters={question:query,checked:new Set([entry.id])}
  const second={...entry,id:'other',title:'Not selected'}
  assert.equal(previewText([entry,second],filters,'en'),'2026-05-01\nHills\nMay walk')
  assert.equal(previewText([{...entry,deleted:1},second],filters,'en'),'')
  assert.equal(previewText([entry,second],{...filters,checked:new Set()},'en'),'')
})
