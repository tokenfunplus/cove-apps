// Localized field notes in display order.
const Species = (() => [
  {name:['星芽','Starbud','星の芽'],note:['以微光为食。冲刺可摆脱减速，脉冲能吸来附近的食物。','It feeds on light. Dash to break a slow, or pulse to draw in nearby food.','光を食べて育つ。減速はダッシュで振り切り、近くの餌はパルスで集めよう。']},
  {name:['藻灯籽','Sunseed','ヒカリノミ'],note:['用绿膜收集日光。你游近时，它也不会逃。','Its green skin collects sunlight. It keeps drifting even when you draw close.','緑の膜で日差しを集める。近づいても逃げない。']},
  {name:['琉璃铃','Glassbell','ルリスズ'],note:['成群的蓝铃会四散而逃。对准队伍中央冲刺。','Blue bells scatter when startled. Dash through the middle of the shoal.','驚くと散り散りになる。群れの真ん中を狙ってダッシュ。']},
  {name:['金线虾','Goldstitch','キヌイトエビ'],note:['尾巴一弹一停，像金线穿水。趁它减速时追上去。','Its tail stitches gold through the water. Catch it in the lull between flicks.','尾が引く金の糸を追い、ひと蹴りごとの隙を狙う。']},
  {name:['桃花水母','Peachbell','モモクラゲ'],note:['花瓣收拢前会停住。侧游躲开随后射出的刺。','A pulse of its petals fires a dart. Slip sideways when it stops.','花びらが止まると針が飛ぶ。横へ泳いでかわそう。']},
  {name:['紫棘球','Thistle Orb','ムラサキイガ'],note:['小小的刺球也有毒。先用脉冲震晕，再吞下。','Even small ones sting. Stun one with a pulse before you swallow it.','小さくても毒がある。パルスで気絶させてから食べよう。']},
  {name:['绯梭','Scarlet Lance','ヒイロヤリ'],note:['一旦出击就无法拐弯。守卫形态有三枚环绕的护核。','It cannot turn mid-charge. Its guardian form has three orbiting cores.','突進中は曲がれない。守護者になると三つの核をまとう。']},
  {name:['嫩叶海马','Leaf Pony','ワカバタツ'],note:['叶鳍忽快忽慢。发现一只，附近可能还有两只。','Its leaf fins beat in bursts. Where you spot one, look for two more.','葉のひれを緩急つけて動かす。一匹見つけたら仲間も探そう。']},
  {name:['琥珀百足','Ambercoil','コハクムカデ'],note:['会抢先吃掉小生物。它饱餐后，身旁会留下碎屑。','It hunts smaller drifters. Follow at a distance and gather the scraps it leaves.','小さな獲物を追う。少し離れて、食べ残しを拾おう。']},
  {name:['潮纹鳐','Tidewing','シオナミエイ'],note:['宽鳍下藏着惊人的爆发力。它停住时避开正前方。','Its broad fins power a sudden charge. Leave its path when it holds still.','大きなひれで一気に突進する。止まったら正面を離れよう。']},
  {name:['紫囊盏','Violet Bladder','フジブクロ'],note:['毒囊能远射。靠近后用脉冲同时清除毒弹、震晕本体。','A pulse at close range clears its shots and stuns the venom sac.','近くでパルスを放てば、毒弾を消しながら本体を気絶させられる。']},
  {name:['棱光龟','Prismback','プリズムガメ'],note:['金壳折射微光。它游得慢，等长大些再回来。','Its shell splits the light. Slow enough to leave and hunt again once you grow.','甲羅が光を虹色に分ける。泳ぎは遅い。大きくなってから狙おう。']},
  {name:['赤影乌贼','Shade Squid','アカカゲイカ'],note:['常静候猎物。守卫形态会射出一圈飞刺，从空隙穿过。','It waits in ambush. Slip between the darts of its guardian form’s circular volley.','じっと獲物を待つ。守護者の放つ針の輪は隙間を抜けよう。']},
  {name:['冰轮螺','Frostwheel','コオリマキ'],note:['螺壳如水晶。体型相近时，用脉冲震晕它更易吞噬。','Its shell gleams like crystal. A pulse makes it easier to swallow at a similar size.','水晶のような殻を持つ。同じ大きさならパルスで食べやすくなる。']},
  {name:['铜梳鳗','Coppercomb','アカガネウナギ'],note:['梳齿般的鳍有时结队出现。别为追一条撞上同伴。','Its comb fins sometimes travel in company. Check behind it before chasing.','櫛のようなひれが目印。追う前に、近くの仲間を確かめよう。']},
  {name:['绛伞群母','Rose Siphon','ベニガサ'],note:['有毒，三发齐射。用脉冲打断蓄力，趁机撤退。','Its venomous fan fires three shots. Interrupt the windup with a pulse and retreat.','毒を持ち三発同時に放つ。パルスで構えを崩し、距離を取ろう。']},
  {name:['烬灯鮟鱇','Cinder Maw','オキビアンコウ'],note:['灯饵下藏着巨口。守卫形态会一边突进一边向四周射击。','A lure hangs above its jaws. As a guardian it charges and fires in all directions.','灯の下には大きな口。守護者になると突進しながら全方向へ撃つ。']},
  {name:['月蓝龙','Moonwake','ツキアオリュウ'],note:['追击时游速骤增。等它锁定方向，再横向冲刺。','It gains speed in pursuit. Let it line up a charge, then dash across its path.','追うほどに速く泳ぐ。狙いを定めたら横へダッシュ。']},
  {name:['深渊王冠','Abyssal Crown','深淵の王冠'],note:['吞下六枚护核，十秒内触碰本体。迟一步，它就会再生一枚。','Eat all six cores and reach its body within ten seconds, before a core regrows.','六つの核を食べ、十秒以内に本体へ。遅れると核が一つ再生する。']}
])()
