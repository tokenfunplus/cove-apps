// One continuous offline track. Change the mix without losing the beat.
globalThis.Score=(()=>{
  'use strict';
  let ctx, buffer, source, tone, music, ducking, ready;
  let position=0, since=0, phase='pick', level=.37, muted=false;
  let dialog=false;
  try {
    const saved=JSON.parse(localStorage.getItem('roarcast.music'));
    if(saved && Number.isFinite(saved.level)){
      level=Math.max(0,Math.min(1,saved.level));
      muted=saved.muted===true;
    }
  } catch {}
  function save(){
    try { localStorage.setItem('roarcast.music',JSON.stringify({level,muted})); }catch{}
  }
  function ramp(param,target,fade){
    const now=ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(target,now,fade);
  }
  function mix(){
    if(!ctx||!music)return;
    const factors={pick:.68,reveal:1,cut:.8,model:.53,done:.74};
    const hz={pick:3400,reveal:14000,cut:4900,model:2500,done:8500};
    ramp(music.gain,muted?0:level*(dialog ? .48:(factors[phase]??1)),muted ? .012:.084);
    ramp(tone.frequency,dialog?2600:(hz[phase]??5200),.095);
  }
  function start(){
    if(!buffer || source || !ctx || document.hidden || muted || !level)return;
    source=ctx.createBufferSource();
    source.buffer=buffer;
    source.loop=true;
    source.loopStart=0;
    source.loopEnd=Math.min(64,buffer.duration);
    source.connect(tone);
    since=ctx.currentTime;
    source.start(0,position % source.loopEnd);
    mix();
  }
  function pause(){
    if(!source)return;
    position=(position+ctx.currentTime-since)%source.loopEnd;
    source.stop();
    source.disconnect();
    source=null;
  }
  function init(context){
    if(!context)return;
    if(ctx===context && ready){start();return ready;}
    ctx=context;
    ready=(async()=>{
      tone=ctx.createBiquadFilter();
      tone.type='lowpass';
      tone.frequency.value=3400;
      tone.Q.value=-1;
      music=ctx.createGain();
      music.gain.value=0;
      ducking=ctx.createGain();
      tone.connect(music).connect(ducking).connect(ctx.destination);
      const raw=Uint8Array.from(atob(NeonRumble),c=>c.charCodeAt(0));
      const decoded=await ctx.decodeAudioData(raw.buffer);
      if(ctx!==context || decoded.duration<63.98)return false;
      buffer=decoded;
      start();return true;
    })().catch(()=>false);
    return ready;
  }
  function duck(seconds,managed=false){
    if(!ctx||!ducking)return;
    const now=ctx.currentTime;
    const param=ducking.gain;
    param.cancelScheduledValues(now);
    if(seconds>0)param.setTargetAtTime(managed?.13:.29,now,.018);
    param.setTargetAtTime(1,now+Math.max(0,seconds),.14);
  }
  function volume(n){
    if(!Number.isFinite(n))return;
    level=Math.max(0,Math.min(1,n));
    muted=false;
    start();mix();save();
  }
  function toggle(){
    if(!level){level=.37;muted=false;}
    else muted=!muted;
    start();mix();save();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pause():start());
  window.addEventListener('pagehide',()=>{
    pause();
    ctx=ready=buffer=music=ducking=tone=null;
  });
  return {init,volume,toggle,duck,
    phase:value=>{phase=value;mix();},
    panel:value=>{dialog=value;mix();},
    get muted(){return muted||!level;},
    get level(){return level;},
    get playing(){return !!source&&!muted&&!!level;},
  };
})();
