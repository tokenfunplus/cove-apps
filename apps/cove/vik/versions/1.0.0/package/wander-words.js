import { language } from './locale.js';
export function pick(en, zh, ja) {
  const code = language();
  return code === 'zh' ? zh : code === 'ja' ? ja : en;
}

// Names, occupations, greetings, observations and delivery replies are tied to a stop.
export const correspondence = [
  [
    ['Astrid', '阿斯特丽德', 'アストリッド'],
    ['Meadow florist', '牧场花商', '牧場の花屋'],
    [
      'Mind the petals. I tuck a flower into every letter I send.',
      '小心花瓣呀。我寄出的每封信里都夹着一朵花。',
      '花びらを落とさないでね。手紙にはいつも一輪、花を挟むの。',
    ],
    [
      'I saw a feather ride the heat above a grass fire. I wonder how much it could carry.',
      '我看见羽毛借着草地上的火往上飘。那股热风能托起多重的东西呢？',
      '草が燃えたら羽根がふわっと浮いたの。あの熱い風、人も運べるかな。',
    ],
    [
      'I saved a violet for my reply.',
      '回信里就夹这朵紫罗兰吧。',
      'お返事にはこのスミレを挟もうかしら。',
    ],
  ],
  [
    ['Rune', '鲁内', 'ルーネ'],
    ['Ridge courier', '山脊信使', '尾根の郵便屋'],
    [
      'Letters from the pasture smell of wild thyme. I know them before I see the seal.',
      '牧场寄来的信带着百里香味，闻一闻就知道了。',
      '牧場からの便りはタイムの香りがする。封を見なくてもわかるよ。',
    ],
    [
      'Watch the red pennant. The wind carries a grass fire in the same direction.',
      '看看红旗吧。草地上的火也会顺着风走。',
      '赤い旗の向きに気をつけて。草火もあっちに流れるよ。',
    ],
    [
      'For me? I nearly put it in the mailbag!',
      '给我的？差点又装进邮袋里了！',
      '僕宛て？ 危うく配達に出るところだったよ！',
    ],
  ],
  [
    ['Freja', '芙蕾雅', 'フレイヤ'],
    ['Baker', '面包师', 'パン職人'],
    [
      'You caught me between rounds. The rye is still warm.',
      '来得正好，这一篮黑麦面包还热乎着呢。',
      'いいところに来たね。ライ麦パン、まだ温かいよ。',
    ],
    [
      'Once the lake freezes I can walk the morning loaves straight across. Heat opens a hole in a blink, though.',
      '湖面结冰，我就能抄近路送面包了。可别让火碰到冰，一下就化开了。',
      '湖が凍れば対岸までパンを運べるよ。火が触れるとあっという間に解けるけど。',
    ],
    [
      'Oh! Let me get the dough off my hands.',
      '哎呀，等我擦擦手，手上全是面团！',
      'あっ、ちょっと待って。両手が生地だらけ！',
    ],
  ],
  [
    ['Tor', '托尔', 'トール'],
    ['Woodcutter', '伐木人', '木こり'],
    [
      'I’m waiting for a straight trunk. A crooked bridge is hard on the ankles.',
      '我在找一棵笔直的树。走歪歪扭扭的独木桥可费脚。',
      'まっすぐな木を探してるんだ。曲がった丸太の橋じゃ足をくじくからな。',
    ],
    [
      'Fell a tall tree across a gap and you’ve got a bridge. Make sure the far bank is within reach.',
      '把大树朝对岸砍倒，就能架座桥。先看看树够不够长。',
      '谷に向かって木を倒せば橋になる。向こう岸に届く長さか、先に見ておきな。',
    ],
    [
      'Thanks. I’ll read it on my favourite stump.',
      '谢啦。我去那截老树桩上坐着慢慢看。',
      'ありがとな。いつもの切り株でゆっくり読むよ。',
    ],
  ],
  [
    ['Trygve', '特里格韦', 'トリグヴェ'],
    ['Moor runner', '荒原跑信人', '荒野の走り手'],
    [
      'I count the hills on the way out and the letters on the way home.',
      '去的时候数山头，回来的时候数信封。',
      '行きは丘を、帰りは手紙を数えるんだ。',
    ],
    [
      'A gust behind you can turn a little fire into a long one. Wet grass makes a safer path.',
      '一阵风就能把小火拉成长长的一道。先弄湿要走的草地吧。',
      '風ひとつで小さな火が長く伸びる。通り道の草を先に濡らしておくといいよ。',
    ],
    [
      'I’ll walk the next hill so I can read this.',
      '下个坡我就不跑了，边走边看！',
      '次の坂は歩こう。これを読みながらね。',
    ],
  ],
  [
    ['Solveig', '索尔薇', 'ソルヴェイ'],
    ['Herbalist', '采药人', '薬草師'],
    [
      'The birches are noisy today. Did you hear that hollow one?',
      '今天的桦树林真热闹。你听见那棵空心树的声音了吗？',
      '白樺がよく鳴る日ね。あのうろのある木の音、聞こえた？',
    ],
    [
      'I wet the moss before I work by the fire. It keeps the embers from spreading.',
      '生火前我都会把苔藓打湿，免得火星蔓延。',
      '火を使う前に苔を濡らすの。火の粉が散っても燃え広がらないようにね。',
    ],
    [
      'My reply will smell of mint again.',
      '我的回信呀，怕是又得带股薄荷味了。',
      '返事はまたミントの香りになりそうね。',
    ],
  ],
  [
    ['Halvor', '哈尔沃', 'ハルヴォル'],
    ['Gate carpenter', '石门峡木匠', '峡谷の大工'],
    [
      'I’m measuring the pass. You’d be surprised how often a single log is enough.',
      '我在量峡谷的宽窄。许多地方一根木头就能跨过去。',
      '谷幅を測ってる。丸太一本で届く所も案外多いんだ。',
    ],
    [
      'For a crossing, pick a tree close to the edge. A short trunk leaves you a long jump.',
      '搭桥要选靠近岸边的树，不然最后那一步可得跳老远。',
      '橋にするなら岸に近い木だ。短いと最後に大跳びしなきゃならん。',
    ],
    [
      'This chisel makes a fine letter opener.',
      '瞧，这把凿子拆信也挺顺手。',
      'ほら、このノミは封を切るのにもいいんだ。',
    ],
  ],
  [
    ['Bjarne', '比亚内', 'ビャルネ'],
    ['Lake angler', '湖边钓客', '湖の釣り人'],
    [
      'No fish yet. Plenty of sky in my bucket, though.',
      '还没钓到鱼，桶里倒是装满了蓝天。',
      'まだ釣れんよ。桶には青空がいっぱいだけどな。',
    ],
    [
      'A spark spreads over wet ground. Keep your feet dry if you try it.',
      '火花落到湿地上，电就传开了。试之前先看看脚下。',
      '濡れた地面には電気が走る。試すなら足元をよく見な。',
    ],
    [
      'Best catch I’ve had all day!',
      '嘿，今天最大的收获是这封信！',
      '今日一番の大物だな、こりゃ！',
    ],
  ],
  [
    ['Otto', '奥托', 'オットー'],
    ['Cliff messenger', '崖间信使', '断崖の飛脚'],
    [
      'Listen. Every gust plays a different note between those pillars.',
      '听。每阵风吹过石柱，声音都不一样。',
      '聞いて。石柱の間を抜ける風は、一度だって同じ音で鳴らないよ。',
    ],
    [
      'Mail travels faster with a tailwind. Each delivery gives you three minutes of it.',
      '送完信就有三分钟顺风，跑起来可快了。',
      '届け終わると三分間の追い風さ。走るのが速くなるよ。',
    ],
    [
      'I read aloud and the cliffs read it back.',
      '我念一遍，山崖就跟着念一遍。',
      '声に出して読むと、崖がもう一度読んでくれるよ。',
    ],
  ],
  [
    ['Ylva', '伊尔娃', 'ユルヴァ'],
    ['Seed gatherer', '采种人', '種拾い'],
    [
      'A pine seed rode the wind all the way into my sleeve.',
      '一颗松子乘风飘进了我的衣袖。',
      '風に乗って松の種が袖の中まで飛んできたの。',
    ],
    [
      'Up here I save the horn for the gap between two rising currents.',
      '在高处飞，我会把号角留到两股上升气流的空隙再吹。',
      '高い所では、上昇気流と上昇気流の隙間で角笛を吹くの。',
    ],
    [
      'This envelope’s just right for pine seeds!',
      '信封我也留着，正好装松子！',
      '封筒も取っておこう。松の種を入れるのにぴったり！',
    ],
  ],
  [
    ['Sten', '斯滕', 'ステン'],
    ['Ice scout', '冰原向导', '氷原の案内人'],
    [
      'The blue here changes by the hour. I’ve stopped trying to paint it.',
      '这里的蓝色每时每刻都在变化。我早就不试着把它画下来了。',
      'ここの青は刻々と変わる。絵にするのはもう諦めたよ。',
    ],
    [
      'If you need ice where there’s no lake, try wetting the ground first.',
      '没有湖的时候也能造冰，先淋湿一块地试试。',
      '湖がなくても、地面を濡らしてから凍らせてごらん。',
    ],
    [
      'I could never mix a blue like this ink.',
      '这墨水的蓝，我调了好久都没调出来。',
      'このインクの青、絵の具じゃ出せなかったんだ。',
    ],
  ],
  [
    ['Dagny', '达格妮', 'ダグニー'],
    ['Dune botanist', '沙丘植物学家', '砂丘の植物学者'],
    [
      'Most days the sand gets into my ink. Today it’s the other way round.',
      '平时都是沙子掉进墨水里。今天倒过来了。',
      'いつもはインクに砂が入るけど、今日は逆になっちゃった。',
    ],
    [
      'Some letters cross the whole valley unopened. Look in your pack for the direction and distance.',
      '信封上写着方向和距离。迷了路就翻翻背包，信不用拆。',
      '封筒に方角と距離が書いてあるよ。迷ったらバッグを見てね。',
    ],
    [
      'A whole page without a grain of sand!',
      '整张信纸上连一粒沙都没有，真难得！',
      '紙に砂が一粒もついてない！ 珍しいわね。',
    ],
  ],
  [
    ['Alva', '阿尔娃', 'アルヴァ'],
    ['Spring keeper', '守泉人', '泉の番人'],
    [
      'I carry a little water uphill each morning. It all finds its way back.',
      '每天早晨我都提一点水上山。它们最终都会流回来。',
      '毎朝少しずつ上へ水を運ぶの。みんなここへ帰ってくるけどね。',
    ],
    [
      'A little heat on water raises a cloud of steam. My glasses fog over in a heartbeat.',
      '水面遇热就升起一团蒸汽。眼镜一下子就白了。',
      '水に熱を加えると湯気が立つの。眼鏡がすぐ曇るよ。',
    ],
    [
      'Let me wipe the steam off my glasses.',
      '让我先擦擦眼镜，雾蒙蒙的，一个字都看不清。',
      'まずは眼鏡を拭かなくちゃ。湯気で字が見えないの。',
    ],
  ],
  [
    ['Finn', '芬恩', 'フィン'],
    ['Star watcher', '观星人', '星を読む人'],
    [
      'One day I’ll find the other half of that fallen star.',
      '总有一天我会找到那颗陨星的另一半。',
      'いつかあの星のもう半分を見つけてみせるさ。',
    ],
    [
      'I keep every postmark. Carry a letter to each lantern and you’ll have the whole set.',
      '每一枚邮戳我都留着。给每盏邮灯送一封信就能集齐。',
      '消印を全部取ってあるんだ。どのランタンにも一通ずつ届ければ揃うよ。',
    ],
    [
      'I’ll tuck this in with my star charts.',
      '这封信，就夹在我的星图里吧。',
      'この手紙は星図に挟んでおこう。',
    ],
  ],
  [
    ['Egil', '埃吉尔', 'エギル'],
    ['Reef angler', '礁边渔夫', '礁の漁師'],
    [
      'There’s salt in every crease of this paper.',
      '这张纸的每一道褶子里都有盐。',
      'この紙の折り目、どこを開いても塩が残ってる。',
    ],
    [
      'A sea dragon will take you beneath the waves. Give it room to dive.',
      '海龙能带你潜到海面下。先游到水深些的地方。',
      '海竜なら波の下へ連れていってくれる。深い所まで泳いでから潜るんだ。',
    ],
    [
      'All this way and the paper’s still dry!',
      '一路送到礁边，纸还是干的！有一手。',
      'ここまで来て紙が乾いてるとは。やるなあ。',
    ],
  ],
  [
    ['Frida', '弗里达', 'フリーダ'],
    ['Coral artist', '珊瑚画师', 'サンゴの絵描き'],
    [
      'My paintbox is full, and I’m still missing half the colours of this lagoon.',
      '颜料盒满了，还不够装下这片泻湖一半的颜色。',
      '絵の具箱がいっぱいでも、この礁湖の色の半分にも足りないの。',
    ],
    [
      'The red pennant is easier to see from the rim of the lagoon. I follow it home.',
      '从泻湖边缘最容易看见红旗。我就靠它认路回家。',
      '礁湖の縁に上がると、赤い旗がよく見える。帰り道の目印よ。',
    ],
    [
      'That seal! I’ll paint it before I open this.',
      '这火漆印真好看！等我画下来再拆。',
      'きれいな封蝋！ 開ける前に描いておくわ。',
    ],
  ],
];

export const hearsay = {
  carry: [
    'It rang once when a gust swept embers right across the bowl.',
    '有回风把火星吹过钟碗，钟就响了。',
    '前に風が火の粉を鐘まで運んだ時、一度だけ鳴ったよ。',
  ],
  steam: [
    'The last time it sang, there was steam rising from the bowl.',
    '上次它响起来时，碗里正冒着蒸汽。',
    '前に鳴った時、器から湯気が立っていたよ。',
  ],
  charge: [
    'Even a little spark can travel across a film of water.',
    '哪怕只有薄薄一层水，电也能传过去。',
    'ほんの薄い水の膜でも電気が伝わるよ。',
  ],
  frost: [
    'Once I saw my reflection trapped in the bowl, right as it rang.',
    '钟响的那一刻，我的倒影冻在了碗里。',
    '鐘が鳴った瞬間、器の水に映る顔が凍ったの。',
  ],
  thaw: [
    'That clapper sticks. Give it a coat of frost, then warm it up.',
    '钟舌容易卡住。先让它结霜，再暖一暖。',
    '鐘の舌が引っかかるんだ。いったん凍らせてから温めてみて。',
  ],
};
