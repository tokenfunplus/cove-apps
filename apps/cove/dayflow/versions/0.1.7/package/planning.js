'use strict';

// Days are calendar offsets. Arithmetic on a wall-clock date avoids DST offsets.
const Planning = (() => {
  const epoch = Date.UTC(2026, 11, 16);
  const dayOf = date => (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - epoch) / 86400000;
  const dateAt = day => new Date(2026, 11, 16 + day, 12);
  const sortedDay = (data, day) => data.filter(t=>t.day===day && t.start!=null)
    .sort((a,b)=>a.start-b.start);

  // Running and paused timers own their start until explicitly interrupted or finished.
  function cascade(pick, base) {
    const data = structuredClone(base);
    const chosen = data.find(t=>t.id===pick.id);
    if (chosen) data[data.indexOf(chosen)] = structuredClone(pick);
    else data.push(structuredClone(pick));
    const list = sortedDay(data,pick.day).filter(t=>t.id!==pick.id);
    const bound = list.find(t=>(t.lock||t.done||t.clock) && t.start+t.dur>pick.start);
    const limit = bound?.start??1440, chain = [];
    let late = pick.by!=null && pick.start+pick.dur>pick.by ? pick : null;
    let cursor = pick.start+pick.dur;
    for (const t of list) {
      if (t.start>=limit || t.start>=cursor) break;
      if (t.start+t.dur<=pick.start) continue;
      chain.push(t.id);
      t.start=cursor;
      cursor+=t.dur;
      if(t.by!=null&&cursor>t.by&&(!late||cursor-t.by>late.start+late.dur-late.by))late=t;
    }
    return {data,pick,chain,limit,bound,late,short:Math.max(0,cursor-limit,late?late.start+late.dur-late.by:0),space:Math.max(0,limit-cursor)};
  }
  const openSlots = (tasks, start, stop) => {
    const slots = [];
    let cursor = start;
    for (const t of tasks) {
      if (t.start >= stop) break;
      if (t.start > cursor) slots.push([cursor, t.start]);
      cursor = Math.max(cursor, t.start + t.dur);
    }
    if (cursor < stop) slots.push([cursor, stop]);
    return slots;
  };

  // Try to keep the entire interrupted chain today. Only these flexible
  // blocks may move. Try original order and deadline order, then prefer
  // fewer changes, less displacement and the original sequence.
  function fitToday(base,proposal){
    const {pick,chain}=proposal;
    if(!chain.length||pick.start+pick.dur>(pick.by??1440))return;
    const displaced=new Set(chain);
    const flex=sortedDay(base,pick.day).filter(t=>displaced.has(t.id));
    const byDeadline=flex.slice().sort((a,b)=>(a.by??1440)-(b.by??1440));
    let best;
    for(const order of [flex,byDeadline]){
      const data=structuredClone(proposal.data);
      const tasks=new Map(data.map(t=>[t.id,t]));
      for(const id of chain)tasks.get(id).start=null;
      let count=0,movement=0,valid=true;
      for(const task of order){
        const slots=openSlots(sortedDay(data,pick.day),pick.start+pick.dur,task.by??Math.max(1320,task.start+task.dur));
        const choices=slots.filter(([a,b])=>b-a>=task.dur)
          .map(([a,b])=>Math.max(a,Math.min(task.start,b-task.dur)))
          .sort((a,b)=>Math.abs(a-task.start)-Math.abs(b-task.start)||a-b);
        if(!choices.length){valid=false;break}
        const start=choices[0];
        tasks.get(task.id).start=start;
        if(start!==task.start)count++;
        movement+=Math.abs(start-task.start);
      }
      if(valid&&(!best||count<best.count||(count===best.count&&movement<best.movement)))best={data,count,movement,short:0};
    }
    return best;
  }

  function budget(tasks, start, stop) {
    const slots = openSlots(tasks, start, stop);
    const lengths = slots.map(([a,b]) => b-a);
    return { slots, total: lengths.reduce((a,b) => a+b, 0), longest: Math.max(0, ...lengths) };
  }

  function clockMinutes(hour,minute,period){
    const h=Number(hour),m=Number(minute??0);
    if(m>59||h>23)return;
    if(!period)return minute==null?undefined:h*60+m;
    if(h<1||h>12)return;
    return (h%12+(/^pm$/i.test(period)?12:0))*60+m;
  }
  function chineseMinutes(token,digits){
    if(!token)return 0;
    if(token==='半')return 30;
    if(token==='一刻'||token==='三刻')return token==='一刻'?15:45;
    const value=token.replace(/分$/,'');
    if(/^\d+$/.test(value))return Number(value);
    if(/^[零〇]$/.test(value))return 0;
    if(/^[零〇]?[一二两三四五六七八九]$/.test(value))return digits[value.at(-1)];
    const tens=value.match(/^([二三四五]?)十([一二三四五六七八九]?)$/);
    return tens?(digits[tens[1]]??1)*10+(digits[tens[2]]??0):NaN;
  }
  // Parse only anchored human input with an unambiguous date, time or duration.
  function intent(raw,today,selectedDay=today){
    const original=raw.trim(),unsure=()=>({...capture(original,today),name:original,start:null,uncertain:true});
    let text=original,repeat,travel,by,findGap=false,needsTime=false;
    const delay=text.match(/^(.+?)\s*(?:推迟|延后|延长|拖堂|runs? late(?: by)?|delayed by|extend by)\s*(\d+)\s*(?:分钟|m|min(?:utes?)?)$/i);
    if(delay&&+delay[2]>0&&+delay[2]<=720)return {name:delay[1].trim(),day:today,start:null,delay:+delay[2],dur:30,move:/推迟|延后|delayed/i.test(delay[0])};
    const digits={'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10,'十一':11,'十二':12};
    const weekdays=text.match(/每周([一二三四五六日天、和]+)|每个?工作日|每天|\bevery (weekday|day)\b/i);
    if(weekdays){
      repeat=weekdays[1]?[...new Set([...weekdays[1]].filter(c=>!'、和'.includes(c)).map(c=>digits[c]||0))]:
        /工作日|weekday/i.test(weekdays[0])?[1,2,3,4,5]:[0,1,2,3,4,5,6];
      if(!repeat.length)return unsure();
      text=text.replace(weekdays[0],' ');
    }
    const trip=text.match(/(?:路上|路程|通勤|travel)\s*(\d+)\s*(?:分钟|minutes?|mins?|m\b)/i);
    if(trip){
      travel=+trip[1];
      if(travel<1||travel>720)return unsure();
      text=text.replace(trip[0],' ');
    }
    text=text.replace(/([一二两三四五六七八九十]+|\d+)(?:个)?半小时/g,(_,n)=>' '+((digits[n]||+n)*60+30)+'分钟 ')
      .replace(/半小时/g,' 30分钟 ').replace(/([一二两三四五六七八九十]+)(?:个)?小时/g,(_,n)=>' '+(digits[n]||n)+'小时 ')
      .replace(/(?:预计|大约|需要)\s*(?=\d)/g,' ').replace(/[，,]/g,' ');
    if(/找\s*\d+分钟|\bfind\s+\d+\s*(?:min|m\b)/i.test(text)){
      findGap=true;text=text.replace(/找|\bfind\b/i,' ').replace(/\bfor\b/i,' ');
    }
    if(text.includes('下班前')){by=1080;text=text.replace('下班前',' ')}
    // Resolve Chinese periods before parsing the normalized 24-hour clock.
    let nextMidnight=false;
    text=text.replace(/([今明])晚(?=\s*(?:\d|[一二两三四五六七八九十]))/g,'$1天晚上');
    if(/点(?:\d{3}|[\d零〇一二两三四五六七八九十]+分钟)/.test(text))return unsure();
    text=text.replace(/(凌晨|早上|上午|中午|下午|晚上)\s*(\d{1,2})[:：](\d{2})(?!\d)/g,'$1$2点$3分');
    const cn=text.match(/(凌晨|早上|上午|中午|下午|晚上)?\s*(\d{1,2}|[一二两三四五六七八九十]+)点(半|一刻|三刻|\d{1,2}分?|[零〇一二两三四五六七八九十]+分)?(前)?/);
    // Consume the whole clock before looking for deadlines. In "3:05 pm"
    // the minute field must never become a standalone hour.
    if(cn){
      let hour=digits[cn[2]]||Number(cn[2]);
      const min=chineseMinutes(cn[3],digits),part=cn[1];
      if(!Number.isInteger(hour)||!Number.isInteger(min)||min>59||hour>23||(part&&(hour>12||hour<1)))return unsure();
      if((part==='上午'||part==='早上')&&hour===12)return unsure();
      if(part==='中午'){
        if(![11,12,1,2].includes(hour))return unsure();
        if(hour<=2)hour+=12;
      }else if(part==='晚上'&&hour===12){
        // A deadline cannot span dates. Keep the original text for review.
        if(cn[4]||repeat||by!=null)return unsure();
        hour=0;nextMidnight=true;
      }else if(part)hour=hour%12+(/下午|晚上/.test(part)?12:0);
      if(cn[4])by=hour*60+min;
      text=text.replace(cn[0],cn[4]?' ':' '+hour+':'+String(min).padStart(2,'0')+' ');
    }
    if(/\d\s+[:：]\s*\d|\d[:：]\s+\d/.test(text))return unsure();
    text=text.replace(/(\d)\s*([ap])\.\s*m\.?(?!\w)/gi,'$1 $2m');
    if(/\d\s*[ap]\s*\./i.test(text))return unsure();
    // Infer one shared period only for a forward range within that period.
    // Leave ambiguous, overnight or multiply specified ranges for review.
    const range=text.match(/(?:^|\s)(?:(?:from|at)\s+)?(\d{1,2})(?:[:：](\d{2}))?\s*(am|pm)?\s+(?:to|until)\s+(\d{1,2})(?:[:：](\d{2}))?\s*(am|pm)?(?=\s|$)/i);
    if(range){
      const [,a,am,ap,b,bm,bp]=range;
      const from=clockMinutes(a,am,ap??bp),to=clockMinutes(b,bm,bp);
      if(from==null||to==null||to<=from||(!bp&&ap))return unsure();
      text=text.replace(range[0],' '+Math.floor(from/60)+':'+String(from%60).padStart(2,'0')+' '+(to-from)+'m ');
    }else if(/\d\s*(?:am|pm)?\s+(?:to|until)\s+\d/i.test(text))return unsure();
    let invalidClock=false;
    text=text.replace(/(^|\s)(?:at\s+)?(\d{1,2})(?:[:：](\d{2}))?\s*(am|pm)\b/gi,
      (match,space,hour,minute='00',period)=>{
        const start=clockMinutes(hour,minute,period);
        if(start==null){invalidClock=true;return match}
        return space+Math.floor(start/60)+':'+minute+' ';
      });
    if(invalidClock||/\d\s*(am|pm)\b/i.test(text))return unsure();
    const deadline=text.match(/\bby\s+(\d{1,2}):(\d\d)\b/i);
    if(deadline){
      if(by!=null||+deadline[1]>23||+deadline[2]>59||/\bby\s+\d{1,2}:\d\d\b/i.test(text.slice(deadline.index+deadline[0].length)))return unsure();
      by=+deadline[1]*60 + +deadline[2];text=text.replace(deadline[0],' ');
    }
    if(repeat&&/早上|上午|晚上|下午|中午/.test(text)){
      needsTime=true;text=text.replace(/早上|上午|晚上|下午|中午/,' ');
    }
    const parsed=capture(text,today);
    if(parsed.uncertain)return unsure();
    if(nextMidnight){
      if(by!=null)return unsure();
      parsed.day=(parsed.hasDate?parsed.day:selectedDay)+1;
      parsed.hasDate=true;
    }
    return {...parsed,by,repeat,travel,findGap,needsTime:needsTime||!!(repeat&&parsed.start==null)};
  }

  function capture(raw, today) {
    const source = raw.trim();
    let name = source, day = today, start = null, dur = 30, hasDate = false, hasDuration = false;
    const uncertain = { name:source, day:today, start:null, dur:30, uncertain:true };
    if (/\d\.\d+\s*(h|m|小时|分钟)|\d[:：]\d{3}|\d\s*[-–]\s*\d{1,2}[:：]|(?:next|this)\s+(?:week|month)|后天|周[一二三四五六日天]/i.test(name)) return uncertain;
    const explicit = name.match(/(?:^|\s)(\d{4})-(\d{1,2})-(\d{1,2})(?=\s|$)/);
    const relative = name.match(/\b(today|tomorrow)\b|今天|明天/i);
    if (explicit && relative) return uncertain;
    if (explicit) {
      const [,y,m,d] = explicit.map(Number);
      const date = new Date(y, m-1, d, 12);
      if (date.getFullYear() !== y || date.getMonth() !== m-1 || date.getDate() !== d) return uncertain;
      day = dayOf(date);
      name = name.replace(explicit[0], ' ');
      hasDate = true;
    } else if (relative) {
      day += /tomorrow|明天/i.test(relative[0]) ? 1 : 0;
      name = name.replace(relative[0], ' ');
      hasDate = true;
    }
    const clock = name.match(/(?:^|\s)(?:at\s+)?(\d{1,2})[:：](\d{2})(?:\s*(am|pm)\b)?/i);
    if (clock) {
      let hour = Number(clock[1]), minute = Number(clock[2]);
      if (clock[3]) {
        if (hour < 1 || hour > 12) return uncertain;
        hour = hour % 12 + (/pm/i.test(clock[3]) ? 12 : 0);
      }
      if (hour > 23 || minute > 59) return uncertain;
      start = hour * 60 + minute;
      name = name.replace(clock[0], ' ');
    }
    if (/\d{4}-\d{1,2}-\d{1,2}|\d\s*(am|pm)\b|\d+\s*(月|号)/i.test(name)) return uncertain;
    const durationPattern=/(?:\bfor\s+)?(\d+)\s*(hours?\b|hrs?\b|h\b|minutes?\b|mins?\b|m\b|小时|分钟)/i;
    const length=name.match(durationPattern);
    if (length) {
      dur = Number(length[1]) * (/^h|小时/i.test(length[2]) ? 60 : 1);
      if (dur < 1 || dur > 1440) return uncertain;
      name = name.replace(length[0], ' ');
      if(durationPattern.test(name))return uncertain;
      hasDuration = true;
    }
    name = name.trim().replace(/\s+/g, ' ');
    if (!name || /(\d[:：/]\d|\b(?:am|pm|today|tomorrow|mon(day)?|tue(sday)?|wed(nesday)?|thu(rsday)?|fri(day)?|sat(urday)?|sun(day)?)\b|明天|今天|下周|星期|下午|上午|\d+\s*(?:小时|分钟|点|h\b|m\b))/i.test(name)) return uncertain;
    if (start !== null && start + dur > 1440) return uncertain;
    return { name, day, start, dur, hasDuration, hasDate, uncertain:false };
  }

  // A series defines a template. Materialized occurrences, including cancellations,
  // keep their original occurrence date when they are moved to a different day.
  // Each edit to this and future occurrences starts a new rule segment.
  // A saved exception belongs to the whole series, keyed by its original date.
  const familyOf=(data,id)=>data.find(t=>t.rule&&t.id===id)?.family??id;
  function materialize(data, day, reservedOnly=false) {
    // A fresh SQL load and a local edit can enumerate the same rules in
    // different orders. Use the same priority for competing virtual slots.
    const rules=data.filter(t=>t.rule).sort((a,b)=>a.from-b.from||(a.id<b.id?-1:a.id>b.id?1:0));
    const families=new Map(rules.map(r=>[r.id,r.family??r.id]));
    const occupied=new Set(data.filter(t=>t.series&&t.occurrence===day).map(t=>families.get(t.series)??t.series));
    const reserved=reservedOnly?data.find(t=>t.availability&&t.day===day)?.reserved:null;
    if(reservedOnly&&!reserved?.length)return data;
    for (const rule of rules) {
      if (day < rule.from || day >= (rule.until ?? Infinity) || !rule.days.includes(dateAt(day).getDay())) continue;
      const family=families.get(rule.id);
      if(occupied.has(family))continue;
      if(reservedOnly&&!reserved.some(r=>r.family===family&&r.start===rule.template.start&&r.dur===rule.template.dur))continue;
      occupied.add(family);
      const task = { ...rule.template, virtual:true, day, id:rule.id+'d'+day, series:rule.id, occurrence:day, done:false };
      const conflict = data.some(t => t.day === day && t.start != null &&
        t.start < task.start + task.dur && task.start < t.start + t.dur);
      if (conflict) {
        task.conflict = task.start;
        task.start = null;
      }
      data.push(task);
    }
    return data;
  }

  function endSeries(data, task) {
    const rule = data.find(t => t.id === task.series);
    if (!rule) return data;
    const family=rule.family??rule.id;
    const segments=new Set();
    for(const r of data){
      if(!r.rule||(r.family??r.id)!==family)continue;
      r.until=Math.min(r.until??Infinity,task.occurrence);
      segments.add(r.id);
    }
    return data.filter(t => !segments.has(t.series) || t.occurrence < task.occurrence || t.done || t.exception || t.clock || t.cancelled);
  }

  function remove(data, task, future) {
    if (future && task.series) data = endSeries(data, task);
    const without = data.filter(t => t.id !== task.id);
    if (task.series && !future) without.push({ id:task.id, series:task.series, occurrence:task.occurrence, cancelled:true });
    return without;
  }

  function remaining(t, stamp) {
    if (!t.clock) return 0;
    return t.clock.left - (t.clock.at == null ? 0 : Math.floor((stamp - t.clock.at)/1000));
  }
  // Reserve only repeat slots already visible when the user confirmed
  // this import. A later repeat must still respect existing busy times.
  function prepareDay(rows,day){
    if(rows.some(t=>t.day===day&&t.availability)){
      materialize(rows,day,true);
      refreshBusy(rows,day);
    }
    return materialize(rows,day);
  }
  function refreshBusy(rows,day){
    const source=rows.find(t=>t.availability&&t.day===day);
    if(!source)return;
    for(let i=rows.length-1;i>=0;i--)if(rows[i].day===day&&rows[i].busy)rows.splice(i,1);
    const tasks=sortedDay(rows,day);
    for(const [start,stop] of source.availability){
      for(const [a,b] of openSlots(tasks,start,stop)){
        rows.push({id:source.id+'b'+a,day,start:a,dur:b-a,name:'Busy',kind:'lock',busy:true,virtual:true,lock:true});
      }
    }
  }

  function mergeIntervals(intervals){
    const merged=[];
    for(const [start,end] of intervals.sort((a,b)=>a[0]-b[0])){
      if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1440||start>=end)throw Error('Invalid interval');
      const prev=merged.at(-1);
      if(prev&&prev[1]>=start)prev[1]=Math.max(prev[1],end);
      else merged.push([start,end]);
    }
    return merged;
  }

  function estimate(rows,title){
    const key=title.trim().toLowerCase();
    if(!key)return;
    const recent=rows.filter(t=>t.done&&!t.busy&&!t.split&&!t.resumedFrom&&t.completedAt&&t.name?.trim().toLowerCase()===key)
      .sort((a,b)=>b.completedAt-a.completedAt).slice(0,9);
    const timed=recent.filter(t=>t.measured>0&&t.measured<=1440);
    const times=(timed.length>=3?timed:recent).map(t=>t.measured??t.dur).filter(n=>n>0&&n<=1440).sort((a,b)=>a-b);
    const n=times.length;
    if(n>=3)return {minutes:Math.round((times[(n-1)>>1]+times[n>>1])/2),samples:n,...(timed.length>=3?{timed:true}:{})};
  }

  function classify(name){
    const kinds=[
      ['meeting',/\b(meeting|review|sync|interview)\b|会议|面试|评审/i],
      ['book',/\b(read|reading|study|class)\b|读书|阅读|学习/i],
      ['workout',/\b(walk|workout|run|yoga|gym)\b|健身|运动|瑜伽|散步|跑步/i],
      ['dinner',/\b(dinner|breakfast|lunch|meal)\b|午餐|早餐|晚餐|聚餐/i],
      ['phone',/\b(call|phone)\b|打电话/i],
      ['home',/\b(commute|travel|leave home)\b|出门|通勤/i],
      ['bag',/\b(shopping|groceries)\b|买菜|采购/i],
      ['work',/\b(work|report|write|project)\b|工作|报告|项目/i]
    ];
    return kinds.find(([,test])=>test.test(name))?.[0]??'task';
  }
  // Give the user a choice when a poster contains a door and a show time.
  // Dates and missing duration must be confirmed in the editor.
  function ticket(source){
    const doors=source.match(/(?:\bdoors?(?:\s+open)?\b|入场|开门)\s*[:：]?\s*((?:[01]?\d|2[0-3]):[0-5]\d)(?!\d|\s*[ap]m)/i);
    const show=source.match(/(?:\bshow(?:\s+starts)?\b|开场|演出)\s*[:：]?\s*((?:[01]?\d|2[0-3]):[0-5]\d)(?!\d|\s*[ap]m)/i);
    if(!doors||!show)return;
    const min=v=>Number(v.split(':')[0])*60+Number(v.split(':')[1]);
    if(min(doors[1])>=min(show[1]))return;
    const title=source.slice(0,Math.min(doors.index,show.index)).split(/\r?\n/).map(s=>s.trim()).find(Boolean);
    return {name:(title||'').slice(0,96),doors:min(doors[1]),show:min(show[1])};
  }
  function shortcut(raw,now){
    if(raw.length>2048)throw Error('Too large');
    const data=JSON.parse(raw);
    if(data?.format!=='dayflow.capture/1'||Object.keys(data).sort().join(',')!=='created,format,id,minutes,title'||
       typeof data.id!=='string'||!/^[a-z0-9-]{16,64}$/i.test(data.id)||
       typeof data.title!=='string'||!data.title.trim()||data.title.length>96||/[\u0000-\u001f]/.test(data.title)||
       !Number.isInteger(data.minutes)||data.minutes<1||data.minutes>1440)throw Error('Invalid task');
    const created=Date.parse(data.created);
    if(typeof data.created!=='string'||!/(Z|[+-]\d\d:\d\d)$/.test(data.created)||!Number.isFinite(created)||created>now+5000||created<=now-300000)throw Error('Expired');
    return {...data,created,title:data.title.trim()};
  }

  return { intent,ticket,fitToday,refreshBusy,prepareDay,familyOf,classify,mergeIntervals,estimate,shortcut,dayOf, dateAt, sortedDay, cascade, openSlots, budget, capture, materialize, endSeries, remove, remaining };
})();
if (typeof module !== 'undefined') module.exports = Planning;
