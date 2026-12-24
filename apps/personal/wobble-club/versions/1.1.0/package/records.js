(() => {
  'use strict'
  const host=window.cove
  const prefix='wobble-club.v1.'
  const limit=12
  const memory={issues:[],prefs:{},runners:[]}
  let offline=false, alertUser, queue=Promise.resolve()
  const supports=method => Boolean(host?.supports?.(method))
  const parse = s => s && JSON.parse(s)
  // Pose keys repeat hundreds of times per replay. Store their layouts once.
  // The archive still reads older issues containing plain arrays.
  function encode(issue) {
    if(!issue.clip?.length&&!issue.race?.length)return issue
    const {clip,race,...item}=issue
    const layouts=[],index=new Map()
    function pack(value) {
      if(value===null||typeof value!=='object')return value
      if(Array.isArray(value))return [-1,...value.map(pack)]
      const keys=Object.keys(value),id=keys.join('|')
      if(!index.has(id)){index.set(id,layouts.length);layouts.push(keys)}
      return [index.get(id),...keys.map(k=>pack(value[k]))]
    }
    return {...item,replay:{layouts,clip:pack(clip),race:pack(race)}}
  }
  function decode(item) {
    if(!item.replay)return item
    const {replay,...issue}=item
    function unpack(value) {
      if(!Array.isArray(value))return value
      const id=value[0]
      if(id===-1)return value.slice(1).map(unpack)
      return Object.fromEntries(replay.layouts[id].map((k,i)=>[k,unpack(value[i+1])]))
    }
    return {...issue,clip:unpack(replay.clip),race:unpack(replay.race)}
  }
  function fallback() {
    offline=true
    alertUser()
  }
  async function init(bg,notify) {
    alertUser=notify
    try {
      if(!host) {
        memory.prefs=parse(localStorage.getItem(prefix+'prefs'))||{}
        memory.issues=parse(localStorage.getItem(prefix+'issues'))||[]
        memory.runners=parse(localStorage.getItem(prefix+'runners'))||[]
      } else {
        await host.ready
        await host.sql.migrate([[
          {sql:'CREATE TABLE club (id INTEGER PRIMARY KEY, prefs TEXT NOT NULL)'},
          {sql:'CREATE TABLE issues (id INTEGER PRIMARY KEY, body TEXT NOT NULL)'}
        ],[
          {sql:'CREATE TABLE runners (id INTEGER PRIMARY KEY, body TEXT NOT NULL)'}
        ]])
        const rows=await host.sql.query('SELECT prefs FROM club WHERE id = 1')
        memory.prefs=parse(rows[0]?.prefs)||{}
        host.actions.register('meet.results',()=>review(bg))
        for(let offset=0;offset<limit;offset+=4) {
          const saved=await host.sql.query('SELECT id,body FROM runners ORDER BY id DESC LIMIT 4 OFFSET ?',[offset])
          for(const row of saved)memory.runners.push({id:row.id,athlete:parse(row.body)})
          if(saved.length<4)break
        }
      }
    } catch { fallback() }
    return memory.prefs
  }
  function save(settings) {
    memory.prefs=structuredClone(settings)
    const data=JSON.stringify(settings)
    queue=queue.then(async()=>{
      if(offline)return
      if(!host)localStorage.setItem(prefix+'prefs',data)
      else await host.sql.execute('INSERT INTO club(id,prefs) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET prefs=excluded.prefs',[data])
    }).catch(fallback)
    return queue
  }
  // Keep each sketch separate so a full shelf never exceeds the SQL message budget.
  function runners() {
    return structuredClone(memory.runners)
  }
  function keep(team) {
    const added=[]
    for(const athlete of team) {
      if(athlete.type!=='custom')continue
      const body=JSON.stringify(athlete)
      if(memory.runners.some(row=>JSON.stringify(row.athlete)===body))continue
      const id=(memory.runners[0]?.id||0)+1
      memory.runners.unshift({id,athlete:structuredClone(athlete)})
      added.push(body)
    }
    if(!added.length)return queue
    memory.runners.length=Math.min(memory.runners.length,limit)
    queue=queue.then(async()=>{
      if(offline)return
      if(!host)return localStorage.setItem(prefix+'runners',JSON.stringify(memory.runners))
      for(const body of added)await host.sql.execute('INSERT INTO runners(body) VALUES(?)',[body])
      await host.sql.execute('DELETE FROM runners WHERE id NOT IN (SELECT id FROM runners ORDER BY id DESC LIMIT ?)',[limit])
    }).catch(fallback)
    return queue
  }
  function forget(id) {
    const entry=memory.runners.find(row=>row.id===id)
    if(!entry)return queue
    memory.runners=memory.runners.filter(row=>row.id!==id)
    queue=queue.then(async()=>{
      if(offline)return
      if(!host)localStorage.setItem(prefix+'runners',JSON.stringify(memory.runners))
      else await host.sql.execute('DELETE FROM runners WHERE body=?',[JSON.stringify(entry.athlete)])
    }).catch(fallback)
    return queue
  }
  function edit(id,picks) {
    const current=memory.issues.find(item=>item.id===id)
    if(current)current.picks=[...picks]
    queue=queue.then(async()=>{
      if(offline)return
      if(!host)return localStorage.setItem(prefix+'issues',JSON.stringify(memory.issues))
      const [row]=await host.sql.query('SELECT body FROM issues WHERE id=?',[id])
      if(row)await host.sql.execute('UPDATE issues SET body=? WHERE id=?',[JSON.stringify({...parse(row.body),picks}),id])
    }).catch(fallback)
    return queue
  }
  async function add(issue) {
    await queue
    const item=encode(issue)
    if(host&&!offline) {
      try {
        const res=await host.sql.execute('INSERT INTO issues(body) VALUES(?)',[JSON.stringify(item)])
        issue.id=Number(res.lastInsertId)
        await host.sql.execute('DELETE FROM issues WHERE id <= ?', [issue.id-limit])
      } catch {fallback()}
    }
    issue.id ||= (memory.issues[0]?.id||0)+1
    item.id=issue.id
    memory.issues=[item,...memory.issues].slice(0,limit)
    if(!host&&!offline) {
      try {localStorage.setItem(prefix+'issues',JSON.stringify(memory.issues))}
      catch {fallback()}
    }
    return issue
  }
  async function recent(count=limit) {
    await queue
    if(!host||offline)return memory.issues.slice(0,count).map(decode)
    // Ask for one issue per query. Two detailed sketches plus poses can exceed
    // the response budget when bundled with other results.
    const rows=await host.sql.query('SELECT id FROM issues ORDER BY id DESC LIMIT ?',[count])
    const out=[]
    for(const {id} of rows) {
      const [row]=await host.sql.query('SELECT body FROM issues WHERE id=?',[id])
      if(row)out.push({...decode(parse(row.body)),id})
    }
    return out
  }
  async function review(bg) {
    const issues=await recent(4),limits=host.actions.thumbnailLimits
    const items=[]
    for(const issue of issues) {
      const item=Post.summary(issue)
      items.push(item)
      if(!limits?.maxBytes)continue
      try {
        const previews=limits.maxPreviews>=2
        const total=previews ? limits.totalPreviewURLBytes : limits.totalURLBytes
        const budget=Math.floor((total || 160*1024)/issues.length)
        const perImage=((previews?limits.maxPreviewBytes:0)||limits.maxBytes)*4/3
        const side=Math.min(previews ? 640 : 320, (previews?limits.maxPreviewSide:0)||limits.maxSide)
        const encode=(c,available=budget)=>{
          for(const quality of [.7,.54,.38]) {
            const url=c.toDataURL('image/webp',quality)
            if(url.startsWith('data:image/webp;') && url.length<=Math.min(perImage,available))return url
          }
          return ''
        }
        const image=encode(Post.print(issue,bg,{width:Math.floor(side*.75)}))
        if(!image) continue
        if(previews) {
          item.previews=[{label:'Front page',image,selected:true}]
          const frame=encode(Post.photo(issue,issue.frames[issue.picks[1]],bg,side),budget-image.length)
          if(frame)item.previews.push({label:'On the track',image:frame})
        } else item.thumbnail=image
      } catch { /* Text is always available, including on hosts without WebP encoding. */ }
    }
    return items.length ? {items} : {text:'No races completed yet.'}
  }
  async function download(page,id,name='Wobble-Post-'+id+'.png') {
    const dataUrl=page.toDataURL('image/png')
    if(host) {
      if(!supports('media.export'))return 'preview'
      const reply=await host.media.export({name,dataUrl})
      return reply?.downloaded?'sent':'cancel'
    }
    const a=Object.assign(document.createElement('a'),{download:name,href:dataUrl})
    a.click()
    return 'sent'
  }
  window.Records={init,save,add,recent,edit,keep,runners,forget,download,supports,host}
})()
