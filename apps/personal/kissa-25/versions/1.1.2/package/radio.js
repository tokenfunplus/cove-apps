'use strict';
const Radio=(()=>{
  const songs=[0,1,2,3,4,5,1,6],offsets=[0,2,5,7,1,3];
  const clamp=n=>Math.max(0,Math.min(1,Number(n)||0));
  let music=false,ambient=false,paused=false,finished=false,rest=false,currentVisit=false,away=false;
  let city=-1,index=0,queue=songs,vol=.55,air=.3,context=null,bed=null,quietTimer=0,lastBell=-10;
  const wanted=()=>music&&!paused&&!finished&&!away;
  const song=()=>recordings[queue[index]];
  const last=()=>rest||currentVisit&&index===queue.length-1;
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

  // One shared noise bed, two filtered layers. Each cafe changes their
  // envelopes and relative timbre instead of restarting the noise sample.
  const profiles=[
    // surf, spray, wash frequency, motion depth, brightness, gain
    [680,1700,.097,.77,.15,.32],
    [2700,5800,.239,.12,.41,.17],
    [345,1140,.047,.14,.09,.28],
    [530,1380,.075,.48,.12,.27],
    [1120,4120,.177,.35,.37,.18],
    [920,2650,.128,.86,.23,.28]
  ];
  function startBed(){
    const ac=context,rate=ac.sampleRate;
    const buf=ac.createBuffer(1,Math.floor(rate*6),rate);
    const samples=buf.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const source=ac.createBufferSource(),flow=ac.createOscillator(),flutter=ac.createOscillator();
    const low=ac.createBiquadFilter(),high=ac.createBiquadFilter();
    const main=ac.createGain(),wash=ac.createGain(),depth=ac.createGain(),soft=ac.createGain();
    const spray=ac.createGain(),variation=ac.createGain();
    source.buffer=buf;source.loop=true;
    low.type='lowpass';low.Q.value=-2;
    high.type='bandpass';high.Q.value=.95;
    main.gain.value=0;depth.gain.value=0;spray.gain.value=0;variation.gain.value=0;
    soft.gain.value=.69;
    source.connect(low).connect(wash).connect(main);
    source.connect(high).connect(spray).connect(soft).connect(main);
    flow.connect(depth).connect(wash.gain);
    flutter.connect(variation).connect(soft.gain);
    main.connect(ac.destination);
    source.start();flow.start();flutter.start();
    return {main,low,high,flow,flutter,depth,spray,variation,place:-1,level:-1,
      stop(){
        source.stop();flow.stop();flutter.stop();
        for(const node of [source,flow,flutter,low,high,main,wash,depth,soft,spray,variation])node.disconnect();
      }
    };
  }
  function nature(){
    if(!context)return;
    const level=ambient&&!paused&&!away?air:0;
    if(!level){
      if(!bed||bed.level===0)return;
      bed.level=0;ramp(bed.main.gain,0,.36);
      quietTimer=setTimeout(()=>{bed?.stop();bed=null},460);
      return;
    }
    clearTimeout(quietTimer);
    if(!bed)bed=startBed();
    const [low,high,hz,depth,spray,gain]=profiles[city]||profiles[0];
    const changed=city!==bed.place;
    if(changed){
      const seconds=bed.place<0?.045:1.65;
      bed.place=city;
      for(const [param,target] of [[bed.low.frequency,low],[bed.high.frequency,high],
        [bed.flow.frequency,hz],[bed.depth.gain,depth],[bed.spray.gain,spray],
        [bed.flutter.frequency,hz*5.31],[bed.variation.gain,depth*.38]]){
        ramp(param,target,seconds);
      }
    }
    if(changed||bed.level!==level){
      ramp(bed.main.gain,level*gain,bed.level<=0?.88:changed?1.65:.09);
      bed.level=level;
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
  function deck(){
    const el=document.createElement('audio');
    el.preload='none';
    el.crossOrigin='anonymous';
    el.setAttribute('playsinline','');
    document.body.append(el);
    const d={el,id:'',ticket:0,waiting:false,amp:null,input:null,fade:0,stop:0,target:0};
    el.addEventListener('ended',()=>{
      if(el.ended&&current(d))advance();
    });
    el.addEventListener('timeupdate',()=>{
      if(!current(d)||last()||el.paused||el.seeking||el.duration<4)return;
      if(el.duration-el.currentTime<=1.45)advance();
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
    if(d.target===to&&!!d.stop===stop)return;
    clearFade(d);
    d.target=to;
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
  function refresh(reset=false){
    nature();
    if(!wanted()){
      for(const d of decks){
        if(d.waiting){d.ticket++;d.waiting=false}
        fade(d,0,.32,true);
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
      const old=other(d),seconds=old.id&&!old.el.paused?1.16:.48;
      fade(d,vol,seconds);
      fade(old,0,seconds,true);
    };
    const rejected=()=>{if(ticket===d.ticket&&d===selected&&wanted())failed(d)};
    try{Promise.resolve(d.el.play()).then(started,rejected)}catch{rejected()}
  }
  function move(step){
    index=(index+step+queue.length)%queue.length;
    finished=false;music=true;refresh(true);
  }
  function advance(){
    if(last()){finished=true;refresh()}
    else move(1);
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
    sync(s,p,options,muted){
      const shift=s!==city||rest!==(p==='rest')||(p==='work'&&!currentVisit&&(finished||!music));
      paused=muted||p==='receipt';
      city=s;rest=p==='rest';currentVisit=p==='work';
      vol=clamp(options.vol);air=clamp(options.air);
      if(shift){
        const offset=offsets[s]||0;
        queue=rest?[7]:[...songs.slice(offset),...songs.slice(0,offset)];
        index=0;finished=false;
      }
      refresh(shift);
    },
    pause(on){paused=on;refresh()},
    unlock,chime,
    toggle(which){
      if(which==='music'){
        music=!music||finished;
        if(music)gesture();
        if(finished){index=0;finished=false;refresh(true);return}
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
    },
    get position(){return selected.id===song().id?selected.el.currentTime||0:0},
    get duration(){return selected.id===song().id&&Number.isFinite(selected.el.duration)?selected.el.duration:0},
    get playing(){return music&&!finished},get air(){return ambient},
    get title(){return song().title}
  };
})();
