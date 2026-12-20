'use strict'
const locations=()=>[...nightCars(),T('Music salon','音乐车','音楽室'),T('Darkroom','摄影暗房','暗室'),T('Observation car','观景尾车','展望車')]
const title=(part=S.part)=>part?T('The second voice','第二声部','もう一つの声'):T('The last refrain','遗失的尾声','消えた終楽章')
const intro=()=>S.part?T('02:15. A wire from the radio station. They need the original wax cylinder for the sunrise broadcast of the Voss solo. The player is empty. Someone has left a disc spinning in the salon. Even the rest between two phrases repeats exactly.','02:15，电台急电索要沃斯独奏曲的原始蜡筒，准备清晨首播。可放音机空了。隔壁音乐车还在传来琴声，连换气的停顿都分毫不差地重复着。','午前2時15分。夜明けにヴォスの独奏曲を流すため、放送局が原盤の蝋管を求めている。再生機は空だ。隣の音楽室から同じ旋律が、息継ぎの間まで正確に繰り返されている。'):T('23:17. The train went dark inside the tunnel. A single page vanished from compartment 7. Ada Voss cradles her violin. “You can keep the notes,” she whispers. “I need the words on the back.”','23:17，隧道里全车熄灯。七号包厢里只丢了一页纸。艾达·沃斯紧抱着小提琴，低声说：“那些音符我都会背。我想找回来的是背面的那句话。”','23時17分、トンネルの中で全車が停電した。七号個室から消えたのは紙一枚。アダ・ヴォスはバイオリンを抱きしめて言った。「音は全部覚えています。裏の一言だけ、取り戻してほしいのです」')
const facts=()=>nightFacts().concat([
[T('Forget-me-nots','勿忘草琴谱','勿忘草の譜面'),T('Under the flowers, four letters in blue ink. “D · F · A · E. Play our greeting to lift the lid.” In the margin, two sets of initials, V and L.B.','花下压着蓝墨水写的四个字母。“D · F · A · E。弹一遍我们的问候，暗格就开了。”页边留有 V 与 L.B. 两组签名。','花の下に青い文字。「D・F・A・E。二人の挨拶で蓋が開く」。余白には V と L.B. の署名。')],
[T('Hidden cylinder','暗格里的蜡筒','隠された蝋管'),T('Four hammers release a hidden catch. A black cylinder with the station seal lies in green felt. Two interlocking initials are cut into the rim.','四支弦槌先后牵动暗扣。绿毡里藏着带有电台印记的黑蜡筒，边缘刻着两组交叠的缩写。','四つのハンマーが留め金を外した。緑の布の中に放送局の印がある黒い蝋管。縁には二組の頭文字が重なる。')],
[T('Looping disc','循环唱片','繰り返す盤'),T('The disc was set to repeat at 02:04. On every eighth bar the same cough. Nobody had to be sitting at the piano.','02:04，唱针被拨到循环挡。每隔八小节就响起同一声咳嗽。琴凳上可以空无一人。','2時04分に反復に設定。八小節ごとに同じ咳が入る。鍵盤の前に誰もいなくても弾き続けられる。')],
[T('Torn glove','破损的手套','裂けた手袋'),T('Ivory silk. One of two pearl buttons is missing. A laundry mark inside the wrist reads “Bell”. The seam tore outwards.','象牙色丝手套，两颗珍珠扣只剩一颗。袖口内侧缝着洗衣签“Bell”，破口向外翻。','象牙色の絹。真珠のボタンが二つのうち一つだけ残る。内側の洗濯札に「Bell」。外へ裂けている。')],
[T('Cable release','快门线','レリーズ'),T('Novak rigged the camera to the player lid. Opening it tripped the shutter at 02:08. His exposure card says “Develop for twice the test time.”','诺瓦克把快门线接在放音机盖上。02:08，有人开盖触发快门。曝光卡上写着“显影时长取试片的两倍”。','ノヴァクは蓄音機の蓋とシャッターを結んだ。2時08分、蓋が開いた。露光表には「現像は試し焼きの倍の時間」。')],
[T('Test prints','试印照片','試し焼き'),T('Three railway prints. The middle test, marked 6 seconds, has both crisp snow and deep shadows. Iris notes that Emil was with her developing the dinner photos from 02:05 to 02:11.','三张铁路试印照，中间那张明暗层次最清楚，背面标着 6 秒。艾瑞丝附注，02:05 至 02:11，她一直在和埃米尔洗晚餐的照片。','三枚の試し焼き。雪と影がくっきり写った中央に「6秒」。アイリスによると2時05分から11分までエミールと夕食の写真を焼いていた。')],
[T('The last frame','快门下的手','最後の一枚'),T('At 02:08 a hand in an ivory glove lifts the cylinder off the spindle. The pearl fastening catches the flash. The negative shows no face.','02:08，一只戴象牙色手套的手正从转轴上取下蜡筒。珍珠扣在闪光中亮了一下。底片里没有拍到脸。','2時08分、象牙色の手袋が軸から蝋管を抜いた。真珠の留め具が光る。顔は写っていない。')],
[T('Camera bag','摄影挎包','撮影鞄'),T('The suspicious cardboard tubes are too narrow for a wax cylinder. Inside is a rehearsal print of two women sharing a piano bench ten winters ago. One is Ada’s mother.','可疑的纸筒太窄，装不下蜡筒。里面有十年前冬天的排练照，两位女士挤在同一张琴凳上，其中一位是艾达的母亲。','紙筒は蝋管には細すぎる。十年前の冬、二人の女性がピアノの椅子を分け合う写真が入っていた。一人はアダの母だ。')],
[T('First take','原声录音','最初の録音'),T('A woman counts in, then another voice. “Lucia, you wrote the answer. Shall we put both names on it?” Four piano notes. A violin answers in the same rhythm.','有人数起拍子。另一个声音说：“露西娅，应答句是你写的。把我们两个的名字都印上去，好吗？”四个琴音响起，小提琴以同样的节奏作答。','拍を数える声に、別の声が重なる。「ルチア、応答を書いたのはあなたよ。二人の名前を載せましょう」。ピアノの四音に同じリズムでバイオリンが答える。')],
[T('Air schedule','播出单','放送予定表'),T('01:59. A revised order from the sponsor strikes out Bell’s name. “Voss alone sells tickets. Cut the opening conversation.” Broadcast scheduled for 05:40.','01:59，赞助方更改播出单，划掉了贝尔的名字。“只写沃斯才卖座。剪掉开头的对话。”首播定在 05:40。','1時59分、提供元の指示でベルの名を抹消。「ヴォス単独の方が売れる。冒頭の会話は切れ」。放送は5時40分。')],
[T('Monitor phones','监听耳机','モニター'),T('The disc speed is marked 78. Under it is a separate brass plate for the old cylinder machine. “Double the disc speed, then add four revolutions per minute.”','唱片转速标着 78。下方另有一块旧式蜡筒机的黄铜铭牌。“将唱片转速翻倍，再每分钟增加四转。”','円盤は毎分78回転。下の真鍮板に古い蝋管用の指示。「円盤の倍に毎分四回転を足すこと」。')],
[T('Loose pearl','遗落的珍珠扣','落ちた真珠'),T('A white thread caught on the emergency handle beside the player. Below it, a pearl with a sheared stem. The emergency brake was never pulled.','放音机旁的紧急拉手勾住一截白丝线，下面落着一枚断脚的珍珠扣。紧急制动从未启动。','再生機のそばの非常取っ手に白い絹糸。下には足の折れた真珠ボタン。ブレーキが使われた形跡はない。')]
])
const links=()=>nightLinks().concat([
[14,16,T('Could the pianist have left at 02:08?','02:08，琴手能离开吗？','2時08分に奏者は席を離れられたか？'),T('The repeat had already started when the player lid triggered the shutter. The music gave the pianist an alibi.','开盖触发快门时，唱片早已开始循环。琴声制造了不在场证明。','蓋が開いた時にはもう盤が反復していた。音だけでアリバイができる。')],
[15,23,T('What tore at the rear of the train?','什么东西在车尾被勾破了？','最後尾で何が裂けた？'),T('The thread and missing button put Bell’s glove at the handle by the player.','白丝和断扣证明贝尔的手套曾在放音机旁被拉手勾住。','糸とボタンから、ベルの手袋が再生機の横で引っ掛かったと分かる。')],
[20,21,T('What was the sponsor cutting?','赞助方要剪掉什么？','提供元は何を消そうとした？'),T('The opening words prove Bell wrote the reply. Without them the station could pass the duet off as a solo.','开场对白证明应答句由贝尔写成。没有它，电台就能把合写的曲子包装成一人独作。','冒頭の言葉はベルが応答を書いた証拠。切れば合作を一人の曲にできる。')]
])

const cast=()=>S.part?[0,2,4,5]:[0,1,2,3]
const people=()=>{
 const a=nightCast()
 if(!S.part)return a
 a[0]=[...a[0].slice(0,2),T('My mother played one half of a tune at the door. Someone inside always answered. I thought that was how every family knocked.','母亲在门外哼半句，屋里就有人接下半句。我小时候以为，家家户户都这样敲门。','母は戸口で旋律の半分を歌い、家の中の誰かが答えました。どこの家でもあれがノックだと思っていました。'),T('The other woman on the bench is Lucia! I remember now. If she’ll play her part again, I’ll answer with Mother’s.','琴凳上另一个人是露西娅！我记起来了。只要她愿意再弹那半句，我就用妈妈的半句回答她。','ピアノの隣はルチア！ 思い出しました。あの人がもう半分を弾いてくれたら、私が母の旋律で答えます。')]
 a[2]=[...a[2].slice(0,2),T('Emil never left the red light. I held the tongs while he washed the prints. Then came the flash from the next car.','埃米尔没离开过红灯底下。我帮他夹着照片，他在冲水，隔壁车厢突然闪了一下。','エミールはずっと赤い灯りの下でした。彼が水で洗い、私が印画紙を挟んでいたら、隣の車両で光が。'),T('At two I delivered this copy to Bell. She folded the slip through her own name. Not a word, just that one precise fold.','两点整我把副本交给贝尔。她一句话也没说，沿着自己的名字，整整齐齐折了一道。','二時に控えをベルに渡したら、自分の名前にぴったり重なるように紙を折りました。黙ったまま。')]
 a[4]=['Lucia Bell',T('Pianist','钢琴家','ピアニスト'),T('I played without a break until a quarter past two. You heard the piano. Ask anyone on this train.','我一直弹到两点一刻，中间没停过。你也听见琴声了吧？随便去问车上的人。','二時十五分まで休まず弾いていました。ピアノが聞こえたでしょう。誰にでも聞いてください。'),T('Yes, it is my glove. When the flash went off I caught my cuff on the handle. Have you listened to the first few seconds? There’s a question there. I still haven’t answered.','是我的手套。闪光灯亮时我被拉手勾到了。你听过录音的开头吗？里面有个问题。到今天我都还没有回答。','私の手袋です。閃光に驚いて袖を引っ掛けました。冒頭の問いを聞きましたか。今もまだ、答えを返せないままです。')]
 a[5]=['Emil Novak',T('Rail photographer','铁路摄影师','鉄道写真家'),T('They hired me to photograph a premiere. Twice this week the player was opened without a witness. I made the lid its own witness.','他们雇我拍首播纪念照。这周放音机被人悄悄打开了两次，所以我让盖子自己当一回证人。','初放送の記念撮影を頼まれました。今週二度もこっそり蓋が開けられたので、蓋を証人にしたんです。'),T('One frame, one flash. The wire did its work while Iris and I were in the darkroom. The cuff should tell you more than the face would.','一次快门，一次闪光。快门线替我拍照时，我还和艾瑞丝在暗房里。看袖口，比看脸更有用。','一度の閃光で一枚。私とアイリスは暗室でした。顔より袖口のほうがよく語りますよ。')]
 return a
}
const follow=()=>S.part?{0:19,2:21,4:18,5:16}:[6,0,8,9]
const finalTitles=()=>T(['Private recital','The long inquiry','Morning edition','The sealed archive','Two names on air','The answer at dawn'],['私人演奏会','漫长的审理','晨报头版','封存的原声','两个名字','黎明的应答'],['小さな演奏会','長い審理','朝刊の一面','封印された原盤','二人の名前','夜明けの応答'])
const epilogues=()=>T([
'Ada slips the page under her bow. At dawn the lost coda floats down the platform. The dispute goes on, but for one night the music belongs to her.',
'The envelope goes into evidence. Months later a letter arrives. Ada has won her case. Two tickets for opening night slip out of the envelope.',
'Iris sends the dedication ahead. At the first station, paperboys are already shouting Ada’s name. The bank withdraws its claim before breakfast.',
'You file the cylinder with the joint manuscript. The station airs a weather bulletin. Years later, archivists find that someone kept leaving fresh forget-me-nots by the drawer.',
'The announcer reads both names. The record turns. Once, in the pause between the last two notes, you can hear someone laughing on the other side of the glass.',
'At 05:40 Lucia plays four notes. Ada answers on the violin. No one cuts the silence before the applause. In spring, the concert hall prints the first program with both names. Your seat is between two bunches of blue flowers.'
],[
'艾达把那页纸夹在琴弓下。黎明时，失落的尾声飘过站台。版权之争仍未结束，但至少今夜，音乐属于她。',
'信封被列为证物。几个月后，艾达来信说她胜诉了。你倒过信封，两张首演门票落到桌上。',
'艾瑞丝提前发出了题词。列车停靠第一站时，报童已在高喊艾达的名字。早饭还没送来，银行就撤回了主张。',
'你把蜡筒和合写的手稿一起存入档案馆。电台改播了天气预报。多年后，馆员仍不时在抽屉旁发现新鲜的勿忘草。',
'播音员念出了两个人的名字。唱盘转起来。最后两个音之间，隔着玻璃，能听见一个人轻轻笑出了声。',
'05:40，露西娅弹出四个音，艾达用小提琴应答。掌声前的那段沉默，谁都没剪掉。春天，音乐厅第一次把两个名字印在同一张节目单上。你的座位，在两束蓝花之间。'
],[
'アダは弓の下に一枚を挟んだ。夜明けのホームに終楽章が響く。争いは続くが、今夜の音楽は彼女のものだ。',
'封筒は証拠となった。数か月後、アダから勝訴の手紙が届く。逆さにした封筒から初日の切符が二枚落ちた。',
'アイリスが献辞を打電した。最初の駅で新聞売りはもうアダの名を叫んでいた。朝食前に銀行は手を引いた。',
'蝋管と合作の楽譜を一緒に保管した。放送局は天気予報を流した。何年たっても引き出しのそばには新しい勿忘草が置かれた。',
'アナウンサーが二人の名を読んだ。盤が回る。最後の二音の隙間に、ガラスの向こうで誰かが小さく笑った。',
'5時40分、ルチアの四音にアダがバイオリンで応えた。拍手までの静寂は誰も切らなかった。春、二人の名が並ぶ初めての公演。あなたの席は二束の青い花の間にあった。'
])
