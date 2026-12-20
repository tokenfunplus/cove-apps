// Run COVEAPP=/path/to/coveapp node tests/folio-surfaces.mjs with Playwright Core and Chrome.
import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

const root = resolve(import.meta.dirname, '../apps/tidal-press/folio/versions/1.3.0')
const require = createRequire(import.meta.url)
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core')
const cli = process.env.COVEAPP || 'coveapp'
const folder = await mkdtemp(join(tmpdir(),'folio-test-'))
const launch = join(folder,'launch.json')
const options = {cwd: root,env: {...process.env, COVE_DATA_DIR:join(folder,'data')}}
let browser, server
const errors = []
const shot = async (target,name) => {
  if (process.env.FOLIO_SHOTS) await target.screenshot({path:join(process.env.FOLIO_SHOTS,name+'.png')})
}
try {
  execFileSync(cli, ['validate','package'],options)
  server=spawn(cli,['dev','package','--no-open','--launch-file',launch],{...options,stdio:'ignore'})
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
  const page=await browser.newPage({viewport:{width:1500,height:1000},reducedMotion:'reduce'})
  page.on('pageerror',error=>errors.push(error.name))
  page.setDefaultTimeout(5000)
  for (let i=0;i<100&&!existsSync(launch);i++) await delay(50)
  const { url } = JSON.parse(await readFile(launch,'utf8'))
  await page.goto(url).catch(()=>assert.fail('Could not open the private preview'))
  const frame=page.frameLocator('iframe')
  const item=selector=>frame.locator(selector)
  const click=selector=>item(selector).click()
  const text=selector=>item(selector).textContent()
  const width=async px=>{
    await page.locator('iframe').evaluate((el,n)=>{
      el.style.width=n+'px'
      el.style.maxWidth=n+'px'
      el.style.boxSizing='content-box'
    },px)
    const size=await item('body').evaluate(async(el,px)=>{
      for(let i=0;i<60 && innerWidth!==px;i++) await new Promise(requestAnimationFrame)
      return [innerWidth,el.scrollWidth]
    },px)
    assert.deepEqual(size,[px,px])
  }
  const capture=name=>shot(page.locator('iframe'),name)
  await item('#open').waitFor()
  await item('#article img').evaluate(async image => {
    await image.decode()
    await document.fonts.ready
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  })
  await capture('page')
  assert.equal(await text('#article h1'), 'A Wind from the Sea')
  await width(320)
  await capture('compact')
  await click('#share')
  await capture('excerpt')
  assert.match(await item('#excerpt').inputValue(), /^The newspaper seller/)
  await item('#excerpt').fill('x'.repeat(1201))
  assert(await item('#review').isDisabled() && await item('#toDraft').isDisabled())
  const frozen = 'A short passage. ' + 'Across the harbor. '.repeat(20).trim()
  await item('#excerpt').fill(frozen)
  await click('#review')
  await item('#forget').waitFor({state:'visible'})
  await capture('review')
  await click('#closeExcerpt')
  await page.locator('#runAction').click()
  await page.getByText(/^A short passage\./).first().waitFor()
  assert.equal(await page.locator('#draft').inputValue(),'')
  await click('#share')
  await click('#forget')
  await item('#excerpt').fill('A separate draft')
  await click('#toDraft')
  await item('#excerptDialog').waitFor({state:'hidden'})
  assert.match(await page.locator('#draft').inputValue(),/A separate draft/)
  await click('#find')
  await item('#query').fill('lighthouse')
  assert.equal(await text('#findCount'),'1 / 4')
  await click('#previous')
  assert.equal(await text('#findCount'),'4 / 4')
  await item('#query').press('Enter')
  assert.equal(await text('#findCount'),'1 / 4')
  await page.locator('#theme').selectOption({label:'Dark'})
  await capture('find')
  await width(480)
  await capture('wide-panel')
  await item('#query').press('Escape')
  await click('#language')
  await item('html[lang="zh-CN"]').waitFor()
  await item('#language:not([aria-busy])').waitFor()
  await capture('chinese')
  await page.reload()
  await item('#open').waitFor()
  assert.equal(await text('#article h1'),'\u98ce\u4ece\u6d77\u4e0a\u6765')
  await click('#language')
  await item('#language:not([aria-busy])').waitFor()
  await click('#paste')
  const markdown='# Sea **notes**\n\n## Low tide\n\nSea\n*breeze*\n\n' + 'Tide. '.repeat(900) +
    '\n\n### Reef\n\n<img src="x">\n\n' + 'q'.repeat(1400)
  await item('#source').fill(markdown)
  await width(320)
  assert.equal(await item('#source').inputValue(),markdown)
  await click('#read')
  assert.equal(await item('#article img').count(),0)
  await width(320)
  await click('#find')
  await item('#query').fill('sea breeze')
  assert.equal(await text('#findCount'),'1 / 1')
  await click('#open')
  await page.getByRole('button',{name:'Cancel',exact:true}).click()
  assert.equal(await item('#query').inputValue(),'sea breeze')
  await click('#closeFind')
  await click('#contents')
  await item('#toc button').last().click()
  assert(await item('h3').evaluate(el=>el===document.activeElement))
  await item('#backTop').scrollIntoViewIfNeeded()
  await capture('bottom')
  await click('#backTop')
  await click('#contents')
  const [file]=await Promise.all([
    page.waitForEvent('download'),
    click('#export').then(()=>page.getByRole('button',{name:'Download file',exact:true}).click())
  ])
  assert.equal(await readFile(await file.path(),'utf8'),'Sea notes\n  Low tide\n    Reef\n')
  await click('#open')
  await page.locator('input[type=file]').setInputFiles({
    name:'private.md', mimeType:'text/markdown', buffer:Buffer.from('# Harbor\n\nThe keeper was there.\n\nA private paragraph.')
  })
  await item('h1').filter({hasText:'Harbor'}).waitFor()
  await item('#article p').first().evaluate(el=>{
    const range=document.createRange()
    range.setStart(el.firstChild,4)
    range.setEnd(el.firstChild,10)
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
  })
  await click('#share')
  assert.equal(await item('#excerpt').inputValue(),'keeper')
  await click('#closeExcerpt')
  await page.reload()
  await item('#open').waitFor()
  assert.equal(await text('#article h1'),'A Wind from the Sea')

  // The developer preview has no historical Chat surface. Supply only a frozen
  // SDK snapshot to the packaged card, with no database or file APIs.
  const card=await browser.newPage({viewport:{width:320,height:340}})
  card.on('pageerror',error=>errors.push(error.name))
  const snapshot={items:[{label:'A short passage',detail:'Excerpt',content:frozen}]}
  await card.route('https://folio.invalid/**',async route=>{
    const name=new URL(route.request().url()).pathname.slice(1)
    assert.match(name,/^(inline\.html|card\.css|card\.js|passage\.js|coast\.webp|cove-sdk\.js)$/)
    if(name==='cove-sdk.js'){
      await route.fulfill({contentType:'application/javascript',body:
        'window.cove={ready:Promise.resolve(),supports:()=>false,ui:{getContext:()=>({surface:"inline",readOnly:true,snapshot:'+JSON.stringify(snapshot)+'})}}'})
    }else await route.fulfill({path:join(root,'package',name)})
  })
  await card.goto('https://folio.invalid/inline.html')
  await shot(card,'card')
  const quote=card.locator('#passage')
  const first=await quote.textContent()
  const pageCount=Number((await card.locator('#position').textContent()).split('/')[1])
  assert(pageCount>1)
  let full=first
  for (let number=1; number<pageCount; number++) {
    await card.locator('#cardNext').click()
    full+=await quote.textContent()
    assert(await quote.evaluate(el=>el.scrollHeight<=el.clientHeight))
  }
  assert.equal(full,frozen)
  await card.locator('#cardNext').click()
  assert.equal(await quote.textContent(),first)
  await card.locator('#cardType').click()
  assert(first.startsWith(await quote.textContent()))
  await card.locator('html').evaluate(el=>el.dataset.coveTheme='dark')
  await card.setViewportSize({width:630,height:310})
  await shot(card,'card-dark')
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  if (server && server.exitCode===null && server.signalCode===null) {
    const stopped=new Promise(resolve=>server.once('exit',resolve))
    server.kill('SIGINT')
    await stopped
  }
  await rm(folder,{recursive:true,force:true})
}
