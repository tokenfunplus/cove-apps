const classics = [
  {
    id: "classic-1", title: "After the rain", subtitle: "雨上がりの散歩", level: "N4", genre: "Short story", art: "rain",
    lines: [
      ["雨が上がったので、川沿いを散歩することにした。", "Since the rain had stopped, I decided to take a walk along the river.", "雨停了，我便决定沿着河边散步。", "雨が上がった", "あめがあがった", "the rain stopped", "雨停了"],
      ["小さな橋を渡ると、ぬれた石の道が夕日に光っていた。", "When I crossed the little bridge, the wet stone path was shining in the evening sun.", "走过小桥，只见湿漉漉的石板路在夕阳下泛着光。", "夕日", "ゆうひ", "evening sun", "夕阳"],
      ["傘を閉じたまま、私は少し遠回りして帰った。", "I kept my umbrella closed and took a slightly longer way home.", "我没有再撑开伞，稍微绕了点路回家。", "遠回り", "とおまわり", "a detour", "绕远路"],
    ],
    quiz: ["How did the narrator get home?", "主人公是怎么回家的？", ["By taking a little detour", "By taking the shortest route", "By catching a bus at the bridge"], ["稍微绕了点路", "走了最近的路", "在桥边搭了公交车"]],
    tip: ["閉じたまま", "Add まま to the past form of a verb to show that a state continues. The umbrella stayed closed for the walk home.", "动词的「た形」后接「まま」，表示某种状态一直保持着。回家的路上，伞一直收着。"],
  },
  {
    id: "classic-2", title: "The morning train", subtitle: "朝の電車", level: "N4", genre: "Everyday Japanese", art: "train",
    lines: [
      ["駅に着いたとき、ちょうど電車が出たところだった。", "The train had just pulled out when I got to the station.", "我到车站时，电车刚刚开走。", "出たところ", "でたところ", "just left", "刚开走"],
      ["次の電車を待つ間に、売店で温かいお茶を買った。", "While I waited for the next train, I bought some hot tea at the kiosk.", "等下一班电车时，我在小卖部买了热茶。", "売店", "ばいてん", "kiosk", "小卖部"],
      ["思いがけず、朝の時間をゆっくり過ごせた。", "To my surprise, I got to enjoy a leisurely morning.", "没想到，早上反倒能悠闲地过一会儿了。", "思いがけず", "おもいがけず", "unexpectedly", "没想到"],
    ],
    quiz: ["What did missing the train give the narrator time to do?", "没赶上电车，主人公反倒有时间做什么了？", ["Buy tea and take it easy", "Go home for breakfast", "Meet a friend at the station"], ["买杯茶，放松一下", "回家吃早饭", "在车站和朋友碰面"]],
    tip: ["出たところだった", "A verb in the た form plus ところ means something has just happened. だった puts that moment back at the time of arrival.", "动词的「た形」接「ところ」表示动作刚刚结束。「だった」把这个时间点放在了主人公到站的那一刻。"],
  },
  {
    id: "classic-3", title: "At the bookshop", subtitle: "本屋での出会い", level: "N4", genre: "Conversation", art: "shop",
    lines: [
      ["「初めて日本語の小説を読むんですが、どれがおすすめですか。」", "“This will be my first time reading fiction in Japanese. Which book would you recommend?”", "“我第一次读日语小说，您推荐哪本呢？”", "小説", "しょうせつ", "fiction, novel", "小说"],
      ["店員さんは薄い本を一冊、棚から取ってくれた。", "The bookseller took a slim book off the shelf for me.", "店员从书架上给我取了一本薄薄的书。", "一冊", "いっさつ", "one book", "一本"],
      ["「短い話ばかりなので、少しずつ読めますよ。」", "“It’s all short stories, so you can read a little at a time.”", "“里面都是小故事，可以一点一点地读。”", "少しずつ", "すこしずつ", "a little at a time", "一点一点地"],
    ],
    quiz: ["Why does the bookseller recommend this book?", "店员为什么推荐这本书？", ["Each story is short.", "It has large print.", "It includes translations."], ["每篇故事都很短。", "书里的字很大。", "书里附有译文。"]],
    tip: ["短い話ばかり", "After a noun, ばかり can mean “nothing but.” Here it tells us that every story in the book is short.", "名词后接「ばかり」可以表示“全是”。这里是说书里收的每篇故事都很短。"],
  },
  {
    id: "classic-4", title: "The bakery queue", subtitle: "朝のパン屋", level: "N3", genre: "Everyday Japanese", art: "kitchen",
    lines: [
      ["開店まで、あと五分ほどある。", "There are about five minutes to go until the bakery opens.", "离面包店开门还有五分钟左右。", "開店", "かいてん", "opening for the day", "开门营业"],
      ["店の前に並んでいると、焼きたてのパンの香りがしてきた。", "As I waited in line outside, I caught the scent of freshly baked bread.", "在店门口排着队，一阵刚出炉的面包香飘了过来。", "焼きたて", "やきたて", "freshly baked", "刚出炉"],
      ["今日は自分の分と、妹の分も買って帰ろう。", "Today I’ll bring home some for my little sister as well as myself.", "今天除了给自己买，也给妹妹带一份回去吧。", "自分の分", "じぶんのぶん", "my share", "自己那份"],
    ],
    quiz: ["Who else will get some bread today?", "今天还要给谁带面包？", ["The narrator’s younger sister", "The narrator’s older sister", "A friend in the queue"], ["妹妹", "姐姐", "一起排队的朋友"]],
    tip: ["焼きたて", "Drop ます from 焼きます and add たて to say something has just been baked. Use の before パン to describe the bread.", "把「焼きます」的「ます」换成「たて」，就有了“刚烤好”的意思。再加「の」就能修饰「パン」。"],
  },
  {
    id: "classic-5", title: "A borrowed umbrella", subtitle: "借りた傘", level: "N3", genre: "Short story", art: "rain",
    lines: [
      ["図書館を出ようとしたら、急に雨が降り出した。", "Just as I was about to leave the library, it suddenly started to rain.", "我正要离开图书馆，突然下起了雨。", "急に", "きゅうに", "suddenly", "突然"],
      ["受付の人が、入り口にある傘を貸してくれた。", "The person at the front desk lent me an umbrella from the entrance.", "服务台的工作人员把放在门口的一把伞借给了我。", "受付", "うけつけ", "front desk", "服务台"],
      ["翌日、お礼を言って、乾いた傘を返した。", "The next day, I thanked them and returned the umbrella, now dry.", "第二天，我道了谢，把已经晾干的伞还了回去。", "翌日", "よくじつ", "the following day", "第二天"],
    ],
    quiz: ["When did the rain start?", "雨是什么时候开始下的？", ["Just as the narrator was about to leave", "On the way to the library", "While the narrator was returning the umbrella"], ["正要离开图书馆时", "去图书馆的路上", "还伞时"]],
    tip: ["出ようとしたら", "出よう is the volitional form of 出る. With としたら, it sets up an interruption just as the narrator is about to leave.", "「出よう」是「出る」的意志形。接上「としたら」，引出正打算出门时突然发生的事。"],
  },
  {
    id: "classic-6", title: "Finding the platform", subtitle: "乗り場を探して", level: "N4", genre: "Conversation", art: "sea",
    lines: [
      ["「すみません、海岸行きのバスはここから出ますか。」", "“Excuse me, does the bus to the coast leave from here?”", "“打扰一下，去海边的公交车是从这里发车吗？”", "海岸行き", "かいがんゆき", "bound for the coast", "开往海边"],
      ["「いえ、道の向こうの三番乗り場ですよ。」", "“No, it leaves from stop number three across the street.”", "“不是，在马路对面的三号站台。”", "乗り場", "のりば", "boarding point", "乘车处"],
      ["おかげで、発車の時刻に間に合った。", "Thanks to those directions, I made it in time for the bus.", "多亏有人指路，我及时赶上了车。", "間に合った", "まにあった", "made it in time", "赶上了"],
    ],
    quiz: ["Where does the bus to the coast leave from?", "去海边的公交车从哪里发车？", ["Stop 3 across the street", "Stop 3 on this side", "Stop 2 across the street"], ["马路对面的三号站台", "马路这边的三号站台", "马路对面的二号站台"]],
    tip: ["おかげで", "おかげで credits someone or something for a good outcome. Here it points back to the directions in the previous line.", "「おかげで」表示“多亏了……”，常用来说明好结果的原因。这里指上句中对方的指路。"],
  },
  {
    id: "classic-7", title: "Tea for two", subtitle: "二人分のお茶", level: "N4", genre: "Everyday Japanese", art: "kitchen",
    lines: [
      ["友達が来る前に、お湯を沸かしておいた。", "I boiled some water ahead of time, before my friend arrived.", "朋友来之前，我就把水烧好了。", "お湯を沸かしておいた", "おゆをわかしておいた", "boiled water in advance", "提前烧好了水"],
      ["急須に茶葉を入れて、お湯を少し冷ましてから注ぐ。", "I put the tea leaves in the pot and let the water cool a little before pouring it in.", "我把茶叶放进茶壶里，等水稍微凉一点再倒进去。", "急須", "きゅうす", "small teapot", "小茶壶"],
      ["二つの湯飲みに、少しずつ交互にお茶を注いだ。", "I poured a little tea at a time, alternating between the two cups.", "我往两只茶杯里轮流倒茶，每次只倒一点。", "交互に", "こうごに", "alternately", "交替地"],
    ],
    quiz: ["How did the narrator fill the cups?", "主人公是怎样往茶杯里倒茶的？", ["By going back and forth between them", "By filling one completely before the other", "By pouring into both at once"], ["两杯交替着倒", "先倒满一杯，再倒另一杯", "同时往两杯里倒"]],
    tip: ["沸かしておいた", "Use the て form plus おく for something done in preparation. Here おいた shows that the water was already boiled for the visit.", "「て形」接「おく」表示提前做好准备。这里用过去式「おいた」，说明为了招待朋友，水已经烧好了。"],
  },
  {
    id: "classic-8", title: "The missing mitten", subtitle: "片方の手袋", level: "N4", genre: "Short story", art: "snow",
    lines: [
      ["公園のベンチに、赤い手袋が片方だけ落ちていた。", "A single red mitten lay on a park bench.", "公园的长椅上落着一只红手套。", "片方", "かたほう", "one of a pair", "一对中的一个"],
      ["持ち主が見つけやすいように、背もたれの上に置いた。", "I put it on top of the backrest so the owner could spot it easily.", "为了让失主更容易看到，我把手套放在了椅背顶上。", "持ち主", "もちぬし", "owner", "物主"],
      ["帰り道に見ると、もうそこにはなかった。", "When I looked on my way home, it was gone.", "回家路上一看，手套已经不在那儿了。", "帰り道", "かえりみち", "the way home", "回家的路"],
    ],
    quiz: ["Why did the narrator move the mitten?", "主人公为什么挪动了手套？", ["To make it easier for the owner to find", "To make room to sit down", "To hide it from the snow"], ["让失主更容易找到它", "腾出座位", "不让雪落到手套上"]],
    tip: ["見つけやすいように", "見つけやすい means “easy to find.” Adding ように gives the reason for moving the mitten to a more visible spot.", "「見つけやすい」表示“容易找到”。接上「ように」，就说出了把手套移到显眼处的目的。"],
  },
  {
    id: "classic-9", title: "At the post office", subtitle: "郵便局の窓口で", level: "N4", genre: "Conversation", art: "shop",
    lines: [
      ["「この箱を大阪まで送りたいんですが。」", "“I’d like to send this box to Osaka.”", "“我想把这个箱子寄到大阪。”", "送りたい", "おくりたい", "want to send", "想寄送"],
      ["「では、こちらにお届け先の住所をお書きください。」", "“In that case, please write the delivery address here.”", "“那请在这里填写收件地址。”", "お届け先", "おとどけさき", "delivery destination", "收件地"],
      ["伝票を書き終えて、箱をそっと窓口に置いた。", "I finished filling out the shipping form and gently set the box on the counter.", "填好运单后，我把箱子轻轻放在了柜台上。", "伝票", "でんぴょう", "shipping form", "运单"],
    ],
    quiz: ["What does the clerk ask the customer to write?", "工作人员请顾客填写什么？", ["The delivery address", "The weight of the box", "The sender’s phone number"], ["收件地址", "箱子的重量", "寄件人的电话号码"]],
    tip: ["お書きください", "For a formal request, put お before the verb stem and ください after it. 書きます becomes お書きください at the counter.", "把「書きます」的「ます」去掉，前面加「お」，后面加「ください」，就成了礼貌的请求“请填写”。"],
  },
  {
    id: "classic-10", title: "A change of plans", subtitle: "週末の予定変更", level: "N4", genre: "Conversation", art: "forest",
    lines: [
      ["「土曜日の山登り、どうする？」", "“What should we do about our hike on Saturday?”", "“周六去爬山的事怎么办？”", "山登り", "やまのぼり", "mountain hiking", "爬山"],
      ["「天気予報では風が強いらしいから、日曜にしようか。」", "“The forecast says it’ll be windy, so how about Sunday instead?”", "“天气预报说风会很大，要不改到周日吧？”", "天気予報", "てんきよほう", "weather forecast", "天气预报"],
      ["二人で相談して、集合時間も少し遅くした。", "We talked it over and moved our meeting time a little later, too.", "我俩商量了一下，把集合时间也往后推了一点。", "集合時間", "しゅうごうじかん", "meeting time", "集合时间"],
    ],
    quiz: ["What else did they change besides the day?", "除了日期，两人还调整了什么？", ["They decided to meet a little later.", "They chose a different mountain.", "They decided to meet a little earlier."], ["集合时间推迟了一点。", "换了一座山。", "集合时间提前了一点。"]],
    tip: ["日曜にしようか", "Use a noun plus にしようか to suggest a choice together. The speaker is inviting the other person to agree on Sunday.", "名词后接「にしようか」，可以提议一起做个选择。这里说话人是在征求对方的意见，看看改到周日行不行。"],
  },
  {
    id: "classic-11", title: "The last tomato", subtitle: "最後のトマト", level: "N4", genre: "Short story", art: "garden",
    lines: [
      ["ベランダの鉢に、トマトが一つだけ残っている。", "There’s just one tomato left in the pot on my balcony.", "阳台的花盆里只剩下一个番茄了。", "鉢", "はち", "plant pot", "花盆"],
      ["昨日までは少し青かったのに、今朝は真っ赤になっていた。", "It was still a little green yesterday, but by this morning it had turned bright red.", "昨天还有点青，今天早上却已经红透了。", "真っ赤", "まっか", "bright red", "鲜红"],
      ["朝ご飯のサラダにのせると、いつもより少し豪華に見えた。", "I put it on my breakfast salad, and the salad looked a little fancier than usual.", "把它放在早餐的沙拉上，沙拉看起来比平时丰盛了一点。", "豪華", "ごうか", "lavish, fancy", "丰盛，华丽"],
    ],
    quiz: ["What surprised the narrator in the morning?", "早上有什么事让主人公感到意外？", ["The tomato had turned bright red.", "There were two more tomatoes.", "The tomato was still green."], ["番茄已经红透了。", "又多了两个番茄。", "番茄还是青的。"]],
    tip: ["青かったのに", "のに signals a surprise. The tomato was still green yesterday, so the narrator didn’t expect it to ripen so soon.", "「のに」带出意料之外的结果。番茄昨天还有点青，没想到这么快就熟透了。"],
  },
  {
    id: "classic-12", title: "A table by the window", subtitle: "窓際の席", level: "N4", genre: "Everyday Japanese", art: "cafe",
    lines: [
      ["昼休みに、同僚と駅前の定食屋に入った。", "On my lunch break, a coworker and I went into a diner by the station.", "午休时，我和同事进了车站前的一家定食店。", "同僚", "どうりょう", "coworker", "同事"],
      ["窓際の席に座ると、店の人が冷たい水を運んできた。", "As we sat down by the window, a server brought us cold water.", "我们刚在窗边坐下，店员就端来了凉水。", "窓際", "まどぎわ", "by the window", "窗边"],
      ["黒板に書いてあった日替わり定食を二つ頼んだ。", "We ordered two of the daily specials listed on the blackboard.", "我们点了两份黑板上写着的今日套餐。", "日替わり", "ひがわり", "changing daily", "每天更换"],
    ],
    quiz: ["Where did the diners see the daily special?", "两人是在哪里看到今日套餐的？", ["On the blackboard", "On a sign at the station", "On a menu by the window"], ["黑板上", "车站的招牌上", "窗边的菜单上"]],
    tip: ["書いてあった", "The て form plus ある describes the result of a deliberate action. Someone had written the special on the board, and it was still there.", "「て形」接「ある」，表示有人做了一件事，结果一直保留着。店里有人把今日套餐写在黑板上，客人来时字还在。"],
  },
  {
    id: "classic-13", title: "Lanterns at dusk", subtitle: "夕暮れの灯り", level: "N3", genre: "Short story", art: "lantern",
    lines: [
      ["日が暮れるころ、商店街の提灯に灯りがともった。", "As dusk fell, the paper lanterns along the shopping street lit up.", "天色渐暗，商店街上的灯笼亮了起来。", "提灯", "ちょうちん", "paper lantern", "灯笼"],
      ["遠くから聞こえる太鼓の音に合わせて、子どもたちが手をたたいている。", "The children are clapping in time with the drums in the distance.", "孩子们正和着远处传来的鼓声拍手。", "太鼓", "たいこ", "drum", "鼓"],
      ["角を曲がると、屋台のおじさんが笑顔で迎えてくれた。", "As I turned the corner, the man at the street stall greeted me with a smile.", "一拐过街角，摊主大叔就笑着招呼我。", "屋台", "やたい", "street stall", "街边小摊"],
    ],
    quiz: ["What sets the rhythm for the children’s clapping?", "孩子们跟着什么节奏拍手？", ["The distant drums", "The stallholder’s singing", "The sound of footsteps"], ["远处的鼓声", "摊主的歌声", "脚步声"]],
    tip: ["音に合わせて", "に合わせて means to match your action to something else. Here the children match each clap to the beat of the drums.", "「に合わせて」表示配合某个事物来行动。这里孩子们跟着鼓声的节拍拍手。"],
  },
];
