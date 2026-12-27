const menu = [
  ["Ramen|拉面|ラーメン","Volcano|火山|火山","Shoyu|酱油|醤油","Bamboo|竹笋|メンマ","Chili oil|红油|ラー油","Char siu|叉烧|チャーシュー","Forest|松茸|松茸","Black sesame|黑芝麻|黒ごま","Lobster|龙虾|伊勢海老","Gold leaf|金箔|金箔","Dragon fire|龙炎|竜炎"],
  ["Burger|汉堡|バーガー","Titan|巨兽|巨獣","Egg|煎蛋|目玉焼き","Garden|田园|野菜","Spicy|香辣|辛口","Bacon|培根|ベーコン","Pineapple|菠萝|パイン","Triple|三层|三段","Crab|蟹肉|カニ","Truffle|松露|トリュフ","King’s|王冠|王冠"],
  ["Fried rice|炒饭|炒飯","Thunder|雷电|雷鳴","Scallion|葱花|ねぎ","Kimchi|泡菜|キムチ","Curry|咖喱|カレー","Pork|肉丁|焼豚","Pineapple|菠萝|パイン","Squid ink|墨鱼|イカ墨","Salmon roe|鱼子|いくら","Gold mountain|金山|金山","Firebird|火鸟|火の鳥"],
  ["Sushi|寿司|寿司","Deep sea|深海|深海","Egg|玉子|玉子","Cucumber|黄瓜|かっぱ","Spicy tuna|辣金枪鱼|辛まぐろ","Eel|鳗鱼|うなぎ","Avocado|牛油果|アボカド","Black roll|黑卷|黒巻き","Sea urchin|海胆|うに","Golden shrimp|金虾|金海老","Mermaid|人鱼|人魚"],
  ["Fizz|汽水|ソーダ","Power|超能|パワー","Melon|蜜瓜|メロン","Strawberry|草莓|いちご","Ginger|生姜|ジンジャー","Plum|青梅|梅","Sunset|落日|夕焼け","Blackberry|黑莓|ブラックベリー","Blue pearl|蓝珍珠|青真珠","Honey lemon|蜜柠|はちみつレモン","Galaxy|星河|銀河"],
  ["Grill|烧烤|串焼き","Beast|怪兽|怪獣","Mushroom|香菇|しいたけ","Leek|大葱|ねぎ","Hot wing|辣翅|手羽先","Beef|牛肉|牛","Corn|玉米|とうもろこし","Charcoal|炭火|炭火","Scallop|扇贝|帆立","Wagyu|和牛|和牛","Phoenix|凤凰|鳳凰"],
  ["Taiyaki|鲷鱼烧|たい焼き","Red bean|红豆|小倉","Custard|奶油|クリーム","Matcha|抹茶|抹茶","Cinnamon|肉桂|シナモン","Cheese|芝士|チーズ","Peach|蜜桃|桃","Cocoa|可可|ココア","Mint|薄荷|ミント","Caramel|焦糖|キャラメル","Starlight|星光|星空"],
  ["Hot pot|火锅|鍋","Dumpling|饺子|餃子","Tofu|豆腐|豆腐","Cabbage|白菜|白菜","Mala|麻辣|麻辣","Beef|牛肉|牛","Pumpkin|南瓜|かぼちゃ","Black garlic|黑蒜|黒にんにく","Prawn|明虾|海老","Golden crab|金蟹|黄金蟹","Spirit|幽灵|お化け"]
];
const kitchen = [
  ["Turn up the heat|掌控火候|火加減","Hold to heat. Let go to cool. Stay in the green.|按住加热，松手降温。保持在绿区内。|長押しで加熱。離して冷まし、緑に保とう。","HOLD|按住加热|長押し"],
  ["Tower stack|叠叠高|タワー積み","Drop each layer over the last one. Aim for the center.|瞄准上一层中心，按下叠放。|前の具材の真上を狙って落とそう。","DROP|放下|落とす"],
  ["Wok rhythm|颠锅节拍|リズム炒め","Toss when the ingredient meets the flame.|食材进入金色火圈时颠锅。|食材が金色の炎に重なったらタップ。","TOSS|颠锅|あおる"],
  ["Slice it|寿司切片|切り分け","Tap to cut when the knife is over a green line.|刀刃移到绿线时按下切片。|包丁が緑の目印に来たら切ろう。","SLICE|切片|切る"],
  ["Perfect pour|彩虹调饮|カラフルドリンク","Hold to pour each layer. Release at the marks.|按住注入每一层，到刻度线时松手。|長押しで注ぎ、目盛りで離そう。","POUR|注入|注ぐ"],
  ["Triple grill|三重烤架|三連焼き","Turn each skewer in its green zone. Use 1, 2, 3 or tap.|每根烤串到达绿区时翻面。点击或按 1、2、3。|緑で串を返そう。タップか 1、2、3。","TURN|翻面|返す"],
  ["Twin presses|鲷鱼烤模|二つの焼き型","Tap the lit mold. Follow the whole sequence left to right.|按从左到右显示的顺序，点击亮起的烤模。|左からの順で光る型を押そう。","PRESS|按压|押す"],
  ["Catch the bubbles|捞饺子|泡をすくえ","Scoop each dumpling as it rises. Tap or use 1–3.|浮起饺子时捞起，点击或按 1–3。|浮いた餃子をタップ。1～3 でも選べるよ。","SCOOP|捞起|すくう"]
];
const seasons = ["Rain|小雨|雨","Wind|风夜|風","Petals|落樱|桜吹雪","Storm|雷雨|雷雨","Snow|初雪|雪","Festival|祭典|お祭り"];
const ingredients = ["Chili|辣椒|唐辛子","Honey|蜂蜜|はちみつ","Bluefin|蓝鳍鱼|本まぐろ","Stardust|星尘|星の砂"];
const furniture = ["Lantern|灯笼|提灯","Lucky cat|招财猫|招き猫","Radio|收音机|ラジオ","Bonsai|盆景|盆栽","Retro TV|老电视|ブラウン管","Daruma|达摩|だるま","Chopsticks|筷筒|箸立て","Neon|霓虹灯|ネオン","Vase|花瓶|花瓶","Steamer|蒸笼|せいろ"];
const finishes = ["Original|原色|オリジナル","Marine|海洋|海色","Jade|翡翠|翡翠","Rose|玫瑰|ローズ","Moonlit|月光|月光"];
const crew = [
  [17,"Taste tester|试吃员|味見係","+2 tips per star|每星小费 +2|星ごとにチップ +2",85],
  [2,"Sous chef|副厨|副料理長","Slower timers|烹饪计时减速|制限時間が延びる",115],
  [23,"Host|领位员|案内係","Friends earn +1 heart|常客好感 +1|親密度 +1",145],
  [4,"Courier|跑腿员|買い出し係","Free spice each night|每夜赠送调料|毎晩スパイス入荷",185],
  [13,"Medic|医师|救護係","Protect one star|保底一星|星を一つ保証",220],
  [20,"Pianist|钢琴手|ピアニスト","Double streak bonus|连击奖金翻倍|連続ボーナス2倍",250]
];
const offers = [
 ["Soup for all|请全街喝汤|炊き出し","+1 heart each|好感额外 +1|親密度 +1","VIP seats|贵宾席|特別席","+6 tips each|每单小费 +6|チップ +6"],
 ["Share the harvest|分享收成|収穫を分ける","Free seasonings|免费调料|調味料を入手","Sell produce|出售食材|食材を売る","Gain 24 coins|获得 24 金币|24 コイン獲得"],
 ["Free lessons|免费料理课|無料教室","Bonus research|研究奖励|研究点を獲得","Challenge night|挑战之夜|挑戦の夜","Faster • +10 tips|加速 • 小费 +10|速くなる • チップ +10"],
 ["Late opening|延时营业|深夜営業","One more guest|多一位客人|来客一人追加","Slow night|轻松营业|ゆっくり営業","Slower timers|烹饪游戏减速|制限時間が延びる"],
 ["Donate a meal|捐餐|食事を寄付","+4 fame|名声 +4|評判 +4","Night market|夜市|夜市","Half price spices|调料半价|調味料が半額"]
];
const prizes = [
 ["The people's kitchen|街坊的厨房|みんなの台所","The neighborhood bought the alley together. Every door has a spare key for you.|邻居们一起买下了这条街。每家都给你留了一把钥匙。|みんなで横丁を買い取った。どの家にも君の合鍵がある。"],
 ["Neon empire|霓虹帝国|ネオン帝国","You open a branch at every station. The old counter is still your favorite.|每座车站都有你的分店。最喜欢的还是老吧台。|各駅に支店ができた。やっぱり元のカウンターが一番だ。"],
 ["Master of eight fires|八灶厨神|八つの火の達人","Apprentices cross the bay to study your secret dishes. Your first lesson is kindness.|学徒们渡海来学秘方。第一课是温柔。|弟子が秘伝を学びに海を渡る。最初の授業は優しさだ。"],
 ["Still glowing|灯火未眠|消えない灯り","The street stays open. Two friends mend your sign. Tomorrow there will be soup.|老街留下来了。朋友们修好招牌。明天还有热汤。|横丁は残った。仲間が看板を直した。明日もスープがある。"]
];
