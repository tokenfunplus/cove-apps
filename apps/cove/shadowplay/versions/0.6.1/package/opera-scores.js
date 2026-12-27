// New scores append to the old repertoire, preserving its existing indices.
export const operaRoles = ['Zhao Yun', 'Bai Suzhen', 'Zhang Fei', 'Ferryman Qiao']
export const operaSets = ['Changban Pass', 'West Lake', 'Dragon Hall', 'Moonlit ferry']
export const operaMotions = ['Flourish', 'Sing', 'Stamp']
export const operaZh = {
  'Zhao Yun': '赵云',
  'Bai Suzhen': '白素贞',
  'Zhang Fei': '张飞',
  'Ferryman Qiao': '乔船翁',
  'Changban Pass': '长坂关',
  'West Lake': '西湖烟雨',
  'Dragon Hall': '金殿',
  'Moonlit ferry': '月夜渡口',
  Flourish: '亮相',
  Sing: '唱段',
  Stamp: '跺步',
  Opera: '京戏',
  'Peking opera': '京剧戏班',
  'Opera company': '京剧戏班',
}
const book = [
  [
    ['A Lamp at Changban', '长坂一盏灯'],
    [7, 9],
    8,
    [
      [7, 8, 4, 'I am Zhao Yun of Changshan! Who holds the pass?', '常山赵子龙在此！谁人把关？'],
      [9, 10, 4, 'Zhang Fei! Why turn back into the dust?', '燕人张翼德！子龙因何又往尘中去？'],
      [7, 4, 4, 'Listen. A child is calling from the mulberry grove.', '且听！桑林里，尚有孩儿唤娘。'],
      [9, 2, 3, 'Take my torch. I can guard a bridge in the dark.', '拿我火把去！守桥，我摸黑也成。'],
      [
        7,
        6,
        4,
        'If I take the light, how will the villagers find the bridge?',
        '灯若随我去，乡亲们凭什么认桥？',
      ],
      [9, 7, 4, 'Then hang it high upon my spear.', '这倒难了……有了！挂在俺矛尖上！'],
      [
        7,
        9,
        5,
        'A thousand riders stir the sand, one lamp will guide us home.',
        '千骑卷黄沙，一灯照归家。',
      ],
      [
        9,
        8,
        4,
        'Look for my light, Zilong. I will not move an inch.',
        '子龙认准这盏灯，俺老张，寸步不移！',
      ],
      [
        7,
        1,
        4,
        'The child is safe. Now, brother, lead the last cart over.',
        '孩儿已安然。三将军，请护末一辆车过桥！',
      ],
    ],
  ],
  [
    ['The Borrowed Rain', '借一场雨'],
    [8, 10],
    9,
    [
      [
        8,
        9,
        5,
        'A willow draws a silver thread across the lake at dawn.',
        '柳丝牵雨过苏堤，一线银波入画来。',
      ],
      [
        10,
        5,
        4,
        'Lady Bai, my boat leaks. Even the fish are bailing!',
        '白娘子，船漏啦！连鱼儿都忙着舀水哩！',
      ],
      [8, 4, 3, 'You have a fine umbrella. Where is it?', '你那顶好油伞，哪里去了？'],
      [10, 7, 4, 'I lent it to a swallow. Her roof was gone.', '借给燕子了。它那屋檐叫风掀了。'],
      [8, 2, 3, 'Then let me borrow the rain.', '那就借我这场雨吧。'],
      [10, 3, 4, 'Borrow rain? How will you pay it back?', '借雨？这笔账，您怎么还哪？'],
      [
        8,
        8,
        5,
        'I shall return it to the tea fields beyond the hills.',
        '待我展袖，尽还给山那边的茶田。',
      ],
      [
        10,
        1,
        4,
        'In that case, I shall collect the interest in tea!',
        '得嘞！等到开春，我去讨杯茶当利息！',
      ],
    ],
  ],
  [
    ['The Order to Whisper', '轻声令'],
    [9, 7],
    10,
    [
      [9, 8, 4, 'His order says I must guard this hall in silence!', '军令在此，命我静守金殿！'],
      [7, 7, 4, 'General, the echo alone has woken the guards.', '将军，光是这回声，就把侍卫惊醒了。'],
      [9, 4, 3, 'Was that an echo? I took it for a rival.', '是回声？俺当有人叫阵哩。'],
      [7, 1, 4, 'Try giving an order with one eyebrow.', '请将军试试，只用一道眉毛传令。'],
      [9, 10, 4, 'This brow commands a thousand men to halt!', '俺这眉头一皱，千军止步！'],
      [7, 4, 4, 'And when the second brow goes up?', '若是两道眉毛齐挑呢？'],
      [9, 7, 3, 'Then it is time for supper.', '那便是……开饭。'],
      [7, 8, 4, 'Look! The entire hall obeyed.', '好威风！满殿将士，竟无一人误令。'],
    ],
  ],
  [
    ['A Fare for the Moon', '月亮的船钱'],
    [10, 8],
    11,
    [
      [
        10,
        9,
        5,
        'One oar parts the river. Two moons board my boat.',
        '一桨划开江心浪，两轮明月上船来。',
      ],
      [8, 4, 3, 'Boatman, why count two fares for me?', '船家，为何收我两份船钱？'],
      [10, 2, 4, 'Your friend in the water has followed us for miles.', '水里那位，跟了咱们十里啦！'],
      [8, 7, 3, 'I will ask her to step ashore.', '那我请她上岸可好？'],
      [10, 6, 4, 'Careful! She is wearing the whole sky.', '慢些！她还披着一身星星呢！'],
      [8, 8, 4, 'See how she leaves a silver road behind us?', '你瞧，她在船后铺下一条银路。'],
      [
        10,
        1,
        4,
        'Paid in full. Even the boats behind us can see now.',
        '收讫！连后头的船也有路可走啦！',
      ],
    ],
  ],
  [
    ['The Silver Spear', '银枪问路'],
    [7],
    8,
    [
      [7, 8, 4, 'I, Zhao Yun, have ridden through three watches.', '某，赵云！披星赶了三更路。'],
      [7, 4, 4, 'At the fork, two hoofprints point two ways.', '岔道口，两行蹄印各向一方。'],
      [7, 7, 3, 'Old friend, which one leads home?', '老伙计，哪一条是归途？'],
      [7, 10, 4, 'You stamp the dust. A third path appears.', '白马踏尘，竟露出第三条路。'],
      [
        7,
        9,
        5,
        'Where the small feet lead, my silver spear shall follow.',
        '银枪不问功名路，只随小小足印行。',
      ],
      [7, 6, 4, 'There by the water! Wait for me, little one!', '渡口那边！小娃儿，等我一程！', 11],
    ],
  ],
]
export function operaPlays(cue) {
  return book.map(([[title, cn], cast, set, score]) => {
    operaZh[title] = cn
    return {
      title,
      lines: score.map(([who, action, secs, text, translation, scene = set]) => {
        operaZh[text] = translation
        return {
          ...cue(who, text, action, scene, secs, action === 7 ? 86 : action === 8 ? 115 : 102),
          cast: [...cast],
        }
      }),
    }
  })
}
