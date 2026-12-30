const Cases=(()=>{
  const sql=()=>cove.sql
  async function init(){
    await sql().migrate([[
      {sql:'CREATE TABLE options (k TEXT PRIMARY KEY, v TEXT NOT NULL)'},
      {sql:'CREATE TABLE sounds (id TEXT PRIMARY KEY, name TEXT, category INTEGER, size INTEGER)'},
      {sql:'CREATE TABLE chunks (id TEXT, part INTEGER, data TEXT NOT NULL, PRIMARY KEY (id,part))'},
      {sql:'CREATE TABLE cuts (id TEXT PRIMARY KEY, name TEXT, body TEXT NOT NULL, stamp INTEGER NOT NULL)'}
    ],[{sql:'CREATE TABLE deliveries (id TEXT PRIMARY KEY)'}],[{sql:"CREATE TABLE diner (id TEXT PRIMARY KEY, body TEXT NOT NULL, stamp INTEGER NOT NULL)"}]])
    const opts=await get('preferences')
    if(opts)return opts
    const old=await sql().query("SELECT k,v FROM options WHERE k IN ('lang','vol','reduce')")
    return Object.fromEntries(old.map(r=>[r.k,JSON.parse(r.v)]))
  }
  let pending=Promise.resolve()
  async function get(id){
    await pending
    const rows=await sql().query('SELECT body FROM diner WHERE id=?',[id])
    return rows[0]?JSON.parse(rows[0].body):null
  }
  function put(id,data){
    const body=JSON.stringify(data)
    const task=async()=>{
      if(!data)return sql().execute('DELETE FROM diner WHERE id=?',[id])
      await sql().execute('INSERT OR REPLACE INTO diner(id,body,stamp) VALUES (?,?,?)',[id,body,Date.now()])
      if(id.startsWith('case:'))await sql().execute("DELETE FROM diner WHERE id IN (SELECT id FROM diner WHERE id LIKE 'case:%' ORDER BY stamp DESC LIMIT -1 OFFSET 16)")
    }
    const result=pending.then(task)
    pending=result.catch(()=>{})
    return result
  }
  const valid=p=>!!p&&p.end==='escaped'&&p.events.length===3
  async function list(){
    await pending
    const rows=await sql().query("SELECT body FROM diner WHERE id LIKE 'case:%' ORDER BY stamp DESC LIMIT 16")
    const results=rows.map(row=>JSON.parse(row.body)).filter(r=>valid(Diner.unpack(r.film)))
    if(!results.length)results.push({film:Diner.pack(Diner.mystery(5340201,0)),source:'practice'})
    return results
  }
  function restore(item){
    try{const p=Diner.unpack(JSON.parse(item.content).film);return valid(p)?p:null}catch{return null}
  }
  const code=p=>String((p.seed%90000)+10000)
  async function review(w){
    const items=[]
    for(const r of await list()){
      const p=Diner.unpack(r.film)
      if(!valid(p))continue
      const label=w('trip'+p.scene)+' #'+code(p)+' · '+w(r.source)
      const detail=p.n+' '+w('cats')+' · '+(p.t/10).toFixed(1)+' s'
      const challenge=label+' · '+detail+'. '+w('inspect')+' '+p.goals.slice(0,2).map((x,i)=>w('s'+x,p)+' @ '+(p.events[i]/10).toFixed(1)+' s').join(' / ')+'. '+(p.rule?w('beatHand'):w('huntTag',Diner.witness(p)?p:null))
      const content=JSON.stringify({challenge,film:r.film})
      if(new TextEncoder().encode(JSON.stringify([...items,{label,detail,content}])).length>59500)break
      items.push({label,detail,content})
    }
    return {items}
  }
  return {init,get,put,list,restore,code,review,valid}
})()
const SFX=(()=>{
 let ctx,volume=.6
 const cache=new Map(),nodes=new Set()
 function wake(){
   if(!volume)return
   try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
 }
 function play(id,pitch=1,gain=.42){
   if(!volume||!ctx||document.hidden||!Foley[id])return
   if(!cache.has(id)){
     const b=Uint8Array.from(atob(Foley[id]),c=>c.charCodeAt(0))
     const audio=ctx.createBuffer(1,b.length/2,24000)
     audio.copyToChannel(Float32Array.from(new Int16Array(b.buffer),v=>v/32768),0)
     cache.set(id,audio)
   }
   const node=ctx.createBufferSource(),out=ctx.createGain()
   out.gain.value=gain*volume;node.playbackRate.value=pitch;node.buffer=cache.get(id)
   node.connect(out).connect(ctx.destination);nodes.add(node)
   node.onended=()=>{nodes.delete(node);node.disconnect();out.disconnect()}
   node.start()
 }
 function stop(){for(const n of nodes)n.stop();nodes.clear()}
 return {play,wake,stop,set:n=>{volume=n/100;if(!n)stop()}}
})()
