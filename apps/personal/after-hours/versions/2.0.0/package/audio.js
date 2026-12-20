'use strict'
// Independent voice and shortwave buses keep narration and call cues intelligible.
const air=(()=>{
 let ctx,out,music,duck,voice,filter,analyser,ambience,playing=false,seq=0,fadeTimer=0
 const layers={},open=new Set()
 let lastTick=-99,current,audible,standby,fieldTape,lastTape,voiceLevel=1,signalLevel=1
 const quiet=()=>S.arrangement==='quiet'
 function hold(param,now){
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now)
  else {const v=param.value;param.cancelScheduledValues(now);param.setValueAtTime(v,now)}
 }
 const bins=new Uint8Array(1024),domain=new Uint8Array(1024)
 const gain=(to,v=0)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g}
 function fade(g,v,d=.08){
  if(!g)return
  const p=g.gain,n=ctx.currentTime
  hold(p,n)
  p.setTargetAtTime(v,n,d)
 }
 function buffer(sec,render){
  // Ambient beds are band-limited. Avoid scaling their memory footprint
  // with an external interface running at 96 or 192 kHz.
  const rate=24000,b=ctx.createBuffer(2,Math.floor(sec*rate),rate)
  for(let i=0;i<2;i++)render(b.getChannelData(i),rate,i)
  return b
 }
 function loop(b,to,hz,q=.5,type='lowpass',offset=0){
  const s=ctx.createBufferSource();s.buffer=b;s.loop=true
  if(hz){const f=ctx.createBiquadFilter();f.frequency.value=hz;f.type=type;f.Q.value=q;s.connect(f).connect(to)}
  else s.connect(to)
  s.start(0,offset)
 }
 function field(){
  const rnd=()=>Math.random()*2-1
  const noise=buffer(8.37,(a)=>{let n=0;for(let i=0;i<a.length;i++){n=.929*n+rnd()*.19;a[i]=n*.56}})
  const dust=buffer(11.26,(a,hz)=>{
   for(let i=0;i<195;i++){
    const t=Math.floor(Math.random()*a.length),peak=.012+Math.random()**4*.31
    const n=Math.round(hz*(.001+Math.random()**3*.015))
    for(let j=0;j<n;j++)a[(t+j)%a.length]+=peak*rnd()*(1-j/n)**5
   }
  })
  const drops=buffer(6.717,(a,hz,ch)=>{
   for(let i=0;i<230;i++){
    const t=Math.floor(Math.random()*a.length),level=Math.random()**5*.087,f=500+Math.random()*1500
    for(let j=0;j<hz*.043;j++){const s=j/hz;a[(t+j)%a.length]+=Math.exp(-s*112)*level*(rnd()+.33*Math.sin(6.28*s*(f+4350*s)))}
   }
  })
  for(const k of ['rain','sea','vinyl','fire','hiss'])layers[k]=gain(ambience)
  // Independent, slow swells keep the window and the stove from repeating
  // in step with the short noise beds.
  function drift(to,period,amount){
   const lfo=ctx.createOscillator(),g=gain(to,1-amount)
   lfo.frequency.value=1/period;lfo.connect(gain(g.gain,amount));lfo.start()
   return g
  }
  loop(noise,drift(layers.rain,18.6,.13),2300,.37,'bandpass')
  loop(drops,drift(layers.rain,9.9,.23))
  loop(noise,layers.hiss,2400,1.3,'bandpass',.23)
  loop(dust,layers.vinyl,5400);loop(noise,gain(layers.vinyl,.17),2800,.45,'bandpass',1.4)
  loop(dust,layers.fire,1460,.45,'lowpass',5.1);loop(noise,drift(gain(layers.fire,.56),5.41,.21),270,.4,'bandpass',2.7)
  for(const [i,hz] of [350,1700].entries()){
   let wash=gain(layers.sea,.39),swell=ctx.createOscillator(),amp=gain(wash.gain,.31)
   swell.frequency.value=i ? .153 : .109;swell.connect(amp);swell.start()
   loop(noise,wash,hz,.52,'bandpass',i?3.89:4.31)
  }
 }
 function boot(){
  if(!ctx){
   ctx=new AudioContext()
   const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-5;limiter.ratio.value=6;limiter.knee.value=4;limiter.attack.value=.003;limiter.release.value=.2
   limiter.connect(ctx.destination)
   out=gain(limiter,S.volume);voice=gain(out,voiceLevel);duck=gain(voice,signalLevel)
   ambience=gain(duck,0)
   analyser=ctx.createAnalyser();analyser.fftSize=2048;analyser.smoothingTimeConstant=.73;analyser.minDecibels=-94;analyser.maxDecibels=-21
   analyser.connect(duck)
   filter=ctx.createBiquadFilter();filter.type='highshelf';filter.frequency.value=2300;filter.connect(analyser)
   music=gain(filter,1)
   field()
  }
  clearTimeout(fadeTimer)
  return ctx.resume()
 }
 // Two musical buses converge onto a single fader per deck. The record is
 // also the media clock in live mode, but its direct send is then silent.
 function deckSlot(id){
  const audio=new Audio()
  audio.crossOrigin='anonymous';audio.preload='auto'
  const g=gain(music),disc=gain(g,1),source=ctx.createMediaElementSource(audio)
  source.connect(disc)
  const x={id,audio,g,disc,source}
  open.add(x)
  audio.onplaying=()=>follow(x)
  audio.onseeked=()=>follow(x)
  audio.onwaiting=audio.onpause=audio.onseeking=()=>x.band?.hold()
  audio.ontimeupdate=()=>{
   if(!playing||audio.paused||audio.seeking||!audio.duration)return
   follow(x)
   if(x!==current||x!==audible)return
   const remaining=audio.duration-audio.currentTime
   if(remaining>15)return
   const next=nextCut()
   if(!available().includes(next))return
   if(!standby||standby.id!==next){
    if(standby)release(standby)
    standby=deckSlot(next)
   }
   // Never start the fade on a timer alone. A late decoder keeps the old
   // deck on air until its successor can start, even after a manual seek.
   if(remaining>4.5||standby.audio.readyState<3||draggingLP||$('#progress')?.matches(':active'))return
   if(stopAt&&stopAt-Date.now()<=remaining*1000)return
   handoff()
  }
  audio.onended=()=>{if(x===current&&playing)handoff()}
  audio.src='track'+id+'.mp3'
  return x
 }
 let segue=false
 function handoff(){
  segue=true
  try{advance()}finally{segue=false}
 }
 function follow(x){
  const song=x.audio
  if(x.band&&playing&&!song.paused&&!song.seeking&&song.readyState>=2)x.band.sync(song.currentTime)
 }
 function release(x){
  if(!x||!open.delete(x))return
  clearTimeout(x.retire)
  const a=x.audio
  a.onplaying=a.ontimeupdate=a.onended=a.onwaiting=a.onpause=a.onseeking=a.onseeked=null
  a.pause();a.removeAttribute('src');a.load()
  x.band?.dispose();x.source.disconnect();x.g.disconnect()
 }
 function power(g,up,seconds){
  const p=g.gain,n=ctx.currentTime
  hold(p,n)
  const start=p.value
  for(let k=1;k<=24;k++){
   const angle=Math.PI/2*k/24
   p.linearRampToValueAtTime(up?start+(1-start)*Math.sin(angle):start*Math.cos(angle),n+seconds*k/24)
  }
 }
 function retire(x,d){
  if(!x)return
  power(x.g,false,d)
  clearTimeout(x.retire)
  x.retire=setTimeout(()=>{if(x!==current&&x!==audible)release(x)},Math.ceil(d*1000)+35)
 }
 function arrange(x){
  const style=S.arrangement||'blend'
  if(x.style===style)return
  const live=style==='live'||style==='quiet'||style==='blend'&&x.turn%2===0
  const first=!x.style,prior=x.band
  if(!first&&!!prior===live&&(x.style==='quiet')===quiet()){x.style=style;return}
  const time=first?.018:.63
  const old=x.instrument
  x.style=style;x.band=x.instrument=null
  if(prior){
   power(old,false,time)
   setTimeout(()=>{prior.dispose();old.disconnect()},time*1000+60)
  }
  if(live){
   x.instrument=gain(x.g)
   const take=style==='blend'?x.turn/2:x.turn
   x.band=ensemble.create(ctx,x.instrument,x.id,take,quiet(),lengths[x.id])
   follow(x)
   power(x.instrument,true,time)
  }
  power(x.disc,!live,time)
 }
 function level(v=S.volume){fade(out,v,.05)}
 function apply(){
  if(!ctx)return
  if(current)arrange(current)
  fade(layers.rain,S.rain*.67,.21);fade(layers.sea,S.sea*.61,.22)
  fade(layers.vinyl,S.vinyl*.91,.16);fade(layers.fire,S.fire*.69,.14)
  if(playing)fade(ambience,quiet()?.57:1,.31)
  fade(music,S.music,.09)
  filter.gain.setTargetAtTime(S.tone-(quiet()?2:0),ctx.currentTime,.072)
 }
 async function go(id,reset=false,position=0){
  const token=++seq,old=audible,automatic=segue
  try{
   const resume=boot()
   const replace=!current||current.id!==id||reset||current.audio.ended
   if(replace){
    if(current&&current!==audible)release(current)
    if(standby&&standby.id!==id)release(standby)
    current=standby?.id===id?standby:deckSlot(id);standby=null
    S.takes??=[]
    const prior=S.takes[id]||0
    current.turn=position>0&&prior?prior:prior+1
    S.takes[id]=current.turn
   }
   const x=current
   playing=true
   if(position>0)x.audio.currentTime=Math.min(position,lengths[id]-.1)
   apply();level(S.volume*falloff())
   const play=x.audio.play()
   lights()
   await Promise.all([resume,play])
   if(token!==seq)return
   const changed=old&&old!==x
   const remain=changed?old.audio.duration-old.audio.currentTime:0
   const seconds=automatic&&remain>0?Math.max(.1,Math.min(remain,4.5)):changed?.58:.21
   audible=x
   if(changed){
    retire(old,seconds)
    if(!automatic&&stationOf(old.id)!==stationOf(id))staticPulse()
   }
   follow(x);power(x.g,true,seconds)
   const tape=S.answers[2]??S.postRoute?.[2]
   if(replace&&S.fx&&S.volume&&!quiet()&&stationOf(id)===2&&position===0&&tape!=null&&tape!==lastTape){
    playTape(tape,false,automatic?seconds*.53:.24)
    lastTape=tape
   }
  }catch{
   if(token!==seq)return
   stop();toast(T('Could not play. Press play to retry.','未能播放，请点击播放重试。','再生ボタンで再試行してください。'))
  }
 }
 function stop(sleep=false){
  ++seq;playing=false
  if(fieldTape)fade(fieldTape,0,.034)
  for(const x of open){
   if(x===standby)continue
   if(x!==current){if(sleep)release(x);else retire(x,.074);continue}
   if(sleep){
    x.audio.pause();x.g.gain.cancelScheduledValues(0);x.g.gain.value=0
   }else fade(x.g,0,.031)
  }
  audible=current
  fade(ambience,0,.05);fade(layers.hiss,0,.045)
  if(sleep&&ctx){
   out.gain.cancelScheduledValues(0);out.gain.value=0
   ambience.gain.cancelScheduledValues(0);ambience.gain.value=0
  }
  const stamp=seq
  setTimeout(()=>{if(stamp===seq)current?.audio.pause()},196)
  lights();rest(900)
 }
 function playTape(answer,explicit=true,offset=0){
  if(!S.volume||stopAt&&falloff()<=0)return
  boot().catch(()=>{})
  if(!playing)level(S.volume)
  if(fieldTape)fade(fieldTape,0,.03)
  const s=ctx.createBufferSource(),g=fieldTape=gain(explicit?out:current.g,explicit?.97:.66)
  s.buffer=ensemble.signature(ctx,answer===1);s.connect(g)
  s.onended=()=>{if(fieldTape===g)fieldTape=null;g.disconnect()}
  s.start(ctx.currentTime+offset)
  rest((s.buffer.duration+offset+.25)*1000)
 }
 function rest(t){clearTimeout(fadeTimer);fadeTimer=setTimeout(()=>{if(!playing&&ctx)ctx.suspend()},t)}
 function staticPulse(){
  if(quiet()||quietView||stopAt||!S.fx||!playing||!layers.hiss)return
  fade(layers.hiss,.19,.008)
  layers.hiss.gain.setTargetAtTime(0,ctx.currentTime+.068,.038)
 }
 function bell(k,d=0,len=.66,amp=.115){
  if(!S.volume||!S.fx||stopAt&&falloff()<=0)return
  boot().catch(()=>{})
  if(!playing)level(S.volume*falloff())
  const t=ctx.currentTime+d
  for(let i=1;i<=3;i++){
   let o=ctx.createOscillator(),g=gain(out);o.frequency.value=k*(i===2?2.002:i)
   g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(amp/(i*i),t+.009);g.gain.exponentialRampToValueAtTime(.00001,t+len/Math.sqrt(i))
   o.connect(g);o.start(t);o.stop(t+len+.03)
  }
  rest((len+d+.5)*1000)
 }
 function tick(k){
  if(quiet()||quietView||!S.fx||!ctx||ctx.state!=='running'||performance.now()-lastTick<47)return
  lastTick=performance.now();bell(420+Math.round(k%2)*59,0,.048,.038)
 }
 function peak(){
  if(!playing||!analyser)return 0
  analyser.getByteTimeDomainData(domain);let r=0;for(let v of domain)r+=(v-128)**2
  return Math.sqrt(r/domain.length)/128
 }
 function spectrum(){if(playing&&analyser)analyser.getByteFrequencyData(bins);else bins.fill(0);return bins}
 return {go,stop,level,apply,staticPulse,bell,tick,peak,spectrum,cameo:playTape,
  duck:v=>fade(duck,signalLevel=v,.13),
  voice:v=>fade(voice,voiceLevel=v,v<1?.072:.34),
  get playing(){return playing},get song(){return current?.audio},get context(){return ctx},get id(){return current?.id??-1},
  get live(){return !!current?.band},get takeTitle(){return current?.band?.title||''}}
})()
