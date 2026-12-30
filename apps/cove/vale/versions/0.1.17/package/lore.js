// The English passage is both the source text and the key used by tr().
const translations = {};
function passage(en, zh, ja, ko) {
  translations[en] = [zh, ja, ko];
  return en;
}

export const lore = {
  prologue: passage(
    'Baron Voss has seized the village grain. He plans to burn the fields and sell the harvest back at ten times its price. Mia, a wagon driver, needs your help to stop him.',
    '沃斯男爵抢走了村里的粮食。他打算烧掉麦田，再把粮食按十倍的价钱卖回来。车夫米娅找到了你。',
    'ヴォス男爵は村の穀物を奪った。畑を焼き、十倍の値で売りつけるつもりだ。御者のミアが助けを求めている。',
    '보스 남작이 마을의 곡물을 빼앗았다. 밭을 태운 뒤 열 배 값에 되팔 속셈이다. 마부 미아가 도움을 청하러 왔다.',
  ),
  maps: {
    reach: passage(
      'After the quake, the highlanders built five bridges from their own roof beams. If the carts fail to cross, supper will cost them next spring’s seed.',
      '地动那年，山民拆下自家房梁，架起五座桥。粮车再过不来，今晚就得煮掉明春的种子。',
      '大地震のあと、山の民は家の梁を外して五つの橋を架けた。荷車が届かなければ、今夜は来春の種籾を炊くしかない。',
      '땅이 갈라지던 해, 산사람들은 제집 대들보를 빼내 다리 다섯을 놓았다. 수레가 못 건너오면 오늘 저녁엔 내년 봄에 심을 씨앗을 삶아야 한다.',
    ),
    vale: passage(
      'Voss controls all three bridges. Pip hid the granary keys at Eastwatch before he was caught.',
      '沃斯控制了星谷的三座桥。阿洛被捕前，把粮仓钥匙藏在了东哨站。',
      'ヴォスは三本の橋を支配している。捕まる前、ピップは東の詰所に穀倉の鍵を隠した。',
      '보스가 다리 세 곳을 장악했다. 핍은 잡히기 전 동쪽 초소에 곡물 창고 열쇠를 숨겼다.',
    ),
  },
  objectives: {
    boss: passage(
      'Ashwing’s scales were white before the fire. Even in defeat, the old dragon leaves a little warmth to those who stood their ground.',
      '大火之前，烬翼古龙有一身雪白的鳞。每次倒下，它都把翼下最后一丝暖意留给迎战的人。',
      '大火の前、灰翼の古竜の鱗は雪のように白かった。倒れるたびに、翼の下の最後のぬくもりを、立ち向かった者に託す。',
      '불이 나기 전 잿빛날개 고룡의 비늘은 눈처럼 희었다. 고룡은 쓰러질 때마다 끝까지 맞선 이들에게 날개 아래 마지막 온기를 남긴다.',
    ),
    west: passage(
      'The order to close Westwatch bears the seal of Eastwatch. The ink is wet, but the signer has been dead a hundred years.',
      '西哨站收到的封路令盖着东哨站的印。墨迹未干，落款的人却已死去百年。',
      '西の哨所に届いた封鎖命令には東の哨所の印がある。墨はまだ乾かぬのに、署名の主は百年前に死んでいる。',
      '서쪽 초소에 도착한 봉쇄령에는 동쪽 초소의 인장이 찍혀 있다. 잉크도 채 마르지 않았건만 서명한 이는 백 년 전에 죽었다.',
    ),
    east: passage(
      'Eastwatch got its orders from the west. Fit the two orders together and the backs make a map to a dragon’s nest.',
      '东哨站的封路令来自西哨站。把两张纸拼在一起，背面恰好是一幅通往龙巢的地图。',
      '東の哨所に届いた封鎖命令は西から来た。二枚の紙をつなぐと、裏には竜の巣へと続く道が描かれている。',
      '동쪽 초소의 봉쇄령은 서쪽 초소에서 왔다. 명령서 두 장을 맞대면 뒷면에 용의 둥지로 가는 지도가 나타난다.',
    ),
  },
  factions: [
    passage(
      'The bridgewrights cast the oath into their shields. Ordered to bar the crossing, their heirs raised a roof of shields over the grain carts.',
      '造桥人把誓言铸在盾上。后人奉命封桥，却把一面面盾牌举过粮车，搭成了长廊。',
      '橋を架けた者たちは誓いを盾に鋳込んだ。橋を封じるよう命じられた子孫は、荷車の上に盾を掲げ、長い屋根を作った。',
      '다리를 놓은 이들은 방패에 맹세를 새겼다. 다리를 막으라는 명을 받은 후손들은 수레 위로 방패를 들어 긴 지붕을 만들었다.',
    ),
    passage(
      'The elves lent the bridgewrights seven oaks for a hundred years. At dawn all seven took their first step home.',
      '精灵借出七棵古橡修桥，约定百年后归还。今晨，七棵树都朝故乡迈出了第一步。',
      'エルフは橋を架けるため、百年の約束で七本の古い樫を貸した。今朝、その七本が一斉に森への一歩を踏み出した。',
      '엘프들은 백 년 뒤에 돌려받기로 하고 다리 놓을 참나무 일곱 그루를 빌려주었다. 오늘 새벽 일곱 그루가 일제히 고향을 향해 첫걸음을 뗐다.',
    ),
    passage(
      'For cutting a path through the fire, the orcs asked only for the first batch of bread. Tonight the ovens are empty, and the axes are out again.',
      '兽族劈开火场救人，只讨了头炉面包作报酬。今夜炉膛空空，他们又提起了斧头。',
      '炎の中に逃げ道を切り開いたオークが求めたのは、最初に焼けるパンだけだった。今宵、窯は空っぽで、彼らは再び斧を手にした。',
      '불길 속에 피란길을 낸 오크들이 대가로 바란 건 첫 가마에서 구운 빵뿐이었다. 오늘 밤 화덕이 텅 비자 그들은 다시 도끼를 들었다.',
    ),
    passage(
      'For generations the Frostborn have guarded the wildfire they sealed inside the glacier. Last night the first drop of meltwater scalded a sentry’s hand.',
      '霜裔族将山火封在冰川深处，世代看守。昨夜，第一滴融水烫伤了守卫的手。',
      '霜の民は山火事を氷河に封じ、代々見張ってきた。昨夜、最初の雪解けのしずくが番人の手を焼いた。',
      '서리족은 산불을 빙하 깊이 가두고 대대로 지켜 왔다. 어젯밤 얼음이 녹아 떨어진 첫 물방울에 파수꾼이 손을 데었다.',
    ),
    passage(
      'Those who lie in the riverbed swore the oath too. When the living burned the roll of witnesses, the dead came ashore to testify.',
      '长眠河底的人也曾立誓。活人烧了见证者的名册，死者便亲自上岸作证。',
      '川底に眠る者たちもあの誓いを立てた。生者が証人の名簿を焼くと、死者は自ら証言するため岸に上がった。',
      '강바닥에 잠든 이들도 그날 함께 맹세했다. 산 자들이 증인 명부를 불태우자 죽은 자들이 몸소 증언하러 뭍으로 올라왔다.',
    ),
  ],
  heroes: [
    passage(
      'The notch on the haft of his father’s bridge hammer marks how tall Brann was at seven.',
      '布兰继承了父亲的造桥锤，锤柄上还刻着他七岁时的身高。',
      '父から継いだ橋造りの槌の柄には、七歳のブランの背丈を刻んだ跡がある。',
      '아버지에게 물려받은 다리 공사용 망치 자루에는 일곱 살 브란의 키가 새겨져 있다.',
    ),
    passage(
      'Lyra let the little grain thief go, then shot out the lanterns of his pursuers.',
      '莱拉放走了偷粮的孩子，又一箭射灭了追兵的灯。',
      'ライラは穀物を盗んだ子を逃がし、追っ手の明かりを矢で射抜いた。',
      '라이라는 곡식을 훔친 아이를 놓아주고 뒤쫓는 병사들의 등불을 쏴 껐다.',
    ),
    passage(
      'With each breath Vesper steals, one drowned witness gets to speak.',
      '维斯珀每夺来一口气，河底便有一位证人得以开口。',
      'ヴェスパーがひと息奪うたび、川底の証人が一人、声を取り戻す。',
      '베스퍼가 숨을 한 모금 빼앗을 때마다 강바닥의 증인 한 명이 입을 연다.',
    ),
    passage(
      'There is one drop of water in Orsa’s palm that all her winter cannot freeze.',
      '奥莎掌心那滴滚烫的融水，耗尽她一冬的法力也冻不住。',
      'オルサの手のひらに、一冬ぶんの魔力を使っても凍らない熱いしずくがある。',
      '오르사의 손바닥에는 한겨울의 마력을 다 써도 얼지 않는 뜨거운 물방울이 있다.',
    ),
    passage(
      'Rook sends the first arrow into the clouds so the lost can see the bridge.',
      '鲁克总把第一箭射进云里，借一道闪电为迷路的人照亮桥面。',
      'ルークの最初の矢は雲を射て、道に迷った人のために稲妻で橋を照らす。',
      '루크는 늘 첫 화살을 구름에 쏘아 길 잃은 이들에게 번개로 다리를 비춰 준다.',
    ),
    passage(
      'Pyra keeps her axe alight so every village on the march can rekindle its ovens.',
      '派拉让斧刃上的火昼夜不熄，好让沿途村庄重燃炉灶。',
      'パイラは道中の村々のかまどに火を分けるため、斧の炎を絶やさない。',
      '파이라는 지나는 마을마다 아궁이에 불을 나눠 주려 도끼의 불꽃을 꺼뜨리지 않는다.',
    ),
    passage(
      'Aurelia tore both armies’ banners into bandages until nobody could tell the wounded apart.',
      '奥瑞莉娅撕了两军的旗做绷带，裹好伤口，便分不清敌我了。',
      'アウレリアが両軍の旗を裂いて包帯にすると、手当てを終えた兵は敵味方の見分けがつかなくなった。',
      '아우렐리아가 양쪽 군기를 찢어 상처를 감고 나니 부상자 중 누가 적이고 누가 아군인지 알 수 없었다.',
    ),
    passage(
      'Ear to the rock, Korr heard the mountain whisper his childhood name.',
      '科尔把耳朵贴上岩壁，听见山腹深处有人唤他的小名。',
      '岩肌に耳を当てたコールは、山の奥で幼い頃の名を呼ぶ声を聞いた。',
      '바위에 귀를 댄 코르는 산속 깊은 곳에서 제 아명을 부르는 소리를 들었다.',
    ),
    passage(
      'Torv has hauled forty people out of the ice, and the last still hunts him.',
      '托尔夫的冰钩救起过四十个人，最后一个至今还在追杀他。',
      'トルヴが氷の鉤で救った四十人のうち、最後の一人は今も彼の命を狙っている。',
      '토르브가 얼음 갈고리로 구해 낸 마흔 명 중 마지막 한 사람은 아직도 그의 목숨을 노린다.',
    ),
    passage(
      'The name on Nyx’s next contract is the one she bore in life.',
      '妮克丝接到新的刺杀令，纸上写着她生前的名字。',
      'ニュクスが受け取った次の暗殺指令には、彼女が生前に名乗っていた名があった。',
      '닉스가 받아 든 다음 암살 명령서에는 생전에 쓰던 자신의 이름이 적혀 있었다.',
    ),
    passage(
      'Cedric tied a baker’s apron to his lance, the only flag the sentries would let through.',
      '塞德里克把面包师的围裙系上枪尖，守卫只肯放这面旗过桥。',
      'セドリックが槍に結んだパン屋の前掛けは、番兵が唯一通してくれる旗だった。',
      '세드릭이 창끝에 묶은 빵집 앞치마는 보초가 통과시켜 주는 유일한 깃발이었다.',
    ),
    passage(
      'When Zephyr rescued a nest from the burning belfry, six sparrows joined the cavalry.',
      '晴岚从着火的钟楼里救出一窝小雀，狮鹫骑兵从此多了六名新兵。',
      'ゼファーが燃える鐘楼から巣を一つ救い出した日、騎兵隊には六羽の雀が入隊した。',
      '제피르가 불타는 종탑에서 둥지 하나를 구해 낸 날, 기병대에 참새 여섯 마리가 입대했다.',
    ),
    passage(
      'Rowan’s first step in a century cost a child in his branches half a bowl of soup.',
      '罗文迈出百年来的第一步，住在他树冠里的孩子洒了半碗汤。',
      'ローワンが百年ぶりに一歩踏み出すと、枝の上に住む子がスープを半分こぼした。',
      '로완이 백 년 만에 첫발을 떼자 가지 위에 사는 아이가 수프를 반 그릇이나 쏟았다.',
    ),
    passage(
      'Syth taught the village healer to make medicine from venom, but kept her fear of needles a secret.',
      '茜丝教村医用蛇毒制药，唯独没告诉他自己怕针。',
      'シスは村医者に蛇毒から薬を作る術を教えたが、針が怖いことだけは黙っていた。',
      '시스는 마을 의원에게 뱀독으로 약 짓는 법을 가르쳤지만 바늘을 무서워한다는 건 비밀로 했다.',
    ),
    passage(
      'Drog cut the prisoner’s chains with one axe and offered him the other.',
      '德罗格用一柄斧头劈开俘虏的锁链，又把另一柄递给了他。',
      'ドログは片方の斧で捕虜の鎖を断ち、もう片方をその手に渡した。',
      '드로그는 한쪽 도끼로 포로의 사슬을 끊고 다른 한 자루는 그에게 건넸다.',
    ),
    passage(
      'Each time Fen sheds his wolf form, his mother makes him say his own name.',
      '芬恩每次化狼归来，母亲都要他先说一遍自己的名字。',
      'フェンが狼の姿から戻るたび、母はまず自分の名を言わせる。',
      '펜이 늑대의 모습에서 돌아올 때마다 어머니는 먼저 제 이름을 말해 보라고 한다.',
    ),
    passage(
      'Skadi caught the scent of a nestmate in the ash and flew alone across the ice.',
      '丝卡蒂从灰里嗅出了同巢的气息，独自飞越冰川来寻烬翼。',
      'スカディは灰の中に同じ巣で育った竜の匂いを嗅ぎ取り、ひとり氷河を越えて飛んできた。',
      '스카디는 잿더미에서 한 둥지에서 자란 용의 냄새를 맡고 홀로 빙하를 날아 건넜다.',
    ),
    passage(
      'Borin waded through the drifting ice with six little fists buried in his fur.',
      '博林迎着碎冰蹚过河，六只小手紧紧攥着他背上的长毛。',
      'ボリンは背の毛にしがみつく六つの小さな手を乗せて、流氷をかき分け川を渡った。',
      '보린은 작은 손 여섯이 등 털을 꼭 움켜쥔 채로 떠내려오는 얼음을 헤치며 강을 건넜다.',
    ),
    passage(
      'Velka spent the night stitching a broken bridge together, and at dawn all anyone saw was a web.',
      '薇尔卡用蛛丝缝了一夜断桥，天亮后人们却只看见一张网。',
      'ヴェルカはひと晩かけて壊れた橋を縫い合わせたが、朝の人々の目にはただの蜘蛛の巣と映った。',
      '벨카는 밤새 끊어진 다리를 꿰매 이었지만 아침이 되자 사람들 눈에는 거미줄만 보였다.',
    ),
    passage(
      'Moros woke three soldiers from their graves to ask who else had signed the oath.',
      '莫罗斯唤醒三名阵亡的士兵，只为问清誓约上还签着谁的名字。',
      'モロスが墓から兵を三人呼び起こしたのは、誓約書にほかに誰の名があったかを尋ねるためだ。',
      '모로스는 서약서에 또 누가 서명했는지 물으려고 무덤에서 병사 셋을 깨웠다.',
    ),
  ],
};
export default translations;
