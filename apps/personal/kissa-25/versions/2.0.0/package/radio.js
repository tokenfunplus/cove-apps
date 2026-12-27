'use strict';
const Radio=(()=>{
  const clamp=n=>Math.max(0,Math.min(1,Number(n)||0));
  const position=n=>Math.max(-1,Math.min(1,Number(n)||0));
  const rand=(from,to)=>from+Math.random()*(to-from);
  let music=false,ambient=false,paused=false,hush=false,hold=false,phase='seat',away=false;
  let city=-1,index=0,queue=[0],vol=.55,air=.3,context=null,bed=null,quietTimer=0,lastBell=-10;
  let wind=.4,rain=0;
  const wanted=()=>music&&!paused&&!hold&&!away;
  const song=()=>recordings[queue[index]];
  const family=id=>id===6?0:id; // Two arrangements of Hanadoki.

  // Every cycle uses each piece once. Keep recent pieces apart across the
  // boundary, including the two arrangements. Retain a full cycle for Back.
  function cycle(first){
    const ids=phase==='rest'?[7,1,2,5,0,4,6,3]:[0,1,2,3,4,5,6];
    let order;
    for(let attempt=0;attempt<40;attempt++){
      order=ids.slice();
      for(let i=order.length-1;i>0;i--){
        const j=Math.floor(rand(0,i+1));
        [order[i],order[j]]=[order[j],order[i]];
      }
      if(first!=null){
        const i=order.indexOf(first);
        [order[0],order[i]]=[first,order[0]];
      }
      const recent=queue.slice(-2).map(family);
      if(order.every(id=>{
        const ok=!recent.slice(-2).includes(family(id));
        recent.push(family(id));
        return ok;
      }))break;
    }
    // Guarantee at least one intervening piece, even on a poor random draw.
    const reserved=queue.length?family(queue.at(-1)):-1;
    for(let i=0;i<order.length;i++){
      const prev=i?family(order[i-1]):reserved;
      if(family(order[i])!==prev)continue;
      const j=order.findIndex((id,k)=>k>i&&family(id)!==prev&&family(order[k+1])!==prev);
      if(j>=0)[order[i],order[j]]=[order[j],order[i]];
      else [order[1],order[i]]=[order[i],order[1]];
    }
    queue.push(...order);
  }
  function tune(scene){
    const previous=queue[index],first=phase==='rest'?7:[0,2,5,6,1,3][scene]??0;
    const overlap=music&&city>=0&&family(previous)===family(first);
    queue=overlap?[previous]:[];
    cycle(overlap?null:first);
    if(overlap)queue.shift();
    index=0;
  }

  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)throw new Error('Web Audio is unavailable');
    if(!context||context.state==='closed')context=new Audio();
    if(context.state!=='running')context.resume().catch(()=>{});
  }

  // Retarget ramps from the live level, including on WebKit without hold support.
  function ramp(param,value,time){
    const now=context.currentTime;
    if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
    else{
      const from=param.value;
      param.cancelScheduledValues(now);
      param.setValueAtTime(from,now);
    }
    param.linearRampToValueAtTime(value,now+time);
  }


  // Each room uses three independent off-centre layers, mixed beneath the
  // separate event channel. Modulation runs on the audio clock so drift and
  // surf continue even when the browser slows down background rendering.
  const rooms=[
    // low, mid, high (Hz) ; layer levels ; motion (Hz) ; amplitude range
    [410, 1160, 3230, .49,.075,.018,.102,.69], // Kamakura, long surf and spray
    [640, 2120, 5480, .19,.072,.045,.19, .16], // Kyoto, soft rain on tiles
    [195,  612, 1680, .53,.038,.010,.061,.26], // Tokyo, distant traffic
    [289,  475, 1120, .33,.104,.020,.055,.49], // Hokkaido, wind in the eaves
    [492, 1360, 3860, .23,.044,.039,.172,.44], // Nara, rustling leaves
    [598, 1730, 3870, .39,.087,.025,.138,.72]  // Okinawa, shallow water
  ];
  const scene=()=>rooms[city]||rooms[0];
  const forbidden=()=>!ambient||!air||hush||away||!bed||context.state!=='running';
  function stereo(node,pan,to){
    if(!context.createStereoPanner){node.connect(to);return null}
    const s=context.createStereoPanner();
    s.pan.value=position(pan);
    node.connect(s).connect(to);return s;
  }
  function noise(buffer,type,hz,q){
    const node=context.createBufferSource(),filter=context.createBiquadFilter();
    node.buffer=buffer;node.loop=true;node.playbackRate.value=rand(.94,1.03);
    filter.type=type;filter.frequency.value=hz;filter.Q.value=q;
    node.connect(filter);
    return {node,filter};
  }
  function modulation(param,hz,depth){
    const wave=context.createOscillator(),scale=context.createGain();
    wave.frequency.value=hz;scale.gain.value=depth;
    wave.connect(scale).connect(param);wave.start();
    return {rate:wave.frequency,depth:scale.gain,stop(){wave.stop();wave.disconnect();scale.disconnect()}};
  }
  function startBed(){
    const ac=context,rate=ac.sampleRate;
    const buf=ac.createBuffer(1,Math.floor(rate*8.7),rate);
    const samples=buf.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
    const layers=[-.18,.33,-.53].map((pan,i)=>{
      const {node,filter}=noise(buf,i?'bandpass':'lowpass',scene()[i],[-3,1,1.58][i]);
      const gain=ac.createGain(),motion=ac.createGain();
      gain.gain.value=0;
      filter.connect(gain).connect(motion);
      const stereoNode=stereo(motion,pan,master);
      const pulse=modulation(motion.gain,scene()[6],0);
      const drift=modulation(pulse.rate,.019+i*.0047,0);
      const ripple=modulation(motion.gain,.043+i*.193,.13);
      node.start(0,rand(0,buf.duration));
      return {gain:gain.gain,hz:filter.frequency,pulse,drift,stop(){
        pulse.stop();drift.stop();ripple.stop();
        node.stop();node.disconnect();filter.disconnect();gain.disconnect();motion.disconnect();stereoNode?.disconnect();
      }};
    });
    return {master,buf,layers,train:null,place:-1,level:-1,lastWeather:-1,lastTrain:-1,events:new Map(),
      stop(){
        this.train?.stop();
        for(const layer of layers)layer.stop();
        master.disconnect();
      }
    };
  }
  function texture(fade){
    const room=scene();
    const breeze=.82+.46*wind;
    const depth=city===1?.27+.73*rain:breeze;
    for(let i=0;i<3;i++){
      const layer=bed.layers[i];
      const damp=i===2?(.5+.62*rain+.26*wind):1;
      ramp(layer.gain,room[3+i]*depth*damp,fade);
      ramp(layer.hz,room[i]*(.91+.22*wind),fade);
    }
  }
  function weather(w,r){
    if(!bed||bed.level<=0||context.currentTime-bed.lastWeather<.32)return;
    bed.lastWeather=context.currentTime;
    const w2=clamp(w??wind),r2=clamp(r??rain);
    if(Math.abs(w2-wind)+Math.abs(r2-rain)<.025)return;
    wind=w2;rain=r2;texture(1.6);
  }
  function nature(){
    if(!context)return;
    const level=ambient&&!hush&&!away?air*(phase==='work'?.84:1):0;
    if(!level){
      if(!bed||bed.level===0)return;
      bed.level=0;ramp(bed.master.gain,0,.36);
      quietTimer=setTimeout(()=>{bed?.stop();bed=null},460);
      return;
    }
    clearTimeout(quietTimer);
    if(!bed)bed=startBed();
    if(city!==bed.place){
      const seconds=bed.place<0?.045:2.2,room=scene();
      bed.place=city;
      bed.events.clear();
      wind=.4;rain=city===1?1:0;
      bed.lastWeather=-1;
      texture(seconds);
      for(let i=0;i<3;i++){
        const {pulse,drift}=bed.layers[i];
        const speed=room[6]*(1+i*.052);
        ramp(pulse.rate,speed,seconds);
        ramp(drift.depth,speed*.31,seconds);
        ramp(pulse.depth,room[7]*(1-i*.08),seconds);
      }
    }
    if(bed.level!==level){
      ramp(bed.master.gain,level,bed.level<=0?.88:.33);
      bed.level=level;
    }
  }

  // Crests come from the actual train's position and velocity. Scheduled
  // release also covers reduced motion, resizing and background tabs.
  function rolling(){
    const {node,filter}=noise(bed.buf,'bandpass',145,.86);
    const wheels=context.createGain(),level=context.createGain();
    const seams=modulation(wheels.gain,6,.24);
    level.gain.value=0;
    filter.connect(wheels).connect(level);
    const body=stereo(level,0,bed.master);
    node.start(0,rand(0,bed.buf.duration));
    let timer;
    return {
      update(pan,speed,now){
        const near=1-pan*pan;
        ramp(level.gain,near*speed*.74,.14);
        level.gain.setTargetAtTime(0,now+.3,.18);
        ramp(filter.frequency,88+near*105+speed*22,.21);
        ramp(seams.rate,1.4+speed*6.1,.16);
        if(body)ramp(body.pan,pan*.72,.21);
        clearTimeout(timer);
        timer=setTimeout(()=>{this.stop();if(bed?.train===this)bed.train=null},1650);
      },
      stop(){clearTimeout(timer);seams.stop();node.stop();node.disconnect();filter.disconnect();wheels.disconnect();level.disconnect();body?.disconnect()}
    };
  }
  function train(pan,speed){
    if(forbidden()||!(speed>0))return;
    const now=context.currentTime;
    if(now-bed.lastTrain<.08)return;
    bed.lastTrain=now;
    if(!bed.train)bed.train=rolling();
    bed.train.update(position(pan),clamp(speed),now);
  }

  // Short, non-musical sounds. Each trigger shares the ambient volume,
  // spatial position and a per-type minimum interval to prevent chatter.
  const intervals={bell:3.2,drop:.42,leaf:1.8,cat:9,bird:8};
  function event(type,pan=0,strength=1){
    if(forbidden()||!(strength>0)||!Object.hasOwn(intervals,type))return;
    const now=context.currentTime;
    if(now-(bed.events.get(type)??-100)<intervals[type])return;
    bed.events.set(type,now);
    const level=context.createGain();
    level.gain.value=clamp(strength)*(phase==='work'?.55:1);
    const output=stereo(level,position(pan)*.82,bed.master);
    let live=0;
    function voice(source,input,start,rise,decay,volume,done){
      const amp=context.createGain();
      amp.gain.setValueAtTime(.000001,start);
      amp.gain.linearRampToValueAtTime(volume,start+rise);
      amp.gain.exponentialRampToValueAtTime(.000001,start+rise+decay);
      input.connect(amp).connect(level);
      live++;
      source.onended=()=>{
        source.disconnect();input.disconnect();amp.disconnect();done?.();
        if(!--live){level.disconnect();output?.disconnect()}
      };
      source.start(start);source.stop(start+rise+decay+.02);
    }
    function ring(from,to,gain,at,rise,decay){
      const osc=context.createOscillator();
      osc.frequency.setValueAtTime(from,now+at);
      if(to!==from)osc.frequency.exponentialRampToValueAtTime(to,now+at+rise+decay*.4);
      voice(osc,osc,now+at,rise,decay,gain);
    }
    function rustle(hz,amount,gain,at,rise,decay,purr=false){
      const {node,filter}=noise(bed.buf,'bandpass',hz,amount);
      if(!purr){voice(node,filter,now+at,rise,decay,gain);return}
      const breath=context.createGain();
      filter.connect(breath);
      const pulse=modulation(breath.gain,24,.71);
      voice(node,breath,now+at,rise,decay,gain,()=>{filter.disconnect();pulse.stop()});
    }
    if(type==='bell'){
      const f=rand(2200,2480);
      for(const [mode,gain,decay] of [[1,.036,2.7],[1.65,.009,1.3],[2.63,.003,.42]]){
        ring(mode*f,mode*f,gain,0,.006,decay);
      }
      rustle(3690,2,.017,0,.002,.125);
    }else if(type==='drop'){
      const f=rand(635,1220);
      ring(f,1.73*f,.025,0,.004,.116);
      rustle(2310,.8,.069,0,.007,.24);
    }else if(type==='leaf'){
      rustle(rand(960,1500),.65,.086,0,.25,1.8);
      rustle(2850,1.2,.038,.14,.17,.96);
    }else if(type==='bird'){
      const f=rand(1630,1960);
      ring(f,f*1.36,.014,0,.08,.36);
      rustle(1340,.8,.033,.13,.12,.68);
    }else{
      rustle(97,1.8,.41,0,.37,3.8,true);
      rustle(244,1.1,.22,.1,.22,2.8,true);
    }
  }
  function chime(){
    if(!context||away||context.state==='closed'||context.currentTime-lastBell<.35)return;
    const now=lastBell=context.currentTime;
    for(const [freq,gain,offset] of [[1046.5,.039,0],[1568,.019,.093],[3135,.005,0]]){
      const osc=context.createOscillator(),g=context.createGain(),at=now+offset;
      osc.frequency.value=freq;
      g.gain.setValueAtTime(.00001,at);
      g.gain.exponentialRampToValueAtTime(gain,at+.018);
      g.gain.exponentialRampToValueAtTime(.00001,at+1.92);
      osc.connect(g).connect(context.destination);
      osc.onended=()=>{osc.disconnect();g.disconnect()};
      osc.start(at);osc.stop(at+2);
    }
  }

  // Keep two media elements. The current song remains audible until the
  // replacement actually starts. A ticket invalidates stale play promises.
  // Leading and trailing quiet regions of the packaged master files, in
  // seconds. Start transitions before the actual fade-out, not at EOF.
  const edges={
    piano:[0,2.51],day:[.42,1.85],wood:[0,2.23],bay:[2.86,6.4],
    blue:[.27,1.87],cello:[.33,1.16],bloom:[0,2.76],cafe:[.2,1.31]
  };
  function deck(){
    const el=document.createElement('audio');
    el.preload='none';
    el.crossOrigin='anonymous';
    el.setAttribute('playsinline','');
    document.body.append(el);
    const d={el,id:'',ticket:0,waiting:false,amp:null,input:null,fade:0,stop:0,until:0,target:0};
    el.addEventListener('loadedmetadata',()=>{
      if(!d.id||el.currentTime>0)return;
      const lead=edges[d.id]?.[0]||0;
      if(lead&&el.duration>lead)el.currentTime=lead;
    });
    el.addEventListener('ended',()=>{
      if(el.ended&&current(d))advance();
    });
    el.addEventListener('timeupdate',()=>{
      if(!current(d)||el.paused||el.seeking||el.duration<4)return;
      const left=el.duration-el.currentTime-(edges[d.id]?.[1]||0);
      if(left<=4.1)advance(Math.max(.53,Math.min(left,3.2)));
    });
    el.addEventListener('error',()=>{
      if(el.error&&d===selected&&d.id&&wanted())failed(d);
    });
    return d;
  }
  const decks=[deck(),deck()];
  let selected=decks[0];
  const current=d=>d===selected&&d.id===song().id&&!d.waiting&&wanted();
  const other=d=>decks[d===decks[0]?1:0];
  function clearFade(d){
    clearTimeout(d.stop);clearInterval(d.fade);
    d.fade=d.stop=0;
  }
  function silence(d){
    clearFade(d);d.target=0;
    if(d.amp){
      const gain=d.amp.gain;
      gain.cancelScheduledValues(context.currentTime);
      gain.setValueAtTime(0,context.currentTime);
    }else d.el.volume=0;
  }
  function retire(d,release){
    d.ticket++;d.waiting=false;
    silence(d);d.el.pause();
    if(release&&d.id){
      d.id='';d.el.removeAttribute('src');d.el.load();
    }
  }
  function fade(d,to,seconds,stop=false){
    if(!d.id)return;
    if(stop&&(d.el.paused||d.el.ended)){retire(d,d!==selected);return}
    const until=performance.now()+seconds*1000;
    if(d.target===to&&!!d.stop===stop&&(!stop||d.until<=until))return;
    clearFade(d);
    d.target=to;d.until=until;
    if(d.amp)ramp(d.amp.gain,to,seconds);
    else{
      // Native fallback never pipes cross-origin media into an opaque graph.
      const from=d.el.volume,start=performance.now();
      d.fade=setInterval(()=>{
        const t=clamp((performance.now()-start)/(1000*seconds));
        d.el.volume=clamp(from+(to-from)*t);
        if(t>=1){clearInterval(d.fade);d.fade=0}
      },24);
    }
    if(stop)d.stop=setTimeout(()=>retire(d,d!==selected),seconds*1000+24);
  }
  function connect(d){
    // The Cove app server permits anonymous CORS, including range responses.
    // Use a gain node when available, since mobile WebKit may ignore .volume.
    if(d.amp||d.id||!context?.createMediaElementSource)return;
    try{
      const gain=context.createGain();
      gain.gain.value=0;
      const input=context.createMediaElementSource(d.el);
      input.connect(gain).connect(context.destination);
      d.amp=gain;d.input=input;
      d.el.volume=1;
    }catch{
      // Plain HTMLMediaElement playback remains available without Web Audio.
    }
  }
  function failed(d){
    if(d!==selected||!wanted())return;
    music=false;
    retire(d,true);
    fade(other(d),0,.28,true);
    soundUpdate(true);
  }
  function refresh(reset=false,transition=1.16){
    nature();
    if(!wanted()){
      for(const d of decks){
        if(d.waiting){d.ticket++;d.waiting=false}
        fade(d,0,hold?1.65:.32,true);
      }
      return;
    }
    const id=song().id;
    if(!reset&&selected.id===id){
      if(selected.waiting)return;
      if(!selected.el.paused&&!selected.el.ended){
        fade(selected,vol,.2);
        fade(other(selected),0,.32,true);
        return;
      }
    }
    if(!selected.id||selected.id!==id||reset){
      // Rapid skips replace only the incoming deck, never the outgoing one.
      if(!selected.waiting&&selected.id&&!selected.el.paused)selected=other(selected);
      retire(selected,true);
    }
    const d=selected;
    clearFade(d);
    if(!d.id){
      connect(d);silence(d);
      d.id=id;d.el.src='sound/'+id+'.mp3';
    }
    const ticket=++d.ticket;
    d.waiting=true;
    const started=()=>{
      if(ticket!==d.ticket||d!==selected||!wanted())return;
      d.waiting=false;
      const old=other(d),seconds=old.id&&!old.el.paused?transition:.48;
      fade(d,vol,seconds);
      fade(old,0,seconds,true);
    };
    const rejected=()=>{if(ticket===d.ticket&&d===selected&&wanted())failed(d)};
    try{Promise.resolve(d.el.play()).then(started,rejected)}catch{rejected()}
  }
  function move(step,transition){
    const size=phase==='rest'?8:7;
    if(step>0&&index===queue.length-1){
      if(queue.length>=2*size){queue.splice(0,size);index-=size}
      cycle();
    }else if(step<0&&index===0){
      // Build a preceding cycle in reverse order. Next will still return
      // to the precise song the listener just left, even at the first song.
      queue.length=size;
      queue.reverse();cycle();queue.reverse();
      index=size;
    }
    index=(index+step+queue.length)%queue.length;
    music=true;hold=false;refresh(true,transition);
  }
  function advance(transition){
    move(1,transition);
    soundUpdate();
  }
  function gesture(){
    try{unlock()}catch{}
  }
  window.addEventListener('pagehide',event=>{
    away=true;
    clearTimeout(quietTimer);
    bed?.stop();bed=null;
    for(const d of decks){
      retire(d,!event.persisted);
      if(!event.persisted){
        d.input?.disconnect();d.amp?.disconnect();
      }
    }
    if(!event.persisted)context?.close().catch(()=>{});
  });
  window.addEventListener('pageshow',event=>{
    if(event.persisted){
      away=false;
      if(context&&(music||ambient))gesture();
      refresh();
    }
  });
  return {
    sync(s,p,options,muted,muteAir=muted){
      const shift=s!==city||(phase==='rest')!==(p==='rest');
      if(p!==phase)hold=p==='receipt';
      phase=p;paused=muted;hush=muteAir;
      vol=clamp(options.vol);air=clamp(options.air);
      if(shift)tune(s);
      city=s;
      refresh(shift,1.8);
    },
    pause(on){paused=hush=on;refresh()},
    unlock,chime,weather,event,train,
    toggle(which){
      if(which==='music'){
        music=!music||hold;hold=false;
        if(music)gesture();
      }else{
        if(!ambient)unlock();
        ambient=!ambient;
      }
      refresh();
    },
    skip(){gesture();move(1)},
    previous(){gesture();move(-1)},
    seek(seconds){
      if(!Number.isFinite(seconds)||!this.duration)return;
      selected.el.currentTime=Math.max(0,Math.min(seconds,this.duration));
    },
    set(options){
      vol=clamp(options.vol);air=clamp(options.air);
      nature();
      if(current(selected))fade(selected,vol,.09);
      // An outgoing track can still be audible when the main slider is
      // muted during a transition. Do not leave its original fade running.
      if(!vol)for(const d of decks)if(d!==selected||!wanted())fade(d,0,.09,true);
    },
    get position(){return selected.id===song().id?selected.el.currentTime||0:0},
    get duration(){return selected.id===song().id&&Number.isFinite(selected.el.duration)?selected.el.duration:0},
    get playing(){return music&&!hold},get air(){return ambient},
    get title(){return song().title}
  };
})();

