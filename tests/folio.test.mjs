import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = new URL('../apps/tidal-press/folio/versions/1.3.0/package/',import.meta.url)
const read = file => readFileSync(new URL(file,source),'utf8')
const Passage = runInNewContext(read('passage.js') + '\nPassage')

test('Folio offers only a bounded, explicitly reviewed passage', () => {
  const manifest = JSON.parse(read('manifest.json'))
  assert.deepEqual(manifest.capabilities.sort(), ['chat.attach','files.open','files.save'])
  assert.equal(manifest.assistant.contextAction,'excerpt.current')
  assert.equal(manifest.views.inline,'inline.html')
  assert.equal(Passage.item('   ','en'), null)
  assert.equal(Passage.item('a\0b','en'), null)
  assert.equal(Passage.item('x'.repeat(1201),'en'), null)
  const long = '\u{1f30a}'.repeat(1200)
  const choice = Passage.item(long,'zh')
  assert.equal(choice.content,long)
  assert.ok(Buffer.byteLength(JSON.stringify({items:[choice]})) < 16384)
  assert.deepEqual(Object.keys(choice).sort(),['content','detail','label'])
})

test('Folio cards preserve the frozen text, punctuation and display language across pages', () => {
  const original = 'The first ferry.\nA quiet quay. ' + '\u6708\u5149\u{1f30a}'.repeat(180)
  const item = Passage.item(original,'zh')
  const saved = structuredClone({items:[item]})
  item.content = 'New text'
  const {content,language} = Passage.fromSnapshot(saved)
  assert.equal(language,'zh')
  assert.equal(content,original)
  const pages = Passage.paginate(content,96)
  assert.equal(pages.join(''),original)
  assert.ok(pages.every(page=>page.isWellFormed() && [...page].length <= 96))
  assert.equal(Passage.fromSnapshot({items:[]}).content,'')
  assert.equal(Passage.fromSnapshot({text:'<img src=x>'}).content,'<img src=x>')
  assert.doesNotMatch(read('card.js'), /cove\.(sql|files|actions|chat)|innerHTML/)
})

test('Folio persists only its language preference and defaults to English', async () => {
  const writes=[]
  let language
  const sandbox = {
    document:{querySelectorAll:()=>[]},
    cove:{sql:{
      migrate:async steps=>assert.equal(steps.length,1),
      query:async()=>language ? [{language}] : [],
      execute:async(sql,args)=>{ writes.push(args); language=args[0] }
    }}
  }
  const store=runInNewContext(read('language.js')+'\nlanguageStore',sandbox)
  assert.equal(await store.load(),'en')
  await store.save('zh')
  assert.equal(await store.load(),'zh')
  await store.save('en')
  assert.equal(await store.load(),'en')
  assert.deepEqual(writes.map(args=>[...args]),[['zh'],['en']])
  assert.doesNotMatch(read('reader.js') + read('excerpt.js'), /localStorage|indexedDB|cove\.sql/)
})
