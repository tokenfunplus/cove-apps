// Classic saves use the original table so existing installations upgrade in place.
export const slots = ['classic', 'lanes', 'story'];
const storageKey = (slot) => 'vale.campaign.' + slot;
export async function readSlot(database, slot) {
  let data;
  if (database) {
    const rows =
      slot === 'classic'
        ? await database.query('SELECT data FROM campaign ORDER BY part')
        : await database.query('SELECT data FROM adventures WHERE slot=? ORDER BY part', [slot]);
    data = rows.map((row) => row.data).join('');
  } else if (!window.cove) data = localStorage.getItem(storageKey(slot));
  if (!data) return null;
  const saved = JSON.parse(data);
  if ((saved.mode ?? 'classic') !== slot || !saved.sides?.length || !saved.entities?.length) return null;
  return saved;
}
export async function writeSlot(database, slot, data, history = null) {
  if (!slots.includes(slot)) throw Error('Unknown save slot.');
  if (!database) {
    if (window.cove) throw Error('Storage unavailable.');
    localStorage.setItem(storageKey(slot), data);
    if (history) localStorage.setItem('vale.endings', history);
    return;
  }
  const old = slot === 'classic';
  const statements = old
    ? [{ sql: 'DELETE FROM campaign' }]
    : [{ sql: 'DELETE FROM adventures WHERE slot=?', params: [slot] }];
  for (let i = 0; i < data.length; i += 16000) {
    const params = [i / 16000, data.slice(i, i + 16000)];
    statements.push(
      old
        ? { sql: 'INSERT INTO campaign(part,data) VALUES(?,?)', params }
        : { sql: 'INSERT INTO adventures(slot,part,data) VALUES(?,?,?)', params: [slot, ...params] },
    );
  }
  if (history)
    statements.push({
      sql: 'INSERT OR REPLACE INTO preferences(key,value) VALUES(?,?)',
      params: ['endings', history],
    });
  await database.transaction(statements);
}
