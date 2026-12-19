'use strict';
const Radio=(()=>{
  const player=document.createElement('audio');
  player.preload='none';
  document.body.append(player);
  let music=false,ambient=false,paused=false,finished=false,rest=false,city=-1,index=0,queue=[],vol=.55,air=.3;
  let context,wind,noise,volume,lfo,depth,fader,problem=false;
  function unlock(){
    if(!context){
      context=new AudioContext();
      const rate=context.sampleRate;
      const buf=context.createBuffer(1,rate*5,rate),samples=buf.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      noise=context.createBufferSource();noise.buffer=buf;noise.loop=true;
      wind=context.createBiquadFilter();wind.type='lowpass';wind.Q.value=-2;
      volume=context.createGain();volume.gain.value=0;
      noise.connect(wind).connect(volume).connect(context.destination);noise.start();
      lfo=context.createOscillator();depth=context.createGain();
      lfo.connect(depth).connect(wind.frequency);lfo.start();
      nature();
    }
    context.resume().catch(()=>{});
  }
  function nature(){
    if(!context)return;
    const [freq,hz,amount]=[[760,.09,340],[3200,.18,240],[415,.07,80],[660,.078,140],[1750,.16,480],[940,.12,470]][Math.max(0,city)];
    wind.frequency.setTargetAtTime(freq,context.currentTime,.38);
    depth.gain.setTargetAtTime(amount,context.currentTime,.32);lfo.frequency.value=hz;
    volume.gain.setTargetAtTime(ambient&&!paused?air*(city===1?.19:.37):0,context.currentTime,.16);
  }
  function chime(){
    if(!context||context.state!=='running')return;
    for(const [freq,gain] of [[1046,.035],[1568,.016],[3132,.006]]){
      const now=context.currentTime,osc=context.createOscillator(),g=context.createGain();
      osc.frequency.value=freq;
      g.gain.setValueAtTime(.00001,now);
      g.gain.exponentialRampToValueAtTime(gain,now+.018);
      g.gain.exponentialRampToValueAtTime(.00001,now+1.9);
      osc.connect(g).connect(context.destination);osc.start();osc.stop(now+2);
    }
  }
  function fade(seconds){
    clearInterval(fader);
    const from=player.volume,to=paused||!music||finished?0:vol,start=performance.now();
    fader=setInterval(()=>{
      const f=Math.min(1,(performance.now()-start)/1000/seconds);
      player.volume=Math.min(1,Math.max(0,from+(to-from)*f));
      if(f===1){
        clearInterval(fader);
        if(!music||paused||finished)player.pause();
      }
    },32);
  }
  function refresh(reset=false){
    nature();
    if(reset){clearInterval(fader);player.pause();player.removeAttribute('src');player.load()}
    if(music&&!paused&&!finished){
      if(!player.getAttribute('src')){player.volume=0;player.src='sound/'+recordings[queue[index]].id+'.mp3'}
      player.play().catch(err=>{
        if(err.name==='AbortError')return;
        problem=true;music=false;
        soundUpdate(true);
      });
    }
    fade(paused||!music?.35:1.55);
  }
  function next(){
    if(rest||index===queue.length-1&&currentVisit){finished=true;fade(.25)}
    else{index=(index+1)%queue.length;refresh(true)}
    soundUpdate();
  }
  player.addEventListener('ended',next);
  let currentVisit=false;
  return {
    sync(s,p,options,muted){
      const shift=s!==city||rest!==(p==='rest')||(p==='work'&&!currentVisit&&(finished||!music));
      paused=muted||p==='receipt';
      city=s;rest=p==='rest';currentVisit=p==='work';
      vol=options.vol;air=options.air;
      if(shift){
        const songs=[0,1,2,3,4,5,1,6],offset=[0,2,5,7,1,3][s];
        queue=rest?[7]:[...songs.slice(offset),...songs.slice(0,offset)];
        index=0;finished=false;
      }
      refresh(shift);
    },
    pause(on){paused=on;refresh()},
    unlock,chime,
    toggle(which){
      if(which==='music'){
        music=!music||finished; if(finished){index=0;finished=false}
      }else{unlock();ambient=!ambient}
      refresh(problem);problem=false;
    },
    skip(){index=(index+1)%queue.length;finished=false;music=true;refresh(true)},
    set(options){vol=options.vol;air=options.air;nature();fade(.1)},
    get playing(){return music&&!finished},get air(){return ambient},
    get title(){return recordings[queue[index]??0].title}
  };
})();
