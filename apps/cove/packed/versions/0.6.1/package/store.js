import {t,languages} from "./lang.js";
import {count, validKit, snapshot, MAX_TRIPS} from "./kit.js";

// Startup is also distributed as cove-startup.json for first use on a phone.
export const steps = [[
  {sql: "CREATE TABLE kits(id TEXT PRIMARY KEY, name TEXT NOT NULL, items TEXT NOT NULL, packed INTEGER NOT NULL, total INTEGER NOT NULL, rev INTEGER NOT NULL, touched INTEGER NOT NULL)"},
  {sql: "INSERT INTO kits(id,name,items,packed,total,rev,touched) VALUES (?,?,?,?,?,?,?)",
    params: ["kyoto", "Kyoto", JSON.stringify([
      {name:"Suitcase",art:"case",qty:1,done:1}, {name:"Camera",art:"camera",qty:1,done:1},
      {name:"Passport",art:"passport",qty:1,done:1}, {name:"Headphones",art:"phones",qty:1,done:1},
      {name:"Sunglasses",art:"shades",qty:1,done:1}, {name:"Charger",art:"charger",qty:1,done:0}
    ]), 5, 6, 1, 0]}
], [
  {sql: "ALTER TABLE kits ADD COLUMN plan TEXT NOT NULL DEFAULT '{}'"},
  {sql: "CREATE TABLE deliveries(id TEXT PRIMARY KEY, decision TEXT NOT NULL)"}
], [
  {sql:"CREATE TABLE preferences(id INTEGER PRIMARY KEY, language TEXT NOT NULL)"},
  {sql:"INSERT INTO preferences(id,language) VALUES (1,'en')"}
]];

export function editable(ctx) {
  return !ctx.readOnly && (!ctx.phone || (ctx.connected === true && ctx.phoneCanEdit === true));
}
function fromRow(row) {
  if (!row) return null;
  const {id, name, items, rev} = row;
  const kit = {id, name, items: JSON.parse(items), rev, plan:JSON.parse(row.plan || "{}")};
  if (!validKit(kit)) throw new Error("Invalid kit.");
  return kit;
}
export function storage(host) {
  const {sql} = host;
  // Rank trips in the write itself, even when two panels save in the same millisecond.
  const nextTouch = "(SELECT COALESCE(MAX(touched),0)+1 FROM kits)";
  function checkWrite() {
    if (!editable(host.ui.getContext())) throw new Error("Read only.");
  }
  function list() {
    return sql.query("SELECT id,name,packed,total FROM kits ORDER BY touched DESC,id LIMIT 40");
  }
  async function get(id) {
    return fromRow((await sql.query("SELECT id,name,items,rev,plan FROM kits WHERE id=?", [id]))[0]);
  }
  async function save(kit, deliveryId) {
    checkWrite();
    if (!validKit(kit)) throw new Error("Invalid kit.");
    const {packed,total} = count(kit.items);
    const data = [kit.name, JSON.stringify(kit.items), packed, total, JSON.stringify(kit.plan || {}), kit.id];
    const create = kit.rev === 0;
    const write = create
      ? {sql:`INSERT INTO kits(name,items,packed,total,plan,touched,id,rev) SELECT ?,?,?,?,?,${nextTouch},?,1 WHERE (SELECT COUNT(*) FROM kits) < ?`,
          params:[...data,MAX_TRIPS]}
      : {sql:`UPDATE kits SET name=?,items=?,packed=?,total=?,plan=?,touched=${nextTouch},rev=rev+1 WHERE id=? AND rev=?`,
          params:[...data,kit.rev]};
    if (deliveryId) {
      // The UNIQUE key blocks replay. NOT NULL aborts the batch on a stale kit.
      const guard = create
        ? {sql:"INSERT INTO deliveries(id,decision) VALUES (?,(SELECT 'saved' WHERE (SELECT COUNT(*) FROM kits) < ?))",params:[deliveryId,MAX_TRIPS]}
        : {sql:"INSERT INTO deliveries(id,decision) VALUES (?,(SELECT 'saved' FROM kits WHERE id=? AND rev=?))",params:[deliveryId,kit.id,kit.rev]};
      await sql.transaction([guard,write]);
    } else {
      const result = await sql.execute(write.sql,write.params);
      if (result.changes !== 1) throw new Error("Kit changed.");
    }
    return {...kit, rev: kit.rev + 1};
  }
  async function decision(id) {
    return (await sql.query("SELECT decision FROM deliveries WHERE id=?", [id]))[0]?.decision;
  }
  async function dismiss(id) {
    checkWrite();
    await sql.execute("INSERT INTO deliveries(id,decision) VALUES (?,'dismissed') ON CONFLICT(id) DO NOTHING", [id]);
  }
  async function remember(id) {
    checkWrite();
    await sql.execute(`UPDATE kits SET touched=${nextTouch} WHERE id=?`, [id]);
  }
  async function remove(kit) {
    checkWrite();
    if (host.ui.getContext().phone) throw new Error("Remove trips on the Mac.");
    const result = await sql.execute("DELETE FROM kits WHERE id=? AND rev=? AND (SELECT COUNT(*) FROM kits)>1", [kit.id, kit.rev]);
    if (result.changes !== 1) throw new Error("Kit changed.");
  }
  async function review() {
    const items = [], encoder = new TextEncoder();
    const rows = await sql.query("SELECT id FROM kits WHERE total>0 ORDER BY touched DESC,id LIMIT 8");
    for (const row of rows) {
      const saved = await get(row.id);
      if (!saved?.items.length) continue;
      const item = snapshot(saved);
      if (encoder.encode(JSON.stringify({items:[...items,item]})).length > 60000) break;
      items.push(item);
    }
    return {items};
  }
  async function language(){
    return (await sql.query("SELECT language FROM preferences WHERE id=1"))[0]?.language ?? "en";
  }
  function setLanguage(code){
    checkWrite();
    return sql.execute("UPDATE preferences SET language=? WHERE id=1",[Object.hasOwn(languages,code)?code:"en"]);
  }
  async function resume(){
    const row=(await list())[0];
    if (!row) return {text:t("Your kit is empty.")};
    return {text:t(row.packed+" of "+row.total+" packed")};
  }
  return {list, get, save, remember, remove, review, decision, dismiss, language, setLanguage, resume};
}
