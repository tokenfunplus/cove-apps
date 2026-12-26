import assert from 'node:assert/strict'
import test from 'node:test'
import {searchEntries} from '../apps/cove/spring-journal/versions/0.3.1/package/search.js'
import {searchPage,setupSharing} from '../apps/cove/spring-journal/versions/0.3.1/package/share.js'
import {previewText} from '../apps/cove/spring-journal/versions/0.3.1/package/lookup.js'
import {readSelection} from '../apps/cove/spring-journal/versions/0.3.1/package/inline.js'

const now='2026-12-26'
const entry=(date,id,body='',extra={})=>({date,id,title:'',body,...extra})
const source=[
  entry('2026-05-01','a','\u7b2c\u4e00\u6b21\u53bb\u676d\u5dde\u3002',{photo:true}),
  entry('2026-05-02','b','A private note I would not select.'),
  entry('2026-05-03','c','At the library.'),
  entry('2026-05-23','d','A walk by the lake.'),
  entry('2026-07-21','e','Intervening month'),
  entry('2026-12-25','f','Christmas'),
  entry('2026-05-04','demo-test','Sample',{demo:true}),
  entry('2026-05-04','deleted','Deleted',{deleted:1}),
  entry('2026-05-04','draft','Not finished',{draftId:'draft'})
]
const ids=query=>searchEntries(source,query,now).matches.map(r=>r.id)

test('Colloquial month recaps keep the date and remove instructions about presentation',()=>{
  for(const query of [
    '2026\u5e745\u6708\u6211\u5728\u5e72\u561b\uff1f','\u6211\u5728 2026 \u5e74 5 \u6708\u90fd\u505a\u4e86\u54ea\u4e9b\u4e8b\uff1f','\u8bf7\u603b\u7ed32026\u5e745\u6708\u7684\u65e5\u8bb0',
    '\u8bf7\u5e2e\u6211\u56de\u5fc6\u4e00\u4e0b\uff0c2026\u5e74\u4e94\u6708\u4efd\u6211\u90fd\u505a\u4e86\u4e9b\u4ec0\u4e48\uff1f','\u5e2e\u6211\u56de\u987e\u4e00\u4e0b 2026 \u5e74 5 \u6708\uff0c\u6309\u65e5\u671f\u9010\u6761\u5217\u51fa',
    '\u4eca\u5e745\u6708\u6211\u5199\u4e86\u51e0\u7bc7\u65e5\u8bb0','2026\u5e74\u4e94\u6708\u6211\u90fd\u5e72\u4e86\u70b9\u5565\uff0c\u6309\u65e5\u671f\u6574\u7406\u4e00\u4e0b',
    'Please summarize my journal from May 2026.', 'What was I up to in May 2026?',
    'Summarize my entries in May 2026 by date.'
  ])assert.deepEqual(ids(query),['d','c','b','a'],query)
  assert.deepEqual(ids('2026\u5e745\u6708\u6211\u53bb\u8fc7\u706b\u661f\u5417'),[])
  assert.deepEqual(ids('\u8bf7\u5e2e\u6211\u56de\u987e\u4e00\u4e0b'),[])
  assert.deepEqual(ids('\u4e94\u6708\u6ca1\u6709\u7167\u7247\u7684\u8bb0\u5f55'),['d','c','b'])
})

test('Discrete dates cannot expand the scope of the action to intervening records',()=>{
  for(const query of ['May 1 and May 23, 2026','May 1st and 23rd, 2026','2026\u5e745\u67081\u53f7\u300123\u53f7','2026\u5e745\u67081\u65e5\u548c23\u65e5']){
    assert.deepEqual(ids(query),['d','a'],query)
    assert.doesNotMatch(JSON.stringify(searchPage(source,{query},'en')),/private note|Intervening/)
  }
  for(const query of ['2026\u5e745\u67081\u65e5\u30013\u65e5\u548c23\u65e5','May 1st, 3rd, and 23rd, 2026'])
    assert.deepEqual(ids(query),['d','c','a'],query)
  for(const query of ['2026\u5e745\u6708\u548c12\u6708\u7684\u65e5\u8bb0','May and December 2026'])
    assert.deepEqual(ids(query),['f','d','c','b','a'],query)
  for(const query of ['between May 1 and May 23, 2026','2026\u5e745\u67081\u65e5\u548c5\u670823\u65e5\u4e4b\u95f4','2026\u5e745\u67081\u65e5\u523023\u65e5'])
    assert.deepEqual(ids(query),['d','c','b','a'],query)
  for(const query of ['2026-02-29','2026\u5e745\u67081\u65e5\u53ca2026\u5e742\u670830\u65e5','May 23 to May 1, 2026'])
    assert.deepEqual(ids(query),[],query)
})

test('Relative weekdays, weekends and dates are evaluated against a fixed local calendar',()=>{
  const period=query=>searchEntries([],query,now).period
  assert.equal(period('\u4e0a\u4e2a\u661f\u671f\u4e94'),'2026-12-18')
  assert.equal(period('last Friday'),'2026-12-25')
  assert.equal(period('\u4e0a\u5468\u672b\u505a\u4e86\u4ec0\u4e48\uff1f'),'2026-12-19\u20262026-12-20')
  assert.equal(period('last weekend'),'2026-12-19\u20262026-12-20')
  assert.equal(period('\u672c\u67081\u53f7\u5230\u4eca\u5929'),'2026-12-01\u20262026-12-26')
  assert.equal(period('\u4e0a\u4e2a\u6708\u7684\u4eca\u5929'),'2026-11-26')
  assert.equal(period('\u6700\u8fd1\u4e24\u5468'),'2026-12-13\u20262026-12-26')
  assert.deepEqual(ids('\u6628\u5929\u548c\u524d\u5929\u505a\u4e86\u4ec0\u4e48'),['f'])
})

function assertEvidence(queries,yes,no){
  const rows=[...yes,...no].map((body,i)=>entry('2026-11-20',String(i),body))
  for(const query of queries)assert.deepEqual(searchEntries(rows,query,now).matches.map(r=>r.body),yes,query)
}

test('Personal location questions reject plans, other travelers and incidental mentions',()=>{
  assertEvidence(['\u6211\u4e0a\u6b21\u53bb\u676d\u5dde\u662f\u4ec0\u4e48\u65f6\u5019\uff1f','When did I last visit Hangzhou?'],
    ['\u5468\u672b\u548c\u963f\u6770\u53bb\u4e86\u676d\u5dde\uff01','I visited Hangzhou.','We arrived in Hangzhou.'],
    ['\u5468\u672b\u8981\u53bb\u676d\u5dde\uff0c\u9152\u5e97\u5df2\u7ecf\u8ba2\u597d\u4e86\uff01','\u60f3\u95ee\u5c0f\u5f20\u53bb\u676d\u5dde\u7684\u7968\u4e70\u4e86\u5417\uff1f','\u540c\u4e8b\u95ee\u6211\u4ec0\u4e48\u65f6\u5019\u53bb\u676d\u5dde\u3002','\u5c0f\u80e1\u53bb\u676d\u5dde\u4e86\u3002','\u660e\u5e74\u4f1a\u53bb\u676d\u5dde\u3002',
      'I would love to visit Hangzhou someday.', 'Alex went to Hangzhou.', 'I am saving money to go to Hangzhou next year.'])
})

test('A meeting, an activity and a gift require evidence of the requested event',()=>{
  assertEvidence(['\u4e0a\u6b21\u548c\u963f\u6770\u89c1\u9762\u662f\u54ea\u5929\uff1f'],['\u548c\u963f\u6770\u4e00\u8d77\u5403\u996d\u3002','\u4eca\u5929\u89c1\u5230\u4e86\u963f\u6770\u3002'],
    ['\u5f88\u60f3\u5ff5\u963f\u6770\u3002','\u7ed9\u963f\u6770\u53d1\u4e86\u5fae\u4fe1\u3002','\u6211\u60f3\u548c\u963f\u6770\u89c1\u9762\u3002'])
  assertEvidence(['\u6211\u4eca\u5e74\u8dd1\u4e86\u51e0\u6b21\u6b65\uff1f','How often did I go running this year?'],
    ['\u4eca\u65e9\u8dd1\u5b8c\u6b65\u540e\u53bb\u770b\u4e66\u3002','I ran five kilometers.','\u4e0a\u5348\u6ca1\u8dd1\u6b65\uff0c\u665a\u4e0a\u6668\u8dd1\u4e86\u4e00\u4f1a\u3002'],
    ['\u6211\u6ca1\u6709\u8dd1\u6b65\u7684\u4e60\u60ef\uff0c\u6709\u7a7a\u60f3\u5b66\u8dd1\u6b65\u3002','\u4e0a\u5468\u51c6\u5907\u53c2\u52a0\u8dd1\u6b65\u6bd4\u8d5b\uff0c\u62a5\u540d\u5931\u8d25\u3002','My brother is running a marathon next month.','Mia ran 2 miles.'])
  assertEvidence(['\u7ed9\u5988\u5988\u4e70\u4e86\u4ec0\u4e48\u751f\u65e5\u793c\u7269\uff1f',"What did I buy for my mom's birthday?"],
    ['\u5988\u5988\u4eca\u5929\u8fc7\u751f\u65e5\uff0c\u6211\u9001\u4e86\u5979\u4e00\u6761\u7ea2\u56f4\u5dfe\u3002','\u7ed9\u5988\u5988\u4e70\u4e86\u4e00\u4efd\u751f\u65e5\u793c\u7269\u3002','\u4eca\u5929\u662f\u5988\u5988\u751f\u65e5\uff0c\u6211\u7ed9\u5988\u5988\u4e70\u4e86\u6761\u56f4\u5dfe\u3002','Bought a birthday gift for my mom.'],
    ['\u548c\u5988\u5988\u4e00\u8d77\u8fc7\u4e86\u6211\u7684\u751f\u65e5\uff0c\u4e70\u4e86\u4e00\u5757\u86cb\u7cd5\u3002','\u548c\u5988\u5988\u4e00\u8d77\u4e3a\u5f1f\u5f1f\u8fc7\u751f\u65e5\uff0c\u4e70\u4e86\u4ed6\u60f3\u8981\u7684\u6e38\u620f\u3002','\u5988\u5988\u751f\u65e5\uff0c\u7238\u7238\u7ed9\u5979\u4e70\u4e86\u9879\u94fe\u3002',"Mom's birthday. Dad bought her a ring."])
})

test('Actual action and manual draft preview center long excerpts on accepted evidence',async()=>{
  let rows
  const actions=new Map()
  setupSharing({actions:{register:(key,run)=>actions.set(key,run)}},{list:()=>rows,getPrefs:()=>({lang:'zh'})},'zh')
  assert.deepEqual(await actions.get('journal.review')(),{items:[]})
  for(const [query,ending,lead=''] of [
    ['2026\u5e745\u6708\u6211\u8dd1\u4e86\u51e0\u6b21\u6b65','\u6668\u8dd1\u4e94\u516c\u91cc\u3002','\u660e\u5929\u6253\u7b97\u8dd1\u6b65\u3002'],
    ['\u6211\u4e0a\u6b21\u53bb\u676d\u5dde\u662f\u4ec0\u4e48\u65f6\u5019\uff1f','I visited Hangzhou.','\u670b\u53cb\u8bf4\u676d\u5dde\u4e0b\u96e8\u4e86\u3002'],
    ['When did I last visit Hangzhou?','\u4e0a\u5468\u53bb\u4e86\u676d\u5dde\u3002'],
    ['\u5f00\u5fc3','\u4e0b\u73ed\u56de\u6765\u5f88\u5f00\u5fc3\u3002'],['\u6674\u5929','\u4eca\u5929\u662f\u4e2a\u5927\u6674\u5929\u3002'],
    ['Mia','Saw \uff2d\uff49\uff41 at lunch.']
  ]) {
    rows=[entry('2026-05-03','local','SECRET '+lead+'\uff21\U0001f352'.repeat(3100)+'\u3002'+ending)]
    for(const brief of [true,false]){
      const response=await actions.get('journal.search')({query,brief})
      assert.equal(response.items.length,1,query)
      const [selected]=readSelection(response)
      assert.ok(selected.body.includes(ending),query)
      assert.doesNotMatch(selected.body,/SECRET|\u660e\u5929\u6253\u7b97|\u670b\u53cb\u8bf4|\ufffd/)
      assert.match(selected.body,/\u8282\u9009/)
    }
    const text=previewText(rows,{question:query,checked:new Set(['local'])},'zh')
    assert.ok(text.includes(ending),query)
    assert.doesNotMatch(text,/SECRET/)
  }
})

test('A long entry matching by stamp only does not expose an unrelated opening in an excerpt',()=>{
  const rows=[entry('2026-05-12','a','Private introduction. '.repeat(1000),{mood:'sunny'})]
  const [item]=searchPage(rows,{query:'happy'},'en').items
  assert.match(item.content,/Happy/)
  assert.doesNotMatch(item.content,/Private/)
})

test('Paged results stay under escaped host limits and contain only selected saved text',()=>{
  const body='<&>'.repeat(4400)+'Went for a morning run.'
  const rows=Array.from({length:87},(_,i)=>entry('2026-05-06','id-'+i,body,{title:'Title '+i,updated:i}))
  const bytes=x=>Buffer.byteLength(JSON.stringify(x).replace(/[<>&]/g,'\\u0000'))
  for(const brief of [true,false]){
    const titles=[]
    while(titles.length<rows.length){
      const result=searchPage(rows,{query:'\u8dd1\u6b65',offset:titles.length,brief},'zh')
      assert.ok(bytes(result)<65536)
      assert.ok(result.items.length>0)
      for(const item of result.items){
        assert.ok(bytes({items:[item]})<16384)
        assert.match(item.content,/morning run/)
        titles.push(item.detail)
      }
    }
    assert.deepEqual(titles,rows.map(r=>r.title).reverse())
  }
})
