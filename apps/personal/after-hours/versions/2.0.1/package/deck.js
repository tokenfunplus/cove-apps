'use strict'
let draggingLP=null
function deck(){
 panel(T('Listening room','黑胶唱机','リスニングルーム'),
 '<div class="turntable"><div class="jacket"></div><div class="platter" role="slider" aria-valuemin="0" aria-valuemax="1000" aria-label="'+T('Seek','播放进度','再生位置')+'" tabindex="0"><div class="disc"><div class="label"></div><i></i></div></div><div class="arm"><div class="wand"></div></div></div>'+
 '<div class="diskText"><span id="diskArtist"></span><strong id="diskName"></strong></div>'+
 '<div class="diskRange"><span id="past"></span><input type="range" id="lpSlider" min="0" max="1000" aria-label="'+T('Progress','播放进度','進行状況')+'"><span id="end"></span></div>'+
 '<div class="spinKeys">'+tiny('star','star',T('Favorite','收藏','お気に入り'))+tiny('prev','prev',T('Previous','上一首','前の曲'))+tiny('play','play',T('Play','播放','再生'),'go')+tiny('next','next',T('Next','下一首','次の曲'))+tiny('tracklist','disc',bTitle())+'</div>'+
 '<div class="caption">'+T('Turn the vinyl to seek. One revolution moves 30 seconds.','按住黑胶转动可快进或倒带，一圈 30 秒。','盤を回して再生位置を調整。一周で30秒。')+'</div>','deck')
 const lp=$('.platter'),scrub=$('#lpSlider')
 const theta=e=>{let r=lp.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)}
 lp.onpointerdown=e=>{
  if(draggingLP||!air.song?.duration)return
  lp.setPointerCapture(e.pointerId)
  draggingLP={ptr:e.pointerId,angle:theta(e),at:air.song.currentTime,track:S.track};lp.classList.add('held')
 }
 lp.onpointermove=e=>{
  if(!draggingLP||draggingLP.ptr!==e.pointerId||draggingLP.track!==S.track)return
  const a=theta(e),d=a-draggingLP.angle
  draggingLP.angle=a
  const dt=30*Math.atan2(Math.sin(d),Math.cos(d))/(2*Math.PI)
  if(Math.abs(dt)>9)return
  draggingLP.at=lim(draggingLP.at+dt,0,air.song.duration-.09)
  refreshLP()
 }
 lp.onlostpointercapture=()=>{
  if(draggingLP&&draggingLP.track===S.track&&air.song?.duration)air.song.currentTime=draggingLP.at
  draggingLP=null;lp.classList.remove('held')
 }
 lp.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||!air.song?.duration)return
  e.preventDefault();air.song.currentTime=lim(air.song.currentTime+(e.key==='ArrowLeft'?-5:5),0,air.song.duration-.1);refreshLP()
 }
 scrub.oninput=()=>{if(air.song?.duration)air.song.currentTime=air.song.duration*scrub.value/1000;refreshLP()}
 refreshLP()
}
function refreshLP(){
 if(!$('#box.deck[open]')){draggingLP=null;return}
 const deck=$('.turntable'),k=S.track,album=deck.dataset.cut,on=air.playing
 if(album!==String(k)){
  draggingLP=null;deck.dataset.cut=k;$('.jacket').innerHTML=$('.label').innerHTML=sleeve(k)
  $('#diskArtist').textContent=freq[S.i]+' FM　/　'+names[S.i]+'　·　'+genres[S.i]
  $('#diskName').textContent=tracks[k]
  if(S.motion&&!reduced.matches)$('.jacket').animate([{opacity:.5,transform:'translate(-18px,4px) rotate(-8deg)'},{opacity:1,transform:'rotate(-5deg)'}],{duration:540})
 }
 const state=on+'|'+S.likes.includes(k)
 if(deck.dataset.state!==state){
  deck.dataset.state=state;deck.classList.toggle('turn',on)
  const play=$('.spinKeys [data-a=play]'),star=$('.spinKeys [data-a=star]')
  play.innerHTML=icon(on?'pause':'play',true);play.ariaLabel=play.title=$('#play').title
  star.innerHTML=icon('star',S.likes.includes(k));star.classList.toggle('liked',S.likes.includes(k))
 }
 const duration=air.song?.duration||lengths[k],pos=draggingLP?.at??air.song?.currentTime??0,fraction=lim(pos/duration,0,1)
 const slider=$('#lpSlider');slider.disabled=!air.song?.duration
 if(!slider.matches(':active'))slider.value=Math.round(fraction*1000)
 slider.style.setProperty('--v',100*fraction+'%')
 $('.platter').setAttribute('aria-valuenow',slider.value)
 $('#end').textContent=fmt(duration);$('#past').textContent=fmt(pos)
 $('.wand').style.transform='rotate('+(on?17+17*fraction:-7)+'deg)'
 const angle=draggingLP?draggingLP.at*12:S.motion&&!reduced.matches?pos*82:0
 $('.disc').style.transform='rotate('+angle+'deg)'
}

