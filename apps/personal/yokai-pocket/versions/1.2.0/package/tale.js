"use strict";
const spellNames=[
 '春茶雨 铃月爪 伞花阵 迷梦面 百灯流 天鼓裂 河甲壁 幽蓝缚 朱印爪 鬼金棒 静音域 暖炉茶 雪绒舞 鲤跃潮 天狗骤风 樱吹雪 兜返 千狐火 沸玉泉 镇魂音 荆棘垒 连键斩 不倒身 米花香 万花扇 凉风眠 竹叶镰 夜瞳 归信潮 金鳞切 刻停 照心镜 毒孢潮 竹露 星愿灯 龙焰',
 '春茶雨 鈴月爪 傘花陣 夢の面 百灯流 天鼓 河甲壁 蒼の縛 朱印爪 鬼金棒 静寂 狸茶 雪うさぎ 鯉の滝登り 天狗風 桜吹雪 兜返し 千狐火 沸き湯 鎮魂歌 茨の壁 連打 不倒 米の香 花扇 涼風の夢 葉の鎌 夜の瞳 帰りの便 黄金斬 時止め 心鏡 毒の波 竹露 星灯り 竜の炎',
 'Tea Rain|Moon Paw|Parasol|Reverie|Lanterns|Sky Drum|Shell|Blue Bind|Red Seal|Iron Club|Mute|Hearth|Snow Puff|Koi Rush|Gale|Sakura|Helm|Foxfire|Hot Spring|Lullaby|Thorns|Key Rush|Undaunted|Rice Bloom|Fan Waltz|Chime|Leaf Edge|Night Eye|Air Mail|Gold Fin|Time Stop|Mirror|Spores|Bamboo|Star Wish|Dragon'
].map((a,i)=>a.split(i===2?'|':' '))
const perk=[0,1,2,3,4,5,3,4,5,0,1,2,5,0,1,3,4,2,1,5,0,2,3,4,1,0,3,2,5,4,3,1,2,0,4,5]
const perkCopy=(id)=>tr(
 ['若为连携，灵力返还 1','锁定出手的敌人时伤害 +1','格挡额外 +1','敌人蓄力时伤害 +2','本轮首位出手，治疗全队 1','目标半血以下伤害 +2'],
 ['連携で霊力 +1','行動する敵を狙うと威力 +1','防御 +1','強打の予告で威力 +2','巡の最初なら全員 HP +1','標的の HP 半分以下で威力 +2'],
 ['Refund 1 spirit on a chain','Target the acting foe for +1','Block 1 extra','Hit +2 before a smash','Act first in a round to heal all 1','Hit +2 at half target HP or less'])[perk[id]]
const chapters=[
 [2,'我在石阶上捡到一盏没写名字的灯。天亮前，咱们得找到它的主人。','石段に名前のない灯籠が落ちてたよ。夜明けまでに持ち主を探そう。','I found a nameless lantern on the steps. Let’s find its owner before dawn.'],
 [6,'灯里藏着一张湿纸条！只看得清一个「狐」字。','灯籠に濡れた手紙が！「狐」の字しか読めないよ。','A wet note inside! I can only read one word. Fox.'],
 [8,'九尾每年都在门前等人。那封信，怕是她一直没等到的那一封。','九尾は毎年、門で誰かを待つ。きっとその手紙をね。','Every year Kyūbi waits at the gate. Perhaps this is the letter she waits for.'],
 [12,'把纸放在温泉边试试。看，墨迹浮出来了。写信的人叫小铃。','温泉の湯気にかざして。ほら、差出人は鈴ちゃんだ。','Hold it over the steam. Look, the ink is back! Suzu wrote it.'],
 [10,'小铃搬家那天，把告别的话录在了风铃里。冰封住了声音。','鈴ちゃんは引っ越す日、風鈴に別れの言葉を残した。氷が音を閉じ込めたんだ。','Suzu left a goodbye in the wind chime when she moved away. Ice sealed its voice.'],
 [5,'跟着我的鼓点敲。咚，咚，叮！听见了吧？风铃醒了。','太鼓に合わせろ。ドン、ドン、リン！風鈴が目を覚ましたぞ。','Match my drum. Boom, boom, ting! Hear that? The chime is awake.'],
 [1,'「我在海边开了间茶铺。把灯点起来，我就能找到回家的路。」','「海辺に茶屋を開いたよ。灯籠に火をともして。帰り道がわかるように」','“I opened a tea shop by the sea. Light the lantern so I can find my way home.”'],
 [17,'等了这么多年，我都快忘记她的声音了。请帮我吹开门上的最后一道封印。','長く待ちすぎて、あの声を忘れるところだった。最後の封印を解いて。','I waited so long I nearly forgot her voice. Help me break the last seal.']
]
const endings=[
 '海面亮起一串灯火。小铃循着光跑上石阶，九尾把她裹进尾巴里。茶丸悄悄倒了两杯茶。',
 '远处传来三声轻响。九尾摇了摇风铃，小铃已笑着站在门边。茶丸说，茶一直都热着呢。'
]
function ending(r){
 const bright=r.fire>r.song
 return tr(endings[bright?0:1],bright?'海に灯りが並んだ。石段を駆け上がる鈴を九尾が包む。茶丸はそっとお茶を二杯注いだ。':'三つの鈴の音。九尾が風鈴を鳴らすと、門のそばに鈴の笑顔。お茶はずっと温かいよ、と茶丸が言った。',bright?'Lights bloom across the sea. Suzu races up the steps into nine waiting tails. Matcha quietly pours two cups.':'Three notes drift back. Kyūbi rings the chime and there is Suzu, smiling at the gate. “I kept the tea warm,” Matcha says.')
}
function upgrade(){
 const r=S.run
 r.fire??=0;r.song??=0;r.spark??=0;r.decisions??={};S.ends??=[]
 if(r.phase==='rest'&&r.picked)r.decisions[r.n]??=-1
}
function chapter(n){
 const row=chapters[n-1]
 return '<button class="line quote" data-a="tales">'+img(row[0])+'<span><b>'+nm(row[0])+'</b>　'+row[1+S.lang]+'</span></button>'
}
function branch(r){
 const i=r.n/2-1
 const q=tr(['湿透的信纸粘住了。','信上的风铃图案褪色了。','风铃恢复了声音。'],['手紙が濡れている。','風鈴の絵が薄れている。','風鈴が鳴り出した。'],['The wet pages stick together.','The chime sketch has faded.','The bell rings again.'])[i]
 const a=tr(['借灯火烘干','用朱砂描一笔','点亮归途'],['火で乾かす','朱で描く','道を照らす'],['Dry by fire','Paint in red','Light the way'])[i]
 const d=tr(['听河童读信','照着画系上铃铛','敲响归家的调子'],['河童に読んでもらう','鈴を結ぶ','帰りの歌を奏でる'],['Let Kappa read','Tie on a bell','Play her tune'])[i]
 return '<div class="frame center"><b>'+q+'</b><div class="actions">'+btn('vow:0',a+' · '+tr('灯火','灯火','Flame')+' +1','primary')+btn('vow:1',d+' · '+tr('铃音','鈴音','Chime')+' +1')+'</div><small>'+tr('灯火让合奏伤害 +1，铃音让合奏全队治疗 +1。选择决定结局。','灯火で合奏威力 +1、鈴音で全員回復 +1。選択で結末が変わる。','Each flame adds 1 damage to Duet. Each chime heals the party 1 more. Choices shape the ending.')+'</small></div>'
}
const deciding=r=>r.phase==='rest'&&[2,4,6].includes(r.n)&&r.decisions[r.n]===undefined
const bookName=()=>tr('无名灯笼','名もなき灯籠','The Nameless Lantern')
function tales(){
 const r=S.run
 panel('tales',bookName(),chapters.slice(0,Math.max(r.n,S.top)).map(([id,...s],i)=>'<div class="line quote">'+img(id)+'<span><b>'+place(i+1)+' · '+nm(id)+'</b><br>'+s[S.lang]+'</span></div>').join('')+S.ends.map(i=>'<div class="frame"><b>✦ '+tr('终章','終章','Epilogue')+'</b><p>'+ending({fire:1-i,song:i})+'</p></div>').join('')+btn('close',tr('返回','戻る','Back'),'primary'))
}
