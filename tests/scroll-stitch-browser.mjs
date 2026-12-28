// Run manually with node tests/scroll-stitch-browser.mjs and an installed Chromium browser.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'

const executablePath = [process.env.CHROME_BIN,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p))
const browser = await chromium.launch({executablePath,headless:true})
const base = new URL('../apps/cove/scroll-stitch/versions/1.2.1/package/',import.meta.url)
try {
  const p = await browser.newPage({viewport:{width:1000,height:780},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.route('**/cove-sdk.js',route=>route.fulfill({contentType:'application/javascript',body:''}))
  await p.addInitScript(()=>{
    window.cove = {
      ready:Promise.resolve(),
      supports:method=>['media.export','ui.acceptBrowserSelection','local.layout'].includes(method),
      ui:{
        getContext:()=>({surface:'panel',browserSelection:{id:'demo',format:'cove.browser-selection/1',text:'River Gate'}}),
        onContextChange:()=>{},acceptBrowserSelection:async()=>{window.deliveries=(window.deliveries||0)+1}
      },
      sql:{migrate:async()=>{},query:async()=>[],transaction:async batch=>{if(batch[0].sql.startsWith('INSERT INTO proofs'))window.saved=batch[0].params},execute:async()=>{}},
      actions:{register:()=>{}},
      local:{layout:async()=>({regions:[{text:'River Gate',box:[.3,.4,.6,.5]}]})},
      media:{export:async record=>{
        window.downloads=(window.downloads||[]).concat(record)
        return {downloaded:window.downloads.length!==1}
      }}
    }
  })
  const selectChoice=async(selector,value)=>{
    const label=await p.locator(selector+' option[value="'+value+'"]').textContent()
    await p.locator(selector+' + .cv-choice').click()
    await p.getByRole('option',{name:label,exact:true}).click()
    assert.equal(await p.inputValue(selector),value)
  }
  const click=async key=>p.locator('[data-act="'+key+'"]').last().click()
  const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
  await p.goto(new URL('index.html',base).href)
  await p.waitForSelector('.landing')
  // Match Cove's installed image policy: a test in a normal tab would allow blob URLs.
  await p.evaluate(()=>{
    const policy=document.createElement('meta')
    policy.httpEquiv='Content-Security-Policy'
    policy.content="img-src 'self' data:"
    document.head.append(policy)
  })
  assert.equal(await p.evaluate(()=>window.deliveries),1)
  const shots=await p.evaluate(()=>{
    const c=document.createElement('canvas')
    c.width=300;c.height=1300
    const a=c.getContext('2d')
    for(let i=0;i<c.height;i++){
      a.fillStyle='rgb('+(i%251)+','+(i%197)+','+(i%17)+')';a.fillRect(0,i,300,1)
      a.fillStyle='#f2e1ce';a.fillRect(100+40*Math.sin(i*.10357),i,50,1)
    }
    return [0,300,600].map(y=>{
      const f=document.createElement('canvas');f.width=300;f.height=700
      f.getContext('2d').drawImage(c,0,-y)
      return f.toDataURL('image/png').split(',')[1]
    })
  })
  const files=shots.map((s,i)=>({name:i+'.png',mimeType:'image/png',buffer:Buffer.from(s,'base64')}))
  await p.setInputFiles('#files',files)
  await p.waitForSelector('.shot')
  await click('right')
  assert.equal(await p.locator('.shot[aria-pressed=true]').innerText(),'02')
  await click('left')
  await click('join')
  await p.waitForSelector('#saving')
  assert.match(await p.innerText('#saving'),/400 px/)
  await click('head-plus')
  assert.match(await p.innerText('#saving'),/401 px/)
  await click('auto')
  await click('approve');await click('approve')
  assert.match(await p.innerText('.viewport .row b'),/1300 px/)
  await click('find')
  await click('hint-0')
  await click('undo')
  assert.equal(await p.locator('.cover').count(),0)
  await p.keyboard.press('Control+Shift+z')
  assert.equal(await p.locator('.cover').count(),1)
  await p.keyboard.press('Meta+z')
  assert.equal(await p.locator('.cover').count(),0)
  await click('box')
  assert(await p.isDisabled('[data-act=redo]'))
  const coords=()=>p.locator('.coords input').evaluateAll(list=>list.map(n=>n.valueAsNumber))
  const first=await coords()
  await click('box')
  assert.notDeepEqual(await coords(),first)
  await click('undo')
  assert.deepEqual(await coords(),first)
  const edit=async(k,v)=>{
    await p.fill('#mask-'+k,String(v))
    await p.press('#mask-'+k,'Tab')
  }
  for(const [k,v]of Object.entries({x:10,y:20,w:60,h:30})){
    await edit(k,v)
  }
  await edit('w',125)
  await click('undo')
  assert.deepEqual(await coords(),[10,20,60,30])
  await click('redo')
  assert.deepEqual(await coords(),[10,20,125,30])
  await click('undo')
  await p.focus('#pan')
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Shift+ArrowDown')
  assert.deepEqual(await coords(),[11,30,60,30])
  await p.keyboard.press('Control+z')
  await p.keyboard.press('Control+z')
  assert.deepEqual(await coords(),[10,20,60,30])
  const drag=async cancel=>{
    const {x,y}=await p.locator('.chosen').boundingBox()
    await p.mouse.move(x+10,y+10)
    await p.mouse.down()
    await p.mouse.move(x+40,y+65,{steps:5})
    if(cancel)await p.keyboard.press('Escape')
    await p.mouse.up()
  }
  await drag(true)
  assert.deepEqual(await coords(),[10,20,60,30])
  await drag(false)
  assert.deepEqual(await coords(),[40,75,60,30])
  await click('undo')
  assert.deepEqual(await coords(),[10,20,60,30])
  await click('box')
  await edit('y',890)
  const centered=async selector=>p.evaluate(sel=>{
    const rect=document.querySelector(sel).getBoundingClientRect()
    const pan=document.querySelector('#pan').getBoundingClientRect()
    return Math.abs(rect.top+rect.height/2-pan.top-pan.height/2)<2
  },selector)
  assert(await centered('.chosen'))
  await click('previous-cover')
  assert.deepEqual(await coords(),[10,20,60,30])
  await p.keyboard.press('Delete')
  assert.equal((await coords())[1],890)
  await click('undo')
  assert.deepEqual(await coords(),[10,20,60,30])
  await p.keyboard.press(']')
  assert(await centered('.chosen'))
  await click('finish')
  assert(await centered('.review-mark'))
  await click('previous-cover')
  assert.equal(await p.locator('#pan').evaluate(el=>el.scrollTop),0)
  await click('next-cover')
  await p.locator('#pan').evaluate(el=>el.scrollTop=0)
  await click('center-cover')
  assert(await centered('.review-mark'))
  await click('zoom')
  assert(await centered('.review-mark'))
  await click('back')
  assert.equal((await coords())[1],890)
  await click('delete')
  await p.keyboard.press('Control+z')
  assert.equal((await coords())[1],890)
  await p.keyboard.press('Control+y')
  assert.deepEqual(await coords(),[10,20,60,30])
  await click('finish')
  await click('save')
  await p.waitForFunction(()=>window.downloads?.length===1)
  assert.match(await p.innerText('#status'),/canceled/)
  await click('save')
  await p.waitForFunction(()=>window.downloads?.length===2)
  const report=await p.evaluate(async()=>{
    const image = new Image()
    image.src=window.downloads[1].dataUrl
    await image.decode()
    const c=document.createElement('canvas');c.width=image.width;c.height=image.height
    const ctx=c.getContext('2d')
    ctx.drawImage(image,0,0)
    const pixel=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data)
    return {size:[image.width,image.height],covered:pixel(12,22),below:pixel(12,52),
      rows:Array.from({length:image.height},(_,i)=>pixel(299,i)[0])}
  })
  assert.deepEqual(report.size,[300,1300])
  assert.deepEqual(report.covered,[23,23,25,255])
  assert.deepEqual(report.below,[52,52,1,255])
  assert.deepEqual(report.rows,Array.from({length:1300},(_,i)=>i%251))
  await p.check('#split')
  await click('save')
  await p.waitForFunction(()=>window.downloads?.length===3)
  assert.deepEqual(await p.evaluate(()=>window.downloads[2].files.map(f=>f.name)),['Scroll-Stitch-01.png','Scroll-Stitch-02.png'])
  await click('back');await click('back');await click('cancel')
  assert.equal(await p.locator('.cover').count(),1)
  await click('restart');await click('clear')
  for(const width of [280,320,480,1000]){
    await p.setViewportSize({width,height:700})
    for(const theme of ['light','dark']){
      await p.evaluate(theme=>document.documentElement.dataset.coveTheme=theme,theme)
      await click('lang')
      assert(await fits())
      await click('sample')
      assert(await fits())
      await click('approve')
      await click('approve')
      assert(await p.isDisabled('[data-act=undo]'))
      assert(await p.isDisabled('[data-act=redo]'))
      await click('box')
      assert(await fits())
      if(width===320||width===1000){
        await click('repeats')
        await p.locator('#apply-repeats').waitFor()
        assert(await fits())
        await click('cancel')
        assert.equal(await p.locator('.cover').count(),1)
        await click('repeats')
        await p.click('#apply-repeats')
        assert.equal(await p.locator('.cover').count(),6)
        await click('undo')
        assert.equal(await p.locator('.cover').count(),1)
        await click('redo')
        assert.equal(await p.locator('.cover').count(),6)
        await click('repeats')
        await p.waitForFunction(()=>!document.querySelector('#app').inert)
        assert.equal(await p.locator('dialog[open]').count(),0)
      }
      await click('finish')
      assert(await fits())
      await click('restart')
      await click('clear')
    }
  }
  const reset=async()=>{await click('restart');await click('clear')}
  const addFiles=async(key,items)=>{
    const [picker]=await Promise.all([p.waitForEvent('filechooser'),click('add-'+key)])
    assert.equal(picker.isMultiple(),key==='collage')
    await picker.setFiles(items)
    await p.waitForFunction(()=>!document.querySelector('#app').inert)
  }
  const enter=async(id,value)=>{
    await p.fill('#'+id,String(value));await p.press('#'+id,'Tab')
  }
  const saveCurrent=async()=>{
    const n=await p.evaluate(()=>window.downloads.length)
    await click('save')
    await p.waitForFunction(n=>window.downloads.length===n+1,n)
    await p.waitForFunction(()=>!document.querySelector('#app').inert)
  }
  const inspect=points=>p.evaluate(async points=>{
    const result=window.downloads.at(-1)
    return Promise.all((result.files||[result]).map(async file=>{
      const image=new Image()
      image.src=file.dataUrl
      await image.decode()
      const c=document.createElement('canvas')
      c.width=image.width;c.height=image.height
      const ctx=c.getContext('2d')
      ctx.drawImage(image,0,0)
      const pixel=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data)
      return {name:file.name,size:[c.width,c.height],colors:points.map(([x,y])=>pixel(x,y)),
        rows:Array.from({length:c.height},(_,i)=>pixel(c.width-1,i)[0])}
    }))
  },points)
  // Local PNGs come in through each tool's own picker. Reordering must affect
  // exported pixels, and background and margin values must survive masking.
  await addFiles('collage',files.slice(0,2))
  await p.waitForSelector('#collage')
  await click('right')
  await click('layout-column')
  assert.match(await p.innerText('#dimensions'),/324 × 1436/)
  await click('layout-row')
  await enter('gap',8)
  await enter('border',4)
  await p.locator('#color').evaluate(el=>{el.value='#aabbcc';el.dispatchEvent(new Event('change',{bubbles:true}))})
  await selectChoice('#ratio','1')
  assert.match(await p.innerText('#dimensions'),/616 × 308/)
  await selectChoice('#ratio','0')
  await click('layout-compare')
  assert.match(await p.innerText('#dimensions'),/616 × 740/)
  await click('layout-grid')
  await enter('columns',1)
  assert.match(await p.innerText('#dimensions'),/308 × 1416/)
  await enter('columns',2)
  await click('compose')
  await click('box')
  for(const [k,v]of Object.entries({x:10,y:20,w:60,h:30}))await edit(k,v)
  await click('finish')
  await saveCurrent()
  const [board]=await inspect([[0,0],[4,4],[308,40],[312,4],[20,40]])
  assert.deepEqual(board.size,[616,708])
  assert.deepEqual(board.colors,[[170,187,204,255],[49,103,11,255],[170,187,204,255],[0,0,0,255],[23,23,25,255]])
  await click('back');await click('back');await click('cancel')
  assert.equal(await p.locator('.cover').count(),1)
  await click('back');await click('rewind');await click('compose')
  assert.equal(await p.locator('.cover').count(),0)
  await reset()

  await addFiles('redact',files.slice(0,1))
  await p.waitForSelector('#pan')
  await click('box')
  await click('undo')
  assert.equal(await p.locator('.cover').count(),0)
  await click('redo')
  await edit('y',330)
  await edit('h',50)
  await click('finish')
  await click('keep')
  await click('keep-confirm')
  await p.waitForFunction(()=>window.saved)
  const saved=await p.evaluate(async()=>{
    const [id,label,detail,content,url]=window.saved
    const image=new Image();image.src=url;await image.decode()
    const c=document.createElement('canvas');c.width=image.width;c.height=image.height
    const ctx=c.getContext('2d');ctx.drawImage(image,0,0)
    return {label,content,detail,color:[...ctx.getImageData(image.width/2,image.height/2,1,1).data]}
  })
  assert.match(saved.label,/Hide details/)
  assert.match(saved.detail,/300 × 700 px · Covers 1/)
  assert.doesNotMatch(saved.content,/\.png|River Gate|data:image/)
  assert.ok(saved.color.slice(0,3).every(v=>v<35))
  await reset()

  await addFiles('split',files.slice(0,1))
  await p.waitForSelector('#split-count')
  assert.equal(await p.locator('.slice').count(),3)
  // Click directly from the field. Blurring must not move Save out from under the pointer.
  await p.fill('#split-count','15')
  await saveCurrent()
  assert.equal(await p.evaluate(()=>window.downloads.at(-1).files.length),15)
  await enter('split-count',4)
  assert.equal(await p.locator('.divider').count(),4)
  await click('slice-3')
  assert.ok(await p.locator('#pan').evaluate(el=>el.scrollTop>0))
  await click('by-height')
  await enter('split-height',240)
  assert.equal(await p.locator('.slice').count(),3)
  await click('back')
  await click('box')
  for(const [k,v]of Object.entries({x:10,y:230,w:40,h:20}))await edit(k,v)
  await click('finish')
  assert.equal(await p.inputValue('#split-height'),'240')
  await saveCurrent()
  assert.equal(await p.evaluate(()=>window.downloads.at(-1).name),'Scroll-Stitch.zip')
  const pieces=await inspect([[20,239],[20,0],[20,10]])
  assert.deepEqual(pieces.map(f=>f.name),['Scroll-Stitch-01.png','Scroll-Stitch-02.png','Scroll-Stitch-03.png'])
  assert.deepEqual(pieces.map(f=>f.size),[[300,240],[300,240],[300,220]])
  assert.deepEqual(pieces.flatMap(f=>f.rows),Array.from({length:700},(_,i)=>i%251))
  assert.deepEqual(pieces[0].colors[0],[23,23,25,255])
  assert.deepEqual(pieces[1].colors[1],[23,23,25,255])
  assert.deepEqual(pieces[1].colors[2],[250,53,12,255])
  await reset()

  // Eight uncovered source pixels just outside a mask remain visible at 1:4.
  // The preview uses multiple strips but the 7.68 MP file can stay intact.
  await p.setViewportSize({width:350,height:780})
  const edge=await p.evaluate(()=>{
    const c=document.createElement('canvas')
    c.width=3200;c.height=2400
    const ctx=c.getContext('2d')
    ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle='red';ctx.fillRect(940,20,68,100)
    return c.toDataURL().split(',')[1]
  })
  await addFiles('redact',[{name:'edges.png',mimeType:'image/png',buffer:Buffer.from(edge,'base64')}])
  await click('box')
  for(const [k,v]of Object.entries({x:940,y:20,w:60,h:100}))await edit(k,v)
  await click('finish')
  assert.equal(await p.isChecked('#split'),false)
  assert.match(await p.innerText('.rack'),/Save PNG/)
  await p.check('#split')
  assert.equal(await p.inputValue('#split-count'),'2')
  await p.uncheck('#split')
  assert.match(await p.innerText('.rack'),/Save PNG/)
  const preview=await p.locator('#layer canvas').first().evaluate(c=>{
    const ctx=c.getContext('2d')
    return [249,250,251,252].map(x=>[...ctx.getImageData(x,16,1,1).data])
  })
  assert.deepEqual(preview,[[23,23,25,255],[255,0,0,255],[255,0,0,255],[255,255,255,255]])
  await saveCurrent()
  const exports=await inspect([[998,64],[1001,64],[1006,64],[1008,64]])
  assert.deepEqual(exports[0].colors,preview)
  assert.deepEqual(exports.map(f=>f.size),[[3200,2400]])
  await click('back')
  await edit('w',68)
  await click('finish')
  await saveCurrent()
  const [corrected]=await inspect([[1007,64],[1008,64]])
  assert.deepEqual(corrected.colors,[[23,23,25,255],[255,255,255,255]])
  await reset()
  const panorama=await p.evaluate(()=>{
    const c=document.createElement('canvas')
    c.width=3200;c.height=5100
    return c.toDataURL().split(',')[1]
  })
  await addFiles('redact',[{name:'wide.png',mimeType:'image/png',buffer:Buffer.from(panorama,'base64')}])
  await click('finish')
  assert.equal(await p.locator('#split').count(),0)
  assert.match(await p.innerText('.rack'),/Above 16 MP/)
  assert.equal(await p.inputValue('#split-count'),'3')
  await reset()
  for(const width of [280,320,680,1100]){
    await p.setViewportSize({width,height:700})
    for(const theme of ['light','dark']){
      await p.evaluate(theme=>document.documentElement.dataset.coveTheme=theme,theme)
      await click('lang')
      await click('sample-collage')
      await click('layout-compare')
      assert(await fits())
      await click('drop')
      assert(await p.isDisabled('[data-act=compose]'))
      await click('layout-grid')
      await click('compose')
      await click('finish')
      assert(await fits())
      await reset()
      await click('sample-split')
      assert.equal(await p.locator('.slice').count(),3)
      assert(await fits())
      await click('by-height')
      assert(await fits())
      await reset()
      await click('sample-redact')
      await click('box')
      assert(await fits())
      await reset()
    }
  }
  // Verify scrolling and navigating flattened proofs without the source images.
  const card=await browser.newPage({viewport:{width:280,height:600}})
  card.on('pageerror',e=>errors.push(e.message))
  await card.route('**/cove-sdk.js',r=>r.fulfill({contentType:'application/javascript',body:''}))
  await card.addInitScript(()=>{
    const fixture=document.createElement('canvas')
    fixture.width=180
    fixture.height=760
    const record={label:'Test',detail:'180 × 760 px',thumbnail:fixture.toDataURL()}
    const items=[record,{label:'Fallback',content:'Shared text only'},record]
    window.cove={ready:Promise.resolve(),supports:()=>true,ui:{
      getContext:()=>({surface:'inline',snapshot:{items}}),
      setInlineHeight:async n=>{window.reportedHeight=n}
    }}
  })
  await card.goto(new URL('inline.html',base).href)
  await card.click('#zoom')
  await card.locator('#position').press('End')
  await card.waitForFunction(()=>document.querySelector('.mini-proof').scrollTop>0)
  await card.click('#lang')
  await card.locator('#position').waitFor()
  assert.equal(await card.inputValue('#position'),'100')
  assert(await card.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&window.reportedHeight<=600))
  await card.click('#next')
  assert.equal(await card.innerText('.mini-proof'),'Shared text only')
  await card.click('#next')
  await card.click('#zoom')
  await card.locator('#position').waitFor()
  assert.equal(await card.inputValue('#position'),'0')
  await card.click('#next')
  await card.click('#zoom')
  await card.locator('#position').waitFor()
  assert.equal(await card.inputValue('#position'),'100')
  await card.close()
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
