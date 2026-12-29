'use strict';
Object.assign(Lex,{
 runs:['逐潮竞速','Tide runs','潮流レース','조류 경주'],
 buoys:['光环','Gates','リング','고리'],
 gold:['金牌','Gold','金','금'],
 silver:['银牌','Silver','銀','은'],
 bronze:['铜牌','Bronze','銅','동'],
 runBest:['最快纪录','Personal best','自己ベスト','최고 기록'],
 runRecord:['刷新纪录','New best','記録更新','신기록'],
 runClear:['抵达终点','Finish','完走','완주'],
 tryRun:['再跑一次','Race again','もう一度','다시 도전'],
 nextRun:['下一航线','Next course','次のコース','다음 코스'],
 rawTime:['游泳用时','Swim time','タイム','수영 시간'],
 penalty:['触碰海葵','Sting penalty','イソギンチャクの加算','말미잘 벌점'],
 raceStart:['点击海面或按方向键出发','Click the water or steer to start','海をクリックか移動キーで開始','바다를 클릭하거나 방향키로 출발'],
 raceTouch:['拖动出发','Drag to start','ドラッグで開始','드래그하여 출발'],
 raceAim:['穿过亮起的光环','Swim through the bright gate','光るリングをくぐろう','빛나는 고리를 통과하세요'],
 dashGate:['冲刺穿过箭头环','Dash through the arrow','矢印をダッシュで通過','화살표 고리로 돌진하세요'],
 pulseGate:['在波纹环内释放脉冲','Pulse inside the ripple gate','波紋の中でパルス','물결 고리 안에서 파동을 쓰세요'],
 runTarget:['冲过终点','Cross the finish line','ゴールへ','결승선을 통과하세요'],
 runTip:['依次过环，每过一环两项技能都会恢复。冲刺穿过箭头，在波纹内释放脉冲。','Each gate refreshes both skills. Dash through arrows and pulse inside ripples.','リングを通るたびに両スキル回復。矢印はダッシュで通過、波紋の中ではパルス。','고리를 통과할 때마다 두 기술이 충전돼요. 화살표는 돌진으로 통과하고 물결 안에서는 파동을 쓰세요.'],
 thornTip:['海葵会加罚 1.5 秒。用脉冲驱散，或冲刺穿过。','Stings cost 1.5s. Pulse to clear anemones or dash through them.','イソギンチャクに触れると1.5秒加算。パルスで消すかダッシュで抜けよう。','말미잘에 닿으면 1.5초가 추가돼요. 파동으로 없애거나 돌진으로 지나가세요.'],
 unlockPulse:['完成四条航线，解锁脉冲初生形态。','Finish all four courses to unlock the Pulse starting form.','全4コース完走でパルスの初期形態を解放。','네 코스를 모두 완주하면 파동 시작 형태가 열려요.'],
 wakeGuide:['跟随最佳纪录的幻影','Race your best ghost','ベストのゴーストを表示','최고 기록 잔상 표시'],
 wakeOn:['幻影已开启','Ghost on','ゴーストあり','잔상 켜짐'],
 wakeOff:['幻影已关闭','Ghost off','ゴーストなし','잔상 꺼짐']
});

const Regatta=(()=>{
 const time=ticks=>{
  const n=Math.round(ticks*100/60);
  return Math.floor(n/6000)+':'+String(Math.floor(n%6000/100)).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
 };
 const rank=zone=>Tides.medal(zone,db.runs[zone]?.time);
 const badge=n=>n?'<span class="podium p'+n+'">'+glyph('star')+txt(['','bronze','silver','gold'][n])+'</span>':'';
 function routeMap(route){
  const path=[[0,0],...route];
  const xs=path.map(a=>a[0]),ys=path.map(a=>a[1]),w=Math.max(...xs),h=Math.max(...ys)-Math.min(...ys);
  const k=Math.min(149/w,62/h);
  const dots=path.map(([x,y])=>[6+x*k,37+(y-Math.min(...ys)-h*.5)*k]);
  return '<svg viewBox="0 0 161 74" aria-hidden="true"><polyline points="'+dots.join(' ')+'" stroke-dasharray="3 3"/>'+
   dots.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i&&i!==route.length?2.2:4)+'" fill="'+(!i?'#071725':i===route.length?'#ffe29b':'currentColor')+'"/>').join('')+'</svg>'
 }
 function wakeSwitch(){
  return btn('ghost',glyph('orbit')+txt(db.noGhost?'wakeOff':'wakeOn'),'mini','aria-pressed="'+!db.noGhost+'" title="'+txt('wakeGuide')+'"')
 }
 function goals(q){
  return ['gold','silver'].map((key,i)=>badge(3-i)+' '+q[key]+txt('seconds')).join(' &nbsp; ')
 }
 function unlock(){
  return Tides.completed(db.runs)===4?'✓ '+txt('origin')+' · '+txt('pulse'):txt('unlockPulse')
 }
 function menu(){
  game=null;
  const cards=Tides.courses.map((q,i)=>{
   const best=db.runs[i]?.time;
   const record=best?badge(rank(i))+' '+time(best):goals(q);
   return btn('run-'+i,'<span class="trackArt">'+routeMap(q.route)+'</span><span class="courseName"><small>'+roman[i]+' &nbsp; / &nbsp; '+txt('buoys')+' '+q.route.length+'</small><b>'+txt('inlet'+i)+'</b><span>'+record+'</span></span>'+glyph('next'),'course landscape zone'+i)
  }).join('');
  const summary='<small class="dim">'+Tides.completed(db.runs)+' / 4</small>';
  panel('runs',txt('runs')+' '+summary,'<p>'+txt('runTip')+' '+txt('thornTip')+'</p><div class="courseGrid">'+cards+'</div><div class="line routeFoot"><span class="em">'+unlock()+'</span>'+(Tides.completed(db.runs)?wakeSwitch():'')+'</div>','big regatta')
 }
 function start(zone){
  if(stale||offline||!Tides.courses[zone])return;
  game=Tides.create(zone,db.runs[zone]);
  carry=0;Vision.reset(game);play()
 }
 function paused(){
  const s=game,r=s.race;
  panel('pause',txt('runs'),'<div class="line trialTime"><b>'+txt('inlet'+s.zone)+' · '+r.index+' / '+r.gates.length+'</b>'+time(Tides.ticks(s))+'</div>'+
   '<p>'+txt('runTip')+' '+txt('thornTip')+'</p><div class="line">'+goals(Tides.courses[s.zone])+'</div>'+
   '<div class="choice">'+btn('resume',txt('resume')+glyph('arrow'),'primary')+btn('run-'+s.zone,txt('tryRun'))+
   '<div class="inline">'+(r.record?wakeSwitch():'')+circle('settings','gear',txt('settings'))+btn('runs',txt('runs'),'mini')+'</div></div>','regatta','resume')
 }
 function finish(){
  const s=game,r=s.race,z=s.zone,t=Tides.ticks(s);
  const improved=Tides.save(s,db.runs);
  if(improved)remember();
  const stat=(key,value)=>'<div class="stat"><span class="dim">'+txt(key)+'</span><b>'+value+'</b></div>';
  const details=stat('rawTime',time(r.frames))+stat('penalty','+'+(r.penalty/60).toFixed(1)+txt('seconds'))+stat('runBest',time(db.runs[z].time));
  const medal=Tides.medal(z,t);
  const target=medal===3?unlock():goals(Tides.courses[z]);
  panel('result',txt(improved&&r.record?'runRecord':'runClear'),'<div class="timeBanner landscape zone'+z+'"><div>'+badge(medal)+'<b>'+time(t)+'</b>'+txt('inlet'+z)+'</div></div>'+
   details+'<div class="targetTime">'+target+'</div><div class="choice">'+btn('run-'+z,txt('tryRun'),'primary')+
   '<div class="inline">'+btn('runs',txt('runs'),'mini')+(z<3?btn('run-'+(z+1),txt('nextRun')+glyph('next'),'mini'):'')+'</div></div>','regatta','runs')
 }
 function event(name,e,value){
  if(name==='gate'){
   Vision.fx('adapt',e,value,game);Sonar.play(game.cleared?'clear':'shield',.9)
  }else if(name==='disperse'){
   Vision.fx('dash',e,0,game)
  }else if(name==='sting'){
   Vision.fx('hurt',e,0,game);Sonar.play('hurt',.6);say(txt('penalty')+' +1.5'+txt('seconds'),1)
  }else{
   Vision.fx(name,e,value,game);Sonar.play(name,.8)
  }
 }
 function hud(s,set){
  const r=s.race,q=r.gates[r.index];
  set('#level',txt('buoys'));set('#health',r.index+' / '+r.gates.length);
  $('#hp').style.width=(r.index/r.gates.length*100)+'%';
  set('#where b',time(Tides.ticks(s)));set('#where small',txt('inlet'+s.zone));
  set('#signs small',txt(r.record?'runBest':'gold'));
  set('#signs strong',time(r.record?.time||Tides.courses[s.zone].gold*60));
  let hint=txt(({dash:'dashGate',pulse:'pulseGate',swim:'raceAim',finish:'runTarget'})[q.kind]);
  if(!r.frames)hint=txt(usingTouch?'raceTouch':'raceStart');
  set('#rec',hint);
  const below=q.y>s.p.y+s.p.r*3;
  $('#rec').classList.toggle('upperHint',below);
  const delta = r.splits[r.index-1]-r.record?.splits?.[r.index-1];
  const split=Number.isFinite(delta)?(delta>0?'+':'')+(delta/60).toFixed(2)+txt('seconds'):'';
  set('#callout',r.flash>0?split:'');
  $('#callout').classList.toggle('ahead',delta<=0);
  const skill=q.kind==='dash'||q.kind==='pulse'?q.kind:'';
  for(const el of skillData)el.classList.toggle('needed',el.dataset.act===skill)
 }
 return {menu,start,paused,finish,event,hud}
})();
