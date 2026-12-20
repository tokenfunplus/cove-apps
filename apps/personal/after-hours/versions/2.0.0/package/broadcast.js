'use strict'
const calls=[912,966,1023,1068],notes=[[0,2,1],[1,0,3,2],[0,2,1,2,3],[3,2,1,3,0,2]],pitches=[293.66,349.23,440,523.25]
const callName=()=>T('After midnight','午夜寻台','真夜中の受信')
let signal=-1,answer='',tasks=[],sending=false
function endCall(){
 tasks.forEach(clearTimeout);tasks=[];sending=false;air.duck(1)
}
function callVoice(i,answered=false){
 const read=studio.canSpeak(i)?action('postSignalVoice'+Number(answered),icon('sound')+T('Read aloud','朗读','読み上げ')):''
 const continueStory=action('postSerialFromSignal',icon('mail')+T('Listener stories','听众故事','お便り連載'))
 const tape=i===2?action('postIntro',icon('tape')+T('Play intro','听前奏','イントロ')):''
 return '<div class="row post-onair">'+read+(answered?tape+continueStory:'')+'</div>'
}
function callsMenu(){
 endCall()
 panel(callName(),'<div class="caption">AM 00:00 — 04:00　・　'+Object.keys(S.answers).length+' / 4</div>'+
 hint(T('Find four stray signals, echo their melodies and answer the callers. They lead to a fifth station at daybreak.','转动调谐器，接住四段散落的信号。照着亮灯顺序回奏，给来信人回话，就能找到日出时的第五个频道。','四つの電波を探し、光る順に音を返して便りに返信すると、夜明けの第五局が現れます。'))+
 '<div class="views">'+stories().map((it,i)=>action('scan'+i,'<img alt="" src="city'+i+'.webp"><span>'+(i in S.answers?'✓ ':S.locks.includes(i)?'♪ ':'0'+(i+1)+'　')+it.name+'</span>','pic')).join('')+'</div>'+
 (unlocked()?action('dawn',icon('play',true)+'107.6　First Light','primary full'):''))
}
function scan(i){
 endCall();signal=i
 if(i in S.answers)return replyPage(i)
 if(S.tunes.includes(i))return incoming(i)
 if(S.locks.includes(i))return melody(i)
 const n=calls[i],min=n-[17,37,26,38][i],max=Math.min(min+45,1080)
 panel(stories()[i].name,'<div class="receiver"><div class="scanrow"><strong id="mhz"></strong> FM<span id="sig"></span></div><div class="bars">'+Array.from({length:30},(_,i)=>'<i style="height:'+(3+i*.73)+'px"></i>').join('')+'</div><input id="wave" aria-label="FM" type="range" min="'+min+'" max="'+max+'" value="'+min+'"><div class="ends">'+(min/10).toFixed(1)+'<span>'+(max/10).toFixed(1)+'</span></div></div>'+
 hint(T('Move the dial to peak signal. Fine-tune with − and +.','拖动调频滑杆寻找信号峰值，用 − 和 + 微调。','つまみを動かして最大感度を探し、− と + で微調整。'))+
 row(tiny('stepDown','minus','− 0.1 MHz')+tiny('stepUp','plus','+ 0.1 MHz')+action('lock',T('Lock signal','锁定信号','受信'),'primary fill'))+
 action('call',back(),'bare'),'radioBox')
 const r=$('#wave')
 let last=-1
 r.oninput=()=>{
  const v=+r.value,d=Math.abs(v-n),strength=Math.max(1,Math.round(100*(1-d/48)**2))
  $('#mhz').textContent=(v/10).toFixed(1);$('#sig').textContent=strength+'%'
  r.style.setProperty('--v',(v-min)*100/(max-min)+'%')
  $$('.bars i').forEach((e,i)=>e.classList.toggle('hot',i<strength*.30))
  $('.receiver').classList.toggle('locked',d===0)
  if(v!==last&&last>=0){if(!d)air.bell(659,0,.41);else air.tick(v)}
  last=v
 };r.oninput()
}
function melody(i){
 endCall();answer='';air.duck(.32)
 panel(stories()[i].name,'<div class="caption">FM '+(calls[i]/10).toFixed(1)+'　/　ECHO</div>'+
 hint(T('Repeat the lights in order. Replay or reveal the sequence at any time.','照着亮灯顺序按键。可以反复试听，静音时也能查看顺序。','光る順に押そう。何度でも再生でき、消音時も順番を表示できます。'))+
 '<div class="pattern" aria-live="polite"></div><div class="pads">'+pitches.map((n,k)=>action('pad'+k,'<b>'+('DFAC'[k])+'</b><small>0'+(k+1)+'</small>','pad')).join('')+'</div>'+
 '<div class="status" role="status"></div>'+row(action('replay',icon('play',true)+T('Replay','重听','再生'))+action('reveal',T('Show sequence','显示顺序','順を表示'))+action('call',back())),'radioBox')
 replay(i)
}
function fillPattern(k){
 $('.pattern').innerHTML=notes[signal].map((x,i)=>'<span class="'+(k===i?'glint':'')+'">'+(k===i?'DFAC'[x]:answer[i]!=null?'DFAC'[+answer[i]]:'·')+'</span>').join('')
}
function blink(k){
 const el=$('[data-a=pad'+k+']');el.classList.add('flash')
 tasks.push(setTimeout(()=>el.classList.remove('flash'),349))
 air.bell(pitches[k],0,.85,.164)
}
function replay(i){
 endCall();air.duck(.32);sending=true;answer='';fillPattern(-1)
 $$('.pad').forEach(el=>{el.disabled=true;el.classList.remove('flash')})
 $('.status').textContent=T('Listen…','接收中…','受信中…')
 notes[i].forEach((k,j)=>tasks.push(setTimeout(()=>{blink(k);fillPattern(j)},260+j*560)))
 tasks.push(setTimeout(()=>{
  sending=false;fillPattern(-1);$$('.pad').forEach(el=>el.disabled=false)
  $('.status').textContent=T('Your turn','轮到你了','あなたの番')
 },260+notes[i].length*560))
}
function incoming(i){
 endCall()
 let it=stories()[i]
 panel(it.name,'<div class="postcard"><img src="city'+i+'.webp" alt=""><small>FM '+(calls[i]/10).toFixed(1)+'</small></div>'+hint(it.letter)+callVoice(i)+
 '<div class="options">'+it.choices.map(([text],k)=>action('return'+k,'↳　'+text)).join('')+'</div>'+action('call',back(),'bare'),'radioBox')
}
function replyPage(i){
 const done=unlocked(),it=stories()[i],k=S.answers[i]
 panel(it.name,'<div class="postcard"><img src="city'+i+'.webp" alt=""><small>✓　'+Object.keys(S.answers).length+'/4</small></div>'+
 hint('“'+it.choices[k][0]+'”')+'<p class="line">'+it.choices[k][1]+'</p>'+callVoice(i,true)+
 (done?hint(T('A new station is on air at sunrise.','日出频道已开播。','夜明けの放送が始まりました。')):'')+
 row((done?action('dawn','107.6　First Light','primary'):action('call',callName(),'primary'))+action('again',T('Other reply','换个回复','別の返信'))+action('echo',T('Play again','再玩一次','もう一度')))+(done?action('call',back(),'bare'):''),'radioBox')
}
function broadcastAction(a){
 const cmd=a.replace(/\d+$/,''),k=+a.match(/\d+$/)?.[0],i=signal
 if(['call','again','echo','return','dawn','postIntro'].includes(cmd))mail.halt()
 switch(cmd){
 case 'postSignalVoice':{
  const story=stories()[i]
  mail.talk(k?story.choices[S.answers[i]][1]:story.letter,i,$('[data-a='+a+']'));break
 }
 case 'postIntro':air.cameo(S.answers[2]);break
 case 'call':callsMenu();break
 case 'scan':scan(k);break
 case 'stepDown':case 'stepUp':{
  const el=$('#wave')
  if(a==='stepDown')el.stepDown();else el.stepUp();el.oninput();break
 }
 case 'lock':{
  const d=+$('#wave').value-calls[i]
  if(d){toast(d>0?T('Go lower','向低频调','周波数を下げて'):T('Go higher','向高频调','周波数を上げて'));break}
  if(!S.locks.includes(i))S.locks.push(i)
  save();melody(i);break
 }
 case 'pad':
  if(sending)break
  blink(k)
  if(notes[i][answer.length]!==k){answer='';fillPattern(-1);$('.status').textContent=T('Signal reset. Try from the first note.','信号偏了，从第一个音再试一次。','最初の音からもう一度。');break}
  answer+=k;fillPattern(-1)
  $('.status').textContent=answer.length+' / '+notes[i].length
  if(answer.length===notes[i].length){
   sending=true;if(!S.tunes.includes(i))S.tunes.push(i);save()
   tasks.push(setTimeout(()=>incoming(i),450))
  }
  break
 case 'replay':replay(i);break
 case 'reveal':if(!S.tunes.includes(i)||answer.length!==notes[i].length){
   endCall();air.duck(.32);$$('.pad').forEach(el=>{el.classList.remove('flash');el.disabled=false});fillPattern(-1)
   $('.status').textContent=notes[i].map(n=>'DFAC'[n]).join('　')
  }break
 case 'again':incoming(i);break
 case 'echo':melody(i);break
 case 'return':S.answers[i]=k;air.bell(554);air.bell(830,.18);save();updatePresets();replyPage(i);break
 case 'dawn':if(unlocked()){programme.end();S.scene=-1;closeBox();choose(12,'station')}break
 default:return false
 }
 return true
}
