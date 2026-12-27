"use strict";
const League = (() => {
  // Atlas, color, mass, launch speed, grit, special name and effect.
  const fighters = [
    ['Kumo|云丸|クモ','kumo','#ff4c28',1.12,1,106,'Red moon|红月陨石|紅月隕石','Dive into a fiery crater|砸出烈焰冲击波|炎の衝撃波で吹き飛ばす','origin-kumo'],
    ['Nova|诺瓦|ノヴァ','nova','#3cefff',.92,1.07,96,'Permafrost|冰封全场|氷結','Freeze rivals and glide farther|冻结对手，在冰面加速|敵を凍らせ氷上で加速','origin-nova'],
    ['Razor|镰锋|レイザー','razor','#94ff31',.83,1.19,89,'Crosscut|穿心斩|貫通斬り','Pierce everything at warp speed|高速贯穿障碍和敌人|高速ですべてを貫く','origin-razor'],
    ['Bunker|铁堡|バンカー','bunker','#ffbc1c',1.55,.9,130,'Iron lung|钢铁要塞|鉄の砦','Grow huge and gain armor|巨大化并获得护盾|巨大化してシールド獲得','origin-bunker'],
    ['Volt|伏特|ボルト','volt','#fff859',.91,1.12,96,'Chain arc|连环闪电|連鎖雷撃','Arc lightning through the other team|引雷击穿敌方全队|相手チーム全員を感電させる','origin-volt'],
    ['Riptide|裂潮|リップタイド','surgeposes','#4e9eff',1.17,1,110,'Undertow|深海追猎|深海追撃','Home in on the nearest rival|锁定并追撞最近对手|最も近い相手を追尾','origin-riptide'],
    ['Slime King|史莱姆王|スライム王','rookies','#aeff29',.96,1.02,102,'Split shot|分裂球|分身弾','Send two clones into the lanes|分裂两颗弹力分身|分身を左右に飛ばす','slime',0],
    ['Magnetron|磁力王|マグネトロン','rookies','#ff389c',1.31,.97,118,'Polarity|磁力逆转|磁力反転','Pull targets in, then blast them away|先吸附，再震飞|引き寄せてから吹き飛ばす','magnet',1],
    ['Blaze|焰狮|ブレイズ','blazeposes','#ff791c',1.22,1,111,'Flare trail|炽焰尾迹|炎の道','Leave a minefield of fire|沿途留下连环火雷|走った跡に炎の地雷','blaze'],
    ['Octoflux|墨潮|オクトフラックス','inkposes','#c05aff',1.08,1.02,112,'Ink shift|墨影移形|位置交換','Swap places and sling your rival|交换位置，甩飞对手|相手と入れ替わり投げ飛ばす','ink'],
    ['Bass|贝斯|ベース','rookies','#fe4893',.98,1.07,100,'Bass drop|超低音|重低音','Pulse three sonic shockwaves|连续三次声波冲击|音波を3連射','foe-bass',2],
    ['Ronin|浪人|浪人','rookies','#ff4560',1.02,1.09,98,'Moon blade|残月斩|月光斬','Launch a five-blade fan|发射五枚扇形飞刃|扇状に刃を5枚放つ','foe-ronin',3],
    ['Caldera|熔岩巨兽|カルデラ','caldera','#ff7332',1.5,.91,128,'Meltdown|熔岩爆发|大噴火','Lava detonates around you|脚下的熔岩即将爆发|足元の溶岩が爆発する','foe-caldera'],
    ['Overdrive|超载机神|オーバードライブ','overdrive','#ff2c4d',1.35,.99,135,'Redline|过载|限界突破','Watch the crossing lasers|留意交叉激光|交差するレーザーに注意','foe-overdrive'],
    ['The Dealer|庄家|ディーラー','chiefs','#f2eb2c',1.17,1.04,116,'Snake eyes|蛇眼|蛇の目','Two explosive dice in play|向两侧抛出爆炸骰子|爆弾ダイスを2個投げる','foe-dealer',1]
  ].map(([name,sheet,tint,mass,speed,life,move,hint,art,row],id)=>({name,sheet,tint,mass,speed,life,move,hint,art,row,id}));
  const modes = [
    ['World Tour|世界巡回赛|世界ツアー','16 cities • 8 bosses • Draft your build|16 城市 · 8 首领 · 自选进化|全16都市・ボス8体・進化を選ぼう'],
    ['Couch Clash|双人对战|ふたり対戦','Two players • Take turns on one device|两名玩家 · 同屏轮流弹射|1台で交互に発射しよう'],
    ['3 vs 3|三对三|3 対 3','Pick a squad • Last team standing wins|组建战队 · 全灭对手获胜|チームを組み、相手を全滅させよう'],
    ['Boss Hunt|首领挑战|ボス狩り','Choose a giant • Dodge its signature attack|选择巨兽 · 躲开专属招式|巨大ボスの必殺技をかわせ'],
    ['Daily Break|每日解谜|デイリー','Break the three vaults in three shots|三次弹射，摧毁三座金库|3発で金庫を3つ破壊しよう'],
    ['Wreck Wave|无限破坏|無限破壊','Clear blocks for extra shots • No turn limit|清空街区赢得额外弹射 · 挑战最高分|街を壊して弾を補充・最高点を狙おう'],
    ['Neon Relay|霓虹接力|ネオンリレー','16 routes • Cross rings in order • Boost to turn|16 条路线 · 顺序穿环 · 冲刺转向|16コース・順番にリングを通ってブーストで方向転換']
  ];
  // The first digit is a grid column and the second a row. Each route is paired
  // with its city's obstacles. Stars reward the number of launches, not speed.
  const relays=[
    [1,'12 42 82'],[1,'11 40 71'],[1,'13 44 83'],[1,'12 82 94'],
    [2,'10 32 60 93'],[2,'14 42 64 90'],[2,'12 43 80 94'],[2,'00 30 63 33'],
    [2,'11 32 51 72 91'],[2,'03 40 83 62 14'],[2,'20 41 84 64 24'],[2,'14 41 94 71 31'],
    [3,'11 42 83 74 34 01'],[3,'04 30 61 93 44 31'],[3,'10 62 94 84 33 04'],[3,'11 50 93 64 24 42 82']
  ].map(([par,cells])=>({par,rings:cells.split(' ').map(([x,y])=>({x:255+x*96.25,y:178+y*91}))}));
  const starsFor=(stage,shots)=>shots?clamp(3-Math.max(0,shots-relays[stage].par),0,3):0;
  const palettes=[
    ['Classic|原色|標準',0,''],['Prism|棱镜|プリズム',0,'#44f4ff'],['Phantom|幻影|ファントム',0,'#fa2759'],
    ['Solar|耀阳|太陽',3,'#ffbc18'],['Polar|极光|オーロラ',12,'#44ffcd'],
    ['Inferno|狱火|業火',24,'#ff507a'],['Supernova|超新星|超新星',48,'#d193ff']
  ];
  const relayStars=scores=>scores.reduce((sum,shots,i)=>sum+starsFor(i,shots),0);
  const paletteCount=scores=>{
    const total=relayStars(scores);return palettes.filter(([,threshold])=>threshold<=total).length;
  };
  const threats = ['Express|高速列车|特急列車','Tsunami|海啸|津波','Quake|地震|地震','Eruption|火山喷发|噴火'];
  const lore=[
    'The stolen trophy is on the last train. Stop that engine!|奖杯被运上了末班车。截住它！|奪われたカップは終電の中だ。止めろ！',
    'Bass hijacked the speakers. Give the crowd a real show.|贝斯劫持了广播。给观众来场好戏！|ベースが放送を乗っ取った。会場を沸かせ！',
    'A pirate feed points to the old harbor.|海盗电台指向旧港口。|海賊放送の発信地は旧港だ。',
    'The Dealer wants a rematch. Watch those dice.|庄家要再赌一局。小心骰子！|ディーラーが再戦を望んでいる。ダイスに注意。',
    'The foundry is minting fake gold medals.|铸造厂正在赶制假金牌。|工場が偽メダルを量産中だ。',
    'Blaze is burning the evidence. Move!|焰狮在销毁证据。快！|ブレイズが証拠を焼いている。急げ！',
    'The tide washed a transmitter ashore.|潮水冲来一台发射器。|潮が送信機を運んできた。',
    'Octoflux has a hold on the cable. Cut it loose!|墨潮缠住了电缆。斩断它！|ケーブルを握る触手を振りほどけ！',
    'An armored convoy is hauling a strange magnet.|装甲车队正在护送神秘磁铁。|装甲車が奇妙な磁石を運んでいる。',
    'Even the rails bend to Magnetron.|连铁轨都被磁力王扭弯了。|マグネトロンは線路まで曲げる。',
    'Follow the sparks to the underground ring.|跟随火花潜入地下擂台。|火花を追って地下リングへ。',
    'Ronin swore to guard the tower until dawn.|浪人发誓守塔直到天明。|浪人は夜明けまで塔を守ると誓った。',
    'The league signal is coming from inside the crater.|联赛信号来自火山深处。|リーグの信号源は火口の中だ。',
    'Caldera woke up. Stay away from the hot spots!|熔岩巨兽苏醒了。避开火圈！|カルデラが目覚めた。火の輪をかわせ！',
    'One last relay keeps the trophy vault locked.|最后一道中继信号锁住了奖杯。|最後の中継器が金庫を封じている。',
    'Overdrive rigged the league. Take back the cup!|超载机神操控了联赛。夺回奖杯！|リーグを操る黒幕だ。カップを奪い返せ！'
  ];
  // Five rows of nine lots each. Empty flanks are reserved for teams.
  const tracks=[
    ['Neon Junction|霓虹街口|ネオン交差点',3,0,5,'..1...1../.b..g..b./...g.g.../.0..d..0./..1...1..'],
    ['Bass Pier|重音码头|ビート桟橋',1,1,10,'...2.2.../.4..b..4./..d...d../.b..g..b./...6.6...'],
    ['Gull Bay|白鸥湾|カモメ湾',0,1,1,'..1.a.1../.g.g.g.g./....3..../.6..b..6./..0...0..'],
    ['Lucky Strip|幸运大道|ラッキー通り',4,2,14,'...363.../.3.b.b.3./..p.g.p../.3.a.a.3./...3d3...'],
    ['Steel Mill|钢铁厂|製鉄所',2,2,3,'..g.0.g../.7..2..7./..b...b../.4.1.1.4./..0...0..'],
    ['Lion Gate|焰狮关|獅子門',5,3,8,'..00100../..b.g.b../...d.d.../.g..6..g./...a.a...'],
    ['Moon Canal|月光运河|月の運河',1,0,2,'..g...a../.0..p..1./...424.../.1..p..0./..a...g..'],
    ['Ink Reef|墨染礁|墨の暗礁',0,1,9,'..6.g.6../.b..2..b./..p.a.p../.g..0..g./..1...1..'],
    ['Freight Yard|货运总站|貨物駅',2,0,4,'..g7.7g../...b.b.../.4..d..4./...b.b.../..g7.7g..'],
    ['Flux Tower|磁暴高塔|磁力タワー',6,2,7,'...4g4.../.7.a.a.7./..2...2../.7.b.b.7./...6d6...'],
    ['Ghost Arcade|幽灵街机厅|幽霊ゲーセン',4,2,6,'..2.p.2../.g.b.b.g./...1.1.../.6.a.a.6./..2.p.2..'],
    ['Wolf Shrine|狼神社|狼の社',1,1,11,'..1.1.1../..g.7.g../.b..1..b./.1.d.d.1./...6a6...'],
    ['Ash Island|灰烬岛|灰の島',5,3,0,'..g.d.g../.0.a.a.0./...p.p.../.4.b.b.4./..g.d.g..'],
    ['Magma Pit|熔岩深坑|溶岩ピット',5,3,12,'..dg.gd../...7.7.../.a..6..a./...7.7.../..4g.g4..'],
    ['Last Relay|末端中继站|最終中継局',3,0,7,'..p.a.p../.2.2.2.2./..g.4.g../.b.d.d.b./..6.a.6..'],
    ['Crown Circuit|冠军环道|王冠サーキット',6,3,13,'..3.2.3../.d..b..d./..p.g.p../.4.a.a.4./...767...']
  ].map(([name,bg,risk,foe,layout],id)=>({id,name,bg,risk,foe,layout,boss:id%2===1,lore:lore[id]}));
  // Twenty mechanics, each with three independently collectible levels.
  const cards=[
    ['Haymaker|重拳|豪腕','Impact damage|碰撞伤害|衝突ダメージ',10,'%'],
    ['Nitro|氮气|ニトロ','Launch speed|初速度|発射速度',6,'%'],
    ['Steel coat|钢甲|鋼の鎧','Max HP|生命上限|最大HP',12,''],
    ['Spring heel|弹簧脚|バネ足','Wall rebound|墙面反弹|壁の反発',8,'%'],
    ['Wrecking crew|拆迁队|解体班','Pierce buildings per shot|每发穿楼次数|建物貫通回数',1,''],
    ['Lunch box|便当|弁当','HP on a smash|拆楼回血|破壊時HP',2,''],
    ['Ambush|伏击|奇襲','First hit bonus|首击增伤|初撃ボーナス',6,''],
    ['Afterburn|加力|加速装置','Boost speed|冲刺速度|ブースト速度',12,'%'],
    ['Powder keg|火药桶|火薬樽','Blast radius|爆炸范围|爆発範囲',13,'%'],
    ['Blood sport|嗜血|吸収','HP per enemy hit|击敌回血|命中時HP',3,''],
    ['Bank shot|折射|反射','Damage per bounce|每次反弹增伤|反射毎の威力',2,''],
    ['Counter|反击|カウンター','Reflect damage|反伤|反射ダメージ',6,'%'],
    ['Ice tires|冰面胎|氷タイヤ','Coasting distance|滑行距离|滑走距離',8,'%'],
    ['Safety net|安全网|安全網','Starting shield|初始护盾|初期シールド',9,''],
    ['Scrap tax|废料税|解体税','Points per block|拆楼得分|破壊スコア',90,''],
    ['Riot fuse|暴走引线|導火線','Explosive damage|爆炸伤害|爆発ダメージ',16,'%'],
    ['Stunt double|替身|スタント','Bonus boosts|额外冲刺|追加ブースト',1,''],
    ['Encore|安可|アンコール','Extra special uses|额外技能次数|追加必殺技',1,''],
    ['Long shot|远射|ロング','Aim preview length|瞄准线长度|予測線の長さ',20,'%'],
    ['Med kit|急救包|救急箱','HP after each turn|回合结束回血|毎ターンHP',4,'']
  ];
  function daily(time=Date.now()){return Math.floor(time/86400000)}
  function random(seed){let x=(seed>>>0)||123;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
  const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
  return {fighters,modes,tracks,cards,threats,relays,starsFor,palettes,paletteCount,relayStars,random,daily,clamp};
})();
