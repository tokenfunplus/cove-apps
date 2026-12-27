import {t,languages} from './locale.js';
import {finished,validSheet,parseSheet} from './herbarium.js';
import {taskOf} from './walks.js';
import {asItem, localDay, validDay, moodOf} from './calendar.js';
import {details,decode,subjects} from './journal.js';

export const migrations = [
  [{sql: 'CREATE TABLE panes(day TEXT PRIMARY KEY NOT NULL, mood TEXT NOT NULL, note TEXT NOT NULL, revision TEXT NOT NULL)'}],
  [
    {sql: "ALTER TABLE panes ADD COLUMN detail TEXT NOT NULL DEFAULT '{}'"},
    {sql: "ALTER TABLE panes ADD COLUMN walk TEXT NOT NULL DEFAULT ''"},
    {sql: "CREATE TABLE windows(month TEXT PRIMARY KEY NOT NULL, scene TEXT NOT NULL)"},
    {sql: "CREATE TABLE passages(id TEXT PRIMARY KEY NOT NULL, domain TEXT NOT NULL, body TEXT NOT NULL, added TEXT NOT NULL)"}
  ],
  [{sql:"CREATE TABLE prints(id TEXT PRIMARY KEY NOT NULL, created TEXT NOT NULL, study INTEGER NOT NULL, completed INTEGER NOT NULL, body TEXT NOT NULL)"},
   {sql:"CREATE TABLE workbench(slot INTEGER PRIMARY KEY NOT NULL, revision TEXT NOT NULL, body TEXT NOT NULL)"}],
  [{sql:"CREATE TABLE preferences(slot INTEGER PRIMARY KEY NOT NULL, language TEXT NOT NULL)"}]
];
export const noteLimit = 1200;
export function journalExcerpt(note, excerpt) {
  const text = [note,excerpt.trim()].filter(Boolean).join('\n');
  return {text, fits:!!excerpt.trim() && text.length<=noteLimit};
}
const known = rows => rows.filter(row => validDay(row.day) && moodOf(row.mood));
export function makeStore(sql) {
  return {
    start: () => sql.migrate(migrations),
    async language() {
      const [row]=await sql.query('SELECT language FROM preferences WHERE slot = 1',[]);
      return languages.includes(row?.language)?row.language:'en';
    },
    async rememberLanguage(language) {
      if(!languages.includes(language))throw new Error('Unsupported language');
      await sql.execute('INSERT INTO preferences(slot,language) VALUES(1,?) ON CONFLICT(slot) DO UPDATE SET language=excluded.language',[language]);
    },
    async workbench() {
      const [row]=await sql.query('SELECT revision, body FROM workbench WHERE slot = 1',[]);
      if(!row)return {};
      const sheet=JSON.parse(row.body);
      if(!validSheet(sheet,true))throw new Error('Cannot open this workbench');
      return {revision:row.revision,sheet};
    },
    async sketch(sheet,revision) {
      if(!validSheet(sheet,true))throw new Error('Invalid workbench');
      const next=crypto.randomUUID();
      const body=JSON.stringify(sheet);
      const result=revision
        ? await sql.execute('UPDATE workbench SET revision = ?,body = ? WHERE slot = 1 AND revision = ?',[next,body,revision])
        : await sql.execute('INSERT INTO workbench(slot,revision,body) VALUES(1,?,?) ON CONFLICT(slot) DO NOTHING',[next,body]);
      return result.changes===1?next:null;
    },
    async gallery(year) {
      return sql.query('SELECT month, scene FROM windows WHERE month BETWEEN ? AND ? ORDER BY month LIMIT 12',[year+'-01',year+'-12']);
    },
    async prints(offset = 0) {
      const rows=await sql.query('SELECT id, body FROM prints ORDER BY created DESC, id DESC LIMIT 7 OFFSET ?',[offset]);
      return {items:rows.slice(0,6).map(parseSheet).filter(Boolean),more:rows.length>6};
    },
    async collected() {
      const rows=await sql.query('SELECT DISTINCT study FROM prints WHERE completed = 1 LIMIT 12');
      return new Set(rows.map(r=>r.study));
    },
    async keep(id,sheet) {
      if(!validSheet(sheet)) throw new Error('Invalid composition');
      const body=JSON.stringify(sheet);
      const result=await sql.execute('INSERT INTO prints(id,created,study,completed,body) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING',
        [id,new Date().toISOString(),sheet.study,finished(sheet)?1:0,body]);
      if(!result.changes) {
        const prior=await sql.query('SELECT body FROM prints WHERE id = ?',[id]);
        if(prior[0]?.body!==body) throw new Error('Conflicting print');
      }
    },
    async discardPrint(id) {
      await sql.execute('DELETE FROM prints WHERE id = ?',[id]);
    },
    async month(key) {
      const rows = await sql.query('SELECT day, mood, note, detail, revision, walk FROM panes WHERE day BETWEEN ? AND ? ORDER BY day LIMIT 31', [key + '-01', key + '-31']);
      return known(rows).map(decode);
    },
    async year(year) {
      const rows = await sql.query("SELECT day, mood, detail, length(note) > 0 AS written FROM panes WHERE day BETWEEN ? AND ? ORDER BY day LIMIT 366", [year + '-01-01',year + '-12-31']);
      return known(rows).map(row=>({day:row.day, mood:row.mood, hasNote:!!row.written, ...details(row.mood,decode(row))}));
    },
    async find({text='', mood='', star=false, tag='', before='9999-12-31'}) {
      const conditions = ['day < ?'];
      const params = [before];
      if (text.trim()) {
        conditions.push('instr(lower(note),lower(?)) > 0');
        params.push(text.trim().slice(0,120));
      }
      if (moodOf(mood)) { conditions.push('mood = ?'); params.push(mood); }
      if (star) { conditions.push('instr(detail, ?) > 0'); params.push('"star":true'); }
      if (subjects.includes(tag)) { conditions.push('instr(detail, ?) > 0'); params.push(JSON.stringify(tag)); }
      const rows = await sql.query('SELECT day, mood, note, detail, revision, walk FROM panes WHERE ' + conditions.join(' AND ') + ' ORDER BY day DESC LIMIT 21',params);
      return {rows:known(rows.slice(0,20)).map(decode), more:rows.length > 20};
    },
    async scene(month) {
      const result = await sql.query('SELECT scene FROM windows WHERE month = ?', [month]);
      return result[0]?.scene || 'window';
    },
    async chooseScene(month, scene) {
      await sql.execute('INSERT INTO windows(month, scene) VALUES(?, ?) ON CONFLICT(month) DO UPDATE SET scene = excluded.scene',[month,scene]);
    },
    async walks() {
      return sql.query("SELECT walk, max(day) AS day FROM panes WHERE walk <> '' GROUP BY walk LIMIT 28");
    },
    async capture({id,domain,text}) {
      if (!id || typeof text !== 'string' || text.length > 12000 || typeof domain !== 'string' || domain.length>255) throw new Error('Invalid passage');
      const result = await sql.execute(
        'INSERT INTO passages(id,domain,body,added) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING',
        [id,text ? domain : '',text,new Date().toISOString()]);
      return result.changes === 1;
    },
    async handled(id) {
      return (await sql.query('SELECT id FROM passages WHERE id = ?', [id])).length > 0;
    },
    // Keep only the delivery ID after removal, so a resent passage stays removed.
    async forget(id) {
      await sql.execute("UPDATE passages SET domain = '', body = '' WHERE id = ?",[id]);
    },
    async clippings(offset=0) {
      // Three long passages fit even if every character needs JSON escaping.
      return sql.query("SELECT id,domain,body FROM passages WHERE body <> '' ORDER BY added DESC,id DESC LIMIT 3 OFFSET ?",[offset]);
    },
    async colors() {
      return known(await sql.query('SELECT day, mood FROM panes ORDER BY day DESC LIMIT 366'));
    },
    async review() {
      const rows = await sql.query('SELECT day, mood FROM panes ORDER BY day DESC LIMIT 31');
      const items = known(rows).map(asItem);
      return items.length ? {items} : {text: t('No saved panes yet.')};
    },
    async save(record) {
      const {day,mood,note,revision} = record;
      if (!validDay(day) || day > localDay() || !moodOf(mood) || typeof note !== 'string' || note.length > noteLimit) {
        throw new Error('Check the date, color and note.');
      }
      const next = crypto.randomUUID();
      const extras = details(mood,record);
      const info = JSON.stringify(extras);
      const walk=taskOf(record.walk) ? record.walk : '';
      // Compare the revision in the write itself. A second surface can edit the same day.
      const result = revision
        ? await sql.execute('UPDATE panes SET mood = ?, note = ?, revision = ?, detail = ?, walk = ? WHERE day = ? AND revision = ?', [mood, note, next, info, walk, day, revision])
        : await sql.execute('INSERT INTO panes(day, mood, note, revision, detail, walk) VALUES(?, ?, ?, ?, ?, ?) ON CONFLICT(day) DO NOTHING', [day, mood, note, next, info, walk]);
      return result.changes === 1 ? {day, mood, note, revision:next, walk, ...extras} : null;
    },
    async clear({day, revision}) {
      const result = await sql.execute('DELETE FROM panes WHERE day = ? AND revision = ?', [day, revision]);
      return result.changes === 1;
    }
  };
}
