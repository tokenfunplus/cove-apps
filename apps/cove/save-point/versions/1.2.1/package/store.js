import {boardLimit} from './journey.js'
import {nameKey, safeLink, reviewItems, terms, valid, rules} from './core.js'

const statement=(sql,...params)=>({sql,params})
export const migrations=[[
  {sql:'CREATE TABLE projects (id TEXT PRIMARY KEY, name TEXT NOT NULL, slug TEXT NOT NULL UNIQUE, ver INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0)'},
  {sql:'CREATE TABLE points (id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES projects(id), ver INTEGER NOT NULL, stamp INTEGER NOT NULL, step TEXT NOT NULL, note TEXT NOT NULL, link TEXT NOT NULL, UNIQUE(project,ver))'},
  {sql:'CREATE TABLE clippings (id TEXT PRIMARY KEY, stamp INTEGER NOT NULL, body TEXT NOT NULL, link TEXT NOT NULL)'},
  {sql:'CREATE TABLE options (name TEXT PRIMARY KEY, value TEXT NOT NULL)'}
],[
  {sql:'ALTER TABLE points ADD COLUMN caption TEXT'}
],[
  {sql:"ALTER TABLE projects ADD COLUMN board_rev TEXT NOT NULL DEFAULT ''"},
  {sql:'ALTER TABLE projects ADD COLUMN board_stamp INTEGER NOT NULL DEFAULT 0'},
  {sql:'CREATE TABLE quests (project TEXT NOT NULL REFERENCES projects(id), pos INTEGER NOT NULL, task TEXT NOT NULL, done INTEGER NOT NULL, PRIMARY KEY(project,pos))'},
  {sql:'CREATE INDEX quest_done ON quests(done)'},
  {sql:'CREATE INDEX point_stamp ON points(stamp)'},
  {sql:'CREATE TABLE focus_log (id TEXT PRIMARY KEY, ended INTEGER NOT NULL, seconds INTEGER NOT NULL, project TEXT NOT NULL)'},
  {sql:'CREATE TABLE focus_clock (slot INTEGER PRIMARY KEY, state TEXT NOT NULL)'}
]]
const head='SELECT p.id,p.name,p.ver,p.archived,c.stamp,c.step,c.note,c.link FROM projects p JOIN points c ON p.id=c.project AND p.ver=c.ver'
// A board can own a slot before its first checkpoint. Context and search
// continue to read only real, explicitly saved checkpoints.
const projectHead="SELECT p.id,p.name,p.ver,p.archived,max(p.board_stamp,coalesce(c.stamp,0)) AS activity,coalesce(c.stamp,0) AS stamp,coalesce(c.step,'') AS step,coalesce(c.note,'') AS note,coalesce(c.link,'') AS link FROM projects p LEFT JOIN points c ON p.id=c.project AND p.ver=c.ver"
export function store(sql) {
  return {
    init:()=>sql.migrate(migrations),
    async language(){
      return (await sql.query("SELECT value FROM options WHERE name='lang'"))[0]?.value==='zh'
    },
    setLanguage:zh=>sql.execute("INSERT INTO options(name,value) VALUES('lang',?) ON CONFLICT(name) DO UPDATE SET value=excluded.value",[zh?'zh':'en']),
    recent:()=>sql.query(projectHead+' WHERE p.archived=0 ORDER BY activity DESC,c.rowid DESC LIMIT 1'),
    async slots(){
      const rows=[]
      for(let page=0; ;page++){
        const batch=await sql.query('SELECT p.id,p.name,p.ver,p.archived,max(p.board_stamp,coalesce(c.stamp,0)) AS stamp,(SELECT count(*) FROM quests WHERE project=p.id) AS total,(SELECT count(*) FROM quests WHERE project=p.id AND done>0) AS completed FROM projects p LEFT JOIN points c ON c.project=p.id AND c.ver=p.ver ORDER BY stamp DESC,c.rowid DESC,p.id LIMIT 100 OFFSET ?',[page*100])
        rows.push(...batch)
        if(batch.length<100) return rows
      }
    },
    async current(id) {
      return (await sql.query(projectHead+' WHERE p.id=?',[id]))[0]
    },
    async board(id){
      if(!id)return {rev:'',tasks:[]}
      const rows=await sql.query('SELECT p.board_rev AS rev,q.task,q.done FROM projects p LEFT JOIN quests q ON p.id=q.project WHERE p.id=? AND p.archived=0 ORDER BY q.pos',[id])
      if(!rows.length)return null
      return {rev:rows[0].rev,tasks:rows.filter(r=>r.task!=null).map(({task,done})=>({task,done}))}
    },
    async saveBoard(point,rev,tasks,{id,stamp}){
      if(tasks.length>boardLimit||tasks.some(x=>!valid(x.task,rules.step)||!Number.isSafeInteger(x.done)||x.done<0))throw RangeError('Invalid task list')
      const project=point.id||id
      const batch=[]
      if(!point.id)batch.push(statement('INSERT INTO projects(id,name,slug,ver) VALUES(?,?,?,0)',project,point.name,nameKey(point.name)))
      // Guard every replacement against stale boards, project edits and archives.
      batch.push(
        statement('UPDATE projects SET board_rev=?,board_stamp=? WHERE id=? AND archived=0 AND ver=? AND board_rev=?',id,stamp,project,point.ver,rev),
        statement('DELETE FROM quests WHERE project=? AND EXISTS(SELECT 1 FROM projects WHERE id=? AND board_rev=?)',project,project,id),
        ...tasks.map(({task,done},pos)=>statement('INSERT INTO quests(project,pos,task,done) SELECT id,?,?,? FROM projects WHERE id=? AND board_rev=?',pos,task,done,project,id))
      )
      const committed=async()=>(await sql.query('SELECT id FROM projects WHERE id=? AND board_rev=?',[project,id])).length>0
      try{await sql.transaction(batch)}catch(error){
        if(!await committed())throw error
        return project
      }
      return await committed()?project:null
    },
    async recap({start,end}){
      const dates=[start,end]
      const [[counts],tasks,steps]=await Promise.all([
        sql.query('SELECT count(*) AS sessions,coalesce(sum(seconds),0) AS seconds,(SELECT count(*) FROM quests WHERE done>=? AND done<? AND done>0) AS completed,(SELECT count(*) FROM points WHERE stamp>=? AND stamp<?) AS checkpoints FROM focus_log WHERE ended>=? AND ended<?',[...dates,...dates,...dates]),
        sql.query('SELECT p.name,q.task AS body,q.done AS stamp FROM quests q JOIN projects p ON p.id=q.project WHERE q.done>=? AND q.done<? AND q.done>0 ORDER BY q.done DESC,q.rowid DESC LIMIT 8',dates),
        sql.query('SELECT coalesce(c.caption,p.name) AS name,c.step AS body,c.stamp FROM points c JOIN projects p ON p.id=c.project WHERE c.stamp>=? AND c.stamp<? ORDER BY c.stamp DESC,c.rowid DESC LIMIT 8',dates)
      ])
      return {...counts,tasks,steps}
    },
    history:(id,before=Number.MAX_SAFE_INTEGER)=>sql.query('SELECT p.id,p.name,c.ver,c.stamp,c.step,c.note,c.link FROM points c JOIN projects p ON c.project=p.id WHERE c.project=? AND c.ver<? ORDER BY c.ver DESC LIMIT 10',[id,before]),
    // Current project names stay searchable after renames. For checkpoints
    // saved before 1.1, the historical name was never stored.
    async search(text,filter='all',before=Number.MAX_SAFE_INTEGER) {
      const clauses=['c.rowid<?'],args=[before]
      if(filter==='latest')clauses.push('p.archived=0 AND c.ver=p.ver')
      if(filter==='older')clauses.push('c.ver<p.ver')
      if(filter==='finished')clauses.push('p.archived=1')
      for(const word of terms(text)){
        clauses.push("instr(lower(p.name||char(10)||coalesce(c.caption,'')||char(10)||c.step||char(10)||c.note||char(10)||c.link),lower(?))>0")
        args.push(word)
      }
      const query='SELECT c.rowid AS cursor,p.id,p.name,p.archived,p.ver AS latest,c.ver,c.caption,c.stamp,c.step,c.note,c.link FROM points c JOIN projects p ON p.id=c.project WHERE '+clauses.join(' AND ')+' ORDER BY c.rowid DESC LIMIT 11'
      const rows=await sql.query(query,args)
      return {rows:rows.slice(0,10),more:rows.length>10}
    },
    async save(row,request,clipId){
      const {id,stamp}=request
      const project=row.id||id
      const statements=[],version=row.ver+1
      if(!row.id) statements.push(statement('INSERT INTO projects(id,name,slug,ver) VALUES(?,?,?,0)',project,row.name,nameKey(row.name)))
      // The guarded insert runs first. A stale editor must not advance the head,
      // rename a project or consume its browser excerpt.
      statements.push(
        statement('INSERT INTO points(id,project,ver,stamp,step,note,link,caption) SELECT ?,id,ver+1,?,?,?,?,? FROM projects WHERE id=? AND ver=? AND archived=0',id,stamp,row.step,row.note,row.link,row.name,project,row.ver),
        statement('UPDATE projects SET ver=?,name=?,slug=? WHERE id=? AND ver=? AND EXISTS(SELECT 1 FROM points WHERE id=?)',version,row.name,nameKey(row.name),project,row.ver,id)
      )
      if(clipId) statements.push(statement("UPDATE clippings SET body='',link='' WHERE id=? AND EXISTS(SELECT 1 FROM points WHERE id=?)",clipId,id))
      try {
        await sql.transaction(statements)
      } catch (error) {
        // Check a lost acknowledgment against the original write identity.
        if(!(await sql.query('SELECT id FROM points WHERE id=?',[id])).length) throw error
      }
      const [ok]=await sql.query('SELECT id FROM points WHERE id=?',[id])
      return ok ? { ...row, id:project, ver:version, stamp, archived:0 } : null
    },
    async archive(row,value) {
      await sql.execute('UPDATE projects SET archived=? WHERE id=? AND ver=?',[Number(value),row.id,row.ver])
      const current=await this.current(row.id)
      return current && current.ver===row.ver && !!current.archived===value
    },
    async remove(row) {
      const [clock]=await sql.query('SELECT state FROM focus_clock WHERE slot=1')
      let related=false
      try{related=clock&&JSON.parse(clock.state)?.project===row.id}catch{}
      await sql.transaction([
        ...(related?[statement('DELETE FROM focus_clock WHERE slot=1 AND state=? AND EXISTS(SELECT 1 FROM projects WHERE id=? AND archived=1 AND ver=?)',clock.state,row.id,row.ver)]:[]),
        statement('DELETE FROM focus_log WHERE project=? AND EXISTS(SELECT 1 FROM projects WHERE id=? AND archived=1 AND ver=?)',row.id,row.id,row.ver),
        statement('DELETE FROM quests WHERE project=? AND EXISTS(SELECT 1 FROM projects WHERE id=? AND archived=1 AND ver=?)',row.id,row.id,row.ver),
        statement('DELETE FROM points WHERE project=? AND EXISTS(SELECT 1 FROM projects WHERE id=? AND archived=1 AND ver=?)',row.id,row.id,row.ver),
        statement('DELETE FROM projects WHERE id=? AND archived=1 AND ver=?',row.id,row.ver)
      ])
      return !(await this.current(row.id))
    },
    capture:input=>sql.execute('INSERT INTO clippings(id,stamp,body,link) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING',[input.id,Date.now(),input.text,safeLink(typeof input.url==='string'?input.url:'')||'']),
    count:async()=>Number((await sql.query("SELECT count(*) AS n FROM clippings WHERE body<>''"))[0].n),
    discard:id=>sql.execute("UPDATE clippings SET body='',link='' WHERE id=?",[id]),
    clips:()=>sql.query("SELECT id,stamp,substr(body,1,75) AS title FROM clippings WHERE body<>'' ORDER BY stamp DESC,rowid DESC LIMIT 60"),
    async clip(id){return (await sql.query("SELECT id,stamp,body,link FROM clippings WHERE body<>'' AND id=?",[id]))[0]},
    async context(){
      return reviewItems(await sql.query(head+' WHERE p.archived=0 ORDER BY c.stamp DESC,c.rowid DESC LIMIT 12'),await this.language())
    },
    async summary(){
      const n=Number((await sql.query('SELECT count(*) AS n FROM projects WHERE archived=0'))[0].n)
      return {text:await this.language()?n+' 个进行中的项目':n+' active project'+(n===1?'':'s')}
    }
  }
}
