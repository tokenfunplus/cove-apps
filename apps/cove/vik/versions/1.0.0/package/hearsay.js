import { language } from './locale.js';
import { firstWonder, valeSite, skySite, waymarked } from './valley.js';

// Small, optional conversations. The atlas is only consulted, never written.
const accounts = {
  rumble: {
    en: [
      'Was that thunder?',
      'Two beats at a time, come rain or shine. Past the brass rings, take the notch to the north. The birds clear out just before it happens.',
      'Is it safe up there?',
      'I landed in a little meadow between two firs. By the time I finished lunch the whole meadow had walked to the other end of the valley.',
    ],
    zh: [
      '刚刚打雷了？',
      '一重一轻，晴天也响。过了那几道铜环，往北翻过雪鞍，山里的鸟总比你先听见。',
      '你去看过吗？',
      '我飞过去，落在两棵松树之间，坐下来吃了块面包。等我吃完，那片草地已经走到山谷另一头了。',
    ],
    ja: [
      '今のは雷？',
      '晴れても強い音と弱い音が交互に響くんだ。真鍮の輪を過ぎて北の鞍部を越えてごらん。鳥たちが一足先に気づくよ。',
      '行ったことがあるの？',
      '飛んで行って、松の間の草地に降りたよ。パンを食べ終わる頃には、草地ごと谷の反対側まで歩いてた。',
    ],
  },
  hart: {
    en: [
      'Are you stitching a tree?',
      'I thought so too. Beyond the brass rings, past the snowy saddle, I saw bare branches against the sky.',
      'What was it?',
      'Follow the branches down the west wall of the valley. You’ll find a pair of ears.',
    ],
    zh: [
      '你绣的是棵树吗？',
      '我头一眼也以为是。过了星仪遗址，翻过北边的雪脊，就看见几根枯枝伸在天上。',
      '后来呢？',
      '你顺着谷地西边的石壁往下瞧。哪有树还长着一对耳朵的？',
    ],
    ja: [
      '木の刺繍？',
      '私も初めはそう思ったわ。天球儀の北の雪の峠を越えると、空に枯れ枝が伸びているの。',
      '木じゃないの？',
      '谷の西の岩壁で、枝の根元を見てごらん。耳が二つあるのよ。',
    ],
  },
  spray: {
    en: [
      'What spooked the cows?',
      'A whole flock flew up the valley. One of their feathers came down by Three Falls. Well, I say down…',
      'Which way did it go?',
      'Up! Right through the rainbow. Stand by the middle fall and watch the stones in the spray.',
    ],
    zh: [
      '牛群怎么受惊了？',
      '一群鸟贴着草尖飞过去了。我追到三叠瀑布，看见一根羽毛落下来。说是落下来……',
      '然后呢？',
      '它又往天上飘啦！就在彩虹底下。你到中间那道瀑布前，看看水雾里的石堆。',
    ],
    ja: [
      '牛たち、何に驚いたの？',
      '鳥の群れが草すれすれに飛んでね。三段の滝まで追ったら、羽根が一枚落ちてきたの。落ちたっていうか……。',
      'どうなったの？',
      '虹を抜けて、空に昇ったのよ！ 真ん中の滝の前、しぶきの中の石積みを見てごらん。',
    ],
  },
  summit: {
    en: [
      'What was that shadow?',
      'Too wide for an eagle, wasn’t it? I saw one turn over Nordhorn once. Two tails, trailing gold.',
      'Where did it go?',
      'North, over the snow. I followed its shadow down the other side till I saw blue water between my boots.',
    ],
    zh: [
      '什么东西飞过去了？',
      '那影子比鹰宽得多吧？我在诺德峰顶见过一条，身后拖着两条金尾巴。',
      '它往哪儿飞了？',
      '绕过峰顶，往北去了。我顺着影子往山背面走，低头一看，两只靴子之间露出一片蓝。',
    ],
    ja: [
      '今の影は何？',
      'ワシにしちゃ大きいだろう？ ノルトホルンの頂で見たやつは金の尾を二本も引いてたよ。',
      'どこへ飛んだの？',
      '峰を回って北へ。影を追って雪の斜面を下りたら、両足の間に青い水が見えたんだ。',
    ],
  },
  rising: {
    en: [
      'Do fish ever fly?',
      'I packed a net for the lake beyond Nordhorn. Should’ve packed a kite. The gold one was swimming in the sky.',
      'How do I get close?',
      'Face north from the south shore. Open your wings and let the wind take you. I saw it vanish under a tree above the clouds.',
    ],
    zh: [
      '鱼也会飞吗？',
      '上回去诺德峰背后钓鱼，我带错家伙了。该带风筝的。那条金色的大鱼在天上游呢。',
      '怎么才能靠近它？',
      '站在湖南岸，朝北展开翅膀，别使劲，让风托着你。它最后钻进了云上的树荫里。',
    ],
    ja: [
      '魚も飛ぶの？',
      'ノルトホルンの向こうの湖に網を持って行ったんだが、凧のほうがよかった。金の魚が空を泳いでたよ。',
      '近くで見るには？',
      '湖の南岸から北を向いて翼を広げ、風に身を任せるんだ。あいつは雲の上の木陰に消えたよ。',
    ],
  },
  ovens: {
    en: [
      'Where did you learn to bake?',
      'Over the ridge. My first morning I took the wrong path by the lake. The smell of burning rye saved me.',
      'How do I find the ovens?',
      'Take the east shore and look above the trees. Three or four chimneys are always going, even in summer.',
    ],
    zh: [
      '你在哪儿学的烤面包？',
      '雪山那头。头一天去，我在湖边拐错了弯。幸亏师傅烤焦了一炉黑麦面包，隔老远都闻得到。',
      '那间面包房怎么走？',
      '沿湖东岸走，抬头看看树梢。就算是大夏天，也总有三四道炊烟冒出来。',
    ],
    ja: [
      'パン作りはどこで覚えたの？',
      '雪山の向こうよ。初日に湖のほとりで道を間違えたの。先生がライ麦パンを焦がしてくれて助かったわ。',
      'その窯はどこ？',
      '湖の東岸を歩いて、梢の上を見て。夏でも三つ、四つと煙が上がってるわ。',
    ],
  },
  crossing: {
    en: [
      'Who needs all that rope?',
      'A winter’s worth of snow will wear through a whole coil on the crossing beyond the lake.',
      'Where’s the crossing?',
      'Go round the west shore past the twin falls. Listen for the terns. They dive into the gorge just where the planks begin.',
    ],
    zh: [
      '这么多绳子给谁用？',
      '给雪山那头修桥的人。湖那边有条峡谷，桥上的绳子过一个冬天就能磨坏一整捆。',
      '桥在哪儿？',
      '绕湖西岸走，过了两道并排的瀑布，留心看燕鸥。它们往峡谷里一扎，底下就是桥头。',
    ],
    ja: [
      'そんなにたくさんの縄、何に使うの？',
      '山向こうの湖の奥に谷があってね。橋の縄がひと冬でひと巻き分も擦り切れるんだ。',
      '橋はどこにあるの？',
      '湖の西を回って、並んだ二筋の滝を過ぎたら、アジサシを見てごらん。谷へ飛び込む真下が橋のたもとさ。',
    ],
  },
  rings: {
    en: [
      'What’s on that seal?',
      'Three gold rings. I used to think it was a drawing of the sun until I saw the thing turn.',
      'Where did you see it?',
      'Cross the rope bridge and look a little to your left. Follow the terns. The light catches on the brass between the pillars.',
    ],
    zh: [
      '邮戳上画的是什么？',
      '三个金圈。我一直以为画的是太阳，直到亲眼看见那东西在转。',
      '在哪儿看到的？',
      '过了吊桥，往左前方看。跟着燕鸥走，石柱之间偶尔会闪一下，那是阳光照到了黄铜。',
    ],
    ja: [
      'その消印の絵は何？',
      '金の輪が三つ。てっきり太陽だと思ってたよ。あれが回るのを見るまではね。',
      'どこで見たの？',
      '吊り橋を渡って左前方だ。アジサシについていくと石柱の間が時々光る。真鍮に日が当たるんだ。',
    ],
  },
  lanterns: {
    en: [
      'Where do the terns sleep?',
      'They used to keep us up all night here. Then they took a liking to the ropes over the gorge.',
      'Can I get there from here?',
      'Walk west past the jetty and keep the lake on your left. Where the path turns north, watch for white wings.',
    ],
    zh: [
      '燕鸥晚上在哪儿睡？',
      '以前就在我窗台上，一宿都吵得人睡不着。后来它们看上了峡谷上方的绳索。',
      '从这儿能走到吗？',
      '过了小码头往西，沿着湖的北岸走。小路拐向北边的时候，看看有没有白翅膀。',
    ],
    ja: [
      'アジサシはどこで眠るの？',
      '前はうちの窓辺。一晩中にぎやかだったわ。今は谷に渡した縄がお気に入りみたい。',
      'ここから歩いて行ける？',
      '桟橋を過ぎて西へ。湖を左手に歩いて、道が北へ曲がるところで白い翼を探してみて。',
    ],
  },
};

const trails = {
  0: {
    en: [
      'A second bell beyond the eastern ridge?',
      'Granddad used to walk right across the lake to buy bread.',
      'He walked on water?',
      'On stone. Ring the bell and take a look below the north rail.',
    ],
    zh: [
      '翻过东边的山，还有一座湖心钟楼？',
      '我爷爷小时候，每天走过湖去买面包。',
      '他能在水上走？',
      '他说脚底是石板。你去敲敲钟，再到楼下北边瞧瞧。',
    ],
    ja: [
      '東の山を越えた湖にも鐘があるの？',
      'うちの爺さんは湖を歩いてパンを買いに行ったそうよ。',
      '水の上を歩いたの？',
      '足元は石畳だって。鐘を鳴らして下の階の北側を見てみて。',
    ],
  },
  1: {
    en: [
      'A sail in the snow?',
      'Look northwest from the icefield hut. The terns circle a red sail.',
      'Can I get up there?',
      'There’s a rope ladder hanging from the keel. I heard singing when I turned the helm.',
    ],
    zh: [
      '雪地里有船帆？',
      '从冰原小屋往西北看，燕鸥绕着一面红帆打转。',
      '怎么上去？',
      '船底垂着一架绳梯。我转了转船舵，听见冰里有歌声。',
    ],
    ja: [
      '雪に帆が？',
      '氷原の小屋から北西を見て。アジサシが赤い帆の上を飛んでる。',
      '登れる？',
      '船底に縄ばしごがある。舵を回したら氷の中で歌が聞こえたよ。',
    ],
  },
  2: {
    en: [
      'Why is the bridge wet?',
      'The river splashes up from below. Fish go right up into the clouds to the east.',
      'How do they come down?',
      'Try your wings over the water. If you find out, tell me.',
    ],
    zh: [
      '吊桥上怎么湿漉漉的？',
      '桥东边，鱼都顺着水游到云上了。',
      '它们怎么下来？',
      '你在水上张开翅膀跟过去看看。回来记得告诉我。',
    ],
    ja: [
      '橋が濡れてるのは？',
      '橋の東で魚が川を昇って雲まで泳いでいくんだ。',
      '帰りはどうするの？',
      '川の上で翼を広げてみて。わかったら教えてくれよ。',
    ],
  },
  3: {
    en: [
      'Hoofbeats above the ridge?',
      'I heard them from the tall walker’s shoulder. A white stag was running east.',
      'Was there a path?',
      'Just frost. I called my pony and she stepped right onto it.',
    ],
    zh: [
      '山脊上有蹄声？',
      '我在大个子肩上听见的。白鹿正往东跑呢。',
      '天上也有路吗？',
      '一层薄冰。我唤来小马，它想也没想就踩了上去。',
    ],
    ja: [
      '尾根の上からひづめの音が？',
      '巨人の肩で聞いたよ。白い鹿が東へ走っていた。',
      '空にも道が？',
      '薄い氷だよ。馬を呼んだらためらわずに渡っていった。',
    ],
  },
  6: {
    en: [
      'Still fishing beyond the eastern ridge?',
      'I tied my boat to a tree and woke up at the other end of the lake.',
      'Was there a storm?',
      'No wind at all. Try rowing to the pines on the east side.',
    ],
    zh: [
      '你还去东山背后的湖上钓鱼吗？',
      '我把船系在一棵树上，醒来竟然到了湖的另一头。',
      '刮风了吗？',
      '一丝风都没有。你划到湖东边那片松林看看。',
    ],
    ja: [
      '東の山の向こうの湖で釣りを？',
      '木に舟をつないで昼寝したら、湖の反対側にいたんだ。',
      '風のせい？',
      '無風だったよ。東の松林まで漕いでみな。',
    ],
  },
  7: {
    en: [
      'Is that pollen?',
      'A snowflake. In midsummer! The birches to the east are covered in it.',
      'Which way?',
      'Cross the ridge beyond the birches. Look down toward the eastern lake.',
    ],
    zh: [
      '这是花粉吗？',
      '是雪花。大夏天的，东边那片林子里正下雪呢。',
      '从哪边走？',
      '穿过白桦林，翻过山脊，往东边的湖岸看。',
    ],
    ja: [
      '花粉かな？',
      '雪だよ。真夏なのに東の林は雪だらけだ。',
      'どっちから行く？',
      '白樺の森の先の尾根を越えたら、東の湖を見下ろしてごらん。',
    ],
  },
  12: {
    en: [
      'Is that another bell?',
      'The one on the southern ridge rings all by itself.',
      'Even in the quiet?',
      'Only when the wind blows. Go southwest from the tor and follow the sound.',
    ],
    zh: [
      '还有一口钟？',
      '南边山上的钟会自己响。',
      '没人的时候也响？',
      '风来的时候才响。从南岩峰往西南走，听着钟声走。',
    ],
    ja: [
      'もう一つ鐘が？',
      '南の尾根にひとりでに鳴る鐘があるんだ。',
      '誰もいなくても？',
      '風が吹く時だけね。南の岩峰から南西へ、音をたどって。',
    ],
  },
  4: {
    en: [
      'Where did that bone come from?',
      'The houses west of the high lake have ribs for rafters.',
      'Whose ribs?',
      'A whale, or so the innkeeper insists. Follow the west bank beyond the last bend.',
    ],
    zh: [
      '你这根骨头是哪儿来的？',
      '北边山湖的西岸，有人拿肋骨当房梁。',
      '什么动物的肋骨？',
      '店主坚持说是鲸鱼。沿湖西岸绕过最后一道弯，你自己去看看。',
    ],
    ja: [
      'その骨はどこから？',
      '山の湖の西で、肋骨を屋根の梁にしてる家があるの。',
      '何の骨？',
      '宿の主人は鯨だって。西岸の最後の曲がり角の先よ。',
    ],
  },
  5: {
    en: [
      'Do pine cones fly?',
      'Once, near the hanging bridge, one fell up past my nose.',
      'Which side of the bridge?',
      'West. Look up beneath the rock, then circle round with your wings open.',
    ],
    zh: [
      '松果会飞？',
      '在吊桥旁，有颗松果贴着我的鼻子向上掉。',
      '桥的哪一边？',
      '西边。抬头看看岩石底下，再张开翅膀绕过去。',
    ],
    ja: [
      '松ぼっくりが飛ぶの？',
      '吊り橋で鼻先を上に落ちていったよ。',
      '橋のどっち側？',
      '西だ。岩の下から見上げて、それから翼で回り込んでごらん。',
    ],
  },
  8: {
    en: [
      'Why avoid the east wall?',
      'The shadow follows me, even if I double back.',
      'Where did you see it?',
      'Far east of the walking hills. The stars come out early there.',
    ],
    zh: [
      '你为什么避开东边那面山壁？',
      '我掉头，它也掉头。',
      '在哪见到的？',
      '会走路的山丘往东很远的地方。那儿的星星出来得特别早。',
    ],
    ja: [
      '東の崖はなぜ避けるの？',
      '引き返すと影も引き返すんだ。',
      'どの辺り？',
      '歩く丘からずっと東だよ。星が早く出る場所さ。',
    ],
  },
  10: {
    en: [
      'Could you jump onto a roof?',
      'Easily, beyond the east end of the gorge.',
      'How?',
      'I followed a stream uphill past the village. The stones weren’t touching the ground.',
    ],
    zh: [
      '你能跳到屋顶上？',
      '峡谷尽头再往东去，轻而易举。',
      '怎么跳？',
      '我从村口顺水往山上走，走到连石头都不沾地的地方。',
    ],
    ja: [
      '屋根まで跳べるの？',
      '峡谷の東の果てならね。',
      'どうやって？',
      '村の先、小川をさかのぼって石まで宙に浮いているところへ。',
    ],
  },
  11: {
    en: [
      'How big are their cups?',
      'You could sail a boat in one! They left them east of the stone sentries.',
      'Did you climb up?',
      'A gust lifted me from the south side. Mind the claws past the table.',
    ],
    zh: [
      '他们的杯子有多大？',
      '能划船呢！石头守卫东边就有两只。',
      '你爬上去了？',
      '南边一阵风把我送上去了。小心桌子那头的大钳子。',
    ],
    ja: [
      'どのくらい大きな杯？',
      '舟を浮かべられるほどさ。石の見張りの東に二つある。',
      '登ったの？',
      '南の風に運ばれたよ。机の向こうのハサミには気をつけて。',
    ],
  },
  13: {
    en: [
      'What makes that mist?',
      'Two little clouds puff out together, west of the glacier.',
      'A hot spring?',
      'Perhaps. I’ve never seen a spring with teeth before.',
    ],
    zh: [
      '冰川西边的雾是怎么来的？',
      '每次都冒两团，隔一小会儿再冒两团。',
      '是温泉吗？',
      '也许吧。我还没见过长着牙的温泉呢。',
    ],
    ja: [
      '氷河の西の霧は何？',
      '二つずつ噴き出すんだ。しばらくして、また二つ。',
      '温泉かな？',
      'そうかもね。牙の生えた温泉は初めてだけど。',
    ],
  },
  14: {
    en: [
      'What lights the pass?',
      'Two sailors hold pale fires beyond the turning rings.',
      'Do they let people pass?',
      'Walk between them. They’ve stood there longer than the village has.',
    ],
    zh: [
      '山口的灯是谁点的？',
      '转动的金环后面，有两个水手各捧着一盏灯。',
      '他们让人过去吗？',
      '从两人中间走就好。他们站在那儿的时候，村子还没建呢。',
    ],
    ja: [
      '峠を照らすのは？',
      '回る金の輪の向こう、二人の船乗りが灯を掲げている。',
      '通してくれるの？',
      '二人の間を進んで。村ができる前からあそこにいるよ。',
    ],
  },
};
export function localStory(id, p, seen) {
  if (!seen) return;
  // Let villagers retain their earlier leads. A second visit can point
  // toward an unseen place without creating a journal or map marker.
  const leads =
    [
      [7, 4],
      [0, 14],
      [6, 5],
      [1, 13],
      [2, 10],
      [12, 11],
      [3, 8],
      [4, 14],
      [11, 13],
    ][id] || [];
  const lead = leads.find((k) => !seen.has(firstWonder + k));
  if (
    p.memory &&
    p.time > 0 &&
    (p.canGlide || id === 1 || id === 2) &&
    trails[lead] &&
    (p.bellRung || seen.has(11) || id === 1 || id === 2 || id === 0)
  )
    return trails[lead][language()];
  const missing = (offset) => !seen.has(waymarked + offset);
  const spray = !p.canGlide && 'spray';
  const island = !seen.has(skySite) && 'rising';
  const summit = missing(0) && 'summit';
  const east = missing(1) && 'ovens';
  const west = missing(2) && 'crossing';
  const rings = missing(3) && 'rings';
  const rumble = !seen.has(valeSite) && 'rumble';
  const hart = !seen.has(valeSite + 1) && 'hart';
  const key = [
    spray || summit || east,
    summit || west,
    island || west,
    spray || island,
    west || rings,
    east || spray,
    (west && !summit ? west : rings) || summit || rumble,
    (west && 'lanterns') || hart || island,
    rings || rumble || hart || island,
  ][id];
  return key ? accounts[key][language()] : undefined;
}
