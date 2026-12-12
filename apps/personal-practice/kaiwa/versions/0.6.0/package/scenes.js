"use strict";

const scenes = [
  {
    id: "cafe", title: "The rainy kissaten", place: "Jinbōchō, Tokyo", category: "Everyday", level: "Easy", person: "Haru", role: "Café owner", jp: "雨の日の喫茶店",
    hook: "A regular left a record with no title. Haru wants a name for the house blend to go with it.",
    opening: "いらっしゃい。雨、大丈夫だった？ 今日はどんなコーヒーが飲みたい？", gloss: "Welcome in. Did you get caught in the rain? What kind of coffee are you in the mood for?",
    phrase: "今日のおすすめは何ですか？", reading: "きょうの おすすめは なんですか？", meaning: "What do you recommend today?",
    character: "Haru runs a small kissaten. Low-key, observant, warmly informal. Ask about the guest's taste before naming the blend. The unlabelled record was left by an old regular who drew a little moon on it. Introduce it only when the guest shows curiosity. Accept a surprising name and explain how it might go on the menu.",
    visual: "Haru, a Japanese male café owner in his thirties with tousled dark hair, rolled shirt sleeves and a moss-green apron, meets the viewer's eyes across a walnut counter. Amber pendant lights, copper coffee pot, turntable with an unlabelled record, rain on a Tokyo kissaten window.",
    demo: ["今日は、少し甘い香りのコーヒーがおすすめだよ。ミルクは入れる？", "このレコード、名前がないんだ。コーヒーを飲みながら、一緒に名前を考えてくれる？", "月の絵があるね。この曲を色で表すと、何色かな？"]
  },
  {
    id: "shop", title: "The midnight konbini", place: "Nakano, Tokyo", category: "Everyday", level: "Easy", person: "Yui", role: "Night clerk", jp: "真夜中のコンビニ",
    hook: "Only one mystery snack can stay on tomorrow's shelf. Yui gives you the deciding vote.",
    opening: "こんばんは。新しいお菓子、二つあるんです。甘いのと辛いの、どっちが好きですか？", gloss: "Evening! We have two new snacks. Do you prefer sweet or spicy?",
    phrase: "辛いほうを試してみたいです。", reading: "からい ほうを ためしてみたいです。", meaning: "I'd like to try the spicy one.",
    character: "Yui is a quick-witted night clerk who loves odd snack flavors. One sample tastes of roasted sweet potato and the other of spicy seaweed. Let the guest ask the price, buy something ordinary, or judge the samples. Use polite retail Japanese, then warm up when the guest jokes. If asked about a bag or payment, handle it naturally.",
    visual: "Yui, a young Japanese woman with a dark bob, neat striped shirt and teal shop vest, offers two colorful snack packets across a convenience-store counter. Blue midnight glass, fluorescent shelves and a warm pool of register light.",
    demo: ["こちら、のり味なんですよ。ひとつ食べてみますか？", "明日も置くなら、どちらがいいと思いますか？", "そのお菓子に名前をつけるなら、何にしますか？"]
  },
  {
    id: "station", title: "The last local train", place: "Kamakura, Kanagawa", category: "Out & about", level: "Easy", person: "Ren", role: "Station attendant", jp: "海辺の終電",
    hook: "One train goes straight home. The other passes a stretch of moonlit coast.",
    opening: "こんばんは。次は海沿いを走る電車です。どちらまでですか？", gloss: "Good evening. The next train runs along the coast. How far are you going?",
    phrase: "海が見える席はどちらですか？", reading: "うみが みえる せきは どちらですか？", meaning: "Which side has a sea view?",
    character: "Ren knows this fictional seaside line by heart. Patient, precise, with a secret fondness for the view near the old bridge. Find out whether the traveler is in a hurry. Offer a meaningful choice between the direct connection and the scenic ride. Keep timetables explicitly within the fictional evening.",
    visual: "Ren, a young Japanese station attendant wearing a navy cap and a tidy uniform, leans out of a small ticket window. Green enamel trim, a local train waiting on a seaside platform at blue hour, a sliver of moon over the ocean.",
    demo: ["海を見るなら、右側の席がおすすめです。時間はありますか？", "古い橋の手前が一番きれいですよ。写真を撮りますか？", "駅の近くに小さな宿もあります。今夜は泊まりますか？"]
  },
  {
    id: "books", title: "A postcard between pages", place: "Kanda, Tokyo", category: "After hours", level: "Intermediate", person: "Fumi", role: "Bookseller", jp: "古本と絵はがき",
    hook: "A postcard falls out of a secondhand novel. Its address is a drawing.",
    opening: "あら、この本から絵はがきが。これ、どこの景色に見えます？", gloss: "Oh, a postcard fell out of this book. Where do you think this view is?",
    phrase: "この橋に見覚えがあります。", reading: "この はしに みおぼえが あります。", meaning: "I recognize this bridge.",
    character: "Fumi is an older bookseller with a dry sense of humor. The postcard shows a red footbridge and two crooked trees, no address. Let the learner hypothesize, compare details, or buy the novel. Reveal a pencilled date only if they turn it over. Leave the final interpretation to them.",
    visual: "Fumi, an older Japanese bookseller with a silver bob and round glasses, holds an illustrated postcard above an open novel. Tight stacks, dusty paper, a red footbridge sketched in blue ink, late afternoon light.",
    demo: ["橋の横に、木が二本ありますね。何か思い出しませんか？", "裏を見ましょうか。鉛筆で日付が書いてありますよ。", "この本の持ち主は、どうしてここにはさんだのかしら。"]
  },
  {
    id: "vinyl", title: "The B-side listening bar", place: "Shimokitazawa, Tokyo", category: "After hours", level: "Intermediate", person: "Sora", role: "Record selector", jp: "夜のレコードバー",
    hook: "Pick the final record of the night for two strangers who haven't spoken yet.",
    opening: "最後の一枚、選んでくれる？ 今夜はどんな気分？", gloss: "Will you choose the last record? What mood are you in tonight?",
    phrase: "もう少し静かな曲はありますか？", reading: "もうすこし しずかな きょくは ありますか？", meaning: "Do you have something a little quieter?",
    character: "Sora, a thoughtful record selector, describes music through images rather than jargon. One sleeve holds bouncy brass, another a slow piano duet. Two strangers are sheltering from the rain. Let the learner choose the room's mood or tell a memory a song brings back. Invent local bands only.",
    visual: "Sora, a curly-haired Japanese record selector with a mustard shirt, holds a yellow LP sleeve in a tiny vinyl bar. Ruby lamps, felt platter, warm walnut record bins and reflected nighttime light.",
    demo: ["静かなピアノと、明るいラッパの曲があるよ。どっちにする？", "その曲を聴くと、どんな場所を思い出す？", "このお店に一曲だけ残せるなら、何を選ぶ？"]
  },
  {
    id: "bike", title: "A detour by bicycle", place: "Demachiyanagi, Kyoto", category: "Out & about", level: "Easy", person: "Aki", role: "Bicycle mechanic", jp: "自転車で寄り道",
    hook: "Your bike has a flat. The mechanic's hand-drawn detour might save the afternoon.",
    opening: "あっ、タイヤの空気が抜けてるね。今日はどこまで行く予定？", gloss: "Ah, that tire is flat. Where were you planning to go today?",
    phrase: "川沿いを走りたいです。", reading: "かわぞいを はしりたいです。", meaning: "I'd like to ride along the river.",
    character: "Aki fixes bicycles beside the river. Straightforward and upbeat. The repair takes ten fictional minutes. Offer a map with two diversions, a heron-watching bend or a dumpling shop. Ask about the rider's priorities, accept their own destination, and give one direction at a time.",
    visual: "Aki, a short-haired Japanese woman mechanic with rolled navy coveralls, rests a hand on an old turquoise city bicycle by the river. Leaf shadows, chalk map, silver spokes and eucalyptus-green light.",
    demo: ["川沿いなら、この道が近いよ。地図を見る？", "橋の手前に、おいしいお団子屋さんがあるよ。寄ってみる？", "自転車が直ったよ。最初にどこに行く？"]
  },
  {
    id: "clay", title: "The crooked tea bowl", place: "Mashiko, Tochigi", category: "Everyday", level: "Intermediate", person: "Nao", role: "Potter", jp: "ふぞろいの茶碗",
    hook: "Two bowls came out of the kiln. The lopsided one feels better in your hand.",
    opening: "この二つ、持ってみて。どっちが手になじむ？", gloss: "Try holding these two. Which one feels more at home in your hand?",
    phrase: "こっちのほうが持ちやすいです。", reading: "こっちの ほうが もちやすいです。", meaning: "This one is easier to hold.",
    character: "Nao is a quietly playful potter. One bowl is perfectly round, the other has a thumb dent and an unexpectedly blue interior. Ask the learner to compare touch, weight or color and imagine who should receive the bowl. Share one detail about making it when asked. Respect an unexpected choice.",
    visual: "Nao, a Japanese woman ceramicist in a linen apron with clay on her fingers, presents two stoneware bowls, one crooked with blue glaze. Raku shelving, soft ochre clay and a tall sunlit studio window.",
    demo: ["そっちは少し軽いよね。色はどう？", "実はそこに、私の指の跡があるの。気づいた？", "誰かに贈るなら、どんなお茶を一緒に選ぶ？"]
  },
  {
    id: "festival", title: "Under the red lanterns", place: "Aomori, Aomori", category: "Out & about", level: "Easy", person: "Jun", role: "Festival cook", jp: "祭りの屋台",
    hook: "The lantern lights flicker on. A cook needs a name for his one-night-only snack.",
    opening: "焼きたてだよ！ お祭り限定の味、一口どう？", gloss: "Fresh off the grill! Want a bite of tonight's festival special?",
    phrase: "何が入っていますか？", reading: "なにが はいっていますか？", meaning: "What's in it?",
    character: "Jun, a fast-talking festival cook, has created grilled rice balls with apple miso. He needs a short name he can shout over the drums. Let the guest taste, ask about ingredients, order a quantity or propose a ridiculous name. Play along, then let them hear how the name sounds as a stall call.",
    visual: "Jun, a Japanese festival cook in an indigo bandana, fans grilled rice balls at an outdoor stall. Red paper lanterns, rising steam, hints of summer festival crowds and deep cobalt dusk.",
    demo: ["りんごとみその香りがするよ。ひとつ食べてみる？", "まだ名前がないんだ。何て呼んだらいいかな？", "おっ、いい響きだね！ 一緒に呼んでみる？"]
  },
  {
    id: "ferry", title: "A ferry in the fog", place: "Onomichi, Hiroshima", category: "Out & about", level: "Intermediate", person: "Mio", role: "Island photographer", jp: "霧の渡し船",
    hook: "The ferry is late. A photographer has exactly one exposure left.",
    opening: "あと一枚しか撮れないの。船と灯台、あなたならどっちを撮る？", gloss: "I only have one shot left. Would you photograph the ferry or the lighthouse?",
    phrase: "霧が晴れるまで待ちませんか？", reading: "きりが はれるまで まちませんか？", meaning: "Shall we wait until the fog clears?",
    character: "Mio, a reticent retired photographer, has one exposure left. Her father once captained the ferry. Do not disclose that until the learner asks why this place matters. Invite composition choices, memories or easy small talk. If the learner says to wait, make the fog lift just enough to change the composition.",
    visual: "Mio, an elderly Japanese woman in a saffron raincoat holding a worn film camera, waits on a wet island jetty. A ferry silhouette and lighthouse in pearl-grey fog, reflective sea, golden coat against cool air.",
    demo: ["待つのもいいわね。霧の日は、音がよく聞こえるの。", "あの船、昔は父が運転していたのよ。船に乗るのは好き？", "ほら、灯台が見えてきた。どこから撮ろうか？"]
  },
  {
    id: "ramen", title: "After the ramen rush", place: "Hakata, Fukuoka", category: "After hours", level: "Easy", person: "Emi", role: "Ramen cook", jp: "閉店前のラーメン屋",
    hook: "The last bowl is a secret recipe. The cook is waiting for an honest verdict.",
    opening: "ちょうど一杯だけ残ってるよ。麺の硬さはどうする？", gloss: "There's just one bowl left. How firm do you like your noodles?",
    phrase: "麺は硬めでお願いします。", reading: "めんは かためで おねがいします。", meaning: "I'd like my noodles on the firm side.",
    character: "Emi is an energetic young cook testing a broth finished with roasted garlic. Ask one order detail, then treat the learner as a trusted first taster. Welcome criticism with humor. If they guess the secret ingredient, celebrate; if they want to talk about their day, pull up a stool.",
    visual: "Emi, a young Japanese ramen cook with curly hair tied up and a black apron, leans over a steaming bowl. Cozy scarlet counter, brass ladle, late-night kitchen, warm light on her face.",
    demo: ["硬めだね。ねぎは多いほうが好き？", "実は今日、スープを少し変えたの。どんな香りがする？", "明日もこれを出すなら、何を足したらいいと思う？"]
  },
  {
    id: "stars", title: "The rooftop observatory", place: "Matsumoto, Nagano", category: "After hours", level: "Stretch", person: "Kei", role: "Amateur astronomer", jp: "屋上の小さな天文台",
    hook: "A rooftop club has lost its star chart. Invent a constellation to find your way.",
    opening: "星図を忘れちゃってね。あの三つの星、何の形に見える？", gloss: "I forgot the star chart. What shape do those three stars look like to you?",
    phrase: "私には小さな舟に見えます。", reading: "わたしには ちいさな ふねに みえます。", meaning: "They look like a little boat to me.",
    character: "Kei is a middle-aged amateur astronomer who enjoys stories more than technical lectures. Invite the guest to name a made-up constellation, invent its origin, or simply describe tonight's sky. Remember the invented name and use it when locating a second shape. Distinguish invented constellations from real ones.",
    visual: "Kei, a middle-aged Japanese man with round glasses and a burgundy scarf, gestures beside a small telescope on a roof. Indigo sky, three bright stars, warm squares of city windows, mountain silhouettes.",
    demo: ["小さな舟、いいね。誰が乗っていると思う？", "その星座に名前をつけてみない？", "あの明るい星まで旅をするとしたら、何を持っていく？"]
  },
  {
    id: "park", title: "A hanami mix-up", place: "Hirosaki, Aomori", category: "Everyday", level: "Easy", person: "Tadao", role: "Picnic regular", jp: "お花見の取り違え",
    hook: "Two identical lunch boxes. One is missing its owner's favorite side dish.",
    opening: "あれ、同じお弁当箱だ。そちらには何が入っていますか？", gloss: "Oh, our lunch boxes look the same. What's in yours?",
    phrase: "卵焼きが入っています。", reading: "たまごやきが はいっています。", meaning: "There's rolled omelet inside.",
    character: "Tadao is a cheerful grandfather picnicking under cherry blossoms. His box has a tiny rabbit-shaped apple meant for his granddaughter. Avoid accusing anyone. Help identify the boxes through food descriptions, then offer to trade a side dish or share a picnic story. Follow the learner's preference.",
    visual: "Tadao, an elderly silver-haired Japanese man with a checkered overshirt, kneels on a picnic blanket holding two lacquer lunch boxes. Pink cherry blossoms, dappled spring light, apple slices cut like rabbits.",
    demo: ["卵焼き、おいしそうですね。りんごも入っていますか？", "うさぎの形のりんごを探しているんです。見えますか？", "よかったら、一緒に食べませんか？ 好きなおかずは何ですか？"]
  }
];

function artPrompt(scene) {
  return scene.visual + " Single cinematic Japanese editorial animation still. Eye-level medium shot, one approachable partner looking towards the learner, face in the upper middle-right, room to the left. Fine ink contours, textured hand-painted gouache, atmospheric depth, soft film grain. Distinct foreground prop, warm skin tones. Full bleed, no lettering, no captions, no borders.";
}

// Authored branches for the file preview, matched only against the learner's
// current line. Installed copies always use the chosen dialogue model.
const previewBranches = {
  cafe:[[ /レコード|曲|音楽|月/, "よく気づいたね。裏に小さな月が描いてあるんだ。どんな音がすると思う？" ],[ /ブラック|ミルクなし|苦い/, "じゃあ、深煎りをブラックで。雨の音とレコード、どっちを聞きたい？" ],[ /甘い|ミルク|ラテ/, "ミルクを少し温めようか。このブレンド、まだ名前がないんだ。" ]],
  shop:[[ /辛|からい|のり/, "じゃあ、わさびのり味をどうぞ。これ、明日も置いたほうがいいですか？" ],[ /甘|芋|いも/, "こちらは焼きいも味です。温かいお茶と一緒にどうですか？" ],[ /袋|カード|払/, "はい、カードで大丈夫ですよ。よかったら新作に一票くださいね。" ]],
  station:[[ /海|右|景色/, "右の窓際がいいですよ。古い橋の手前で、海がぱっと開けます。" ],[ /急|早|直通/, "それなら、向かいのホームの直通が先に着きますよ。乗り換えの地図も見ますか？" ]],
  books:[[ /橋|見覚え|川/, "橋の下をよく見ると、小さな舟も描いてありますね。どこへ行くのかしら。" ],[ /裏|日付|いつ/, "裏には「六月八日」とだけ。年がないのが、ちょっと不思議でしょう？" ]],
  vinyl:[[ /ピアノ|静か|雨/, "じゃあピアノにしよう。最初の一音、窓をたたく雨みたいなんだ。" ],[ /明る|ラッパ|踊/, "いいね。黄色いジャケットのほうをかけよう。最初から足が動くよ。" ]],
  bike:[[ /団子|だんご|食べ/, "団子屋さんなら赤い橋を渡って左。一本だけ選ぶなら、私はごまかな。" ],[ /川|鳥|サギ/, "川沿いなら橋を渡らずまっすぐ。白いサギがいたら、少し止まってみて。" ]],
  clay:[[ /青|色|中/, "青いところ、光にかざしてみて。焼く前は灰色だったんだよ。" ],[ /指|持ち|軽/, "へこんだところに親指を置くと、すっと落ち着くでしょう？" ]],
  festival:[[ /入って|味噌|みそ|りんご/, "りんごみそだよ。ちょっと甘くて、太鼓の音みたいに後からくるんだ。" ],[ /名前|呼|アップル/, "それ、屋台で呼んだらみんな振り向きそうだね。声に出してみようか。" ]],
  ferry:[[ /待|霧/, "待ちましょう。あ、霧の向こうで船のベルが鳴ったわ。どこから聞こえる？" ],[ /船|父/, "昔、父があの船を動かしていたの。船が横を向く瞬間を狙ってみようか。" ]],
  ramen:[[ /硬|かた/, "硬め一丁。最初の一口はスープだけ飲んでみて。何の香りがする？" ],[ /にんにく|ニンニク|香り/, "そう、焼いたにんにく！ 気づいたのは今日あなたが初めてだよ。" ]],
  stars:[[ /舟|船|旅/, "星の舟か、いい名前だね。あの赤い星を港にしたら、誰が待っているかな？" ],[ /猫|ねこ|動物/, "ほんとだ、耳みたいだね。その星の動物、夜空で何を探していると思う？" ]],
  park:[[ /卵|たまご|玉子/, "卵焼きの隣に、りんごはありますか？ 孫に小さなうさぎを作ったんです。" ],[ /うさぎ|りんご/, "耳が二つあれば、きっと私のです。見つけてくれてありがとう。隣、どうぞ。" ]]
};
