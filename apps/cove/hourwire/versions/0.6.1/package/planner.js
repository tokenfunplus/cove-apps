(() => {
  'use strict';
  const MIN = 60000;
  const {parts, addDays, resolve, check} = HourTime;
  const {day, week, nearest, poll} = HourPlanTime;
  const pad = n => String(n).padStart(2, '0');
  const same = (a,b) => a.ms === b.ms && a.duration === b.duration;
  const item = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = 'hp-' + cls;
    if (text != null) el.textContent = text;
    return el;
  };
  function button(text, cls, run, label) {
    const b = item('button', cls, text);
    b.type = 'button';
    b.onclick = run;
    if (label) {b.title = label; b.setAttribute('aria-label', label)}
    return b;
  }
  const utc = n => 'UTC' + (n < 0 ? '−' : '+') + pad(Math.floor(Math.abs(n)/60)) + ':' + pad(Math.abs(n)%60);

  const icon=id=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#i-'+id);svg.append(use);svg.setAttribute('aria-hidden','true');
    return svg;
  };

  function open(opts) {
    const {lang,h12,onSave,onUse,onEdit} = opts;
    const tr=(en,zh)=>lang==='zh'?zh:en;
    const name=c=>c.alias||c[lang];
    const unit=tr(' min',' 分钟');
    const dateFmt=options=>new Intl.DateTimeFormat(tr('en-US','zh-CN'),{timeZone:'UTC',...options});
    const month=dateFmt({month:'short',year:'numeric'}), weekday=dateFmt({weekday:'short'});
    const brief=dateFmt({month:'short',day:'numeric'});
    const iso=date=>new Date(date+'T12:00:00Z');
    const short=date=>brief.format(iso(date));
    const clock=n=>{
      const h=Math.floor(n/60);
      return pad(h12?h%12||12:h)+':'+pad(n%60)+(h12?(h<12?' AM':' PM'):'');
    };
    let {cities,anchor,duration,ms} = opts;
    let slots=opts.slots.slice(), zone=cities[anchor].zone;
    let first=parts(ms,zone).date;
    let drag=null, repaint, lastDraft, frame;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const draftText=new Map();
    const delay=minutes=>{
      const hours=Math.floor(minutes/60),rest=minutes%60;
      return [hours?hours+tr(' h',' 小时'):'',rest?rest+unit:''].filter(Boolean).join(' ');
    };
    const resize=new ResizeObserver(()=>repaint?.());
    const slot=()=>({ms,duration});
    const dialog=item('dialog','dialog');
    dialog.setAttribute('aria-labelledby','hp-heading');
    const head=item('div','head');
    const title=item('h2','title',tr('Planner','排期'));
    title.id='hp-heading';
    const close=()=>dialog.close();
    const use=s=>{close();onUse(s.ms,s.duration)};
    const closeButton=button('×','close',close,tr('Close','关闭'));
    if(lang==='en'){
      title.setAttribute('aria-label',title.textContent);
      title.replaceChildren(icon('planner'));
    }
    closeButton.replaceChildren(icon('left'));
    head.append(closeButton,title);
    const nav=item('nav','nav'), view=item('div','view'), footer=item('div','footer');
    const slotTools=item('div','tools');
    const tabs={
      day:button(tr('Day view','时间轴'),'tab',()=>show('day')),
      compare:button('','tab',()=>show('compare')),
      weekly:button(tr('Weekly','每周重复'),'tab',()=>show('weekly'))
    };
    for(const [key,b] of Object.entries(tabs)){b.dataset.page=key;nav.append(b)}
    const banner=item('div','banner');
    banner.append(head,nav,slotTools);
    dialog.append(banner,view,footer);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>{
      resize.disconnect();cancelAnimationFrame(frame);
      dialog.remove();
    },{once:true});
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    });
    function count(){
      tabs.compare.textContent=tr('Compare','对比')+(slots.length?' · '+slots.length:'');
    }
    function save(next){
      slots=next;
      onSave(slots);
      count();
    }
    function show(key){
      resize.disconnect();cancelAnimationFrame(frame);
      dialog.dataset.screen=key;
      slotTools.replaceChildren();
      repaint=null;drag=null;
      count();
      for(const [id,b] of Object.entries(tabs))b.setAttribute('aria-pressed',id===(key==='share'?'compare':key));
      view.replaceChildren();footer.replaceChildren();view.scrollTop=0;
      ({day:dayView,compare,weekly,share})[key]();
    }
    function setDay(date){
      const local=parts(ms,zone);
      const choices=resolve(date,local.minute,zone);
      const target=choices.find(t=>parts(t,zone).offset===local.offset)??choices[0]??HourTime.nextValid(date,local.minute,zone);
      if(target==null||parts(target,zone).date!==date){
        dialog.querySelector('.hp-note').textContent=tr('This date does not exist in this zone.','此时区没有这一天。');
        return;
      }
      ms=target;
      if(date<first||date>addDays(first,6))first=date;
      show('day');
      if(!choices.length){
        dialog.querySelector('.hp-note').textContent=tr('This hour is skipped. Showing the next valid time.','该小时不存在，已预览下一个有效时间。');
      }
    }
    function moveTo(s){
      ms=s.ms;duration=s.duration;
      const date=parts(ms,zone).date;
      if(date<first||date>addDays(first,6))first=date;
      show('day');
    }
    function timeText(t,z){
      const p=parts(t,z);
      return clock(p.minute)+(resolve(p.date,p.minute,z).length>1?' '+utc(p.offset):'');
    }
    function fitText(report){
      if(!report.set)return tr('No hours set','未设方便时段');
      if(report.conflicts.length){
        const f=report.conflicts.reduce((a,b)=>a.early+a.late>=b.early+b.late?a:b);
        return name(cities[f.index])+' '+(f.early>=f.late?tr(delay(f.early)+' early','早了 '+delay(f.early)):
          tr(delay(f.late)+' late','晚了 '+delay(f.late)));
      }
      return report.set===cities.length?tr('Fits all hours','全部合适'):
        tr('Fits '+report.set+' · '+(cities.length-report.set)+' unset',report.set+' 地合适 · '+(cities.length-report.set)+' 地未设');
    }
    function edit(index){
      onEdit(index,ms,fresh=>{
        cities=fresh.cities;anchor=fresh.anchor;zone=cities[anchor].zone;
        first=parts(ms,zone).date; show('day');
      });
    }

    function dayView(){
      const date=parts(ms,zone).date;
      const days=Array.from({length:7},(_,i)=>day(addDays(first,i),zone,duration,cities));
      const current=days.find(d=>d.date===date);
      const {start,end,ranges,bands}=current;
      const unset=cities.findIndex(c=>!c.hours);
      const complete=unset<0;
      const pos=t=>100*(t-start)/(end-start)+'%';
      const top=item('div','top');
      const heading=item('strong','month',month.format(iso(date)));
      const length=item('select','length');
      length.setAttribute('aria-label',tr('Call length','通话时长'));
      for(const n of [...new Set([15,30,45,60,90,120,180,duration])].sort((a,b)=>a-b)){
        length.add(new Option(n+unit,n,false,n===duration));
      }
      length.onchange=()=>{duration=+length.value;show('day');requestAnimationFrame(()=>slotTools.querySelector('.cv-choice')?.focus())};
      slotTools.append(icon('clock'),length,icon('small'));
      top.append(heading);
      const strip=item('div','days');
      strip.append(button('‹','navday',()=>setDay(addDays(date,-7)),tr('Previous week','上周')));
      for(const d of days){
        const b=button('','day',()=>{
          setDay(d.date);
          view.querySelector('[data-date="'+d.date+'"]')?.focus();
        },d.date);
        b.dataset.date=d.date;
        b.disabled=d.start===d.end;
        b.setAttribute('aria-pressed',d.date===date);
        b.append(item('span',null,weekday.format(iso(d.date))),item('strong',null,Number(d.date.slice(-2))));
        if(complete && d.ranges.length){
          b.dataset.fit='true';
          b.setAttribute('aria-description',tr('Available starts','有合适的开始时间'));
        }
        strip.append(b);
      }
      strip.append(button('›','navday',()=>setDay(addDays(date,7)),tr('Next week','下周')));
      top.append(strip);
      const chart=item('div','chart');
      chart.style.setProperty('--rows',cities.length);
      chart.dataset.count=cities.length;
      chart.dataset.periods=h12;
      const labels=item('div','labels');
      const reference=item('div','reference',tr(name(cities[anchor])+' time',name(cities[anchor])+'时间'));
      reference.title=reference.textContent;
      const axis=item('div','axis');
      const tracks=item('div','tracks');
      function mark(parent,cls,a,b){
        const el=item('i',cls);
        el.style.left=pos(a);
        el.style.width=pos(start+b-a);
        el.setAttribute('aria-hidden','true');
        if(a===b)el.dataset.point='true';
        parent.append(el);
      }
      const slider=item('div','slider');
      slider.setAttribute('role','slider');slider.tabIndex=0;
      slider.setAttribute('aria-label',tr('Call start in ','开始时间 · ')+name(cities[anchor]));
      slider.setAttribute('aria-valuemin','0');
      slider.setAttribute('aria-valuemax',(end-start)/MIN-1);
      const axisMarks=[];
      const hours=(end-start)/(60*MIN);
      const step=hours===24?3:4;
      for(let i=0;i<hours;i+=.5){
        const tick=item('i',i%step===0?'major':i%1===0?'hour':'half');
        tick.style.left=pos(start+i*60*MIN);axis.append(tick);
        if(i%step!==0)continue;
        const h=parts(start+i*60*MIN,zone).minute/60;
        const text=Number.isInteger(h)?(h12?(h%12||12)+(h<12?'a':'p'):pad(h)):clock(Math.round(h*60));
        const label=item('span',i%6?'minor':'full',text);
        label.style.left=tick.style.left;axis.append(label);
        axisMarks.push(label);
      }
      const last=item('span','last',h12?'12a':'24');
      last.style.left='100%';axis.append(last);axisMarks.push(last);
      const guide=item('div','guide'), stamp=item('b','stamp');
      const skies=cities.map((city,i)=>{
        const label=button('','city',()=>edit(i),tr('Edit ','编辑 ')+name(city));
        const time=item('strong'), delta=item('small');
        const title=item('span','caption',name(city));
        const phase=icon('noon');
        const caption=item('div','captionline');
        caption.append(title,phase);
        label.append(caption,time,delta);
        labels.append(label);
        const track=item('div','track');
        const canvas=item('canvas');
        canvas.setAttribute('aria-hidden','true');
        track.append(canvas,item('i','trim'));
        for(const [a,b] of bands[i]||[])mark(track,'band',a,b);
        if(complete)for(const [a,b] of ranges)mark(track,'overlap',a,b);
        const readout=item('div','readout');
        readout.setAttribute('aria-hidden','true');
        track.append(readout);
        tracks.append(track);
        return {time,delta,label,canvas,phase,readout};
      });
      const grip=item('div','grip');
      grip.innerHTML='<svg viewBox="0 0 112 34"><path d="M2 4Q55 -1 110 4L94 29Q56 34 18 29Z" fill="#c68907" stroke="#0d0c2b" stroke-width="3"/><path d="M5 4Q55 -1 107 4L94 25Q56 28 18 25Z" fill="#ffea18"/><path d="M25 8l-5 6 6 6m6-12-5 6 6 6M87 8l5 6-6 6m-6-12 5 6-6 6M38 9Q56 6 74 9M42 14Q56 11 70 14M46 19Q56 16 66 19" fill="none" stroke="#0d0c2b" stroke-width="2.5"/></svg>';
      const preview=item('div','hover');
      slider.append(axis,tracks,guide,grip,preview,stamp);
      chart.append(reference,labels,slider);
      const key=item('div','key');
      const choices=item('div','choices');
      const hint=item('span','hint',tr('Drag the yellow line to adjust','拖动黄线，调整时间'));
      const windows=[];
      if(complete && ranges.length){
        // Keep every range accessible outside the slider, even when just
        // one minute fits or the range is narrower than a finger.
        const text=cities.length===1?tr('Valid starts','可开始时间'):tr('Shared starts','共同开始时间');
        choices.dataset.multiple=ranges.length>1;
        choices.append(item('span','swatch',text));
        hint.textContent=tr('Drag to adjust · Enter for nearest fit','拖动黄线调整，回车选最近的合适时间');
        slider.setAttribute('aria-description',hint.textContent);
        for(const [a,b] of ranges){
          mark(slider,'window',a,b);
          const label=timeText(a,zone)+(a===b?'':' – '+timeText(b,zone));
          const display=label.replace(/ (AM|PM) – (.+) \1$/, '–$2 $1');
          const pick=button(display,'pick',()=>{
            update(nearest(ms,[[a,b]]));
            slider.focus({preventScroll:true});
          });
          choices.append(pick);
          windows.push({a,b,pick,label});
        }
      }else if(!complete){
        const label=tr('Set hours · ','设置时段 · ')+name(cities[unset]);
        choices.append(button(label+' ↗','pick',()=>edit(unset),label));
      }else{
        const available=HourTime.windows(date,zone,duration,cities);
        const next=days.find(d=>d.date>date&&d.ranges.length);
        choices.append(item('span','no-fit',cities.length===1?tr('No start fits','没有合适时间'):tr('No shared start','没有共同时间')));
        if(available.longest>0){
          const label=tr('Try ','试试 ')+available.longest+unit+' · '+timeText(available.at,zone);
          choices.append(button(label+' ↗','pick',()=>moveTo({ms:available.at,duration:available.longest})));
        }else if(next){
          const target=next.ranges[0][0];
          const label=short(next.date)+' · '+timeText(target,zone);
          choices.append(button(label+' ↗','pick',()=>moveTo({ms:target,duration})));
        }else{
          choices.append(button(tr('Edit hours ↗','编辑时段 ↗'),'pick',()=>edit(anchor)));
        }
      }
      key.append(choices);
      if(cities.length>1&&bands.some(b=>b?.length))key.append(item('span','local-key',tr('City starts','各地可开始时间')));
      key.append(hint);
      chart.append(key);
      const bar=item('div','bar'), message=item('strong','result');
      const nudge=minutes=>{
        const t=ms+minutes*MIN;
        if(t<start||t>=end)moveTo({ms:t,duration});
        else update(t);
      };
      const minus=button('−15','nudge',()=>nudge(-15),tr('15 minutes earlier','提前 15 分钟'));
      const plus=button('+15','nudge',()=>nudge(15),tr('15 minutes later','推迟 15 分钟'));
      const jump=button('','suggest',()=>{});
      const info=item('div','info');
      info.append(message,jump);
      const nudges=item('div','nudges');
      nudges.append(minus,plus);
      const note=item('div','note');
      const saveTime=button('','secondary',()=>{
        if(slots.some(s=>same(s,slot()))||slots.length===3){show('compare');return}
        save([...slots,slot()]);
        update(ms);
      });
      const apply=button(tr('Use time','使用此时间'),'main',()=>use(slot()));
      message.setAttribute('role','status');
      bar.append(info,note);
      view.append(top,chart);
      footer.append(nudges,bar,saveTime,apply);
      const stops=ranges.flat();
      let dimensions, visual=ms;
      function measure(){
        const width=slider.clientWidth;
        if(slider.clientWidth===0)return;
        dimensions={
          width,half:stamp.offsetWidth/2+3,thumb:grip.offsetWidth/2+2,
          labels:axisMarks.map(el=>({el,center:el.offsetLeft,half:el.offsetWidth/2}))
        };
      }
      function pose(t){
        visual=t;
        if(!dimensions)return;
        const {width,half,thumb,labels}=dimensions;
        const fraction=(t-start)/(end-start), x=width*fraction;
        const clamp=(a,margin)=>Math.max(margin,Math.min(width-margin,a));
        const cx=clamp(x,half);
        stamp.style.left=cx+'px';
        grip.style.left=clamp(x,thumb)+'px';
        guide.style.left=pos(t);
        guide.style.width=pos(start+Math.min(end-t,duration*MIN));
        for(const label of labels){
          label.el.style.visibility=Math.abs(label.center-cx)<half+label.half+5?'hidden':'visible';
        }
        slider.classList.toggle('hp-flip',fraction>.56);
        for(const sky of skies){
          sky.paint?.(t);
          sky.readout.style.left=pos(t);
        }
      }
      repaint=()=>{
        if(!slider.isConnected||!dialog.open)return;
        const canvas=skies[0].canvas;
        const cut=Math.min(canvas.clientHeight*.21,slider.clientWidth*.024,innerWidth*.032-3);
        chart.style.setProperty('--cut',cut+'px');
        measure();
        skies.forEach((sky,i)=>{
          sky.paint=HourPanorama.build(sky.canvas,cities[i],start,end,i,repaint);
        });
        pose(visual);
      };
      resize.observe(slider);
      function settle(){
        cancelAnimationFrame(frame);
        const from=visual,zero=performance.now();
        if(reduced.matches||Math.abs(from-ms)<1000){pose(ms);return}
        const length=Math.abs(ms-from)>60*MIN?240:145;
        const run=ts=>{
          const phase=Math.max(0,Math.min(1,(ts-zero)/length));
          pose(ms+(from-ms)*(1-phase)**3);
          if(phase<1)frame=requestAnimationFrame(run);
        };
        frame=requestAnimationFrame(run);
      }
      function update(t){
        ms=t;
        const state=check(ms,duration,cities);
        stamp.textContent=clock(parts(ms,zone).minute);
        slider.setAttribute('aria-valuenow',(ms-start)/MIN);
        slider.setAttribute('aria-valuetext',date+' '+timeText(ms,zone));
        skies.forEach(({time,delta,label,phase,readout},i)=>{
          const p=parts(ms,cities[i].zone);
          time.textContent=clock(p.minute);
          const s=HourSky.sunlight(ms,cities[i]);
          const iconName=s.elevation<-6?'night':s.elevation<10?'low':'noon';
          phase.firstChild.setAttribute('href','#i-'+iconName);
          const endLocal=parts(ms+duration*MIN,cities[i].zone);
          readout.textContent=clock(p.minute)+' – '+clock(endLocal.minute)+(endLocal.date!==p.date?' +1':'');
          label.dataset.phase=iconName;
          const repeated=resolve(p.date,p.minute,cities[i].zone).length>1;
          delta.textContent=[p.date!==date?short(p.date):'',repeated?utc(p.offset):''].filter(Boolean).join(' ');
          label.dataset.issue=state.conflicts.some(f=>f.index===i);
          label.setAttribute('aria-description',readout.textContent+' '+delta.textContent);
        });
        message.textContent=fitText(state);
        message.dataset.issue=!!state.conflicts.length;
        const closest=nearest(ms,ranges);
        for(const {a,b,pick,label} of windows){
          const selected=ms>=a&&ms<=b;
          const target=nearest(ms,[[a,b]]);
          pick.setAttribute('aria-pressed',selected);
          pick.classList.toggle('hp-jump',!selected&&target===closest);
          const action=tr('Start at ','改为 ')+timeText(target,zone);
          pick.title=action;
          pick.setAttribute('aria-label',a===b?action:label+' · '+action);
        }
        jump.hidden=true;
        if(!complete&&closest!=null&&closest!==ms){
          jump.hidden=false;
          jump.textContent=tr('Try ','改为 ')+timeText(closest,zone)+' ↗';
          jump.onclick=()=>update(closest);
        }
        const finish=ms+duration*MIN;
        note.textContent=!state.set?tr('Set local hours for each city.','按当地时间设置各城市的方便时段。'):
          !complete?tr('Only cities with hours are checked.','只比较已设时段的城市。'):
          !ranges.length?tr('Try another date or adjust call hours.','请更换日期或调整方便时段。'):
          name(cities[anchor])+' · '+timeText(ms,zone)+' – '+timeText(finish,zone)+(parts(finish,zone).date!==date?' +1':'');
        if(ms<Date.now()-MIN)note.textContent=tr('Past time · ','已过去 · ')+note.textContent;
        const held=slots.findIndex(s=>same(s,slot()));
        saveTime.textContent=held>=0?tr('Saved ','已保存 ')+'ABC'[held]+' · '+tr('Compare','对比'):
          slots.length===3?tr('Compare 3','对比 3 个时间'):tr('+ Save option','＋ 保存备选');
        if(!drag)settle();
      }
      function position(e,dx=0){
        const box=slider.getBoundingClientRect();
        const fraction=Math.max(0,Math.min(1,(e.clientX+dx-box.left)/box.width));
        const raw=start+fraction*(end-start);
        const nearestTick=start+Math.round((raw-start)/(15*MIN))*15*MIN;
        const base=Math.max(start,Math.min(end-15*MIN,nearestTick));
        const target=stops.reduce((best,t)=>Math.abs(raw-t)<Math.abs(raw-best)?t:best,base);
        return {raw,target};
      }
      function point(e){
        if(drag.grabbed&&Math.abs(e.clientX-drag.x)<2)return;
        drag.grabbed=false;
        const {raw,target}=position(e,drag.dx);
        if(target!==ms)update(target);
        // Let the yellow index track the pointer between ticks. Only the
        // release is eased. The labels and checks use the exact snapped time.
        pose(reduced.matches?target:raw);
      }
      function release(cancel){
        const before=drag.ms;
        drag=null;
        slider.classList.remove('hp-moving');
        if(cancel)update(before);else settle();
      }
      slider.onpointerdown=e=>{
        if(drag||e.button!==0)return;
        cancelAnimationFrame(frame);
        const grabbed=stamp.contains(e.target)||grip.contains(e.target);
        const box=slider.getBoundingClientRect();
        const dx=grabbed?(ms-start)/(end-start)*box.width+box.left-e.clientX:0;
        drag={id:e.pointerId,ms,dx,grabbed,x:e.clientX};
        slider.focus({preventScroll:true});
        slider.setPointerCapture(e.pointerId);
        preview.hidden=true;
        slider.classList.add('hp-moving');
        if(!grabbed)point(e);
      };
      slider.onpointermove=e=>{
        if(drag){
          if(drag.id===e.pointerId)point(e);
        }else if(e.pointerType==='mouse'){
          const {target}=position(e);
          const fraction=(target-start)/(end-start);
          preview.hidden=Math.abs(target-ms)/(end-start)*slider.clientWidth<78;
          preview.dataset.time=clock(parts(target,zone).minute);
          preview.style.left=pos(target);
          preview.dataset.side=fraction<.16?'left':fraction>.84?'right':'center';
        }
      };
      preview.hidden=true;
      slider.onpointerleave=()=>preview.hidden=true;
      slider.onpointerup=e=>{
        if(drag?.id===e.pointerId){point(e);release(false)}
      };
      slider.onlostpointercapture=slider.onpointercancel=e=>{
        if(drag?.id===e.pointerId)release(true);
      };
      slider.onkeydown=e=>{
        if(e.key==='Escape'&&drag){e.preventDefault();release(true);return}
        preview.hidden=true;
        if(drag)return;
        if(e.key==='ArrowLeft'||e.key==='ArrowRight')nudge((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?60:15));
        else if(e.key==='Enter'&&windows.length)update(nearest(ms,ranges));
        else if(e.key==='Home') update(start);
        else if(e.key==='End') update(end-15*MIN);
        else return;
        e.preventDefault();
        view.querySelector('.hp-slider').focus({preventScroll:true});
      };
      update(ms);
    }

    function portrait(city,time){
      const canvas=item('canvas','portrait');
      canvas.setAttribute('aria-hidden','true');
      HourSky.paintPortrait(canvas,city,time);
      return canvas;
    }
    function info(title,note){
      view.append(item('h3','subtitle',title),item('p','intro',note));
    }
    function localCell(city,s,report,i){
      const p=parts(s.ms,city.zone), last=parts(s.ms+s.duration*MIN,city.zone);
      const cell=item('div','cell');
      cell.append(item('strong',null,clock(p.minute)),item('span',null,'– '+clock(last.minute)));
      const other=parts(s.ms,cities[anchor].zone).date;
      if(p.date!==other||last.date!==p.date){
        cell.append(item('small',null,short(p.date)+(p.date===last.date?'':' → '+short(last.date))));
      }
      if(resolve(p.date,p.minute,city.zone).length>1||p.offset!==last.offset)
        cell.append(item('small',null,utc(p.offset)+(p.offset===last.offset?'':' → '+utc(last.offset))));
      const f=report.conflicts.find(f=>f.index===i);
      const marker=item('small','flag',f?(f.early>=f.late?tr(delay(f.early)+' early','早 '+delay(f.early)):
        tr(delay(f.late)+' late','晚 '+delay(f.late))):city.hours?tr('Fits','合适'):tr('Hours unset','未设时段'));
      marker.dataset.issue=!!f;
      marker.dataset.unset=!city.hours;
      cell.append(marker);
      return cell;
    }
    function comparisons(){
      if(slots.length>=2)return slots;
      const a=slots[0]||slot();
      return [a,same(a,slot())?{ms:ms+15*MIN,duration}:slot()];
    }
    function compare(){
      const options=comparisons(), suggested=options.length!==slots.length;
      const report=options.map(s=>check(s.ms,s.duration,cities));
      info(suggested?tr('Try two starts','试排两个时间'):tr('Saved options','已保存的备选'),
        suggested?(slots.length===0||same(slots[0],slot())?tr('Your selected time and 15 minutes later.','比较选定时间和推迟 15 分钟的方案。'):
          tr('Your saved time and your current selection.','比较已保存的时间和当前选择。')):
        tr('Times use the current cities and call hours.','按本组当前城市和方便时段比较。'));
      const grid=item('div','matrix');
      grid.style.setProperty('--count',options.length);
      grid.append(item('div','stub',tr('City','城市')));
      options.forEach((s,i)=>{
        const lead=item('div','option'), top=item('div','cap');
        top.append(item('strong',null,'ABC'[i]));
        if(i<slots.length)top.append(button('×','clear',()=>{save(slots.filter((_,n)=>n!==i));show('compare')},
          tr('Remove ','移除 ')+'ABC'[i]));
        const p=parts(s.ms,zone);
        lead.append(top,item('b',null,short(p.date)+' · '+p.date.slice(0,4)),item('span',null,s.duration+unit));
        if(s.ms<Date.now()-MIN)lead.append(item('small','past',tr('Past','已过去')));
        grid.append(lead);
      });
      cities.forEach((city,i)=>{
        const caption=item('div','name');
        caption.append(portrait(city,options[0].ms),item('span',null,name(city)));
        grid.append(caption);
        options.forEach((s,j)=>grid.append(localCell(city,s,report[j],i)));
      });
      grid.append(item('div'));
      options.forEach((s,i)=>grid.append(button(tr('Use ','采用 ')+'ABC'[i],'choose',()=>use(s))));
      view.append(grid);
      if(opts.example)view.append(item('p','note',tr('Exit the example to discard its options. Keep the example in City groups to save them.',
        '退出示例会清除这些备选。在城市组里保存示例组即可保留。')));
      footer.append(suggested?button(tr('Save both','保存两项'),'secondary',()=>{save(options);show('compare')}):
        button(slots.length<3?tr('Pick another','再选时间'):tr('Day view','时间轴'),'secondary',()=>show('day')),
        button(tr('Ask the group','征询大家'),'main',()=>show('share')));
    }
    function weekly(){
      const rows=week(ms,zone), base=parts(ms,zone);
      info(tr('Four weekly calls','连续四周的通话'),
        tr('Keep ','固定 ')+name(cities[anchor])+' '+clock(base.minute)+' · '+duration+unit+
          tr(' each week. Select a date to preview it.','，点日期预览当周时间。'));
      const baseOffsets=cities.map(c=>parts(ms,c.zone).offset);
      let changed=false;
      const table=item('div','weeks');
      for(const r of rows){
        if(!r.choices.length){
          const gap=item('div','gap');
          gap.append(item('b',null,short(r.date)),item('span',null,tr('Skipped local time. Choose another start.','当地时钟跳过此时刻，请另选开始时间。')));
          table.append(gap);
        }
        for(const t of r.choices){
          const b=button(null,'occurrence',()=>moveTo({ms:t,duration}));
          const label=item('div','when');
          label.append(portrait(cities[anchor],t),item('b',null,short(r.date)),item('span',null,weekday.format(iso(r.date))));
          if(r.choices.length>1)label.append(item('small',null,utc(parts(t,zone).offset)));
          const report=check(t,duration,cities);
          const grid=item('div','locals');
          grid.style.setProperty('--size',cities.length);
          grid.dataset.size=cities.length;
          cities.forEach((c,i)=>{
            const time=parts(t,c.zone);
            const cell=item('div','local');
            const label=item('span',null,name(c));
            const sun=HourSky.sunlight(t,c);
            label.prepend(icon(sun.elevation<-6?'night':sun.elevation<10?'low':'noon'));
            cell.append(label,item('b',null,clock(time.minute)));
            if(time.date!==r.date)cell.append(item('small',null,short(time.date)));
            if(time.offset!==baseOffsets[i]){
              cell.append(item('small','shift',utc(time.offset)));
              changed=true;
            }
            grid.append(cell);
          });
          const fit=item('div','weekfit',fitText(report));
          fit.dataset.issue=!!report.conflicts.length;
          b.append(label,grid,fit);
          table.append(b);
        }
      }
      view.append(table);
      view.append(item('p','note',changed?
        tr('Highlighted offsets change after the first call. Check the local times before you agree.','高亮时差与第一周不同，请确认当地时间。'):
        tr('Preview only. No calendar events will be created.','仅供预览，不会创建日历事件。')));
      footer.append(button(tr('Adjust time','调整时间'),'secondary',()=>show('day')),
        button(tr('Use first date','使用首日'),'main',()=>use(slot())));
    }
    function share(){
      const options=comparisons();
      const canDraft=HourHost.supports('chat.addToDraft');
      info(tr('Which time works?','哪个时间方便？'),tr('Only public city names, times and lengths are included.','文案只包含公开城市名、时间和时长。'));
      const choices=item('div','langs'), note=item('p','note');
      const field=item('textarea','text');
      field.setAttribute('aria-label',tr('Message','消息正文'));
      note.setAttribute('role','status');
      const key=JSON.stringify([options,cities.map(c=>c.id),anchor]);
      const messages=draftText.get(key)||{};
      draftText.set(key,messages);
      let language=lang;
      const reset=()=>{
        field.lang=language==='zh'?'zh-CN':'en';
        field.value=messages[language]??poll(options,{cities,anchor,lang:language,h12});
        for(const b of choices.children)b.setAttribute('aria-pressed',b.dataset.lang===language);
        note.textContent=options.some(s=>s.ms<Date.now()-MIN)?tr('One or more times are in the past.','包含已过去的时间。'):'';
        enable();
      };
      for(const key of ['en','zh']){
        const b=button(key==='zh'?'简体中文':'English','lang',()=>{
          messages[language]=field.value;language=key;reset();
        });
        b.dataset.lang=key;choices.append(b);
      }
      view.append(choices,field,note);
      const back=button(tr('Back','返回'),'secondary',()=>show('compare'));
      const copy=button(tr('Copy','复制'),canDraft?'secondary':'main',async()=>{
        try{
          await navigator.clipboard.writeText(field.value);
          note.textContent=tr('Message copied.','文案已复制。');
        }catch{
          field.focus();field.select();
          note.textContent=tr('Copy the selected message.','请复制选中的文案。');
        }
      });
      const inPanel=HourHost.context().surface==='panel';
      let busy=false;
      const draft=button(inPanel?tr('Add to chat draft','加入对话草稿'):tr('Add to new chat draft','加入新对话草稿'),'main',async()=>{
        busy=true;enable();
        const text=field.value;
        try{
          await HourHost.draft(text);lastDraft=text;
          note.textContent=tr('Added to draft. Nothing sent.','已加入草稿，尚未发送。');
        }catch{
          note.textContent=tr('Draft unavailable. Copy the message instead.','草稿不可用，请复制文案。');
        }finally{busy=false;enable()}
      });
      function enable(){
        copy.disabled=!field.value.trim();
        draft.disabled=busy||copy.disabled||field.value===lastDraft;
      }
      field.oninput=()=>{messages[language]=field.value;note.textContent='';enable()};
      footer.append(back,copy);
      if(canDraft)footer.append(draft);
      reset();
    }
    dialog.showModal();
    show(opts.initialPage==='compare'?'compare':'day');
  }
  globalThis.HourPlanner={open};
})();
