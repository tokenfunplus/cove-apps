'use strict';
function readAgenda(snapshot){
  const items=snapshot?.items;
  if(items?.length!==1||typeof items[0]?.content!=='string')throw Error();
  const data=JSON.parse(items[0].content);
  if(data?.format!=='dayflow/1'||!Number.isSafeInteger(data.revision)||!Array.isArray(data.tasks)||
    !/^\d{4}-\d\d-\d\d$/.test(data.date)||!Number.isFinite(Date.parse(data.date+'T12:00:00'))||
    !data.tasks.length||data.tasks.length>1440)throw Error();
  for(const t of data.tasks){
    if(!/^[a-z0-9-]{1,80}$/.test(t.id)||typeof t.title!=='string'||t.title.length>96||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(t.start)||!Number.isInteger(t.minutes)||t.minutes<1||t.minutes>1440||
      (t.by!=null&&(!Number.isInteger(t.by)||t.by<1||t.by>1440))||
      typeof t.done!=='boolean'||typeof t.fixed!=='boolean')throw Error();
  }
  return data;
}
