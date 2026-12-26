// The interpreter can name a wall time or a search. Only the local time
// engine turns it into instants, ranks alternatives and checks a dial edit.
(() => {
  'use strict';
  const {addDays,check,nextValid,parts,resolve,windows}=HourTime;
  const MIN=60000;
  const awake=Object.freeze([480,1320]);
  const periods={morning:[360,720],afternoon:[720,1080],evening:[1080,1440]};
  const label=(ctx,en,zh)=>ctx.lang==='zh'?zh:en;
  const name=(ctx,c)=>c.alias||label(ctx,c.en,c.zh);
  const pad=n=>String(n).padStart(2,'0');
  const clock=(ctx,minute)=>{
    const h=Math.floor(minute/60);
    return pad(ctx.h12?h%12||12:h)+':'+pad(minute%60)+(ctx.h12?(h>=12?' PM':' AM'):'');
  };
  const offset=n=>'UTC'+(n<0?'−':'+')+pad(Math.floor(Math.abs(n)/60))+':'+pad(Math.abs(n)%60);
  function guard(ctx,condition,en,zh){
    if(!condition)throw new Error(label(ctx,en,zh));
  }
  const number=(n,start,end)=>Number.isInteger(n)&&n>=start&&n<=end;

  function roster(intent,ctx){
    const ids=intent.ids??ctx.cities.map(c=>c.id);
    guard(ctx,Array.isArray(ids)&&ids.length&&ids.length===new Set(ids).size,
      'Choose distinct cities.','请指定不同的城市。');
    const requested=ids.slice();
    if(intent.source!==undefined&&!requested.includes(intent.source))requested.push(intent.source);
    guard(ctx,requested.length<=4,'This would exceed four cities. Choose which cities to keep.',
      '加入该城市后将超过四地。请指定想保留的城市。');
    const cities=requested.map(id=>{
      const city=HourCities.get(id);
      guard(ctx,city,'City not found. Try the full city name.','找不到城市，请输入完整城市名。');
      const prior=ctx.cities.find(c=>c.id===id);
      return {...city,alias:prior?.alias||'',hours:prior?.hours?.slice()||null};
    });
    const reference=intent.source??ctx.cities[ctx.anchor]?.id;
    return {cities,anchor:Math.max(0,requested.indexOf(reference))};
  }

  // Missing preferences are estimates for this comparison only. Keep them
  // out of the returned city records and out of the user's saved hours.
  const estimated=cities=>cities.map(c=>c.hours?c:{...c,hours:awake});
  const amount=problem=>problem.early+problem.late;
  function assess(ms,ctx){
    const {cities,duration}=ctx;
    const {conflicts}=check(ms,duration,estimated(cities));
    const fixed=conflicts.filter(f=>cities[f.index].hours);
    const worst=(fixed.length?fixed:conflicts).sort((a,b)=>amount(b)-amount(a))[0];
    if(worst){
      const city=cities[worst.index], who=name(ctx,city);
      const early=worst.early>=worst.late;
      if(!city.hours){
        const at=parts(early?ms:ms+duration*MIN,city.zone);
        const when=clock(ctx,at.minute);
        const text=early?label(ctx,who+' starts early · '+when,who+' '+when+' 开始偏早'):
          label(ctx,who+' ends late · '+when,who+' '+when+' 结束偏晚');
        return {status:'estimate',text};
      }
      const n=Math.max(worst.early,worst.late);
      const diff=[n>=60?Math.floor(n/60)+label(ctx,' h',' 小时'):'',n%60?n%60+label(ctx,' min',' 分钟'):''].filter(Boolean).join(' ');
      const text=early?label(ctx,who+' starts '+diff+' early',who+' 早了 '+diff):
        label(ctx,who+' ends '+diff+' late',who+' 晚了 '+diff);
      return {status:'conflict',text};
    }
    if(cities.some(c=>!c.hours))return {status:'estimate',text:label(ctx,'Likely fit · estimated hours','预计合适 · 含估算时段')};
    return {status:'fit',text:label(ctx,'Fits all set hours',cities.length+' 地时段均合适')};
  }

  function exact(ctx,date,minute,reference,duration,notes){
    guard(ctx,number(minute,0,1439),'Enter a valid local time.','请输入有效的当地时间。');
    const {zone}=reference;
    const instants=resolve(date,minute,zone);
    if(!instants.length){
      const next=parts(nextValid(date,minute,zone),zone);
      const time=clock(ctx,minute);
      const alternative=(next.date===date?'':next.date+' ')+clock(ctx,next.minute);
      throw new Error(label(ctx,name(ctx,reference)+' skips '+time+'. Try '+alternative+'.',
        name(ctx,reference)+' 当天跳过 '+time+'，请试试 '+alternative+'。'));
    }
    if(instants.length>1){
      const offsets=instants.map(ms=>offset(parts(ms,zone).offset)).join(' / ');
      notes.push(label(ctx,'Repeated hour','当地时间重复')+' · '+offsets);
    }
    return instants.map(ms=>({ms,duration}));
  }

  // A quarter-hour grid keeps proposals easy to describe. Always include
  // exact window edges, even when the entire overlap is a single odd minute.
  function candidates(date,zone,cities,duration,after,periodEnd){
    const start=nextValid(date,0,zone);
    const end=nextValid(addDays(date,1),0,zone);
    const values=new Set();
    for(let t=start;t<end;t+=15*MIN)values.add(t);
    // If the next grid mark lies outside the requested period, the last
    // few minutes before it can still be valid starts.
    const nextQuarter=Math.ceil(after/(15*MIN))*15*MIN;
    if(after>=start&&after<end&&(nextQuarter>=end||parts(nextQuarter,zone).minute>=periodEnd))values.add(after);
    for(const c of cities){
      for(const [a,b] of windows(date,zone,duration,[c]).ranges){
        values.add(a);
        if(b<end-MIN)values.add(b);
        if(a<=after&&after<=b&&nextQuarter>b)values.add(after);
      }
    }
    return values;
  }

  function rank(ms,duration,cities,comparison,minute){
    let fixed=0,soft=0;
    for(const issue of check(ms,duration,comparison).conflicts){
      // Squaring limits the burden on the worst affected city. Explicit
      // preferences outrank any number of estimated windows.
      if(cities[issue.index].hours)fixed+=amount(issue)**2;
      else soft+=amount(issue)**2;
    }
    const middle=ms+Math.floor(duration/2)*MIN;
    let comfort=0;
    for(const c of comparison){
      const [open,close]=c.hours;
      const center=(open+close+(close<open?1440:0))/2%1440;
      const diff=Math.abs(parts(middle,c.zone).minute-center);
      comfort+=Math.min(diff,1440-diff)**2;
    }
    const rounding=minute%15?3:minute%30?2:minute%60?1:0;
    return {fixed,soft,comfort:comfort+rounding*225*cities.length};
  }

  function search(intent,ctx,date,cities,zone,duration,notes){
    const days=intent.days??(intent.date?1:7);
    guard(ctx,number(days,1,7),'Choose one to seven days.','请选择一至七天。');
    guard(ctx,intent.period===undefined||Object.hasOwn(periods,intent.period),
      'Choose morning, afternoon or evening.','请选择上午、下午或晚上。');
    const [lo,hi]=periods[intent.period]||[0,1440];
    const comparison=estimated(cities), choices=[];
    const after=Math.ceil(ctx.now/MIN)*MIN;
    const today=parts(ctx.now,zone).date;
    for(let i=0;i<days;i++){
      const day=addDays(date,i);
      if(day<today)continue;
      const weekend=[0,6].includes(new Date(day+'T12:00Z').getUTCDay());
      for(const ms of candidates(day,zone,comparison,duration,after,hi)){
        if(ms<after)continue;
        const {minute}=parts(ms,zone);
        if(minute<lo||minute>=hi)continue;
        choices.push({ms,minute,day,weekend,...rank(ms,duration,cities,comparison,minute)});
      }
    }
    guard(ctx,choices.length,'No remaining starts in this period. Try a later date.',
      '所选时段已无可选时间，请试试更晚的日期。');
    choices.sort((a,b)=>a.fixed-b.fixed||a.soft-b.soft||a.weekend-b.weekend||a.comfort-b.comfort||a.ms-b.ms);
    const best=choices[0];
    if(best.fixed)notes.push(label(ctx,'No shared window · closest alternatives','没有共同空档 · 以下有冲突'));
    else if(best.soft)notes.push(label(ctx,'Outside estimated hours','超出估算时段'));

    // Try distinct positions on the reference dial before repeating the
    // same time on another day. Keep all estimated windows in this pass.
    const full=!best.fixed&&!best.soft;
    const eligible=choices.filter(c=>(best.fixed||!c.fixed)&&(!full||!c.soft));
    const chosen=[];
    function take(gap,newDay){
      for(const option of eligible){
        if(chosen.length===3)return;
        if(chosen.some(s=>{
          if(newDay&&s.day===option.day)return true;
          const diff=Math.abs(s.minute-option.minute);
          return Math.min(diff,1440-diff)<gap;
        }))continue;
        chosen.push(option);
      }
    }
    if(full){
      for(const gap of [45,15]){
        take(gap,true);
        take(gap,false);
      }
    }
    // A single viable time can recur across dates. When every choice
    // conflicts, preserve the closest alternatives before varying the time.
    take(0,true);
    if(!full){
      take(Math.max(45,duration),false);
      take(15,false);
    }
    return chosen.map(({ms})=>({ms,duration}));
  }

  function plan(intent,ctx){
    guard(ctx,intent&&['find','at','shift','duration'].includes(intent.kind),
      'Ask for a time, a shift or meeting options.','请指定时间、调整分钟数或查找会议时段。');
    const editLength=intent.kind==='duration';
    const duration=intent.kind==='shift'?ctx.duration:editLength?intent.duration:intent.duration??ctx.duration;
    guard(ctx,number(duration,1,180),'Choose 1–180 minutes.','请指定 1–180 分钟。');
    const {cities,anchor}=roster(intent.kind==='shift'||editLength?{}:intent,ctx);
    const notes=[];
    let slots;
    if(editLength){
      slots=[{ms:ctx.ms,duration}];
    }else if(intent.kind==='shift'){
      guard(ctx,number(intent.minutes,-1440,1440)&&intent.minutes!==0,
        'Shift by one minute to one day.','请指定一分钟至一天的调整量。');
      slots=[{ms:ctx.ms+intent.minutes*MIN,duration}];
    }else{
      const reference=cities[anchor];
      const date=intent.date??parts(intent.kind==='find'?Math.max(ctx.ms,ctx.now):ctx.ms,reference.zone).date;
      const stamp=Date.parse(date+'T00:00Z');
      guard(ctx,typeof date==='string'&&/^\d{4}-\d\d-\d\d$/.test(date)&&
        Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===date,
        'Enter a valid local date.','请输入有效的当地日期。');
      slots=intent.kind==='at'?exact(ctx,date,intent.minute,reference,duration,notes):
        search(intent,ctx,date,cities,reference.zone,duration,notes);
    }
    if(cities.some(c=>!c.hours))notes.push(label(ctx,'Unset hours estimated at 08:00–22:00','未设时段按 08:00–22:00 估算'));
    return {cities,anchor,slots,note:notes.join(' · ')};
  }

  function nearest(ctx){
    const {cities,anchor,ms,duration}=ctx;
    const zone=cities[anchor].zone;
    const ranges=windows(parts(ms,zone).date,zone,duration,estimated(cities)).ranges;
    return HourPlanTime.nearest(ms,ranges);
  }
  globalThis.HourOptions=Object.freeze({plan,assess,nearest});
})();
