'use strict';

const DayflowStore = (() => {
  const steps = [
  [
    {
      "sql": "CREATE TABLE commits(rev INTEGER PRIMARY KEY, operation TEXT NOT NULL UNIQUE, parent INTEGER NOT NULL CHECK(parent = rev - 1))",
      "params": []
    },
    {
      "sql": "CREATE TABLE entries(id TEXT PRIMARY KEY, day INTEGER, payload TEXT NOT NULL)",
      "params": []
    },
    {
      "sql": "CREATE INDEX entries_day ON entries(day,id)",
      "params": []
    }
  ],
  [
    {
      "sql": "CREATE TABLE schedule_slots(id TEXT PRIMARY KEY, slot TEXT NOT NULL)",
      "params": []
    }
  ],
  [
    {
      "sql": "CREATE TABLE history(rev INTEGER PRIMARY KEY, undo TEXT NOT NULL)",
      "params": []
    }
  ],
  [
    {
      "sql": "CREATE TABLE preferences(key TEXT PRIMARY KEY, value TEXT NOT NULL)",
      "params": []
    }
  ]
];
  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b=>b.toString(16).padStart(2,'0')).join('');
  const bytes = text => new TextEncoder().encode(text).length;
  const head = 'SELECT COALESCE(MAX(rev),0) AS revision FROM commits';

  // Keep unedited, generated occurrences virtual. A moved or cancelled instance
  // must retain its original occurrence key even when it changes calendar day.
  const isStored=t=>!t.virtual||!!(t.done||t.clock||t.exception||t.cancelled);
  function durable(rows) {
    return new Map(rows.filter(isStored)
      .map(t=>[t.id,JSON.stringify(t)]));
  }
  function slot(t){
    if(!t||t.start==null||t.done||t.busy)return null;
    const d=new Date(2026,11,16+t.day,12);
    const two=n=>String(n).padStart(2,'0');
    return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+'T'+two(Math.floor(t.start/60))+':'+two(t.start%60);
  }
  function prepare(before, after, base, operation=uid()) {
    const old=durable(before), next=durable(after), rev=base+1;
    const batch=[{
      sql:'INSERT INTO commits(rev,operation,parent) SELECT ?,?,COALESCE(MAX(rev),0) FROM commits',
      params:[rev,operation]
    }];
    for(const [id,payload] of next){
      if(old.get(id)===payload)continue;
      const t=JSON.parse(payload);
      batch.push({sql:'INSERT OR REPLACE INTO entries(id,day,payload) VALUES(?,?,?)',
        params:[id,t.day??null,payload]});
    }
    for(const id of old.keys())if(!next.has(id))batch.push({sql:'DELETE FROM entries WHERE id=?',params:[id]});
    const inverse=[];
    for(const id of new Set([...old.keys(),...next.keys()])){
      if(old.get(id)===next.get(id))continue;
      inverse.push([id,old.has(id)?JSON.parse(old.get(id)):null]);
      const prior=old.has(id)?slot(JSON.parse(old.get(id))):null;
      const value=next.has(id)?slot(JSON.parse(next.get(id))):null;
      if(prior===value)continue;
      batch.push(value?{sql:'INSERT OR REPLACE INTO schedule_slots(id,slot) VALUES(?,?)',params:[id,value]}:
        {sql:'DELETE FROM schedule_slots WHERE id=?',params:[id]});
    }
    if(inverse.length){
      batch.push({sql:'INSERT INTO history(rev,undo) VALUES(?,?)',params:[rev,JSON.stringify(inverse)]});
      batch.push({sql:'DELETE FROM history WHERE rev<=?',params:[rev-12]});
    }
    if(batch.length>64||bytes(JSON.stringify(batch))>196608)throw new RangeError('Change exceeds the batch limit');
    return {operation,rev,batch};
  }
  function connect(sql,useToken){
    const revision=async()=>Number((await sql.query(head,[]))[0].revision);
    const version=()=>useToken?sql.dataVersion():revision();
    async function load(day,cutoff=null){
      // Read the active fortnight first. Include older and future records in
      // bounded pages for missed work, recurring exceptions and dated capture.
      for(let attempt=0;attempt<3;attempt++){
        const token=await version(), rev=await revision(), rows=[];
        // Archive ordinary scheduled history, but always include pending notes,
        // series exceptions, active timers and linked blocks.
        const archive=cutoff==null?'':" AND (day IS NULL OR day>=? OR json_extract(payload,'$.start') IS NULL OR json_extract(payload,'$.series') IS NOT NULL OR json_extract(payload,'$.clock') IS NOT NULL OR json_extract(payload,'$.trip') IS NOT NULL)";
        for(const filter of ['day BETWEEN ? AND ?', 'day IS NULL OR day NOT BETWEEN ? AND ?']){
          let cursor='';
          for(;;){
            const params=[day-7,day+7,cursor];
            if(cutoff!=null)params.push(cutoff);
            const page=await sql.query('SELECT id,payload FROM entries WHERE ('+filter+') AND id>?'+archive+' ORDER BY id LIMIT 80',params);
            for(const item of page)rows.push(JSON.parse(item.payload));
            if(page.length<80)break;
            cursor=page.at(-1).id;
          }
        }
        if(await revision()===rev)return {rows,rev,token,cutoff};
      }
      throw new Error('Schedule is changing');
    }
    // The latest inverse identifies every changed key, including deletions.
    // If history is missing or changes during the read, use a coherent snapshot.
    async function update(day,rows,rev,next,cutoff=null){
      if(next===rev+1){
        const token=await version();
        const [entry]=await sql.query('SELECT undo FROM history WHERE rev=?',[next]);
        if(entry){
          const ids=JSON.parse(entry.undo).map(([id])=>id);
          const keep=new Map(rows.filter(isStored).map(t=>[t.id,t]));
          for(const id of ids)keep.delete(id);
          for(let i=0;i<ids.length;i+=24){
            const batch=ids.slice(i,i+24);
            const changed=await sql.query('SELECT payload FROM entries WHERE id IN ('+batch.map(()=>'?').join(',')+')',batch);
            for(const item of changed){const t=JSON.parse(item.payload);keep.set(t.id,t)}
          }
          if(await revision()===next)return {rows:Array.from(keep.values()),rev:next,token,cutoff};
        }
      }
      return load(day,cutoff);
    }
    async function previous(rows,rev){
      const [item]=await sql.query('SELECT undo FROM history WHERE rev=?',[rev]);
      if(!item)return null;
      const result=durable(rows);
      for(const [id,prior] of JSON.parse(item.undo)){
        if(prior===null)result.delete(id);
        else result.set(id,JSON.stringify(prior));
      }
      return Array.from(result.values(),value=>JSON.parse(value));
    }
    async function status(change){
      const [record]=await sql.query('SELECT operation FROM commits WHERE rev=?',[change.rev]);
      if(!record)return 'missing';
      return record.operation===change.operation?'saved':'conflict';
    }
    return {
      migrate:()=>sql.migrate(steps),version,revision,load,update,status,previous,
      preference:async key=>{
        const [item]=await sql.query('SELECT value FROM preferences WHERE key=?',[key]);
        return item?JSON.parse(item.value):null;
      },
      // A stale preference edit fails the NOT NULL constraint atomically.
      saveHours:(next,prior)=>sql.transaction([{
        sql:"INSERT INTO preferences(key,value) VALUES('hours',?) ON CONFLICT(key) DO UPDATE SET value=CASE WHEN value=? THEN excluded.value ELSE NULL END",
        params:[JSON.stringify(next),JSON.stringify(prior)]
      }]),
      remember:(key,value)=>sql.transaction([{sql:'INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)',params:[key,JSON.stringify(value)]}]),
      received:async operation=>(await sql.query('SELECT rev FROM commits WHERE operation=?',[operation])).length>0,
      save:change=>sql.transaction(change.batch)
    };
  }
  return {uid,steps,connect,prepare,slot,isStored};
})();
if(typeof module!=='undefined')module.exports=DayflowStore;
