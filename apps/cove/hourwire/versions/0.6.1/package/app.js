(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const MIN = 60000;
  const now = () => Math.floor(Date.now()/MIN)*MIN;
  const {parts,check,windows} = HourTime;
  const compact = matchMedia('(max-width:760px),(max-aspect-ratio:6/5)');
  const pad = v => String(v).padStart(2,'0');
  const create = (tag,text,css) => {
    const e = document.createElement(tag);
    if (text!=null) e.textContent = text;
    if (css) e.className=css;
    return e;
  };
  const label = (el,v) => {el.title=v; el.setAttribute('aria-label',v)};
  const button = (title,click,css) => {
    const b=create('button',title,css);
    b.type='button'; b.onclick=click; return b;
  };
  const clone = x => JSON.parse(JSON.stringify(x));
  const group = () => trial?.group || sample?.group || state.groups[state.active];
  const tr = (en,zh) => state.lang==='zh'?zh:en;
  const name = c => c.alias||c[state.lang];
  const city = (id,hours=null) => ({id,alias:'',hours});
  const example = () => ({
    title:'', anchor:2, duration:30, preview:Date.UTC(2027,5,12,12),
    cities:[city('new-york',[480,630]),city('london',[720,840]),city('tokyo',[1140,1290])]
  });
  const localGroup = () => ({title:'',anchor:0,duration:30,preview:null,cities:[city(HourCities.local().id)]});
  let state={active:0,groups:[localGroup()],lang:'en',h12:false,theme:'auto'};
  let preview=false, sample=null, trial=null, model, frozen, clockUI=[], lastLayout='', lastSky='', queuedPlan;
  const undo=[], redo=[];
  let saveFailure=false, toastTimeout, lastWheel=0;
  const current = () => preview&&group().preview!=null ? group().preview : now();
  const expanded = g => g.cities.map(c=>({...HourCities.get(c.id),...c}));
  const groupName = g => g.title||expanded(g).map(name).join(' · ');
  function clockText(minute,h12=state.h12) {
    const hour=Math.floor(minute/60);
    return pad(h12?(hour%12||12):hour)+':'+pad(minute%60);
  }
  const fullTime = minute => clockText(minute)+(state.h12?(minute>=720?' PM':' AM'):'');
  const hoursText = h => h ? h.map(x=>fullTime(x%1440)).join(' – ') : tr('Hours unset','未设时段');
  const locale = () => tr('en-US','zh-CN');
  const dates=new Map();
  function formatDate(date,short=false) {
    const key=state.lang+short+date;
    if(!dates.has(key)) {
      const result = new Date(date+'T12:00Z').toLocaleDateString(locale(),{
        weekday:'short', year:short?undefined:'numeric', month:'short', day:'numeric', timeZone:'UTC'
      });
      if(dates.size>120) dates.clear();
      dates.set(key,result);
    }
    return dates.get(key);
  }
  function toast(msg) {
    const el=$('toast');
    clearTimeout(toastTimeout);
    el.hidden=false; el.textContent=msg;
    toastTimeout=setTimeout(()=>el.hidden=true,3600);
  }
  function persist() {
    HourHost.save(state).then(()=>saveFailure=false).catch(err=>{
      if(!saveFailure) toast(err.code==='stale'?
        tr('Another window changed this group. Reopen to save.','另一窗口已更改此组，请重新打开后保存。'):
        tr('Changes are in this window only. Check storage access.','更改仅保留在当前窗口，请检查存储权限。'));
      saveFailure=true;
    });
  }
  function snapshot() {
    const copy=clone({state,preview,sample,trial});
    state.groups.forEach((g,i)=>HourInvite.rememberDraft(g,copy.state.groups[i]));
    if(sample) HourInvite.rememberDraft(sample.group,copy.sample.group);
    if(trial) HourInvite.rememberDraft(trial.group,copy.trial.group);
    return copy;
  }
  function restore(s) {({state,preview,sample,trial}=s); render(); }
  function complete(before,merge=false,animate=false) {
    if(JSON.stringify(before)===JSON.stringify({state,preview,sample,trial})){
      render(); return;
    }
    if(!merge || !undo.length)undo.push(before);
    if(undo.length>60)undo.shift();
    redo.length=0;
    if(JSON.stringify(before.state)!==JSON.stringify(state))persist();
    render(animate);
    announce();
  }
  function change(fn,animate=false,merge=false) {
    if(dial.busy)return;
    const before=snapshot();
    fn(group());
    complete(before,merge,animate);
  }
  function history(back) {
    const src=back?undo:redo;
    if(!src.length||dial.busy)return;
    (back?redo:undo).push(snapshot());
    $('toast').hidden=true;
    const before=state;
    restore(src.pop());
    if(trial)guide.open();
    if(JSON.stringify(before)!==JSON.stringify(state))persist();
    announce();
  }
  function setTime(ms,duration) {
    preview=true;
    group().preview=ms;
    if(duration)group().duration=duration;
  }
  function adjust(ms,duration) {change(()=>setTime(ms,duration),true)}
  function step(minutes,wheel=false) {
    const t=performance.now();
    change(()=>setTime(current()+minutes*MIN),true,wheel&&lastWheel>0&&t-lastWheel<320);
    lastWheel=wheel?t:0;
  }
  function announce(){
    $('announce').textContent=model.cities.map((c,i)=>name(c)+' '+fullTime(model.times[i].minute)).join(', ')+'. '+$('fit').textContent;
  }

  // Keep the sky on continuous solar time even while the readouts detent.
  // Image loads can finish mid-drag. Redraw the latest pose, never a stale one.
  let scene;
  const redrawSky=()=>{if(scene)paintSky(scene.ms,scene.shift,true)};
  function paintSky(ms,shift,force=false){
    if(!model)return;
    const key=Math.round(ms/5000)+'/'+Math.round(shift*140)+'/'+model.anchor+'/'+lastLayout;
    if(key===lastSky&&!force)return;
    lastSky=key;
    scene={ms,shift};
    HourSky.draw($('sky'),model.cities,ms,model.anchor,redrawSky,shift);
  }
  let smallDial;
  function wireOrigins(){
    const parent=$('surface').getBoundingClientRect();
    const scale=1600/parent.width, vertical=1000/parent.height;
    smallDial=null;
    if(!compact.matches){
      for(const ui of clockUI)ui.bottom=(ui.value.getBoundingClientRect().bottom-parent.top-2)*vertical;
      return;
    }
    const box=$('turn').getBoundingClientRect();
    smallDial={top:(box.top-parent.top)*vertical,h:box.height*vertical,left:570,right:868};
    for(const ui of clockUI){
      const b=ui.caption.getBoundingClientRect();
      ui.sx=(b.right-parent.left+5)*scale;
      ui.sy=(b.top-parent.top+b.height/2)*vertical;
      smallDial.left=Math.max(smallDial.left,ui.sx+22);
      smallDial.right=Math.min(smallDial.right,(ui.value.getBoundingClientRect().left-parent.left-7)*scale);
    }
  }
  function phoneWires(x,y,tension,lag){
    const bend=smallDial.top-10;
    const end=smallDial.top+(y-655)/280*smallDial.h;
    clockUI.forEach(({sx,sy,wire},i)=>{
      const space=Math.max(0,smallDial.right-smallDial.left);
      const gap=Math.min(64,space/clockUI.length);
      const mid=(smallDial.right+smallDial.left)/2;
      const lane=mid+((clockUI.length-1)/2-i)*gap+Math.min(28,gap*.45)*(tension-lag)*.65;
      // Keep the bundle in the gutter. Fan out toward the grip only
      // after clearing the bottom row, even at the limit of a long pull.
      const elbow=bend-16, cy=sy+(bend-sy)*.17;
      const ex=x*.57+lane*.43, ey=end-11;
      const d='M'+sx+' '+sy+' C'+[lane,sy,lane,cy,lane,elbow].join(' ')+
        ' C'+[lane,bend+15,ex,ey,x,end].join(' ');
      const tail=' C'+[ex,ey+8,lane-13,bend+15,lane-13,elbow].join(' ')+
        ' C'+[lane-13,cy,lane-13,sy,sx,sy].join(' ')+' Z';
      wire.setAttribute('d',i===model.anchor?d+tail:d);
    });
  }
  function pose(ms,x,y,tension,lag,pull){
    paintSky(ms,Math.tanh(pull*.49+lag*.53));
    if(smallDial)return phoneWires(x,y,tension,lag);
    clockUI.forEach(({x:cx,wire,bottom:cy},i)=>{
      const dx=x-cx, dy=y-cy;
      const slack=1-tension*.93;
      const lift=Math.max(dy*.54,36)*slack;
      const bend=lag*Math.min(76,Math.abs(dx)*.18+26);
      const clearance=Math.max(0,Math.abs(dx)-420)*.07*tension;
      const ax=cx+dx*.285*(1-slack)-bend*.45, ay=cy+dy*.32+lift;
      const bx=cx+dx*(.69+.16*slack)-bend, by=y-dy*.29-24*slack-clearance;
      const d='M'+cx+' '+cy+' C'+[ax,ay,bx,by,x,y].join(' ');
      if(i===model.anchor){
        // Widen the ribbon normal to its chord, including a vertical pull.
        const length=Math.hypot(dx,dy)||1;
        const nx=dy/length, ny=-dx/length;
        const width=18-6*tension;
        wire.setAttribute('d',d+' C'+[bx+width*nx,by+width*ny,ax+nx*2,ay+ny*2,cx,cy].join(' ')+'Z');
      }else wire.setAttribute('d',d);
    });
  }
  const dial=new HourDial($('turn'),{
    begin:snapshot,
    read(ms){
      for(const [i,ui] of clockUI.entries()){
        const minute=parts(ms,model.cities[i].zone).minute;
        const value=clockText(minute);
        if(ui.number.textContent!==value)ui.number.textContent=value;
        if(state.h12)ui.suffix.textContent=minute<720?'AM':'PM';
      }
    },
    preview(ms) { setTime(ms);render(false,true); },
    commit(before) { complete(before); },
    cancel:restore,step,pose
  });
  function options(){
    const {cities,ms,anchor,duration}=model;
    return {cities,ms,anchor,duration,lang:state.lang,h12:state.h12};
  }
  // A proposal is a detached group. Its clock, planner, invite and Chat
  // snapshot all read the same instants, but only Keep writes a new group.
  function propose(intent,source,result,ctx){
    const {slot,slots}=result;
    const g={title:'',preview:slot.ms,duration:slot.duration,anchor:result.anchor,slots:clone(slots),
      cities:result.cities.map(({id,hours,alias})=>({id,hours,alias}))};
    change(()=>{
      trial={group:g,wasPreview:trial?.wasPreview??preview,source,base:slot.ms,
        priorDuration:intent.kind==='duration'?ctx.duration:null,
        delta:intent.kind==='shift'?intent.minutes:0,note:result.note||'',hours:JSON.stringify(g.cities)};
      preview=true;
    },'guide');
  }
  function choose(index){
    const slot=group().slots?.[index];
    if(!slot)return;
    change(()=>{
      if(trial){trial.base=slot.ms;trial.delta=0;trial.priorDuration=null}
      setTime(slot.ms,slot.duration);
    },'guide');
  }
  function endTrial(save){
    if(!trial||dial.busy)return;
    change(g=>{
      if(save){
        state.active=state.groups.push(g)-1;
        sample=null;preview=true;
      }else preview=trial.wasPreview;
      trial=null;
    },'guide');
    if(save)toast(tr('Added to city groups.','已添加到城市组。'));
  }
  const guide=HourGuide.create({tr,name,formatDate,fullTime,toast,options,
    live:()=>!preview,groupId:()=>state.active,
    now,propose,choose,endTrial,compare:()=>openPlanner('compare'),
    nearest:()=>HourOptions.nearest(options()),
    repair:ms=>change(()=>setTime(ms),'guide'),
    busy:()=>dial.busy||!!document.querySelector('dialog[open]')});
  function editDate(index,focusTime){
    HourDate.open({...options(),index,focusTime,onApply:ms=>adjust(ms)});
  }
  function openPlanner(page){
    if(dial.busy)return;
    closeSheet();
    HourPlanner.open({
      ...options(), example:!!sample&&!trial, slots:group().slots||[], initialPage:page,
      onUse:(ms,duration)=>{
        const index=group().slots?.findIndex(s=>s.ms===ms&&s.duration===duration);
        if(trial&&index>=0)choose(index);
        else adjust(ms,duration);
        chosen=selectionKey();
        actions();
      },
      onSave:slots=>change(g=>{g.slots=slots}),
      onEdit:(index,ms,refreshPlan)=>HourPicker.open({
        ...options(),ms,index,
        onApply:(cities,anchor)=>{
          change(g=>{g.cities=cities;g.anchor=anchor});
          refreshPlan(options());
        }
      })
    });
  }
  function newGroup(){
    if(trial){guide.open();return}
    HourPicker.open({...options(),cities:[],index:null,anchor:0,onApply:cities=>change(()=>{
      state.active=state.groups.push({title:'',anchor:0,duration:30,preview:null,cities})-1;
      sample=null;preview=false;
    })});
  }
  function toggleSample(){
    if(trial){guide.open();return}
    chosen='';
    change(()=>{
      if(sample){preview=sample.wasPreview;sample=null}
      else {sample={group:example(),wasPreview:preview};preview=true}
    });
  }
  function editCity(index){
    HourPicker.open({...options(),index,onNewGroup:newGroup,onApply:(cities,anchor)=>change(g=>{
      g.cities=cities;g.anchor=anchor;
    })});
  }
  function switchCity(index) {
    if(group().anchor===index) {editCity(index);return}
    change(g=>g.anchor=index);
    toast(tr('Dial set to ','已切换表盘基准至 ')+name(model.cities[index]));
  }
  function buildClocks(){
    const positions=[[],[[783,486]],[[448,510],[1080,555]],[[349,516],[758,493],[1160,584]],
      [[234,556],[602,490],[938,520],[1250,600]]][model.cities.length];
    $('clocks').replaceChildren();$('wires').replaceChildren();
    clockUI=model.cities.map((city,index)=>{
      const [x,y]=positions[index];
      const node=create('section',null,'place');
      node.style.left=x/16+'%';node.style.top=y/10+'%';
      const caption=button(name(city),()=>switchCity(index),'cityName');
      const value=button(null,()=>editDate(index,true),'cityTime');
      const edit=button('',()=>editCity(index),'edit');
      edit.innerHTML='<svg aria-hidden="true"><use/></svg>';
      const day=create('div',null,'day');
      const number=create('span'), suffix=create('small');
      value.append(number,suffix);
      node.append(caption,value,day,edit);
      $('clocks').append(node);
      const wire=document.createElementNS('http://www.w3.org/2000/svg','path');
      wire.setAttribute('stroke-width','4');
      wire.setAttribute('stroke-linejoin','round');
      $('wires').append(wire);
      return {node,caption,value,edit,day,number,suffix,wire,x,y};
    });
  }
  function conflictText(problem) {
    const c=name(model.cities[problem.index]);
    const {early,late}=problem;
    const minutes=Math.max(early,late), hour=Math.floor(minutes/60);
    const diff=[hour?hour+tr(' h',' 小时'):'',minutes%60?minutes%60+tr(' min',' 分钟'):''].filter(Boolean).join(' ');
    return early>=late?tr(c+' starts '+diff+' early',c+' 早了 '+diff):
      tr(c+' ends '+diff+' late',c+' 晚了 '+diff);
  }
  function statusText() {
    const {result,cities}=model;
    if(!result.set)return tr('Set call hours','设置方便时段');
    if(result.conflicts.length){
      const main=result.conflicts.reduce((a,b)=>a.early+a.late>b.early+b.late?a:b);
      return conflictText(main);
    }
    if(result.set<cities.length){
      const unset=cities.filter(c=>!c.hours).map(name);
      const who=unset.length===1?unset[0]:unset.length;
      return tr(result.set+' fit · '+who+' unset',result.set+' 地合适 · '+who+' 未设');
    }
    return tr('Fits '+result.set+' of '+cities.length+' windows',result.set+' 地时段均合适');
  }
  // Keep an explicit Planner choice actionable even when it reuses the
  // time already on the dial. It belongs only to the current view.
  let chosen='';
  function selectionKey(){
    return JSON.stringify([model.ms,model.duration,model.cities.map(c=>[c.id,c.hours])]);
  }
  function actions(){
    const {cities,result}=model;
    const selected=chosen===selectionKey();
    const ready=!!trial || selected || (preview && !sample && cities.length>1 &&
      result.set===cities.length && !result.conflicts.length);
    const primary=ready?'invite':'planner';
    const mobile=compact.matches;
    const layout=primary+(mobile?'-compact':'');
    if($('surface').dataset.actions!==layout){
      $('surface').dataset.actions=layout;
      // Use the same controls in both positions so a draft remains reachable
      // even when a preferred window has not been entered or is missed.
      const top=mobile||ready?'planner':'invite';
      $('top').insertBefore($(top),$('undo'));
      $('actions').append($(top==='planner'?'invite':'planner'));
    }
    const find=cities.length>1?tr('Find a time','找共同时间'):tr('Plan a call','计划通话');
    const count=group().slots?.length||0;
    for(const el of document.querySelectorAll('.planner-open')){
      el.classList.toggle('primary-action',!ready);
      el.querySelector('span').textContent=ready?tr('Planner','排期'):find;
      const badge=el.querySelector('small');
      badge.hidden=!count;
      badge.textContent=count;
    }
    $('invite').classList.toggle('primary-action',ready);
    $('invite').querySelector('b').textContent=ready?tr('Draft invite','起草邀请'):tr('Invite','邀请');
  }
  function render(animate=false,dragging=false){
    const g=group(), ms=current(), cities=expanded(g), {anchor,duration}=g;
    const times=cities.map(c=>parts(ms,c.zone)), {date,minute}=times[anchor];
    const zone=cities[anchor].zone;
    const result=check(ms,duration,cities);
    const schedule=result.set?windows(date,zone,duration,cities):{ranges:[],longest:0};
    model={ms,anchor,duration,cities,times,result,schedule,zone,date};
    const layout=JSON.stringify([cities.map(c=>[c.id,c.alias]),state.lang]);
    if(lastLayout!==layout){lastLayout=layout;buildClocks()}
    if(!dragging){
      document.documentElement.lang=tr('en','zh-CN');
      const dark=state.theme==='dark'||(state.theme==='auto'&&
        (document.documentElement.dataset.coveTheme|| (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark');
      document.documentElement.dataset.tone=dark?'dark':'light';
    }
    for(const [i,ui] of clockUI.entries()) {
      const c=cities[i], t=times[i], title=name(c);
      if(!dragging){
        ui.wire.setAttribute('fill',i===anchor?'#ffea10':'none');
        ui.wire.setAttribute('stroke',i===anchor?'#ffea10':'#fff0d4');
        label(ui.caption,i===anchor?tr('Edit ','编辑 ')+title:tr('Set dial to ','表盘基准设为 ')+title);
        ui.caption.setAttribute('aria-pressed',i===anchor);
      }
      const sun=HourSky.sunlight(ms,c);
      const phase=sun.elevation < -6?'night':sun.elevation < 10?'low':'noon';
      const light=phase==='night'?tr('Night','夜晚'):phase==='noon'?tr('Day','白天'):
        sun.evening?tr('Dusk','黄昏'):tr('Dawn','清晨');
      if(!dragging||ui.light!==light){
        ui.light=light;
        ui.edit.querySelector('use').setAttribute('href','#i-'+phase);
        label(ui.edit,tr('Edit ','编辑 ')+title+' · '+light);
      }
      ui.number.textContent=clockText(t.minute);
      ui.suffix.textContent=state.h12?(t.minute<720?'AM':'PM'):'';
      ui.suffix.hidden=!state.h12;
      label(ui.value,title+' · '+formatDate(t.date)+' · '+fullTime(t.minute));
      const day=t.date!==date?formatDate(t.date,true):'';
      const repeated=parts(ms-60*MIN,c.zone).offset!==t.offset || parts(ms+60*MIN,c.zone).offset!==t.offset;
      ui.day.textContent=[day, repeated?'UTC'+(t.offset>=0?'+':'')+t.offset/60:''].filter(Boolean).join(' · ');
      ui.day.hidden=!ui.day.textContent;
    }
    $('date').querySelector('span').textContent=formatDate(date);
    $('turn').setAttribute('aria-valuenow',minute);
    $('turn').setAttribute('aria-valuetext',formatDate(date)+' · '+fullTime(minute));
    $('mode').textContent=preview?tr('↺ Now','↺ 现在'):
      g.preview!=null?tr('Resume ','继续 ')+formatDate(parts(g.preview,zone).date,true):tr('● Live','● 实时');
    $('mode').disabled=!preview&&g.preview==null;
    label($('mode'),preview?tr('Return to now','回到现在'):g.preview!=null?
      tr('Resume ','继续预览 ')+formatDate(parts(g.preview,zone).date):tr('Live','实时'));
    $('fit').textContent=statusText();
    label($('fit'),$('fit').textContent+' · '+tr('Call hours','方便时段'));
    $('fit').dataset.issue=!!result.conflicts.length;
    if(!dragging){
      $('undo').querySelector('span').textContent=tr('Undo','撤销');
      label($('undo'),tr('Undo','撤销'));$('undo').disabled=!undo.length;
      $('add').querySelector('b').textContent=cities.length<4?tr('Add city','添加城市'):tr('Replace','更换城市');
      actions();
      const ref=name(cities[anchor]);
      $('reference').textContent=tr(ref+' time',ref+'时间');
      label($('reference'),tr('Reference city and call hours','基准城市和方便时段'));
      $('turn').setAttribute('aria-label',$('reference').textContent);
      $('hint').textContent=tr('Drag the dial or tap a mark','拖动表盘，或轻点刻度选时');
      $('sample').hidden=!!trial||(!sample&&cities.length>1);
      $('sample').textContent=sample?tr('Exit example','退出示例'):tr('Try three cities','三城示例');
      $('length').querySelector('span').textContent=duration+tr(' min',' 分钟');
      $('minus').textContent=tr('−15 min','−15 分');
      $('plus').textContent=tr('+15 min','+15 分');
      for(const id of ['brand','groups'])label($(id),tr('City groups and settings','城市组与设置'));
      label($('close'),tr('Close','关闭'));
    }
    guide.sync(trial,g.slots||[],dragging);
    if(!dragging)wireOrigins();
    dial.sync({ms,zone,h12:state.h12,compact:compact.matches,hasHours:!!result.set,
      confident:result.set===cities.length,ranges:schedule.ranges,duration,proposal:trial?.base},animate);
  }
  function resize(){
    const w=$('surface').clientWidth;
    const scale=Math.max(.55,Math.min(1.7,devicePixelRatio*w/1600));
    for(const [id,h] of [['sky',920],['dial',280]]){
      const canvas=$(id);
      canvas.width=Math.round(1600*scale);canvas.height=Math.round(h*scale);
    }
    lastSky='';
    if(model)render();
  }
  // Switching to the compact layout can change the height of the surface.
  // Finish the current observer delivery before rebuilding the canvas and controls.
  let resizeFrame;
  new ResizeObserver(()=>{
    if(resizeFrame)return;
    resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;resize()});
  }).observe($('surface'));
  resize();

  const sheet=$('sheet'),contents=$('contents');
  function closeSheet() {if(sheet.open)sheet.close()}
  function show(title){
    contents.replaceChildren();$('title').textContent=title;
    if(!sheet.open) sheet.showModal();
    contents.scrollTop=0;
  }
  const row=(...els)=>{
    const line=create('div',null,'row');line.append(...els);contents.append(line);return line;
  };
  const put=(tag,text,css)=>{const node=create(tag,text,css);contents.append(node);return node};
  const line=(text,detail,click)=>{
    const b=button('',click,'line');
    b.append(create('b',text),create('small',detail));contents.append(b);
  };
  function groups(){
    show(tr('City groups','城市组'));
    if(trial){
      put('p',tr('Keep this preview or return to your earlier clocks before switching groups.',
        '切换城市组前，请保存当前预览或恢复原表盘。'));
      row(button(tr('Back','返回'),closeSheet),
        button(tr('Discard','放弃预览'),()=>{closeSheet();endTrial(false)}),
        button(tr('Save as group','存为新组'),()=>{closeSheet();endTrial(true)},'primary'));
      return;
    }
    state.groups.forEach((g,index)=>{
      line((!sample&&index===state.active?'✓  ':'')+groupName(g),g.title?expanded(g).map(name).join(' · '):
        g.cities.length+tr(g.cities.length===1?' city':' cities',' 个城市'),()=>{
          closeSheet();
          if(sample||index!==state.active) change(()=>{
            preview=sample&&index===state.active?sample.wasPreview:false;
            sample=null;state.active=index;
          });
        });
    });
    row(button(tr('+ New group','＋ 新建组'),()=>{
      closeSheet();
      newGroup();
    },'primary'),sample?button(tr('Keep example','保存示例组'),()=>{
      change(g=>{state.active=state.groups.push(g)-1;sample=null});
      manageGroup();
    }):button(tr('Manage current','管理当前组'),manageGroup));
    put('h3',tr('Preferences','偏好设置'));
    const pref=(key,value,text)=>button(text,()=>{
      change(()=>state[key]=value);groups();
    },state[key]===value?'selected':'');
    row(pref('lang','en','English'),pref('lang','zh','简体中文'));
    row(pref('h12',false,tr('24-hour','24 小时制')),pref('h12',true,tr('12-hour','12 小时制')));
    row(pref('theme','auto',tr('System','跟随系统')),pref('theme','light',tr('Light','浅色')),pref('theme','dark',tr('Dark','深色')));
    put('h3',tr('Quick actions','快捷操作'));
    row(button($('sample').textContent,()=>{closeSheet();toggleSample()}),button(tr('Redo','重做'),()=>{closeSheet();history(false)}));
    contents.lastElementChild.lastElementChild.disabled=!redo.length;
    put('p',tr('Select a name to change the reference city, a clock to type a time, or the sun or moon to edit call hours. Drag the dial or use ← → for 15 minutes and Shift + ← → for an hour.',
      '点城市名切换基准，点数字输入时间，点太阳或月亮编辑方便时段。拖动表盘或使用左右键调整 15 分钟，按住 Shift 可调整一小时。'),'note');
  }
  function manageGroup(){
    show(tr('Manage group','管理城市组'));
    const title=create('input');title.value=group().title;title.maxLength=48;
    title.placeholder=tr('Group name','组名');label(title,title.placeholder);row(title);
    for(const [i,c] of model.cities.entries())line(name(c),hoursText(c.hours),()=>{closeSheet();editCity(i)});
    const save=()=>{closeSheet();change(g=>g.title=title.value.trim())};
    title.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save()};
    row(button(tr('Save','保存'),save,'primary'),button(tr('Duplicate','复制此组'),()=>{
      change(g=>{state.active=state.groups.push({...clone(g),title:tr('Copy','副本')+' · '+groupName(g).slice(0,32)})-1});
      manageGroup();
    }));
    const remove=button(tr('Remove group','删除组'),()=>{
      show(tr('Remove this group?','删除这个城市组？'));put('p',groupName(group()));
      row(button(tr('Cancel','取消'),manageGroup),button(tr('Remove','删除'),()=>{
        change(()=>{state.groups.splice(state.active,1);state.active=0;preview=false});
        groups();
      },'primary'));
    },'danger');
    remove.disabled=state.groups.length===1;
    row(button(tr('Back','返回'),groups),remove);
  }
  function duration(){
    show(tr('Call length','通话时长'));
    const use=n=>{closeSheet();adjust(model.ms,n)};
    row(...[15,30,45,60].map(n=>button(n+tr(' min',' 分钟'),()=>use(n),n===model.duration?'selected':'')));
    put('h3',tr('Custom minutes','自定义分钟数'));
    const input=create('input');
    input.value=model.duration;input.inputMode='numeric';input.maxLength=3;
    label(input,tr('Minutes','分钟'));
    const apply=()=>{
      if(!Number.isInteger(+input.value)||+input.value<1||+input.value>180) {
        input.setCustomValidity(tr('Choose 1–180 minutes.','请填写 1 到 180 分钟。'));input.reportValidity();return;
      }
      use(+input.value);
    };
    input.oninput=()=>input.setCustomValidity('');
    input.onkeydown=e=>{if(e.key==='Enter')apply()};
    row(input,button(tr('Apply','应用'),apply,'primary'));
    contents.append(button(tr('Compare call hours','查看方便时段'),availability,'block'));
  }
  function availability(){
    show(tr('Call hours','方便时段'));
    const {cities,times,anchor,result,ms,duration:len,schedule,zone}=model;
    const stamp=t=>{
      const local=parts(t,zone);
      const repeated=HourTime.resolve(local.date,local.minute,zone).length>1;
      return fullTime(local.minute)+(repeated?' UTC'+(local.offset>=0?'+':'')+local.offset/60:'');
    };
    const use=(t,n)=>()=>{closeSheet();adjust(t,n)};
    put('div',statusText(),'summary');
    if(!result.set) put('p',tr('Set a daily window in each city’s own local time.','在每个城市按当地时间设置每天的方便时段。'));
    const nearest=schedule.ranges.map(([a,b])=>Math.max(a,Math.min(b,ms)))
      .sort((a,b)=>Math.abs(a-ms)-Math.abs(b-ms)||b-a)[0];
    if(result.conflicts.length){
      if(nearest!=null){
        contents.append(button(tr('Start at ','改为 ')+stamp(nearest)+' · '+name(cities[anchor]),use(nearest),'primary block'));
      } else {
        put('p',tr('No shared start for this duration today.','所选日期没有足够长的共同时间。'));
        if(schedule.longest>0) contents.append(button(tr('Try ','尝试 ')+schedule.longest+tr(' min at ',' 分钟 · ')+stamp(schedule.at),use(schedule.at,schedule.longest),'primary block'));
      }
      if(result.shorter>0&&(ms!==schedule.at||result.shorter!==schedule.longest))contents.append(button(tr('Keep ','保留 ')+stamp(ms)+' · '+result.shorter+tr(' min',' 分钟'),use(ms,result.shorter),'block'));
    }
    if(result.set&&schedule.ranges.length){
      put('h3',tr('Possible starts · ','可开始时间 · ')+name(cities[anchor]));
      for(const [a,b] of schedule.ranges){
        const btn=button(stamp(a)+(a===b?'':' – '+stamp(b)),use(a),'block');
        contents.append(btn);
      }
    }
    contents.append(button(tr('Open the 7-day planner','查看七天排期'),openPlanner,'block'));
    put('h3',tr('Edit a city’s daily hours','编辑每日方便时段'));
    cities.forEach((c,i)=>{
      const f=result.conflicts.find(x=>x.index===i);
      const t=times[i], end=parts(ms+len*MIN,c.zone);
      const text=name(c)+'   '+fullTime(t.minute)+' – '+fullTime(end.minute)+(end.date!==t.date?' +1':'');
      line(text,hoursText(c.hours)+(f?' · '+conflictText(f):''),()=>{closeSheet();editCity(i)});
    });
    const fit=()=>{
      let next=schedule.ranges.filter(([,b])=>b>=ms).map(([a])=>Math.max(ms,a))[0];
      if(next!=null){use(next)();return}
      const tomorrow=HourTime.addDays(model.date,1);
      const t=windows(tomorrow,zone,len,cities).ranges[0]?.[0];
      show(tr('Tomorrow','次日'));
      put('p',formatDate(tomorrow)+' · '+name(cities[anchor]));
      if(t!=null)row(button(tr('Try ','尝试 ')+stamp(t),use(t),'primary'));
      else put('p',tr('No matching start tomorrow.','次日也没有合适的时间。'));
      row(button(tr('Back','返回'),availability),button(tr('Change date','修改日期'),()=>{closeSheet();editDate(anchor,false)}));
    };
    row(button(tr('Change date','修改日期'),()=>{closeSheet();editDate(anchor,false)}),
      button(tr('Duration','时长'),duration));
    if(result.set&&result.conflicts.length)row(button(tr('Next fit','下个合适时间'),fit));
    put('p',tr('Only entered hours are checked. Calendar availability is unknown.','只比较已设置的时段，未读取日历空闲状态。'),'note');
  }
  function reference(){
    show(tr('Reference city','基准城市'));
    put('p',tr('Changing the dial’s time zone keeps the same instant.','切换表盘时区，实际时刻保持不变。'));
    model.cities.forEach((c,i)=>line((i===model.anchor?'✓  ':'')+name(c),fullTime(model.times[i].minute)+' · '+c.zone,()=>{
      closeSheet();if(i!==model.anchor)switchCity(i);
    }));
    row(button(tr('Call hours','方便时段'),availability),button(tr('Groups & settings','城市组与设置'),groups));
  }
  function onHandoff(plan){
    if(!model||trial||document.querySelector('dialog[open]')||dial.busy){
      queuedPlan=plan;return;
    }
    queuedPlan=null;
    show(tr('Continue this proposal?','继续编辑这个提议？'));
    put('p',plan.cities.map(c=>c[state.lang]+' '+fullTime(parts(plan.ms,c.zone).minute)).join(' · '));
    put('p',tr('Open in a new group. Your current plan stays here.','在新城市组中打开，保留当前方案。'));
    row(button(tr('Cancel','取消'),closeSheet),button(tr('Continue','继续'),()=>{
      closeSheet();
      change(()=>{
        sample=null;
        state.active=state.groups.push({title:tr('From Chat','来自对话'),cities:plan.cities.map(c=>city(c.id)),anchor:plan.anchor,
          duration:plan.duration,preview:plan.ms})-1;
        preview=true;
      });
    },'primary'));
  }
  function refresh(){
    if(!model||dial.busy||document.querySelector('dialog[open]'))return;
    if(queuedPlan&&!trial)onHandoff(queuedPlan);
    if(!preview&&now()!==model.ms)render();
  }
  for(const b of document.querySelectorAll('.planner-open')) b.onclick=openPlanner;
  $('sample').onclick=toggleSample;
  $('groups').onclick=$('brand').onclick=groups;
  $('close').onclick=closeSheet;
  sheet.onclick=e=>{
    if(e.target!==sheet)return;
    const b=sheet.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSheet();
  };
  $('date').onclick=()=>editDate(model.anchor,false);
  $('add').onclick=()=>editCity(null);
  $('mode').onclick=()=>change(()=>trial?setTime(now()):preview=!preview,trial?'guide':false);
  $('undo').onclick=()=>history(true);
  $('minus').onclick=()=>step(-15);$('plus').onclick=()=>step(15);
  $('length').onclick=duration;
  $('fit').onclick=availability;
  $('reference').onclick=reference;
  $('invite').onclick=async()=>{
    frozen=options();
    try {await HourInvite.open({...frozen,group:group(),live:!preview,onReview:()=>HourHost.review()})}
    finally{frozen=null;refresh()}
  };
  window.addEventListener('keydown',e=>{
    if(!model||dial.busy||e.defaultPrevented||document.querySelector('dialog[open]'))return;
    if(e.target.matches?.('textarea,input,select')||e.isComposing)return;
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();guide.open(true);return}
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
      e.preventDefault();history(!e.shiftKey);
    }else if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();step((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?60:15));
    }else if(e.key==='Home'&&document.activeElement===$('turn')){
      e.preventDefault();change(()=>trial?setTime(now()):preview=false);
    }
  });
  $('surface').inert=true;
  HourHost.init({getSnapshot:()=>frozen||options(),onHandoff,onContext:ctx=>{
    if(model&&!dial.busy){guide.offer(ctx);render()}
  },onError:toast})
    .then(saved=>{
      if(saved?.groups?.length && saved.groups[saved.active]&&saved.groups.every(g=>
        g.cities?.length>0&&g.cities.length<=4&&g.cities[g.anchor]&&g.cities.every(c=>HourCities.get(c.id)))) {
        state=saved;preview=false;
      }
    }).catch(()=>{
      toast(tr('Could not load saved groups. This is a temporary view.','无法读取城市组，此次使用为临时预览。'));
    }).finally(()=>{
      if(!globalThis.cove && location.hash==='#example'){
        sample={group:example(),wasPreview:false};preview=true;
      }
      render();$('surface').inert=false;
      guide.offer(HourHost.context());
      if(!globalThis.cove&&(location.hash==='#ask'||(sample&&!location.hash)))guide.open();
      setInterval(refresh,1000);
      document.addEventListener('visibilitychange',refresh);
      document.addEventListener('close',refresh,true);
    });
})();
