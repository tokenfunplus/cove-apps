'use strict';
Object.assign(Lex,{
 havens:['潮汐秘境','Sanctuaries','潮の秘境','물결 성소'],
 haven0:['沉琴神殿','Sunken Lyre','沈んだ竪琴','잠긴 리라'],
 haven1:['浮灯之森','Lantern Grove','灯りの森','등불 숲'],
 haven2:['镜月幽潭','Moon Mirror','月鏡の泉','달 거울'],
 haven3:['铸星熔炉','Star Forge','星の炉','별의 용광로'],
 gateTip:['在主线靠近菱形拱门，点按入口或按 F 进入秘境。每轮首次完成各区秘境可多一次重组。','Swim to a diamond arch in a story dive. Tap the entrance or press F. Each sanctuary grants one extra reroll per cycle.','物語で菱形の門に近づき、入口をタップするか F で秘境へ。各秘境で周回ごとに再抽選が1回増える。','이야기에서 마름모 문에 다가가 입구를 누르거나 F로 들어가세요. 주기마다 각 성소에서 다시 뽑기 1회를 얻어요.'],
 havenIntro:['唤醒秘境，结识五位居民。选一位同伴，带它回主线潜游。','Awaken each sanctuary to meet five residents. Choose one to join you in story dives.','秘境を目覚めさせて5匹の住民と出会い、1匹を物語の旅に誘おう。','성소를 깨워 다섯 주민을 만나고 이야기 잠수에 함께할 친구를 고르세요.'],
 havenDay:['静潮','Still Tide','凪の潮','잔잔한 물결'],
 havenNight:['夜潮','Night Tide','夜の潮','밤의 물결'],
 nightPrize:['完成夜潮，为这里的同伴点亮金色星环。','Clear Night Tide for a golden orbit around these companions.','夜の潮を達成するとここの仲間に金の星が巡る。','밤의 물결을 마치면 이곳 친구에게 황금 별이 맴돌아요.'],
 nightWin:['金色星环已点亮','Golden orbit unlocked','金の星を獲得','황금 별 획득'],
 memory0:['回奏石琴','Echo the stones','石の音を返す','돌의 메아리'],
 memory1:['引灯归巢','Guide the lights','灯りを導く','등불 이끌기'],
 memory2:['镜像共鸣','Align the twins','鏡像を重ねる','거울 맞추기'],
 memory3:['收集星火','Gather sparks','星火を集める','불꽃 모으기'],
 task0:['靠近亮起的琴石，依次释放脉冲','Swim to each lit stone and pulse','光る石に近づき順にパルス','빛나는 돌 곁에서 차례로 파동을 쓰세요'],
 task1:['靠近浮灯释放脉冲，带它回到中央','Pulse near a lantern and lead it to the center','灯りのそばでパルス、中央まで案内','등불 곁에서 파동을 쓰고 중앙으로 이끄세요'],
 task2:['在亮圈里停留，脉冲可以刹车','Hold still in either lit ring. Pulse to brake','光る輪の中で静止。パルスで急停止','빛나는 고리에 멈추세요. 파동으로 급정지해요'],
 task3:['冲刺穿过星火，脉冲能让星火静止','Dash through sparks. Pulse to freeze them','星火をダッシュで貫こう。パルスで固定','불꽃으로 돌진하세요. 파동으로 멈출 수 있어요'],
 harder0:['记住八次回声。停留两秒会出现提示。','Remember eight echoes. A hint appears after two seconds.','8つの音を覚えよう。2秒後にヒントが出る。','여덟 번의 울림을 기억하세요. 2초 뒤 힌트가 나타나요.'],
 harder1:['六盏浮灯，每次只能带回一盏。','Bring six lanterns home one at a time.','灯りを一つずつ、六つ運ぼう。','등불 여섯 개를 한 번에 하나씩 데려오세요.'],
 harder2:['五对光圈会慢慢滑动。','Align five pairs of drifting rings.','ゆっくり動く5組の輪に合わせよう。','천천히 움직이는 고리 다섯 쌍을 맞추세요.'],
 harder3:['八颗星火加速环绕，冻结缩短到 1.6 秒。','Eight faster sparks. Freezes last 1.6 seconds.','8つの星火が加速し、停止は1.6秒だけ。','빨라진 불꽃 여덟 개가 1.6초만 멈춰요.'],
 homeward:['回到中央','Return to the center','中央へ戻ろう','중앙으로 돌아가세요'],
 listen:['留意琴石亮起的顺序','Watch the stones light up in order','石が光る順番を覚えよう','돌이 빛나는 순서를 기억하세요'],
 retryCue:['再靠近亮起的琴石一点','Move closer to the glowing stone','光る石にもっと近づこう','빛나는 돌에 더 다가가세요'],
 still:['保持不动','Hold still','そのまま静止','가만히 멈추세요'],
 completeHaven:['秘境苏醒','Sanctuary awakened','秘境が目覚めた','깨어난 성소'],
 extraRoll:['本轮重组次数 +1','One extra reroll this cycle','今回の再抽選 +1','이번 주기 다시 뽑기 +1'],
 pals:['潜游同伴','Companions','旅の仲間','잠수 친구'],
 invite:['邀请同行','Invite along','仲間に誘う','친구로 초대'],
 recruit:['选择同伴','Choose a companion','仲間を選ぶ','친구 선택'],
 accompany:['同行中','Traveling with you','同行中','함께하는 중'],
 restPal:['让它休息','Let it rest','休ませる','쉬게 하기'],
 perk0:['冲刺使脉冲冷却缩短 0.45 秒。','Each dash cuts 0.45s off pulse cooldown.','ダッシュでパルスの待ち時間を0.45秒短縮。','돌진하면 파동 대기 시간이 0.45초 줄어요.'],
 perk1:['吃到金色珍珠时额外恢复 4 点生命。','Gold pearls restore 4 extra health.','金の真珠で体力をさらに4回復。','황금 진주가 체력을 4 더 회복해요.'],
 perk2:['受伤后的无敌时间延长 0.4 秒。','Stay protected 0.4s longer after a hit.','被弾後の無敵時間が0.4秒延長。','피격 후 무적 시간이 0.4초 늘어나요.'],
 perk3:['吞噬猎物使冲刺冷却缩短 0.45 秒。','Each catch cuts 0.45s off dash cooldown.','捕食でダッシュの待ち時間を0.45秒短縮。','사냥하면 돌진 대기 시간이 0.45초 줄어요.'],
 noHunt:['和平物种','Peaceful species','穏やかな生物','평화로운 생물'],
 awakeTip:['完成静潮后解锁同伴和夜潮。','Finish Still Tide to unlock companions and Night Tide.','凪の潮を終えて仲間と夜の潮を解放。','잔잔한 물결을 마치면 친구와 밤의 물결이 열려요.']
});

const Refuge=(()=>{
 let zone=0,story=null;
 const name=z=>txt('haven'+z);
 const mode=night=>txt(night?'havenNight':'havenDay');
 const time=n=>Math.floor(n/3600)+':'+String(Math.floor(n/60)%60).padStart(2,'0')+'.'+String(Math.floor(n%60/6));
 const valid=()=>Shoal.canFollow(db,db.companion);
 function bookInfo(id){
  if(!Shoal.canFollow(db,id)||game?.mode==='daily')return txt('noHunt');
  return txt('perk'+Sea.regionOf(id))
 }
 function invitation(k){
  if(!Shoal.canFollow(db,k)||game?.mode==='daily')return '';
  const current=db.companion===k;
  return btn('buddy-'+(current?0:k),glyph(current?'tick':'jewel')+txt(current?'restPal':'invite'),'mini invite')
 }
 function prepare(s,dt){
  if(s.mode!=='story')return;
  Shoal.door(s);
  Shoal.follow(s,valid()?db.companion:0,dt);
  if(s.friend)s.friend.crown=!!db.sanctuaries[Sea.regionOf(s.friend.k)].nightBest
 }
 function portal(s){
  const el=$('#portal'),near=Shoal.near(s);
  el.hidden=!near;
  if(near){
   const label=name(s.zone)+(usingTouch?'':'   [F]');
   if(el.dataset.label!==label){el.innerHTML=glyph('jewel')+label+glyph('arrow');el.dataset.label=label}
  }
 }
 function storyRow(){
  if(!valid())return '';
  const k=db.companion;
  return '<div class="palRow">'+cv(k)+'<span><b>'+nameOf(k)+'</b><small>'+txt('perk'+Sea.regionOf(k))+'</small></span>'+btn('buddy-0',txt('restPal'),'mini')+'</div>'
 }
 function menu(){
  game=story=null;
  const grid=[0,1,2,3].map(z=>{
   const rec=db.sanctuaries[z];
   return btn('haven-'+z,'<span class="crest">'+roman[z]+'</span><span class="courseName"><small>'+txt('memory'+z)+'</small><b>'+name(z)+'</b></span>'+
    (rec?'<span class="seal">'+glyph(rec.nightBest?'star':'tick')+'</span>':glyph('next')),'course landscape sanctuaryArt zone'+z)
  }).join('');
  const k=db.companion;
  const leg=valid()?btn('haven-'+Sea.regionOf(k),cv(k)+nameOf(k)+glyph('next'),'palLink'):txt('awakeTip');
  panel('havens',txt('havens')+' <small class="dim">'+Shoal.count(db)+' / 4</small>',
    '<p>'+txt('havenIntro')+'</p><div class="courseGrid">'+grid+'</div><div class="line routeFoot"><span class="em">'+leg+'</span><span class="gold">'+glyph('star')+' '+mode(true)+' '+[0,1,2,3].filter(i=>db.sanctuaries[i]?.nightBest).length+' / 4</span></div>','big regatta havens')
 }
 function enter(){
  if(screen!=='play'||!Shoal.near(game)||offline||stale)return;
  story=game;remember();details(story.zone)
 }
 function banner(z,body){
  return '<div class="timeBanner landscape sanctuaryArt zone'+z+'"><div>'+body+'</div></div>'
 }
 function companions(z){
  const list=Shoal.ids(z),current=list.includes(db.companion)?db.companion:0;
  return '<div class="line memberLine"><b>'+txt('recruit')+'</b><small class="em">'+(current?nameOf(current)+' ✓':txt('pals'))+'</small></div>'+
   '<div class="friends">'+list.map(k=>btn('buddy-'+k,cv(k),'friend','aria-label="'+nameOf(k)+'" title="'+nameOf(k)+'" aria-pressed="'+(current===k)+'"')).join('')+'</div>'+
   '<div class="perk">'+txt('perk'+z)+(current?btn('buddy-0',txt('restPal'),'smalllink'):'')+'</div>'
 }
 function details(z){
  if(![0,1,2,3].includes(z))return;
  zone=z;
  const rec=db.sanctuaries[z];
  const depart=n=>btn(n?'depart-night':'depart-day',mode(n)+(rec?.[n?'nightBest':'best']?' · '+time(rec[n?'nightBest':'best']):'')+glyph('arrow'),n?'quiet':'primary');
  const body=banner(z,roman[z]+' &nbsp; / &nbsp; '+txt('havens')+'<b>'+txt('memory'+z)+'</b>')+
   '<p>'+txt('task'+z)+'</p>'+(rec?companions(z)+'<p class="nightHint">'+mode(true)+' · '+txt('harder'+z)+' '+txt(rec.nightBest?'nightWin':'nightPrize')+'</p>':'<p class="gold">'+txt('awakeTip')+'</p>')+
   (story?'<small class="em">'+txt('extraRoll')+'</small>':'')+
   '<div class="choice">'+depart(false)+(rec?depart(true):'')+'</div>';
  panel('sanctum',name(z),body,'regatta sanctuaryBox','leave')
 }
 function select(k){
  if(!Shoal.select(db,k))return;
  if(story)prepare(story,0);
  if(screen==='book'&&game)prepare(game,0);
  remember();
  if(screen==='book'){catalog();return}
  if(screen==='blessing')result();
  else if(screen==='pause'){prepare(game,0);screen='play';pause()}
  else details(zone)
 }
 function start(night){
  if(stale||offline||night&&!Shoal.cleared(db,zone))return;
  game=Sanctuaries.create(zone,Math.floor(Math.random()*4294967296),night);
  Shoal.residents(game,db,0);
  carry=0;Vision.reset(game);play()
 }
 function exit(){
  if(stale||offline)return;
  remember();
  if(!story){menu();return}
  game=story;story=null;carry=0;
  Vision.reset(game);lastStore=game.age;play()
 }
 function paused(){
  const h=game.shrine;
  panel('pause',name(zone),'<div class="trialTime">'+mode(h.night)+' · '+h.index+' / '+h.total+'</div><p>'+txt('task'+zone)+(h.night?' '+txt('harder'+zone):'')+'</p>'+
   '<div class="choice">'+btn('resume',txt('resume')+glyph('arrow'),'primary')+btn('replay',txt('again'))+
   '<div class="inline">'+circle('settings','gear',txt('settings'))+btn('leave',txt(story?'returnDive':'havens'),'mini')+'</div></div>','regatta sanctuaryBox','resume');
  remember()
 }
 function result(){
  const h=game.shrine,z=game.zone,rec=db.sanctuaries[z];
  const record=rec[h.night?'nightBest':'best'];
  const body=banner(z,name(z)+' · '+mode(h.night)+'<b>'+time(h.frames)+'</b>'+txt('runBest')+' '+time(record))+
   (h.bonus?'<small class="gold">'+txt('extraRoll')+'</small>':'')+companions(z)+
   '<div class="choice">'+btn('leave',txt(story?'returnDive':'havens')+glyph('arrow'),'primary')+
    '<div class="inline">'+btn('replay',txt('again'),'mini')+(!h.night?btn('depart-night',mode(true)+glyph('next'),'mini'):'')+'</div></div>';
  panel('blessing',txt(h.night?'nightWin':'completeHaven'),body,'regatta sanctuaryBox','leave')
 }
 function effect(key,e,value){
  if(key==='shrineClear'){
   Shoal.finish(db,game,story);game.shrine.celebrate=0;
   Vision.fx('clear',e,0,game);Sonar.play('clear');remember()
  }else if(key==='shrineCue'||key==='shrineStep'&&zone===0){
   Sonar.play('chime',e.i/3)
  }else if(key==='shrineStep'||key==='shrineLead'){
   Sonar.play(key==='shrineStep'?'shield':'discover');Vision.fx('adapt',e,0,game)
  }else if(key==='shrineMiss')Sonar.play('click');
  else{Vision.fx(key,e,value,game);Sonar.play(key,.5)}
 }
 function step(s,dt){
  const h=s.shrine;
  if(s.cleared){h.celebrate+=dt;return}
  Sanctuaries.step(s,input,dt,effect);
  Shoal.residents(s,db,dt,f=>{Sonar.play('discover',.36);s.shrine.noticed={name:nameOf(f.k),until:s.age+1.5};remember()})
 }
 function hud(s,set){
  const h=s.shrine,z=s.zone;
  set('#level',mode(h.night));set('#health',h.index+' / '+h.total);$('#hp').style.width=h.index/h.total*100+'%';
  set('#where b',name(z));set('#where small',time(h.frames));set('#callout','');
  set('#signs small',s.age<h.noticed?.until?h.noticed.name:txt('pals'));set('#signs strong',Shoal.ids(z).filter(k=>db.found[k]).length+' / 5');
  const escort=z===1&&h.nodes.some(q=>q.follow);
  const hint=!h.frames?txt(usingTouch?'raceTouch':'raceStart'):s.cleared?txt('completeHaven'):h.showing?txt('listen'):h.miss?txt('retryCue'):h.returning||escort?txt('homeward'):h.hold>0?txt('still'):z===0&&h.hintDelay>0?txt('harder0'):txt('task'+z);
  set('#rec',hint);
  const key=h.showing||h.returning||escort?'':z===3?'dash':z===2?'':'pulse';
  for(const el of skillData)el.classList.toggle('needed',el.dataset.act===key)
 }
 return {menu,details,enter,start,paused,step,hud,result,exit,select,bookInfo,invitation,storyRow,prepare,portal}
})();
