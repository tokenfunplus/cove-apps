'use strict';
Object.assign(Lex,{
 chase:['观察捕食','Watch a hunt','捕食を見る','사냥 관찰'],
 chart:['深海航图','Sea chart','海図','심해 해도'],track:['追踪','Track','追跡','추적'],active:['追踪中','Tracking','追跡中','추적 중'],visited:['已点亮','Lit','点灯済み','점등 완료'],navTip:['跟随金色罗盘寻找遗迹。每区点亮两处可选择共生器官，三处可再重组一次。','Follow the gold compass. Light two sites in a region to grow an adaptation, or all three for an extra reroll.','金の羅針盤を追おう。各海域で遺跡を二つ灯すと共生器官、三つで再抽選を獲得。','황금 나침반을 따라가세요. 한 해역에서 유적 두 곳을 밝히면 공생 기관을 고르고, 세 곳을 모두 밝히면 다시 뽑기 기회를 얻어요.'],
 regionTip:['点亮两处遗迹，选择共生器官','Light two sites to grow an adaptation','遺跡を二つ灯して共生しよう','유적 두 곳을 밝혀 공생 기관을 고르세요'],
 bond:['共生进化','Symbiosis','共生進化','공생 진화'],organTip:['选择一项，陪伴你到本轮潜游结束。','Choose one for the rest of this dive cycle.','今の周回で共生する器官を選ぼう。','이번 주기가 끝날 때까지 함께할 기관 하나를 고르세요.'],
 logTip:['每片海域三处遗迹，进度保存在航图中。','Three sites in each sea. Their stories stay in your chart.','各海域に三つの遺跡。記憶は海図に残る。','해역마다 유적이 세 곳씩 있어요. 탐험 기록은 해도에 남아요.'],
 opened:['遗迹苏醒','Site awakened','遺跡が目覚めた','유적이 깨어났어요'],entire:['区域完成 · 重组次数 +1','Region complete · +1 reroll','海域達成 · 再抽選 +1','해역 완료 · 다시 뽑기 +1'],
 surveys:['本轮遗迹','Sites this cycle','今回の遺跡','이번 주기의 유적'],garden:['共生记录','Adaptations','共生記録','공생 기록'],builds:['器官联动','Organ pairs','器官の連携','기관 조합'],earned:['已激活','Active','発動中','활성화'],potential:['联动','Pair','連携','조합'],zoom:['切换远近视野','Change zoom','ズーム切替','시야 전환'],
 mapKey:['点按罗盘或按 M 打开航图。Q 或 E 释放脉冲，Z 切换远近视野。','Tap the compass or press M for your chart. Q or E pulses, Z changes zoom.','羅針盤か M で海図、Q または E でパルス、Z でズーム。','나침반을 누르거나 M으로 해도를 여세요. Q 또는 E로 파동을 쓰고 Z로 시야를 바꿔요.'],
 shortPulse:['靠近贝壳，释放脉冲','Pulse near the shell','貝の近くでパルス','조개 가까이에서 파동을 쓰세요'],
 pearlTip:['收集三颗珍珠','Collect three pearls','真珠を三つ集めよう','진주 세 알을 모으세요'],
 rest:['光脉冷却中','Pulse recharging','パルス充電中','파동 충전 중'],comboInfo:['每组各长出一个器官即可激活联动。','Grow both organs in a pair to activate its bonus.','二つの器官をそろえると連携を発動。','한 쌍의 기관을 모두 키우면 조합 효과가 발동해요.'],
 memoryTip:['进入此海域后可追踪','Track when you reach this sea','この海域に入ると追跡できる','이 해역에 들어가면 추적할 수 있어요'],
 chooseHere:['选择共生器官','Choose adaptation','共生器官を選択','공생 기관 선택'],sun:['日心复燃 · 抵挡致命伤','Solar heart · Fatal hit survived','太陽心が致命傷を防いだ','태양 심장 · 치명상 방어'],
 journey:['远航','Voyage','航海','항해'],atlasTip:['进入海域后可追踪','Track while diving','潜水中に追跡できる','잠수 중에 추적할 수 있어요'],
 distance:['体长','lengths','体長','몸길이'],recharged:['可释放脉冲','Pulse ready','パルス準備完了','파동 준비 완료'],
 hideCompass:['隐藏引导','Hide guidance','案内を隠す','안내 숨기기'],showCompass:['显示引导','Show guidance','案内を表示','안내 표시'],
 diveAgain:['已记录','Recorded','記録済み','기록 완료'],navRoom:['遗迹','Sites','遺跡','유적'],waters:['海域','Seas','海域','해역'],
 returnDive:['返回潜游','Back to dive','潜水に戻る','잠수로 돌아가기']
});
const Sites=[
 ['晨曦长廊','Daybreak Passage','暁の回廊','새벽 회랑'],['眠月贝庭','Moon Pearl Court','月貝の庭','달잠 진주정원'],['碎虹礁','Prism Reef','砕虹礁','무지개초'],
 ['萤藻花田','Glowgrass Meadow','蛍藻の原','반딧풀 꽃밭'],['回声水道','Echo Run','こだま水路','메아리 물길'],['遗忘螺宫','Sunken Spire','沈んだ巻貝宮','잠긴 소라궁'],
 ['千灯伞庭','Lantern Nursery','千灯の庭','등불 정원'],['幽蓝悬河','Blue Undertow','青い伏流','푸른 속물결'],['暮紫晶脊','Amethyst Ridge','紫晶の背','자수정 능선'],
 ['熔火裂门','Cinder Gate','熔火の門','잿불의 문'],['逆潮天梯','Ghost Current','逆潮の階段','거슬러 오르는 길'],['落日之眼','The Last Sun','夕日の瞳','노을의 눈']
];
const Tales=[
 ['第一缕光在沙上留下三只小小的圆。','First light left three small rings on the sand.','朝の光が砂に三つの輪を描いた。','첫 햇살이 모래 위에 작은 고리 셋을 남겼다.'],
 ['珍珠里藏着一枚缩小的月亮。','Each pearl holds a miniature moon.','真珠には小さな月が眠る。','진주마다 작은 달이 하나씩 잠들어 있다.'],
 ['那些一闪而过的虹彩是海的鳞片。','The reef sheds iridescent scales.','きらめく虹は海のうろこ。','스치듯 반짝이는 무지갯빛은 바다가 벗은 비늘이다.'],
 ['萤藻扎根在洋流里，跟着潮汐开花。','Flowers take root in currents and bloom with the tide.','潮の流れに根を張り、満ち潮に咲く。','물살에 뿌리내린 반딧풀이 밀물에 맞춰 피어난다.'],
 ['你听见了另一只星芽的心跳。','Another Starbud’s heartbeat answered yours.','もう一匹の星の芽が鼓動で答えた。','또 다른 별싹의 심장 소리가 네 박동에 답했다.'],
 ['风从没到过这里。那是海螺在唱。','No wind reaches here. The conch is singing.','風は届かない。巻貝が歌っている。','바람 한 점 닿지 않는 곳이다. 노래하는 건 소라다.'],
 ['每当深海入夜，小伞就升向水面。','At dusk, young bells drift toward the surface.','夜が来ると小さな傘は水面を目指す。','깊은 바다에 밤이 오면 어린 해파리들이 수면으로 떠오른다.'],
 ['河流在海里也有自己的岸。','Even a river beneath the sea has banks.','海の中の川にも岸がある。','바닷속을 흐르는 강에도 두 기슭이 있다.'],
 ['晶簇裂开的刹那，裂谷亮如白昼。','For one breath, the rift shone like day.','結晶が割れ、谷に昼が戻った。','수정이 갈라진 찰나, 균열이 대낮처럼 밝아졌다.'],
 ['石门深处的热流仍在孕育新生命。','A warm stream still brings life to the gate.','石門の奥で新しい命が芽吹いた。','돌문 안쪽의 따뜻한 물줄기에 새 생명이 자란다.'],
 ['你踏着一条从未见过太阳的光路。','You swam a path of light untouched by the sun.','太陽を知らない光の道を泳いだ。','햇빛을 본 적 없는 빛의 길을 헤엄쳐 왔다.'],
 ['海底也有日出。那是你发出的光。','A sun rose in the abyss. Its light was yours.','海底にも朝が来た。君自身の光だった。','바다 밑에도 해가 떴다. 네가 내뿜은 빛이었다.']
];
const Tasks=[
 ['依次穿过三个光环','Swim through the rings in order','光の輪を順にくぐる','빛 고리 세 개를 차례로 통과하세요'],
 ['脉冲唤醒贝壳，收集珍珠','Pulse near the shell, then gather pearls','パルスで貝を開き、真珠を集める','파동으로 조개를 열고 진주를 모으세요'],
 ['冲刺击碎两颗晶石','Dash through both crystals','ダッシュで二つの結晶を砕く','돌진으로 수정 두 개를 깨세요'],
 ['追上四只流萤，脉冲可聚拢','Catch four wisps. Pulse to draw them in','光を四つ追う。パルスで引き寄せる','불빛 네 개를 잡으세요. 파동으로 모을 수 있어요']
];
const Mods=[
 [['潮汐翼','Tide Wings','潮の翼','조류의 날개'],['起冲时震晕周围生物，并清除近处毒弹。','Dash to stun nearby creatures and clear close projectiles.','ダッシュの瞬間、近くの敵を気絶させ毒弾を消す。','돌진을 시작하면 주변 적을 기절시키고 가까운 독탄을 없애요.']],
 [['珠光腺','Pearl Engine','真珠腺','진주샘'],['每吞噬三只生物，喷出四颗营养珍珠。','Every third prey releases four nourishing pearls.','三匹食べるたびに栄養の真珠を四つ放つ。','세 마리를 삼킬 때마다 영양 진주 네 알을 내뿜어요.']],
 [['叶影披风','Leaf Mantle','葉隠れの衣','잎그늘 망토'],['释放脉冲时隐身 2.5 秒，恢复 9 点生命。','Pulsing hides you for 2.5 seconds and restores 9 health.','パルスで2.5秒隠れ、体力を9回復。','파동을 쓰면 2.5초 동안 숨어 체력을 9 회복해요.']],
 [['荆花','Thorn Bloom','棘の花','가시꽃'],['受到伤害时弹开并震晕身边的敌人。','Taking damage repels and stuns nearby foes.','被弾すると周囲の敵を弾いて気絶させる。','피해를 받으면 주변 적을 밀쳐 내고 기절시켜요.']],
 [['回音冠','Echo Crown','残響の冠','메아리 왕관'],['脉冲后约一秒，再发出一道震波。','A second stunning wave follows your pulse after one second.','パルスの約1秒後にもう一度衝撃波を放つ。','파동을 쓴 뒤 약 1초 후에 충격파가 한 번 더 퍼져요.']],
 [['诱灯颚','Lantern Jaw','誘いの顎','등불 턱'],['持续吸引附近的小型猎物，守卫战除外。','Draw in small prey while exploring outside guardian fights.','守護者戦以外で近くの小さな獲物を引き寄せる。','탐험 중 주변의 작은 먹이를 끌어당겨요. 수호자 전투 중에는 멈춰요.']],
 [['日心','Solar Heart','太陽心','태양 심장'],['抵挡一次致命伤，恢复至 46 点生命。','Survive one fatal hit with 46 health.','一度だけ致命傷を防ぎ、体力を46に戻す。','치명상을 한 번 막고 체력을 46으로 회복해요.']],
 [['彗星尾','Comet Tail','彗星の尾','혜성 꼬리'],['每次吞噬普通生物，立即重置冲刺。','Swallowing non-guardian prey instantly refreshes your dash.','守護者以外を捕食するとダッシュが再使用できる。','일반 생물을 삼키면 즉시 다시 돌진할 수 있어요.']]
];
const Links=[
 [['破浪','Breakwater','波砕き','파도 가르기'],['冲刺擦过强敌也能震晕并削弱它。','Even grazing a foe mid-dash stuns and shrinks it.','ダッシュでかすめた敵も気絶して縮む。','돌진 중 스치기만 해도 적을 기절시키고 크기를 줄여요.']],
 [['鲸吞','Undertow','吸い潮','고래의 숨'],['将震晕的小型猎物吸到身边。','Pull stunned small prey closer.','気絶した小さな獲物を吸い寄せる。','기절한 작은 먹이를 가까이 끌어당겨요.']],
 [['愈合','Mending','再生殻','자가 치유'],['每次承受非致命伤害回复 4 点生命。','Recover 4 health after each nonfatal hit.','致命傷以外の被弾後に体力が4回復。','치명상이 아닌 피해를 받을 때마다 체력을 4 회복해요.']],
 [['空蝉','Afterimage','空蝉','잔상'],['脉冲的无敌时间延长至 1.15 秒。','Pulsing protects you for 1.15 seconds.','パルスの無敵時間が1.15秒になる。','파동을 쓸 때 무적 시간이 1.15초로 늘어요.']]
];

let sheetFrom='home',chartZone=0;
function totalVisits(){return Object.keys(db.visits||{}).length}
function openChart(tab){
 if(screen!=='chart'){
  sheetFrom=screen;chartZone=Math.min((game||db.save)?.zone||0,3);
  if(game)remember()
 }
 const s=game||db.save,v=s?Voyage.init(s):null;
 const z=tab??chartZone;
 const here=v&&s.zone===z&&!s.dead&&!s.cleared;
 chartZone=z;
 const ids=[0,1,2].map(i=>z*3+i),siteCount=ids.filter(i=>db.visits?.[i]).length;
 const card='<div class="landscape zone'+z+'"><div class="logline"><small>'+roman[z]+' &nbsp; / &nbsp; IV</small><strong>'+zoneName(z)+'</strong><span>'+txt('diveAgain')+' &nbsp; '+siteCount+' / 3</span></div></div>';
 const requests=ids.map((id,i)=>{
   const q=here?v.sites[i]:null,done=!!q?.done,active=here&&!done&&v.selected===i&&!db.hide;
   const desc=done||!here&&db.visits?.[id]?Tales[id]:Tasks[Voyage.types[id]];
   const state=done?glyph('tick'):here?txt(active?'active':'track'):db.visits?.[id]?glyph('tick'):glyph('star');
   const cls='siteRow '+(done?'finished':active?'tracking':'');
   return btn('track-'+i,glyph(['orbit','pulse','dash','star'][Voyage.types[id]])+'<span><b>'+alt(Sites[id])+(db.visits?.[id]&&!done?' · ✧':'')+'</b><small>'+alt(desc)+'</small></span><i>'+state+'</i>',cls,here&&!done?'':'disabled')
 }).join('');
 const data=card+'<div class="itinerary"><div class="line"><b>'+txt('navRoom')+'</b><small class="dim">'+(here?txt('surveys')+' &nbsp; '+Voyage.count(s)+'/3':s?txt('memoryTip'):txt('atlasTip'))+'</small></div>'+requests+'</div>';
 const gifts=[2*z,2*z+1].map(k=>{
  const owned=!!v?.mods.includes(k);
  return '<div class="gift '+(owned?'known':'')+'">'+cv(0,'data-mod="'+k+'"')+'<span><b>'+alt(Mods[k][0])+(owned?' ✓':'')+'</b><small>'+alt(Mods[k][1])+'</small></span></div>'
 }).join('');
 const chart='<div class="sections">'+[0,1,2,3].map(i=>btn('region-'+i,zoneName(i),'zoneBtn '+(i===z?'on':''))).join('')+'</div>'+
 '<div class="pageGrid">'+data+'</div><div class="sectionTitle">'+txt('bond')+' <span class="dim">'+txt('regionTip')+'</span></div><div class="gifts">'+gifts+'</div>'+
 '<div class="line routeFoot">'+btn('combos',txt('builds')+glyph('next'),'mini')+
 (s?btn('hide',txt(db.hide?'showCompass':'hideCompass'),'smalllink'):'')+
 btn('chartback',txt(sheetFrom==='play'?'returnDive':'back'),'mini')+'</div>';
 panel('chart',txt('chart')+' <small class="dim">'+totalVisits()+' / 12</small>',chart,'big charts','chartback')
}
function showPairs(){
 const s=game||db.save;
 const html=Links.map(([name,desc],n)=>{
   const ok=s&&Voyage.combo(s,n);
   return '<section class="pair '+(ok?'known':'')+'"><div class="line"><b>'+alt(name)+'</b>'+(ok?'<small>'+txt('earned')+' ✓</small>':'')+'</div><div class="pairNames">'+Voyage.pairs[n].map(k=>'<span class="'+(s?.genes[k]?'em':'dim')+'">'+txt(k)+(s?.genes[k]?' ✓':'')+'</span>').join(' + ')+'</div><small>'+alt(desc)+'</small></section>'
 }).join('');
 panel('links',txt('builds'),'<p>'+txt('comboInfo')+'</p>'+html+'<div class="choice">'+btn('pairback',txt('chart'),'quiet')+'</div>','','pairback')
}
function closeChart(){
 if(sheetFrom==='play'&&game){play();return}
 if(game){screen='play';pause()}else home()
}
function route(s,i){
 const v=Voyage.init(s),q=v.sites[i];
 if(!q||q.done||s.zone!==chartZone||s.dead||s.cleared)return
 Voyage.track(s,i);db.hide=false;remember();
 if(!game)start('story',true);else play()
}
function pairHint(s,key){
 const n=Voyage.pairs.findIndex(p=>p.includes(key));
 if(n<0)return '';
 const k=Voyage.pairs[n].find(m=>m!==key),ok=s.genes[k]>0;
 return '<span class="pairTip '+(ok?'ready':'')+'">'+(ok?'✦ '+alt(Links[n][0]):'+ '+txt(k)+' → '+alt(Links[n][0]))+'</span>'
}
function bond(){
 const z=game.zone;
 const cards=[2*z,2*z+1].map((k,i)=>btn('bond-'+k,cv(0,'data-mod="'+k+'"')+'<div class="over">'+roman[z]+' &nbsp; / &nbsp; '+['A','B'][i]+'</div><b>'+alt(Mods[k][0])+'</b><small>'+alt(Mods[k][1])+'</small><i>'+(i+1)+'</i>','pick bondpick')).join('');
 show('bond','<section class="panel"><div class="box flat bonds"><div class="over">'+zoneName(z)+' &nbsp; / &nbsp; '+txt('surveys')+' 2 / 3</div><h2>'+txt('bond')+'</h2><p>'+txt('organTip')+'</p><div class="cards">'+cards+'</div><div class="line">'+(game.mode==='story'?btn('quit',txt('quit'),'smalllink'):'')+'</div></div></section>')
}
function navigate(s){
 const v=Voyage.init(s),el=$('#bearing');
 if(!v||!v.sites.length||s.apex||db.hide||Voyage.count(s)===3){el.hidden=true;return ''}
 const q=v.sites[v.selected],target=Voyage.task(q,s.p);
 if(!target){el.hidden=true;return ''}
 const a=Math.atan2(target.y-s.p.y,target.x-s.p.x),d=Sea.dist(target,s.p)/s.p.r;
 el.hidden=false;el.style.setProperty('--bearing',a+'rad');
 const heading=alt(Sites[q.id]),progress=q.step+' / '+q.items.length;
 const info=d>7?(Math.max(1,Math.round(d*.5))+' '+txt('distance')+'  ·  '+Voyage.count(s)+'/3'):(q.type===1&&!q.lit?txt('pulse'):q.type===2?txt('dash'):txt('navRoom'))+'  '+progress;
 if(el.querySelector('b').textContent!==heading)el.querySelector('b').textContent=heading;
 el.querySelector('small').textContent=info;
 if(d<9.6||v.trace>0){
  if(q.type===1)return q.lit?txt('pearlTip')+' · '+progress:d>6.35?txt('shortPulse'):s.p.pc>0?txt('rest'):txt('shortPulse');
  return alt(Tasks[q.type])+' · '+progress
 }
 return ''
}
function progress(key,e,value){
 if(key==='site'){
   db.visits[e.id]=true;Sonar.play('evolve',.8);
   say(value===3?txt('entire'):alt(Sites[e.id])+' · '+txt('opened'));
   lastStore=game.age;remember()
 }else if(key==='adapt'){if(e.kind===6)say(txt('sun'));Sonar.play('shield',.4)}
 else if(key==='link'){say('✦ '+txt('potential')+' · '+alt(Links[value][0]));Sonar.play('discover')}
 else if(key==='spark')Sonar.play('discover',.56)
 else if(key==='unlock')Sonar.play('shield',.7)
}
