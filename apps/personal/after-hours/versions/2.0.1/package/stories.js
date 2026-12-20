'use strict'

const stories=()=>[
  {
    name:T('Rooftop Duet','天台二重奏','屋上のデュオ'),
    letter:T(
      'Jazz practice in my rooftop room. Tokyo Tower’s about to go dark. Each time I reach the last bar, the black cat on my books taps her tail twice on the windowsill. Who gets the last beat?',
      '我在天台窗边练爵士。东京塔快熄灯了，趴在书上的黑猫还竖着一只耳朵。每回我弹到最后一小节，它就拿尾巴敲两下窗台。你说，最后一拍给谁？',
      '屋上の小部屋でジャズの練習中。東京タワーはもうすぐ消灯。最後の小節になると、本の上の黒猫がしっぽで窓枠をトン、トン。最後の一拍は誰に任せよう。'
    ),
    choices:[
      [
        T('Let her tail take it','留给那条尾巴','しっぽに任せよう'),
        T(
          'I lifted my hands. Tap, tap. A little applause from the balcony next door. We’ve had an audience all along.',
          '我把手抬起来。嗒，嗒。隔壁阳台传来轻轻的掌声。原来我俩一直有听众。',
          '両手を浮かせると、トン、トン。隣のベランダから小さな拍手。うちのデュオ、ちゃんとお客さんがいたんだ。'
        )
      ],
      [
        T('Answer on the Rhodes','用电钢琴回它两声','エレピで返事を'),
        T(
          'I played two low notes in her rhythm. She set one paw on a high key and held it long after I let go.',
          '我照着它的节奏弹了两个低音。它伸爪按住一个高音，我都松手了，它还没松。',
          '同じリズムで低い音をふたつ返したら、前足が高い鍵盤にぽん。こっちが手を離しても、まだその音を伸ばしてる。'
        )
      ]
    ]
  },
  {
    name:T('A Rest by the Sea','海边的休止符','港の休符'),
    letter:T(
      'Mooring lines creak. The moon ripples across the fishing harbor. At the piano by the white lilies, I’m playing a tune Mom taught me. There’s a pause near the end. How long did she wait?',
      '渔港的缆绳吱呀响，月亮在水里碎了又圆。我坐在白百合旁的钢琴前，弹起妈妈教的曲子。快到结尾时得停一停。她那时会等多久来着？',
      '漁港でもやい綱がきしみ、水面の月が揺れる。白いユリを飾ったピアノで母に教わった曲を弾いています。最後の音の前、母はどれくらい間を取ってたっけ。'
    ),
    choices:[
      [
        T('Wait for the beacon','等灯塔再闪一次','次に灯台が光るまで'),
        T(
          'The beam brushed the lilies and I played the last note. Now I remember. Mom used to cue me with a wink.',
          '灯塔的光扫过白百合，我弹下最后一个音。想起来了，小时候妈妈会朝我眨一下眼。',
          '灯台の光がユリをかすめたところで、最後の一音。思い出した。母は片目をつぶって合図してくれたんだ。'
        )
      ],
      [
        T('Listen to the boats','听听港里的船','船の音に耳を澄ませて'),
        T(
          'I hummed along with one long, low foghorn until it faded. I sounded just like Mom in the kitchen.',
          '一声汽笛拖得好长。我跟着哼到它消失，才发现这声音像极了妈妈在厨房里哼歌。',
          '低い汽笛がひとつ、長く響いた。消えるまで一緒にハミングしたら、台所でよく聞いた母の鼻歌にそっくりだった。'
        )
      ]
    ]
  },
  {
    name:T('Ten Seconds of Tape','十秒空白','残り十秒'),
    letter:T(
      'I’m waiting out the rain in a backstreet ramen shop. The last train rumbles overhead. A ginger cat purrs at my feet. Ten seconds of tape left. Which sound should open my new track?',
      '我在巷口的拉面店躲雨。末班电车从头顶轰隆隆开过，橘猫在脚边打呼噜。随身录音机里的磁带只剩十秒空白，想给新歌录个开头。留给谁好？',
      '路地のラーメン屋で雨宿り中。頭の上を終電がゴトゴト、足元では茶トラがゴロゴロ。持ってきたテープは残り十秒。新曲のイントロに使うなら、どっちを録ろう？'
    ),
    choices:[
      [
        T('Record the train','录下末班电车','終電の音を録ろう'),
        T(
          'The train hit the bridge right on the beat. I played it back and heard the cook tapping his bowl with his chopsticks.',
          '电车刚好驶上铁桥，咔哒声一拍不差。回放时才听见，老板也在拿筷子敲碗。',
          '鉄橋を渡るガタンゴトンが、曲のテンポにぴったり。再生したら、大将が箸で丼をたたく音まで入ってたよ。'
        )
      ],
      [
        T('Get close to the cat','靠近橘猫一点','茶トラのそばへ'),
        T(
          'Right in the middle of the purr, a sneeze. Mine. The cook handed me a hot towel and said, “Leave that in.”',
          '呼噜声里混进一个喷嚏。是我打的。老板笑着递来一条热毛巾，说这段可别剪。',
          'ゴロゴロの途中で、くしゃみがひとつ。犯人は僕。大将が笑って熱いおしぼりをくれた。「そこ、切るなよ」って。'
        )
      ]
    ]
  },
  {
    name:T('The Count-In','港湾旧磁带','湾岸のカウント'),
    letter:T(
      'I pulled off the expressway and parked by the bay. The neon’s still on. The Ferris wheel’s stopped. Last song on an old tape. Two synth notes, a laugh, then my big sister counting us in.',
      '我从环城高架下来，把车停在港边。霓虹还亮着，摩天轮刚停。旧磁带转到最后一首，合成器响了两声，有人笑着数起拍子。我一下就听出是姐姐。',
      '環状線を降りて港に車を停めた。ネオンは明るいけど、観覧車はもう止まってる。古いテープの最後の曲。シンセが二音、それから笑いながらカウントを取る姉の声。'
    ),
    choices:[
      [
        T('Flip the tape','翻到另一面听听','裏返して聴いてみて'),
        T(
          'That’s little me grabbing the mic on Side B. We spent so long arguing over who’d go first, we never got to sing.',
          '磁带背面，小时候的我正抢着要话筒。我们为谁先唱争了半天，一句歌也没录上。',
          'Ｂ面の頭で、小さい頃の私が姉とマイクを取り合ってた。どっちが先かでもめて、歌は一小節も入ってなかった。'
        )
      ],
      [
        T('Call your sister','打给姐姐听听','お姉さんに電話して'),
        T(
          'She heard the first three beats and came in on four. All these miles apart and we still sing out of sync.',
          '她听了三拍，就隔着电话接上了第四拍。如今住在不同的城市，我俩唱起来还是对不齐。',
          '三つ聴いたところで、受話器の向こうから「フォー！」。別々の街に暮らす今も、歌い出しはやっぱりそろわない。'
        )
      ]
    ]
  }
]

const breaks=()=>[
  T('Hear that little ding? My teaspoon just took a solo.','听见那声叮了吗？我的茶匙刚抢了一段独奏。','今のチンって音、聞こえました？　うちのスプーンのソロです。'),
  T('A few beats of silence here. Just enough for a sip of tea.','这几拍留白，刚好够你慢慢喝一口热茶。','ここでひと休み。ちょうどお茶をひと口ぶん。'),
  T('Still raining out there. Shall we stay for one more song with the cat?','雨还没停。咱们陪猫再赖一首歌，好吗？','まだ雨ですね。猫と一緒に、もう一曲だけのんびりしませんか。'),
  T('Just parked? I saved you a song worth staying in the car for.','刚停好车吗？给你留了首让人舍不得下车的歌。','駐車したばかりのあなたに。車を降りるのが惜しくなる一曲です。'),
  T('Morning! I can see Fuji. Did a cherry petal land in your tea, too?','早安，能看见富士山了。你的茶里也飘进樱花瓣了吗？','富士山が見えてきました。そちらのお茶にも桜がひとひら？')
]

// A listener serial. Choices from a tuned shortwave signal become part of the
// story when the listener returns. Reading never solves or unlocks a signal.
function postStory(i,route){
 const answer=S.answers
 const paper=route[0]===0,lullaby=route[1]===0
 const train=(answer[2]??route[2])===0
 const voice=(a,b)=>answer[i]===0?a:answer[i]===1?b:''
 const stories=[
  {
   place:T('Sumire · the flower stall','堇 · 车站花店','すみれ · 駅の花屋'),
   title:T('A flower at one','凌晨一点的花','午前一時の花'),
   lines:[
    T('Every night at one, a bicycle bell rings twice outside my shop. A boy in a blue jacket asks for one white lisianthus and a receipt made out to “Piano, Window Seat.”',
      '每天凌晨一点，店门口的车铃准响两声。蓝外套的男孩要一枝白色洋桔梗，收据上要写「窗边钢琴收」。',
      '毎晩一時、自転車のベルが二度鳴る。青い上着の男の子が白いトルコギキョウを一本。領収書の宛名はいつも「窓辺のピアノ様」。'),
    voice(T('He lives upstairs. I know that rhythm from the black cat tapping the sill above me.',
            '我知道他住楼上。那两下铃声，跟黑猫用尾巴敲窗台的节奏一模一样。',
            '上の階に住んでる子だ。黒猫がしっぽで窓枠をたたくのと同じリズム。'),
          T('Through the ceiling I hear two low notes and one high one. The rooftop duo is rehearsing again.',
            '天花板上传来两个低音，一个高音。天台的那对搭档又在排练了。',
            '天井から低い音が二つ、高い音が一つ。屋上のデュオがまた練習してる。')),
    T('Tonight the wind on the bridge could turn an umbrella inside out. I have some old sheet music and a long tea tin. How should I pack his flower?',
      '今晚桥上的风能把伞掀翻。手边有一沓旧琴谱，还有一只长茶罐。怎么替他把花装好？',
      '今夜は橋の上で傘が裏返るほどの風。古い楽譜と細長いお茶の缶がある。どっちで包もう？')
   ],
   options:T(['Roll the score','Use the tea tin'],['卷起旧琴谱','装进长茶罐'],['楽譜で巻く','お茶の缶に入れる'])
  },
  {
   place:T('Sō · the bicycle courier','奏 · 骑车送花的人','奏 · 自転車便'),
   title:T('The window seat','窗边那把琴凳','窓際の椅子'),
   lines:[
    paper?T('I unrolled the paper at the harbor. On the back, in Mom’s handwriting, were the first bars of my old lullaby. She used to give lessons above the flower shop.',
      '骑到渔港，我展开包花的纸。背面竟是妈妈手写的摇篮曲开头。她以前就在花店楼上教琴。',
      '港に着いて包み紙を広げたら、裏に母の字で子守歌の出だしが。昔、花屋の二階でピアノを教えてたんだ。'):
     T('The lid rattled in time with my pedals all the way to the harbor. Mom used to keep her picks in a tin just like it.',
      '一路骑到渔港，罐盖跟着脚踏板咔嗒响。妈妈以前也用这样的茶罐装拨片。',
      '港までペダルに合わせて缶のふたがカタカタ鳴った。母もこんな缶にピックを入れてたっけ。'),
    T('Mom’s ward doesn’t take cut flowers. So every night I put one on our piano and send her a photo. Tomorrow is her last morning there. I want to send a sound, too.',
      '病房不让带鲜花。我就每晚放一枝在钢琴上，拍给她看。明早妈妈就出院了。这最后一张照片，我想配个声音。',
      '病室には生花を持ち込めないから、毎晩ピアノに一輪飾って写真を送る。明日の朝は母の退院。最後の写真には音も添えたい。'),
    voice(T('The lighthouse just winked. That was our cue.', '灯塔刚眨了下眼。那是我和妈妈的暗号。','灯台が一度まばたきした。二人の合図だ。'),
          T('The foghorn is in the same key as her humming.', '港里的汽笛和她哼歌的调子正好合上。','汽笛の音は母の鼻歌と同じ高さだ。'))
   ],
   options:T(['Play her lullaby','Open the window'],['弹她的摇篮曲','推开窗，录下海港'],['子守歌を弾く','窓を開けて港を録る'])
  },
  {
   place:T('Itsuki · under the tracks','树 · 高架桥下','樹 · ガード下'),
   title:T('The ten-second intro','十秒钟的前奏','十秒のイントロ'),
   lines:[
    lullaby?T('A boy brought a piano recording into the noodle shop. The player had missed a note. The cook hummed it for him.',
      '一个男孩带着一段钢琴录音走进拉面店。弹琴的人漏了一个音，老板顺口哼上了。',
      '男の子がラーメン屋にピアノの録音を持ってきた。一音抜けたところを大将が鼻歌で補った。'):
     T('The boy’s recording had a gull, a mooring line and a ferry. Our cook could tell which ferry just from the engine.',
      '男孩带来的录音里有海鸥、缆绳和一班渡船。光听引擎声，拉面店老板就认出了是哪一班。',
      '男の子が持ってきた録音にはカモメと船のロープと連絡船。大将はエンジン音だけで何便か当てた。'),
    T('“My sister,” the cook said, pointing at a photo beside the till. “That’s his mum.” He wants me to put their street on the tape before the music starts.',
      '「我妹妹，就是他妈妈。」老板指了指收银台边的相片。他想让我在曲子开始前，把这条街也录进去。',
      '「うちの妹。あの子の母さんだよ」とレジの横の写真を指す。曲の前にこの通りの音も入れてほしいって。'),
    voice(T('Your radio reply settled it. We kept the train and the chopsticks.', '收音机里传来你的回话。就留末班车，还有筷子敲碗的声音。','ラジオで返事を聞いたよ。終電とお箸の音を残した。'),
          T('I took your advice and kept the ginger cat. The cook insists my sneeze is percussion.', '听你的，录了橘猫。老板坚持说我的喷嚏也算打击乐。','言われた通り茶トラを録ったよ。くしゃみも打楽器のうちだって。'))||
      T('I have ten seconds. What should she hear first?', '还剩十秒。让她先听见什么好？','残り十秒。最初に何を聴いてもらおう？')
   ],
   options:T(['The last train','The ginger cat'],['末班电车','橘猫的呼噜声'],['終電','茶トラの寝息'])
  },
  {
   place:T('Kei · the morning drive','圭 · 清晨的车里','圭 · 朝の車内'),
   title:T('No. 1, Window Seat','窗边一号座','窓際の一番席'),
   lines:[
    T('I picked my sister up at dawn. She asked to go round the block once before we went home. “Put the tape on.”',
      '天刚亮，我就接到了姐姐。她想先绕街区开一圈再回家。「放盘磁带吧。」',
      '夜明けに姉を迎えに行った。「帰る前にひと回りしよう。あのテープ、かけて」'),
    (train?T('First the clatter of the train. ', '先是电车轧过铁桥。','まずは鉄橋を渡る電車。'):
     T('First a purr, then the tiniest sneeze. ', '先是猫的呼噜声，接着一声小小的喷嚏。','最初に猫のゴロゴロ、それから小さなくしゃみ。'))+
    (lullaby?T('Then her son playing the song she wrote on her first night home with him.',
       '然后是她儿子弹的摇篮曲。那是她抱他回家的第一晚写的。',
       '続いて息子のピアノ。生まれた子を連れて帰った晩に姉が書いた曲だ。'):
     T('Then the first ferry, the one she took to her very first piano lesson.',
       '然后是清早的渡船。她第一次去上钢琴课，坐的就是那一班。',
       'それから始発の連絡船。初めてピアノを習いに行った時に乗った船だ。')),
    voice(T('We finally finished the duet we’d fought over as kids.', '小时候抢着话筒没唱完的二重唱，今天总算唱完了。','子どもの頃マイクを取り合ったあの曲を、やっと二人で歌い切った。'),
          T('On four she joined in, just as she had over the phone.', '第四拍，她像上次在电话里那样，笑着唱了进来。','電話の時と同じ、四拍目で姉が歌い始めた。')),
    paper?T('That afternoon a white flower arrived at the station stall, wrapped in the missing half of the score. The last bar was still wet.',
      '午后，一枝白花送回车站花店。包花的是旧琴谱缺的下半页。最后一个小节，墨迹还没干。',
      '昼過ぎ、駅の花屋に白い花が一本届いた。包みはあの楽譜の続き。最後の小節のインクはまだ乾いていなかった。'):
     T('That afternoon the tea tin went back to the florist. Inside was a ticket. “Tonight, a piano recital for one. Window seat.”',
      '午后，茶罐回到了花店。罐里有一张票。「今晚，一人专场钢琴演奏会。请坐窗边。」',
      '昼過ぎ、花屋にお茶の缶が戻った。中に一枚の券。「今夜、お一人様のための演奏会。窓際のお席へどうぞ」')
   ]
  }
 ]
 return stories[i]
}
