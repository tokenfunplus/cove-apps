'use strict'

// Preserve saved looks. New built-ins use the negative ID range, separate from imports.
const options = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13], [14, 15], [16, 17, 18, 19]
].map((legacy, slot) => Array.from({length:12}, (_, j) => legacy[j] ?? -(100 + slot * 12 + j)))

// Rows follow asset order. Names are English, Simplified Chinese and Japanese.
// Modes: everyday, office, date, travel, evening. Weather: hot, warm, cool, cold.
// The last flag indicates a practical choice for a rainy day.
const catalog = Object.fromEntries([
  [
    // Outerwear
    [['Camel trench', '驼色系带风衣', 'キャメルトレンチ'], '#b88e64', [0,1,3], [1,2], true],
    [['Navy blazer', '深蓝金扣西装', '紺の金ボタンブレザー'], '#202537', [1,2,4], [1,2], false],
    [['Oatmeal cardigan', '燕麦色麻花开衫', 'オートミールのカーディガン'], '#d4bea7', [0,2,3], [2,3], false],
    [['Black biker jacket', '黑色机车皮夹克', '黒のライダース'], '#282727', [0,2,4], [2], false],
    [['Sage field jacket', '鼠尾草绿工装夹克', 'セージのフィールドジャケット'], '#90957a', [0,3], [1,2], true],
    [['Ivory bouclé jacket', '象牙白粗花呢短外套', 'アイボリーのツイードジャケット'], '#efe3d2', [1,2,4], [1,2], false],
    [['Washed denim jacket', '水洗蓝牛仔夹克', '色落ちデニムジャケット'], '#677e94', [0,2,3], [1,2], false],
    [['Blush blazer', '藕粉单扣西装', 'くすみピンクのジャケット'], '#dfaead', [1,2,4], [1,2], false],
    [['Caramel suede jacket', '焦糖色麂皮短夹克', 'キャラメル色のスエードブルゾン'], '#995529', [0,2,3], [2,3], false],
    [['Olive parka', '橄榄绿连帽派克大衣', 'オリーブのモッズコート'], '#48462b', [0,1,3], [2,3], true],
    [['Wine velvet blazer', '酒红丝绒礼服西装', 'ワイン色のベルベットジャケット'], '#571323', [2,4], [2,3], false],
    [['Blue wool wrap coat', '雾蓝羊毛系带大衣', 'ブルーグレーのウールコート'], '#687992', [1,2,4], [3], false]
  ],
  [
    // Tops
    [['Ivory rib tank', '米白罗纹背心', '生成りのリブタンク'], '#efe2cc', [0,2,3], [0,1], false],
    [['Blue striped shirt', '蓝白细条纹衬衫', 'ブルーのストライプシャツ'], '#a5bbdf', [0,1,3], [1,2], true],
    [['Black turtleneck', '黑色高领针织衫', '黒のタートルニット'], '#19191b', [1,2,4], [2,3], true],
    [['White cuffed tee', '白色卷袖T恤', '白のロールアップTシャツ'], '#f8f7f5', [0,1,3], [0,1], false],
    [['Butter yellow cami', '奶油黄真丝吊带', 'バターイエローのキャミソール'], '#edd59a', [0,2,4], [0,1], false],
    [['Breton top', '藏蓝条纹海魂衫', 'ネイビーのボーダーカットソー'], '#343c55', [0,2,3], [1,2], true],
    [['Lace puff blouse', '白色蕾丝泡袖衬衫', '白レースのパフ袖ブラウス'], '#f2ede6', [0,1,2], [0,1], false],
    [['Sage knit polo', '浅绿针织Polo衫', 'セージのニットポロ'], '#b9c6aa', [0,1,3], [0,1], true],
    [['Cherry cashmere knit', '樱桃红羊绒衫', 'チェリーレッドのカシミヤニット'], '#a10822', [0,2,3], [2,3], false],
    [['Sky blue Oxford', '浅蓝宽松牛津衬衫', '水色のオックスフォードシャツ'], '#b2c3e1', [0,1,3], [1,2], true],
    [['Champagne satin top', '香槟金垂领缎面衫', 'シャンパン色のドレープブラウス'], '#d9b794', [1,2,4], [0,1,2], false],
    [['Plum one-shoulder top', '深梅紫单肩上衣', 'プラムのワンショルダー'], '#4b2146', [2,4], [0,1], true]
  ],
  [
    // Bottoms
    [['Indigo wide jeans', '靛蓝高腰阔腿牛仔裤', 'インディゴのワイドデニム'], '#282b3c', [0,2,3], [1,2,3], false],
    [['Cocoa pleated skirt', '可可色百褶中裙', 'ココア色のプリーツスカート'], '#52382f', [0,1,2], [1,2,3], true],
    [['Ivory trousers', '象牙白垂感西裤', 'アイボリーのタックパンツ'], '#e8decf', [1,2,4], [1,2], false],
    [['Rose satin skirt', '灰玫瑰斜裁缎裙', 'くすみローズのサテンスカート'], '#bd8987', [1,2,4], [0,1,2], false],
    [['Pinstripe trousers', '炭灰细条纹西裤', 'チャコールのストライプパンツ'], '#48484c', [0,1,4], [1,2,3], true],
    [['Washed straight jeans', '浅蓝直筒牛仔裤', '淡色ストレートデニム'], '#95aec3', [0,2,3], [1,2], true],
    [['Black tweed mini', '黑色粗花呢短裙', '黒のツイードミニ'], '#29282a', [0,2,4], [1,2], false],
    [['Sage linen trousers', '鼠尾草绿亚麻阔腿裤', 'セージのリネンワイドパンツ'], '#9ca383', [0,1,3], [0,1], false],
    [['Navy polka-dot skirt', '海军蓝波点伞裙', 'ネイビーのドットスカート'], '#212437', [0,1,2], [0,1,2], true],
    [['Oatmeal Bermudas', '燕麦色百慕大短裤', 'オートミールのハーフパンツ'], '#cab9a3', [0,1,3], [0,1], true],
    [['Wine pencil skirt', '酒红皮革铅笔裙', 'ワイン色のレザータイトスカート'], '#602d2e', [1,2,4], [2,3], false],
    [['Cream lace maxi', '奶油白刺绣蕾丝长裙', '生成りのレースロングスカート'], '#f0e5d2', [0,2,3], [0,1], false]
  ],
  [
    // Bags
    [['Wine top-handle bag', '酒红金扣手提包', 'ボルドーのハンドバッグ'], '#67202b', [1,2,4], [0,1,2,3], true],
    [['Black baguette bag', '黑色腋下包', '黒のバゲットバッグ'], '#202022', [0,2,4], [0,1,2,3], true],
    [['Honey woven tote', '蜂蜜棕编织皮托特包', 'ハニーブラウンの編み込みトート'], '#ad5d30', [0,1,3], [0,1,2,3], false],
    [['Cream quilted bag', '奶油白绗缝链条包', 'クリーム色のキルティングバッグ'], '#efe0c7', [1,2,4], [0,1,2,3], false],
    [['Mist blue crescent bag', '雾蓝半月肩包', 'ミストブルーの三日月バッグ'], '#a1b3c3', [0,2,3], [0,1,2,3], true],
    [['Olive suede bucket', '橄榄绿麂皮水桶包', 'オリーブのスエード巾着バッグ'], '#5c5937', [0,2,3], [1,2,3], false],
    [['Raffia basket', '焦糖皮边拉菲草篮包', 'レザー縁のラフィアかごバッグ'], '#d8aa68', [0,2,3], [0,1], false],
    [['Navy work tote', '深蓝通勤托特包', 'ネイビーの通勤トート'], '#273450', [0,1,3], [0,1,2,3], true],
    [['Silver mesh purse', '银色金属网晚宴包', 'シルバーメッシュのがま口バッグ'], '#bfbab9', [2,4], [0,1,2,3], false],
    [['Red mini Boston bag', '番茄红迷你波士顿包', 'トマトレッドのミニボストン'], '#c42122', [0,2,3], [0,1,2,3], true],
    [['Leather-trim canvas tote', '米白棕边帆布托特包', 'レザー使いの帆布トート'], '#dfcfb5', [0,1,3], [0,1,2,3], false],
    [['Taupe cloud clutch', '灰褐软皮云朵包', 'トープのギャザークラッチ'], '#9a8272', [1,2,4], [0,1,2,3], false]
  ],
  [
    // Shoes
    [['Wine bow flats', '酒红蝴蝶结芭蕾鞋', 'ボルドーのバレエシューズ'], '#641b2c', [0,1,2], [0,1,2], false],
    [['Black bit loafers', '黑色金扣乐福鞋', '黒のビットローファー'], '#242324', [0,1,3], [1,2,3], true],
    [['Cream retro sneakers', '奶油白复古板鞋', 'クリーム色のローテクスニーカー'], '#e2d8c8', [0,2,3], [0,1,2], false],
    [['Cognac slingbacks', '焦糖棕露跟鞋', 'ブラウンのスリングバックパンプス'], '#9c5229', [1,2,4], [0,1,2], false],
    [['Brown Chelsea boots', '巧克力棕切尔西靴', 'こげ茶のサイドゴアブーツ'], '#482a1f', [0,1,3], [2,3], true],
    [['Black stilettos', '黑色尖头细跟鞋', '黒のピンヒールパンプス'], '#1e1c21', [1,2,4], [0,1,2,3], false],
    [['Silver strap sandals', '银色细带高跟凉鞋', 'シルバーの華奢ストラップサンダル'], '#c5c3c4', [2,4], [0,1], false],
    [['Tan espadrille wedges', '浅棕草编坡跟凉鞋', 'ベージュのジュートウェッジ'], '#c7a37e', [0,2,3], [0,1], false],
    [['Blue Mary Janes', '雾蓝麂皮玛丽珍鞋', 'くすみブルーのメリージェーン'], '#829ab3', [0,1,2], [0,1,2], false],
    [['Cap-toe ballet flats', '米白黑头拼色芭蕾鞋', '白黒バイカラーのバレエシューズ'], '#ecdfca', [0,1,2], [0,1,2], false],
    [['Sand buckle slides', '沙色双扣厚底拖鞋', 'サンド色のダブルベルトサンダル'], '#bd9d7c', [0,3], [0,1], false],
    [['Forest retro runners', '深绿复古跑鞋', '深緑のレトロスニーカー'], '#314d3c', [0,3], [0,1,2,3], false]
  ],
  [
    // Accessories
    [['Tortoise sunglasses', '玳瑁猫眼墨镜', 'べっ甲柄のサングラス'], '#834620', [0,2,3], [0,1,2,3], false],
    [['Gold hoops', '金色圈形耳环', 'ゴールドのフープピアス'], '#d6a650', [1,2,4], [0,1,2,3], true],
    [['Wine silk scarf', '酒红印花丝巾', 'ボルドーの柄シルクスカーフ'], '#83182c', [0,1,2], [1,2,3], false],
    [['Gold bracelet watch', '金色方盘腕表', 'ゴールドの角形腕時計'], '#d6ad65', [0,1,4], [0,1,2,3], false],
    [['Pearl necklace', '单排珍珠项链', '一連パールネックレス'], '#e8daca', [1,2,4], [0,1,2,3], false],
    [['Wide straw hat', '驼色宽檐草帽', 'つば広の麦わら帽子'], '#d9b17c', [0,2,3], [0,1], false],
    [['Chestnut belt', '栗棕金扣皮带', '栗色のレザーベルト'], '#763f27', [0,1,3], [0,1,2,3], true],
    [['Silver cuff', '银色宽手镯', 'シルバーの幅広バングル'], '#c6c4c1', [0,2,4], [0,1,2,3], true],
    [['Navy wool beret', '深蓝羊毛贝雷帽', '紺のウールベレー帽'], '#20233d', [0,2,3], [2,3], false],
    [['Ivory claw clip', '乳白醋酸抓夹', 'アイボリーのバンスクリップ'], '#efdbb6', [0,1,3], [0,1,2,3], true],
    [['Gold coin pendant', '金色硬币吊坠项链', 'ゴールドのコインネックレス'], '#d4a755', [0,2,3], [0,1,2,3], true],
    [['Emerald drops', '祖母绿水滴耳坠', 'エメラルド色のドロップピアス'], '#135638', [2,4], [0,1,2,3], false]
  ]
].flatMap((row, slot) => row.map(([name, color, modes, weather, water], j) => [
  options[slot][j], {slot, j, src:'otbgsa'[slot] + j + '.webp', name, color, modes, weather, water}
])))
