import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'

const root=new URL('../apps/cove/peel-club/versions/1.0.0/package/',import.meta.url)
const source=async name=>readFile(new URL(name,root),'utf8')
const {PeelReview,messages}=vm.runInNewContext((await source('words.js'))+'\n'+(await source('review.js'))+'\n;({PeelReview,messages})')
const labels=['Catchphrase','\u53e3\u5934\u7985','\u6c7a\u3081\u30bc\u30ea\u30d5','\ud55c\ub9c8\ub514']
test('every message has four locales',()=>{
  for(const [key,line] of Object.entries(messages)){
    assert.equal(line.length,4,key)
    assert.ok(line.every(s=>s.trim().length>0),key)
  }
})
for(const [index,lang] of ['en','zh','ja','ko'].entries()){
  test(lang+' exposes separate printed phrases without exposing media ids',()=>{
    const design={layers:[{src:'@hidden-id'},{text:'SNACK SHIFT'},{text:'OPEN LATE'}],edge:30,line:6}
    const render=()=>PeelReview.describe({name:'Pickles',detail:'Pals',design,lang},k=>messages[k][index],()=> 'Pet')
    const lines=render().split('\n')
    assert.equal(lines[1],labels[index]+' · SNACK SHIFT')
    assert.equal(lines[2],labels[index]+' · OPEN LATE')
    assert.equal(lines.at(-1),'Peel Club · '+lang)
    assert.ok(!render().includes('hidden-id'))
    design.layers.pop();design.layers.pop()
    assert.ok(!render().includes(labels[index]))
  })
}
test('manual review fallback for unavailable, false, revoked and failed requests',async()=>{
  for(const result of [false,{ok:false},null,{},Error('access'),{ok:true}]){
    let fallback=0
    const sdk={supports:()=>result!==false,ui:{async reviewContext(){
      if(result instanceof Error)throw result
      return result
    }}}
    await PeelReview.open(sdk,()=>fallback++)
    assert.equal(fallback,result?.ok===true?0:1)
  }
})
test('album review follows the filtered page including older designs',()=>{
  const rows=Array.from({length:33},(_,n)=>({id:'s'+n}))
  const ids=page=>Array.from(PeelReview.candidates(rows,page),r=>r.id)
  assert.deepEqual(ids(['s32']),['s32'])
  assert.deepEqual(ids(['s22','s3','s16']),['s22','s3','s16'])
  assert.deepEqual(ids([]),[])
  assert.deepEqual(ids(['record-removed']),[])
  assert.deepEqual(ids(null),rows.slice(0,12).map(r=>r.id))
})
