// A pipe separates the English, Chinese and Japanese editions.
const Dial = (() => {
  const list=s=>s.split(";");
  const heroes=[
    // name, pose sheet, portrait, signature weapon, HP, speed, tint, passive
    ["KUMO|云丸|クモ","kumo","origin-kumo",1,120,215,"#ff563c","Blade +25% • shockwave dash|斩击+25% · 冲刺震波|斬撃+25%・衝撃波ダッシュ"],
    ["NOVA|诺瓦|ノヴァ","nova","origin-nova",5,92,245,"#ff569b","Every hit slows targets|所有攻击使目标减速|攻撃で敵を減速"],
    ["BUNKER|铁堡|バンカー","bunker","origin-bunker",4,175,178,"#ffb631","Heavy armor +25%|重甲减伤25%|重装甲で被ダメージ−25%"],
    ["VOLT|伏特|ヴォルト","volt","origin-volt",0,90,275,"#ffec3e","Attack speed +18%|攻速+18%|攻撃速度+18%"],
    ["RAZOR|镰锋|レイザー","razor","origin-razor",7,105,254,"#a4ff47","Critical chance +18%|暴击率+18%|会心率+18%"],
    ["RIPTIDE|狂潮|リップタイド","surgeposes","origin-riptide",14,133,210,"#51c8ff","Rage charges 40% faster|怒气增速40%|怒りの蓄積+40%"],
    ["BLAZE|炎狮|ブレイズ","blazeposes","foe-blaze",2,118,205,"#ff8b30","Hits burn for 2 seconds|命中附加2秒灼烧|命中時に2秒間炎上"],
    ["OCTOFLUX|章流|オクトフラックス","inkposes","foe-octoflux",6,98,215,"#f37aff","Pickups pull from far away|远距离吸取补给|遠くの補給品も引き寄せる"],
    ["OVERDRIVE|超载|オーバードライブ","overdrive","foe-overdrive",3,144,190,"#fb4253","One more drone or projectile|额外无人机或弹丸+1|ドローンと弾数+1"],
    ["CALDERA|火山王|カルデラ","caldera","foe-caldera",19,160,185,"#ff862c","Blast radius +45%|爆破范围+45%|爆発範囲+45%"]
  ];
  const stations=[
    ["rock","ROCK FM","94.7","#ff365c","Fast fire • faster hostiles|火力加速 · 敌人加速|連射強化・敵も加速"],
    ["jazz","MOON JAZZ","88.3","#4edaff","Hostiles slow • quick dash|敌人减速 · 闪避加速|敵が減速・回避強化"],
    ["metal","HEAVY METAL","105.1","#ff9238","Explosive rounds • slow fire|爆炸弹 · 攻速降低|炸裂弾・連射低下"],
    ["ghost","GHOST RADIO","99.9","#ae82ff","A fallen fighter fires back|亡灵英雄协同攻击|亡霊の援護射撃"],
    ["news","CITY NEWS","101.5","#45ffc3","Radar • more supply drops|预警雷达 · 补给加倍|レーダー・補給倍増"],
    ["666","FORBIDDEN","66.6","#ff378d","Double mob • double loot|双倍敌人 · 双倍掉落|敵も報酬も2倍"]
  ];
  const bossNames=list("Soda Crusher|汽水粉碎机|ソーダクラッシャー;Abyss Express|深海列车|深海特急;Ad Overlord|广告牌之神|広告の神;Gobo Riot|地精乐团|ゴブリン楽団;Wreck It|拆楼王|解体王;Black Wing|黑翼|黒い翼;Glop King|毒液君王|ヘドロキング;Lava Shell|熔岩甲|マグマシェル;Oni Radio|赤鬼电台|鬼ラジオ;Icebreaker|破冰章鱼|氷結タコ;Gilt Fang|金牙虎|金牙の虎;Dead Signal|失控广播塔|暴走放送塔");
  const warnings=list("Dodge the soda volleys!|躲开汽水齐射！|ソーダ弾をかわせ！;Leave the marked track!|离开红色轨道！|赤い線路を離れろ！;Red supply crates are traps.|红色补给有诈。|赤い補給は罠だ。;Dodge the beat. Silence the band.|跟着节奏闪避。|ビートをよけろ。;Watch the wrecking ball!|小心摇摆铁球！|鉄球に注意！;Move out of its shadow.|躲开它的影子。|影から逃げろ。;Keep off the slime.|避开毒液。|毒沼を踏むな。;Lava rains on the relay!|岩浆雨来了！|マグマの雨だ！;Three cuts from the dark.|暗影三连斩。|闇の三連斬だ。;Frost spirals in pairs.|双螺旋冰弹。|二重の氷結弾だ。;Avoid the twin blades.|躲开双刀！|二本の刀をかわせ！;The city is closing in!|城市在收缩！|街が飲み込まれる！");
  const weapons=list("Twin Pistols|双枪|双銃;Katana|武士刀|日本刀;Flamethrower|喷火器|火炎放射器;Drone|无人机|ドローン;Slugger|棒球棒|バット;Cryo Gun|冰冻枪|冷凍銃;Loudspeaker|扩音器|拡声器;Boomerang|回旋镖|ブーメラン;Shock Coil|电击线圈|放電コイル;Mortar|迫击炮|迫撃砲;Rail Gun|磁轨炮|レールガン;Moon Axe|月斧|月斧;Acid Hose|酸液枪|酸噴射器;Buzz Saw|飞锯|回転ノコ;Shock Mallet|震地锤|衝撃ハンマー;Needle Fan|散针扇|千本扇;Bass Drum|低音鼓|バスドラム;Flying Disc|飞盘|ディスク;Arc Wand|电弧杖|雷の杖;Cherry Bomb|樱桃炸弹|サクラ爆弾;Rotary Gun|转轮机枪|回転銃;Chain Whip|连环鞭|鎖の鞭;Plasma Jet|等离子喷射器|プラズマ噴射器;Spirit Wheel|灵轮|霊の車輪;Piston|液压拳|ピストン;Crossbow|十字弩|クロスボウ;Echo Bell|回音铃|反響鈴;Reaper|死神镰刀|死神の鎌;Tesla Fork|特斯拉叉|テスラフォーク;Fireworks|焰火|花火;Scattergun|霰弹枪|散弾銃;Void Lance|虚空长枪|虚空の槍;Frost Breath|寒冰吐息|氷の息;Shield Bot|护盾机器人|盾ロボ;Ground Drill|地钻|ドリル;Star Shards|星屑|星くず;Seismic Amp|地震音响|地震アンプ;Twin Rings|双飞环|双輪;Flash Staff|闪光杖|閃光の杖;Mine Layer|布雷器|地雷投下機");
  const evolved=list("Chain Lightning|连锁雷暴|連鎖雷撃;Dimensional Slash|次元斩|次元斬;Inferno Dragon|炼狱巨龙|煉獄竜;Orbital Battery|轨道炮群|軌道砲台;Planet Breaker|行星粉碎者|惑星破壊;Blizzard|永恒暴雪|永久吹雪;Soul Concert|灵魂演唱会|魂のライブ;Infinite Blades|无限刀阵|無限刃;Sky Splitter|劈天雷|天裂雷;Meteor Shower|流星雨|流星群;Aurora Ray|极光射线|極光線;Blood Moon|血月|血の月;Acid Rain|酸雨|酸性雨;Razor Halo|剃刀光环|刃の輪;World Quake|世界震荡|大地震;Lotus Storm|莲花风暴|蓮の嵐;Beat Drop|终极重拍|決戦の鼓動;Supernova|超新星|超新星;Thunder God|雷神降临|雷神降臨;Cherry Blossom|樱花绽放|桜吹雪;Scrap Storm|废铁风暴|鉄の嵐;Dragon Lash|龙之鞭|竜の鞭;Solar Flare|太阳风暴|太陽嵐;Wheel of Fate|命运之轮|運命の輪;Rocket Fist|火箭拳|ロケットパンチ;Black Rain|黑雨|黒い雨;Last Chime|终焉钟声|終焉の鐘;Harvest|灵魂收割|魂狩り;Tesla Grid|特斯拉电网|テスラ網;Finale|终幕烟火|大花火");
  const mods=list("Lightning Core|雷电核心|雷コア;Black Hole|黑洞装置|ブラックホール;Dragon Heart|龙之心脏|竜の心臓;AI Chip|智能芯片|AIチップ;Gravity Drive|重力引擎|重力エンジン;Storm Seed|风暴种子|嵐の種;Ghost Tape|幽灵磁带|幽霊テープ;Mirror Stone|镜像水晶|鏡の石;Cloud Coil|云线圈|雲コイル;Comet Dust|彗星尘|彗星の粉;Prism|棱镜|プリズム;Eclipse|日蚀|日食;Antidote|解毒剂|解毒剤;Sharpener|磨刀石|砥石;Shock Boots|震荡靴|衝撃ブーツ;Ink Jar|墨罐|墨壺;Backbeat|反拍|裏拍;Star Drive|星之引擎|星の駆動;Thunder Rod|引雷棒|避雷針;Petals|花瓣|花びら;Oil Can|润滑油|オイル;Chain Link|链环|鎖の輪;Sun Shard|太阳碎片|陽のかけら;Soul Orb|魂珠|魂の玉;Push Rod|助推器|加速装置;Raven Eye|乌鸦眼|カラスの目;Old Clock|古钟|古時計;Harvest Moon|丰收月|実りの月;AC Plug|交流插头|電源プラグ;Fuse|引线|導火線;Hard Hat|安全帽|安全帽;Quick Draw|速射|速射;Jet Boots|喷气鞋|ジェット靴;Extra Heart|红心|ハート;Shield|护盾|盾;Magnet|磁铁|磁石;Energy Bar|能量棒|栄養バー;Long Fuse|长引线|長い導火線;Drum Mag|弹鼓|弾倉;Whetstone|刀锋|刃先;Compass|指南针|方位磁針;Transmitter|传送器|送信機;Adrenaline|肾上腺素|アドレナリン;Credit Roll|信用卷|クレジット;Toolbox|工具箱|工具箱;Lucky Token|幸运币|幸運のコイン;Repair Kit|维修包|修理箱;Headphones|耳机|ヘッドホン;Night Vision|夜视仪|暗視装置;Emergency Pack|急救箱|救急箱");
  const statNames=list("Power|威力|威力;Fire rate|射速|連射;Reach|范围|範囲;Move speed|移速|移動;HP|生命|体力;Armor|防御|防御;Crit|暴击|会心;Loot range|拾取范围|回収範囲;Rage|怒气|怒り;Repair|修塔|修理;Shots|弹数|弾数;Regen|回复|再生;XP|经验|経験;Dash rate|闪避|回避;Parts|零件|部品;Healing|治疗|回復;Crit power|暴伤|会心威力;Thorns|反伤|反射;Tower HP|塔耐久|塔耐久;Salvage|战利品|資材");
  // Every named module has a distinct effect, including catalysts before fusion.
  const effects=[[1,12],[2,14],[4,21],[10,1],[0,17],[13,20],[8,25],[6,9],[9,1],[15,30],[12,16],[16,65],[11,1],[17,15],[3,18],[7,35],[5,12],[14,25],[19,30],[18,55],[1,20],[2,23],[0,25],[11,2],[13,35],[6,15],[9,2],[7,70],[8,40],[3,25],[5,15],[1,17],[3,20],[4,40],[5,18],[7,80],[11,3],[2,18],[10,2],[0,22],[12,25],[18,80],[8,55],[14,35],[19,45],[6,12],[9,3],[17,30],[16,80],[15,50]];
  const family=list("Guns|枪械|銃;Blades|刀刃|刃;Jets|喷射|噴射;Orbit|环绕|衛星;Impact|重击|打撃;Volley|齐射|一斉射撃;Pulse|脉冲|パルス;Return|回旋|回転;Arc|电弧|放電;Bombs|爆弹|爆弾");
  const classStats=[0,1,2,6,16],classValues=[36,32,28,21,125];
  const modes=list("Last Stand|最后防线|最後の防衛;Endless|无尽模式|エンドレス;Daily Mix|每日挑战|デイリー;Quick Set|闪电战|速攻戦");
  const modeDesc=list("12 waves • keep the tower on air|12波攻势 · 守住广播塔|全12ウェーブ・放送塔を守れ;Survive as many waves as you can|一直战斗到最后一刻|倒れるまで戦え;Same hero and map for everyone today|今日固定角色和地图|本日限定の英雄とマップ;A short set with 3 random bosses|3位随机首领的短局|ランダムなボス3体に挑戦");
  const upgrades=list("Power|威力|威力;Quick Hands|快手|速射;Life|生命|体力;Sprint|疾跑|疾走;Critical|会心|会心;Fury|怒火|怒り;Tower Hull|装甲|装甲;Auto Repair|自修|修理;Scrap Bin|废料箱|資材;Field Medic|急救站|救護所;Beacon|信标|ビーコン;Research|研究所|研究所");
  const talents=list("Damage +5%|伤害+5%|威力+5%;Fire rate +5%|射速+5%|連射+5%;Max HP +10|生命+10|体力+10;Speed +4%|移速+4%|移動+4%;Critical +3%|暴击+3%|会心+3%;Rage +10%|怒气+10%|怒り+10%;Tower HP +35|耐久+35|耐久+35;Repair 1 every 5s|5秒修复1点|5秒毎に1修復;Start with 3 parts|初始零件+3|初期部品+3;Healing +15%|治疗+15%|回復+15%;Pickup range +20|拾取范围+20|回収範囲+20;XP +8%|经验+8%|経験+8%");
  const enemies=list("Brute|蛮兵|暴漢;Speedster|飞毛腿|走り屋;Outlaw|恶徒|無法者;Runner|突击兵|突撃兵;Bulwark|盾兵|盾兵;Punk|朋克|パンク;Scrapper|拳手|拳闘士;Viper|毒蛇|毒ヘビ;Specter|幽灵|亡霊;Wolf|狼卫|狼兵;Captain|队长|隊長;Hound|猎犬|猟犬;Gunner|枪手|銃手;Lancer|骑兵|騎兵;Bomber|爆破手|爆撃兵");
  const traits=list("Rush|突击|突撃;Volt|雷击|雷撃;Toxic|剧毒|猛毒");
  const people=list("DJ Lux|夜光|ルクス;Dr. Lo|罗医生|ロウ博士;Circuit|电路|サーキット;Yuki|雪子|ユキ;Pip|皮普|ピップ;Wrench|扳手|レンチ;Echo|回声|エコー;Dart|飞镖|ダーツ");
  // One equipped boss badge carries a perk from the broadcast archive.
  const badges=[[0,10],[3,15],[7,55],[1,15],[2,15],[13,30],[11,1],[5,15],[6,12],[18,65],[16,45],[10,1]];
  const stories=list("The vending machines are talking. They know our names.|自动售货机在说话。它们知道我们的名字。|自販機が俺たちの名を呼んでいる。;The flooded subway is still running. No driver.|淹没的地铁还在运行。驾驶室里没有人。|水没した地下鉄が無人で走っている。;Every screen promises rescue. Every route leads here.|每个屏幕都在播放救援信息。路线都指向这里。|すべての画面がここへ避難しろと告げている。;Our opening jingle. Played backwards.|那是我们的开场曲。它在倒放。|番組のテーマ曲だ。逆再生されてる。;Someone is pulling down the other relay stations.|有人正在拆除其他中继站。|他の中継所が次々と解体されている。;We sent a drone above the storm. It came back alive.|我们派无人机飞入风暴。它回来时有了生命。|嵐に入ったドローンが生き物になって戻った。;There is a second city growing in the sewers.|下水道里正在长出第二座城市。|下水道にもう一つの街が育っている。;The harbor is boiling. The water is singing.|港口正在沸腾。海水在唱歌。|港が沸き立つ。海が歌っている。;That signal is coming from inside our equipment.|信号来自我们自己的设备。|怪電波は俺たちの機材から出ていた。;Our call for help keeps looping under the ice.|冰层下循环着我们的求救信号。|氷の下で救難信号が響いている。;We have to stay on air. One last track.|必须保持播出。还有最后一首歌。|放送を止めるな。あと一曲だ。;There it is. The station that copies our voices.|找到了。冒用我们声音的电台。|見つけた。声を盗んだ放送塔だ。");
  const quotes=list("The whole district can hear you!|整个街区都能听到你们！|街中に聞こえてるよ！;Stay on your feet. I brought bandages.|撑住。我带了绷带。|包帯を持ってきた。踏ん張れ。;I wired the amps together.|我把放大器串联起来了。|アンプを連結したぞ。;I can see the tower from here.|这里能看见广播塔。|ここから塔が見えるよ。;I caught a star for you!|我给你摘了颗星星！|星をつかまえたよ！;Let me patch that cable.|让我来修电缆。|配線は任せて。;You sound just like my big sister.|你的声音好像我姐姐。|お姉ちゃんの声に似てるね。;Race you to the roof!|比比谁先到屋顶！|屋上まで競争だ！");
  const tint=["#66fff8","#ff4064","#ff9c27","#58ccff","#ffda2c","#8ff8ff","#ff78df","#9afa44","#f7ff88","#ff764d"];
  const tempos=[150,108,160,108,120,160];
  const pulses=list("Power chord|强力和弦|パワーコード;Cold snap|冰冻节奏|氷結;Aftershock|余震|余震;Soul twins|双生魅影|双子の霊;Roundup|物资回收|物資回収;Red lightning|血色闪电|赤い稲妻");
  const pulseTips=list("Fan of piercing shots|扇形穿透弹|扇状の貫通弾;Freeze nearby mobs|冻结周围小怪|付近の敵を凍結;Three delayed blasts|三段延时爆破|時間差で3連爆発;Twin homing shots|两枚追踪弹|追尾弾2発;Draw loot • heal relay|吸拾战利品 · 修塔|ドロップ回収・塔を修理;Strike three targets|雷击三个目标|3体に落雷");
  const rewards=list("REPAIR|维修|修理;AIR RAID|空袭|空爆;8 PARTS|8个零件|部品8個;RUSH|必杀|必殺;2 REROLLS|重抽2次|引き直し2回;FREEZE|冰封|凍結");
  const rewardIcons=[["elements",3],["elements",13],["districts",4],["loot",7],["districts",9],["districts",10]],rewardColors=["#57ff9a","#ff924a","#49ecff","#ff6dd5","#ffdd28","#82ceff"];
  modes.push("Nightline|午夜专线|深夜特急");
  modeDesc.push("6 stops • choose your route and loot|六站旅程 · 选择路线与战利品|全6駅・進路と戦利品を選べ");
  const incidents=list("BLACKOUT|全城停电|大停電;ARMORED TRAIN|装甲列车|装甲列車;TITAN STEPS|巨兽降临|巨獣の足音;PIRATE FM|电台劫持|電波ジャック;GAS LEAK|毒雾扩散|毒ガス;NIGHT MARKET|秘密商店|闇市場;LAST LISTENER|最后的听众|最後のリスナー;TURF WAR|双王混战|縄張り争い");
  const signals=list("Stay near the light • dash for a flare|靠近灯光 · 冲刺照明|光の中へ・ダッシュで照らせ;Clear the tracks • it crushes mobs|远离轨道 · 引诱敌人上轨|線路から離れろ・敵を誘え;Dodge the prints • lure mobs in|躲开脚印 · 引敌入圈|足跡を避けて敵を誘え;Retune to reclaim the airwaves|切换频道夺回电台|選局を変えて奪還;Move in before the fog closes|向中心移动躲开毒雾|中心へ避難せよ;Meet the dealer for rare gear|靠近商人购买装备|商人に近づけ;Reach the listener for a free gun|救援听众获得特殊武器|救出して特殊武器を入手;Two rivals • trap them in crossfire|双王交战 · 利用交叉火力|両者を相討ちにしろ");
  const stops=list("Supply docks|补给码头|補給埠頭;Hunter alley|猎手巷|狩人の路地;Ghost tunnel|幽灵隧道|幽霊トンネル");
  const fares=list("Market + 5 parts|商店和5零件|商店と資材5;Elites • double parts + XP|精英 · 双倍零件与经验|精鋭・資材と経験値2倍;Twins • +18% power +15% dash|双首领 · 威力+18% 闪避+15%|双ボス・威力+18% 回避+15%");
  const mixes=[
    [1,"mod",0,"Raijin Edge|雷神之刃|雷神刀","Chain bolts|连锁闪电|連鎖雷撃"],
    [2,"weapon",3,"Hell Swarm|地狱蜂群|獄炎群蜂","Homing fire|追踪火焰|追尾炎"],
    [5,"mod",1,"Absolute Zero|绝对零度|絶対零度","Freeze vortex|寒冰漩涡|氷の渦"],
    [6,"mod",4,"Sonic Rift|次元音爆|次元音波","Orbiting shockwaves|环绕声波|回転衝撃波"],
    [9,"mod",3,"Fireworks|无尽烟火|連発花火","Cluster bombs|集束爆弹|集束爆弾"],
    [10,"station",3,"Ghost Verdict|幽灵裁决|亡霊の裁き","Ghost crossfire|幽灵交叉火力|幽霊十字砲火"]
  ];
  const streaks=list("NICE!|漂亮！|ナイス！;RAMPAGE!|暴走！|大暴れ！;UNSTOPPABLE!|势不可挡！|止まらない！;MONSTER RIOT!|怪兽狂潮！|怪獣大乱闘！;AWAKEN!|极限觉醒！|覚醒！");
  const awaken=list("Moon Cut|月光连斩|月光連斬;Permafrost|永冻领域|永久凍土;Iron Dome|钢铁堡垒|鉄壁;Chain Reactor|连锁反应|連鎖反応;Razor Wind|旋刃风暴|刃の嵐;Blood Tide|血潮|紅潮;Inferno|炼狱|煉獄;Shock Opera|冲击歌剧|衝撃歌劇;Drone Queen|蜂群女王|群蜂の女王;Fire Rain|熔岩雨|溶岩雨");
  const powers=list("Blade storms|剑刃风暴|剣の嵐;Freeze the crowd|全场冰冻|全体凍結;Repair the relay|修复广播塔|放送塔修復;Chain lightning|连锁闪电|連鎖雷撃;Returning saws|回旋飞锯|回転ノコギリ;Leech pulse|吸血脉冲|吸血波動;Blazing ring|火焰环|炎の輪;Knockback wave|震退敌人|吹き飛ばし;Seeker fleet|追踪机群|追跡機群;Bombard targets|定点轰炸|爆撃");
  const branches=[
    [[0,18],[13,25]],[[1,16],[11,2]],[[17,12],[5,18]],[[6,12],[3,20]],[[10,1],[13,25]],
    [[8,35],[4,45]],[[2,22],[5,16]],[[0,16],[7,120]],[[10,1],[11,2]],[[1,20],[4,42]]
  ];
  const charged=list("Triple slash|三重斩|三連斬;Ice shards|冰刺环|氷の輪;Heavy impact|重压爆破|重撃;Tesla storm|雷暴|雷嵐;Saw blade|回旋飞锯|回転ノコ;Tidal slam|巨浪冲击|津波;Flame fan|烈火扇|扇状炎;Sonic shove|冲击推离|音圧;Hunter drones|追踪蜂群|追跡ドローン;Bomb trail|地毯轰炸|連続爆撃");
  const counter=list("Echo blade|残影斩|残影斬;Flash freeze|瞬间冻结|瞬間凍結;Fix relay +3|塔修复 +3|塔修復 +3;Parry|反射|弾き返し;Dash CD −26%|冷却 −26%|再使用 −26%;Heal +4|回血 +4|回復 +4;Ignite|点燃|点火;Loot magnet|吸取掉落|資材吸引;Blade drone|飞刃护卫|護衛機;Lay mines|布雷|地雷散布");
  return {charged,counter,incidents,signals,stops,fares,mixes,streaks,awaken,powers,branches,tempos,pulses,pulseTips,rewards,rewardIcons,rewardColors,heroes,stations,bossNames,warnings,weapons,evolved,mods,effects,family,classStats,classValues,modes,modeDesc,statNames,upgrades,talents,traits,enemies,people,badges,stories,quotes,tint};
})();
