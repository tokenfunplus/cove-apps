import {tr} from "./language.js"
import {sharedRecord} from "./missions.js"

export const steps = [[{
  sql: "CREATE TABLE missions (id TEXT PRIMARY KEY, title TEXT NOT NULL, theme INTEGER NOT NULL, date TEXT NOT NULL, time TEXT NOT NULL, zone TEXT NOT NULL, yearly INTEGER NOT NULL, later INTEGER NOT NULL, note TEXT NOT NULL, favorite INTEGER NOT NULL, archived INTEGER NOT NULL, updated INTEGER NOT NULL)"
}, {
  sql: "CREATE TABLE selection (slot INTEGER PRIMARY KEY, mission TEXT NOT NULL)"
}], [{
  sql: "ALTER TABLE missions ADD COLUMN revision TEXT NOT NULL DEFAULT ''"
}], [{
  sql: "CREATE TABLE plans (mission TEXT NOT NULL, cycle TEXT NOT NULL, items TEXT NOT NULL, memory TEXT NOT NULL, stamp INTEGER NOT NULL, revision TEXT NOT NULL, PRIMARY KEY (mission,cycle))"
}, {
  sql: "CREATE TABLE receipts (delivery TEXT PRIMARY KEY, outcome TEXT NOT NULL)"
}], [{
  sql: "CREATE TABLE landings (id TEXT PRIMARY KEY, mission TEXT NOT NULL, cycle TEXT NOT NULL, theme INTEGER NOT NULL, title TEXT NOT NULL, arrived INTEGER NOT NULL, total INTEGER NOT NULL, star INTEGER NOT NULL, UNIQUE(mission,cycle))"
}], [{
  sql: "CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)"
}]]

export function uid() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join("")
}

export async function list(sql) {
  const rows = []
  let key = ""
  while (true) {
    const batch = await sql.query("SELECT * FROM missions WHERE id > ? ORDER BY id LIMIT 24", [key])
    rows.push(...batch)
    if (batch.length < 24) return rows
    key = batch.at(-1).id
  }
}

export async function review(sql, {search = "", page = 1} = {}) {
  const rows = await sql.query(
    "SELECT title, theme, date, time, zone, yearly, later FROM missions WHERE instr(lower(title), lower(?)) > 0 ORDER BY updated DESC, id LIMIT 24 OFFSET ?",
    [search.trim(), (page - 1) * 24]
  )
  const now = Date.now()
  return rows.length ? {items:rows.map(row => sharedRecord(row, now))} :
    {text: tr("No saved missions on this page. Save an occasion in Liftoff or try another search.")}
}

export function selectMission(id) {
  return {sql: "INSERT INTO selection(slot,mission) VALUES(1,?) ON CONFLICT(slot) DO UPDATE SET mission=excluded.mission", params:[id]}
}

export async function save(sql, mission, activeId) {
  const {id, title, theme, date, time, zone, yearly, later, note, favorite, archived, updated} = mission
  const revision = uid()
  const values = [title, theme, date, time, zone, +!!yearly, +!!later, note, +!!favorite, +!!archived, Date.now(), revision, id]
  const write = updated
    ? {sql:"UPDATE missions SET title=?,theme=?,date=?,time=?,zone=?,yearly=?,later=?,note=?,favorite=?,archived=?,updated=?,revision=? WHERE id=? AND revision=?", params:[...values, mission.revision]}
    : {sql:"INSERT INTO missions(title,theme,date,time,zone,yearly,later,note,favorite,archived,updated,revision,id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)", params:values}
  // A stale editor must not redirect the dial when its conditional update fails.
  const operations = [write]
  if (!updated && mission.seed?.length && mission.seedCycle) operations.push({
    sql:"INSERT INTO plans(mission,cycle,items,memory,stamp,revision) VALUES(?,?,?,'',0,?)",
    params:[id,mission.seedCycle,JSON.stringify(mission.seed),uid()]
  })
  await sql.transaction([...operations, {
    sql: "INSERT INTO selection(slot,mission) SELECT 1,? WHERE EXISTS (SELECT 1 FROM missions WHERE id=? AND revision=?) ON CONFLICT(slot) DO UPDATE SET mission=excluded.mission",
    params: [activeId,id,revision]
  }])
  const [saved] = await sql.query("SELECT revision FROM missions WHERE id=?", [id])
  if (saved?.revision !== revision) throw new Error("conflict")
}

export async function readPlans(sql, mission) {
  const result = []
  let cursor = ""
  for (;;) {
    const page = await sql.query("SELECT cycle,items,memory,stamp,revision FROM plans WHERE mission=? AND cycle>? ORDER BY cycle LIMIT 6",[mission,cursor])
    result.push(...page.map(p => ({...p,items:JSON.parse(p.items)})))
    if (page.length < 6) return result.reverse()
    cursor = page.at(-1).cycle
  }
}

export async function writePlan(sql, mission, plan) {
  const revision = uid()
  const fields = [JSON.stringify(plan.items),plan.memory,plan.stamp,revision,mission,plan.cycle]
  const result = plan.revision ?
    await sql.execute("UPDATE plans SET items=?,memory=?,stamp=?,revision=? WHERE mission=? AND cycle=? AND revision=?",[...fields,plan.revision]) :
    await sql.execute("INSERT INTO plans(items,memory,stamp,revision,mission,cycle) VALUES(?,?,?,?,?,?) ON CONFLICT(mission,cycle) DO NOTHING",fields)
  if (!result.changes) throw new Error("conflict")
  return {...plan,revision}
}

export async function receipt(sql, key) {
  const [row] = await sql.query("SELECT outcome FROM receipts WHERE delivery=?", [key])
  return row?.outcome
}

// A delivery is either handled in its entirety or available to review again.
export async function importBatch(sql, entries, key) {
  if (entries.length > 32) throw new Error("batch size")
  const statements = []
  if (key) statements.push({sql:"INSERT INTO receipts(delivery,outcome) VALUES(?,?)",params:[key,entries.length ? "saved" : "dismissed"]})
  const now = Date.now()
  const ids = entries.map(() => uid())
  entries.forEach((m,i) => {
    statements.push({
      sql:"INSERT INTO missions(title,theme,date,time,zone,yearly,later,note,favorite,archived,updated,revision,id) VALUES(?,?,?,?,?,?,?,'',0,0,?,?,?)",
      params:[m.title,m.theme,m.date,m.time,m.zone,+!!m.yearly,+!!m.later,now-i,uid(),ids[i]]
    })
  })
  if (ids.length) statements.push(selectMission(ids[0]))
  if (statements.length) await sql.transaction(statements)
  return ids[0]
}

export async function planRows(sql) {
  const rows = []
  let last = 0
  for (;;) {
    const batch = await sql.query("SELECT rowid AS cursor,mission,cycle,items FROM plans WHERE rowid>? ORDER BY rowid LIMIT 6",[last])
    rows.push(...batch)
    if (batch.length<6) return rows
    last=batch.at(-1).cursor
  }
}
