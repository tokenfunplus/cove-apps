'use strict';
Object.assign(Lex,{
 music:['背景音乐','Music','音楽','배경 음악'],
 quietMusic:['轻柔','Soft','小さめ','작게'],
 audioAll:['切换全部声音','Toggle all audio','すべての音を切替','전체 소리 전환'],
 inlet0:['玫瑰螺庭','Rose Gardens','薔薇貝の庭','장미조개 정원'],
 inlet1:['沉船绿洲','Kelp Wreck','藻の沈没船','해초 난파선'],
 inlet2:['冰晶穹窟','Ice Vault','氷晶の洞窟','얼음 수정 동굴'],
 inlet3:['熔火山口','Caldera','海底火口','해저 분화구']
});

// Unlock the local media elements during a user gesture. Fade between them
// without losing either playhead, including when a guardian arrives mid-dive.
const Music=(()=>{
 let tracks,ctx;
 function create(url){
  const el=new Audio();
  el.crossOrigin='anonymous';el.loop=true;el.preload='auto';
  let gain;
  if(ctx){
   gain=ctx.createGain();gain.gain.value=0;
   ctx.createMediaElementSource(el).connect(gain);gain.connect(ctx.destination)
  }else el.volume=0;
  el.src=url;
  return {el,gain,volume:0,blocked:false}
 }
 function resume(t){
  if(t.el.paused&&!t.blocked)t.el.play().catch(e=>{if(e.name!=='AbortError')t.blocked=true})
 }
 function gesture(level){
  if(!level||typeof Audio==='undefined')return;
  if(!tracks){
   try{const Engine=window.AudioContext||window.webkitAudioContext;if(Engine)ctx=new Engine()}catch{}
   tracks=[create('music/Glasswater.mp3'),create('music/Current-Chase.mp3'),create('music/Tidal-Lanterns.mp3')];
   for(const t of tracks)resume(t)
  }
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
  for(const t of tracks)t.blocked=false
 }
 function silence(){
  for(const t of tracks||[]){
   if(t.el.paused&&!t.volume)continue;
   t.el.pause();t.volume=0;
   if(t.gain)t.gain.gain.value=0;else t.el.volume=0
  }
 }
 function mix(dt,view,track,level){
  if(!tracks)return;
  if(!level||document.hidden){silence();return}
  const intensity=view==='pause'?0:view==='play'?1:.53;
  for(let i=0;i<tracks.length;i++){
   const t=tracks[i],target=i===Number(track)?intensity*(level===1?.46:1)*[.68,.42,.54][i]:0;
   t.volume+=(target-t.volume)*(1-Math.exp(-dt*4.8));
   if(t.gain)t.gain.gain.setTargetAtTime(t.volume,ctx.currentTime,.03);
   else t.el.volume=t.volume;
   if(target>0)resume(t);
   else if(t.volume<.002&&!t.el.paused)t.el.pause()
  }
 }
 if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
  window.addEventListener('pagehide',silence)
 }
 return {gesture,mix}
})();
