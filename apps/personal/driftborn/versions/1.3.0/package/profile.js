'use strict';
// The host and schema are unchanged from 1.1.1. One revision protects the
// saved dive, the guide and all the short-course records together.
const Profile={
 async load(){
  await cove.ready;
  await cove.sql.migrate([[{sql:'CREATE TABLE dives (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, body TEXT NOT NULL)'}]]);
  return (await cove.sql.query('SELECT rev,body FROM dives WHERE id=?',['local']))[0]
 },
 async write(rev,data){
  const res=rev===0?await cove.sql.execute('INSERT OR IGNORE INTO dives (id,rev,body) VALUES (?,1,?)',['local',data])
   :await cove.sql.execute('UPDATE dives SET rev=rev+1,body=? WHERE id=? AND rev=?',[data,'local',rev]);
  return res.changes>0
 },
 observe(fn){cove.ui?.onContextChange?.(fn)},
 async revision(){return (await cove.sql.query('SELECT rev FROM dives WHERE id=?',['local']))[0]?.rev||0}
};
