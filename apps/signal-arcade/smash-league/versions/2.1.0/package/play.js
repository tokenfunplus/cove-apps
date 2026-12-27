"use strict";
(()=>{
  const {ui:u,save,restore,audio,volume,changeLanguage,sound,message,select,start,fire,human,update,menu,next,draft,upgrade}=Cabinet;
  const {clamp}=League;
  const canvas=document.getElementById('court'),zones=document.getElementById('zones'),loader=document.getElementById('loading');
  let loaded=false,last=0,padKeys=[],xAxis=0,yAxis=0,signature='',queued=false;
  const held=new Set(),{act,careerAction}=Cabinet;
  function aim(amt){if(human()&&u.s.phase==='ready')u.aim+=amt}
  function playable(){return !u.modal&&u.scene==='match'&&u.intro<=0&&human()}
  function choose(i){
    if(u.mode===1&&u.slot===1)u.rival=i;
    else if(u.mode===2){
      const at=u.team.indexOf(i);
      if(at>=0)u.team[at]=u.team[u.slot];
      u.team[u.slot]=i;u.hero=u.team[0];
    }else{u.hero=i;u.team=Arena.squad(i)}
    u.selectTime=u.clock;sound('chime',.28,1+i*.03);save()
  }
  function mode(i){u.mode=(i+League.modes.length)%League.modes.length;u.slot=0;u.modal='';u.focus='';sound('wind')}
  function map(n,exact=false){
    if(u.mode===0){u.modal='records';return}
    if(u.mode===4){message('One shared challenge per UTC day|每日 UTC 零点换题|毎日 UTC 0時に更新');return}
    if(u.mode===6)u.route=exact?n:(u.route+n+League.relays.length)%League.relays.length;
    else if(u.mode===3){
      if(exact&&n%2===0){message('Pick a BOSS arena|请选择首领赛场|ボスのいるアリーナを選択');return}
      u.champ=exact?Math.floor(n/2):(u.champ+n+8)%8;
    }else u.stage=exact?n:(u.stage+n+16)%16;
    u.modal=''
  }
  function escape(){
    if(u.modal){u.modal=u.resume;u.resume='';u.focus='';return}
    if(u.scene==='menu')return;
    if(u.scene==='club'){if(u.page)u.page=0;else careerAction('home');return}
    if(u.scene==='replay'||u.scene==='comic'){u.scene='result';u.focus='';return}
    if(u.scene==='match'){Booth.stop();u.modal='pause';u.drag=null;u.focus=''}
    else if(u.scene==='result')menu()
  }
  const helpPages=6;
  const actions={
    synergies:()=>{u.resume=u.modal;u.modal='synergies'},gallery:()=>globalThis.RoarWorld?.open(),moves:()=>{u.resume=u.modal;u.modal='moves'},
    awaken:()=>act('awaken'),team:()=>act('team'),guard:()=>act('guard'),evade:()=>act('evade'),counter:()=>act('counter'),
    relay:()=>mode(6),voice:Booth.toggle,hush:Booth.stop,close:escape,close2:escape,pause:escape,menu,skip:()=>u.intro=0,return:()=>u.scene='result',
    again:()=>{start(u.options);if(u.s.rings)u.intro=0},level:()=>{u.level=(u.level+1)%3;save()},
    redraw:()=>{u.redraw++;if(u.mode===0&&u.records.run){u.records.run.redraw=u.redraw;save()}draft()},
    records:()=>u.modal='records',reset:()=>u.modal='reset',
    confirm:()=>{u.records.run=null;u.modal='';save()},
    start:()=>{
      if(u.mode===0&&u.records.run?.pending){
        const {stage,score,cards,seed,build,scars}=u.records.run;u.options={scars:scars||0};
        u.s=Arena.setup({mode:0,stage:stage-1,score,cards,seed,build,hero:u.hero});u.redraw=u.records.run.redraw||0;draft()
      }else start()
    },
    modes:()=>u.modal='modes',maps:()=>u.mode===0||u.mode===4?map(0):u.modal='maps',
    'prev-map':()=>map(-1),'next-map':()=>map(1),
    'prev-mode':()=>mode(u.mode-1),'next-mode':()=>mode(u.mode+1),
    'help-prev':()=>u.help=(u.help+helpPages-1)%helpPages,'help-next':()=>u.help=(u.help+1)%helpPages,
    help:()=>{u.help=u.mode===6?3:0;u.resume=u.modal;u.modal='help'},
    sound:()=>{u.resume=u.modal;u.modal='sound'},
    lang:()=>{changeLanguage(u.lang+1);save()},full:async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
        else throw new Error('Fullscreen unavailable');
      }catch{message('Use your host window to enlarge|请在宿主窗口放大|ウィンドウを拡大してください')}
    },
    skin:()=>{u.palette=(u.palette+1)%3;u.selectTime=u.clock;save()},
    music:()=>{u.music=!u.music;volume();save()},effects:()=>{u.sound=!u.sound;volume();save()},
    motion:()=>{u.motion=!u.motion;save()},
    shoot:fire,boost:()=>act('boost'),skill:()=>act('skill'),brake:()=>act('brake'),
    powers:()=>{u.resume=u.modal;u.modal='powers'},comic:()=>{if(u.highlight){u.openAt=u.clock;u.scene='comic';sound('wind')}},
    next,replay:()=>{if(u.highlight){u.playhead=0;u.scene='replay'}}
  };
  function command(id){
    if(!loaded||!id)return;
    const prev=u.modal+u.scene;u.drag=null;u.pressed='';
    if(u.scene==='club')u.focus='';
    sound('click',.53);u.hover='';
    const m=id.match(/^(mode|map|hero|slot|card)(\d+)$/);
    if(m){
      const n=+m[2];
      if(m[1]==='mode')mode(n);
      if(m[1]==='map')map(n,true);
      if(m[1]==='hero')choose(n);
      if(m[1]==='slot')u.slot=n;
      if(m[1]==='card')upgrade(n)
    }else if(actions[id])actions[id]();else careerAction(id);
    if(prev!==u.modal+u.scene){u.focus='';u.hover='';u.pressed='';u.buttons=[];held.clear();canvas.focus({preventScroll:true})}
    sync(false)
  }
  function sync(force){
    if(!force){signature='';return}
    const sig=[u.lang,u.modal,u.scene,u.buttons.map(b=>b.id+b.label).join('_')].join(',');
    if(sig===signature)return;
    signature=sig;
    const fragment=document.createDocumentFragment();
    for(const b of u.buttons){
      const el=document.createElement('button');el.dataset.id=b.id;el.setAttribute('aria-label',b.label);
      Object.assign(el.style,{left:b.x/12.8+'%',top:b.y/7.2+'%',width:b.w/12.8+'%',height:b.h/7.2+'%'});
      el.onfocus=()=>u.focus=b.id;el.onblur=()=>{if(u.focus===b.id)u.focus=''};
      el.onmouseenter=()=>u.hover=b.id;el.onmouseleave=()=>u.hover='';
      el.onclick=e=>{if(!e.detail)command(b.id)};
      fragment.appendChild(el)
    }
    zones.replaceChildren(fragment)
  }
  function point(e){
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    return matchMedia('(orientation:portrait)').matches?{x:y*1280,y:(1-x)*720}:{x:x*1280,y:y*720}
  }
  function over({x,y}){return u.buttons.findLast(b=>x>=b.x&&y>=b.y&&x<b.x+b.w&&y<b.y+b.h)?.id||''}
  function drag(q){
    if(!u.drag)return;
    if(u.drag.slider){u.power=clamp((q.x-170)/266,0,1);return}
    const d=u.drag,dx=d.sx-q.x,dy=d.sy-q.y,len=Math.hypot(dx,dy);
    d.x=q.x;d.y=q.y;
    if(len>9){u.aim=Math.atan2(dy,dx);u.power=clamp(len/181,.04,1);d.moved=true}
  }
  let pid=null;
  window.addEventListener('pointerdown',e=>{
    if(globalThis.RoarWorld?.active||!loaded||e.button!==0||pid!==null)return;
    pid=e.pointerId;audio();e.preventDefault();
    const q=point(e);u.pressed=over(q);u.focus='';
    try{canvas.setPointerCapture(e.pointerId)}catch{}
    if(!u.pressed&&playable()){
      const s=u.s;
      if(s.phase==='ready'){
        if(q.x>=160&&q.x<=498&&q.y>=664){u.drag={slider:true};drag(q)}
        else if(q.y>=90&&q.y<=610)u.drag={sx:q.x,sy:q.y,x:q.x,y:q.y,moved:false}
      }
      else if(q.y>=90&&q.y<=610){
        const p=s.people[s.active];act('boost',Math.atan2(q.y-p.y,q.x-p.x))
      }
    }
  });
  window.addEventListener('pointermove',e=>{
    if(!loaded)return;
    const q=point(e);u.hover=over(q);
    if(e.pointerId===pid&&u.drag)drag(q)
  });
  window.addEventListener('pointerup',e=>{
    if(e.pointerId!==pid||!loaded)return;
    pid=null;const q=point(e),button=u.pressed;u.pressed='';
    if(button&&button===over(q))command(button);
    else if(u.drag&&playable()){
      drag(q);if(u.drag.slider){u.drag=null;return}
      if(u.drag.moved&&Math.hypot(u.drag.sx-q.x,u.drag.sy-q.y)>22)fire();
      else{
        const p=u.s.people[u.s.active];if(Arena.gap(q,p)>15)u.aim=Math.atan2(q.y-p.y,q.x-p.x);
      }
      u.drag=null
    }
  });
  window.addEventListener('pointercancel',()=>{u.pressed='';pid=u.drag=null});
  function focus(d){
    if(!u.buttons.length)return;
    let i=u.buttons.findIndex(b=>b.id===u.focus);
    if(i<0)i=d>0?-1:0;
    u.focus=u.buttons[(i+d+u.buttons.length)%u.buttons.length].id;
  }
  function press(k){
    if(!loaded)return;
    if(k==='Escape'||k==='KeyG'){escape();return}
    if(k==='KeyV'){command('hush');return}
    if(k==='KeyQ'){command('lang');return}
    if(k==='KeyM'){command('music');return}
    if(k==='KeyF'){command('full');return}
    const enter=k==='Enter'||k==='Space',dx=k==='ArrowLeft'||k==='KeyA'?-1:k==='ArrowRight'||k==='KeyD'?1:0,dy=k==='ArrowUp'||k==='KeyW'?-1:k==='ArrowDown'||k==='KeyS'?1:0;
    if(!u.modal&&u.scene==='club'){
      const c=u.records.pro;
      if(dx||dy)focus(dx||dy);
      if(enter&&u.page&&!u.focus&&!c.press&&!c.offer){command('protab0');return}
      if(enter)command(u.focus||(c.press?'reply0':c.offer?'pick0':c.step>=18?'newseason':'fight'));
      if(k==='KeyT')command('protab1');
      if(k==='KeyB')command('gallery');
      if(k==='KeyL')command('moves');
      if(k==='KeyC')command('protab0');
      if(k.startsWith('Digit')&&+k.slice(-1)>0&&+k.slice(-1)<=(c.press?3:c.offer?c.offer.length:5))command((c.press?'reply':c.offer?'pick':'protab')+(+k.slice(-1)-1));
      return
    }
    if(u.modal||u.scene==='draft'||u.scene==='result'||u.scene==='replay'||u.scene==='comic'){
      if(dx||dy)focus(dx||dy);
      if(enter)command(u.focus|| (u.modal?'close':u.scene==='draft'?'card'+u.choices[0]:u.scene==='result'?'next':'return'));
    }else if(u.scene==='menu'){
      if(dx)choose((select()+dx+12)%12);
      if(dy)mode(u.mode+dy);
      if(enter)command(u.focus||'start');
      if(k==='KeyH')command('help');
      if(k==='KeyN')command('relay');
      if(k==='KeyC')command('career');
      if(k==='KeyB')command('gallery');
      if(k==='KeyL')command('moves');
      if(k==='KeyJ')command('next-map');
      if(k==='KeyK')command('level');
      if(k==='KeyR')command('records');
      if(k==='KeyX')u.slot=(u.slot+1)%(u.mode===1?2:u.mode===2?3:1);
      if(k==='KeyZ')command('skin')
    }else if(u.intro>0){if(enter)u.intro=0}
    else if(!u.modal&&u.scene==='match'&&(!human()||u.mode===1)&&['KeyU','KeyI','KeyP','Digit1','Digit2','Digit3'].includes(k)){
      act(({KeyU:'guard',KeyI:'evade',KeyP:'counter',Digit1:'guard',Digit2:'evade',Digit3:'counter'})[k])
    }
    else if(!human()){
      if(k==='KeyH'||enter)act('guard');
      if(k==='KeyJ')act('counter');
      if(k==='KeyK')act('evade');
    }
    else if(playable()){
      if(k==='KeyR'&&u.s.rings){command('again');u.intro=0;return}
      if(u.s.phase==='ready'){
        if(enter||k==='KeyH')fire();
        else if(dx)aim(.02*dx);
        else if(dy)u.power=clamp(u.power-.02*dy,0,1)
      }else{
        if(k==='KeyJ'||k==='KeyO'&&(u.s.rings||u.s.meter[u.s.side]<100))act('skill');
        else if(k==='KeyO')act('awaken');
        if(k==='KeyL'||k==='KeyT')act('team');
        if(k==='KeyK')act('brake');
        if(k==='KeyH'||enter){
          const x=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA')),y=Number(held.has('ArrowDown')||held.has('KeyS'))-Number(held.has('ArrowUp')||held.has('KeyW'));
          act('boost',x||y?Math.atan2(y,x):Math.hypot(xAxis,yAxis)>.42?Math.atan2(yAxis,xAxis):undefined)
        }
      }
    }
  }
  window.addEventListener('keydown',e=>{
    if(globalThis.RoarWorld?.active||!loaded||e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return;
    e.preventDefault();if(e.repeat)return;audio();held.add(e.code);press(e.code);
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  function controls(dt){
    let pad;
    if(!queued)try{pad=navigator.getGamepads?.()?.[0]}catch{queued=true}
    xAxis=0;yAxis=0;
    const vk=new Set(held);
    if(pad){
      xAxis=pad.axes[0]||0;yAxis=pad.axes[1]||0;
      const inMatch=u.scene==='match'&&!u.modal;
      const map=['Enter',inMatch?'KeyK':'Escape',u.scene==='menu'?'KeyX':'KeyJ',inMatch?'KeyO':'KeyQ',inMatch?'KeyT':'KeyR',u.scene==='menu'?'KeyC':'KeyJ',inMatch?'KeyU':'KeyB',inMatch?'KeyP':'KeyL','Escape','KeyG','','','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
      const keys=map.filter((k,i)=>k&&pad.buttons[i]?.pressed);
      if(!playable()){
        if(Math.abs(xAxis)>.53)keys.push(xAxis>0?'ArrowRight':'ArrowLeft');
        if(Math.abs(yAxis)>.53)keys.push(yAxis>0?'ArrowDown':'ArrowUp');
      }
      for(const k of keys){vk.add(k);if(!padKeys.includes(k)){audio();press(k)}}
      padKeys=keys;
    }else padKeys=[];
    if(playable()&&u.s.phase==='ready'){
      if(Math.hypot(xAxis,yAxis)>.3){u.aim=Math.atan2(yAxis,xAxis);u.power=Math.min(1,Math.hypot(xAxis,yAxis))}
      const x=Number(vk.has('ArrowRight')||vk.has('KeyD'))-Number(vk.has('ArrowLeft')||vk.has('KeyA'));
      const y=Number(vk.has('ArrowUp')||vk.has('KeyW'))-Number(vk.has('ArrowDown')||vk.has('KeyS'));
      if(x)aim(x*dt*(vk.has('ShiftLeft')?.26:1.62));
      u.power=clamp(u.power+y*dt*.77,0,1)
    }
  }
  function frame(now){
    const dt=Math.min(.055,(now-last)*.001);last=now;
    if(!globalThis.RoarWorld?.active){controls(dt);update(dt);Ink.draw();sync(true)}
    requestAnimationFrame(frame)
  }
  function blur(){Booth.stop();held.clear();u.pressed='';u.drag=pid=null;if(u.scene==='match'&&!u.modal)u.modal='pause'}
  window.addEventListener('blur',blur);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)blur();volume()});
  Promise.all([restore(),Ink.load()]).then(()=>{
    const preset=globalThis.ArcadeStart;
    if(!globalThis.cove&&preset){
      if([0,1,2].includes(preset.language))changeLanguage(preset.language);
      if(preset.event)u.mode=6;
      if(preset.pro)careerAction('career');
    }
    loaded=true;loader.remove();last=performance.now();frame(last);
    if(!globalThis.cove&&preset?.comic)globalThis.RoarWorld?.open();
  }).catch(err=>{loader.textContent="Could not load arena";console.error(err.message)})
})();
