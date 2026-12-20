const shopKeys = [
  "music", "musicOn", "musicOff", "defenses", "recruited", "slots", "upcoming",
  "archerName", "archerDetail", "catapultName", "catapultDetail", "barricadeName", "barricadeDetail",
  "cavalryName", "cavalryDetail", "infantryName", "infantryDetail",
];

const copy = {
  en: {
    shop: [
      "Music", "Music on", "Music off", "Defenses", "{item} deployed.", "{n}/{max}", "Next: {name}",
      "Wall archer", "Fires in your volley from the battlements.", "Catapult", "Lobs stones that hit groups on the ground.",
      "Barricade", "Stops ground monsters until broken.", "Cavalry", "Rides out to meet ground monsters with a heavy charge.",
      "Infantry", "Marches out to fight ground monsters with sword and shield.",
    ],
    levels: [
      ["Bramble Mire", "Briar Broods split into two mosslings when defeated."],
      ["Lantern Fen", "Fen Wisps fade through arrows. Frost makes them solid."],
      ["Wolfwood Road", "Grave Wolves sprint once they reach the middle of the road."],
      ["Ironwind Pass", "Iron Sentinels shrug off part of each arrow hit. Frost and catapult stones bypass their armor."],
      ["The Ember Kilns", "Powder Imps blow themselves up to destroy barricades."],
      ["The Veiled Chapel", "Veil Hexers heal nearby monsters. Take them out early."],
      ["The Broken Quarry", "Quarry Golems hit ground defenders especially hard."],
      ["Frostglass Ridge", "Glasswing Drakes fly over ground defenses and take extra damage from frost."],
      ["The Witches’ Hollow", "Barrow Crones summon up to three mosslings each."],
      ["The Cinder Gate", "The Ash Wyrm scorches nearby ground defenses. Keep firing while it advances."],
    ],
  },
  "zh-CN": {
    shop: [
      "配乐", "配乐开启", "配乐关闭", "守城单位", "已部署{item}。", "{n}/{max}", "下一关：{name}",
      "城墙弓箭手", "驻守城垛，随你一起齐射。", "投石车", "抛出石弹，对地面敌群造成伤害。",
      "路障", "在被摧毁前阻挡地面怪物。", "骑兵", "主动出城冲锋，迎击地面怪物。",
      "步兵", "主动向前推进，以剑盾迎战地面怪物。",
    ],
    levels: [
      ["荆棘沼泽", "棘丛怪被击败后会分裂成两只苔藓怪。"],
      ["灯影湿地", "沼泽幽灵虚化时能穿过箭矢，冰霜可使其现形。"],
      ["狼林古道", "墓狼抵达道路中段后会加速冲刺。"],
      ["铁风山口", "铁甲哨兵会抵消部分箭伤，冰霜和投石车可以绕过护甲。"],
      ["余烬窑场", "火药小鬼会引爆自己，炸毁路障。"],
      ["薄暮礼拜堂", "帷幕术士会治疗附近的怪物，优先击败它们。"],
      ["断壁采石场", "采石场巨像对地面守军造成重创。"],
      ["霜晶山脊", "晶翼飞龙能飞越地面防线，并受到额外冰霜伤害。"],
      ["女巫幽谷", "每个古墓巫婆最多会召唤三只苔藓怪。"],
      ["灰烬之门", "灰烬巨龙会灼烧附近的地面防线。趁它推进时持续射击。"],
    ],
  },
  ja: {
    shop: [
      "音楽", "音楽オン", "音楽オフ", "防衛部隊", "{item}を配置しました。", "{n}/{max}", "次：{name}",
      "城壁の弓兵", "城壁からあなたと同時に矢を放つ。", "投石機", "石を放ち、地上の敵をまとめて攻撃。",
      "バリケード", "壊されるまで地上の敵を足止め。", "騎兵", "街道を駆け、地上の魔物に突撃する。",
      "歩兵", "前進し、剣と盾で地上の敵を迎え撃つ。",
    ],
    levels: [
      ["茨の沼", "茨の魔物は倒されると苔の魔物2体に分かれる。"],
      ["灯火の湿原", "沼の鬼火は矢をすり抜ける。氷の魔法で実体化する。"],
      ["狼森の街道", "墓狼は街道の中ほどから疾走する。"],
      ["鉄風の峠", "鉄の番兵は矢を軽減する。氷と投石は装甲を無視する。"],
      ["残り火の窯場", "火薬小鬼は自爆してバリケードを壊す。"],
      ["帳の礼拝堂", "帳の呪術師は周囲の魔物を回復する。優先して倒そう。"],
      ["崩れた採石場", "採石場のゴーレムは地上部隊に大きなダメージを与える。"],
      ["霜硝子の尾根", "玻璃翼の飛竜は地上の守りを越えて飛ぶ。氷が弱点。"],
      ["魔女の谷", "塚の魔女はそれぞれ苔の魔物を最大3体召喚する。"],
      ["燃えさしの門", "灰の大竜は付近の地上部隊を焼く。前進中に矢を放とう。"],
    ],
  },
  es: {
    shop: [
      "Música", "Música activada", "Música desactivada", "Defensas", "{item} en posición.", "{n}/{max}", "Siguiente: {name}",
      "Arquero de muralla", "Dispara contigo desde las almenas.", "Catapulta", "Lanza piedras contra grupos en tierra.",
      "Barricada", "Detiene a los monstruos terrestres hasta que se rompe.", "Caballería", "Sale al camino y carga contra los monstruos terrestres.",
      "Infantería", "Avanza para combatir con espada y escudo.",
    ],
    levels: [
      ["Ciénaga de las Zarzas", "Cada Engendro de Zarza se divide en dos musgos al caer."],
      ["Humedal del Farol", "Los Fuegos del Pantano atraviesan las flechas. El hielo los vuelve sólidos."],
      ["Camino de Lobobosque", "Los Lobos de Tumba aceleran al llegar a la mitad del camino."],
      ["Paso del Viento de Hierro", "Los Centinelas de Hierro resisten flechas. El hielo y la catapulta ignoran su armadura."],
      ["Hornos de las Brasas", "Los Diablillos de Pólvora explotan para destruir las barricadas."],
      ["Capilla del Velo", "Los Brujos del Velo curan a los monstruos cercanos. Elimínalos primero."],
      ["Cantera Quebrada", "Los Gólems de Cantera golpean con fuerza a las defensas terrestres."],
      ["Cresta de Cristal Helado", "Los Dracos de Ala de Vidrio vuelan sobre las defensas terrestres y son débiles al hielo."],
      ["Hondonada de las Brujas", "Cada Bruja del Túmulo invoca hasta tres musgos."],
      ["Puerta de las Cenizas", "El Dragón de Ceniza quema las defensas terrestres cercanas. Dispara mientras avanza."],
    ],
  },
  ko: {
    shop: [
      "배경음악", "배경음악 켜짐", "배경음악 꺼짐", "방어 병력", "{item} 배치 완료.", "{n}/{max}", "다음: {name}",
      "성벽 궁수", "성벽에서 플레이어와 동시에 화살을 쏩니다.", "투석기", "돌을 던져 지상 적 무리를 공격합니다.",
      "바리케이드", "부서질 때까지 지상 괴물을 막습니다.", "기병", "앞으로 달려가 지상 괴물에게 돌격합니다.",
      "보병", "앞으로 진격해 검과 방패로 지상 괴물과 싸웁니다.",
    ],
    levels: [
      ["가시 늪", "가시 괴물은 쓰러지면 이끼 괴물 두 마리로 갈라집니다."],
      ["등불 습지", "늪의 도깨비불은 화살을 통과시킵니다. 서리로 실체를 드러내세요."],
      ["늑대숲 길", "무덤 늑대는 길 중간부터 질주합니다."],
      ["쇠바람 고개", "철갑 파수꾼은 화살 피해를 줄입니다. 서리와 투석기는 갑옷을 무시합니다."],
      ["잿불 가마", "화약 임프는 자폭하여 바리케이드를 부숩니다."],
      ["장막의 예배당", "장막 주술사는 주변 괴물을 치유합니다. 먼저 쓰러뜨리세요."],
      ["무너진 채석장", "채석장 골렘은 지상 수비대에 큰 피해를 줍니다."],
      ["서리유리 능선", "유리날개 비룡은 지상 방어선을 넘으며 서리에 약합니다."],
      ["마녀 골짜기", "고분 마녀는 각각 이끼 괴물을 최대 세 마리 소환합니다."],
      ["잿더미 관문", "잿빛 용은 주변 지상 수비대를 불태웁니다. 다가오는 동안 계속 쏘세요."],
    ],
  },
  ru: {
    shop: [
      "Музыка", "Музыка включена", "Музыка выключена", "Оборона", "{item} на позиции.", "{n}/{max}", "Далее: {name}",
      "Лучник на стене", "Стреляет со стены одновременно с вами.", "Катапульта", "Бьёт камнями по группам наземных врагов.",
      "Баррикада", "Задерживает наземных чудовищ, пока не сломается.", "Конница", "Выезжает навстречу наземным чудовищам и атакует с разбега.",
      "Пехота", "Идёт вперёд и сражается с наземными чудовищами мечом и щитом.",
    ],
    levels: [
      ["Колючая топь", "Колючий выводок после гибели распадается на двух мшистиков."],
      ["Фонарные болота", "Болотные огоньки пропускают стрелы сквозь себя. Мороз делает их плотными."],
      ["Дорога Волчьего леса", "Могильные волки ускоряются на середине дороги."],
      ["Перевал Железного Ветра", "Железные стражи частично гасят урон стрел. Мороз и камни пробивают броню."],
      ["Тлеющие печи", "Пороховые бесы взрываются и уничтожают баррикады."],
      ["Часовня Завесы", "Колдуны Завесы лечат чудовищ рядом. Убейте их первыми."],
      ["Заброшенная каменоломня", "Каменные големы особенно сильно бьют наземную оборону."],
      ["Хребет Морозного Стекла", "Стеклокрылые драконы перелетают оборону и уязвимы к морозу."],
      ["Ведьмина лощина", "Каждая курганная ведьма призывает до трёх мшистиков."],
      ["Пепельные ворота", "Пепельный змей обжигает ближайшую наземную оборону. Стреляйте, пока он приближается."],
    ],
  },
};

export const campaignMessages = Object.fromEntries(Object.entries(copy).map(([language, { shop, levels }]) => [
  language,
  Object.fromEntries([
    ...shopKeys.map((key, index) => [key, shop[index]]),
    ...levels.flatMap(([name, story], index) => [["wave" + (index + 7), name], ["story" + (index + 7), story]]),
  ]),
]));
