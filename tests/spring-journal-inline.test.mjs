import assert from 'node:assert/strict'
import test from 'node:test'
import { readSelection, readSnapshot } from '../apps/cove/spring-journal/versions/0.3.1/package/inline.js'
import { searchPage } from '../apps/cove/spring-journal/versions/0.3.1/package/share.js'

const brand = '\u6625\u65e5\u624b\u8bb0'
const sep = ' \u00b7 '
const item = (n, lang=brand, total=30)=>({
  label: (lang===brand?'2026\u5e745\u67083\u65e5':'2026-05-03')+sep+n+'/'+total,
  content: 'Entry '+n
})

test('V2 archive preserves reviewed order and ignores gaps in original labels',()=>{
  const snapshot = {items:[item(24),item(2),item(17)]}
  snapshot.items[0].detail = 'Trip'
  snapshot.items[1].content += '\n[excerpt]'
  assert.deepEqual(readSelection(snapshot),[
    { date:'2026-05-03',lang:'zh',title:'Trip',body:'Entry 24' },
    { date:'2026-05-03',lang:'zh',title:'',body:'Entry 2\n[excerpt]' },
    { date:'2026-05-03',lang:'zh',title:'',body:'Entry 17' }
  ])
})

test('Single selected English item keeps the exact reviewed text only',()=>{
  const input = {...item(5,'Spring Journal'), content:'<em>Body</em>\nEnd', detail:'<title>', photo:'unused', id:'private'}
  const selection = readSelection({items:[input], text:'unreviewed'})
  input.content = 'Changed'
  assert.deepEqual(selection,[{date:'2026-05-03',lang:'en',title:'<title>',body:'<em>Body</em>\nEnd'}])
})

test('Legacy cards remain readable, without silently combining v1 with v2',()=>{
  const legacy = {label:'2024-02-29'+sep+'Spring Journal v1',content:'Leap day'}
  assert.deepEqual(readSnapshot({items:[legacy]}),{date:'2024-02-29',lang:'en',title:'',body:'Leap day'})
  assert.deepEqual(readSelection({items:[legacy,legacy]}),[])
  assert.deepEqual(readSelection({items:[legacy,item(1,'Spring Journal')]}),[])
})

test('Malformed archives fail closed instead of showing stale content or synthesizing pages',()=>{
  for (const bad of [null, item(0), item(31), item(3), item(4,'Spring Journal'), item(4,brand,20),
    {...item(4),label:item(4).label.replace('5\u67083','2\u670830')}, {...item(4),detail:{}},
    {...item(4),content:'  '}, {...item(4),label:item(4).label.replace(sep,'?')}]) {
    assert.deepEqual(readSelection({items:[item(3),bad]}),[])
  }
  for(const input of [null,{}, {text:'Not an entry'}, {items:[]}, {items:'bad'}]){
    assert.equal(readSnapshot(input),null)
  }
})

test('An actual search page renders only approved excerpts, including their truncation markers',()=>{
  const rows = ['First','Second','Third'].map((title,index)=>({
    date:'2026-05-0'+(index+1),id:'row-'+index,title,body:'A long passage. '.repeat(100),weather:'rain'
  }))
  for(const lang of ['zh','en']){
    const {items}=searchPage(rows,{query:'2026-05',brief:true},lang)
    assert.equal(items.length,3)
    const selected=readSelection({items:[items[0],items[2]]})
    assert.deepEqual(selected.map(entry=>entry.title),['Third','First'])
    assert.equal(selected[0].lang,lang)
    assert.equal(selected[1].body,items[2].content)
    assert.ok(selected[1].body.length<rows[0].body.length)
  }
})
