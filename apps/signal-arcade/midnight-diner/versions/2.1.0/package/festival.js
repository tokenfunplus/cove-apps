"use strict";
// One serial per calendar year. Replies use the actual choice made a few nights earlier.
const Festival=(()=>{
 const rivals=["Cherry Cart|小樱餐车|桜屋台","Tidal Club|潮汐会馆|潮音亭","Red Maple|红枫亭|紅葉亭","North Light|北极光|北極光"];
 const cast=[0,3,2,1,4,5,18,15,6,11,12,9,7,10,8];
 const scripts=[
  [2,6,"The empty stool|最后一张凳子|空いた椅子",
    "A bruised league rival is at the back door. The cameras are still rolling outside. “Got a seat out of the light?”|受伤的联赛宿敌在后门躲着镜头。“有个暗一点的位子吗？”|負傷した宿敵が裏口に立つ。外は報道陣だ。「暗い席はあるか？」",
    [
     ["Feed them free|请他吃饭|おごる","−18 ●  /  ♥ +4","Someone left a trophy at the door. Inside it, a note says “I’ll watch your stove.”|门口的奖杯里塞着便条：下次我来替你看炉火。|扉に優勝杯がある。中に「次は火の番をする」と書いた紙。","Fire guard|防火护卫|火の番"],
     ["Listen|听他倾诉|話を聞く","♥ +2","The rival returns with a battered recipe book. Every page is addressed to you.|宿敌带来一本破旧的食谱，每页抬头都是你的名字。|宿敵は古い料理帳を持ってきた。全ての頁に君の名がある。","+9 INK|墨水 +9|インク +9"],
     ["Close the door|拒绝接待|店を閉める","+24 ●  /  ★ −2","That same face is on a new sign across the street. Cherry Cart has a sponsor.|对面的新招牌上是熟悉的面孔。小樱餐车有了赞助人。|向かいの新しい看板にあの顔が。桜屋台のスポンサーだ。","Rival +36|对手 +36|ライバル +36"]
    ],4],
  [7,18,"The tiny thief|小偷与糖罐|小さな泥棒",
    "Jelly drops a stolen jar. A hungry crowd of tiny jellies scatters. The market inspector wants a name.|果冻摔了偷来的罐子，一群饥饿的小果冻跑散了。市场巡查员追问是谁干的。|盗んだ瓶を落としたジェリー。腹をすかせた子供たちが散り、市場の監視員が名前を聞く。",
    [
     ["Take the blame|替他担责|かばう","−12 ●  /  ♥ +3","The jar comes back full of honey. The kids are wearing little aprons now.|罐子回来了，装满蜂蜜。孩子们都穿上小围裙了。|瓶には蜂蜜がいっぱい。子供たちは小さなエプロン姿だ。","Honey +5|蜂蜜 +5|蜂蜜 +5"],
     ["Tell the truth|道出真相|正直に話す","★ +4","Jelly pays off the debt washing dishes. The inspector tips the team.|果冻洗碗还清了欠款。巡查员给大家发了小费。|ジェリーは皿洗いで借金を返した。監視員がチップをくれた。","+32 ●"]
    ],10],
  [13,4,"Last ferry|末班渡轮|最終便",
    "Only one circuit survived the storm. Volt can power our sign or guide the ferry home.|风暴后只剩一路电。伏特能点亮本店招牌，或为渡轮指路。|嵐の後、残った電源は一つ。ヴォルトは看板か、渡し船の灯台を照らせる。",
    [
     ["Light the pier|点亮码头|灯台へ","♥ +4","The ferry crew salvaged a generator. The next blackout is on them.|船员打捞出发电机，下次停电交给他们了。|船員が発電機を引き上げた。次の停電は任せて。","Battery|备用电池|予備電源"],
     ["Light the sign|点亮招牌|看板へ","+58 ●","The ferry ran late. Hungry workers stop at Red Maple instead.|渡轮误点。饥饿的工人们选择了红枫亭。|船は遅れ、腹をすかせた皆は紅葉亭へ。","Rival +32|对手 +32|ライバル +32"]
    ],17],
  [20,9,"Letter under a bowl|碗底的信|丼の下の手紙",
    "Ronin left a sealed invitation. Inside is a recipe from the chef who used to own this place. Is it ours to read?|浪人留下密封的邀请函，里面是前任店主的食谱。要打开吗？|ローニンが封をした招待状を残した。中には先代のレシピ。開けてもいいのか？",
    [
     ["Return it|原封归还|返す","♥ +4","Ronin nods and takes the first watch. No one will be walking out while he is here.|浪人点头接过值班牌。这几天由他留住食客。|ローニンが頷き、店番を買って出た。彼がいる間は皆待ってくれる。","Patience +2|耐心 +2|忍耐 +2"],
     ["Break the seal|拆开信封|開ける","+12 INK|墨水 +12|インク +12","The old chef asks for a royalty. At least the secret tastes good.|前任店主上门收版权费。还好秘方很美味。|先代が使用料を取りに来た。秘伝の味は本物だった。","−26 ●"]
    ],24],
  [27,23,"The last review|最后的点评|最後の評価",
    "Rei wants the front table for a review. The old league rival has booked it for the kids.|绫想坐前排撰写点评。老对手已帮孩子们订好那个位置。|レイが一等席で記事を書きたいと言う。宿敵が子供たちのために予約した席だ。",
    [
     ["Keep the seats|保留座位|予約を守る","♥ +3","The kids made paper lanterns. Every light in the alley bears your name.|孩子们做了纸灯笼。街巷的每一盏灯都写着你的名字。|子供たちの紙提灯。路地の全ての灯りに君の名がある。","Race +38|积分 +38|得点 +38"],
     ["Seat the critic|给食评家|記者を通す","+60 ●","The paper gives the diner a full page. One empty chair sits in the photo.|报纸用整版介绍了食堂。照片里有一张空椅子。|新聞に一面の記事。写真には一つだけ空席がある。","★ +11"]
    ],30]
 ];
 const key=(s,index)=>Math.floor((s.day-1)/30)+"-"+index;
 function scene(s,world={}){
   const p=s.pier,d=Pier.day(s);
   if(s.night||s.ending>=0)return;
   const i=scripts.findIndex(row=>d===row[0]||d===row[5]);
   if(i<0)return;
   const [start,who,title,intro,options]=scripts[i],k=key(s,i),prev=p.branch[k],reply=start!==d;
   if(!reply&&prev||reply&&(!prev||prev.done))return;
   const id=prev?.id??(i===0?cast[world.injured]??who:who);
   return {k,id,i,title,reply,body:reply?options[prev.choice][2]:intro,
      choices:reply?[["Next|继续|次へ",options[prev.choice][3]]]:options};
 }
 function choose(s,j,world){
   const a=scene(s,world);
   if(!a||!a.choices[j])return false;
   const p=s.pier,k=a.k;
   const love=n=>{s.love[a.id]=Math.min(20,s.love[a.id]+n);s.goodwill++};
   const pay=n=>{s.coins=Math.max(0,s.coins+n)};
   if(!a.reply){
     if(!j&&a.i<2&&s.coins<[18,12][a.i])return false;
     p.branch[k]={choice:j,id:a.id,done:false};
     switch(a.i){
      case 0: if(!j){pay(-18);love(4)}else if(j===1)love(2);else{pay(24);s.fame=Math.max(0,s.fame-2)}break;
      case 1: if(!j){pay(-12);love(3)}else s.fame+=4;break;
      case 2: j?pay(58):love(4);break;
      case 3: if(j)s.research+=12;else love(4);break;
      case 4: j?pay(60):love(3);break;
     }
   }else{
    const b=p.branch[k];b.done=true;
    const opt=b.choice,season=Pier.season(s);
    switch(a.i){
     case 0: if(!opt)p.guard=s.day+4;else if(opt===1)s.research+=9;else p.penalty[season]+=36;break;
     case 1: if(opt)pay(32);else s.pantry[1]+=5;break;
     case 2: if(opt)p.penalty[season]+=32;else p.guard=s.day+5;break;
     case 3: if(opt)pay(-26);else p.host=s.day+4;break;
     case 4: if(opt)s.fame+=11;else p.scores[season]+=38;break;
    }
    p.epilogues.push([s.day,a.i,opt,a.id]);
    p.epilogues=p.epilogues.slice(-30);
   }
   return true;
 }
 return {scene,choose,scripts,rivals};
})();
