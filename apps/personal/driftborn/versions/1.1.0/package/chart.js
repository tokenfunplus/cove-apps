'use strict';
Object.assign(Lex,{
 chase:['观察捕食','Watch a hunt','捕食を見る'],
 chart:['深海航图','Sea chart','海図'],track:['追踪','Track','追跡'],active:['追踪中','Tracking','追跡中'],visited:['已点亮','Lit','点灯済み'],navTip:['跟随金色罗盘寻找遗迹。每区点亮两处可选择共生器官，三处可再重组一次。','Follow the gold compass. Light two sites in a region to grow an adaptation, or all three for an extra reroll.','金の羅針盤を追おう。各海域で遺跡を二つ灯すと共生器官、三つで再抽選を獲得。'],
 regionTip:['点亮两处遗迹，选择共生器官','Light two sites to grow an adaptation','遺跡を二つ灯して共生しよう'],
 bond:['共生进化','Symbiosis','共生進化'],organTip:['选择一项，陪伴你到本轮潜游结束。','Choose one for the rest of this dive cycle.','今の周回で共生する器官を選ぼう。'],
 logTip:['每片海域三处遗迹，进度保存在航图中。','Three sites in each sea. Their stories stay in your chart.','各海域に三つの遺跡。記憶は海図に残る。'],
 opened:['遗迹苏醒','Site awakened','遺跡が目覚めた'],entire:['区域完成 · 重组次数 +1','Region complete · +1 reroll','海域達成 · 再抽選 +1'],
 surveys:['本轮遗迹','Sites this cycle','今周の遺跡'],garden:['共生记录','Adaptations','共生記録'],builds:['器官联动','Organ pairs','器官の連携'],earned:['已激活','Active','発動中'],potential:['联动','Pair','連携'],zoom:['切换远近视野','Change zoom','ズーム切替'],
 mapKey:['点按罗盘或按 M 打开航图。Q / E 脉冲，Z 切换远近视野。','Tap the compass or press M for your chart. E pulses, Z changes zoom.','羅針盤か M で海図、E でパルス、Z でズーム。'],
 shortPulse:['靠近贝壳，释放脉冲','Pulse near the shell','貝の近くでパルス'],
 pearlTip:['收集三颗珍珠','Collect three pearls','真珠を三つ集めよう'],
 rest:['光脉冷却中','Pulse recharging','パルス充電中'],comboInfo:['每组各长出一个器官即可激活联动。','Grow both organs in a pair to activate its bonus.','二つの器官をそろえると連携を発動。'],
 memoryTip:['进入此海域后可追踪','Track when you reach this sea','この海域に入ると追跡できる'],
 chooseHere:['选择共生器官','Choose adaptation','共生器官を選択'],sun:['日心复燃 · 抵挡致命伤','Solar heart · Fatal hit survived','太陽心が致命傷を防いだ'],
 journey:['远航','Voyage','航海'],atlasTip:['进入海域后可追踪','Track while diving','潜水中に追跡できる'],
 distance:['体长','lengths','体長'],recharged:['可释放脉冲','Pulse ready','パルス準備完了'],
 hideCompass:['隐藏引导','Hide guidance','案内を隠す'],showCompass:['显示引导','Show guidance','案内を表示'],
 diveAgain:['已记录','Recorded','記録済み'],navRoom:['遗迹','Sites','遺跡'],waters:['海域','Seas','海域'],
 returnDive:['返回潜游','Back to dive','潜水に戻る']
});
const Sites=[
 ['晨曦长廊','Daybreak Passage','暁の回廊'],['眠月贝庭','Moon Pearl Court','月貝の庭'],['碎虹礁','Prism Reef','砕虹礁'],
 ['萤藻花田','Glowgrass Meadow','蛍藻の原'],['回声水道','Echo Run','こだま水路'],['遗忘螺宫','Sunken Spire','沈んだ巻貝宮'],
 ['千灯伞庭','Lantern Nursery','千灯の庭'],['幽蓝悬河','Blue Undertow','青い伏流'],['暮紫晶脊','Amethyst Ridge','紫晶の背'],
 ['熔火裂门','Cinder Gate','熔火の門'],['逆潮天梯','Ghost Current','逆潮の階段'],['落日之眼','The Last Sun','夕日の瞳']
];
const Tales=[
 ['第一缕光在沙上留下三只小小的圆。','First light left three small rings on the sand.','朝の光が砂に三つの輪を描いた。'],
 ['珍珠里藏着一枚缩小的月亮。','Each pearl holds a miniature moon.','真珠には小さな月が眠る。'],
 ['那些一闪而过的虹彩是海的鳞片。','The reef sheds iridescent scales.','きらめく虹は海のうろこ。'],
 ['萤藻扎根在洋流里，跟着潮汐开花。','Flowers take root in currents and bloom with the tide.','潮の流れに根を張り、満ち潮に咲く。'],
 ['你听见了另一只星芽的心跳。','Another Starbud’s heartbeat answered yours.','もう一匹の星の芽が鼓動で答えた。'],
 ['风从没到过这里。那是海螺在唱。','No wind reaches here. The conch is singing.','風は届かない。巻貝が歌っている。'],
 ['每当深海入夜，小伞就升向水面。','At dusk, young bells drift toward the surface.','夜が来ると小さな傘は水面を目指す。'],
 ['河流在海里也有自己的岸。','Even a river beneath the sea has banks.','海の中の川にも岸がある。'],
 ['晶簇裂开的刹那，裂谷亮如白昼。','For one breath, the rift shone like day.','結晶が割れ、谷に昼が戻った。'],
 ['石门深处的热流仍在孕育新生命。','A warm stream still brings life to the gate.','石門の奥で新しい命が芽吹いた。'],
 ['你踏着一条从未见过太阳的光路。','You swam a path of light untouched by the sun.','太陽を知らない光の道を泳いだ。'],
 ['海底也有日出。那是你发出的光。','A sun rose in the abyss. Its light was yours.','海底にも朝が来た。君自身の光だった。']
];
const Tasks=[
 ['依次穿过三个光环','Swim through the rings in order','光の輪を順にくぐる'],
 ['脉冲唤醒贝壳，收集珍珠','Pulse near the shell, then gather pearls','パルスで貝を開き、真珠を集める'],
 ['冲刺击碎两颗晶石','Dash through both crystals','ダッシュで二つの結晶を砕く'],
 ['追上四只流萤，脉冲可聚拢','Catch four wisps. Pulse to draw them in','光を四つ追う。パルスで引き寄せる']
];
const Mods=[
 [['潮汐翼','Tide Wings','潮の翼'],['起冲时震晕周围生物，并清除近处毒弹。','Dash to stun nearby creatures and clear close projectiles.','ダッシュの瞬間、近くの敵を気絶させ毒弾を消す。']],
 [['珠光腺','Pearl Engine','真珠腺'],['每吞噬三只生物，喷出四颗营养珍珠。','Every third prey releases four nourishing pearls.','三匹食べるたびに栄養の真珠を四つ放つ。']],
 [['叶影披风','Leaf Mantle','葉隠れの衣'],['释放脉冲时隐身 2.5 秒，恢复 9 点生命。','Pulsing hides you for 2.5 seconds and restores 9 health.','パルスで2.5秒隠れ、体力を9回復。']],
 [['荆花','Thorn Bloom','棘の花'],['受到伤害时弹开并震晕身边的敌人。','Taking damage repels and stuns nearby foes.','被弾すると周囲の敵を弾いて気絶させる。']],
 [['回音冠','Echo Crown','残響の冠'],['脉冲后约一秒，再发出一道震波。','A second stunning wave follows your pulse after one second.','パルスの約1秒後にもう一度衝撃波を放つ。']],
 [['诱灯颚','Lantern Jaw','誘いの顎'],['持续吸引附近的小型猎物，守卫战除外。','Draw in small prey while exploring outside guardian fights.','守護者戦以外で近くの小さな獲物を引き寄せる。']],
 [['日心','Solar Heart','太陽心'],['抵挡一次致命伤，恢复至 46 点生命。','Survive one fatal hit with 46 health.','一度だけ致命傷を防ぎ、体力を46に戻す。']],
 [['彗星尾','Comet Tail','彗星の尾'],['每次吞噬普通生物，立即重置冲刺。','Swallowing non-guardian prey instantly refreshes your dash.','守護者以外を捕食するとダッシュが再使用できる。']]
];
const Links=[
 [['破浪','Breakwater','波砕き'],['冲刺擦过强敌也能震晕并削弱它。','Even grazing a foe mid-dash stuns and shrinks it.','ダッシュでかすめた敵も気絶して縮む。']],
 [['鲸吞','Undertow','吸い潮'],['将震晕的小型猎物吸到身边。','Pull stunned small prey closer.','気絶した小さな獲物を吸い寄せる。']],
 [['愈合','Mending','再生殻'],['每次承受非致命伤害回复 4 点生命。','Recover 4 health after each nonfatal hit.','致命傷以外の被弾後に体力が4回復。']],
 [['空蝉','Afterimage','空蝉'],['脉冲的无敌时间延长至 1.15 秒。','Pulsing protects you for 1.15 seconds.','パルスの無敵時間が1.15秒になる。']]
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
