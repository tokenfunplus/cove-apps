(() => {
  'use strict'
  const sdk = window.cove
  const can = method => Boolean(sdk?.supports?.(method))
  const migration = [
    {sql: 'CREATE TABLE proofs (id TEXT PRIMARY KEY, label TEXT, detail TEXT, content TEXT, thumb TEXT)'},
    {sql: 'CREATE TABLE pref (key TEXT PRIMARY KEY, value TEXT)'},
    {sql: 'CREATE TABLE clues (id TEXT PRIMARY KEY, body TEXT)'}
  ]
  let active = false
  const query = (sql, params = []) => sdk.sql.query(sql, params)
  const execute = (sql, params = []) => sdk.sql.execute(sql, params)
  const thumbnail = () => sdk?.actions?.thumbnailLimits
  const inflight = new Set()
  async function context(c, receive, fail) {
    if (c.surface !== 'panel') return
    if (c.suggestedText?.text) receive('chat', c.suggestedText.text.slice(0, 12000))
    const input = c.browserSelection
    if (!active || !can('ui.acceptBrowserSelection') || input?.format !== 'cove.browser-selection/1'
      || typeof input.text !== 'string' || !input.id || inflight.has(input.id)) return
    inflight.add(input.id)
    try {
      const body = input.text.slice(0, 12000)
      await sdk.sql.transaction([
        {sql:'INSERT INTO clues(id,body) VALUES(?,?) ON CONFLICT(id) DO NOTHING',params:[input.id,body]},
        {sql:'DELETE FROM clues WHERE rowid NOT IN (SELECT rowid FROM clues ORDER BY rowid DESC LIMIT 3)'}
      ])
      receive(input.id, body)
      await sdk.ui.acceptBrowserSelection(input.id)
    } catch { fail() }
    finally { inflight.delete(input.id) }
  }

  async function records() {
    if (!active) return []
    return query('SELECT * FROM proofs ORDER BY rowid DESC LIMIT 4')
  }

  async function init(receive, fail) {
    if (!sdk) return {}
    await sdk.ready
    await sdk.sql.migrate([migration])
    active = true
    sdk.actions.register('proofs.list', async () => {
      const rows = await records()
      if (!rows.length) return {text:'No saved Scroll Stitch preview. Choose Keep preview after reviewing the image.'}
      let budget = thumbnail()?.totalURLBytes || 0
      const items = rows.map(({label,detail,content,thumb}) => {
        const item = {label,detail,content}
        if (thumb?.length <= budget && thumb.length * .75 <= (thumbnail()?.maxBytes || 0)) {
          item.thumbnail = thumb
          budget -= thumb.length
        }
        return item
      })
      return {items}
    })
    const clue = (await query('SELECT id, body FROM clues ORDER BY rowid DESC LIMIT 1'))[0]
    if (clue) receive(clue.id,clue.body)
    sdk.ui.onContextChange(c => context(c, receive, fail))
    await context(sdk.ui.getContext(),receive,fail)
    return Object.fromEntries((await query('SELECT key, value FROM pref')).map(x=>[x.key,x.value]))
  }

  function keepPref(key,value) {
    if (!active) return Promise.resolve()
    return execute('INSERT INTO pref(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',[key,value])
  }

  async function store({label,detail,content}, canvas) {
    if (!active) throw Error('Storage unavailable')
    const limits = thumbnail()
    const side = Math.min(760,limits?.maxSide || 256)
    const bytes = Math.min(28500,limits?.maxBytes || 4000)
    let thumb = ''
    for (let ratio = Math.min(1,side / Math.max(canvas.width,canvas.height)); ratio > .022; ratio *= .77) {
      const copy = document.createElement('canvas')
      copy.width = Math.max(1,Math.round(ratio*canvas.width))
      copy.height = Math.max(1,Math.round(ratio*canvas.height))
      copy.getContext('2d').drawImage(canvas,0,0,copy.width,copy.height)
      thumb = copy.toDataURL('image/webp', .85)
      if (/^data:image\/(png|webp);base64,/.test(thumb) && thumb.length*.75 <= bytes) break
      thumb = ''
    }
    if (!thumb) throw Error('Preview too large')
    const id = Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
    await sdk.sql.transaction([
      {sql:'INSERT INTO proofs(id,label,detail,content,thumb) VALUES(?,?,?,?,?)',params:[id,label,detail,content,thumb]},
      {sql:'DELETE FROM proofs WHERE rowid NOT IN (SELECT rowid FROM proofs ORDER BY rowid DESC LIMIT 4)'}
    ])
  }
  async function save(files) {
    if (!sdk && files.length === 1) {
      const a = document.createElement('a')
      a.href = files[0].dataUrl
      a.download = files[0].name
      a.click()
      return true
    }
    if (!can('media.export')) throw Error('Export unavailable')
    const result = await sdk.media.export(files.length===1 ? files[0] : {name:'Scroll-Stitch.zip',files})
    return result?.downloaded === true
  }
  window.StitchHost = {
    init, can, keepPref, store, save, records,
    live:()=>active, limits:thumbnail,
    forget:()=>active ? execute('DELETE FROM clues') : Promise.resolve(),
    remove:id=>execute('DELETE FROM proofs WHERE id=?',[id]),
    review:()=>sdk.ui.reviewContext(),
    find:image=>sdk.local.layout({image,readText:true})
  }
})()
