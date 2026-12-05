import {upgradeRun} from './campaign.js';
import {newRun} from './adventure.js';

const busyDelays=[60,160,360,720];
function isBusy(error){
  return /\bSQLITE_BUSY(?:_[A-Z_]+)?\b|\bdatabase is locked\b/i.test(error?.message||error);
}
async function retryBusy(operation){
  for(let attempt=0;;attempt++){
    try{return await operation();}
    catch(error){
      if(!isBusy(error))throw error;
      if(attempt===busyDelays.length)throw Error('存档暂时被占用，请稍后重试。',{cause:error});
      await new Promise(resolve=>setTimeout(resolve,busyDelays[attempt]));
    }
  }
}

export async function openSave(){
  if(!globalThis.cove && globalThis.towerWebPreview) {
    const store=await globalThis.towerWebPreview(newRun);
    return {...store,async read(){const row=await store.read();upgradeRun(row.state);return row;}};
  }
  await cove.ready;
  const sql=cove.sql;
  await retryBusy(()=>sql.migrate([[{sql:'CREATE TABLE voyage (id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, payload TEXT NOT NULL)'}],
    [{sql:'CREATE TABLE preferences (name TEXT PRIMARY KEY, value TEXT NOT NULL)'}]]));
  await retryBusy(()=>sql.execute('INSERT OR IGNORE INTO voyage (id,revision,payload) VALUES (1,0,?)',[JSON.stringify(newRun())]));
  const readRow=async()=>(await sql.query('SELECT revision,payload FROM voyage WHERE id=1'))[0];
  return {
    async read(){
      const row=await retryBusy(readRow);
      return {revision:row.revision,state:upgradeRun(JSON.parse(row.payload))};
    },
    async write(next,revision){
      const payload=JSON.stringify(next);
      let busyError;
      await retryBusy(async()=>{
        try{
          const result=await sql.execute('UPDATE voyage SET revision=revision+1,payload=? WHERE id=1 AND revision=?',[payload,revision]);
          if(result.changes===1)return;
        }catch(error){
          if(!isBusy(error))throw error;
          busyError=error;
        }
        if(busyError){
          // The SDK may report contention after the update. Verify before repeating this action.
          const row=await readRow();
          if(row.revision===revision+1&&row.payload===payload)return;
          if(row.revision===revision)throw busyError;
        }
        throw Error('另一扇窗口已更新存档，请确认当前进度后再操作。');
      });
    }
  };
}

// Language is an instance preference. Updating it must never advance a run's revision.
export async function readLanguage() {
  if (!globalThis.cove) return globalThis.towerPreviewLanguage?.read() ?? 'en';
  const [row] = await retryBusy(() => cove.sql.query("SELECT value FROM preferences WHERE name='language'"));
  return row?.value === 'zh' ? 'zh' : 'en';
}
export async function writeLanguage(locale) {
  if (locale !== 'zh' && locale !== 'en') throw Error('Unsupported language');
  if (!globalThis.cove) return globalThis.towerPreviewLanguage.write(locale);
  await retryBusy(() => cove.sql.execute("INSERT INTO preferences(name,value) VALUES ('language',?) ON CONFLICT(name) DO UPDATE SET value=excluded.value", [locale]));
}

// Sound preferences belong to the app instance, independently of adventure saves.
export async function readMusic() {
  const raw = globalThis.cove
    ? (await retryBusy(() => cove.sql.query("SELECT value FROM preferences WHERE name='music'")))[0]?.value
    : globalThis.towerPreviewMusic?.read();
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}
export async function writeMusic(settings) {
  const raw = JSON.stringify({muted: settings.muted, volume: settings.volume});
  if (!globalThis.cove) return globalThis.towerPreviewMusic.write(raw);
  await retryBusy(() => cove.sql.execute("INSERT INTO preferences(name,value) VALUES ('music',?) ON CONFLICT(name) DO UPDATE SET value=excluded.value", [raw]));
}
