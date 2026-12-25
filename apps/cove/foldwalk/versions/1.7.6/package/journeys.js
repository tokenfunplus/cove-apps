// Additional walking editions. Walk and stay estimates are in minutes.
export const journeys = [
  {
    id: "beijing",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["From Drum Tower to Houhai", "从鼓楼走到后海"],
    blurb: [
      "Follow the old timekeepers’ towers down to the willow-lined lake.",
      "从报时的双塔向南走，穿过胡同抵达垂柳映照的后海。",
    ],
    coord: [116.3886, 39.94],
    stops: [
      {
        name: ["Bell Tower", "钟楼"],
        walk: 0,
        stay: 20,
        note: [
          "From the square, trace the grey masonry base up to the arched openings of the bell chamber.",
          "站在广场上，从灰砖台基往上看，找到钟楼上层悬钟处的拱券开口。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Drum Tower", "鼓楼"],
        walk: 4,
        stay: 20,
        note: [
          "Look back across the square: the red drum tower and grey bell tower face one another on one axis.",
          "回望广场，让红色鼓楼与灰色钟楼同时入眼，两座楼正对着同一条中轴线。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Yandai Xiejie", "烟袋斜街"],
        walk: 6,
        stay: 25,
        note: [
          "Sight along the slanting lane; hanging signs draw a diagonal through the hutong roofs.",
          "沿斜街望过去，一串店招在胡同屋顶之间拉出一条斜线。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Yinding Bridge", "银锭桥"],
        walk: 4,
        stay: 15,
        note: [
          "From the crown of the little bridge, look both ways at the narrow neck joining the two lakes.",
          "站上银锭桥桥心，朝两边各看一眼，看看两片湖水如何在脚下的窄口相接。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "kyoto",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Down the Higashiyama lanes", "东山石阶下"],
    blurb: [
      "Descend the old temple approaches toward the pagoda above the tiled roofs.",
      "沿清水寺外的参道拾级而下，走向瓦屋顶上方的五重塔。",
    ],
    coord: [135.7814, 34.9969],
    stops: [
      {
        name: ["Kiyomizu-dera Niōmon", "清水寺仁王门"],
        walk: 0,
        stay: 20,
        note: [
          "From the stone steps, look up at the red gate and the deep shadow beneath its tiled roof.",
          "从石阶下向上看，找仁王门的朱红木柱与瓦檐投下的深深阴影。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Sannenzaka", "三年坂"],
        walk: 6,
        stay: 20,
        note: [
          "Look uphill along the stone steps; the shop eaves rise in little stages with the slope.",
          "沿三年坂的石阶向上望，看街边店铺的屋檐怎样随着坡度一级级升高。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Ninenzaka", "二年坂"],
        walk: 5,
        stay: 25,
        note: [
          "Stop beside a wooden lattice and look along it; the slats screen the room but still admit light.",
          "在二年坂的木格子旁停下，顺着格条侧望，看它怎样遮住室内却仍能透光。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Yasaka Pagoda", "八坂塔"],
        walk: 4,
        stay: 20,
        note: [
          "From the lane, count the five rooflines and look for the narrow band of dark wood under each eave.",
          "从巷里望塔，数出五道屋檐，再找每层檐口下那一圈窄窄的深色木构。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "lyon",
    code: "LYS",
    name: ["Lyon", "里昂"],
    country: ["France", "法国"],
    region: "europe",
    title: ["Along the Saône in Vieux Lyon", "索恩河畔的老里昂"],
    blurb: [
      "Cross a footbridge and slip behind the riverfront into the streets of Saint-Jean.",
      "跨过步行桥，从河岸走入圣让街区。",
    ],
    coord: [4.8284, 45.7621],
    stops: [
      {
        name: ["Passerelle du Palais de Justice", "司法宫人行桥"],
        walk: 0,
        stay: 15,
        note: [
          "Stand above the Saône where the footbridge points at a long colonnade.",
          "站在索恩河上的步行桥，望向长长的柱廊。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Palais de Justice", "旧司法宫"],
        walk: 4,
        stay: 15,
        note: [
          "Count a few columns as you walk past the long stone façade.",
          "沿石砌立面前行，数一数门廊的柱子。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Place du Change", "交易广场"],
        walk: 6,
        stay: 20,
        note: [
          "Look for the old exchange facing the small stone square.",
          "在石铺小广场寻找昔日交易所的立面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Saint-Jean Cathedral", "圣让主教堂"],
        walk: 8,
        stay: 25,
        note: [
          "Find the rose window above the three portals at the end of the walk.",
          "走到终点，寻找三座门洞上方的玫瑰窗。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "edinburgh",
    code: "EDI",
    name: ["Edinburgh", "爱丁堡"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["Down the Royal Mile", "皇家一英里下坡路"],
    blurb: [
      "Walk down the ridge from the castle esplanade to the wynds around the Netherbow.",
      "从城堡前的高地沿山脊下坡，走入旧城的巷道。",
    ],
    coord: [-3.1921, 55.9495],
    stops: [
      {
        name: ["Castle Esplanade", "城堡前广场"],
        walk: 0,
        stay: 20,
        note: [
          "Start on the wide parade ground outside the castle gates.",
          "从城堡大门外开阔的阅兵场出发。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Gladstone’s Land", "格莱斯顿故居"],
        walk: 5,
        stay: 15,
        note: [
          "Look up at the tall merchant’s house on the Lawnmarket.",
          "在草市场街上抬头看这座高耸的商人住宅。",
        ],
        rain: ["", ""],
      },
      {
        name: ["St Giles’ Cathedral", "圣吉尔斯大教堂"],
        walk: 5,
        stay: 25,
        note: [
          "Pick out the open crown-shaped spire above the street.",
          "在街道屋顶之上寻找镂空王冠般的尖塔。",
        ],
        rain: ["", ""],
      },
      {
        name: ["John Knox House", "约翰·诺克斯故居"],
        walk: 8,
        stay: 20,
        note: [
          "Look for the projecting timber frontage at the Netherbow end of the street.",
          "在内瑟博街口寻找向外挑出的木构立面。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "sanfrancisco",
    code: "SFO",
    name: ["San Francisco", "旧金山"],
    country: ["United States", "美国"],
    region: "north",
    title: ["Lanterns along Grant Avenue", "沿都板街看灯笼"],
    blurb: [
      "Enter Chinatown beneath the green-tiled gate and finish at Portsmouth Square.",
      "从绿瓦牌楼进入唐人街，沿街走到花园角广场。",
    ],
    coord: [-122.4059, 37.7929],
    stops: [
      {
        name: ["Dragon Gate", "龙门"],
        walk: 0,
        stay: 15,
        note: [
          "Pass between the stone lions under the green roof.",
          "从绿瓦檐下的两只石狮之间穿过。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Old Saint Mary’s Cathedral", "老圣玛丽大教堂"],
        walk: 4,
        stay: 20,
        note: [
          "Look for the brick clock tower on the California Street corner.",
          "在加利福尼亚街转角寻找红砖钟塔。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Waverly Place", "天后庙街"],
        walk: 4,
        stay: 20,
        note: [
          "Look up along the narrow lane for brightly painted balconies.",
          "沿小巷抬头寻找色彩鲜亮的阳台。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Portsmouth Square", "花园角广场"],
        walk: 4,
        stay: 25,
        note: [
          "End above the chess tables and benches of the neighbourhood square.",
          "走到街坊广场，在棋桌和长椅旁歇脚。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "kadikoy",
    code: "KDY",
    name: ["Istanbul", "伊斯坦布尔"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["A ferry landing in Kadıköy", "从卡德柯伊码头入街"],
    blurb: [
      "Explore the Asian shore from the ferry landing to the bull on the hill.",
      "从亚洲一侧的渡轮码头出发，走向坡上的公牛雕像。",
    ],
    coord: [29.0268, 40.9895],
    stops: [
      {
        name: ["Kadıköy Ferry Pier", "卡德柯伊渡轮码头"],
        walk: 0,
        stay: 20,
        note: [
          "Watch the ferries leave their white wakes beside the landing.",
          "在码头边看渡轮驶过留下的白色水纹。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Kadıköy Fish Market", "卡德柯伊鱼市"],
        walk: 7,
        stay: 20,
        note: [
          "Follow the market lanes past fish counters and small produce stalls.",
          "沿着鱼摊和蔬果摊之间的市集小巷前行。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Süreyya Opera House", "苏雷亚歌剧院"],
        walk: 7,
        stay: 15,
        note: [
          "Find the ornate theatre façade along Bahariye Avenue.",
          "在巴哈里耶大街上寻找装饰华丽的剧院立面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Bull Statue", "公牛雕像"],
        walk: 5,
        stay: 15,
        note: [
          "Look for the bronze bull where several streets meet.",
          "在几条街的交会处寻找青铜公牛。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "florence",
    code: "FLR",
    name: ["Florence", "佛罗伦萨"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["Between the piazza and the Arno", "从广场走到阿尔诺河"],
    blurb: [
      "Follow the civic tower through the Uffizi court and across the old bridge.",
      "从市政塔楼穿过乌菲齐庭院，沿阿尔诺河走过老桥。",
    ],
    coord: [11.2536, 43.7682],
    stops: [
      {
        name: ["Piazza della Signoria", "领主广场"],
        walk: 0,
        stay: 25,
        note: [
          "Find the crenellated civic tower at the edge of the square.",
          "在广场边缘找到带雉堞的市政塔楼。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Uffizi courtyard", "乌菲齐庭院"],
        walk: 3,
        stay: 20,
        note: [
          "Stand between the long facing colonnades and look towards the river.",
          "站在两排相对的长柱廊之间，向河的方向望去。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Ponte Vecchio", "老桥"],
        walk: 4,
        stay: 20,
        note: [
          "Pause at a gap between the bridge shops to look upstream.",
          "在桥上店铺之间的空当停步，看看上游。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Piazza della Passera", "帕塞拉广场"],
        walk: 6,
        stay: 20,
        note: [
          "End at the small square tucked into the Oltrarno lanes.",
          "穿过河对岸的小巷，到小广场休息。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "capetownport",
    code: "VNA",
    name: ["Cape Town", "开普敦"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["Clock Tower to the grain silos", "从钟楼走到粮仓"],
    blurb: [
      "Follow the working harbour around its dock basins and industrial landmarks.",
      "环绕港池漫步，寻找码头工地留下的地标。",
    ],
    coord: [18.4209, -33.9075],
    stops: [
      {
        name: ["Clock Tower", "港口钟楼"],
        walk: 0,
        stay: 15,
        note: [
          "Look for the red clock tower beside the harbour basin.",
          "在港池旁寻找红色钟楼。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Swing Bridge", "旋转桥"],
        walk: 2,
        stay: 15,
        note: [
          "Cross the pedestrian bridge linking the two sides of the dock.",
          "走过连接码头两岸的人行桥。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Nobel Square", "诺贝尔广场"],
        walk: 5,
        stay: 20,
        note: [
          "Look for four bronze figures with the mountain behind them.",
          "从四位铜像人物的身后望向远山。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Zeitz MOCAA", "蔡茨非洲当代艺术馆"],
        walk: 12,
        stay: 30,
        note: [
          "Look up at the tall concrete grain silos beneath the faceted windows.",
          "在多面玻璃窗下方，仰望高耸的混凝土粮仓。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "oaxaca",
    code: "OAX",
    name: ["Oaxaca", "瓦哈卡"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["From agaves to the Zócalo", "从龙舌兰走向广场"],
    blurb: [
      "Start at the great church of Santo Domingo and follow the pedestrian spine south.",
      "从圣多明戈教堂出发，沿步行街一路向南。",
    ],
    coord: [-96.7245, 17.0627],
    stops: [
      {
        name: ["Santo Domingo de Guzmán", "圣多明戈教堂"],
        walk: 0,
        stay: 25,
        note: [
          "Look for the paired bell towers above the agaves outside the church.",
          "在教堂外的龙舌兰上方寻找两座钟楼。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Macedonio Alcalá Street", "马塞多尼奥·阿尔卡拉街"],
        walk: 5,
        stay: 20,
        note: [
          "Follow the stone pedestrian street between the painted façades.",
          "沿着两侧彩色立面之间的石铺步行街前行。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Alameda de León", "莱昂花园"],
        walk: 6,
        stay: 15,
        note: [
          "Walk the garden edge beside the cathedral’s broad stone front.",
          "沿花园边缘，经过大教堂宽阔的石砌正面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Zócalo de Oaxaca", "瓦哈卡中央广场"],
        walk: 3,
        stay: 25,
        note: [
          "Find a bench near the bandstand under the trees.",
          "在树荫下的乐亭旁寻找一张长椅。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "ipanema",
    code: "IPA",
    name: ["Rio de Janeiro", "里约热内卢"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["From Arpoador to Ipanema", "从阿波阿多尔到伊帕内玛"],
    blurb: [
      "Walk from the rocky headland to the beach posts along the patterned promenade.",
      "从海角的岩石出发，沿有花纹的滨海步道走过救生站。",
    ],
    coord: [-43.1966, -22.9876],
    stops: [
      {
        name: ["Pedra do Arpoador", "阿波阿多尔岩"],
        walk: 0,
        stay: 20,
        note: [
          "From the rocky point, trace the curve of the long beach looking west.",
          "从岩石海角向西，沿视线描出海滩的弧线。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Praia do Arpoador", "阿波阿多尔海滩"],
        walk: 5,
        stay: 20,
        note: [
          "Walk from the rocks onto the first stretch of sand and promenade.",
          "离开岩石，踏上第一段沙滩与滨海步道。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Posto 8", "八号救生站"],
        walk: 6,
        stay: 15,
        note: [
          "Find the lifeguard post marked eight along the wave-side walk.",
          "在浪边步道旁找到标着八号的救生站。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Posto 9", "九号救生站"],
        walk: 12,
        stay: 25,
        note: [
          "Continue west to the next numbered post, with the twin peaks ahead.",
          "继续向西走到下一座编号救生站，双峰就在前方。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "fez",
    code: "FEZ",
    name: ["Fez", "非斯"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Through the Blue Gate", "穿过蓝门入老城"],
    blurb: [
      "Follow the medina downhill from painted tiles to the metalworkers’ square.",
      "从彩釉砖砌成的城门出发，沿老城下坡走向铜匠广场。",
    ],
    coord: [-4.9792, 34.0633],
    stops: [
      {
        name: ["Bab Bou Jeloud", "布日卢蓝门"],
        walk: 0,
        stay: 15,
        note: [
          "Find the tiled gate with three arches at the edge of the medina.",
          "在老城边缘寻找有三道拱门的彩砖城门。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Bou Inania Madrasa", "布伊纳尼亚神学院"],
        walk: 3,
        stay: 20,
        note: [
          "Look up from the narrow street for the green-tiled minaret.",
          "在狭窄街道抬头寻找饰有绿瓦的宣礼塔。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Nejjarine Fountain", "奈加因喷泉"],
        walk: 12,
        stay: 15,
        note: [
          "Find the tiled drinking fountain beside the old caravanserai.",
          "在旧商旅驿站旁寻找铺着彩砖的饮水泉。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Place Seffarine", "塞法林广场"],
        walk: 6,
        stay: 20,
        note: [
          "Listen for the sound of metal being worked near the square.",
          "走向广场，听听附近敲打金属的声音。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "melbourne",
    code: "MEL",
    name: ["Melbourne", "墨尔本"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["From the clocks to Southbank", "从大钟走向南岸"],
    blurb: [
      "Follow the Yarra past the station clocks and across Princes Bridge.",
      "从车站大钟出发，经过广场，跨过王子桥来到雅拉河南岸。",
    ],
    coord: [144.9673, -37.8188],
    stops: [
      {
        name: ["Flinders Street Station", "弗林德斯街车站"],
        walk: 0,
        stay: 20,
        note: [
          "Look beneath the dome for the clocks above the station entrance.",
          "在圆顶下寻找车站入口上方的一排时钟。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Federation Square", "联邦广场"],
        walk: 4,
        stay: 20,
        note: [
          "Look at the triangular panels across the buildings around the square.",
          "观察围绕广场的建筑上成片三角形面板。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Princes Bridge", "王子桥"],
        walk: 4,
        stay: 15,
        note: [
          "Pause at the middle of the bridge for a view along the river.",
          "在桥中段停留，纵览河道。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Southbank Promenade", "南岸步道"],
        walk: 7,
        stay: 25,
        note: [
          "Watch the city’s towers reflected from the pedestrian riverbank.",
          "从南岸步道观看对岸高楼倒映在河面上。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "barcelona",
    code: "BCN",
    name: ["Barcelona", "巴塞罗那"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["Four squares in the Gothic Quarter", "哥特区的四座广场"],
    blurb: [
      "Thread four very different squares through the stone lanes around the cathedral.",
      "沿着大教堂周围的石巷，穿过四种尺度不同的广场。",
    ],
    coord: [2.1763, 41.3837],
    stops: [
      {
        name: ["Plaça Nova", "新广场"],
        walk: 0,
        stay: 15,
        note: [
          "Find the round gate towers beside the open square at the cathedral approach.",
          "在通往大教堂的广场边，寻找一对圆形城门塔。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Plaça de Sant Felip Neri", "圣费利佩·内里广场"],
        walk: 4,
        stay: 20,
        note: [
          "Find the little fountain in a secluded square beside the church.",
          "在教堂旁幽静的小广场里寻找喷泉。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Plaça Sant Jaume", "圣若梅广场"],
        walk: 4,
        stay: 15,
        note: [
          "Stand between City Hall and the Catalan government palace.",
          "站在市政厅与加泰罗尼亚政府宫殿之间。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Plaça del Rei", "国王广场"],
        walk: 4,
        stay: 20,
        note: [
          "Look for the stone stairway rising in the corner of the royal square.",
          "寻找皇家广场角落向上延伸的石阶。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "granada",
    code: "GRX",
    name: ["Granada", "格拉纳达"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["Up into the Albaicín", "登上阿尔拜辛"],
    blurb: [
      "Walk along the Darro before climbing into whitewashed lanes facing the Alhambra.",
      "先沿达罗河行走，再登上面向阿尔罕布拉宫的白墙街巷。",
    ],
    coord: [-3.593, 37.1787],
    stops: [
      {
        name: ["Plaza Nueva", "新广场"],
        walk: 0,
        stay: 15,
        note: [
          "Start in the broad plaza at the foot of the old hillside neighbourhood.",
          "从老街区山脚下的开阔广场起步。",
        ],
        rain: ["", ""],
      },
      {
        name: ["El Bañuelo", "阿拉伯浴室"],
        walk: 6,
        stay: 20,
        note: [
          "Look for the historic bathhouse entrance on Carrera del Darro.",
          "在达罗河岸街寻找老浴室入口。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Paseo de los Tristes", "悲伤步道"],
        walk: 5,
        stay: 20,
        note: [
          "Look up from the riverside promenade to the palaces on the opposite ridge.",
          "从河岸步道仰望对面山脊上的宫殿。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Mirador de San Nicolás", "圣尼古拉斯观景台"],
        walk: 12,
        stay: 25,
        note: [
          "Finish on the terrace where the Alhambra stretches across the valley.",
          "登上平台，让对面整座阿尔罕布拉宫进入视野。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "lisbon",
    code: "LIS",
    name: ["Lisbon", "里斯本"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["Tiles above the Tagus", "塔霍河上的瓷砖"],
    blurb: [
      "Climb from the cathedral into the tiled terraces and tiny squares of Alfama.",
      "从主教座堂向上，走进阿尔法玛的瓷砖观景台与小广场。",
    ],
    coord: [-9.1305, 38.712],
    stops: [
      {
        name: ["Lisbon Cathedral", "里斯本主教座堂"],
        walk: 0,
        stay: 20,
        note: [
          "Find the great rose window between two square bell towers.",
          "在两座方形钟楼之间寻找大玫瑰窗。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Santa Luzia Viewpoint", "圣卢西亚观景台"],
        walk: 7,
        stay: 20,
        note: [
          "Walk beneath the pergola above blue-and-white tiles facing the river.",
          "沿蓝白瓷砖上方的廊架走，望向河面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Portas do Sol", "太阳门观景台"],
        walk: 2,
        stay: 15,
        note: [
          "Pick out the domes and red roofs below the open terrace.",
          "从开阔平台俯看穹顶和红色屋面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["São Vicente de Fora", "城外圣文森特修道院"],
        walk: 8,
        stay: 25,
        note: [
          "Look for the pale twin-towered monastery above the winding lanes.",
          "在弯曲小巷上方寻找浅色的双塔修道院。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "porto",
    code: "OPO",
    name: ["Porto", "波尔图"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["Down to the Ribeira", "从蓝瓷车站下到河岸"],
    blurb: [
      "Leave the station tiles, climb to the cathedral and descend towards the Douro.",
      "从车站的蓝白瓷砖出发，经过主教座堂，再下坡走向杜罗河。",
    ],
    coord: [-8.611, 41.1423],
    stops: [
      {
        name: ["São Bento Station", "圣本笃车站"],
        walk: 0,
        stay: 20,
        note: [
          "Look around the station hall for blue-and-white story panels.",
          "在车站大厅寻找用蓝白瓷砖讲述故事的画面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Porto Cathedral", "波尔图主教座堂"],
        walk: 7,
        stay: 25,
        note: [
          "From the terrace, turn back to see the fortress-like church façade.",
          "从平台转身，看堡垒般厚重的教堂正面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Praça da Ribeira", "里贝拉广场"],
        walk: 10,
        stay: 20,
        note: [
          "Find the painted townhouses lining the small riverside square.",
          "在小小的河岸广场寻找成排的彩色民居。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Dom Luís I Bridge", "路易一世大桥"],
        walk: 5,
        stay: 15,
        note: [
          "Look up from the quay at the great iron arch carrying two decks.",
          "从码头仰望承托上下两层桥面的巨大铁拱。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "seoul",
    code: "SEL",
    name: ["Seoul", "首尔"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["The tiled roofs of Bukchon", "北村的瓦顶"],
    blurb: [
      "Walk from Anguk to the hanok lanes above central Seoul.",
      "从安国向北，在市中心上方的韩屋巷间漫步。",
    ],
    coord: [126.9849, 37.5801],
    stops: [
      {
        name: ["Anguk Station", "安国站"],
        walk: 0,
        stay: 10,
        note: [
          "Begin at the subway crossroads below the old residential hillside.",
          "从老住宅区山坡下的地铁路口开始。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Bukchon Traditional Culture Center", "北村文化中心"],
        walk: 5,
        stay: 20,
        note: [
          "Look into a traditional courtyard framed by dark wooden posts.",
          "看看深色木柱围合的传统庭院。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Gahoe-dong Catholic Church", "嘉会洞天主教堂"],
        walk: 7,
        stay: 15,
        note: [
          "Find the church that combines Korean rooflines with modern walls.",
          "寻找将韩式屋顶与现代墙面结合的教堂。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Bukchon-ro 11-gil", "北村路十一街"],
        walk: 4,
        stay: 15,
        note: [
          "Look downhill between tiled roofs and keep voices low along this residential lane.",
          "沿瓦屋顶之间向下望，在居民巷中放轻声音。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "busan",
    code: "PUS",
    name: ["Busan", "釜山"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["Colour above Gamcheon", "甘川山坡上的色彩"],
    blurb: [
      "Follow the hillside village from the entrance lookout into the painted alleys.",
      "从村口观景点进入层层叠叠的山城，走进彩绘小巷。",
    ],
    coord: [129.0087, 35.0975],
    stops: [
      {
        name: ["Gamcheon village entrance", "甘川文化村入口"],
        walk: 0,
        stay: 15,
        note: [
          "Start at the crest where the road opens onto rows of colourful houses.",
          "从山脊的村口出发，俯看成排的彩色房屋。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Little Museum", "甘川小博物馆"],
        walk: 3,
        stay: 15,
        note: [
          "Find the small museum near the village’s upper entrance.",
          "在村庄上方的入口附近寻找小博物馆。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Haneul Maru", "天空之脊观景台"],
        walk: 4,
        stay: 20,
        note: [
          "Look out from the high terrace across the stepped roofs.",
          "在高处的平台上望向一级级铺开的屋顶。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Little Prince viewpoint", "小王子观景点"],
        walk: 5,
        stay: 20,
        note: [
          "Find the seated prince and fox looking across the hillside.",
          "寻找并肩坐着、望向山坡的小王子与狐狸。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "jaipur",
    code: "JAI",
    name: ["Jaipur", "斋浦尔"],
    country: ["India", "印度"],
    region: "asia",
    title: ["Windows of the Pink City", "粉红之城的窗"],
    blurb: [
      "Follow carved screens, an astronomer’s instruments and the gateways of the palace district.",
      "沿粉红砂岩花窗进入宫殿街区，再去寻找露天的天文仪器。",
    ],
    coord: [75.8243, 26.9244],
    stops: [
      {
        name: ["Hawa Mahal", "风之宫殿"],
        walk: 0,
        stay: 20,
        note: [
          "Look for tier after tier of tiny screened windows in the rose-coloured façade.",
          "在玫瑰色立面上寻找一层叠一层的小花窗。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Jantar Mantar", "简塔曼塔天文台"],
        walk: 6,
        stay: 30,
        note: [
          "Look for huge geometric instruments arranged under the open sky.",
          "在露天场地寻找巨大的几何天文仪器。",
        ],
        rain: ["", ""],
      },
      {
        name: ["City Palace entrance", "城市宫殿入口"],
        walk: 4,
        stay: 20,
        note: [
          "Find the decorated gateways at the edge of the royal complex.",
          "在皇家建筑群边缘寻找装饰繁复的大门。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Tripolia Gate", "三门城门"],
        walk: 7,
        stay: 15,
        note: [
          "Look for three passages framing the market street.",
          "在市场街边寻找并列的三道门洞。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "delhi",
    code: "DEL",
    name: ["Delhi", "德里"],
    country: ["India", "印度"],
    region: "asia",
    title: ["From the fort to the bazaar", "从红堡走入旧城集市"],
    blurb: [
      "Leave the fort walls and walk into the markets and courtyards of Old Delhi.",
      "从红堡城墙走向老德里的集市与庭院。",
    ],
    coord: [77.2348, 28.6545],
    stops: [
      {
        name: ["Lahori Gate", "拉合尔门"],
        walk: 0,
        stay: 20,
        note: [
          "Start outside the red sandstone gateway of the fort.",
          "从红色砂岩砌成的城堡大门外开始。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Digambar Jain Temple", "红色耆那教寺庙"],
        walk: 5,
        stay: 15,
        note: [
          "Look for the red temple spires at the eastern end of the market.",
          "在市场东端寻找红色尖顶。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Gurudwara Sis Ganj Sahib", "锡斯甘吉谒师所"],
        walk: 8,
        stay: 20,
        note: [
          "Find the domed Sikh shrine along Chandni Chowk.",
          "沿月光市场寻找带穹顶的锡克教谒师所。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Jama Masjid", "贾玛清真寺"],
        walk: 12,
        stay: 25,
        note: [
          "Look up the broad steps toward the great mosque above the bazaar.",
          "沿宽石阶抬头望向高于集市的大清真寺。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "buenosaires",
    code: "BUE",
    name: ["Buenos Aires", "布宜诺斯艾利斯"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["A circuit of Plaza de Mayo", "绕行五月广场"],
    blurb: [
      "Circle a single civic square through four very different chapters of Buenos Aires.",
      "围绕同一座市民广场，读四处风格迥异的城市地标。",
    ],
    coord: [-58.3724, -34.608],
    stops: [
      {
        name: ["Cabildo", "老市政厅"],
        walk: 0,
        stay: 20,
        note: [
          "Look for white arcades and a small tower beside the western edge of the plaza.",
          "在广场西侧寻找白色拱廊和小塔楼。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Metropolitan Cathedral", "主教座堂"],
        walk: 3,
        stay: 20,
        note: [
          "Find the broad classical portico with a triangular pediment.",
          "寻找带三角山花的宽阔古典门廊。",
        ],
        rain: ["", ""],
      },
      {
        name: ["May Pyramid", "五月金字塔"],
        walk: 3,
        stay: 15,
        note: [
          "Walk to the white monument at the centre of the square.",
          "走向广场中央的白色纪念碑。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Casa Rosada", "玫瑰宫"],
        walk: 3,
        stay: 20,
        note: [
          "Face the pink government house at the eastern end of the plaza.",
          "在广场东端面向粉红色的政府大楼。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "laboca",
    code: "BOC",
    name: ["Buenos Aires", "布宜诺斯艾利斯"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["Colours of La Boca", "博卡港的颜色"],
    blurb: [
      "Walk from the painted houses of Caminito toward the industrial riverfront.",
      "从卡米尼托的彩色房屋出发，走向旧工业河岸。",
    ],
    coord: [-58.3605, -34.6394],
    stops: [
      {
        name: ["Caminito", "卡米尼托小道"],
        walk: 0,
        stay: 20,
        note: [
          "Follow the curve of the pedestrian lane lined with multicoloured metal walls.",
          "沿小巷的弧线，经过色彩各异的金属外墙。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Fundación Proa", "普罗阿艺术基金会"],
        walk: 3,
        stay: 25,
        note: [
          "Find the bright gallery front overlooking the bend in the river.",
          "寻找俯瞰河湾的明亮画廊立面。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Vuelta de Rocha", "罗查河湾"],
        walk: 2,
        stay: 15,
        note: [
          "Follow the broad curve in the Riachuelo beside the quay.",
          "顺着码头边里亚丘埃洛河宽阔的弯道前行。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Nicolás Avellaneda Bridge", "阿韦亚内达转运桥"],
        walk: 8,
        stay: 20,
        note: [
          "Spot the tall iron transporter bridge above the old port.",
          "在旧港上方寻找高大的钢铁转运桥。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "coptic",
    code: "CAI",
    name: ["Cairo", "开罗"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Within the walls of Babylon", "巴比伦古堡内外"],
    blurb: [
      "Walk between Roman stonework and the churches tucked into Old Cairo.",
      "在老开罗的罗马石墙与街巷中的教堂之间漫步。",
    ],
    coord: [31.2304, 30.0059],
    stops: [
      {
        name: ["Babylon Fortress towers", "巴比伦古堡塔楼"],
        walk: 0,
        stay: 15,
        note: [
          "Look down at the remains of the massive round Roman towers.",
          "低头看看巨大的罗马圆塔遗迹。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Hanging Church", "悬空教堂"],
        walk: 3,
        stay: 25,
        note: [
          "Climb toward the white twin-towered church built above the old fort gate.",
          "循阶走向建在旧城门上方的白色双塔教堂。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Coptic Museum", "科普特博物馆"],
        walk: 3,
        stay: 30,
        note: [
          "Find the museum courtyard between the fortress and the churches.",
          "在古堡与教堂之间寻找博物馆庭院。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Saints Sergius and Bacchus", "圣塞尔吉乌斯与巴克斯教堂"],
        walk: 5,
        stay: 20,
        note: [
          "Follow the sunken lanes to the old church of two saints.",
          "沿下沉的小巷前行，找到以两位圣人命名的老教堂。",
        ],
        rain: ["", ""],
      },
    ],
  },
  {
    id: "muizz",
    code: "MUZ",
    name: ["Cairo", "开罗"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Brass and stone on Al-Muizz", "穆伊兹街的铜与石"],
    blurb: [
      "Follow the old city axis past brass workshops, stone domes and a fortified gate.",
      "沿老城轴线经过铜器作坊、石穹顶与设防城门。",
    ],
    coord: [31.2627, 30.0525],
    stops: [
      {
        name: ["Qalawun Complex", "嘉拉温建筑群"],
        walk: 0,
        stay: 25,
        note: [
          "Look for long bands of carved stonework on the great Mamluk façade.",
          "在马穆鲁克建筑立面上寻找横向铺展的石雕纹带。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Al-Aqmar Mosque", "阿克马尔清真寺"],
        walk: 4,
        stay: 15,
        note: [
          "Look for the carved circular medallions above the small street entrance.",
          "在临街小门上方寻找圆形石雕纹章。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Al-Hakim Mosque", "哈基姆清真寺"],
        walk: 7,
        stay: 20,
        note: [
          "Find the monumental minarets near the northern end of the avenue.",
          "在大街北端附近寻找雄伟的宣礼塔。",
        ],
        rain: ["", ""],
      },
      {
        name: ["Bab al-Futuh", "胜利门"],
        walk: 2,
        stay: 15,
        note: [
          "Finish between the two round towers of the northern gate.",
          "在北城门的两座圆塔之间结束散步。",
        ],
        rain: ["", ""],
      },
    ],
  },
];
