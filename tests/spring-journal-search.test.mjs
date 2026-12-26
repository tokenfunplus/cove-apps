import assert from 'node:assert/strict'
import test from 'node:test'
import { searchEntries } from '../apps/cove/spring-journal/versions/0.3.1/package/search.js'

const day = '2026-06-03'
const entries = [
  {id:'a',date:'2026-05-01',title:'\u676d\u5dde',body:'\u548c\u5c0f\u660e\u4e00\u8d77\u5403\u4e86\u706b\u9505\uff0c\u4eca\u5929\u597d\u5f00\u5fc3\uff01',weather:'cloud'},
  {id:'b',date:'2026-05-31',body:'\u676d\u5dde\uff0c\u4e0b\u96e8\u4e86\u3002\u6668\u8dd1 5 \u516c\u91cc\u3002',mood:'sad',photo:true},
  {id:'c',date:'2026-06-01',body:'Went running with Anna',weather:'rain',mood:'sunny',favorite:true},
  {id:'d',date:'2026-06-02',body:'\u8dd1\u4e863\u516c\u91cc\u3002\u5c0f\u660e\u6765\u627e\u6211\u3002',mood:'calm'},
  {id:'e',date:'2025-08-08',body:'\u4eca\u5929\u5988\u5988\u751f\u65e5\uff0c\u9001\u4e86\u5979\u4e00\u6761\u7ea2\u56f4\u5dfe\u3002'},
  {id:'f',date:'2025-08-09',body:'\u548c\u5988\u5988\u4e70\u4e86\u82b1\u3002'},
  {id:'g',date:'2025-08-10',body:'\u7238\u7238\u751f\u65e5\uff0c\u793c\u7269\u9001\u5230\u4e86\u3002'},
  {id:'demo',date:'2026-05-02',demo:true},
  {id:'deleted',date:'2026-05-03',deleted:1},
  {id:'draft',date:'2026-05-04',draftId:'draft'}
]
const find = (q,now=day)=>searchEntries(entries,q,now)
const ids = q=>find(q).matches.map(e=>e.id)

test('Chinese and English month recaps return only personal, saved, active entries in descending order',()=>{
  for(const query of ['2026\u5e745\u6708\u6211\u5728\u505a\u5565','2026\u5e74\u4e94\u6708\u4efd\u6211\u90fd\u5e72\u4e86\u4e9b\u4ec0\u4e48','What did I do in May 2026?', '2026 \u5e74 5 \u6708\u6211\u5728\u505a\u5565\uff1f', '\u5e2e\u6211\u56de\u987e\u4e00\u4e0b2026\u5e74\u4e94\u6708', '2026-05']){
    assert.deepEqual(ids(query),['b','a'],query)
    assert.equal(find(query).period,'2026-05')
    assert.equal(find(query).matches[0],entries[1])
  }
  assert.equal(entries[0].id,'a')
})

test('Inclusive ranges support Chinese, ISO, English and abbreviated dates',()=>{
  for(const query of ['5\u670831\u65e5\u52306\u67081\u65e5','2026-05-31 \u2026 2026-06-01','May 31 to June 1, 2026','between 31 May and 1 June 2026']){
    assert.deepEqual(ids(query),['c','b'],query)
    assert.equal(find(query).period,'2026-05-31\u20262026-06-01')
  }
  for(const query of ['2026\u5e745\u67081\u65e5\u81f315\u65e5','May 1 - 15, 2026','2026/5/1','5\u67081\u53f7']){
    assert.deepEqual(ids(query),['a'],query)
  }
  assert.deepEqual(ids('2026\u5e745\u6708\u81f36\u6708'),['d','c','b','a'])
})

test('Relative civil periods cross leap days, weeks and year boundaries',()=>{
  assert.equal(find('\u6628\u5929','2024-03-01').period,'2024-02-29')
  assert.equal(find('last month','2026-01-31').period,'2025-12')
  assert.equal(find('last week','2026-01-01').period,'2025-12-22\u20262025-12-28')
  assert.equal(find('\u4e0a\u5468\u65e5').period,'2026-05-31')
  assert.equal(find('\u672c\u5468').period,'2026-06-01\u20262026-06-07')
  assert.deepEqual(ids('\u8fc7\u53bb\u4e09\u5929'),['d','c'])
  assert.deepEqual(ids('last 4 days'),['d','c','b'])
})

test('Conjunctive topic, named person and event checks do not claim a gift based only on a name',()=>{
  assert.deepEqual(ids('\u53bb\u5e74\u6211\u7ed9\u5988\u5988\u4e70\u4e86\u4ec0\u4e48\u751f\u65e5\u793c\u7269'),['e'])
  assert.deepEqual(ids('What birthday gift did I buy my mother last year?'),['e'])
  assert.deepEqual(ids('\u6211\u4e0a\u6b21\u548c\u5c0f\u660e\u5403\u706b\u9505\u662f\u4ec0\u4e48\u65f6\u5019'),['a'])
  assert.deepEqual(ids('\u6211\u4e0a\u6b21\u53bb\u676d\u5dde\u662f\u4ec0\u4e48\u65f6\u5019'),['b','a'])
  assert.equal(find('\u6211\u4e0a\u6b21\u53bb\u676d\u5dde\u662f\u4ec0\u4e48\u65f6\u5019').intent,'latest')
  assert.equal(find('When did I first meet Anna?').intent,'first')
  assert.deepEqual(ids('When did I first meet Anna?'),['c'])
  assert.deepEqual(ids('Ann'),[])
})

test('Count intent returns only entries with relevant activity evidence',()=>{
  assert.deepEqual(ids('\u4e0a\u4e2a\u6708\u6211\u8dd1\u4e86\u51e0\u6b21\u6b65'),['b'])
  assert.deepEqual(ids('How often did I run this week?'),['d','c'])
  assert.equal(find('How often did I run this week?').intent,'count')
  assert.deepEqual(ids('\u6700\u8fd17\u5929\u8dd1\u6b65\u9891\u7387'),['d','c','b'])
})

test('Moods, weather, photos and favorites work independently or together',()=>{
  assert.deepEqual(ids('\u5fc3\u60c5\u4e0d\u597d'),['b'])
  assert.deepEqual(ids('\u5f00\u5fc3'),['c','a'])
  assert.deepEqual(ids('\u4e0b\u96e8\u5929\u6211\u505a\u4e86\u4ec0\u4e48'),['c','b'])
  assert.deepEqual(ids('\u4e0a\u4e2a\u6708\u4e0b\u4e86\u51e0\u6b21\u96e8'),['b'])
  assert.deepEqual(ids('happy rainy days'),['c'])
  assert.deepEqual(ids('\u4e0b\u96e8\u5929\u7684\u7167\u7247'),['b'])
  assert.deepEqual(ids('favorite entries'),['c'])
  assert.deepEqual(ids('\u4e0a\u4e2a\u6708\u5929\u6c14\u600e\u4e48\u6837'),['b','a'])
  assert.equal(find('\u5fc3\u60c5\u4e0d\u597d').mood,'sad')
  assert.equal(find('rainy days').weather,'rain')
})

test('Invalid, reversed, unsupported and empty requests never fall back to the whole journal',()=>{
  for(const query of ['', '  ', '?', '\u6211\u5728\u505a\u5565', '2026-02-29','2026-06-02 to 2026-05-31','2026\u5e7413\u6708','2026\u5e745\u6708\u6211\u53bb\u8fc7\u706b\u661f\u5417','how did the eclipse look?']){
    assert.deepEqual(ids(query),[],query)
  }
})

function directQuery(bodies,q) {
  const source=bodies.map((body,index)=>({id:'source-'+index,date:'2026-05-31',body}))
  return searchEntries(source,q,day).matches.map(e=>e.body)
}

test('Visit questions require more than plans, denials or a place mentioned by a friend',()=>{
  const visits=['\u5468\u672b\u53bb\u4e86\u676d\u5dde\u3002','\u6211\u548c\u670b\u53cb\u5728\u676d\u5dde\u6e38\u897f\u6e56\u3002','I visited Hangzhou.','We arrived in Hangzhou.']
  const mentions=['\u670b\u53cb\u8bf4\u676d\u5dde\u4e0b\u96e8\u4e86','\u6211\u60f3\u53bb\u676d\u5dde','\u6211\u6ca1\u6709\u53bb\u8fc7\u676d\u5dde','\u6211\u670b\u53cb\u53bb\u4e86\u676d\u5dde',
    'It was raining in Hangzhou.', 'I did not go to Hangzhou.', 'My friend went to Hangzhou.', 'I want to visit Hangzhou.']
  for(const q of ['\u6211\u4e0a\u6b21\u53bb\u676d\u5dde\u662f\u4ec0\u4e48\u65f6\u5019','\u6211\u4e0a\u4e00\u6b21\u53bb\u676d\u5dde\u662f\u51e0\u53f7\uff1f','When did I last go to Hangzhou?',
    'When was my last trip to Hangzhou?', 'When did I last visit Hangzhou?']){
    assert.deepEqual(directQuery([...visits,...mentions],q),visits,q)
  }
  assert.deepEqual(directQuery(mentions,'\u676d\u5dde'),mentions.slice(0,4))
})

test('A denied run, broken treadmill or future plan is not an activity report',()=>{
  const runs=['\u6668\u8dd1\u4e94\u516c\u91cc','\u65e9\u4e0a\u6ca1\u6709\u8dd1\u6b65\uff0c\u665a\u4e0a\u7ec8\u4e8e\u8dd1\u4e863\u516c\u91cc','I ran five kilometers.']
  const others=['\u4eca\u5929\u6ca1\u6709\u8dd1\u6b65\uff0c\u8dd1\u6b65\u673a\u574f\u4e86\u3002','\u6211\u51c6\u5907\u53bb\u8dd1\u6b65\u3002','I did not go running.',"I didn't run.",'Running errands.']
  for(const q of ['\u8dd1\u4e86\u51e0\u6b21\u6b65','How many times did I run?'])assert.deepEqual(directQuery([...runs,...others],q),runs)
})

test('Recent mood questions require evidence and retain the same time window in either language',()=>{
  for(const q of ['\u6700\u8fd1\u5fc3\u60c5\u600e\u4e48\u6837\uff1f','How was my mood recently?','How have I been feeling recently?']){
    assert.deepEqual(ids(q),['d','c','b'])
    assert.equal(find(q).period,'2026-05-05\u20262026-06-03')
    assert.deepEqual(find(q).terms,[])
  }
  const bodies=['\u5e76\u975e\u7279\u522b\u5f00\u5fc3','I am not really happy','I was not especially happy','\u4eca\u5929\u5f88\u5f00\u5fc3','I felt happy!']
  for(const q of ['\u5f00\u5fc3','When was I happy?'])assert.deepEqual(directQuery(bodies,q),bodies.slice(3))
})
