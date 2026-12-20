// Run with Node 24 and Playwright. Only the Cove bridge is simulated.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const folder=new URL('../apps/fern-studio/sprout/versions/1.3.0/package/',import.meta.url)
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
const db=new DatabaseSync(':memory:')
const errors=[]
let steps=0

async function open(surface,snapshot) {
  const page=await browser.newPage({viewport:{width:320,height:560},reducedMotion:'reduce',timezoneId:'America/New_York'})
  page.setDefaultTimeout(3000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.clock.setFixedTime(new Date('2026-12-29T03:15:00Z'))
  const inline=surface==='inline'
  await page.exposeFunction('query',({sql,params=[],write,migrations})=>{
    assert(!inline,'An inline card attempted to access the store')
    if(migrations){
      for(const batch of migrations.slice(steps)){
        for(const statement of batch)db.exec(statement.sql)
        steps++
      }
      return
    }
    return write?db.prepare(sql).run(...params):db.prepare(sql).all(...params)
  })
  const bridge=`
    const context={surface:${JSON.stringify(surface)},readOnly:${inline},snapshot:${JSON.stringify(snapshot)}}
    const actions={}
    window.cove={
      ready:Promise.resolve(),
      supports:(name)=>name==='chat.addToDraft'&&!context.readOnly,
      sql:{
        migrate:migrations=>query({migrations}),
        query:(sql,params)=>query({sql,params}),
        execute:(sql,params)=>query({sql,params,write:true})
      },
      actions:{register:(name,fn)=>{actions[name]=fn}},
      chat:{addToDraft:async()=>{throw new Error('Denied')}},
      ui:{getContext:()=>context,onContextChange:fn=>{window.resize=()=>fn(context)}}
    }`
  await page.route('**/*',route=>{
    const file=new URL(route.request().url()).pathname.slice(1)
    const contentType={svg:'image/svg+xml',js:'text/javascript',css:'text/css',html:'text/html',png:'image/png'}[file.split('.').at(-1)]
    const body=file==='cove-sdk.js'?bridge:readFileSync(new URL(file,folder))
    return route.fulfill({body,contentType})
  })
  await page.goto('https://sprout.test/'+(inline?'inline':'index')+'.html')
  return page
}

try{
  const panel=await open('panel')
  await panel.click('[data-start="1"]')
  await panel.fill('#name','West window')
  await panel.fill('#interval','5')
  await panel.setViewportSize({width:480,height:700})
  await panel.evaluate(()=>{document.documentElement.dataset.coveTheme='dark';resize()})
  assert.equal(await panel.inputValue('#name'),'West window')
  await panel.click('#save')
  await panel.click('.backfill')
  await panel.fill('#backfill-date','2026-12-26')
  await panel.click('#backfill-save')
  await panel.waitForSelector('#backfill',{state:'hidden'})
  await panel.setViewportSize({width:320,height:560})
  for(let i=1;i<5;i++){
    await panel.click('#add')
    await panel.fill('#name',i===4?'W'.repeat(32):'Plant '+i)
    await panel.fill('#interval','365')
    await panel.click('#save')
    await panel.waitForSelector('.plant:nth-child('+(i+1)+')')
  }
  await panel.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
  const last=panel.locator('.plant').last()
  const before=await last.boundingBox()
  await last.locator('.water').press('Enter')
  await last.locator('.undo:enabled').waitFor()
  const after=await last.boundingBox()
  assert.equal(after.y,before.y)
  assert.equal(after.height,before.height)
  assert(await last.locator('.undo').evaluate(el=>el===document.activeElement))
  await last.locator('.undo').click()
  await last.locator('.water:enabled').waitFor()
  assert(await panel.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
  const desktop=await open('page')
  await desktop.setViewportSize({width:1408,height:792})
  await desktop.waitForSelector('.plant:nth-child(5) .water')
  for(const action of ['water','undo']){
    await desktop.click('.plant:nth-child(5) .'+action)
    await desktop.waitForSelector('.plant:nth-child(5) .'+(action==='water'?'undo':'water')+':enabled')
    assert(await desktop.evaluate(()=>{
      const flash=document.querySelector('#flash').getBoundingClientRect()
      const toolbar=document.querySelector('#toolbar').getBoundingClientRect()
      return flash.height>0&&flash.top>=toolbar.top&&flash.bottom<=toolbar.bottom&&
        [...document.querySelectorAll('button,#date')].every(el=>{
          const rect=el.getBoundingClientRect()
          return rect.right<=flash.left||rect.left>=flash.right||rect.bottom<=flash.top||rect.top>=flash.bottom
        })
    }))
  }
  await desktop.close()
  await panel.locator('.history').first().click()
  await panel.click('#share')
  const text=await panel.innerText('#preview')
  await panel.click('#draft')
  await panel.waitForSelector('#share-error:not(:empty)')
  assert.equal(await panel.innerText('#preview'),text)
  await panel.click('#share-cancel')
  const snapshot=await panel.evaluate(()=>actions['plants.schedule']({}))
  const selected=snapshot.items.find(item=>item.label==='West window')
  assert.match(selected.content,/^Plant · West window\n/)
  assert.match(selected.content,/Next watering · 2026-12-31/)
  assert.match(selected.content,/Recent waterings · 2026-12-26/)
  const other=snapshot.items.find(item=>item.label.startsWith('WWW'))
  await panel.click('#garden')
  await panel.locator('.edit').first().click()
  await panel.fill('#name','Changed later')
  await panel.click('#save')
  await panel.waitForSelector('#editor',{state:'hidden'})
  const inline=await open('inline',{items:[selected,other]})
  await inline.waitForSelector('#card-name')
  assert.equal(await inline.innerText('#card-name'),'West window')
  assert.match(await inline.innerText('#card-history'),/Dec 26, 2026/)
  assert.match(await inline.innerText('#card-due'),/Dec 31, 2026/)
  await inline.click('#next-card')
  assert.equal(await inline.innerText('#card-name'),other.label)
  await inline.evaluate(()=>{document.documentElement.dataset.coveTheme='dark';resize()})
  assert.equal(await inline.innerText('#card-name'),other.label)
  assert(await inline.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
  await inline.click('#previous-card')
  assert.equal(await inline.innerText('#card-name'),'West window')
  assert.deepEqual(errors,[])
  console.log('Sprout panel, draft recovery and frozen card passed')
}finally{
  await browser.close()
  db.close()
}
