"use strict";
(()=>{
const {range,clamp,total}=Rules;
const app=$("buttons"),cue=$("cue");
let mode="title",prior="title",returnTo="service",phase=0,active=null,recipe=0,spice=-1;
let card=0,tab=0,selected=0,m=null,review=null,practice=false,suspended=false,pressed=false;
let notes="",tick=0,statusTime=0,lastStep="";
let write=null,pending=Promise.resolve(),persistent=true,live=false,saved=[null,null,null],slot=0,muted=false;
let noise=null,audio=null,spoken=false,voiceAvailable=false;
const downKeys=new Set();
const navNames=["Market|夜市|夜市","Recipes|食谱|レシピ","Decor|装潢|内装","Team|员工|仲間","Regulars|熟客|常連","Diary|日记|日誌"];
const prevName="‹",nextName="›",backName="BACK|返回|戻る";
const dayName=()=>t("NIGHT |第 |第 ")+s.day+t("| 夜| 夜");
// The challenge persists separately so switching campaign slots can't erase medals.
let cup=null,course=-1,blaze=false;
const cupName="PIER 9 CUP|九号码头杯|埠頭カップ";
const cupRanks=[cream,"#e68d54","#d1def2",gold];
function openCup(){
  cup=Cup.start(cup);
  training=practice=false;
  course=-1;blaze=false;
  save();change("cup");
  cue.textContent=t(cupName)+" · "+Cup.score(cup)+" / 400";
}
function cupTicket(i){
  if(cup.scores[i])return;
  course=i;
  active=Cup.order(cup.day,i);recipe=active.level;spice=-1;
  startCooking(false);
}
function pinMark(x,y,scale=1){
  c.save();c.translate(x,y);c.rotate(-.10);c.scale(scale,scale);
  poly([-19,6,-31,45,-8,38,2,51,14,25,32,36,20,3],scarlet,ink,4);
  oval(0,0,28,28,"#fb840c",ink,5);oval(0,-2,23,23,gold,cream,2);
  strokeText("★",0,-1,35,42,cream,ink,3);
  if(!reduced)spark(19,-19,5+3*sin(now*5));
  c.restore();
}
function cupBoard(){
  shade(.67);
  const points=Cup.score(cup),done=Cup.complete(cup),rank=Cup.rank(points);
  const date=new Date(cup.day*86400000).toISOString().slice(5,10).replace("-"," / ");
  const pins=cup.pins.filter(Boolean).length;
  rays(647,308,993,43,"#ffb51c16",reduced?0:now*.04);
  button("back",47,35,156,56,backName,()=>change("title"),violet,24);
  label(date+"  UTC",127,118,20,159,cream);
  cut(349,23,585,79,scarlet,ink,5,20);
  strokeText(t(cupName),640,64,54,530,white,ink,7);
  label(t("BEST TODAY |今日最高 |本日最高 ")+cup.best,1101,58,23,286,mint);
  label(t("RECORD |历史最高 |歴代最高 ")+cup.record,1101,99,23,286,gold);
  label(t("3 daily orders|每日三单|日替わり3品")+"    •    "+t("83+ earns a pin|83 分赢徽章|83点でバッジ")+"    •    "+t("Pins |徽章 |バッジ ")+pins+" / 24",640,134,23,782,cream);
  for(let i=0;i<3;i++){
    const {family,id,level}=Cup.order(cup.day,i),result=cup.scores[i];
    const x=67+i*388,y=177;
    const key="ticket"+i,hot=hover===key||focusID===key;
    const anim=reduced?1:clamp((age-.056*i)*5,0,1);
    c.save();c.translate(0,48*(1-anim)**3-(hot?6:0));c.globalAlpha=anim;
    paper(x,y,361,329,result?"#ead4ad":blaze?"#ffe5b6":cream);
    badge(heroName(id),x+170,y,211,result?mint:gold,25);
    c.save();c.beginPath();c.rect(x+7,y+19,347,161);c.clip();
    rays(x+148,y+134,275,30,result?"#a9705022":blaze?"#fc532739":"#fbab1738",now*.08*i);
    if(blaze&&!result)flames(x+186,y+185,1.41,134);
    face(id,x+110,y+208,197,hot?.8:.14);
    dish(family,level,x+244,y+102,142);
    c.restore();
    if(cup.pins[id])pinMark(x+315,y+35,.7);
    dash(x+14,y+178,x+347,y+178,ink,4);
    label(dishName(family,level),x+180,y+209,25,314,ink);
    if(result){
      const double=cup.flame===i;
      badge((double?"×2  ":"")+result.points+"  "+t("PTS|分|点"),x+181,y+270,257,result.quality>=70?mint:gold,31);
      if(double&&!result.points)label("BURNED|挑战失败|失敗",x+180,y+309,17,193,"#ae202c");
    }else{
      const text=(i+1)+"   "+t(blaze?"DOUBLE  ▶|双倍挑战  ▶|倍賭け  ▶":"COOK  ▶|烹饪  ▶|調理  ▶");
      button(key,x+29,y+241,303,62,text,()=>cupTicket(i),blaze?scarlet:hot?mint:gold,29);
      hits.at(-1).text=heroName(id)+" · "+dishName(family,level)+" · "+text;
      Object.assign(hits.at(-1),{x,y,w:361,h:329});
    }
    c.restore();
  }
  if(done){
    button("retry",51,554,407,78,"PLAY AGAIN|再战一次|もう一度",()=>{Cup.retry(cup);openCup()},mint,31);
    label("Same menu until 00:00 UTC|UTC 零点更换菜单|UTC 0時に献立更新",252,664,20,416,cream);
  }else if(cup.flame===-1){
    button("flame",52,558,384,74,blaze?"×2   ON • CANCEL|×2   已开启 · 取消|×2   選択中・解除":"×2   DOUBLE HEAT|×2   双倍猛火|×2   強火勝負",()=>{blaze=!blaze;fx(blaze?310:720,blaze?820:310,.17,"triangle",.12);if(blaze)shower(242,573,12)},blaze?scarlet:gold,26);
    label("Once per set • 20% faster|每轮限用一次 · 提速 20%|1度だけ・速度20%増",245,661,20,415,white);
    label("70+ doubles points. Below 70 scores 0.|达到 70 分翻倍，低于 70 分归零。|70点以上なら倍、未満は0点。",245,691,20,419,cream);
  }else{
    badge("DOUBLE HEAT USED|已用双倍猛火|強火使用済み",248,597,339,cupRanks[rank],25);
    label("Every dish counts!|每一单都很关键！|一皿ずつ丁寧に！",247,659,25,404,white);
  }
  cut(477,550,748,138,violet,ink,5,10);
  strokeText(points+" / 400",626,591,40,209,white);
  badge(Cup.names[rank],629,648,205,cupRanks[rank],23);
  for(let i=1;i<=3;i++){
    const x=821+(i-1)*140;
    label(Cup.names[i],x,579,21,127,cupRanks[i]);
    label(Cup.ranks[i],x,613,30,122,rank>=i?mint:white);
    label("★ × "+cup.medals[i],x,657,21,122,cream);
  }
}
function cupResult(){
  const {sum,points,pin,done,best}=review.tally;
  const rank=Cup.rank(sum);
  if(blaze)badge(points?"×2  "+t("DOUBLE HEAT|双倍猛火|強火勝負"):t("BURNED|挑战失败|失敗"),882,365,229,points?mint:scarlet);
  label("+"+points+"   /   "+t("TOTAL |累计 |合計 ")+sum,882,528,31,536,ink);
  if(pin){pinMark(456,302,1.51);badge("NEW PIN|新徽章|新バッジ",365,531,208,mint,24)}
  if(done){
    const title=best?t("NEW BEST|刷新纪录|新記録"):t("FINAL|最终成绩|最終結果");
    badge(title+"  •  "+t(Cup.names[rank]),881,583,344,cupRanks[rank],24);
  }
  button("continue",369,618,539,71,done?"RESULTS  ▶|查看成绩  ▶|結果へ  ▶":"NEXT ORDER  ▶|下一单  ▶|次の注文  ▶",()=>{openCup();if(done&&rank)shower(671,178,56)},gold,32);
}

function restoreGame(){
  s=saved[slot]||Rules.fresh();
  Pier.restore(s);Pier.enter(s);
}
function save(){
  if(!write)return;
  const raw=JSON.stringify({lang,muted,slot,saved,cup,world:globalThis.RoarWorld?.read()});
  pending=pending.then(()=>write(raw)).catch(()=>{persistent=false;write=null});
}
async function load(){
  const browser=navigator.language||"en";
  lang=browser.startsWith("zh")?1:browser.startsWith("ja")?2:0;
  try{
    let raw;
    if(window.cove){
      await cove.ready;
      await cove.sql.migrate([[{sql:"CREATE TABLE diner(id INTEGER PRIMARY KEY, menu TEXT NOT NULL)"}]]);
      raw=(await cove.sql.query("SELECT menu FROM diner WHERE id=1"))[0]?.menu;
      write=value=>cove.sql.execute("INSERT INTO diner(id,menu) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET menu=excluded.menu",[value]);
      voiceAvailable=!!cove.supports?.("speech.speak");
    }else{
      raw=localStorage.getItem("signalArcade.midnightDiner.v1");
      write=value=>localStorage.setItem("signalArcade.midnightDiner.v1",value);
    }
    if(raw){
      const data=JSON.parse(raw);
      if(data.world)globalThis.RoarWorld?.restore(data.world);
      if([0,1,2].includes(data.lang))lang=data.lang;
      muted=Boolean(data.muted);
      if([0,1,2].includes(data.slot))slot=data.slot;
      if(data.saved?.length===3)saved=data.saved;
      if(data.cup?.scores?.length===3&&data.cup.pins?.length===24&&data.cup.medals?.length===4)cup=data.cup;
    }
  }catch{write=null;persistent=false}
  restoreGame();
  globalThis.RoarWorld?.bind('diner',()=>{save()});
  setLanguage();
}
async function speak(str){
  if(!voiceAvailable)return;
  if(spoken){cancelSpeech();return}
  try{
    spoken=true;
    const ctx=cove.ui?.getContext?.()||{};
    if(ctx.speechNarrationAvailable&&cove.supports("speech.read")){
      await cove.speech.read({text:t(str),language:["en","zh","ja"][lang],tone:"calm",...(ctx.speechBitcrusherAvailable?{bitcrusher:.14}:{})});
    }else await cove.speech.speak({text:t(str),language:["en-US","zh-CN","ja-JP"][lang]});
  }catch{tip("Voice unavailable|语音不可用|音声を利用できません")}
  finally{spoken=false}
}
function cancelSpeech(){
  if(voiceAvailable&&spoken)cove.speech.stop().catch(()=>{});
  spoken=false;
}
function setLanguage(){
  document.documentElement.lang=["en","zh-CN","ja"][lang];
  screenCanvas.setAttribute("aria-label",t("Midnight Diner|深夜食堂|深夜食堂"));
  document.title="Roarcast · "+screenCanvas.getAttribute("aria-label");lastStep="";
}
function gesture(){
  if(muted)return;
  window.Radio?.play("diner");
  if(!window.AudioContext)return;
  if(!audio){
    audio=new AudioContext();
    noise=audio.createBuffer(1,audio.sampleRate*.5,audio.sampleRate);
    const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=random()*2-1;
  }
  if(audio.state==="suspended")audio.resume().catch(()=>{});
}
function fx(start=880,end=470,len=.079,kind="sine",level=.075,wait=0){
  if(muted||!audio)return;
  const a=audio,at=a.currentTime+wait,g=a.createGain();
  let src;
  if(kind==="noise"){
    src=a.createBufferSource();src.buffer=noise;
    const filter=a.createBiquadFilter();filter.type="bandpass";filter.Q.value=.8;filter.frequency.value=start;
    src.connect(filter).connect(g);
  }else{
    src=a.createOscillator();src.type=kind;src.frequency.setValueAtTime(start,at);src.frequency.exponentialRampToValueAtTime(end,at+len);src.connect(g)
  }
  g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(Math.max(.001,level),at+.007);g.gain.exponentialRampToValueAtTime(.001,at+len);
  g.connect(a.destination);src.start(at);src.stop(at+len+.02);
}
function chime(){
  fx(700,958,.19);fx(1400,1390,.37,"triangle",.1,.06);fx(1960,1950,.35,"sine",.047,.14);
}
function actionSound(f,good=true){
  if(!good){fx(169,70,.18,"triangle",.17);return}
  if(f===0||f===5)fx(4600,500,.33,"noise",.12);
  if(f===1)fx(300,104,.14,"sine",.17);
  if(f===2||f===3)fx(1320,520,.12,"noise",.21);
  if(f===4||f===7){fx(325,605,.13);fx(500,980,.1,"sine",.045,.084)}
  if(f===6)fx(445,183,.15,"triangle",.19);
  fx(865,1370,.127,"sine",.055,.084);
}
function tip(message,duration=1.75){
  notes=t(message);statusTime=duration;cue.textContent=notes;
}
function change(name){
  mode=name;age=0;phase++;hover="";held="";focusID="";lastStep="";suspended=false;
  statusTime=0;pressed=false;downKeys.clear();cancelSpeech();
}
function focusSlot(i){
  slot=i;restoreGame();save();change("title");
}
function home(){
  practice=false;
  if(s.ending>=0)change("ending");
  else if(s.night&&s.night.seats.every(g=>g.done))change("summary");
  else if(!readEpisode())change(s.night?"service":"dispatch");
}
function begin(){
  if(!saved[slot]){saved[slot]=s;save()}
  home();chime();
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});
  else document.documentElement.requestFullscreen?.().catch(()=>tip("Full screen unavailable|无法全屏|全画面にできません"));
}
function tools(){
  let x=1242;
  const icon=(id,str,fn,w=52,color=violet,n=25)=>{x-=w;button(id,x,18,w,48,str,fn,color,n);x-=9};
  icon("help","?",()=>{prior=mode;secondPage=false;change("guide")},57);
  if(document.fullscreenEnabled)icon("full","⛶",fullscreen,59);
  icon("mute",muted?"♪ ×":"♪",()=>{muted=!muted;if(muted)window.Radio?.stop();else{gesture();chime()}save()},65,muted?violet:mint);
  icon("lang",["EN","中文","日本語"][lang],()=>{lang=(lang+1)%3;setLanguage();save()},93,gold,23);
}
function ticker(){
  cut(21,16,835,56,gradient(15,55,"#513562","#24133d"),ink,5,12,4);
  label(dayName(),52,44,26,147,gold,"left");
  label(t(seasons[Rules.sky(s.day)]),215,44,24,106,mint,"left");
  label("● "+s.coins,346,44,27,140,gold,"left");
  label("★ "+s.fame,500,44,27,133,white,"left");
  label(t("INK|墨水|インク")+"  "+s.research,645,44,23,178,sky,"left");
  tools();
}
function logo(){
  c.save();c.translate(338,290);c.rotate(-.10);c.transform(1,0,-.10,1,0,0);
  poly([-298,-109,-159,-105,-178,-141,-56,-122,-34,-202,27,-122,167,-169,138,-96,280,-109,249,-20,320,0,244,27,296,121,143,98,119,155,5,119,-130,170,-105,117,-277,131,-239,51,-335,8,-259,-24],scarlet,ink,12);
  cut(-171,-169,342,65,gold,ink,3,20,8);
  strokeText("★  ROARCAST  ★",1,-136,45,299,ink,"",0);
  const title=(str,y,size,w,g)=>{
    strokeText(str,2,y+10,size,w,"#e23043",ink,25);
    strokeText(str,0,y,size,w,g,ink,13);
  };
  title("MIDNIGHT",-40,120,557,gradient(-95,102,"#fffceb","#ffe6b0","#ffba30"));
  title("DINER",66,161,488,gradient(1,132,white,"#ffdf52","#ff8130"));
  cut(-189,142,386,52,ink,cream,3,10,3);
  label("深　夜　食　堂",5,167,29,324,white);
  spark(-253,-98,11+4*sin(now*5));spark(232,10,14+5*sin(now*3));
  c.restore();
}
function title(){
  c.fillStyle=gradient(0,590,"#16092723","#0e082200","#0e082268");c.fillRect(0,0,W,590);
  c.save();c.beginPath();c.rect(490,100,772,464);c.clip();
  for(const [i,x,z] of [[1,673,288],[3,1098,303],[0,884,381]]){
    const q=clamp((age-.12*i)/.55,0,1);
    face(i,x,583,z,.23,reduced?1:q);
  }
  c.restore();counter();
  dish(4,7,1126,536,168);dish(1,0,678,533,175);dish(0,0,895,524,231);
  prop(6,1215,585,136);
  glow(832,548,262,"#ffad2433");
  logo();tools();
  button("begin",46,553,384,84,saved[slot]?"CONTINUE  ▶|继续营业  ▶|続きから  ▶":"OPEN UP  ▶|开店营业  ▶|開店する  ▶",begin,gold,40);
  button("practice",449,562,194,70,"PRACTICE|厨艺练习|料理練習",()=>{practice=true;tab=0;change("practice")},mint,27);
  button("slots",47,658,218,43,t("SAVE |存档 |セーブ ")+(slot+1),()=>change("slots"),violet,23);
  label(saved[slot]?dayName()+"   ★ "+s.fame:"30 NIGHTS  •  80 DISHES|30 夜  •  80 道菜|30 夜  •  80 品",282,681,24,337,cream,"left");
  const today=cup?.day===Cup.today(),played=today&&cup.scores.filter(Boolean).length;
  const caption=t(cupName)+(played?"   •   "+(played===3?"★ "+cup.best:played+" / 3"):"   ▶");
  button("rush",661,615,166,70,rushName,()=>callRush(true),gold,25);
  button("lab",837,615,174,70,labName,showLab,mint,25);
  button("cup",1020,615,221,70,caption,openCup,scarlet,24);
  if(globalThis.RoarWorld?.open)button("comics",40,19,165,52,"COMICS|漫画|コミック",()=>globalThis.RoarWorld.open(),violet,24);
  if(!reduced)spark(1193,616,10+4*sin(now*4));
  if(!persistent)badge("Session only|本次有效|保存不可",529,509,222,scarlet);
}
function slots(){
  shade(.61);
  strokeText(t("DINER KEYS|选择存档|食堂の鍵"),640,142,57,780);
  saved.forEach((file,i)=>{
    let x=107+i*365;
    paper(x,213,330,292,slot===i?"#ffdb73":cream);
    face([0,1,2][i],x+165,369,145);
    label(t("SAVE |存档 |セーブ ")+(i+1),x+165,398,29,213,ink);
    label(file?t("Night |第 |第 ")+file.day+t("| 夜| 夜")+"  •  ★ "+file.fame:"New diner|新食堂|新しい食堂",x+165,442,24,280,ink);
    button("slot"+i,x+49,477,232,66,"SELECT|选择|選ぶ",()=>focusSlot(i),mint);
  });
  button("back",473,607,334,62,backName,()=>change("title"),violet);
}
let secondPage=false;
function guide(){
  shade(.68);paper(84,61,1112,579);
  badge("NIGHT SCHOOL|深夜课堂|夜の授業",640,72,362,gold,26);
  const lessons=[
    ["Serve the street|接待街坊|仲間を迎える","Pick tonight’s plan, then a guest. Waiting costs a patience pip per order. Fast service earns 6 extra coins.|选择今晚的方针，再点选客人。每等一单会少一点耐心。及时上菜多赚六枚金币。|今夜の方針と客を選ぼう。一皿待つごとに忍耐が減る。早く出すと6コイン追加。"],
    ["Cook for stars|烹饪摘星|料理で星を獲得","Serve their pick and add a matching spice for extra tips. Stars earn fame. Spend ink to unlock new dishes.|满足点单、添加推荐调料赚更多小费。星级增加名声。花墨水学新菜。|注文通りの料理とおすすめの調味料でチップ増加。星は評判に。インクでレシピを習得しよう。"],
    ["Change the ending|改写结局|結末を変える","After 30 nights, win the alley with friendship, savings or recipes. Keep playing after the vote.|30 夜后，靠友情、积蓄或食谱赢得小巷。投票后还能继续营业。|30夜後に友情、貯金、または料理の腕で横丁を救おう。投票後も続けられるよ。"],
    ["Controls|操作|操作","Tap or use arrows and Enter. In the kitchen use Space or 1–3. Gamepad A cooks, X / A / B select lanes. G pauses. Q switches language.|点击或用方向键与回车。烹饪用空格或数字 1–3。手柄 A 操作，X / A / B 选位。G 暂停，Q 切换语言。|タップか矢印と Enter。料理は空白か 1～3。パッドは A、位置は X / A / B。G で一時停止、Q で言語変更。"]
  ];
  const special=[
    [rushName,"Press R or tap Hot Line to practice or cook together. Hit 1–3 in green, clear red or blue alerts at once. J calls a helper. H buys time.|按 R 或点多灶挑战，可自由练习或同时烹饪。指针到绿色按 1–3。红蓝警报立即点。J 帮厨，H 减速。|Rか同時調理で練習・一斉調理。緑で1～3、赤青の警報はすぐ押そう。Jで助っ人、Hで減速。"],
    [labName,"Press L. Pick two ingredients and a finish. Score 57 to equip a signature for one guest per night. Find hints in the cookbook.|按 L，选两种不同食材和一种调料。试做达到 57 分，每夜可为一位客人加招牌菜。菜谱里有隐藏配方线索。|Lで食材二つと調味料を選ぶ。試作で57点を取ると毎晩一人に看板料理を出せるよ。ノートにヒントがある。"],
    ["Last call|即将离店|忍耐の限界","Keep guests happy. At zero patience they can steal, cut power or walk out. A batch protects the queue. Train staff in Team.|耐心耗尽可能偷走调料、停电或离店。多灶挑战可防止离店。在员工页进修或扩建店铺。|忍耐が尽きると盗み、停電、離脱の恐れ。同時調理で離脱を防げる。仲間の画面で訓練と増築をしよう。"],
    ["Season Cup|四季大赛|四季杯","Check your job and rival on the season tab. Nightly jobs pay 22 coins and 3 ink. Read letters to see how your decisions changed the street.|点季节按钮查看对手积分和委托。每晚完成委托得 22 金币和 3 墨水。读来信回顾选择带来的后果。|季節のタブで相手と依頼を確認。達成で22コインとインク3。手紙から選択の結果を振り返ろう。"]
  ];
  (secondPage?special:lessons).forEach(([h,d],i)=>{
    const y=140+i*125;
    prop([2,10,1,6][i],175,y+24,83);label(h,256,y-6,28,700,"#a22b28","left");paragraph(d,256,y+45,886,21,ink,false);
  });
  button("turn",886,48,233,48,secondPage?"‹   2 / 2":"1 / 2   ›",()=>{secondPage=!secondPage},gold,25);
  button("back",368,607,251,65,backName,()=>change(prior),mint);
  button("title",661,607,251,65,"TITLE|标题画面|タイトル",()=>{practice=false;change("title")},violet);
}
function shopTabs(){
  navNames.forEach((n,i)=>button("nav"+i,27+i*154,633,142,61,n,()=>{returnTo=mode;tab=0;change(["market","book","decor","crew","guests","diary"][i])},i===1?mint:violet,23));
  button("lab",951,633,142,61,labName,showLab,mint,22);
  const q=Pier.season(s);
  button("races",1105,633,146,61,t(Pier.names[q])+" ★",()=>{returnTo=mode;change("races")},Pier.colors[q],23);
}
function dispatch(){
  const p=Rules.pair(s.day),a=offers[Rules.offer(s.day)];
  face(p.a,213,569,347,.05,min(1,age*3));face(p.b,1066,570,355,.06,min(1,age*4));counter();
  paper(331,122,618,449);
  cut(445,94,390,69,scarlet,ink,6);
  strokeText(t("NIGHT WIRE|深夜电台|深夜放送"),640,128,38,326,white,ink,5);
  label(t("PIER 9  /  FM 88.6|九号码头  /  FM 88.6|第9埠頭  /  FM 88.6"),640,194,22,458,"#763542");
  paragraph(dispatches[(s.day-1)%30],640,260,535,27,ink);
  dash(385,332,895,332,"#cd9468",2);
  label("CHOOSE TONIGHT’S PLAN|选择今晚的方针|今夜の方針を選ぼう",640,365,23,490,"#782a42");
  for(let i=0;i<2;i++){
    const x=364+i*285;
    button("choice"+i,x,413,264,76,a[2*i],()=>{Pier.preflight(s);Rules.start(s,i);Pier.enter(s);save();change("service");chime()},i?gold:mint,27);
    label(a[i*2+1],x+132,526,21,257,ink);
  }
  if(voiceAvailable)listen(794,172,dispatches[(s.day-1)%30]);
  badge(heroName(p.a),170,554,175,gold);badge(heroName(p.b),1110,554,175,gold);
  const quest=Pier.goal(s);
  badge(t(Pier.goals[quest])+"   +22 ●   +3 "+t("INK|墨水|インク"),640,577,549,mint,23);
  ticker();shopTabs();
}
function listen(x,y,text){
  button("listen",x,y,114,43,spoken?"STOP|停止|停止":"VOICE|朗读|読み上げ",()=>speak(text),violet,20);
}
function service(){
  const seats=s.night.seats.filter(g=>!g.done),size=min(seats.length,3);
  const relay=s.night.relay??(s.night.seats.slice(0,2).some(g=>g.done)?-1:0);
  const places=size===3?[252,640,1028]:size===2?[411,867]:[640];
  for(let i=0;i<size;i++){
    const g=seats[i],x=places[i];
    if(g.hidden){
      glow(x,410,203,"#97ffed88");
      c.save();c.globalAlpha=.88;
      face(g.id,x,574,347,.2,min(1,age*4));c.restore();
      for(let j=0;j<4;j++)spark(x+135*sin(now*1.2+j*2),384+115*cos(now+j*4),7+sin(now*7+j)*3,mint);
    }else face(g.id,x,574,347,hover==="seat"+i?.55:0,min(1,max(0,(age-i*.08)*3)),g.patience===0);
  }
  counter();ticker();
  for(let i=0;i<size;i++){
    const g=seats[i],x=places[i],id="seat"+i,h=hover===id||focusID===id;
    region(id,x-174,107,350,476,heroName(g.id)+" · "+dishName(g.family,g.level),()=>selectGuest(g));
    const duo=relay>=0&&s.night.seats.indexOf(g)<2;
    const ready=duo&&s.night.relay===1;
    if(ready&&!reduced){
      for(let j=0;j<7;j++){
        const k=(now*.58+j*.421)%1;
        spark(x+(-1)**j*(145+12*sin(k*7)),494-193*k,5+5*sin(k*PI));
      }
    }
    let y=108+(h?-4:0);
    paper(x-174,y,348,126,h?"#fff5d8":cream);
    poly([x-15,y+122,x+1,y+150,x+25,y+122],cream,ink,4);
    badge(g.hidden?"VIP   ?":heroName(g.id),x+37,y,166,h||g.hidden?mint:gold);
    plate(g.family,g.level,x-114,y+60,106);
    label(dishName(g.family,g.level),x+52,y+52,26,214,ink);
    if(g.hidden)label("★★★ +42",x+9,y+94,21,111,"#b21049");else hearts(x-45,y+94,g.id,22);label("◷ "+g.patience,x+116,y+94,22,70,g.patience?"#6c3543":"#c01f3b");
    if(duo)badge(ready?"FINISH PAIR!|完成双人单！|ペア達成へ！":"PAIR|双人单|ペア",x+118,y+120,ready?164:92,ready?gold:mint,18);
    badge(h?Pier.traits[g.id]:g.patience===0?"LAST CALL!|即将离店！|もう限界！":t("COOK|烹饪|作る")+"   ▶",x,549,h?349:197,h?gold:g.patience?mint:scarlet,h?20:25);
    if(Rules.weatherBonus(s.day,g.family))badge("+6",x-131,220,77,gold,22);
  }
  const tip=relay===1?"Serve the partner now! Exact order + ★★ earns 12 coins and 4 ink.|下一单接待搭档！按点单做出两星，奖励 12 金币和 4 墨水。|次は相棒！注文通りに星2で12コインとインク4。":
    relay===0?"Pair bonus • Serve both exact orders in a row at ★★ or better.|双人单：连续满足两位搭档的点单，两道都至少两星。|ペアの注文を続けて星2以上でボーナス。":
    offers[Rules.offer(s.day)][s.night.buff%2*2+1];
  label(t("Orders |剩余 |注文 ")+seats.length+" / "+s.night.total+"    •    "+t("Streak |连击 |連続 ")+s.combo,56,603,23,274,white,"left");
  strokeText(t(tip),size>=2?675:795,603,22,size>=2?641:879,relay===1?mint:cream,ink,4);
  if(size>=2)button("rush",1015,578,228,42,t(rushName)+"   ×"+size,()=>callRush(false),gold,21);
  const n=s.night;
  if(size===1){
    badge(t(Pier.goals[n.goal])+" • "+n.contract+"/"+Pier.quota[n.goal],233,129,345,mint,20);
  }
  if(s.night.outage)badge("BLACKOUT   +12%|停电  +12%|停電  +12%",639,267,272,scarlet);
  else if(s.night.repairs||s.night.charged)badge("GUARD|防火护卫|火の番",123,272,161,mint,22);
  shopTabs();
}
function selectGuest(g){
  active=g;recipe=g.level;spice=-1;useHouse=false;
  if(active.hidden){shower(254,333,52);chime()}
  change("prep");
}
// The order desk, dining room and Hot Line share a lacquer frame with inset brass rails.
function serviceRail(x,y,w,h,accent=gold){
  rect(x+2,y+7,w,h,"#11091d",ink,6,17);
  rect(x,y,w,h,gradient(y,h,"#7a242f","#391326","#20132d"),ink,6,16);
  rect(x+5,y+5,w-10,h-10,"",accent,2,13);
  rect(x+10,y+10,w-20,h-20,"#231425",ink,3,9);
  for(const [u,v] of [[x+15,y+15],[x+w-15,y+15],[x+15,y+h-15],[x+w-15,y+h-15]]){
    oval(u,v,4,4,accent,ink,1.5);oval(u-1,v-1,1.4,1.4,white);
  }
}
function dishScene(f,x,y,w,h){
  c.save();
  c.beginPath();c.roundRect(x,y,w,h,9);c.clip();
  const i=[0,1,0,1,2,3,1,0][f];
  cookScene(i,x,y,w,h);
  rect(x,y,w,h,gradient(y,h,"#100720bb","#180d2108","#250a2769"),"",0,0);
  c.restore();
}
function serviceSparkles(x,y,w,h,n=7,shift=0){
  if(reduced)return;
  for(let i=0;i<n;i++){
    const a=shift+now*.39+tau*i/n;
    const z=.5+.5*sin(now*4+i*53);
    const dx=cos(a)*w*(.83+.22*sin(a+i)),dy=sin(a)*h;
    if(z<.4)continue;
    spark(x+dx,y+dy,2+6*z*z,i%3?cream:gold);
  }
}
function customerPanel(){
  const id=active.id,say=patrons[id][min(2,s.visits[id])+2];
  const house=Pier.house(s);
  glow(251,344,268,"#ff663c85");
  face(id,260,574,443,.22,reduced?1:min(1,age*5));counter();
  c.save();c.translate(260,179);c.rotate(-.022);
  rect(-223,-55,446,131,ink,ink,4,21);
  rect(-224,-63,448,132,white,ink,5,21);
  poly([-80,67,-54,94,-26,67],white,ink,5);dash(-78,67,-28,67,white,6);
  badge(heroName(id),-46,-63,207,gold,25);
  paragraph(say,0,4,406,23,ink);
  c.restore();
  if(voiceAvailable)listen(360,89,say);
  if(active.hidden)badge("VIP   ★★★    +42 ●",258,house?437:492,250,mint,24);
  if(house){
    button("signature",41,477,443,57,(useHouse?"✓ ":"＋ ")+titleOf(house)+"   +"+finishCost(house)+" ●",()=>useHouse=!useHouse,useHouse?mint:gold,24);
    produce(house.a,58,502,58);
  }
  badge(Pier.traits[id],259,568,438,mint,22);
}
function prep(){
  const f=active.family,highest=s.recipe[f],wanted=active.level===recipe,bonus=Rules.gifts[recipe];
  customerPanel();
  serviceRail(511,92,730,490);
  dishScene(f,525,105,340,461);
  c.save();c.beginPath();c.roundRect(525,105,340,461,9);c.clip();
  rect(525,105,341,161,gradient(105,161,"#120925ed","#1f0d259b","#170f2a00"));
  rect(525,367,341,204,gradient(367,200,"#170f2a00","#170f2aef","#170f2a"));
  const pulse=reduced?0:sin(now*2.4);
  glow(695,312,176,"#ffb7449c");
  dish(f,recipe,695,303+pulse*3,272);
  if(wanted)serviceSparkles(695,300,143,102);
  if(spice>=0){
    oval(809,370,37,37,ink,spice===bonus?gold:cream,3);prop(12+spice,809,370,64);
    if(spice===bonus)spark(836,344,9);
  }
  c.restore();
  badge("ORDER|点单|注文",694,115,178,gold);
  strokeText(dishName(f,active.level),694,164,31,314,white,ink,5);
  badge(wanted?"Match • +6 tips|符合点单 • 小费 +6|注文通り • チップ +6":dishName(f,recipe),695,427,295,wanted?mint:gold);
  button("dish-prev",550,457,70,51,prevName,()=>cycleRecipe(-1),violet,35);
  label((recipe+1)+" / "+(highest+1),695,484,28,110,white);
  button("dish-next",769,457,70,51,nextName,()=>cycleRecipe(1),violet,35);
  label(wanted?"Choose a recipe|左右切换食谱|レシピを選択":"Chef’s choice|主厨推荐|おまかせ",695,541,21,292,wanted?white:gold);

  rect(877,105,350,461,gradient(105,461,"#fff5d7","#ffd698"),ink,3,10);
  for(let y=132;y<550;y+=17)dash(884,y,884,y+7,"#ae593862",2);
  cut(893,119,324,49,gradient(119,49,"#b22b39","#751a34"),ink,3,8,3);
  strokeText(t("FINISHING TOUCH|加点风味|仕上げ"),1055,143,26,294,cream,ink,3);
  label("Optional • Match ★ for +15|可选 • 匹配 ★ 得 +15|任意 • ★ と一致で +15",1055,193,20,307,"#721d30");
  for(let i=0;i<4;i++){
    const x=896+(i%2)*162,y=215+floor(i/2)*136,p=Rules.price(s,i),id="flavor"+i;
    const action=()=>{
      if(spice===i){spice=-1;return}
      if(!s.pantry[i]&&!buy("spice",i))return;
      spice=i;
    };
    const heldSpice=held===id,isHot=hover===id||focusID===id,on=spice===i;
    region(id,x,y,151,123,ingredients[i],action);
    c.save();c.translate(x,y+(heldSpice?3:isHot?-3:0));
    rect(0,4,151,122,"#7b3332",ink,3,10);
    rect(0,0,151,122,on?"#116568":isHot?"#643049":"#352037",on?mint:ink,3,10);
    rect(4,4,143,114,"",on?mint:i===bonus?gold:"#916071",1.5,7);
    glow(69,58,69,i===bonus?"#ffb82868":"#922a455c");
    prop(i+12,60,47+(isHot&&!reduced?sin(now*7)*3:0),76);
    label(s.pantry[i]?"×"+s.pantry[i]:"●"+p,118,46,23,50,s.pantry[i]?white:gold);
    if(i===bonus){foodArt("umami",4,21,21,31);if(!reduced)spark(33,10,3+2*sin(now*5))}
    if(on)strokeText("✓",118,78,28,37,mint,ink,4);
    label(ingredients[i],75,99,21,127,white);
    c.restore();
  }
  cut(900,495,309,49,spice<0?white:spice===bonus?mint:gold,ink,4,7,3);
  label(spice<0?"Tap to add or buy one|点击添加或购买一份|タップで追加・購入":spice===bonus?"Perfect • +15|绝配 • +15|相性抜群 • +15":"Extra • +6|加料 • +6|追加 • +6",1054,520,22,278,ink);
  button("back",55,613,292,73,backName,()=>change("service"),violet,32);
  button("practice",375,613,272,73,"TRAIN|练习|練習",()=>startCooking(true),mint,31);
  button("cook",667,613,551,73,"FIRE IT UP!  ▶|开火！  ▶|調理開始！  ▶",()=>startCooking(false),gold,37);
  ticker();
}
function cycleRecipe(step){recipe=(recipe+step+s.recipe[active.family]+1)%(s.recipe[active.family]+1)}


let training=false,trialOrigin="practice",finishTimer=0,noiseTimer=0,hitCount=0;
function startCooking(isTrial){
  if(mode==="practice"||mode==="prep"||mode==="book")trialOrigin=mode;
  training=isTrial;
  const assist=active.mix?flavorCost(active.mix):(s.night?.outage?1.12:1)*(1-s.pier.studio[1]*.04)*(s.recruits[1]?.84:1)*(Rules.buff(s,7)?.82:Rules.buff(s,5)?1.18:1);
  m=course>=0 ? Kitchen.create(active.family,recipe,blaze?1.2:1,active.seed,true)
    : Kitchen.create(active.family,recipe,assist,(s.day+recipe+active.id)%31);
  finishTimer=0;hitCount=0;noiseTimer=0;
  change("cooking");
  cue.textContent=t(kitchen[m.family][1]);
}
function act(lane=0,press=true){
  if(!m||mode!=="cooking"||suspended||m.completed)return;
  const a=m.ready;
  const before=m.next;
  Kitchen.input(m,lane,press);
  if(press&&m.next>before){
    m.lastLane=lane;
    if(m.family===5){m.tosses??=[];m.tosses[lane]=m.time;m.turned??=[];m.turned[3*floor(before/3)+lane]=m.mark}
  }
  if(!a&&m.ready){chime();cue.textContent=t(kitchen[m.family][2])}
  if(press&&m.family===3)fx(870,215,.14,"noise",.13);
  if(press&&m.family===4)fx(800,300,.16,"noise",.07);
}
function advance(dt){
  if(mode==="rush"){rushTick(dt);return}
  if(mode!=="cooking"||suspended||!m?.ready)return;
  if(m.completed){
    // The rules clock stops at the final input. Finish the movement before serving.
    respondToMove();
    finishTimer+=dt;
    m.finishTime=finishTimer;
    m.flash=max(0,m.flash-dt);
    if(finishTimer>.36){
      const pct=Kitchen.grade(m);
      if(course>=0){
        const tally=Cup.serve(cup,course,pct,blaze);
        review={points:pct,stars:pct>=83?3:pct>=57?2:pct>=25?1:0,tally};
        save();
      }else if(training&&active.mix){
        const r=active.mix,success=Pier.publish(s,r,pct);
        review={pay:0,stars:pct>=83?3:pct>=57?2:pct>=25?1:0,points:pct,practice:true,success};
        if(success){
          saved[slot]=s;
          if(r.grade===3)globalThis.RoarWorld?.earn({dish:1+r.family});
          save();
        }
      }else if(training)review={pay:0,stars:pct>=83?3:pct>=57?2:pct>=25?1:0,points:pct,practice:true};
      else{
        s.night.outage=false;
        review=Pier.receipt(s,active,Rules.reward(s,active,recipe,spice,pct),spice,useHouse);
        finishSeason();
        save();
      }
      change("served");
      if(review.stars>1){chime();shower(820,351,71);shower(243,311,35,"heart")}
      else fx(221,98,.29);
      cue.textContent=dishName(active.family,recipe)+"  "+review.stars+" / 3";
    }
    return;
  }
  const before=m.time;
  const index=m.next;
  Kitchen.step(m,dt);
  if(index<m.next)m.lastLane=-1;
  if(m.family===2){
    for(const b of m.beats){
      if(before<b&&m.time>=b)fx(400,125,.11,"triangle",.18)
    }
  }
  noiseTimer-=dt;
  if(noiseTimer<=0){
    noiseTimer=.24;
    if(m.family===0&&m.heat>.01||m.family===5)fx(3100,700,.39,"noise",m.family===0?.06*m.heat:.04);
    if(m.family===7)fx(235+random()*136,622,.12,"sine",.025);
  }
  respondToMove();
}
function respondToMove(){
  if(m.next>hitCount){
    hitCount=m.next;
    const good=m.mark>=57;
    actionSound(m.family,good);
    if(good){
      if(m.mark>=83)shower(1110,324,4);
      if(m.mark>=83)shower(185,282,5,"heart");
      if(m.chain>=2){
        fx(390+80*m.chain,730+105*m.chain,.17,"triangle",.09);
        if(m.chain===3||m.chain===6){shower(121,392,10)}
      }
    }
  }
}
function focusChef(){
  if(mode!=="cooking"||suspended||!Kitchen.focus(m))return;
  fx(660,127,.36,"triangle",.18);
  fx(1190,355,.56,"sine",.051);
  shower(184,371,15);
  cue.textContent=t("Focus • two seconds|专注两秒|2秒間集中");
}
function pause(){
  if(mode!=="cooking"&&mode!=="rush")return;
  suspended=!suspended;
  if(suspended&&m)m.held=false;
  // A suspended pour resumes only with a fresh press.
  if(m?.family===4)m.armed=false;
  pressed=false;held="";downKeys.clear();lastStep="";
}
function cooking(){
  const f=m.family,item=kitchen[f],two=f===6,hasLanes=f>=5;
  const banner=course>=0?(blaze?"×2   •   70+":"PIER 9 CUP|九号码头杯|埠頭カップ"):training?"TRAINING|厨艺练习|練習中":t("STREAK ×|连击 ×|連続 ×")+s.combo;
  chefShow(m,active.id,active.mix?titleOf(active.mix):dishName(f,recipe),banner);
  japaneseButton("pause",13,609,95,81,"Ⅱ",pause,violet,"",31);
  const focus=m.focusLeft>0;
  japaneseButton("focus",117,609,180,81,focus?m.focusLeft.toFixed(1)+" s":m.focusUsed?"✓":"Slow|慢动作|集中",m.ready&&!m.focusUsed?focusChef:null,!m.ready||m.focusUsed?(focus?sky:violet):mint,"H",23);
  if(!m.ready){
    const instant=f===0||f===4;
    region("start-surface",338,108,896,454,item[2],()=>act(),true);
    japaneseButton("fire",316,607,937,83,instant?item[2]:"Start!|开火！|スタート！",()=>act(),gold,t("SPACE|空格|スペース"),36,true);
  }else if(hasLanes){
    const n=two?2:3;
    for(let i=0;i<n;i++){
      const w=936/n,cx=cookLanes[f][i],dx=f===6?199:f===7?130:140;
      japaneseButton("lane"+i,317+i*w,608,w-10,82,item[2],()=>act(i),m.drops[i]?violet:f===6&&m.pattern[m.next]===i?mint:gold,String(i+1),31,true);
      region("tap"+i,cx-dx,151,dx*2,393,t(item[2])+" "+(i+1),()=>act(i),true)
    }
  }else{
    japaneseButton("fire",316,607,937,83,item[2],()=>act(),m.held?mint:gold,t("SPACE|空格|スペース"),36,true);
    region("surface",338,106,895,456,item[2],()=>act(),true)
  }

  if(suspended){
    hits=[];shade(.80);
    strokeText(t("ON A BREAK|中场休息|休憩中"),640,215,63,790,white);
    button("resume",401,307,478,85,"RESUME|继续|再開",pause,mint,38);
    button("cancel",402,438,478,74,course>=0?"BACK TO CUP|返回比赛|大会に戻る":training?"EXIT TRAINING|退出练习|練習を終了":"BACK TO ORDER|返回点单|注文に戻る",()=>{if(course>=0){course=-1;change("cup")}else change(training?trialOrigin:"prep")},violet,28);
  }
}
function hear(){
  if(review.stars>=2)return bites[active.id];
  return [
    "Maybe a little less adventure?|下次能别这么刺激吗？|次はもう少し普通のを…",
    "Tastes like your first try.|像是第一次做的。|初挑戦の味がする。",
    "Now that hits the spot!|这一口才叫满足！|やっぱりこれだね！"
  ][review.stars];
}
function serviceRating(x,y,size,count,enter){
  for(let i=0;i<3;i++){
    const k=enter?clamp((age-.16-i*.096)*5.2,0,1):1;
    const tx=x+(i-1)*size*1.20,ty=y+(i===1?-size*.22:0),on=i<count&&k>0;
    const z=size*(i===1?1:.87),swell=1+.27*sin(k*PI);
    c.save();c.translate(tx,ty);c.rotate((i-1)*.19);
    strokeText("★",0,4,z*swell,z*1.22,"#9d391a",ink,z*.12);
    if(on)foodArt("umami",4,0,0,z*swell*1.14);
    else strokeText("★",0,0,z,z*1.22,"#674653",ink,z*.08);
    if(on&&k>.35)spark(z*.33,-z*.37,z*.115*(1+(reduced?0:.39*sin(now*7+i*2))));
    c.restore();
  }
}
function served(){
  shade(.36);
  const z=reduced?1:1-(1-min(1,age*3))**3;
  const jig=reduced?0:sin(now*2.65),success=review.stars>=2;
  glow(272,346,279,success?"#ff734e91":"#f26fe354");
  face(active.id,279,586,412,review.stars===3?.72:.07,z,!review.stars);
  if(success&&!reduced)for(let i=0;i<5;i++){
    const p=(age*.76+i*.37)%1;
    c.save();c.globalAlpha=sin(PI*p);
    strokeText(i%2?"♪":"♥",280+(-1)**i*(179+36*sin(i+p*4)),449-p*224,27+11*p,48,i%2?gold:scarlet,ink,4);
    c.restore();
  }
  counter();feast();
  if(active.mix||!training&&course<0&&useHouse){
    const r=active.mix||Pier.decode(s.pier.signature);
    if(r){produce(r.a,126,493,110);produce(r.b,410,482,121)}
  }
  c.save();c.translate(278,118);c.rotate(-.025);
  rect(-238,-55,476,137,"#311731",ink,5,20);
  rect(-238,-64,476,137,white,ink,5,20);
  poly([-77,71,-54,98,-16,71],white,ink,5);dash(-76,71,-17,71,white,7);
  badge(heroName(active.id),0,-61,221,success?mint:gold,24);
  paragraph(hear(),0,8,421,24);
  c.restore();

  serviceRail(550,49,680,527,success?gold:"#d0869d");
  dishScene(active.family,563,62,654,373);
  rect(563,268,654,176,gradient(268,176,"#190f2200","#180d2aca"),"",0,0);
  glow(892,253,226,"#ffd14886");
  if(success)serviceSparkles(890,250,196,110,14);
  dish(active.family,recipe,889,249+jig*3,325*z);
  serviceRating(889,101,65,review.stars,!reduced);
  if(m.longest>1){
    c.save();c.translate(668,146);c.rotate(-.096);
    badge(t("BEST CHAIN ×|最高连击 ×|最高連続 ×")+m.longest,0,0,174,mint,20);c.restore();
  }
  const rolled=reduced?1:1-(1-min(1,age*2))**3;
  c.save();c.translate(1109,180);c.rotate(.087);
  oval(0,3,72,72,"#440e20",ink,6);oval(0,0,70,70,success?"#b92038":"#544177",ink,4);
  oval(0,0,62,62,"",cream,2.5);
  strokeText(round(rolled*review.points),0,-6,58,102,white,ink,6);
  label("/ 100",0,32,21,83,gold);c.restore();
  rect(563,422,654,140,gradient(422,140,white,"#ffda9d"),ink,3,8);
  for(let i=0;i<26;i++)dash(581+24*i,467,593+24*i,467,"#91393474",2);
  badge(active.mix?titleOf(active.mix):dishName(active.family,recipe),888,422,439,gold,29);
  if(course>=0){cupResult();return}
  if(active.mix||training){
    const info=active.mix?review.success?"SIGNATURE EQUIPPED!|招牌菜上架！|看板に登録！":"Score 57 to keep it|达到 57 分即可收藏|57点で登録":"Practice • No stock used|练习不消耗食材|練習は材料不要";
    label(info,890,511,27,579,ink);
  }else{
    const b=review;
    const values=[
      ["TAKINGS|收入|売上","+ "+b.pay+" ●","#8f3518"],
      ["INCL. TIPS|其中小费|うちチップ",""+b.tips,"#8f3518"],
      ["BOND|好感|親密度","♥ +"+b.affection,"#af214a"],
      ["INK|墨水|インク","+"+b.xp,"#412664"]];
    for(let i=0;i<4;i++){
      const x=652+i*158;
      if(i)dash(x-79,482,x-79,544,"#b367495e",2);
      label(values[i][0],x,490,19,133,"#793d36");
      label(values[i][1],x,528,31,134,values[i][2]);
    }
    if(b.events.length)badge(b.events.map(t).join("  •  "),284,b.gift?497:549,442,mint,21);
    if(b.gift)badge(t("GIFT   +2 |赠送   +2 |お礼   +2 ")+t(ingredients[active.id%4]),284,550,286,mint);
    if(b.lucky)badge("VIP  •  +42 ●",679,285,188,gold);
    if(b.linked)badge("PAIR  +12 ●   +4 INK|双人单  +12 ●   +4 墨水|ペア  +12 ●   +4 インク",886,369,365,mint,24);
    else if(s.night.relay===1)badge("Next • Serve the partner!|下一单 • 接待搭档！|次は相棒へ！",886,369,355,mint,22);
  }
  if(training){
    button("retry",99,608,479,75,"AGAIN|再练一次|もう一度",()=>startCooking(true),gold,31);
    button("continue",644,608,557,75,backName,()=>change(trialOrigin),mint,30);
  }else button("continue",369,607,539,80,"NEXT   ▶|下一步   ▶|次へ   ▶",()=>{change(s.night.seats.some(g=>!g.done)?"service":"summary")},gold,36);
}
function summary(){
  shade(.38);
  const p=Rules.pair(s.day),n=s.night;
  face(p.a,227,579,347,.42,min(1,age*3));face(p.b,1045,575,349,.39,min(1,age*3));counter();
  paper(348,122,581,430);
  badge(dayName()+"  •  "+t("CLOSED|打烊|閉店"),639,120,386,gold,28);
  label("★ "+n.reviews+" / "+n.total*3+"    •    +"+n.earned+" ●",640,189,33,490,ink);
  label(t("City rank   #|全城排名   #|街の順位   #")+Rules.rank(s),640,239,27,415,"#9b283a");
  dash(392,276,885,276,"#b5733c",3);
  label("POSTCARD|街坊明信片|横丁の便り",640,308,25,395,ink);
  label(heroName(p.a)+"  ×  "+heroName(p.b),639,355,29,501,"#ac2c45");
  paragraph(postcards[n.pair],639,436,493,26);
  if(!s.partners[n.pair])badge("NEW   •   +3 "+t("INK|墨水|インク"),639,530,245,mint);
  if(n.result){
    const r=n.result,season=Pier.season(s);
    badge(t(Pier.names[season])+"  +"+r.earned+"   •   "+r.final+" / "+r.target,636,66,454,Pier.colors[season],25);
    if(r.end)badge(r.victory?"WIN +120 ●|冠军 +120 ●|優勝 +120 ●":"TRY AGAIN|来年再战|来年再挑戦",1077,524,277,r.victory?gold:scarlet);
    if(r.bonus)badge("JOB +22 ●   +3 INK|委托 +22 ●   +3 墨水|依頼 +22 ●   +3 インク",1062,437,280,mint,22);
    if(n.lost)badge(t("WALKOUTS  |客人离店  |離脱  ")+n.lost,196,526,226,scarlet);
  }
  button("tomorrow",370,602,538,77,s.day===30?"THE VOTE  ▶|揭晓投票  ▶|投票結果  ▶":"NEXT NIGHT  ▶|下一夜  ▶|次の夜  ▶",()=>{Rules.finish(s);Pier.enter(s);save();home();chime()},gold,34);
}
function ending(){
  shade(.49);rays(640,305,883,39,"#ffda3929",now*.12);
  face(0,209,586,374,.45);face(23,1073,586,347,.37);counter();
  paper(309,102,657,448);
  badge("FINAL EDITION|终刊号|最終号",640,100,318,gold,28);
  const award=prizes[s.ending];
  label(award[0],640,190,40,583,"#9f2131");
  paragraph(award[1],640,302,562,26);
  label("★ "+s.fame+"     ♥ "+total(s.love)+"     ● "+s.coins,640,410,29,555,ink);
  label(t("CITY RANK  #|全城排名  #|街の順位  #")+Rules.rank(s),640,483,32,537,ink);
  button("free",281,602,448,74,"KEEP COOKING|继续营业|営業を続ける",()=>{s.ending=-1;save();home()},gold);
  button("title",762,602,262,74,"TITLE|返回标题|タイトル",()=>change("title"),violet);
}
function browse(title,info,pages=1){
  shade(.7);paper(43,53,1194,623,"#ffe8bd");cut(31,31,390,74,scarlet,ink,5);
  strokeText(t(title),221,68,39,335);
  label("● "+s.coins+"    ★ "+s.fame+"    "+t("INK |墨水 |インク ")+s.research,840,80,25,377,ink);
  button("back",1054,38,158,64,backName,()=>{if(practice){practice=false;change("title")}else change(returnTo)},violet,25);
  if(pages>1){
    button("prev",66,582,112,67,"‹",()=>page(-1,pages),violet,46);
    button("next",1100,582,112,67,"›",()=>page(1,pages),violet,46);
    label((tab+1)+" / "+pages,639,593,23,210,ink);
  }
  label(info,641,633,22,pages>1?864:1090,"#712d39");
}
function page(dir,pages){
  tab=(tab+dir+pages)%pages;phase++;lastStep="";statusTime=0;
}
function practiceScreen(){
  shade(.8);
  cut(-21,22,416,76,scarlet,ink,6,14,5);
  strokeText(t("TRAINING|厨艺练习|料理練習"),188,60,43,325);
  label("Pick a station. Practice uses no ingredients.|选一道菜来练手，食材不限量。|好きな料理を選ぼう。練習は材料不要。",726,62,25,617,cream);
  for(let i=0;i<8;i++){
    const x=35+i%4*307,y=128+floor(i/4)*284;
    const id="train"+i,hot=hover===id||focusID===id;
    region(id,x,y,288,263,menu[i][0],()=>{
      active={family:i,id:patrons.findIndex(p=>p[1]===i)};recipe=0;startCooking(true)
    });
    c.save();c.translate(x,y+(held===id?4:hot?-5:0));
    rect(2,6,288,265,ink,ink,6,10);
    dishScene(i,0,0,288,263);
    glow(144,127,145,hot?"#fdd56288":"#f67e2344");
    dish(i,0,144,113,hot?197:183);
    serviceSparkles(144,115,107,68,hot?11:5,i*3);
    rect(0,0,288,263,"",hot?gold:cream,hot?6:3,10);
    cut(-5,-4,61,40,cookColor[i],ink,3,7,3);
    strokeText("0"+(i+1),25,16,23,40);
    cut(-2,200,292,64,hot?gold:cream,ink,2,6,4);
    label(menu[i][0],16,232,29,111,ink,"left");
    cut(135,211,141,43,ink,"",0,7);
    label(kitchen[i][0],205,232,20,122,hot?gold:white);
    c.restore();
  }
  japaneseButton("back",1065,25,180,67,backName,()=>{practice=false;change("title")},violet,"",26);
}
function buy(type,i=0){
  if(!Rules.buy(s,type,i)){tip("Need more coins|金币不足|コイン不足");fx(185,89,.23);return false}
  chime();save();return true;
}
function market(){
  browse(navNames[0],"New prices nightly. One free spice at opening.|每晚价格浮动，开店赠一份调料。|毎夜価格が変動。開店時に調味料一つを入手。");
  for(let i=0;i<4;i++){
    const x=210+i*285;
    rect(x-129,144,258,301,"#d49761",ink,4,16);
    prop(12+i,x,243,167);
    label(ingredients[i],x,360,29,235,ink);
    label(t("IN STOCK   |库存   |在庫   ")+s.pantry[i],x,411,23,230,ink);
    button("buy"+i,x-123,462,246,63,"+1    •    "+Rules.price(s,i)+" ●",()=>buy("spice",i),mint,25);
  }
  button("secret",438,43,196,59,"AFTER HOURS|地下夜市|闇市",()=>change("secret"),violet,23);
  label(t("Tonight   •   |今夜   •   |今夜   •   ")+t(seasons[Rules.sky(s.day)])+"   /   "+menu.filter((_,i)=>Rules.weatherBonus(s.day,i)).map(m=>t(m[0])).join(" + ")+t("   +6 tips|   小费 +6|   チップ +6"),640,564,23,1050,ink);
}
function book(){
  const f=tab;
  browse(navNames[1],"Tap a learned dish to practice. Spend ink to unlock the next one.|点选已学会的菜品练习。消耗墨水研发新菜。|覚えた料理をタップして練習。インクで新作を研究。",8);
  label(menu[f][0],257,153,29,311,ink);
  const maxLevel=s.recipe[f];
  if(maxLevel<9)button("learn",702,128,476,54,t("LEARN   •   |研发   •   |習得   •   ")+Rules.bookCost(s,f)+t(" INK| 墨水| インク"),()=>{
    if(!Rules.learn(s,f)){tip("More ink needed|墨水不足|インク不足");return}
    const i=s.recipe[f];shower(184+227*(i%5),258+186*floor(i/5),32);save();chime();
  },gold,24);
  else badge("COMPLETE|已全部研发|全品習得",945,151,244,mint);
  for(let i=0;i<10;i++){
    const x=184+227*(i%5),y=251+186*floor(i/5),best=s.best[f*10+i];
    if(i<=maxLevel){
      const id="test"+i;
      region(id,x-104,y-56,208,182,dishName(f,i),()=>{
        active={family:f,id:patrons.findIndex(p=>p[1]===f)};
        recipe=i;startCooking(true);
      });
      if(hover===id||focusID===id)rect(x-106,y-59,212,189,"#ffc03d70","#ab5230",3,16);
    }
    c.save();if(i>maxLevel)c.globalAlpha=.49;
    plate(f,i,x,y,125);
    c.restore();
    if(i>maxLevel)badge(i===maxLevel+1?"NEXT|下一个|次":"?",x,y+28,103,i===maxLevel+1?mint:cream,20);
    else prop(12+Rules.gifts[i],x+77,y+19,51);
    label(dishName(f,i),x,y+84,21,214,ink);
    if(i<=maxLevel)label("★".repeat(best)+"☆".repeat(3-best),x,y+110,19,144,"#95402d");
  }
}
function decor(){
  const perks=["+2 coins per dish|每单 +2 金币|一皿 +2 コイン","+1 patience|耐心 +1|忍耐 +1","+2 quality|评分 +2|品質 +2","2 items • +1 heart|每两件好感 +1|2個で親密度 +1","2 items • +1 ink|每两件墨水 +1|2個でインク +1"];
  browse(navNames[2],t(finishes[tab])+"  •  "+t(perks[tab])+"    /    "+total(s.decor)+" / 50",5);
  for(let i=0;i<10;i++){
    const key=10*tab+i,x=183+228*(i%5),y=199+229*floor(i/5),equipped=s.installed[i]===tab;
    prop(i,x,y,124,tab);
    label(furniture[i],x,y+79,22,195,ink);
    button("decor"+i,x-94,y+99,188,49,equipped?"ON  ✓|已摆放  ✓|使用中  ✓":s.decor[key]?"PLACE|摆放|置く":Rules.decorPrice(key)+" ●",()=>buy("decor",key),equipped?mint:gold,21);
  }
}
function team(){
  browse(navNames[3],"Helpers work every night. Expansion adds one order per shift.|雇员每夜服务。扩建后每夜多接一单。|仲間は毎晩手伝う。増築で注文が一つ増える。");
  button("academy",439,43,188,59,"ACADEMY|进修扩建|育成・増築",()=>change("academy"),mint,23);
  crew.forEach(([id,name,power,cost],i)=>{
    const x=91+556*(i%2),y=139+128*floor(i/2),on=s.recruits[i];
    rect(x,y,537,119,on?"#b9efd0":"#e7b87a",ink,3,11);
    face(id,x+65,y+112,105);
    label(heroName(id)+"  •  "+t(name),x+133,y+35,23,252,ink,"left");
    label(power,x+133,y+81,19,259,"#603035","left");
    button("hire"+i,x+397,y+28,127,56,on?"✓":cost+" ●",on?null:()=>buy("crew",i),gold,22);
  });
  button("expand",312,540,656,59,s.expanded?"EXPANDED  ✓|扩建完成  ✓|増築済み  ✓":"EXPAND COUNTER    •    180 ●|扩建吧台    •    180 ●|カウンター増築    •    180 ●",s.expanded?null:()=>buy("expand"),mint,27);
}


function guests(){
  browse(navNames[4],"Tap a regular to read their stories.|点开角色回看故事。|常連を選んで物語を振り返ろう。",4);
  for(let i=0;i<6;i++){
    const id=tab*6+i,x=84+375*(i%3),y=137+216*floor(i/3),name=heroName(id),open=s.visits[id];
    region("guest"+id,x,y,360,194,name,()=>{selected=id;change("profile")});
    rect(x,y,357,190,hover==="guest"+id?"#ffcc53":"#ffdb98",ink,4,13);
    face(id,x+89,y+174,167);
    if(cup?.pins[id])pinMark(x+47,y+38,.68);
    label(name,x+258,y+35,24,173,ink);
    hearts(x+201,y+79,id,24);
    plate(patrons[id][1],0,x+216,y+132,59);
    label(min(3,open)+" / 3",x+294,y+132,22,78,ink);
  }
}
function profile(){
  shade(.63);face(selected,280,563,455,.38);counter();
  badge(heroName(selected),284,565,242,mint,27);
  if(cup?.pins[selected]){pinMark(429,200);badge(cupName,285,152,235,gold,23)}
  paper(523,82,681,480);
  label(t("Visits  |到访  |来店  ")+s.visits[selected]+"     /     ♥  "+s.love[selected]+"    /     "+t(menu[patrons[selected][1]][0]),863,130,27,575,ink);
  for(let i=0;i<3;i++){
    dash(562,182+i*119,1165,182+i*119,"#bc804f",2);
    const line=patrons[selected][2+i],seen=s.visits[selected]>i;
    paragraph(seen?line:"? ? ?",835,241+i*119,487,22,ink);
    if(voiceAvailable&&seen)button("read"+i,1080,216+i*119,95,49,"♪",()=>speak(line),violet);
  }
  button("back",493,599,306,70,backName,()=>change("guests"),mint);
}
function diary(){
  browse(navNames[5],t("STORIES   |故事   |物語   ")+(total(s.partners)+s.visits.reduce((n,k)=>n+min(3,k),0)+min(30,s.day-1))+" / 120     •     "+t("CITY RANK   #|全城排名   #|街の順位   #")+Rules.rank(s),9);
  button("ratings",438,43,196,59,"RANKS|美食榜|ランキング",()=>change("ratings"),violet,24);
  if(tab<3){
    label("POSTCARDS|明信片|便り",250,142,28,275,ink);
    for(let i=0;i<6;i++){
      const x=86+i%2*568,y=171+floor(i/2)*126;
      const j=tab*6+i,p=Rules.pair(j+1);
      rect(x,y,542,113,"#f9cd8a","#ab6142",3,12);
      face(p.a,x+55,y+104,94);face(p.b,x+114,y+104,91);
      paragraph(s.partners[j]?postcards[j]:"?  "+heroName(p.a)+" × "+heroName(p.b),x+353,y+58,342,20,ink);
    }
  }else if(tab<8){
    label("NIGHT WIRE|深夜电台|深夜放送",251,140,29,289,ink);
    for(let i=0;i<6;i++){
      const j=(tab-3)*6+i,y=204+i*62;
      label("FM "+(j+1),160,y,21,85,"#a13d40");
      label(j<s.day?dispatches[j]:"…",235,y,20,934,ink,"left",false);
      dash(98,y+28,1184,y+28,"#c7915c",1);
    }
  }else{
    label("ON NIGHT 30|第 30 夜|30 夜目",268,139,25,359,ink);
    const need=[
      t("Use plans on the left |左侧方针 |左側の方針 ")+s.goodwill+"/16   •   ♥ 7+    "+s.love.filter(x=>x>=7).length+"/12",
      (s.expanded?"✓ ":"○ ")+t("Expansion   |扩建   |増築   ")+s.coins+"/1600 ●",
      (total(s.recipe)+8)+"/80   •   ★★★   "+s.best.filter(star=>star===3).length+"/24",
      t("Finish the month|完成一个月|一か月を終える")
    ];
    for(let i=0;i<4;i++){
      rect(91,180+i*95,1090,82,[2,0,1,3].indexOf(i)===0?"#f7d989":"#f4cc9f",ink,3);
      label(prizes[i][0],122,222+i*95,25,388,ink,"left");
      label(need[i],556,222+i*95,24,555,ink,"left");
    }
  }
}
function secret(){
  shade(.6);face(8,218,560,368,.22);counter();
  badge(heroName(8),210,558,180,mint);
  paper(402,72,807,494);
  badge("AFTER HOURS|地下夜市|闇市",805,75,312,gold,26);
  paragraph(s.traded===s.day?"One deal a night. See you tomorrow.|一夜一笔。明天再来吧。|一晩につき取引は一度。また明日。":"Your choice. One trade before dawn.|你选吧。天亮前只交易一次。|夜明けまでに一つだけ取引しよう。",805,145,646,25);
  const deals=[
    ["2 × "+t(ingredients[s.day%4]),t("5 INK|5 墨水|5 インク")],
    ["36 ●",t("6 spices|调料 6 份|調味料 6 個")],
    [t("5 INK|5 墨水|5 インク"),"60 ●"]
  ];
  for(let i=0;i<3;i++){
    const x=550+i*254;
    prop([15,12+s.day%4,1][i],x,286,171);
    label(deals[i][0]+"   →",x,392,23,214,ink);
    button("deal"+i,x-113,428,226,68,deals[i][1],s.traded===s.day?null:()=>{
      if(Rules.trade(s,i)){shower(x,416,42);chime();save()}
      else tip("Not enough supplies|材料不足|材料不足");
    },mint,26);
  }
  button("back",454,609,371,67,backName,()=>change("market"),gold);
}
function ratings(){
  shade(.68);paper(183,75,907,535);
  badge("PIER 9  •  TOP 100|九号码头  •  百强榜|第９埠頭  •  百名店",641,70,472);
  const rank=Rules.rank(s),start=clamp(rank-2,1,96);
  for(let i=0;i<5;i++){
    const n=i+start,self=n===rank,y=161+i*84;
    rect(238,y-39,796,75,self?mint:"#f0c48c",ink,3);
    label("# "+n,304,y,29,96,ink);
    const owner=n-(n>rank?1:0);
    if(!self)face(owner%24,415,y+34,73);
    label(self?"Midnight Diner|深夜食堂|深夜食堂":heroName(owner%24)+" • "+t(menu[floor(owner/24)][0]),493,y,27,388,ink,"left");
    if(self)label("★ "+s.fame,928,y,23,120,ink);
    else plate(floor(owner/24),owner%10,946,y,64);
  }
  label("Fame, friends and decor raise your rank.|提升名声、好感和装潢来争夺榜首。|評判、親密度、内装で順位が上がる。",641,564,24,817,ink);
  button("back",454,623,371,61,backName,()=>change("diary"),gold);
}
function goBack(){
  if(mode==="rush"){if(!rush.active)change(drill?"title":"service");else pause();return}
  if(mode==="cooking"){pause();return}
  if(mode==="served"&&course>=0){openCup();return}
  const item=hits.find(h=>["back","continue","free","tomorrow"].includes(h.id));
  if(item)return activate(item);
  if(["service","dispatch"].includes(mode)){prior=mode;secondPage=false;change("guide")}
  else if(mode!=="title")change("title");
}
function activate(item){
  if(!item)return;
  gesture();
  if(!item.hold)fx(824,510,.068,"triangle",.08);
  item.action();
}
function mainControl(){
  const preferred={lab:"cook",rush:suspended?"resume":"go",rushResult:"continue",episode:"story0",title:"begin",served:training?"retry":"continue",prep:"cook",cooking:suspended?"resume":"fire",dispatch:"choice0",service:"seat0",guide:"back"};
  if(mode==="cup")preferred.cup=Cup.complete(cup)?"retry":"ticket"+cup.scores.findIndex(item=>!item);
  return hits.find(h=>h.id===(focusID||preferred[mode]))||hits[0];
}
function direction(dx,dy){
  const candidates=hits.filter(h=>!h.id.startsWith("tap"));
  if(!candidates.length)return;
  let current=mainControl();
  if(!current)return;
  const weigh=h=>{
    const x=h.x+h.w/2-current.x-current.w/2,y=h.y+h.h/2-current.y-current.h/2;
    if(x*dx+y*dy<1)return Infinity;
    return Math.hypot(x,y)+2*abs(x*dy-y*dx);
  };
  const nearest=candidates.slice().sort((a,b)=>weigh(a)-weigh(b))[0];
  if(weigh(nearest)===Infinity&&["book","guests","decor","diary"].includes(mode)&&dx){
    activate(hits.find(h=>h.id===(dx<0?"prev":"next")));return
  }
  const next=focusID?(weigh(nearest)===Infinity?current:nearest):current;
  document.getElementById("b-"+next.id)?.focus({preventScroll:true});
}
function setCue(){
  const key=phase+":"+mode+":"+lang+":"+slot+":"+hits.map(h=>h.id+" "+h.text).join("/");
  if(key===lastStep)return;
  lastStep=key;
  if(!live)return;
  const keep=focusID;
  const nodes=hits.map(h=>{
    let b=document.createElement("button");
    b.id="b-"+h.id;b.type="button";b.setAttribute("aria-label",h.text);
    Object.assign(b.style,{left:h.x/W*100+"%",top:h.y/H*100+"%",width:h.w/W*100+"%",height:h.h/H*100+"%"});
    b.onfocus=()=>{focusID=h.id};b.onblur=()=>{if(focusID===h.id)focusID=""};
    b.onpointerenter=()=>{hover=h.id};b.onpointerleave=()=>{if(hover===h.id)hover=""};
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();held=h.id;
      if(h.hold){pressed=true;activate(h)}
    };
    b.onclick=e=>{if(h.hold){if(e.detail===0){activate(h);act(0,false)}}else if(!pressed)activate(h)};
    return b;
  });
  app.replaceChildren(...nodes);
  if(keep)document.getElementById("b-"+keep)?.focus({preventScroll:true});
  if(mode==="prep")cue.textContent=t(patrons[active.id][2+min(2,s.visits[active.id])]);
  if(mode==="dispatch")cue.textContent=t(dispatches[(s.day-1)%30]);
}
function release(){
  if(pressed){pressed=false;act(0,false)}
  held="";
}
window.addEventListener("pointerup",release,{capture:true});
window.addEventListener("pointercancel",release,{capture:true});
function freeze(){
  if(mode==="rush"&&!suspended&&rush.active)pause();
  if(mode==="cooking"&&!suspended&&m?.ready&&!m.completed)pause();
  held="";downKeys.clear();pressed=false;
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)freeze()});
window.addEventListener("blur",freeze);
function keyEvent(k,down){
  if(!live)return;
  if(down){
    if(downKeys.has(k))return;
    downKeys.add(k);
    gesture();
  }else{
    downKeys.delete(k);
    if(["Space","Enter","Digit1","Digit2","Digit3"].includes(k))act(0,false);
    return;
  }
  if(k==="KeyL"&&["title","dispatch","service"].includes(mode)){showLab();return}
  if(k==="KeyR"&&["title","service"].includes(mode)){activate(hits.find(h=>h.id==="rush"));return}
  if(k==="KeyQ"){lang=(lang+1)%3;setLanguage();save();return}
  if(k==="KeyC"){if(mode==="title")openCup();else if(mode==="cup")activate(hits.find(h=>h.id==="flame"));return}
  if(k==="KeyM"){muted=!muted;if(muted)window.Radio?.stop();else gesture();save();return}
  if(k==="Escape"||k==="KeyG"){goBack();return}
  if(mode==="episode"&&k.startsWith("Digit")){activate(hits.find(h=>h.id==="story"+(Number(k.slice(-1))-1)));return}
  if(mode==="rush"&&rush.active&&!suspended){
    if(k==="KeyH")Rush.slow(rush);
    if(k==="KeyJ")Rush.helper(rush);
    if(k.startsWith("Digit"))Rush.press(rush,Number(k.slice(-1))-1);
    if(k==="ArrowLeft")Rush.press(rush,0);
    if(k==="ArrowDown"||k==="Enter"||k==="Space")Rush.press(rush,1);
    if(k==="ArrowRight")Rush.press(rush,rush.lanes.length-1);
    return;
  }
  if(mode==="cooking"&&!suspended){
    if(k==="KeyH")focusChef();
    if(k==="Space"||k==="Enter")act(0);
    if(k.startsWith("Digit"))act(Number(k.slice(-1))-1);
    if(k==="ArrowLeft")act(0);
    if(k==="ArrowRight")act(m.family===6?1:2);
    if(k==="ArrowDown")act(1);
    return;
  }
  if(k==="Space"||k==="Enter")activate(mainControl());
  else if(k==="ArrowLeft")direction(-1,0);
  else if(k==="ArrowRight")direction(1,0);
  else if(k==="ArrowUp")direction(0,-1);
  else if(k==="ArrowDown")direction(0,1);
  else if(k.startsWith("Digit")){
    const n=Number(k.slice(-1))-1;
    if(mode==="service")activate(hits.find(h=>h.id==="seat"+n));
    if(mode==="dispatch")activate(hits.find(h=>h.id==="choice"+n));
    if(mode==="cup")activate(hits.find(h=>h.id==="ticket"+n));
  }
}
for(const event of ["keydown","keyup"])window.addEventListener(event,e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!["Escape","Space","Enter","Digit1","Digit2","Digit3","KeyG","KeyM","KeyQ","KeyC","KeyL","KeyR","KeyJ","KeyH","ArrowLeft","ArrowRight","ArrowDown","ArrowUp"].includes(e.code))return;
  e.preventDefault();if(!e.repeat)keyEvent(e.code,event==="keydown");
});
let previousPad=new Map(),padAvailable=true;
function gamepad(){
  if(!padAvailable||!navigator.getGamepads)return;
  let pad;
  try{pad=Array.from(navigator.getGamepads()).find(Boolean)}catch{padAvailable=false;return}
  const states=new Map(),cook=mode==="cooking"&&!suspended;
  const map={0:cook&&[5,6,7].includes(m.family)?"Digit2":"Enter",1:cook?"Digit3":"Escape",2:"Digit1",3:"KeyQ",5:"KeyH",9:"KeyG",12:"ArrowUp",13:"ArrowDown",14:"ArrowLeft",15:"ArrowRight"};
  if(mode==='rush'&&rush.active&&!suspended)Object.assign(map,{0:'Digit2',1:'Digit3',4:'KeyJ'});
  if(pad){
    for(const [i,k] of Object.entries(map))if(pad.buttons[i]?.pressed)states.set(i,k);
    for(const [i,n] of [pad.axes[0],pad.axes[1]].entries())if(abs(n)>.61){
      const j=i?(n<0?"12":"13"):(n<0?"14":"15");states.set(j,map[j]);
    }
  }
  for(const [i,k] of previousPad)if(!states.has(i))keyEvent(k,false);
  for(const [i,k] of states)if(!previousPad.has(i))keyEvent(k,true);
  previousPad=states;
}
function tipPaint(){
  if(statusTime>0){badge(notes,640,566,540,gold,23)}
}

// Three independent pans. Nothing is committed until the last order lands.
let rush,drill=false,roundSeed=0,useHouse=false;
function callRush(tour){
  drill=tour;
  const seed=tour?++roundSeed:s.day+s.night.seats.filter(g=>g.done).length;
  const orders=tour?[0,5,4].map((id,i)=>{
    const family=(i*2+seed-1)%8;
    return {id,family,level:(seed+i)%10};
  }):s.night.seats.filter(g=>!g.done).slice(0,3);
  const p=s.pier,n=s.night;
  rush=Rush.make(orders,seed,tour?{}:{
    charged:n.charged||n.repairs,outage:n.outage,
    helpers:1+Number(p.tier>=2)+Number(p.studio[2]>=2),
    studio:p.studio[1],pace:s.recruits[1]?.89:1,focus:s.recruits[5]?2:1
  });
  change("rush");
}
function finishSeason(){
  if(s.night.result?.end)globalThis.RoarWorld?.earn({chapter:1+Pier.season(s)});
}
function rushTick(dt){
  const o=rush;
  Rush.step(o,dt);
  for(const e of o.events.splice(0)){
    const x=640+(e.lane-(o.lanes.length-1)/2)*405;
    if(e.n>=57){
      actionSound(o.lanes[e.lane].f,true);shower(x,390,21);
      if(e.combo>1)fx(510+e.combo*45,680+e.combo*45,.25,"triangle",.08);
    }else fx(e.n<0?144:380,e.n<0?1100:100,.27,"triangle",.16);
  }
  if(!o.completed)return;
  if(!drill){
    s.night.outage=false;
    for(const i of o.orders){
      const q=o.lanes[i],g=q.g;
      q.review=Pier.receipt(s,g,Rules.reward(s,g,g.level,-1,Rush.grade(q)),-1,false,true);
    }
    s.pier.peak=max(o.peak,s.pier.peak);
    s.pier.lastRush=o.peak;
    finishSeason();save();
  }
  change("rushResult");
  if(o.peak){chime();shower(640,256,54)}
}
const rushName="HOT LINE|多灶挑战|同時調理";
// Draw one electrical arc as a hot core wrapped in cyan corona and secondary forks.
function rushShortCircuit(x,y,span,phase){
  const beat=reduced?0:floor(now*12);
  c.save();c.translate(x,y);c.scale(span,1);
  const points=[];
  for(let i=0;i<=16;i++){
    const p=i/16,r=sin(p*PI);
    points.push([p*138,18*sin(beat*1.51+i*1.9+phase)*r-28*r+11*cos(i*14.37+phase)]);
  }
  const line=(start,end,color,width)=>{
    c.beginPath();c.moveTo(...points[start]);
    for(let i=start+1;i<=end;i++)c.lineTo(...points[i]);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  };
  line(0,16,"#0788ff60",17);line(0,16,"#00d4ffca",7);line(0,16,"#efffff",2.5);
  const [u,v]=points[8];
  path([u,v,u-6,v-19,u+4,v-16,u-1,v-33,u+13,v-53]);finish("","#5bffff",2);
  for(const i of [0,9,16]){
    const [a,b]=points[i];spark(a,b,5,white);
    glow(a,b,i===9?24:39,"#00dcffac");
  }
  c.restore();
}
function rushDial(x,y,q,o,perfect,hot){
  const w=310,p=Rush.target(q),zone=x+w*(p-o.width),width=w*o.width*2;
  const px=x+w*clamp(q.progress,0,1),tone=q.light?sky:q.fire?scarlet:mint;
  rect(x-9,y-8,w+18,53,"#4a2636",ink,4,16);
  rect(x-5,y-4,w+10,45,"#160f26","#c27a4c",2,14);
  c.save();c.beginPath();c.roundRect(x,y,w,37,10);c.clip();
  rect(x,y,w,37,gradient(y,37,"#170d2c","#4a2c43","#150d24"));
  if(q.progress>0)rect(x,y,px-x,37,gradient(y,37,"#ffdf6155","#ff6b2b87"),"",0,0);
  rect(zone,y,width,37,gradient(y,37,"#b5ffdf","#2af4bb","#16a281"),"",0,3);
  for(let i=0;i<30;i++){
    const pos=x+i*w/30;
    dash(pos,y+37,pos,y+(i%5===0?26:31),"#fff5ce97",1.7);
  }
  dash(zone+width*.5,y+3,zone+width*.5,y+34,white,3);
  if(hot){
    rect(x,y,w,37,q.light?"#072c64d5":"#831321c7","",0,0);
    for(let i=-1;i<13;i++){
      const u=x+i*28+(reduced?0:(now*40)%28);
      dash(u,y,u-20,y+37,q.light?"#35cbff77":"#ff885979",8);
    }
  }
  c.restore();
  if(hot||perfect||q.progress>.84)glow(px,y+17,39,perfect&&!hot?"#c8f9a2a6":"#ff433a92");
  rect(px-6,y-6,12,49,hot?tone:gold,ink,3,6);
  dash(px-1,y+3,px-1,y+34,white,2);
  if(q.rest>0&&o.active&&!hot){
    const fraction=clamp(q.rest/(q.stage?.42+.11*q.i:.33+.72*q.i),0,1);
    rect(x,y,w,37,"#1008206b","",0,10);
    rect(x+4,y+31,301*fraction,4,cream,"",0,2);
  }
}
function rushPlate(q,x,live){
  const t0=reduced?0:now;
  const kick=live&&!reduced&&q.flash>0&&!q.done?sin(PI*clamp(q.flash/.56,0,1)):0;
  const lift=kick*(q.tint?1:.44),f=q.f;
  c.save();c.translate(x,262+sin(t0*2+q.i)*2);
  if(live&&!q.done&&f!==4)oval(0,f===3?61:72,96,13,"#15091dcc");
  if(q.done||!live){
    if(q.done)serviceSparkles(0,0,102,70,7,q.i*4);
    dish(f,q.g.level,0,0,184);
  }else if(f===0){
    foodArt("galley",0,-3,25,197);
    steam(-8,1,99);
    if(q.stage===q.steps-1){
      foodArt("galley",1,34,-34-lift*18,157);
    }else{
      const phase=2*PI*q.progress+.5;
      foodArt("umami",0,43+38*cos(phase),-30+11*sin(phase)-lift*27,119);
    }
  }else if(f===1){
    foodArt("pantry",6,0,62,211,59);
    const n=min(5,1+round(q.stage*4/(q.steps-1)));
    for(let i=0;i<=n;i++){
      const falling=i===n?lift:0;
      c.save();c.translate(3*sin(i*2.1),47-i*21-falling*22);c.scale(1,.59);
      foodArt("pantry",i,0,0,i===1?177:161);
      c.restore();
    }
    if(n<5){
      const h=-66+5*sin(t0*3),dx=reduced?0:30*sin(t0*3.63);
      foodArt("pantry",9,dx+39,h+9,155,55);
      c.save();c.translate(dx,h-4);c.scale(1,.6);foodArt("pantry",n+1,0,0,140);c.restore();
    }
  }else if(f===2){
    c.save();c.translate(4,-12*lift);c.rotate(-.08-.23*lift);
    foodArt("pantry",8,3,28,234,145);
    foodArt("pantry",10,-20,15-61*lift,136,71);
    if(lift>0){
      for(let j=0;j<5;j++){
        c.save();c.translate(-50+17*j+8*sin(j*3+lift),26-lift*(71+21*cos(j*.87)));
        c.rotate(lift*2.7+j);foodArt("pantry",j%2?7:11,0,0,32,37);c.restore();
      }
    }
    steam(-13,4-73*lift,104);c.restore();
  }else if(f===3){
    foodArt("pantry",15,-35,20,175,114);
    foodArt("pantry",13,0,27,208,83);
    const at=-77+154*q.progress;
    if(lift>.1)foodArt("umami",14,at+19,10,125*lift);
    c.save();c.translate(at,-39+37*lift);c.rotate(.15-.39*lift);
    foodArt("pantry",14,0,0,93,119);
    spark(0,47,6+4*lift);c.restore();
  }else if(f===4){
    dish(f,q.g.level,2,-2,171);
    if(lift)foodArt("umami",13,7,-12,210*lift);
    for(let j=0;j<3;j++){
      const arc=sin(q.progress*PI+j*2.11);
      c.save();c.translate(47+15*j,-6-46*arc-27*lift);c.rotate(arc);
      foodArt("galley",[5,6,7][j],0,0,46);
      c.restore();
    }
  }else if(f===5){
    flames(0,87,1.13+.49*lift,109);
    for(let j=-1;j<=1;j++){
      c.save();c.translate(62*j,-36*lift+4*sin(t0*3+j));c.rotate(j*.21);
      c.scale(1-.45*sin(PI*lift),1);
      foodArt("galley",j+1<q.stage?9:8,0,3,71,164);c.restore();
    }
    if(q.stage===q.steps-1)foodArt("umami",12,63,6,119);
  }else if(f===6){
    foodArt("galley",11,10,12,257,164);
    c.save();c.translate(-30,46-85*lift);c.rotate(-.12+.29*lift);
    foodArt("galley",10,0,0,126);
    steam(0,-13,65);c.restore();
  }else if(f===7){
    foodArt("galley",12,-6,26,207);
    steam(-12,7,100);
    const y=2-48*q.progress-40*lift,dx=-34+20*sin(6*q.progress);
    foodArt("galley",15,dx+49,y+29,174);
    foodArt("galley",q.stage>1?14:13,dx,y,70);
    if(lift)foodArt("umami",12,dx-12,y+5,85*lift);
  }
  c.restore();
}
function rushLane(q,o,live){
  const g=q.g,x=640+(q.i-(o.lanes.length-1)*.5)*405,signal=Rush.signal(q);
  const hot=q.fire||q.light,done=q.done,grade=Rush.grade(q),perfect=!hot&&q.rest<=0&&abs(q.progress-Rush.target(q))<o.width;
  const tone=q.light?sky:q.fire?scarlet:done?grade>=57?mint:cream:perfect?mint:gold;
  const b="lane"+q.i,key=String(q.i+1),touched=held===b,aimed=live&&(hover===b||focusID===b);
  const ping=hot||perfect||q.flash>0,entry=reduced?0:42*(1-clamp((age-.045*q.i)*4.9,0,1))**3;
  c.save();c.translate(0,mode==="rushResult"?0:entry);
  if(hot||perfect)glow(x,326,235,q.light?"#3aceff96":q.fire?"#ff4737b8":"#00ffb566");
  serviceRail(x-191,100,382,464,aimed?white:tone);
  dishScene(q.f,x-177,115,354,245);
  c.save();c.beginPath();c.roundRect(x-177,115,354,245,8);c.clip();
  if(!done&&hot){
    rect(x-177,115,354,245,q.light?"#123eff70":"#ee2f304e");
    if(q.fire)flames(x,365,2.27,171);
  }
  const guestX=x-110,guestY=217;
  glow(guestX,guestY,88,"#12051fdb");
  oval(guestX,guestY,55,55,gradient(guestY-60,120,"#702938","#e35529"),ink,5);
  c.save();c.clip();face(g.id,guestX,guestY+67,133,done?.85:.22,1,q.errors>1);c.restore();
  oval(guestX,guestY,55,55,"",cream,3);
  if(q.errors>1)strokeText("!",guestX+43,guestY-34,38,49,scarlet,ink,5);
  rushPlate(q,x+25,live);
  if(hot){
    if(q.light){
      rushShortCircuit(x-170,321,1,.5);rushShortCircuit(x+170,194,-1,2.1);
    }else{
      flames(x-126,365,2.25,86);flames(x+120,365,2.1,97);
    }
  }
  c.restore();
  cut(x-166,111,332,44,gradient(111,44,"#8c2137","#54132e"),ink,3,8,3);
  label(dishName(q.f,g.level),x,133,24,298,cream);
  if(!done&&(hot||q.flash>.08)){
    const rise=hot||reduced?0:34*(.56-q.flash);
    c.save();c.translate(x,302-rise);c.rotate(-.086);
    const col=hot?q.light?sky:gold:q.tint===2?mint:q.tint===1?white:"#ff7870";
    cut(-128,-26,256,53,ink,col,4,10,3);
    strokeText(t(hot?signal:q.mark),0,0,39,227,col,ink,3);c.restore();
  }else if(!done&&live&&q.progress>.84)strokeText("!",x+143,189,44,43,scarlet,ink,6);
  if(done){
    rect(x-175,367,350,182,gradient(367,182,white,"#f2c199"),ink,3,9);
    const earned=grade>=83?3:grade>=57?2:grade>=25?1:0;
    serviceRating(x,374,41,earned,false);
    label(heroName(g.id),x,413,25,312,ink);
    label(grade+" / 100"+(q.review?"    +"+q.review.pay+" ●":""),x,456,39,316,grade>=57?"#ab293d":"#493455");
    dash(x-136,485,x+136,485,"#c4795b",2);
    label(q.review?.event||(grade>=57?bites[g.id]:"TOO HOT!|过火啦！|焼きすぎ！"),x,516,21,308,ink);
  }else{
    const steps=q.steps,gap=5,w=(307-(steps-1)*gap)/steps;
    for(let j=0;j<steps;j++){
      const u=x-154+j*(w+gap);
      rect(u,370,w,9,j<q.stage?gold:j===q.stage?tone:"#63435b",ink,1.5,4);
      if(j===q.stage)rect(u+2,371,w-4,7,q.progress?"#975534":"#55304a","",0,3);
      if(j===q.stage&&q.progress)rect(u+2,371,max(1,(w-4)*min(1,q.progress)),7,tone,"",0,3);
    }
    rushDial(x-155,400,q,o,perfect,hot);
    const raise=touched?3:aimed?-2:0;
    c.save();c.translate(x,497+raise);
    const color=hot?q.light?sky:"#ff6742":perfect?mint:gold;
    cut(-159,-35,318,70,gradient(-35,70,touched?white:color,touched?cream:hot?q.light?"#4eaaf8":"#f32e3f":perfect?"#38d9b1":"#ff971d"),aimed?white:ink,touched?2:6,12,4);
    dash(-141,-29,150,-29,"#fff8c1ad",2);
    cut(-142,-22,52,45,ink,ink,1,6,2);
    label(key,-116,1,30,41,white);
    label(signal,-3,1,30,155,ink);
    label(q.stage+" / "+q.steps,103,2,22,76,ink);
    if(ping&&!reduced)spark(139,-25,5+2*sin(now*9),white);
    c.restore();
    if(live&&!suspended)region(b,x-182,108,364,445,key+"   "+t(signal)+"    "+q.stage+" / "+q.steps,()=>Rush.press(o,q.i),true);
  }
  c.restore();
}
function rushScreen(){
  const o=rush,complete=mode==="rushResult",live=o.active&&!complete;
  shade(o.focus?.71:.48);
  const pace=()=>{o.active=true;focusID="";chime()};
  const exit=()=>change(drill?"title":"service");
  if(!o.active)button("back",39,21,158,57,backName,exit,violet,22);
  else if(!complete)button("pause",39,21,158,57,"Ⅱ  G",pause,violet);
  c.save();c.translate(640,50);c.rotate(-.026);
  cut(-224,-31,448,62,gradient(-31,62,"#ef3a3b","#8e1723"),ink,5,15,5);
  strokeText(t(rushName),0,1,47,351,gradient(-23,47,white,"#ffc935"),ink,6);
  for(const side of [-1,1])spark(side*183,0,9,gold);c.restore();
  badge(t("STREAK  × |连击  × |連続  × ")+(complete?o.peak:o.chain),1084,51,250,o.focus?sky:mint,24);
  for(const q of o.lanes)rushLane(q,o,live);
  if(suspended){
    shade(.74);hits=[];
    button("resume",410,266,458,84,"RESUME  ▶|继续  ▶|再開  ▶",pause,mint,35);
    button("back",453,389,374,66,"LEAVE|退出|やめる",exit,violet,28);
  }else if(complete){
    if(drill)button("retry",249,603,370,76,"AGAIN|再来一次|もう一度",()=>callRush(true),mint,33);
    button("continue",drill?659:420,603,drill?370:440,76,drill?backName:"NEXT  ▶|下一步  ▶|次へ  ▶",drill?exit:home,gold,33);
  }else if(!live){
    cut(55,590,803,100,"#21152bed",ink,4,13,4);
    strokeText(t("Tap each pan in green. Tap red or blue alarms at once!|指针到绿区点对应炉灶，红蓝警报立刻点！|緑の範囲で各鍋をタップ。赤・青の警報はすぐにタップ！"),452,620,25,754,white);
    label(drill?"1  /  2  /  3    •    TRAINING|1  /  2  /  3    •    练习模式|1  /  2  /  3    •    練習モード":"1  /  2  /  3    •    ★★   +6 ●    •    No walkouts|1  /  2  /  3    •    ★★   +6 ●    •    防止客人离店|1  /  2  /  3    •    離脱なし",452,662,22,737,mint);
    button("go",897,599,316,79,"START  ▶|开火  ▶|開始  ▶",pace,gold,34);
  }else{
    button("slow",56,601,328,75,t("H   FOCUS|H   慢动作|H   集中")+"   ×"+o.freeze,o.freeze&&!o.focus?()=>Rush.slow(o):null,sky,28);
    foodArt("umami",6,59,638,68);
    const emergency=o.lanes.find(l=>l.fire||l.light);
    const prompt=emergency?(emergency.i+1)+"  "+t(Rush.signal(emergency)):o.focus?t("SLOW MO!|时间减速！|スロー！")+"  "+o.focus.toFixed(1):t("HIT GREEN!|瞄准绿区！|緑を狙え！");
    strokeText(prompt,640,638,36,430,emergency?gold:o.focus?sky:white);
    button("assist",896,601,328,75,t("J   ASSIST|J   帮厨|J   助っ人")+"   ×"+o.helpers,o.helpers?()=>Rush.helper(o):null,mint,28);
    foodArt("umami",7,1223,638,79);
  }
}
const labName="FLAVOR LAB|创意厨房|料理ラボ";
let mix=[0,58,3],pan=0,labPage=0,shelf=0,library=0,labOrigin="title";
const finishCost=r=>[8,14,22,38,55][r.grade];
const flavorCost=r=>r.taste[2]>70?1.12:r.taste[3]<25?.91:1;
function showLab(){
  labOrigin=mode;
  if(!s.pier)Pier.restore(s);
  if(s.pier.signature){
    const r=Pier.decode(s.pier.signature);
    mix=[r.a,r.b,r.z];
  }else mix=[0,58,3];
  pan=0;labPage=0;course=-1;
  change("lab");
}
// A shared transparent produce sheet plus vector variants for each market pick.
const pantryArt=new Map();
function paintedFood(i,spice){
  const key=i+Number(spice)*100;
  if(pantryArt.has(key))return pantryArt.get(key);
  const sprite=document.createElement("canvas");
  sprite.width=sprite.height=156;
  const a=sprite.getContext("2d"),edge="#351431";
  a.translate(78,78);a.scale(1.47,1.47);a.lineJoin=a.lineCap="round";
  const tone=(hi,lo)=>{
    const g=a.createLinearGradient(0,-29,0,31);g.addColorStop(0,hi);g.addColorStop(1,lo);return g;
  };
  function inked(color,line=edge,weight=3){
    if(color){a.fillStyle=color;a.fill()}
    if(line){a.strokeStyle=line;a.lineWidth=weight;a.stroke()}
  }
  function bead(x,y,r,h,color,line=edge,lw=3,angle=0){
    a.beginPath();a.ellipse(x,y,r,h,angle,0,tau);inked(color,line,lw);
  }
  function path(line,color,border=edge,lw=3){
    const p=new Path2D(line);if(color){a.fillStyle=color;a.fill(p)}
    if(border){a.strokeStyle=border;a.lineWidth=lw;a.stroke(p)}
  }
  function atlas(id,x=0,y=0,w=99,filter="none",r=0){
    a.save();a.translate(x,y);a.rotate(r);a.filter=filter;
    a.drawImage(tile("produce",id),-w/2,-w/2,w,w);a.restore();
  }
  function dot(x,y){bead(x,y,6,3,"#fff9d8",null,0,-.6)}
  function leaf(x,y,r){
    a.save();a.translate(x,y);a.rotate(r);
    path("M0 0 Q-35 -5 -27 -28 Q-9 -35 0 0",tone("#d8ff62","#28975c"));
    path("M0 0 L-19 -20","","#286835",2);a.restore();
  }
  function berry(x,y,w,color){
    bead(x,y,w,w*.92,color);dot(x-w*.46,y-w*.37);
  }
  const red=tone("#ffa74b","#d2183d"),orange=tone("#ffe951","#ed6622"),light=tone("#fffcdb","#e49a74");
  if(spice){
    if([0,1,5,22].includes(i)){
      const img=tile("props",i===5?13:12);
      a.filter=i===1?"hue-rotate(43deg)":i===22?"hue-rotate(337deg)":"none";
      a.drawImage(img,-47,-47,94,94);
    }else{
      const color=["#bd3844",gold,"#1e2053","#cff7ff","#673023","#e29328","#cc8a5c","#abd541","#cee447","#d58746","#ffb030","#f7c16c","#fc6634","#8b4125","#ffefdb","#96382f","#8fca54","#d4562a","#e89c78","#a06544","#609840","#385342","#dc3034","#70311f","#56ddb0","#fbe1a8","#f68fa7",sky,"#ec531e","#f4fbff"][i];
      a.rotate((i%3-1)*.14);
      path("M-14 -34 L14 -34 L14 -25 Q32 -12 30 6 L29 31 Q28 39 19 39 L-20 39 Q-29 38 -29 31 L-30 7 Q-31 -16 -14 -25Z",tone("#fffbdc","#ffb284"));
      path("M-26 -4 Q-7 0 26 -6 L25 29 Q25 34 19 34 L-18 34 Q-25 34 -25 29Z",color,"",0);
      path("M-19 -43 L19 -43 L20 -31 L-20 -31Z",i>=26?gold:scarlet);
      path("M-26 3 L26 3 L27 25 L-27 25Z",cream,edge,2);
      a.fillStyle="#5b2c36";a.font="900 17px Arial";a.textAlign="center";a.fillText(i>=26?"★":String(i+1).padStart(2,"0"),0,20);
      bead(-15,-13,5,9,white,null,0,.55);
    }
  }else switch(i){
   case 1:atlas(0,0,0,94,"hue-rotate(-21deg) saturate(1.35)");break;
   case 2:atlas(0,0,0,93,"saturate(.16) brightness(1.41)",.31);break;
   case 3:atlas(0,0,-10,76,"sepia(.84) brightness(.72)");
     atlas(0,2,13,79,"sepia(.84) brightness(.72)");break;
   case 5:atlas(1,-20,9,57);atlas(1,12,-15,63);atlas(1,21,18,50);break;
   case 6:case 10:{
    a.rotate(i===6?-.26:.36);
    path("M-2 39 Q-32 28 -39 -8 Q-41 -22 -26 -29 Q-18 -42 0 -35 Q17 -41 26 -29 Q42 -26 38 -8 Q32 22 -2 39",i===6?light:tone("#beecff","#6a7cac"));
    for(const d of [-29,-15,0,15,29])path("M0 33 L"+d+" -24","",i===6?"#c7744b":"#466289",2);
    bead(0,1,23,18,cream);bead(0,-2,20,16,i===6?orange:light,"#bd7766",2);dot(-9,-9);break;
   }
   case 7:atlas(1,-1,8,77,"saturate(1.61)");atlas(2,0,-14,81);break;
   case 9:
     a.rotate(.39);
     for(let k=-2;k<=2;k++){
       path("M"+k*6+" 8 q"+k*8+" 13 "+k*7+" 28","","#50143d",10);
       path("M"+k*6+" 8 q"+k*8+" 13 "+k*7+" 28","","#fa7b9a",5);
     }
     path("M0 -45 Q30 -39 23 0 Q21 16 0 18 Q-23 17 -23 0 Q-28 -38 0 -45",tone("#fff4eb","#e55791"));dot(-8,-20);break;
   case 11:
     for(let j=0;j<19;j++){a.rotate(tau/19);path("M0 -44 L6 -21 L-6 -21Z",violet)}
     berry(0,0,30,violet);berry(0,0,23,orange);break;
   case 13:atlas(3,0,0,95,"saturate(.72) brightness(1.27)",-.31);break;
   case 14:atlas(4,0,0,91,"hue-rotate(-20deg) saturate(.83)",-.69);break;
   case 15:
     a.rotate(.37);
     for(let j=-1;j<=1;j++){
       a.translate(0,j*22);path("M-37 -7 Q-23 -18 1 -7 Q23 3 36 -7 L39 8 Q11 14 -12 7 Q-22 3 -37 10Z",red);
       path("M-33 0 Q-24 -7 5 0 Q26 7 33 0","",cream,3);a.translate(0,-j*22);
     }break;
   case 17:atlas(4,0,0,98,"sepia(.4) brightness(.75)",.32);break;
   case 18:case 19:atlas(4,-14,0,70,"saturate(.8)");atlas(4,15,4,68,i===18?"brightness(.86)":"brightness(1.25)",.3);break;
   case 21:case 53:case 54:case 55:{
    for(let row=0;row<3;row++)for(let j=-1;j<=1;j++){
      const x=j*23+4*sin(row),y=row*21-19,w=i===21?14:12;
      bead(x,y,w,i===21?w:8,[red,"#ac354c",light,orange][i===21?0:i-52],"#59203a",2,j+row);
      bead(x-4,y-3,3,2,white,null);
    }break;
   }
   case 22:atlas(5,-13,7,72);atlas(5,14,-4,69);break;
   case 23:case 45:case 49:case 50:case 51:{
    const tint=i===49?tone("#c89fef","#7b3685"):i===50?orange:i===23?tone("#fff68b","#ff6594"):red;
    if(i===51){
      path("M-21 14 Q-5 0 1 -30 L24 12","","#407a46",5);
      berry(-19,15,21,tint);berry(20,11,20,tint);
    }else berry(0,6,35,tint);
    leaf(2,-19,-.22);if(i===45||i===23)leaf(5,-22,1.93);break;
   }
   case 25:case 27:
    path("M-16 -33 L16 -33 L17 -20 Q27 -16 27 -1 L27 31 Q27 39 18 39 L-18 39 Q-27 39 -27 31 L-27 -1 Q-27 -16 -17 -20Z",tone(white,"#ffd6b2"));
    path("M-17 -40 L17 -40 L17 -29 L-17 -29Z",i===25?sky:scarlet);
    path("M-27 2 L27 2 L27 24 L-27 24Z",i===25?sky:scarlet);bead(0,13,9,9,white);break;
   case 26:case 29:case 30:
    atlas(7,0,0,99,i===26?"sepia(1) saturate(3.55)":i===29?"sepia(1) brightness(.68)":"hue-rotate(47deg) sepia(.22)",i===26?.34:-.27);break;
   case 31:atlas(9,0,0,92,"saturate(.05) brightness(1.55)");leaf(20,-13,1.52);break;
   case 33:atlas(8,-9,-5,76,"saturate(1.5)");atlas(8,13,5,76,"saturate(1.5)");break;
   case 34:for(let j=-2;j<=2;j++)leaf(sin(j)*17,19,j*.62+.71);break;
   case 35:
    for(let j=-1;j<=1;j++){a.rotate(.24);path("M"+(j*19)+" 29 q15 -13 0 -30 t0 -36","","#385831",17);path("M"+(j*19)+" 29 q15 -13 0 -30 t0 -36","","#74a344",8)}
    break;
   case 37:atlas(9,0,2,88,"hue-rotate(260deg) saturate(.64)");break;
   case 38:
    bead(0,0,37,34,light);for(let j=0;j<7;j++){a.rotate(tau/7);bead(0,-22,5,8,"#ac572e",edge,2)}break;
   case 39:
    for(let j=-1;j<=1;j++)bead(j*17,3,21,30,orange,edge,3,j*.31);
    bead(0,3,13,30,orange);leaf(0,-19,1.33);break;
   case 41:atlas(10,-15,6,58,"saturate(.26) brightness(1.5)");atlas(10,13,-6,71,"saturate(.31) brightness(1.55)");break;
   case 42:atlas(10,0,0,98,"sepia(.65) brightness(.75)",.33);break;
   case 43:atlas(10,1,4,79,"grayscale(.85) brightness(.48)",-.21);break;
   case 46:case 47:
    path("M-4 -40 Q-3 -29 -20 -19 Q-49 -3 -29 26 Q-16 42 3 36 Q24 40 35 18 Q44 -8 16 -22 Q8 -25 8 -40Z",i===46?tone("#ffd7e7","#b35291"):light);
    path("M0 -24 Q-29 5 -7 30 M6 -26 Q22 1 11 31","","#a66759",3);dot(-21,-3);break;
   case 57:atlas(15,1,4,96,"sepia(.88) brightness(.62)");break;
   case 59:atlas(15,1,4,96,"saturate(.17) brightness(1.29)");break;
   default:atlas(Pier.icon(i));
  }
  pantryArt.set(key,sprite);return sprite;
}
function produce(i,x,y,w,z=false){
  c.drawImage(paintedFood(i,z),x-w/2,y-w/2,w,w);
}

function switchPan(i){
  pan=i;labPage=floor(mix[pan]/12);
}
const parts=r=>[Pier.food[r.a],Pier.food[r.b],Pier.seasonings[r.z]].map(t).join(" + ");
const titleOf=r=>r.secret>=0?t(Pier.myth[r.secret][4]):t(Pier.food[r.a])+" "+t(menu[r.family][0]);
function fireLab(){
  const r=Pier.cook(...mix);
  active={family:r.family,id:[0,1,5,2,3,4,13,7][r.family],mix:r};
  recipe=r.level;spice=-1;
  trialOrigin="lab";training=true;
  startCooking(true);
}
function lab(){
  shade(.59);
  const r=Pier.cook(...mix),z=pan===2,names=z?Pier.seasonings:Pier.food,pages=z?3:5;
  strokeText(t(labName),215,54,48,339,gold);
  button("collection",554,22,421,62,t("COOKBOOK|私房菜谱|創作ノート")+"   ★ "+s.pier.finds.length+"/12",()=>{shelf=library=0;change("cookbook")},mint,27);
  button("back",1027,22,194,62,backName,()=>change(labOrigin),violet,25);
  paper(44,118,684,555);
  for(let i=0;i<3;i++){
    const x=67+216*i,n=mix[i],name=(i===2?Pier.seasonings:Pier.food)[n];
    rect(x,143,207,92,i===pan?gold:"#edba78",ink,4,13);
    region("pan"+i,x,143,207,92,name,()=>switchPan(i));
    produce(n,x+45,187,83,i===2);
    label(["A","B","✦"][i],x+139,168,24,94,"#9f2241");
    label(name,x+140,201,23,119,ink);
  }
  for(let j=0;j<12;j++){
    const i=labPage*12+j,x=68+floor(j%4)*162,y=261+floor(j/4)*104;
    if(!names[i])break;
    const pick=mix[pan]===i,open=Pier.unlocked(s,i,z);
    const id="food"+i,locked=t(Pier.names[z?Pier.seasonOfSpice(i):Pier.seasonOfFood(i)]);
    rect(x,y,152,95,pick?mint:!open?"#c8a9a1":hover===id||focusID===id?white:"#ffd590","#9d613a",2,13);
    produce(i,x+76,y+33,68,z);
    label(open?names[i]:locked+" • "+t(names[i]),x+76,y+76,20,139,ink);
    region(id,x,y,152,95,names[i],()=>{
      if(!open){tip(t("Unlocks in |解锁季节 |解禁 ")+locked);return}
      if(!z&&mix[1-pan]===i)mix[1-pan]=mix[pan];
      mix[pan]=i;switchPan((pan+1)%3);
      shower(991,279,12,"rice");
    });
  }
  button("prev",79,589,116,58,"‹",()=>labPage=(labPage+pages-1)%pages,violet,38);
  button("next",581,589,116,58,"›",()=>labPage=(labPage+1)%pages,violet,38);
  label(t(z?"FINISHES|调料|調味料":"INGREDIENTS|食材|食材")+"   "+(labPage+1)+" / "+pages,389,620,24,360,ink);
  paper(766,119,471,553,"#ffd998");
  c.save();c.beginPath();c.roundRect(771,124,461,543,12);c.clip();
  rays(1001,262,287,21,"#ff673633",now*.17);
  dish(r.family,r.level,996,254,224);
  produce(r.a,863,302,102);produce(r.b,1125,295,103);produce(r.z,1081,338,71,true);
  if(r.grade>2)for(let i=0;i<5;i++)spark(997+140*sin(i*5+now),268+83*cos(i*5+now),9,r.grade===4?violet:mint);
  c.restore();
  badge(t(Pier.tags[r.grade])+"    +"+finishCost(r)+" ●",1004,120,270,[cream,mint,sky,gold,scarlet][r.grade],24);
  label(titleOf(r),1000,384,29,429,"#941d37");
  ["Aroma|香|香り","Bite|口感|食感","Heat|辣|辛さ","Temp|温度|温度"].forEach((v,i)=>{
    const x=789+(i%2)*216,y=427+37*floor(i/2);
    label(v,x,y,20,66,ink,"left");
    meter(x+68,y-7,102,14,r.taste[i]/100,[mint,gold,scarlet,sky][i]);
    label(r.taste[i],x+192,y,19,37,ink);
  });
  label(r.grade===4?"Risk • Failed service loses 3 fame|冒险 • 出餐失败损失 3 名望|危険・提供失敗で評判−3":r.taste[2]>70?"Spicy • 12% faster|辛辣 • 速度 +12%|激辛・速度 +12%":r.taste[3]<25?"Cold • 9% slower|冷盘 • 速度 -9%|冷製・速度 −9%":"★ ★   Equip for one order per night|两星上架 • 每晚可配菜一次|星2で登録・毎晩1回提供",1001,513,21,432,"#85323f");
  button("cook",803,554,397,77,"COOK    •    57+   ▶|试做    •    57+   ▶|試作    •    57+   ▶",fireLab,gold,30);
}
function cookbook(){
  shade(.63);
  paper(40,72,1198,587);
  button("legend",83,40,371,72,t("SECRETS|隐藏菜品|隠し料理")+"   "+s.pier.finds.length+"/12",()=>{library=shelf=0},library?violet:gold,28);
  const own=Object.keys(s.pier.book).reverse();
  button("my",480,40,387,72,t("MY DISHES|我的创作|創作料理")+"   "+own.length+"/160",()=>{library=1;shelf=0},library?mint:violet,28);
  button("back",980,40,223,72,backName,()=>change("lab"),violet,25);
  const list=library?own.map(id=>Pier.decode(id)):Pier.myth.map(row=>Pier.cook(...row.slice(0,3))),pages=max(1,Math.ceil(list.length/6));
  if(!list.length)label("Score 57 in the lab to save a dish.|试做达到 57 分即可收藏。|試作で57点を取ると保存。",640,339,31,916,ink);
  for(const [j,r] of list.slice(shelf*6,shelf*6+6).entries()){
    const x=75+573*(j%2),y=150+132*floor(j/2),id="mix"+j;
    const lock=!Pier.unlocked(s,r.a)||!Pier.unlocked(s,r.b)||!Pier.unlocked(s,r.z,true),q=s.pier.book[r.id],sig=s.pier.signature===r.id;
    rect(x,y,554,118,sig?mint:lock?"#c8afa7":hover===id||focusID===id?white:"#ffcf84",ink,4,14);
    if(q)plate(r.family,r.level,x+66,y+56,113);else produce(r.a,x+66,y+54,98);
    label(q?titleOf(r):"???  ·  "+t(menu[r.family][0]),x+120,y+31,24,305,ink,"left");
    label(parts(r),x+120,y+65,21,406,"#621f3d","left");
    label(sig?"EQUIPPED|当前招牌|使用中":lock?"Out of season|时令未到|季節限定":library?"Equip  ▶|设为招牌  ▶|看板にする  ▶":"Mix  ▶|搭配  ▶|試作  ▶",x+120,y+95,19,358,ink,"left");
    if(q)label(q+"★",x+485,y+29,24,95,"#852443");
    if(lock)continue;
    region(id,x,y,554,118,parts(r),()=>{
      mix=[r.a,r.b,r.z];switchPan(0);
      if(library){s.pier.signature=r.id;save();chime()}
      change("lab");
    });
  }
  button("prev",90,570,118,60,"‹",()=>shelf=(shelf+pages-1)%pages,violet,40);
  button("next",1072,570,118,60,"›",()=>shelf=(shelf+1)%pages,violet,40);
  label((shelf+1)+" / "+pages,640,603,27,200,ink);
}


const bites=[
 "The bell just rang twice!|钟声响了两次！|鐘が二度鳴ったよ！",
 "A BLUE robot? You remembered!|蓝色机器人？你还记得！|青いロボット？覚えてたのか！",
 "Thinner than my finest blade.|比我最锋利的刀还薄。|僕の刃より薄い。",
 "Send a glass up to the stars!|给星星送上一杯！|星にも一杯届けて！",
 "A million volts in one bite!|一口一百万伏！|一口で百万ボルト！",
 "Now THAT’S a tidal wave!|这才是真正的巨浪！|これぞ大波だ！",
 "A flame fit for my throne.|配得上王座的火候。|王座にふさわしい炎だ。",
 "My lava just cooled down.|岩浆都平静下来了。|溶岩が落ち着いたよ。",
 "All in. On the next plate.|下一道菜，我全押。|次の皿に全てを賭ける。",
 "My wanderings end here.|我不想再流浪了。|旅はここまでだ。",
 "My core’s beating again!|核心又有心跳了！|コアがまた動いた！",
 "Eight thumbs up!|八只手一起点赞！|八本まとめて拍手だ！",
 "The bass note I was missing!|就是这个低音！|探していた低音だ！",
 "You stitched my heart up.|你缝好了我的心。|心まで縫ってくれたのね。",
 "I could float for a week.|我能飘上一个星期。|一週間は浮いていられる！",
 "That’s a knockout!|一口击倒！|一発でノックアウト！",
 "Case closed. Chef did it.|破案了，主厨的杰作。|事件解決。犯人はシェフだ。",
 "Even my sneezes taste sweet!|喷嚏都是甜的！|くしゃみまで甘い！",
 "I swear I’ll pay this time!|我保证这次会付钱！|今度こそ払うから！",
 "I’ll write a whole book on this.|我要为这锅汤写本书。|これで一冊書けそうだ。",
 "That’s the missing chorus!|找到了遗失的副歌！|なくしたサビだ！",
 "Snow, right on my tongue!|舌尖上的初雪！|舌の上に初雪が！",
 "Straight through the armor!|一口击穿铠甲！|鎧を貫いた！",
 "Even the spirits are smiling.|连灵魂都在微笑。|魂まで笑っているわ。"
];
function feast(){
  if(reduced||age<.23)return;
  const k=min(1,(age-.23)/.94),sweep=sin(PI*k);
  const f=active.family;
  if(k<1){
    const rise=1-(1-k)**2,x=164+115*rise,y=544-163*rise-13*sweep,scale=1-k**8;
    if(f===4||f===1){
      c.save();c.translate(x,y+(f===4?72:49)*scale);c.rotate(sweep*.16);
      if(f===4){
        dash(0,-22,0,-90,ink,13);dash(0,-22,0,-90,white,8);
        for(let i=0;i<4;i++)dash(-2,-44-13*i,2,-40-13*i,scarlet,4);
      }
      plate(f,recipe,0,0,(f===4?161:133)*scale);c.restore();
    }else if(f===0){
      c.save();c.translate(x-12,y+31);c.scale(-1,1);
      foodArt("galley",1,15,-1,163*scale,131*scale);c.restore();
      plate(f,recipe,185,531,181*scale);steam(197,479,100*scale);
    }else if(f===5||f===6){
      c.save();c.translate(x,y);c.rotate(f===5?.9:-.24);
      foodArt("galley",f===5?9:10,0,f===5?47:0,144*scale);
      c.restore();
    }else{
      c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(.42*sweep);
      if(f===2){
        c.rotate(-.84);c.scale(-1,1);foodArt("umami",0,53,-41,174);
        foodArt("pantry",10,14,-13,99);
      }else{
        for(const i of [-1,1]){
          c.save();c.translate(0,10*i);c.rotate(-.19-i*.046);
          poly([0,-3,-182,-7,-181,7,0,3],"#ac1c2b",ink,3);
          dash(-169,-4,-16,-1,"#ff9d4d",2);
          for(let j=0;j<3;j++)dash(-154+j*7,-5,-154+j*7,5,gold,3);
          c.restore();
          if(i===-1)foodArt(f===3?"pantry":"galley",f===3?12:14,0,0,96);
        }
      }
      c.restore();
    }
  }else if(age<1.77){
    const p=(age-1.17)/.6;
    c.save();c.globalAlpha=max(0,1-p*p);
    for(let i=0;i<14;i++)spark(301+180*sin(i*2.7)*p,354+118*cos(i*2.7)*p,7,[mint,gold,white][i%3]);
    strokeText(t(review.stars>=2?"YUM!|好吃！|うまい！":"?!"),410,315-81*p,56,194,gold,ink,7);
    c.restore();
  }
}
function weatherFX(){
  if(reduced||!["title","dispatch","service","summary","episode"].includes(mode))return;
  const season=Pier.season(s);
  c.save();
  c.globalAlpha=.75;
  for(let j=0;j<25;j++){
    const y=(j*163.4+now*(29+j%8*7))%564;
    const x=35+((j*227+32*sin(j+now*1.51)+now*14)%1240);
    if(season===1){spark(x,554-y,1+abs(5*sin(now+j*3)),gold);continue}
    c.save();c.translate(x,y);c.rotate(j+now*1.7);
    oval(0,0,season===3?3:7,3,Pier.colors[season]);c.restore();
  }
  c.restore();
}
const world=()=>globalThis.RoarWorld?.read()||{};
let episode,almanac=0;
function readEpisode(){
  episode=Festival.scene(s,world());
  if(!episode)return false;
  change("episode");
  return true;
}
function serial(){
  const o=episode;
  shade(.39);
  c.save();c.beginPath();c.rect(0,80,567,500);c.clip();
  rays(278,343,625,23,"#ffcd493a",now*.11);
  face(o.id,292,598,504,o.reply?.6:.08,min(1,age*3));
  c.restore();counter();
  if(!o.i&&!o.reply){
    c.save();c.translate(173,329);c.rotate(-.37);
    rect(-55,-16,110,32,"#f3b483",ink,4,12);rect(-18,-13,36,26,cream);c.restore();
  }
  badge(heroName(o.id),293,548,281,gold,28);
  paper(530,123,700,435);
  badge(o.title,872,127,501,scarlet,31);
  label(t("AFTER HOURS|打烊之后|閉店後")+"   /   "+dayName()+(world().cups?"   ★ "+world().cups:""),879,198,24,575,"#ad264c");
  paragraph(o.body,877,305,594,27,ink);
  if(voiceAvailable)listen(808,415,o.body);
  const width=1152/o.choices.length;
  for(const [i,line] of o.choices.entries()){
    const x=62+i*width;
    button("story"+i,x,594,width-18,77,t(line[0])+"   •   "+t(line[1]),()=>{
      if(!Festival.choose(s,i,world())){tip("Need more coins|金币不足|コイン不足");return}
      save();change("dispatch");chime();
    },i===0?gold:mint,28);
  }
  ticker();
}
function races(){
  const p=s.pier;
  browse("SEASON CUP|四季大赛|四季杯","Daily score = mean quality + 3 per perfect dish. Beat the rival for 120 coins and 10 ink.|每日得分为平均品质加每份三星菜 3 分。胜出得 120 金币和 10 墨水。|一日の平均点と星3ごとに3点。勝利で120コインとインク10。");
  for(let i=0;i<4;i++){
    const x=84+281*i,nowPlaying=Pier.season(s)===i;
    const target=Pier.target(s,i),caught=p.scores[i];
    rect(x,135,266,370,nowPlaying?Pier.colors[i]:"#ffc47e",ink,4,14);
    const center=x+133;
    label(t(Pier.names[i])+"   "+(i===0?1:Pier.dates[i-1]+1)+" – "+Pier.dates[i],center,165,25,226,ink);
    face([17,5,9,21][i],center,326,153);
    badge(t(Festival.rivals[i]),center,310,219,nowPlaying?gold:cream,22);
    label(caught+" / "+target,center,368,28,216,ink);
    meter(x+23,392,220,17,min(1,caught/target),mint);
    label(t("Wins|夺冠|優勝")+"  "+p.ribbons[i],center,449,25,214,ink);
    label(Pier.seasonings[26+i],center,481,20,217,"#8d2e38");
  }
  const goal=Pier.goal(s);
  badge(t(Pier.goals[goal])+"   "+(s.night?.contract||0)+" / "+Pier.quota[goal],530,74,222,mint,17);
  if(p.epilogues.length)button("letters",81,529,302,60,"LETTERS|深夜来信|夜の便り",()=>{almanac=p.epilogues.length-1;change("letters")},mint,25);
  label(t("BEST RUSH  × |多灶连击  × |同時調理  × ")+p.peak+"      /      "+t("Walkouts |离店 |離脱 ")+p.lost,770,560,24,683,ink);
}
function letters(){
  const list=s.pier.epilogues,[day,event,opt,id]=list[almanac];
  const story=Festival.scripts[event],line=story[4][opt];
  shade(.61);face(id,260,550,423,.28);
  paper(484,106,732,424);
  badge(story[2],847,109,529,gold,31);
  label(heroName(id)+"   /   "+day+"   •   "+t(line[0]),842,204,27,651,ink);
  paragraph(line[2],847,317,629,28,ink);
  label(line[3],842,454,26,544,"#a12941");
  button("prev",121,598,201,73,"‹",()=>almanac=(almanac+list.length-1)%list.length,violet,42);
  button("back",420,598,427,73,backName,()=>change("races"),mint,29);
  button("next",957,598,201,73,"›",()=>almanac=(almanac+1)%list.length,violet,42);
}
function trainCrew(){
 const p=s.pier;
 const powers=["+1 tip per star|每星多 1 小费|星ごとにチップ +1","Precision + timers|判定放宽，降速|判定と制限時間","Patience / assist|耐心 / 帮厨|忍耐 / お手伝い","Extra delivery|额外配送|追加の仕入れ","Exact order +1 ink|点单一致 +1 墨水|注文通りでインク +1","Extra streak pay|更多连击小费|連続ボーナス強化"];
 const upgrade=i=>{if(!Pier.improve(s,i)){tip("Need more coins|金币不足|コイン不足");return}save();chime()};
 shade(.63);paper(42,54,1195,612,"#ffe0a7");
 badge("ACADEMY|进修与扩建|育成と増築",239,59,349,scarlet,29);
 label("● "+s.coins,831,81,30,277,ink);
 button("back",1003,29,193,65,backName,()=>change("crew"),violet,25);
 for(const [i,[id]] of crew.entries()){
   const x=86+553*(i%2),y=128+127*floor(i/2),lv=p.studio[i],can=s.recruits[i]&&lv<2;
   rect(x,y,534,114,s.recruits[i]?"#ffca86":"#c49b92",ink,3,12);
   face(id,x+64,y+109,99);
   label(heroName(id)+"   "+lv+" / 2",x+128,y+36,23,226,ink,"left");
   label(powers[i],x+128,y+80,21,242,ink,"left");
   button("skill"+i,x+377,y+25,142,61,!s.recruits[i]?"HIRE|未雇用|未加入":lv<2?(48+47*lv)+" ●":"✓",can?()=>upgrade(i):null,gold,23);
 }
 label(t("SHOP  LV |店铺等级 |店舗レベル ")+p.tier+" / 3",121,571,27,212,ink,"left");
 button("build",347,535,810,71,p.tier===3?"MAX|满级|最大":t(Pier.upgrades[p.tier])+"     •    "+(145+85*p.tier)+" ●",p.tier===3?null:()=>upgrade(6),mint,25);
 label("Train hired staff up to twice. Shop benefits stack.|已雇用的店员可进修两次。店铺升级效果叠加。|仲間の訓練は2回まで。増築の効果は累積する。",640,634,21,1100,ink);
}


const scenes={title,episode:serial,letters,races,academy:trainCrew,rush:rushScreen,rushResult:rushScreen,lab,cookbook,cup:cupBoard,slots,guide,dispatch,service,prep,cooking,served,summary,ending,market,secret,ratings,book,decor,crew:team,guests,profile,diary,practice:practiceScreen};
function render(dt){
  hits=[];
  c.save();c.lineJoin="round";c.lineCap="round";
  background();weatherFX();scenes[mode]();sparks(dt);tipPaint();
  if(!reduced&&age<.18){
    const p=age/.18;
    c.globalAlpha=.4*(1-p);
    poly([W-p*W-120,0,W-p*W+89,0,W-p*W-136,H,W-p*W-286,H],cream);
  }
  c.restore();setCue();
}
function frame(ts){
  const dt=min(.085,max(0,(ts-tick)/1000));tick=ts;
  if(!document.hidden&&!globalThis.RoarWorld?.active){
    gamepad();
    if(!suspended){
      age+=dt;now+=dt;statusTime-=dt;
      let step=dt;
      while(step>0){advance(min(1/60,step));step-=1/60}
    }
    render(dt);
  }
  requestAnimationFrame(frame);
}
Promise.all([load(),loadImages()]).then(()=>{
  live=true;$("status").hidden=true;
  const preset=globalThis.ArcadeStart;
  if(!globalThis.cove&&preset){
    if([0,1,2].includes(preset.language)){lang=preset.language;setLanguage()}
    if(preset.rush)callRush(true);
    else if(preset.event)openCup();
  }

  requestAnimationFrame(frame);
}).catch(()=>{$("status").textContent=t("Reopen Midnight Diner to finish loading.|请重新打开深夜食堂。|深夜食堂を開き直してください。")});
})();
