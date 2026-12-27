"use strict";
// Seasonal progress belongs to each restaurant. A cup remains shared between slots.
const Pier=(()=>{
 const {clamp,range,total}=Rules;
 const fn=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const dates=[8,15,23,30],names=["Spring|春|春","Summer|夏|夏","Autumn|秋|秋","Winter|冬|冬"];
 const day=s=>(s.day-1)%30+1;
 const season=s=>dates.findIndex(n=>day(s)<=n);
 const colors=["#ff95b1","#49e3e8","#ff9354","#a5cfff"];
 const target=(s,q)=>[403,419,522,494][q]+Math.min(86,Math.floor((s.day-1)/30)*12)+s.pier.penalty[q];
 const newFile=()=>({
   branch:{},contracts:0,penalty:[0,0,0,0],epilogues:[],scores:[0,0,0,0],outcomes:[0,0,0,0],ribbons:[0,0,0,0],tier:0,
   studio:[0,0,0,0,0,0],signature:null,book:{},finds:[],peak:0,reputation:0,lastRush:0,shift:0,
   seasonal:[],races:0,lost:0
 });
 function restore(s){
   s.pier=Object.assign(newFile(),s.pier||{});
   return s.pier;
 }
 const list=str=>str.split(";");
 // Pair two of sixty ingredients and one of thirty finishes. Icon groups are ingredient families.
 const food=list("Salmon|三文鱼|サーモン;Tuna|金枪鱼|マグロ;Cod|鳕鱼|タラ;Eel|鳗鱼|ウナギ;Shrimp|鲜虾|エビ;Krill|磷虾|オキアミ;Scallop|扇贝|ホタテ;Lobster|龙虾|ロブスター;Crab|螃蟹|カニ;Squid|墨鱼|イカ;Oyster|生蚝|カキ;Sea urchin|海胆|ウニ;Beef|牛排|牛肉;Pork|猪排|豚肉;Lamb|羊排|ラム;Bacon|培根|ベーコン;Chicken|鸡腿|鶏肉;Duck|鸭肉|鴨肉;Pheasant|野鸡|キジ;Quail|鹌鹑|ウズラ;Egg|鸡蛋|卵;Roe|鱼子|いくら;Quail egg|鹌鹑蛋|ウズラ卵;Peach|桃子|モモ;Cheese|芝士|チーズ;Milk|牛奶|ミルク;Butter|黄油|バター;Cream|奶油|生クリーム;Tofu|豆腐|豆腐;Tempeh|豆豉|テンペ;Seitan|面筋|生麩;Radish|白萝卜|大根;Leek|葱|ネギ;Chives|韭菜|ニラ;Basil|罗勒|バジル;Kelp|海带|昆布;Carrot|胡萝卜|ニンジン;Yam|山药|山芋;Lotus root|莲藕|レンコン;Pumpkin|南瓜|カボチャ;Shiitake|香菇|椎茸;Enoki|金针菇|エノキ;Matsutake|松茸|松茸;Truffle|松露|トリュフ;Pepper|甜椒|パプリカ;Tomato|番茄|トマト;Onion|洋葱|タマネギ;Garlic|大蒜|ニンニク;Strawberry|草莓|イチゴ;Plum|青梅|ウメ;Yuzu|柚子|柚子;Cherry|樱桃|サクランボ;Rice|白米|米;Red bean|红豆|あずき;Brown rice|糙米|玄米;Millet|小米|キビ;Flour|面粉|小麦粉;Buckwheat|荞麦|そば粉;Noodles|面条|麺;Udon|乌冬|うどん");
 const seasonings=list("Chili oil|辣油|ラー油;Lightning chili|雷电辣椒|雷唐辛子;Black ink|深海墨汁|イカスミ;Sea salt|海盐|海塩;Soy|酱油|醤油;Honey|蜂蜜|ハチミツ;Miso|味噌|みそ;Lime|青柠|ライム;Yuzu pepper|柚子胡椒|柚子胡椒;Sesame|芝麻|ゴマ;Curry|咖喱粉|カレー;Ginger|生姜|生姜;Saffron|藏红花|サフラン;Cinnamon|肉桂|シナモン;Sugar|白糖|砂糖;Ponzu|柚醋|ポン酢;Wasabi|芥末|わさび;Five spice|五香粉|五香粉;Bonito|木鱼花|かつお節;Fish sauce|鱼露|魚醤;Matcha|抹茶|抹茶;Nori|紫菜|海苔;Chili flakes|七味粉|七味;Cocoa|可可粉|ココア;Mint|薄荷|ミント;Vanilla|香草|バニラ;Sakura salt|樱花盐|桜塩;Sea foam|海泡|海泡;Maple|枫糖|メープル;Snow sugar|雪糖|雪砂糖");
 const myth=[
  [0,58,26,0,"Blossom broth|落樱鱼汤面|花吹雪ラーメン"],
  [9,58,1,0,"Thunder ink ramen|雷暴黑潮拉面|雷鳴イカスミ麺"],
  [12,24,10,1,"Golden crown|金冠堡|黄金王冠バーガー"],
  [4,52,27,2,"High tide wok|潮汐虾饭|満潮炒飯"],
  [1,21,16,3,"Twin moons|双月寿司|双月寿司"],
  [48,50,24,4,"Ruby aurora|绯红极光|紅のオーロラ"],
  [14,42,28,5,"Maple smoke|秋枫烤串|紅葉の串"],
  [53,56,29,6,"First snowfall|初雪鲷鱼烧|初雪たい焼き"],
  [8,28,6,7,"King crab cauldron|蟹王锅|王蟹鍋"],
  [3,25,23,4,"Abyss shake|深渊奶昔|奈落シェイク"],
  [10,48,2,3,"Poison pearl|剧毒珍珠|毒真珠"],
  [15,53,19,6,"Cursed taiyaki|诅咒鲷鱼烧|呪いのたい焼き"]
 ];
 const tags=["House|家常|定番","Rare|稀有|レア","Epic|史诗|極上","Legend|传说|伝説","Cursed|黑暗|闇"];
 const seasonOfFood=i=>[23,3,42,8].indexOf(i);
 const seasonOfSpice=i=>i<26?-1:i-26;
 const icon=i=>i>=58?15:Math.floor(i/4);
 const unlocked=(s,i,z)=>{const n=z?seasonOfSpice(i):seasonOfFood(i);return n===-1||s.pier.seasonal.includes(n)||season(s)===n};
 function cook(a,b,z){
   if(a===b||![a,b,z].every(Number.isInteger)||!food[a]||!food[b]||!seasonings[z])return null;
   if(a>b)[a,b]=[b,a];
   const id=[a,b,z].join("-"),secret=myth.findIndex(r=>r[0]===a&&r[1]===b&&r[2]===z);
   const family=secret>=0?myth[secret][3]:b>=58?0:b>=56?6:a<=11&&b===52?3:a<12?7:a<20?z%2?5:1:b>=48&&b<=51?4:b>=52?2:(a+b+z)%8;
   const spice=[0,1,8,10,16,17,22].includes(z)?80+(a+b)%21:(a*3+b+z)%29;
   const taste=[27+(a*3+b*7+z*5)%74,19+(a*2+b*5+z*3)%82,spice,[3,4].includes(family)?6+z%16:59+(a+b)%42];
   const grade=secret>=9?4:secret>=0?3:taste[0]+taste[1]>168?2:icon(a)!==icon(b)&&z%3===a%3?1:0;
   const level=secret>=0?9:(a*7+b+z*13)%10;
   return {id,a,b,z,secret,family,taste,grade,level};
 }
 function publish(s,recipe,quality){
   const p=s.pier,r=cook(recipe.a,recipe.b,recipe.z);
   if(!r||!unlocked(s,r.a)||!unlocked(s,r.b)||!unlocked(s,r.z,true)||!Number.isFinite(quality))return false;
   const q=clamp(Math.round(quality),0,100);
   if(q<57)return false;
   const prev=p.book[r.id]||0;
   if(!prev&&Object.keys(p.book).length>=160){
     const removable=Object.keys(p.book).find(id=>id!==p.signature&&!p.finds.includes(id));
     if(removable)delete p.book[removable];
   }
   p.book[r.id]=Math.max(q,prev);
   if(!prev&&r.secret>=0&&!p.finds.includes(r.id)){
     p.finds.push(r.id);s.research+=4;
   }
   p.signature=r.id;
   return true;
 }
 const decode=id=>id?cook(...id.split("-").map(Number)):null;
 function enter(s){
   const p=s.pier||restore(s);
   if(!p.seasonal.includes(season(s)))p.seasonal.push(season(s));
   if(!s.night||s.night.pier)return;
   const n=s.night;
   if(p.guard>=s.day)n.repairs=true;
   n.pier=true;n.critics=0;
   n.quality=n.reviews*30;n.perfect=0;n.lost=0;
   n.goal=goal(s);n.contract=0;
   for(const g of n.seats){
     g.patience+=(p.host>=s.day?2:0)+(p.studio[2]>0?1:0)+(p.tier>=1?1:0);
     if(g.id===5)g.patience=Math.min(g.patience,1);
     if(g.id===9)g.patience=Math.min(g.patience,2);
     if(g.id===18)g.steals=1;
   }
 }
 // Once a day, a successful signature may be served to one customer.
 function house(s){
   const p=s.pier, r=decode(p.signature);
   return r&&p.book[r.id]&&s.day!==p.shift?r:null;
 }
 const goals=[
   "2 precise orders|完成 2 次精准点单|注文通りに2皿",
   "Serve a signature|招牌配菜 1 次|看板料理を1皿",
   "3 good rush plates|多灶做出 3 份两星|同時調理で星2を3皿",
   "2 perfect dishes|做出 2 份三星|星3を2皿",
   "2 matching spices|匹配 2 次调料|おすすめ調味料2回",
   "Serve a happy VIP|满足神秘贵客|VIPに星2",
   "2 cheerful solos|单灶及时上菜 2 次|早く単品を2皿"
 ];
 const quota=[2,1,3,2,2,1,2];
 const goal=s=>s.day%6===0?5:[0,1,2,3,4,6][(s.day-1+Math.floor((s.day-1)/6))%6];
 const traits=[
  "Chili gives me a secret spice!|加辣有秘料回礼！|辛くすれば秘伝の味をあげる！",
  "I brought a toy for a perfect plate.|三星送你玩具。|星3ならおもちゃをあげる！",
  "Extra ink for a perfect cut.|完美切片多给墨水。|完璧な包丁さばきにインクを。",
  "Cold soda calms the crowd.|冷饮让大家更耐心。|冷たい一杯で皆をなだめる。",
  "Hurry or the lights go out!|慢了会停电！|急がないと停電だ！",
  "A triple order. Serve me first!|三份炒饭，赶快！|大盛り3人前。急いで！",
  "Fire and honey. No shortcuts.|加蜂蜜，别偷懒。|蜂蜜を忘れずに。",
  "One hot pot and I’ll fix the stove.|吃完锅我就修灶。|鍋一つでかまどを直すよ。",
  "A three-star meal doubles my bet.|三星双倍赏金。|星3で賭け金が倍だ。",
  "Too loud. I leave after two turns.|怕吵，两轮后离店。|騒がしい。二皿待ったら帰る。",
  "Fix my order to charge the kitchen.|点单全对给厨房充电。|注文通りなら厨房を充電。",
  "I trade rare ink for fresh sushi.|鲜寿司换稀有墨水。|新鮮な寿司にインクを。",
  "A cold drink starts a party.|冷饮开派对！|冷たい一杯でパーティーだ！",
  "A warm bowl helps friends wait.|热锅安抚其他客人。|鍋でみんなを待たせよう。",
  "Give me a streak and I’ll pay more.|连击有赏。|連続成功で上乗せ。",
  "Three stars win a little fame.|三星增加名望。|星3で評判を上げよう。",
  "No surprises on my plate, please.|我只吃点的面。|頼んだ麺をそのままで。",
  "Dessert for the kids next door!|甜点送给隔壁孩子！|隣の子供におやつを！",
  "Wait too long and I steal a spice.|等久了我会偷调料。|待つと調味料を盗むよ。",
  "Perfect soup, perfect pepper.|三星汤锅换辣椒。|星3の鍋に唐辛子。",
  "I tip for a three-plate streak.|三连击有额外小费。|3連続成功でチップ。",
  "Cold weather, warm hearts.|雪夜给大家送温暖。|雪の夜に温もりを。",
  "I tip for the exact skewers.|按我点的烤串有奖。|注文通りの串にチップ。",
  "An anonymous critic. Aim for ★★★.|神秘食评人，争取三星。|覆面審査員。星3を狙え。"
 ];
 function receipt(s,g,r,spice,custom=false,batch=false){
   const p=s.pier,n=s.night,tag=[];
   const pending=n.seats.filter(f=>!f.done).slice(0,3);
   let tip=0,ink=0;
   const perk=(line)=>tag.push(line);
   const wait=(time)=>pending.forEach(o=>o.patience+=time);
   const gift=(i)=>{s.pantry[i]++;perk(["+1 Chili|辣椒 +1|唐辛子 +1","+1 Honey|蜂蜜 +1|蜂蜜 +1","+1 Tuna|蓝鳍鱼 +1|マグロ +1","+1 Stardust|星尘 +1|星の砂 +1"][i])};
   const okay=r.stars>=2,top=r.stars===3;
   if(okay)switch(g.id){
    case 0:if(spice===0)gift(3);break;
    case 1:if(top){tip+=16;perk("Toy!|玩具！|おもちゃ！")}break;
    case 2:if(top)ink+=3;break;
    case 3:case 13:wait(1);perk("Patience +1|耐心 +1|忍耐 +1");break;
    case 4:gift(1);break;
    case 5:if(g.patience>0||batch)tip+=21;break;
    case 6:if(spice===1)tip+=15;break;
    case 7:n.repairs=1;perk("Stove fixed|炉灶修复|修理完了");break;
    case 8:if(top)tip+=r.pay;break;
    case 9:if(g.patience>0)ink+=3;break;
    case 10:if(r.match)n.charged=1;break;
    case 11:ink+=3;break;
    case 12:tip+=3*pending.length;break;
    case 14:tip+=2*s.combo;break;
    case 15:if(top)s.fame+=3;break;
    case 16:if(r.match)ink+=2;break;
    case 17:s.goodwill+=1;break;
    case 18:gift(2);break;
    case 19:if(top)gift(0);break;
    case 20:if(s.combo>=3)tip+=15;break;
    case 21:if(season(s)===3)wait(2);break;
    case 22:if(r.match)tip+=17;break;
    case 23:s.fame=Math.max(0,s.fame+(top?5:-1));break;
   }
   if(g.hidden||g.id===23){n.critics++;if(top)n.perfect+=2}
   if(!batch){
    for(const other of pending){
      if(other.patience>0)continue;
      if(other.id===18&&other.steals){
       const i=s.pantry.findIndex(n=>n>0);
       if(i>=0){other.steals=0;s.pantry[i]--;perk("Jelly stole a spice!|果冻偷了调料！|ジェリーが調味料を盗んだ！")}
      }
      if(other.id===4&&!n.repairs&&!n.charged){n.outage=true;perk("Blackout!|停电！|停電！")}
      if(other.id===9||other.lastCall){
       other.done=true;other.left=true;n.lost++;p.lost++;s.fame=Math.max(0,s.fame-1);
       perk("Walkout!|客人离店！|客が帰った！");
      }else other.lastCall=true;
    }
   }
   const signature=custom&&house(s);
   if(okay&&[r.match,signature,batch,top,r.seasoning,g.hidden,!batch&&g.patience>0][n.goal])n.contract++;
   if(signature){
    p.shift=s.day;
    const sig=decode(p.signature);
    const extra=[8,14,22,38,55][sig.grade];
    if(okay){tip+=extra;ink+=sig.grade;perk("Signature!|招牌菜！|看板料理！")}
    else if(sig.grade===4)s.fame=Math.max(0,s.fame-3);
   }
   if(okay){
    if(batch)tip+=6;
    tip+=p.studio[0]*r.stars+p.studio[5]*Math.min(s.combo,5);
    if(p.tier>=3)tip+=2;
    if(r.match&&p.studio[4])ink+=p.studio[4];
   }
   if(!okay&&g.id===23)s.fame=Math.max(0,s.fame-2);
   if(!r.match&&g.id===16)tip-=Math.min(8,r.pay);
   s.research+=ink;r.xp+=ink;
   s.coins+=tip;r.pay+=tip;r.tips+=tip;n.earned+=tip;
   r.event=tag[0];r.events=tag;
   n.quality+=r.points;n.perfect+=Number(top);
   if(n.seats.every(x=>x.done))cashOut(s);
   return r;
 }
 function cashOut(s){
   const n=s.night,p=s.pier,q=season(s);
   if(!n||n.result)return;
   const earned=Math.round(n.quality/Math.max(1,n.total))+n.perfect*3;
   const bonus=n.contract>=quota[n.goal];
   if(bonus){s.coins+=22;n.earned+=22;s.research+=3;p.contracts++}
   p.scores[q]+=earned;p.reputation+=earned;
   const end=day(s)===dates[q];
   const threshold=target(s,q);
   p.races++;
   const victory=p.scores[q]>=threshold;
   if(end){
    if(victory){p.outcomes[q]=1;p.ribbons[q]++;s.coins+=120;s.research+=10}
    else p.outcomes[q]=-1;
   }
   n.result={earned,bonus,end,victory,final:p.scores[q],target:threshold};
 }
 function preflight(s){
   const p=s.pier;
   if(s.day>1&&day(s)===1){p.scores.fill(0);p.outcomes.fill(0);p.penalty.fill(0)}
   if(p.studio[3])s.pantry[(s.day+1)%4]+=p.studio[3];
 }
 const upgrades=["Garden • guests wait longer|庭院 · 耐心 +1|庭園・忍耐 +1","Twin stove • two assists|双灶 · 额外助手|双かまど・お手伝い追加","Terrace • +2 per good dish|露台 · 好菜 +2|テラス・良い皿に +2"];
 function improve(s,id){
   const p=s.pier,building=id===6,level=building?p.tier:p.studio[id];
   if(!Number.isInteger(id)||id<0||id>6||!building&&!s.recruits[id]||level>= (building?3:2))return false;
   const cost=(building?145:48)+level*(building?85:47);
   if(s.coins<cost)return false;
   s.coins-=cost;
   if(building)p.tier++;else p.studio[id]++;
   return true;
 }
 return {goal,goals,quota,target,day,season,names,dates,colors,restore,food,seasonings,seasonOfFood,seasonOfSpice,icon,unlocked,cook,decode,publish,myth,tags,traits,house,enter,receipt,preflight,cashOut,improve,upgrades};
})();
