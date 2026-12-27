import { tr } from './language.js';
import { fresh, itemFor } from './engine.js';

export const migrations = [[
  {sql:'CREATE TABLE machine (slot INTEGER PRIMARY KEY, revision INTEGER NOT NULL, token TEXT NOT NULL, value TEXT NOT NULL)'},
  {sql:"INSERT INTO machine VALUES (1, 0, '', '')"},
  {sql:'CREATE TABLE archive (seq INTEGER PRIMARY KEY, ticket_id INTEGER NOT NULL UNIQUE, day TEXT NOT NULL, ticket TEXT NOT NULL, note TEXT NOT NULL)'},
  {sql:'CREATE INDEX by_day ON archive(day)'}
],[
  {sql:'ALTER TABLE archive ADD COLUMN favorite INTEGER NOT NULL DEFAULT 0'},
  {sql:'CREATE TABLE deliveries (id TEXT PRIMARY KEY)'},
  {sql:'CREATE TABLE programs (id INTEGER PRIMARY KEY, name TEXT NOT NULL, bill TEXT NOT NULL)'}
],[
  {sql:'CREATE TABLE performances (ticket_id INTEGER PRIMARY KEY, day TEXT NOT NULL, name TEXT NOT NULL, performance TEXT NOT NULL)'}
]];

const unpack = row => ({ ...row, ticket: JSON.parse(row.ticket) });

export class Box {
  constructor(sql) {
    this.sql = sql;
  }
  async open() {
    const [row] = await this.sql.query('SELECT revision, token, value FROM machine WHERE slot = 1');
    this.revision = row.revision;
    return { value: row.value ? JSON.parse(row.value) : fresh(), token: row.token };
  }
  async commit(value, completed, {delivery,bill} = {}) {
    const token = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
    // A competing panel or phone may have changed the active ticket since it was shown.
    const statements = [{
      sql:'UPDATE machine SET revision = revision + 1, token = ?, value = ? WHERE slot = 1 AND revision = ?',
      params:[token, JSON.stringify(value), this.revision]
    }];
    // Only the last act writes the journal entry. An unrelated later change
    // to a closed game (for example a dial turn) must not duplicate it.
    if (value.mode==='show' && value.run?.closed && value.show?.id) {
      const {show,run}=value;
      statements.push({
        sql:'INSERT OR IGNORE INTO performances(ticket_id, day, name, performance) SELECT ?, ?, ?, ? FROM machine WHERE slot = 1 AND token = ?',
        params:[show.id,show.day,run.bill.name,JSON.stringify(run),token]
      });
    }
    if (completed) statements.push({
      sql:"INSERT INTO archive(ticket_id, day, ticket, note) SELECT ?, ?, ?, '' FROM machine WHERE slot = 1 AND token = ?",
      params:[completed.id, completed.day, JSON.stringify(completed), token]
    });
    // The receipt, program and pool change commit together. A repeated ID rolls back the entire transaction.
    if (delivery) statements.push({
      sql:'INSERT INTO deliveries(id) SELECT ? FROM machine WHERE slot = 1 AND token = ?',
      params:[delivery,token]
    });
    if (bill) statements.push({
      sql:'INSERT INTO programs(name,bill) SELECT ?, ? FROM machine WHERE slot = 1 AND token = ?',
      params:[bill.name,JSON.stringify(bill),token]
    });
    await this.sql.transaction(statements);
    const saved = await this.open();
    if (saved.token !== token) throw Error(tr('Another window changed the machine. Check the latest ticket and try again.'));
    return saved.value;
  }
  async journal(before=Number.MAX_SAFE_INTEGER) {
    return this.sql.query('SELECT ticket_id, day, name FROM performances WHERE ticket_id < ? ORDER BY ticket_id DESC LIMIT 20',[before]);
  }
  async performance(id) {
    const [row]=await this.sql.query('SELECT performance FROM performances WHERE ticket_id = ?',[id]);
    return JSON.parse(row.performance);
  }
  async favorites(page) {
    const [{total}]=await this.sql.query('SELECT COUNT(*) AS total FROM archive WHERE favorite=1');
    const index=Math.max(0,Math.min(page,Math.ceil(total/6)-1));
    const rows=await this.sql.query('SELECT seq, ticket, note, favorite FROM archive WHERE favorite=1 ORDER BY seq DESC LIMIT 6 OFFSET ?',[index*6]);
    return {index,total,rows:rows.map(unpack)};
  }
  async delivered(id) {
    return (await this.sql.query('SELECT id FROM deliveries WHERE id = ?', [id])).length>0;
  }
  async programs(before = Number.MAX_SAFE_INTEGER) {
    return this.sql.query('SELECT id, name FROM programs WHERE id < ? ORDER BY id DESC LIMIT 20',[before]);
  }
  async program(id) {
    const [row] = await this.sql.query('SELECT bill FROM programs WHERE id = ?', [id]);
    return JSON.parse(row.bill);
  }
  async removeProgram(id,bill) {
    const {changes} = await this.sql.execute('DELETE FROM programs WHERE id = ? AND bill = ?', [id,JSON.stringify(bill)]);
    if (!changes) throw Error(tr('Reopen My shows to refresh the program list.'));
  }
  async star(row) {
    const favorite = row.favorite ? 0 : 1;
    const {changes} = await this.sql.execute('UPDATE archive SET favorite = ? WHERE seq = ? AND favorite = ?', [favorite,row.seq,row.favorite]);
    if (!changes) throw Error(tr('Reopen the ticket to refresh your favorites.'));
    row.favorite = favorite;
  }
  async result(id) {
    const [row] = await this.sql.query('SELECT seq, ticket, note, favorite FROM archive WHERE ticket_id = ?', [id]);
    return row && unpack(row);
  }
  async reflect({ seq, note }, text) {
    const {changes} = await this.sql.execute('UPDATE archive SET note = ? WHERE seq = ? AND note = ?', [text, seq, note]);
    if (!changes) throw Error(tr('This note changed elsewhere. Reopen the ticket to see the latest note.'));
  }
  async spread(starred,day,page) {
    const filter=' FROM archive WHERE favorite>=? AND (?=\'\' OR day=?)';
    const params=[Number(starred),day,day];
    const [{total}]=await this.sql.query('SELECT COUNT(*) AS total'+filter,params);
    const index=Math.max(0,Math.min(page,Math.ceil(total/4)-1));
    const rows=await this.sql.query('SELECT seq, ticket, note, favorite'+filter+' ORDER BY seq DESC LIMIT 4 OFFSET ?',[...params,index*4]);
    return {index,total,rows:rows.map(unpack)};
  }
  async history(before = Number.MAX_SAFE_INTEGER, starred = false) {
    return (await this.sql.query('SELECT seq, ticket, note, favorite FROM archive WHERE seq < ? AND favorite >= ? ORDER BY seq DESC LIMIT 20', [before,Number(starred)])).map(unpack);
  }
  async summary(start, end) {
    const [{total}] = await this.sql.query('SELECT COUNT(*) AS total FROM archive');
    const days = await this.sql.query('SELECT day, COUNT(*) AS count FROM archive WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day', [start,end]);
    return {total, days};
  }
  async review() {
    const items = [];
    const encoder = new TextEncoder();
    for (const row of await this.history()) {
      const item = itemFor(row.ticket, row.note);
      if (encoder.encode(JSON.stringify([...items,item])).length > 60000) break;
      items.push(item);
    }
    return items.length ? {items} : {text:tr('No completed tickets yet.')};
  }
}
