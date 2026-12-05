// East Asian walking editions. Each plate uses a north-up projection.
export const classicEditions = [
  {
    id: "shanghai-classic-1",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Across the Bund at dawn", "晨光里的外滩万国建筑"],
    blurb: [
      "Start on the steel bridge and walk south with the customs clock above the river.",
      "从钢桥出发沿外滩南行，看海关大钟越过楼顶。",
    ],
    coord: [121.486162, 31.241428],
    points: [
      [48.431, 21.196],
      [51.893, 28.851],
      [48.107, 70.267],
      [50.013, 78.804],
    ],
    plate: "assets/classics/shanghai.svg",
    stops: [
      {
        name: ["Garden Bridge", "外白渡桥"],
        note: [
          "Stand under the portal on the footway and count the steel triangles receding over the creek.",
          "从人行道的钢架入口往前看，数数一层层跨过苏州河的三角桁架。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Monument to the People's Heroes", "人民英雄纪念塔"],
        note: [
          "Walk around the base and watch the three tall stone forms separate and overlap against the sky.",
          "绕纪念塔基座走一小段，看三道高高的石柱如何在天际线上分开、重叠。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Customs House", "江海关大楼"],
        note: [
          "From the river side, look above the columns to the square clock; step back to see both at once.",
          "在江边一侧先找柱廊，再向上找到方形钟楼；后退几步，把钟面和石柱一起收入眼底。",
        ],
        walk: 13,
        stay: 12,
      },
      {
        name: ["Bund Bull", "外滩牛"],
        note: [
          "Circle the bronze bull from horns to tail; watch the river light run along its arched back.",
          "从牛角一侧绕到牛尾，看江面反光怎样沿着外滩牛拱起的铜背移动。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "shanghai-classic-2",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Lujiazui above the waterfront", "陆家嘴的江畔天际线"],
    blurb: [
      "Trade the riverfront skyline for a close look at the towers from their feet.",
      "从江畔的远景走到塔下，抬头看三座塔楼的轮廓。",
    ],
    coord: [121.500493, 31.238001],
    points: [
      [32.393, 28.052],
      [60.595, 21.196],
      [67.607, 66.948],
      [58.623, 78.804],
    ],
    plate: "assets/classics/shanghai.svg",
    stops: [
      {
        name: ["Lujiazui Ring Footbridge", "陆家嘴环形天桥"],
        note: [
          "Look west of Lujiazui Central Green, about 540 m away on the map.",
          "在折页上找一找，位于陆家嘴绿地的西侧，图上直线距离约540米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Lujiazui Central Green", "陆家嘴绿地"],
        note: [
          "Find the pin east of Lujiazui Ring Footbridge, about 540 m away on the map.",
          "在折页上找一找，位于陆家嘴环形天桥的东侧，图上直线距离约540米。",
        ],
        walk: 11,
        stay: 18,
      },
      {
        name: ["World Financial Center", "上海环球金融中心"],
        note: [
          "Look south of Lujiazui Central Green, about 420 m away on the map.",
          "在折页上找一找，位于陆家嘴绿地的南侧，图上直线距离约420米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Shanghai Tower", "上海中心大厦"],
        note: [
          "Find the pin southwest of World Financial Center, about 200 m away on the map.",
          "在折页上找一找，位于上海环球金融中心的西南侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "shanghai-classic-3",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Xujiahui in brick and stone", "徐家汇的红砖与石墙"],
    blurb: [
      "Follow the red brick from a film museum to the cathedral's twin spires.",
      "跟着红砖从电影博物馆走到双塔尖顶的教堂。",
    ],
    coord: [121.43364, 31.193355],
    points: [
      [49.067, 78.804],
      [42.297, 62.669],
      [47.093, 54.127],
      [57.703, 21.196],
    ],
    plate: "assets/classics/shanghai.svg",
    stops: [
      {
        name: ["Shanghai Film Museum", "上海电影博物馆"],
        note: [
          "Look southeast of Guangqi Park, about 520 m away on the map.",
          "在折页上找一找，位于光启公园的东南侧，图上直线距离约520米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Guangqi Park", "光启公园"],
        note: [
          "Find the pin northwest of Shanghai Film Museum, about 520 m away on the map.",
          "在折页上找一找，位于上海电影博物馆的西北侧，图上直线距离约520米。",
        ],
        walk: 10,
        stay: 18,
      },
      {
        name: ["St Ignatius Cathedral", "徐家汇天主教堂"],
        note: [
          "Look northeast of Guangqi Park, about 320 m away on the map.",
          "在折页上找一找，位于光启公园的东北侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 18,
      },
      {
        name: ["Xujiahui Park", "徐家汇公园"],
        note: [
          "Find the pin northeast of St Ignatius Cathedral, about 960 m away on the map.",
          "在折页上找一找，位于徐家汇天主教堂的东北侧，图上直线距离约960米。",
        ],
        walk: 19,
        stay: 18,
      },
    ],
  },
  {
    id: "shanghai-classic-4",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Tianzifang's studio lanes", "田子坊里的画室弄堂"],
    blurb: [
      "Leave the main road for studios tucked inside shikumen lanes.",
      "走进石库门弄堂，在窄巷里寻找画室的窗口。",
    ],
    coord: [121.463334, 31.210476],
    points: [
      [85.5, 70.329],
      [68.154, 56.863],
      [72.992, 56.629],
      [14.5, 29.671],
    ],
    plate: "assets/classics/shanghai.svg",
    stops: [
      {
        name: ["Liuli China Museum", "上海琉璃艺术博物馆"],
        note: [
          "Look east of Tianzifang, about 170 m away on the map.",
          "在折页上找一找，位于田子坊的东侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Tianzifang", "田子坊"],
        note: [
          "Find the pin west of Liuli China Museum, about 170 m away on the map.",
          "在折页上找一找，位于上海琉璃艺术博物馆的西侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Painters' Building", "畫家樓"],
        note: [
          "Look east of Tianzifang, about 40 m away on the map.",
          "在折页上找一找，位于田子坊的东侧，图上直线距离约40米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Shaoxing Park", "绍兴公园"],
        note: [
          "Find the pin west of Painters' Building, about 560 m away on the map.",
          "在折页上找一找，位于畫家樓的西侧，图上直线距离约560米。",
        ],
        walk: 11,
        stay: 18,
      },
    ],
  },
  {
    id: "shanghai-classic-5",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Jing'an by the temple bells", "静安寺畔听钟"],
    blurb: [
      "Cross from the park's shade into the courtyards beneath golden roofs.",
      "从静安公园的树影，走进金色屋顶下的寺院。",
    ],
    coord: [121.441662, 31.223793],
    points: [
      [52.013, 39.941],
      [45.113, 23.591],
      [44.472, 21.196],
      [55.528, 78.804],
    ],
    plate: "assets/classics/shanghai.svg",
    stops: [
      {
        name: ["Jing'an Park", "静安公园"],
        note: [
          "Look southeast of Jing'an Temple, about 200 m away on the map.",
          "在折页上找一找，位于静安寺的东南侧，图上直线距离约200米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Jing'an Temple", "静安寺"],
        note: [
          "Find the pin northwest of Jing'an Park, about 200 m away on the map.",
          "在折页上找一找，位于静安公园的西北侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Mahavira Hall", "大雄宝殿"],
        note: [
          "Look northwest of Jing'an Temple, about 30 m away on the map.",
          "在折页上找一找，位于静安寺的西北侧，图上直线距离约30米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Cai Yuanpei's Former Residence", "蔡元培故居"],
        note: [
          "Find the pin southeast of Mahavira Hall, about 570 m away on the map.",
          "在折页上找一找，位于大雄宝殿的东南侧，图上直线距离约570米。",
        ],
        walk: 11,
        stay: 30,
      },
    ],
  },
  {
    id: "shanghai-classic-6",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The writers of Hongkou", "虹口作家的足迹"],
    blurb: [
      "Follow the books, memorial and park that keep Lu Xun's Hongkou story together.",
      "从书店走进纪念馆，再到鲁迅公园里接续虹口的文学记忆。",
    ],
    coord: [121.478704, 31.27155],
    points: [
      [51.564, 78.804],
      [52.116, 39.344],
      [47.884, 22.251],
      [48.252, 21.196],
    ],
    plate: "assets/classics/shanghai.svg",
    stops: [
      {
        name: ["Lu Xun and Uchiyama Bookshop", "1927·鲁迅与内山纪念书局"],
        note: [
          "Look south of Lu Xun Memorial Hall, about 550 m away on the map.",
          "在折页上找一找，位于鲁迅纪念馆的南侧，图上直线距离约550米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Lu Xun Memorial Hall", "鲁迅纪念馆"],
        note: [
          "Find the pin north of Lu Xun and Uchiyama Bookshop, about 550 m away on the map.",
          "在折页上找一找，位于1927·鲁迅与内山纪念书局的北侧，图上直线距离约550米。",
        ],
        walk: 11,
        stay: 30,
      },
      {
        name: ["Lu Xun Statue", "鲁迅塑像"],
        note: [
          "Look northwest of Lu Xun Memorial Hall, about 270 m away on the map.",
          "在折页上找一找，位于鲁迅纪念馆的西北侧，图上直线距离约270米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Lu Xun Park", "鲁迅公园"],
        note: [
          "Find the pin northeast of Lu Xun Statue, about 20 m away on the map.",
          "在折页上找一找，位于鲁迅塑像的东北侧，图上直线距离约20米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "beijing-classic-1",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The altar under the open sky", "天坛的祭天轴线"],
    blurb: [
      "Walk the ceremonial axis from an open circle of stone to a blue-tiled roof.",
      "沿祭天中轴，从露天石坛走到蓝瓦攒尖顶。",
    ],
    coord: [116.406774, 39.878443],
    points: [
      [50.54, 78.804],
      [50.442, 65.321],
      [49.46, 50.999],
      [49.524, 21.196],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Circular Mound Altar", "圜丘"],
        note: [
          "Look south of Imperial Vault of Heaven, about 170 m away on the map.",
          "在折页上找一找，位于皇穹宇的南侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Imperial Vault of Heaven", "皇穹宇"],
        note: [
          "Find the pin north of Circular Mound Altar, about 170 m away on the map.",
          "在折页上找一找，位于圜丘的北侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Vermilion Steps Bridge", "丹陛桥"],
        note: [
          "Look north of Imperial Vault of Heaven, about 190 m away on the map.",
          "在折页上找一找，位于皇穹宇的北侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Hall of Prayer for Good Harvests", "祈年殿"],
        note: [
          "Find the pin north of Vermilion Steps Bridge, about 380 m away on the map.",
          "在折页上找一找，位于丹陛桥的北侧，图上直线距离约380米。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "beijing-classic-2",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Qianmen and the Dashilar lanes", "前门到大栅栏"],
    blurb: [
      "Trace the old southern entrance to Beijing from the railway hall into the shops.",
      "从旧火车站看正阳门箭楼，再拐进大栅栏的店铺。",
    ],
    coord: [116.390832, 39.896866],
    points: [
      [68.963, 23.091],
      [60.767, 21.196],
      [49.242, 78.804],
      [31.037, 59.106],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Zhengyangmen Railway Museum", "中国铁道博物馆（正阳门展馆）"],
        note: [
          "Look east of Qianmen Archery Tower, about 140 m away on the map.",
          "在折页上找一找，位于正阳门箭楼的东侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Qianmen Archery Tower", "正阳门箭楼"],
        note: [
          "Find the pin west of Zhengyangmen Railway Museum, about 140 m away on the map.",
          "在折页上找一找，位于中国铁道博物馆（正阳门展馆）的西侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Dashilar", "大栅栏"],
        note: [
          "Look southwest of Qianmen Archery Tower, about 500 m away on the map.",
          "在折页上找一找，位于正阳门箭楼的西南侧，图上直线距离约500米。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Dashilan West Street", "大栅栏西街"],
        note: [
          "Find the pin northwest of Dashilar, about 350 m away on the map.",
          "在折页上找一找，位于大栅栏的西北侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 12,
      },
    ],
  },
  {
    id: "beijing-classic-3",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The shores of Shichahai", "什刹海的桥与湖岸"],
    blurb: [
      "Trade the market shore for a bridge view, then follow the lake into the hutongs.",
      "从荷花市场上桥看水，再沿湖岸走进胡同。",
    ],
    coord: [116.383695, 39.939008],
    points: [
      [54.045, 78.804],
      [60.362, 62.005],
      [54.198, 46.17],
      [39.638, 21.196],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Lotus Market", "荷花市场"],
        note: [
          "Look southwest of Silver Ingot Bridge View, about 360 m away on the map.",
          "在折页上找一找，位于银锭观山的西南侧，图上直线距离约360米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Silver Ingot Bridge View", "银锭观山"],
        note: [
          "Find the pin northeast of Lotus Market, about 360 m away on the map.",
          "在折页上找一找，位于荷花市场的东北侧，图上直线距离约360米。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Guanghua Temple", "广化寺"],
        note: [
          "Look northwest of Silver Ingot Bridge View, about 350 m away on the map.",
          "在折页上找一找，位于银锭观山的西北侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 18,
      },
      {
        name: ["Prince Chun Mansion", "醇亲王府"],
        note: [
          "Find the pin northwest of Guanghua Temple, about 670 m away on the map.",
          "在折页上找一找，位于广化寺的西北侧，图上直线距离约670米。",
        ],
        walk: 13,
        stay: 12,
      },
    ],
  },
  {
    id: "beijing-classic-4",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Along the Summer Palace lake", "颐和园昆明湖畔"],
    blurb: [
      "Walk beneath the painted corridor before looking back across Kunming Lake.",
      "沿画梁长廊行走，在佛香阁下回望昆明湖。",
    ],
    coord: [116.269856, 39.9968],
    points: [
      [75.047, 78.804],
      [32.94, 54.115],
      [25.82, 40.159],
      [24.953, 21.196],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Wenchang Pavilion", "文昌阁"],
        note: [
          "Look east of Long Corridor, about 480 m away on the map.",
          "在折页上找一找，位于长廊的东侧，图上直线距离约480米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Long Corridor", "长廊"],
        note: [
          "Find the pin west of Wenchang Pavilion, about 480 m away on the map.",
          "在折页上找一找，位于文昌阁的西侧，图上直线距离约480米。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Cloud-Dispelling Hall", "排云殿"],
        note: [
          "Look northwest of Long Corridor, about 110 m away on the map.",
          "在折页上找一找，位于长廊的西北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Tower of Buddhist Incense", "佛香阁"],
        note: [
          "Find the pin north of Cloud-Dispelling Hall, about 100 m away on the map.",
          "在折页上找一找，位于排云殿的北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "beijing-classic-5",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Through the Forbidden City's gates", "紫禁城的中轴门阙"],
    blurb: [
      "Pass through four successive thresholds on the palace's north–south spine.",
      "沿紫禁城南北中轴，穿过四重宫门殿阙。",
    ],
    coord: [116.3907, 39.912025],
    points: [
      [51.315, 78.804],
      [50.12, 59.15],
      [49.402, 41.529],
      [48.685, 21.196],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Meridian Gate", "午门"],
        note: [
          "Look south of Hall of Supreme Harmony, about 330 m away on the map.",
          "在折页上找一找，位于太和殿的南侧，图上直线距离约330米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hall of Supreme Harmony", "太和殿"],
        note: [
          "Find the pin north of Meridian Gate, about 330 m away on the map.",
          "在折页上找一找，位于午门的北侧，图上直线距离约330米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Palace of Heavenly Purity", "乾清宫"],
        note: [
          "Look north of Hall of Supreme Harmony, about 290 m away on the map.",
          "在折页上找一找，位于太和殿的北侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Gate of Divine Prowess", "神武门"],
        note: [
          "Find the pin north of Palace of Heavenly Purity, about 330 m away on the map.",
          "在折页上找一找，位于乾清宫的北侧，图上直线距离约330米。",
        ],
        walk: 7,
        stay: 12,
      },
    ],
  },
  {
    id: "beijing-classic-6",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The factory halls of 798", "七九八的工业厂房"],
    blurb: [
      "Look for gallery entrances set into the long industrial walls at Dashanzi.",
      "沿大山子的厂房外墙，寻找藏在车间里的画廊入口。",
    ],
    coord: [116.488174, 39.985013],
    points: [
      [14.5, 39.478],
      [82.961, 51.991],
      [68.293, 40.236],
      [85.5, 60.522],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Triumph Art Space", "凯旋艺术空间"],
        note: [
          "Look west of Galleria Continua, about 180 m away on the map.",
          "在折页上找一找，位于常青画廊的西侧，图上直线距离约180米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Galleria Continua", "常青画廊"],
        note: [
          "Find the pin east of Triumph Art Space, about 180 m away on the map.",
          "在折页上找一找，位于凯旋艺术空间的东侧，图上直线距离约180米。",
        ],
        walk: 3,
        stay: 30,
      },
      {
        name: ["Song Art Center", "頌艺术中心"],
        note: [
          "Look west of Galleria Continua, about 40 m away on the map.",
          "在折页上找一找，位于常青画廊的西侧，图上直线距离约40米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["M Woods Museum", "木木美术馆"],
        note: [
          "Find the pin southeast of Song Art Center, about 50 m away on the map.",
          "在折页上找一找，位于頌艺术中心的东南侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "beijing-classic-7",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Altar of the Sun", "日坛与街角花园"],
    blurb: [
      "Circle the round altar and follow a pocket of green into the embassy quarter.",
      "绕过日坛的祭坛，沿着街角绿地走向使馆区。",
    ],
    coord: [116.439606, 39.918506],
    points: [
      [42.274, 78.804],
      [43.777, 77.323],
      [43.01, 41.132],
      [57.726, 21.196],
    ],
    plate: "assets/classics/beijing.svg",
    stops: [
      {
        name: ["Ritan Park", "日坛公园"],
        note: [
          "Look southwest of Altar of the Sun, about 70 m away on the map.",
          "在折页上找一找，位于日坛的西南侧，图上直线距离约70米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Altar of the Sun", "日坛"],
        note: [
          "Find the pin northeast of Ritan Park, about 70 m away on the map.",
          "在折页上找一找，位于日坛公园的东北侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Shenlu Corner Garden", "神路街角社区口袋公园"],
        note: [
          "Look north of Altar of the Sun, about 710 m away on the map.",
          "在折页上找一找，位于日坛的北侧，图上直线距离约710米。",
        ],
        walk: 14,
        stay: 18,
      },
      {
        name: ["Foreign Languages Bookshop", "中图外文书店"],
        note: [
          "Find the pin northeast of Shenlu Corner Garden, about 740 m away on the map.",
          "在折页上找一找，位于神路街角社区口袋公园的东北侧，图上直线距离约740米。",
        ],
        walk: 15,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-classic-1",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["A causeway to Solitary Hill", "白堤与孤山"],
    blurb: [
      "Follow Solitary Hill's museums to the seal carvers' garden above the water.",
      "沿孤山的展馆漫步，走到临湖的西泠印社。",
    ],
    coord: [120.137888, 30.25336],
    points: [
      [83.454, 48.142],
      [62.599, 70.306],
      [65.789, 21.196],
      [16.546, 78.804],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["West Lake Art Museum", "浙江西湖美术馆"],
        note: [
          "Look northeast of Wenlan Pavilion, about 130 m away on the map.",
          "在折页上找一找，位于文澜阁的东北侧，图上直线距离约130米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Wenlan Pavilion", "文澜阁"],
        note: [
          "Find the pin southwest of West Lake Art Museum, about 130 m away on the map.",
          "在折页上找一找，位于浙江西湖美术馆的西南侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Solitary Hill Park", "孤山公园"],
        note: [
          "Look north of Wenlan Pavilion, about 130 m away on the map.",
          "在折页上找一找，位于文澜阁的北侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Xiling Seal Society", "西泠印社"],
        note: [
          "Find the pin southwest of Solitary Hill Park, about 320 m away on the map.",
          "在折页上找一找，位于孤山公园的西南侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-classic-2",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Bells below Leifeng Pagoda", "雷峰塔下听晚钟"],
    blurb: [
      "Start where the long bridge meets the shore and climb toward Leifeng's silhouette.",
      "从长桥岸边起步，循净慈寺钟声仰望雷峰塔。",
    ],
    coord: [120.145901, 30.233109],
    points: [
      [66.227, 21.196],
      [35.752, 78.804],
      [33.773, 77.428],
      [39.209, 45.825],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["Long Bridge", "长桥"],
        note: [
          "Look northeast of Jingci Temple, about 760 m away on the map.",
          "在折页上找一找，位于净慈寺的东北侧，图上直线距离约760米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Jingci Temple", "净慈寺"],
        note: [
          "Find the pin southwest of Long Bridge, about 760 m away on the map.",
          "在折页上找一找，位于长桥的西南侧，图上直线距离约760米。",
        ],
        walk: 15,
        stay: 18,
      },
      {
        name: ["Evening Bell at Nanping", "南屏晚钟"],
        note: [
          "Look west of Jingci Temple, about 40 m away on the map.",
          "在折页上找一找，位于净慈寺的西侧，图上直线距离约40米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Leifeng Pagoda", "雷峰塔"],
        note: [
          "Find the pin north of Evening Bell at Nanping, about 290 m away on the map.",
          "在折页上找一找，位于南屏晚钟的北侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-classic-3",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The tea road to Longjing", "走进龙井茶乡"],
    blurb: [
      "Walk inland from the causeway as the lakeshore gradually gives way to tea fields.",
      "从湖堤向西，沿着茅家埠走进龙井的茶园。",
    ],
    coord: [120.114816, 30.230015],
    points: [
      [62.273, 30.78],
      [55.043, 21.196],
      [43.341, 73.829],
      [37.727, 78.804],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["Yanggong Causeway", "杨公堤"],
        note: [
          "Look southeast of Maojiabu, about 740 m away on the map.",
          "在折页上找一找，位于茅公埠的东南侧，图上直线距离约740米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Maojiabu", "茅公埠"],
        note: [
          "Find the pin northwest of Yanggong Causeway, about 740 m away on the map.",
          "在折页上找一找，位于杨公堤的西北侧，图上直线距离约740米。",
        ],
        walk: 15,
        stay: 12,
      },
      {
        name: ["China National Tea Museum", "中国茶叶博物馆"],
        note: [
          "Look southwest of Maojiabu, about 2,350 m away on the map.",
          "在折页上找一找，位于茅公埠的西南侧，图上直线距离约2350米。",
        ],
        walk: 46,
        stay: 30,
      },
      {
        name: ["Longjing Village", "龙井村"],
        note: [
          "Find the pin west of China National Tea Museum, about 530 m away on the map.",
          "在折页上找一找，位于中国茶叶博物馆的西侧，图上直线距离约530米。",
        ],
        walk: 10,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-classic-4",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Along Nine Creeks", "九溪烟树寻溪行"],
    blurb: [
      "Follow a stream under the trees, then climb for a view over tea slopes.",
      "沿树荫下的溪水前行，再上山俯看茶坡。",
    ],
    coord: [120.10828, 30.209244],
    points: [
      [50.769, 78.804],
      [49.526, 46.246],
      [83.157, 21.196],
      [16.843, 47.61],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["Nine Creeks in Mist", "九溪烟树"],
        note: [
          "Look south of Li'an Temple, about 550 m away on the map.",
          "在折页上找一找，位于理安寺的南侧，图上直线距离约550米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Li'an Temple", "理安寺"],
        note: [
          "Find the pin north of Nine Creeks in Mist, about 550 m away on the map.",
          "在折页上找一找，位于九溪烟树的北侧，图上直线距离约550米。",
        ],
        walk: 11,
        stay: 18,
      },
      {
        name: ["Guiren Pavilion", "贵人阁"],
        note: [
          "Look east of Li'an Temple, about 1,310 m away on the map.",
          "在折页上找一找，位于理安寺的东侧，图上直线距离约1310米。",
        ],
        walk: 26,
        stay: 12,
      },
      {
        name: ["Tea Hill", "茶叶山"],
        note: [
          "Find the pin west of Guiren Pavilion, about 2,490 m away on the map.",
          "在折页上找一找，位于贵人阁的西侧，图上直线距离约2490米。",
        ],
        walk: 49,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-classic-5",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Gongchen Bridge and the canal", "拱宸桥与运河老街"],
    blurb: [
      "Cross the old stone span to the canal-side workshops for blades and umbrellas.",
      "走过拱宸桥，看运河沿岸作坊里的刀剪与纸伞。",
    ],
    coord: [120.13535, 30.318782],
    points: [
      [71.172, 21.196],
      [79.532, 52.894],
      [23.834, 61.232],
      [20.468, 78.804],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["Grand Canal Museum", "京杭大运河博物馆"],
        note: [
          "Look northwest of Gongchen Bridge, about 120 m away on the map.",
          "在折页上找一找，位于拱宸桥的西北侧，图上直线距离约120米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Gongchen Bridge", "拱宸桥"],
        note: [
          "Find the pin southeast of Grand Canal Museum, about 120 m away on the map.",
          "在折页上找一找，位于京杭大运河博物馆的东南侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Knives and Scissors Museum", "中国刀剪剑博物馆"],
        note: [
          "Look west of Gongchen Bridge, about 390 m away on the map.",
          "在折页上找一找，位于拱宸桥的西侧，图上直线距离约390米。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Chinese Umbrella Museum", "中国伞博物馆"],
        note: [
          "Find the pin southwest of Knives and Scissors Museum, about 60 m away on the map.",
          "在折页上找一找，位于中国刀剪剑博物馆的西南侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
  },
  {
    id: "hangzhou-classic-6",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Southern Song imperial street", "南宋御街的旧城足迹"],
    blurb: [
      "Follow surviving fragments of Lin'an's imperial road into the old southern city.",
      "循着御道遗存，穿行南宋临安城南的老街。",
    ],
    coord: [120.165494, 30.23159],
    points: [
      [51.861, 78.804],
      [49.06, 45.158],
      [48.139, 21.196],
      [48.609, 42.577],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["Fengshan Gate Ruins", "凤山门遗址"],
        note: [
          "Look south of Imperial Road Ruins, about 520 m away on the map.",
          "在折页上找一找，位于御道遗址的南侧，图上直线距离约520米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Imperial Road Ruins", "御道遗址"],
        note: [
          "Find the pin north of Fengshan Gate Ruins, about 520 m away on the map.",
          "在折页上找一找，位于凤山门遗址的北侧，图上直线距离约520米。",
        ],
        walk: 10,
        stay: 30,
      },
      {
        name: ["Imperial Ancestral Temple Park", "太庙公园"],
        note: [
          "Look north of Imperial Road Ruins, about 360 m away on the map.",
          "在折页上找一找，位于御道遗址的北侧，图上直线距离约360米。",
        ],
        walk: 7,
        stay: 18,
      },
      {
        name: ["Southern Song Imperial Street Museum", "南宋御街遗址陈列馆"],
        note: [
          "Find the pin south of Imperial Ancestral Temple Park, about 320 m away on the map.",
          "在折页上找一找，位于太庙公园的南侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 30,
      },
    ],
  },
  {
    id: "hangzhou-classic-7",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Reeds and waterways of Xixi", "西溪的芦荡与水巷"],
    blurb: [
      "See the wetlands first from above, then from a bird hide and below the waterline.",
      "从高处俯瞰湿地，再到观鸟楼与水下走廊换个角度。",
    ],
    coord: [120.07869, 30.268192],
    points: [
      [67.228, 77.428],
      [65.981, 78.804],
      [51.527, 74.684],
      [32.772, 21.196],
    ],
    plate: "assets/classics/hangzhou.svg",
    stops: [
      {
        name: ["China Wetland Museum", "中国湿地博物馆"],
        note: [
          "Look northeast of Dome Lookout, about 40 m away on the map.",
          "在折页上找一找，位于球顶观景台的东北侧，图上直线距离约40米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Dome Lookout", "球顶观景台"],
        note: [
          "Find the pin southwest of China Wetland Museum, about 40 m away on the map.",
          "在折页上找一找，位于中国湿地博物馆的西南侧，图上直线距离约40米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["East Birdwatching Tower", "观鸟楼东区"],
        note: [
          "Look west of Dome Lookout, about 430 m away on the map.",
          "在折页上找一找，位于球顶观景台的西侧，图上直线距离约430米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Underwater Ecology Gallery", "水下生态观光长廊"],
        note: [
          "Find the pin northwest of East Birdwatching Tower, about 910 m away on the map.",
          "在折页上找一找，位于观鸟楼东区的西北侧，图上直线距离约910米。",
        ],
        walk: 18,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-classic-1",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Small Wild Goose Pagoda gardens", "小雁塔的古寺庭院"],
    blurb: [
      "Cross the old ward into Jianfu Temple's gardens and look up at the narrow pagoda.",
      "从坊址穿过荐福寺园林，抬头辨认小雁塔的密檐。",
    ],
    coord: [108.937873, 34.239722],
    points: [
      [39.552, 78.804],
      [34.735, 65.392],
      [46.689, 48.373],
      [65.265, 21.196],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["Anren Ward Ruins", "安仁坊遗址展示馆"],
        note: [
          "Look southeast of Xi'an Museum, about 140 m away on the map.",
          "在折页上找一找，位于西安博物院的东南侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Xi'an Museum", "西安博物院"],
        note: [
          "Find the pin northwest of Anren Ward Ruins, about 140 m away on the map.",
          "在折页上找一找，位于安仁坊遗址展示馆的西北侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 30,
      },
      {
        name: ["Jianfu Temple", "荐福寺"],
        note: [
          "Look northeast of Xi'an Museum, about 250 m away on the map.",
          "在折页上找一找，位于西安博物院的东北侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Small Wild Goose Pagoda", "小雁塔"],
        note: [
          "Find the pin northeast of Jianfu Temple, about 400 m away on the map.",
          "在折页上找一找，位于荐福寺的东北侧，图上直线距离约400米。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-classic-2",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The palace of the Tang emperors", "大明宫遗址中轴"],
    blurb: [
      "Stand on the palace foundations and picture how much space the timber halls filled.",
      "踏上大明宫殿基，从遗址的尺度想象木构宫殿。",
    ],
    coord: [108.959178, 34.286361],
    points: [
      [55.349, 78.804],
      [52.203, 56.896],
      [52.873, 21.196],
      [44.651, 50.512],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["Danfeng Gate Museum", "丹凤门遗址博物馆"],
        note: [
          "Look south of Hanyuan Hall Ruins, about 330 m away on the map.",
          "在折页上找一找，位于含元殿遗址的南侧，图上直线距离约330米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Hanyuan Hall Ruins", "含元殿遗址"],
        note: [
          "Find the pin north of Danfeng Gate Museum, about 330 m away on the map.",
          "在折页上找一找，位于丹凤门遗址博物馆的北侧，图上直线距离约330米。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Daming Palace Site Museum", "大明宫遗址博物馆展览厅"],
        note: [
          "Look north of Hanyuan Hall Ruins, about 520 m away on the map.",
          "在折页上找一找，位于含元殿遗址的北侧，图上直线距离约520米。",
        ],
        walk: 10,
        stay: 30,
      },
      {
        name: ["Archaeology Discovery Center", "考古探索中心"],
        note: [
          "Find the pin southwest of Daming Palace Site Museum, about 500 m away on the map.",
          "在折页上找一找，位于大明宫遗址博物馆展览厅的西南侧，图上直线距离约500米。",
        ],
        walk: 10,
        stay: 30,
      },
    ],
  },
  {
    id: "xian-classic-3",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["After dark on the Tang boulevard", "大唐不夜城的夜色"],
    blurb: [
      "Read a stretch of the Tang boulevard through its bronze figures and poetry.",
      "沿大唐不夜城步行，从铜像与诗人群雕读这条街。",
    ],
    coord: [108.970396, 34.212805],
    points: [
      [47.574, 44.701],
      [68.423, 78.804],
      [55.133, 29.447],
      [31.577, 21.196],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["Journey to the West Bronzes", "西游记铜雕"],
        note: [
          "Look northwest of Tang Teachers Sculpture, about 170 m away on the map.",
          "在折页上找一找，位于大唐师表的西北侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Tang Teachers Sculpture", "大唐师表"],
        note: [
          "Find the pin southeast of Journey to the West Bronzes, about 170 m away on the map.",
          "在折页上找一找，位于西游记铜雕的东南侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Poets of the Tang", "诗魂群雕"],
        note: [
          "Look northwest of Tang Teachers Sculpture, about 170 m away on the map.",
          "在折页上找一找，位于大唐师表的西北侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["The Tang Realm", "大唐疆域"],
        note: [
          "Find the pin west of Poets of the Tang, about 150 m away on the map.",
          "在折页上找一找，位于诗魂群雕的西侧，图上直线距离约150米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-classic-4",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Pools of the Tang Paradise", "大唐芙蓉园的水岸"],
    blurb: [
      "Follow the water from the west entrance to Ziyun Tower and the apricot garden.",
      "从西门沿水岸走向紫云楼，再到杏园寻景。",
    ],
    coord: [108.978668, 34.209688],
    points: [
      [56.536, 21.196],
      [66.108, 33.777],
      [33.892, 63.483],
      [37.03, 78.804],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["West Gate of Tang Paradise", "大唐芙蓉园西门"],
        note: [
          "Look northwest of Ziyun Tower, about 190 m away on the map.",
          "在折页上找一找，位于紫云楼的西北侧，图上直线距离约190米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Ziyun Tower", "紫云楼"],
        note: [
          "Find the pin southeast of West Gate of Tang Paradise, about 190 m away on the map.",
          "在折页上找一找，位于大唐芙蓉园西门的东南侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Winding Stream", "曲水流觞"],
        note: [
          "Look southwest of Ziyun Tower, about 610 m away on the map.",
          "在折页上找一找，位于紫云楼的西南侧，图上直线距离约610米。",
        ],
        walk: 12,
        stay: 12,
      },
      {
        name: ["Apricot Garden", "杏园醉归"],
        note: [
          "Find the pin southeast of Winding Stream, about 130 m away on the map.",
          "在折页上找一找，位于曲水流觞的东南侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-classic-5",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Forest of Steles and calligraphy", "碑林与书院门"],
    blurb: [
      "Move from temple stonework to carved texts and the calligraphy shops of Shuyuanmen.",
      "从卧龙寺的石刻走向碑林，再看看书院门的笔墨铺。",
    ],
    coord: [108.947948, 34.254865],
    points: [
      [64.755, 21.196],
      [51.34, 46.651],
      [49.137, 52.706],
      [35.245, 78.804],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["Wolong Temple", "卧龙禅寺"],
        note: [
          "Look northeast of Forest of Steles Museum, about 250 m away on the map.",
          "在折页上找一找，位于西安碑林博物馆的东北侧，图上直线距离约250米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Forest of Steles Museum", "西安碑林博物馆"],
        note: [
          "Find the pin southwest of Wolong Temple, about 250 m away on the map.",
          "在折页上找一找，位于卧龙禅寺的西南侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Shuyuanmen Arch", "书院门牌楼"],
        note: [
          "Look southwest of Forest of Steles Museum, about 50 m away on the map.",
          "在折页上找一找，位于西安碑林博物馆的西南侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["South Gate Square", "南门广场"],
        note: [
          "Find the pin southwest of Shuyuanmen Arch, about 260 m away on the map.",
          "在折页上找一找，位于书院门牌楼的西南侧，图上直线距离约260米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-classic-6",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Lanterns at the eastern gate", "东门与永兴坊的灯影"],
    blurb: [
      "Enter by the eastern gate and follow the wall toward Yongxingfang's food lanes.",
      "从长乐门入城，沿城墙走到永兴坊的市井小巷。",
    ],
    coord: [108.966155, 34.264551],
    points: [
      [51.122, 78.804],
      [51.943, 21.196],
      [48.057, 35.275],
      [49.667, 65.245],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["Changle Gate", "长乐门"],
        note: [
          "Look south of City Wall Park, about 830 m away on the map.",
          "在折页上找一找，位于环城公园的南侧，图上直线距离约830米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["City Wall Park", "环城公园"],
        note: [
          "Find the pin north of Changle Gate, about 830 m away on the map.",
          "在折页上找一找，位于长乐门的北侧，图上直线距离约830米。",
        ],
        walk: 16,
        stay: 18,
      },
      {
        name: ["Yongxingfang", "永兴坊"],
        note: [
          "Look southwest of City Wall Park, about 240 m away on the map.",
          "在折页上找一找，位于环城公园的西南侧，图上直线距离约240米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Dongyue Temple", "东岳庙"],
        note: [
          "Find the pin south of Yongxingfang, about 430 m away on the map.",
          "在折页上找一找，位于永兴坊的南侧，图上直线距离约430米。",
        ],
        walk: 9,
        stay: 18,
      },
    ],
  },
  {
    id: "xian-classic-7",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The terracotta army at Lintong", "临潼的兵马俑展厅"],
    blurb: [
      "Compare the smaller pits before finishing beside the infantry ranks in Pit One.",
      "先看二号坑和三号坑，再到一号坑看展开的军阵。",
    ],
    coord: [109.274475, 34.385075],
    points: [
      [85.5, 73.876],
      [59.819, 57.959],
      [14.5, 26.124],
      [29.606, 61.938],
    ],
    plate: "assets/classics/xian.svg",
    stops: [
      {
        name: ["Terracotta Army Exhibition Hall", "秦俑文物陈列厅"],
        note: [
          "Look east of Pit Two, about 160 m away on the map.",
          "在折页上找一找，位于二号坑的东侧，图上直线距离约160米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Pit Two", "二号坑"],
        note: [
          "Find the pin west of Terracotta Army Exhibition Hall, about 160 m away on the map.",
          "在折页上找一找，位于秦俑文物陈列厅的西侧，图上直线距离约160米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Pit Three", "三号坑"],
        note: [
          "Look west of Pit Two, about 290 m away on the map.",
          "在折页上找一找，位于二号坑的西侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Pit One", "一号坑"],
        note: [
          "Find the pin southeast of Pit Three, about 140 m away on the map.",
          "在折页上找一找，位于三号坑的东南侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "chengdu-classic-1",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Jinli and the Shu kingdom", "锦里与蜀汉祠堂"],
    blurb: [
      "Walk from Jinli's lanterns into the quiet red-walled courtyards of Wuhou Shrine.",
      "从锦里的灯笼下走进武侯祠，听红墙庭院里的脚步声。",
    ],
    coord: [104.046183, 30.648878],
    points: [
      [61.271, 56.397],
      [43.556, 78.804],
      [38.729, 21.196],
      [52.219, 51.512],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Jinli Old Street", "锦里"],
        note: [
          "Look up from Jinli’s food stalls to its projecting wooden balconies and lanterns under the eaves.",
          "把目光从锦里的小吃摊移到头顶，找伸出街面的木阳台和檐下的灯笼。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Wuhou Shrine", "武侯祠"],
        note: [
          "Follow the red wall beside the bamboo; at the turn, look back at how the green arches over the path.",
          "沿竹林边的红墙走到转弯处再回头，看竹梢怎样在小路上方合拢。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Wuhou Shrine Art Gallery", "武侯祠美术馆（荐馨殿）"],
        note: [
          "At Jianxin Hall, compare the rhythm of the timber bays with the art displayed between them.",
          "在荐馨殿看木构开间的节奏，再看展出的作品如何安排在柱与柱之间。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Kongming Garden", "孔明苑"],
        note: [
          "Look across the garden from a doorway and use its edges to frame the planting and paths beyond.",
          "在孔明苑选一个园门，把门框当取景框，看看园中的树和小径怎样分层。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "chengdu-classic-2",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Wide and Narrow Alleys", "宽窄巷子的院落"],
    blurb: [
      "Look closely at the stone doorways and a surviving horse tether in the old alleys.",
      "沿宽窄巷子寻访砖石门楼，找一找墙边的拴马石。",
    ],
    coord: [104.047076, 30.66487],
    points: [
      [85.5, 21.364],
      [83.886, 24.751],
      [26.563, 78.636],
      [14.5, 78.525],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Wide and Narrow Alleys", "宽窄巷子"],
        note: [
          "Compare a broad stone threshold on Wide Alley and a tight turn on Narrow Alley.",
          "在宽巷子和窄巷子各选一处院门，比一比宽石门槛与紧窄转角给人的不同感觉。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Horse Tethering Stone", "拴马石"],
        note: [
          "Look for the small opening in the stone where a lead rope would pass through the wall.",
          "凑近拴马石，找到穿过石头的绳孔，想想牵马绳是怎样系在墙边的。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Hongtai Art Museum", "红台美术馆"],
        note: [
          "Look at a gallery window from the lane: reflections of the old street mingle with the art inside.",
          "从街巷看红台美术馆的展窗，留意玻璃中老街的倒影怎样叠在作品上。",
        ],
        walk: 13,
        stay: 18,
      },
      {
        name: ["Shufengyayun Opera House", "蜀风雅韵"],
        note: [
          "Look for the painted opera faces on the programme; compare the shapes around the eyes and brows.",
          "看演出海报或节目单上的川剧脸谱，比较眼窝和眉形怎样用线条区分人物。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "chengdu-classic-3",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["A poet's thatched cottage", "杜甫草堂的诗径"],
    blurb: [
      "Follow Huanhua Creek toward the cottage, excavation and poet's bookroom.",
      "沿浣花溪走向草堂，看唐代遗址与书屋。",
    ],
    coord: [104.026248, 30.662435],
    points: [
      [57.198, 78.804],
      [48.74, 39.517],
      [46.64, 21.196],
      [42.802, 43.865],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Huanhuaxi Park", "浣花溪公园"],
        note: [
          "Follow the water’s edge until a bridge and its reflection form a single shape between the trees.",
          "沿浣花溪水边慢走，找一个树间视角，让小桥和倒影拼成完整的轮廓。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Du Fu Thatched Cottage", "杜甫草堂"],
        note: [
          "From beneath the bamboo, compare the low thatched eaves with the taller trees shading the cottage.",
          "从竹林间回望草堂，比较低垂的茅檐和为它遮阴的高树。",
        ],
        walk: 6,
        stay: 18,
      },
      {
        name: ["Tang Dynasty Ruins", "唐代遗址"],
        note: [
          "Look along the exposed foundations and trace one wall line across the excavation floor.",
          "沿发掘区地面寻找清晰的墙基线，试着顺着它描出一间屋子的边界。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Thatched Cottage Bookroom", "草堂书屋"],
        note: [
          "Find a volume of Du Fu’s verse and compare the line breaks on the page with a poem carved outside.",
          "在书屋找一本杜诗，观察纸上的诗行怎样分布，再和园中的诗刻对照。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "chengdu-classic-4",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Incense lanes around Wenshu", "文殊院旁的香火街巷"],
    blurb: [
      "Go beyond Wenshu's entrance to compare the different halls around the courtyards.",
      "走过文殊院山门，在几重庭院之间辨认殿堂。",
    ],
    coord: [104.070505, 30.678016],
    points: [
      [43.11, 58.281],
      [56.89, 78.804],
      [44.525, 49.863],
      [54.212, 21.196],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Wenshu Monastery", "文殊院"],
        note: [
          "Look northwest of Hall of the Three Sages, about 70 m away on the map.",
          "在折页上找一找，位于三圣殿的西北侧，图上直线距离约70米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hall of the Three Sages", "三圣殿"],
        note: [
          "Find the pin southeast of Wenshu Monastery, about 70 m away on the map.",
          "在折页上找一找，位于文殊院的东南侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Sutra Library", "藏经楼"],
        note: [
          "Look northwest of Hall of the Three Sages, about 80 m away on the map.",
          "在折页上找一找，位于三圣殿的西北侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Wenshu Pavilion", "文殊阁"],
        note: [
          "Find the pin northeast of Sutra Library, about 70 m away on the map.",
          "在折页上找一找，位于藏经楼的东北侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "chengdu-classic-5",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Tea by the lake in People's Park", "人民公园的湖畔茶座"],
    blurb: [
      "Start at a memorial, then slow down for the teahouse and the miniature trees.",
      "从纪念碑旁入园，到茶社坐坐，再去看盆景。",
    ],
    coord: [104.055331, 30.659329],
    points: [
      [85.5, 73.233],
      [30.473, 33.01],
      [30.133, 24.337],
      [14.5, 75.663],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Sichuan Soldiers' Memorial", "川军抗日阵亡将士纪念碑"],
        note: [
          "Look east of People's Park, about 290 m away on the map.",
          "在折页上找一找，位于人民公园的东侧，图上直线距离约290米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["People's Park", "人民公园"],
        note: [
          "Find the pin west of Sichuan Soldiers' Memorial, about 290 m away on the map.",
          "在折页上找一找，位于川军抗日阵亡将士纪念碑的西侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 18,
      },
      {
        name: ["Heming Teahouse", "鹤鸣茶社"],
        note: [
          "Look north of People's Park, about 20 m away on the map.",
          "在折页上找一找，位于人民公园的北侧，图上直线距离约20米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Bonsai Garden", "盆景园"],
        note: [
          "Find the pin southwest of Heming Teahouse, about 140 m away on the map.",
          "在折页上找一找，位于鹤鸣茶社的西南侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
    ],
  },
  {
    id: "chengdu-classic-6",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Daci Temple to Anshun Bridge", "从大慈寺走到安顺廊桥"],
    blurb: [
      "Walk from the Buddhist temple to the distillery museum and the covered river bridge.",
      "从大慈寺走向水井坊，最后在安顺廊桥看锦江。",
    ],
    coord: [104.082866, 30.650045],
    points: [
      [47.889, 21.196],
      [52.111, 41.621],
      [52.111, 63.381],
      [52.111, 78.804],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Daci Temple", "大慈寺"],
        note: [
          "Look northwest of Chengdu Twelve Markets Museum, about 530 m away on the map.",
          "在折页上找一找，位于成都十二月市博物馆的西北侧，图上直线距离约530米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Chengdu Twelve Markets Museum", "成都十二月市博物馆"],
        note: [
          "Find the pin southeast of Daci Temple, about 530 m away on the map.",
          "在折页上找一找，位于大慈寺的东南侧，图上直线距离约530米。",
        ],
        walk: 11,
        stay: 30,
      },
      {
        name: ["Shuijingfang Museum", "水井坊博物馆(天仙桥南路店)"],
        note: [
          "Look south of Chengdu Twelve Markets Museum, about 520 m away on the map.",
          "在折页上找一找，位于成都十二月市博物馆的南侧，图上直线距离约520米。",
        ],
        walk: 10,
        stay: 30,
      },
      {
        name: ["Anshun Bridge", "安顺廊桥"],
        note: [
          "Find the pin south of Shuijingfang Museum, about 370 m away on the map.",
          "在折页上找一找，位于水井坊博物馆(天仙桥南路店)的南侧，图上直线距离约370米。",
        ],
        walk: 7,
        stay: 12,
      },
    ],
  },
  {
    id: "chengdu-classic-7",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Bronzes and jade of Jinsha", "金沙的青铜与玉"],
    blurb: [
      "Find the sun bird motif across the museum grounds, then walk to the riverside park.",
      "在金沙馆区寻找太阳神鸟纹样，再到滨河公园散步。",
    ],
    coord: [104.007148, 30.686125],
    points: [
      [68.984, 70.174],
      [66.654, 78.804],
      [31.016, 21.196],
      [61.366, 35.068],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Jinsha Site Museum", "金沙遗址博物馆"],
        note: [
          "Look northeast of Heritage Emblem Sculpture, about 120 m away on the map.",
          "在折页上找一找，位于中国文化遗产标志纪念雕塑的东北侧，图上直线距离约120米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Heritage Emblem Sculpture", "中国文化遗产标志纪念雕塑"],
        note: [
          "Find the pin southwest of Jinsha Site Museum, about 120 m away on the map.",
          "在折页上找一找，位于金沙遗址博物馆的西南侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Sun Bird Totem", "神鸟图腾"],
        note: [
          "Look northwest of Heritage Emblem Sculpture, about 1,120 m away on the map.",
          "在折页上找一找，位于中国文化遗产标志纪念雕塑的西北侧，图上直线距离约1120米。",
        ],
        walk: 22,
        stay: 12,
      },
      {
        name: ["Jinsha Riverside Park", "金沙滨河公园"],
        note: [
          "Find the pin east of Sun Bird Totem, about 790 m away on the map.",
          "在折页上找一找，位于神鸟图腾的东侧，图上直线距离约790米。",
        ],
        walk: 15,
        stay: 18,
      },
    ],
  },
  {
    id: "chengdu-classic-8",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Bamboo paths at the panda base", "熊猫基地的竹径"],
    blurb: [
      "Link the panda museum, nursery and red panda area on foot through the grounds.",
      "从熊猫博物馆出发，沿园路串起产房和小熊猫活动场。",
    ],
    coord: [104.14162, 30.737703],
    points: [
      [62.662, 78.804],
      [48.62, 70.369],
      [44.447, 21.196],
      [37.338, 41.946],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Giant Panda Museum", "大熊猫博物馆"],
        note: [
          "Look east of Panda Science Center, about 250 m away on the map.",
          "在折页上找一找，位于熊猫科学探秘馆的东侧，图上直线距离约250米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Panda Science Center", "熊猫科学探秘馆"],
        note: [
          "Find the pin west of Giant Panda Museum, about 250 m away on the map.",
          "在折页上找一找，位于大熊猫博物馆的西侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Sunshine Nursery", "大熊猫太阳产房"],
        note: [
          "Look north of Panda Science Center, about 400 m away on the map.",
          "在折页上找一找，位于熊猫科学探秘馆的北侧，图上直线距离约400米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Red Panda Enclosure One", "小熊猫1号活动场"],
        note: [
          "Find the pin southwest of Sunshine Nursery, about 210 m away on the map.",
          "在折页上找一找，位于大熊猫太阳产房的西南侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "chengdu-classic-9",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["River pavilions of Wangjiang", "望江楼的竹影水榭"],
    blurb: [
      "Look for rooflines above the bamboo and for Xue Tao's well near the river.",
      "穿过竹影看楼阁层层飞檐，寻访江边的薛涛井。",
    ],
    coord: [104.091447, 30.627489],
    points: [
      [51.333, 65.552],
      [46.372, 21.196],
      [53.628, 70.522],
      [53.3, 78.804],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Chongli Tower", "崇丽阁"],
        note: [
          "Look south of Wangjianglou Park, about 610 m away on the map.",
          "在折页上找一找，位于望江楼公园的南侧，图上直线距离约610米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Wangjianglou Park", "望江楼公园"],
        note: [
          "Find the pin north of Chongli Tower, about 610 m away on the map.",
          "在折页上找一找，位于崇丽阁的北侧，图上直线距离约610米。",
        ],
        walk: 12,
        stay: 18,
      },
      {
        name: ["Xue Tao Well", "薛涛井"],
        note: [
          "Look south of Wangjianglou Park, about 700 m away on the map.",
          "在折页上找一找，位于望江楼公园的南侧，图上直线距离约700米。",
        ],
        walk: 14,
        stay: 12,
      },
      {
        name: ["Zhuojin Pavilion", "濯锦楼"],
        note: [
          "Find the pin south of Xue Tao Well, about 110 m away on the map.",
          "在折页上找一找，位于薛涛井的南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "chengdu-classic-10",
    code: "CTU",
    name: ["Chengdu", "成都"],
    country: ["China", "中国"],
    region: "asia",
    title: ["From Tianfu Square to the museum", "天府广场与城市博物馆"],
    blurb: [
      "Walk the public squares between Chengdu's art, history and theatre buildings.",
      "沿天府广场行走，连接成都的美术馆、博物馆与剧院。",
    ],
    coord: [104.062369, 30.660868],
    points: [
      [14.5, 30.482],
      [34.837, 72.931],
      [58.616, 28.968],
      [85.5, 27.069],
    ],
    plate: "assets/classics/chengdu.svg",
    stops: [
      {
        name: ["Sichuan Art Museum", "四川美术馆"],
        note: [
          "Look northwest of Chengdu Museum, about 250 m away on the map.",
          "在折页上找一找，位于成都博物馆的西北侧，图上直线距离约250米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Chengdu Museum", "成都博物馆"],
        note: [
          "Find the pin southeast of Sichuan Art Museum, about 250 m away on the map.",
          "在折页上找一找，位于四川美术馆的东南侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Mao Statue", "毛主席像"],
        note: [
          "Look northeast of Chengdu Museum, about 270 m away on the map.",
          "在折页上找一找，位于成都博物馆的东北侧，图上直线距离约270米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Sichuan Grand Theatre", "四川大剧院"],
        note: [
          "Find the pin east of Mao Statue, about 240 m away on the map.",
          "在折页上找一找，位于毛主席像的东侧，图上直线距离约240米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "chongqing-classic-1",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Hongya Cave by the Jialing", "嘉陵江畔的洪崖洞"],
    blurb: [
      "Descend from the arts centre to the stacked buildings facing the Jialing River.",
      "从艺术中心下行，到江边回望洪崖洞层叠的吊脚楼。",
    ],
    coord: [106.575549, 29.56385],
    points: [
      [29.7, 75.379],
      [70.3, 78.804],
      [47.314, 21.196],
      [49.485, 21.839],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Guotai Arts Center", "重庆国泰艺术中心"],
        note: [
          "Look up into the red and black projecting beams; shift sideways and watch the gaps change shape.",
          "站在外沿仰看伸出的红黑色方梁，向旁边移动几步，看梁间空隙如何变化。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Luohan Temple", "罗汉寺"],
        note: [
          "From the lane, follow the temple rooflines against the towers rising immediately behind them.",
          "从巷口沿着罗汉寺屋脊望去，把低矮的殿顶和紧贴其后的高楼放在同一画面。",
        ],
        walk: 10,
        stay: 18,
      },
      {
        name: ["Hongya Cave", "洪崖洞"],
        note: [
          "Look from the riverside up through the stacked balconies and count the changes in level.",
          "从江边往上看层叠的吊脚楼阳台，沿着一列栏杆数数有几层高差。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Jialing River Lookout", "嘉陵江观景点"],
        note: [
          "Trace the Jialing waterfront from the lookout and follow one boat past the piers below.",
          "从观景点沿嘉陵江岸线望去，跟着一艘船看它如何经过脚下的码头。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "chongqing-classic-2",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Where the two rivers meet", "朝天门的两江交汇"],
    blurb: [
      "Follow the riverside past a guild hall to the wharf where the rivers converge.",
      "从湖广会馆沿江而行，到朝天门码头看两江相遇。",
    ],
    coord: [106.583526, 29.564059],
    points: [
      [46.267, 78.804],
      [44.297, 62.117],
      [47.173, 21.196],
      [55.703, 38.225],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Huguang Guild Hall", "湖广会馆"],
        note: [
          "Look at the carved decoration around the guild hall stages, then turn to face the courtyard.",
          "看会馆戏台边缘的雕饰，再转身面向庭院，想象观众从哪里看戏。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Dongshuimen Bridge Walk", "东水门大桥景观步道公园"],
        note: [
          "Follow the bridge cables with your eye from the deck towards the tops of the towers.",
          "从步道望向东水门大桥，沿斜拉索从桥面一路看到塔顶。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Mountain City Garden", "山城花园"],
        note: [
          "Pause on a garden landing; the next stretch of path may lie a whole storey above or below you.",
          "在山城花园的步道平台停一下，看看下一段路与脚下相差几层台阶。",
        ],
        walk: 13,
        stay: 18,
      },
      {
        name: ["Chaotianmen Wharf", "朝天门码头"],
        note: [
          "Look for the seam where the Jialing joins the Yangtze; the current can be clearer than the colour.",
          "从朝天门看两江汇合，留意两股水流的纹路；即使颜色接近，也能看出流向。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "chongqing-classic-3",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Jiefangbei crossroads", "解放碑的十字街口"],
    blurb: [
      "Read the city at street level around the clock-faced Liberation Monument.",
      "在有钟面的解放碑下，沿街走进书城与小吃巷。",
    ],
    coord: [106.573285, 29.559482],
    points: [
      [39.991, 21.196],
      [50.226, 27.608],
      [60.009, 68.071],
      [46.618, 78.804],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Chongqing Book City", "重庆书城"],
        note: [
          "Browse a shelf of Chongqing titles and compare its cover skylines with the streets outside.",
          "在重庆书城找一本写本地的书，把封面上的山城轮廓与门外的街景对照。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Liberation Monument", "抗战胜利纪功碑暨人民解放纪念碑"],
        note: [
          "Step back until the clock face on the monument appears between the surrounding glass towers.",
          "从解放碑后退几步，让碑上的钟面出现在周围玻璃高楼的夹缝里。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Haochi Street", "好吃街"],
        note: [
          "Look over the snack counters for the contrasting textures of red chilli oil and pale noodles.",
          "从好吃街的摊台看过去，留意红亮辣油与浅色面条的色泽和质感。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Nengren Temple", "能仁寺"],
        note: [
          "Stand on the street and follow the temple eaves where they interrupt the surrounding shop signs.",
          "站在街上沿能仁寺的屋檐看，留意连续的店招在哪里被寺院门面打断。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "chongqing-classic-4",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The steps of Shibati", "十八梯的山城台阶"],
    blurb: [
      "Ride or walk down toward Shibati, where the lane climbs in flights of steps.",
      "走到十八梯，看一段段石阶怎样把山城上下串在一起。",
    ],
    coord: [106.569959, 29.553987],
    points: [
      [65.842, 26.443],
      [44.522, 46.886],
      [42.171, 21.196],
      [34.158, 78.804],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Kaixuan Road Lift", "凯旋路电梯"],
        note: [
          "Look northeast of Shibati Old Steps, about 350 m away on the map.",
          "在折页上找一找，位于重庆十八梯传统风貌区的东北侧，图上直线距离约350米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Shibati Old Steps", "重庆十八梯传统风貌区"],
        note: [
          "Find the pin southwest of Kaixuan Road Lift, about 350 m away on the map.",
          "在折页上找一找，位于凯旋路电梯的西南侧，图上直线距离约350米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Mountain City Memory Hall", "山城记忆馆"],
        note: [
          "Look north of Shibati Old Steps, about 180 m away on the map.",
          "在折页上找一找，位于重庆十八梯传统风貌区的北侧，图上直线距离约180米。",
        ],
        walk: 4,
        stay: 30,
      },
      {
        name: ["Phoenix Gate", "凤凰门"],
        note: [
          "Find the pin south of Mountain City Memory Hall, about 420 m away on the map.",
          "在折页上找一找，位于山城记忆馆的南侧，图上直线距离约420米。",
        ],
        walk: 10,
        stay: 12,
      },
    ],
  },
  {
    id: "chongqing-classic-5",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Old kilns of Ciqikou", "磁器口的窑火与老街"],
    blurb: [
      "Follow the slopes of the old riverside town from Phoenix Hill to Baolun Temple.",
      "从凤凰山沿磁器口老街的坡道，一路走向宝轮寺。",
    ],
    coord: [106.44937, 29.581718],
    points: [
      [59.029, 78.804],
      [61.216, 66.029],
      [38.784, 31.681],
      [43.767, 21.196],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Phoenix Hill Cultural Park", "凤凰山文化公园"],
        note: [
          "Look south of Phoenix Temple, about 140 m away on the map.",
          "在折页上找一找，位于凤凰寺的南侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Phoenix Temple", "凤凰寺"],
        note: [
          "Find the pin north of Phoenix Hill Cultural Park, about 140 m away on the map.",
          "在折页上找一找，位于凤凰山文化公园的北侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Ciqikou Old Town", "磁器口古镇"],
        note: [
          "Look northwest of Phoenix Temple, about 610 m away on the map.",
          "在折页上找一找，位于凤凰寺的西北侧，图上直线距离约610米。",
        ],
        walk: 14,
        stay: 12,
      },
      {
        name: ["Baolun Temple", "宝轮寺"],
        note: [
          "Find the pin northeast of Ciqikou Old Town, about 150 m away on the map.",
          "在折页上找一找，位于磁器口古镇的东北侧，图上直线距离约150米。",
        ],
        walk: 3,
        stay: 18,
      },
    ],
  },
  {
    id: "chongqing-classic-6",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Great Hall and Three Gorges", "人民大礼堂与三峡博物馆"],
    blurb: [
      "Pass two historic residences before the monumental square and its domed hall.",
      "经过两处历史宅院，再走进人民大礼堂前的广场。",
    ],
    coord: [106.546755, 29.56577],
    points: [
      [28.834, 58.275],
      [49.039, 21.196],
      [48.105, 70.216],
      [71.166, 78.804],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Gui Garden", "桂园"],
        note: [
          "Look southwest of Zhou Enlai Residence, about 430 m away on the map.",
          "在折页上找一找，位于周公馆的西南侧，图上直线距离约430米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Zhou Enlai Residence", "周公馆"],
        note: [
          "Find the pin northeast of Gui Garden, about 430 m away on the map.",
          "在折页上找一找，位于桂园的东北侧，图上直线距离约430米。",
        ],
        walk: 10,
        stay: 30,
      },
      {
        name: ["Three Gorges Museum", "三峡博物馆"],
        note: [
          "Look south of Zhou Enlai Residence, about 360 m away on the map.",
          "在折页上找一找，位于周公馆的南侧，图上直线距离约360米。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Great Hall of the People", "人民大礼堂"],
        note: [
          "Find the pin east of Three Gorges Museum, about 380 m away on the map.",
          "在折页上找一找，位于三峡博物馆的东侧，图上直线距离约380米。",
        ],
        walk: 9,
        stay: 12,
      },
    ],
  },
  {
    id: "chongqing-classic-7",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Liziba and the hillside studios", "李子坝与鹅岭山坡"],
    blurb: [
      "Watch the train at Liziba and climb through the wartime sites toward Eling.",
      "在李子坝看列车入楼，再沿抗战遗址往鹅岭爬坡。",
    ],
    coord: [106.532183, 29.554483],
    points: [
      [62.825, 21.196],
      [52.727, 38.23],
      [37.175, 66.364],
      [49.882, 78.804],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Liziba Station Lookout", "李子坝站观景平台"],
        note: [
          "Look northeast of Liziba Heritage Park, about 230 m away on the map.",
          "在折页上找一找，位于李子坝抗战遗址公园的东北侧，图上直线距离约230米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Liziba Heritage Park", "李子坝抗战遗址公园"],
        note: [
          "Find the pin southwest of Liziba Station Lookout, about 230 m away on the map.",
          "在折页上找一找，位于李子坝站观景平台的西南侧，图上直线距离约230米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Stilwell Museum", "史迪威博物馆"],
        note: [
          "Look southwest of Liziba Heritage Park, about 360 m away on the map.",
          "在折页上找一找，位于李子坝抗战遗址公园的西南侧，图上直线距离约360米。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Eling Park", "鹅岭公园"],
        note: [
          "Find the pin southeast of Stilwell Museum, about 250 m away on the map.",
          "在折页上找一找，位于史迪威博物馆的东南侧，图上直线距离约250米。",
        ],
        walk: 6,
        stay: 18,
      },
    ],
  },
  {
    id: "chongqing-classic-8",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Studios of Huangjueping", "黄桷坪的画室与涂鸦"],
    blurb: [
      "Find studios, painted walls and a neighbourhood bookshop around the art campus.",
      "沿美院周边的旧街，寻找画室、涂鸦墙与书屋。",
    ],
    coord: [106.539341, 29.493554],
    points: [
      [46.758, 64.36],
      [50.31, 78.804],
      [47.522, 21.196],
      [53.242, 71.777],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Tank Loft Art Center", "坦克库艺术中心"],
        note: [
          "Look northwest of Organhaus, about 390 m away on the map.",
          "在折页上找一找，位于器空间的西北侧，图上直线距离约390米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Organhaus", "器空间"],
        note: [
          "Find the pin southeast of Tank Loft Art Center, about 390 m away on the map.",
          "在折页上找一找，位于坦克库艺术中心的东南侧，图上直线距离约390米。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Huangjueping Graffiti Street", "黄桷坪涂鸦街"],
        note: [
          "Look north of Organhaus, about 1,390 m away on the map.",
          "在折页上找一找，位于器空间的北侧，图上直线距离约1390米。",
        ],
        walk: 32,
        stay: 12,
      },
      {
        name: ["Junge Bookshop", "军哥书屋"],
        note: [
          "Find the pin south of Huangjueping Graffiti Street, about 1,250 m away on the map.",
          "在折页上找一找，位于黄桷坪涂鸦街的南侧，图上直线距离约1250米。",
        ],
        walk: 29,
        stay: 12,
      },
    ],
  },
  {
    id: "chongqing-classic-9",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Longmenhao on the south bank", "南岸龙门浩老街"],
    blurb: [
      "Look back at the peninsula from terraces above the south bank.",
      "沿南岸的台地走走，从不同高度回望渝中半岛。",
    ],
    coord: [106.589191, 29.555758],
    points: [
      [51.404, 63.197],
      [57.302, 21.196],
      [52.123, 29.356],
      [42.698, 78.804],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Treaty Port Heritage Park", "重庆开埠遗址公园"],
        note: [
          "Look south of River Lookout, about 600 m away on the map.",
          "在折页上找一找，位于观江台的南侧，图上直线距离约600米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["River Lookout", "观江台"],
        note: [
          "Find the pin north of Treaty Port Heritage Park, about 600 m away on the map.",
          "在折页上找一找，位于重庆开埠遗址公园的北侧，图上直线距离约600米。",
        ],
        walk: 14,
        stay: 12,
      },
      {
        name: ["Moon over Longmenhao", "龙门浩月"],
        note: [
          "Look southwest of River Lookout, about 190 m away on the map.",
          "在折页上找一找，位于观江台的西南侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Nanbin Park", "南滨公园"],
        note: [
          "Find the pin southwest of Moon over Longmenhao, about 730 m away on the map.",
          "在折页上找一找，位于龙门浩月的西南侧，图上直线距离约730米。",
        ],
        walk: 17,
        stay: 18,
      },
    ],
  },
  {
    id: "chongqing-classic-10",
    code: "CKG",
    name: ["Chongqing", "重庆"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Danzishi across from the skyline", "弹子石江岸望城"],
    blurb: [
      "Walk from Ciyun Temple along the waterfront toward Danzishi Square.",
      "从慈云寺沿江岸前行，到弹子石广场看对岸天际线。",
    ],
    coord: [106.588031, 29.573875],
    points: [
      [57.045, 77.898],
      [58.386, 78.804],
      [41.614, 21.196],
      [43.795, 22.802],
    ],
    plate: "assets/classics/chongqing.svg",
    stops: [
      {
        name: ["Ciyun Temple", "慈云寺"],
        note: [
          "Look west of Palace Treasures Migration Museum, about 60 m away on the map.",
          "在折页上找一找，位于故宫文物南迁纪念馆的西侧，图上直线距离约60米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Palace Treasures Migration Museum", "故宫文物南迁纪念馆"],
        note: [
          "Find the pin east of Ciyun Temple, about 60 m away on the map.",
          "在折页上找一找，位于慈云寺的东侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Danzishi Square", "弹子石广场"],
        note: [
          "Look northwest of Palace Treasures Migration Museum, about 1,320 m away on the map.",
          "在折页上找一找，位于故宫文物南迁纪念馆的西北侧，图上直线距离约1320米。",
        ],
        walk: 30,
        stay: 18,
      },
      {
        name: ["Chongqing Planning Exhibition Hall", "重庆市规划展览馆"],
        note: [
          "Find the pin east of Danzishi Square, about 100 m away on the map.",
          "在折页上找一找，位于弹子石广场的东侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
  },
  {
    id: "nanjing-classic-1",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Lanterns along the Qinhuai", "秦淮河畔的灯影"],
    blurb: [
      "Cross the old examination quarter from Confucius Temple toward Peach Leaf Ferry.",
      "从夫子庙穿过江南贡院一带，走向桃叶渡。",
    ],
    coord: [118.786641, 32.022059],
    points: [
      [64.258, 78.804],
      [35.742, 72.443],
      [47.78, 41.793],
      [64.039, 21.196],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Zhuangyuan Bridge", "状元桥（金陵闸）"],
        note: [
          "From the bridge rail, look along the Qinhuai to see tiled roofs lining both banks.",
          "从桥栏沿秦淮河望去，看两岸屋顶如何顺着水岸接成两排。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Confucius Temple", "夫子庙"],
        note: [
          "Stand across the river to frame the roofline and the long screen wall with their reflections.",
          "站到河对岸，把屋脊、长长的照壁和水里的倒影放在同一个画面。",
        ],
        walk: 12,
        stay: 18,
      },
      {
        name: ["Jiangnan Examination Hall", "江南贡院"],
        note: [
          "Look at the narrow exam cells; picture a candidate fitting both a desk and a bed into that width.",
          "看贡院里狭窄的号舍，想象考生怎样在这么窄的空间里设案和铺床。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Peach Leaf Ferry", "桃叶渡"],
        note: [
          "At the old ferry site, face the bend in the Qinhuai and look for the landing at water level.",
          "在桃叶渡旧址面向秦淮河的转弯处，找靠近水面的渡口位置。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "nanjing-classic-2",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Through the gates of Laomendong", "老门东与中华门"],
    blurb: [
      "Walk from the arch at Laomendong toward the brickwork below Zhonghua Gate.",
      "从老门东牌楼沿街向西，看中华门附近的城砖。",
    ],
    coord: [118.78155, 32.014522],
    points: [
      [71.472, 35.987],
      [85.5, 64.013],
      [58.696, 38.594],
      [14.5, 43.437],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Laomendong Arch", "老门东牌坊"],
        note: [
          "Walk under the Laomendong arch and look straight down the lane between white walls and dark tiles.",
          "穿过老门东牌坊，沿街巷望过去，看白墙和黛瓦怎样一路引向深处。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Mustard Seed Garden Gallery", "芥子园文化展馆"],
        note: [
          "Look for a framed view of a water-worn rock; notice how empty space sets off its outline.",
          "找一处框住园石的窗洞，看石头周围留出的空白怎样衬出轮廓。",
        ],
        walk: 3,
        stay: 30,
      },
      {
        name: ["Jinling Art Museum", "金陵美术馆"],
        note: [
          "Choose a painted landscape and follow its unpainted spaces from foreground to distant hills.",
          "选一幅山水画，顺着画中的留白，从近景慢慢看到远山。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Nanjing City Wall Museum", "南京城墙博物馆"],
        note: [
          "View the city wall through the museum glazing and compare the brick courses with the displays.",
          "隔着馆内玻璃看城墙，再回头比较展陈中墙砖的大小和砌筑纹理。",
        ],
        walk: 7,
        stay: 30,
      },
    ],
  },
  {
    id: "nanjing-classic-3",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Presidential Palace gardens", "总统府的庭院"],
    blurb: [
      "Visit the weaving district and the library before entering the palace grounds.",
      "从织造博物馆经过图书馆，走进总统府的院落。",
    ],
    coord: [118.792012, 32.044986],
    points: [
      [14.5, 60.57],
      [28.79, 74.876],
      [45.4, 25.124],
      [85.5, 48.279],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Jiangning Weaving Museum", "江宁织造博物馆"],
        note: [
          "Look for a model loom or weaving diagram; follow one thread across the pattern of the brocade.",
          "在江宁织造博物馆找织机模型或织造图，沿一根线看云锦纹样怎样织成。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Nanjing Library", "南京图书馆"],
        note: [
          "Compare the library’s broad glass frontage with the layers of ancient Nanjing beneath this district.",
          "看图书馆宽阔的玻璃立面，再对照这里关于地下六朝遗迹的展示。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Presidential Palace", "总统府"],
        note: [
          "Follow the central axis through the gates, then turn aside into the winding garden paths.",
          "先沿总统府中轴线看一道道门，再转入旁边花园，感受曲折小径的变化。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Meiyuan Xincun Memorial", "中国共产党代表团梅园新村纪念馆"],
        note: [
          "Look at the house numbers in Meiyuan Xincun and compare the modest houses along this quiet lane.",
          "沿梅园新村留意一座座住宅的门牌，比较这条安静巷子里几栋小楼的尺度。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "nanjing-classic-4",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["A circuit of Xuanwu Lake", "玄武湖的城墙与湖洲"],
    blurb: [
      "Trace the green shore of Xuanwu Lake through pavilions and flower gardens.",
      "沿玄武湖的绿岸漫步，依次寻访亭子与花园。",
    ],
    coord: [118.793987, 32.0732],
    points: [
      [34.71, 37.509],
      [14.5, 44.985],
      [24.376, 59.968],
      [85.5, 62.491],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Xuanwu Lake Park", "玄武湖公园"],
        note: [
          "Look east of Cangchun Pavilion, about 470 m away on the map.",
          "在折页上找一找，位于藏春亭的东侧，图上直线距离约470米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Cangchun Pavilion", "藏春亭"],
        note: [
          "Find the pin west of Xuanwu Lake Park, about 470 m away on the map.",
          "在折页上找一找，位于玄武湖公园的西侧，图上直线距离约470米。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Rose Garden", "月季园"],
        note: [
          "Look southeast of Cangchun Pavilion, about 280 m away on the map.",
          "在折页上找一找，位于藏春亭的东南侧，图上直线距离约280米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Lovers' Garden", "情侣园"],
        note: [
          "Find the pin east of Rose Garden, about 1,410 m away on the map.",
          "在折页上找一找，位于月季园的东侧，图上直线距离约1410米。",
        ],
        walk: 28,
        stay: 18,
      },
    ],
  },
  {
    id: "nanjing-classic-5",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Jiming Temple and the city wall", "鸡鸣寺到明城墙"],
    blurb: [
      "Start among fossils and finish with temple roofs and a ridge of Ming brick.",
      "从古生物博物馆出发，越过寺院屋顶望向明城墙。",
    ],
    coord: [118.794687, 32.063482],
    points: [
      [26.018, 78.162],
      [25.348, 65.968],
      [45.508, 21.196],
      [74.652, 78.804],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Nanjing Paleontology Museum", "南京古生物博物馆"],
        note: [
          "Look south of Jiming Temple, about 140 m away on the map.",
          "在折页上找一找，位于鸡鸣寺的南侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Jiming Temple", "鸡鸣寺"],
        note: [
          "Find the pin north of Nanjing Paleontology Museum, about 140 m away on the map.",
          "在折页上找一找，位于南京古生物博物馆的北侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Taicheng Wall Walk", "台城城墙"],
        note: [
          "Look northeast of Jiming Temple, about 740 m away on the map.",
          "在折页上找一找，位于鸡鸣寺的东北侧，图上直线距离约740米。",
        ],
        walk: 15,
        stay: 12,
      },
      {
        name: ["Jiuhua Hill Park", "九华山公园"],
        note: [
          "Find the pin southeast of Taicheng Wall Walk, about 1,010 m away on the map.",
          "在折页上找一找，位于台城城墙的东南侧，图上直线距离约1010米。",
        ],
        walk: 20,
        stay: 18,
      },
    ],
  },
  {
    id: "nanjing-classic-6",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The sacred way of Ming Xiaoling", "明孝陵的神道石像"],
    blurb: [
      "Follow the stone animals toward the bridges and foundations of the Ming tomb.",
      "沿神道石兽走向金水桥，再看明孝陵享殿遗址。",
    ],
    coord: [118.834204, 32.05517],
    points: [
      [56.767, 78.804],
      [43.233, 38.496],
      [48.155, 21.196],
      [50.332, 27.274],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Ming Xiaoling Museum", "明孝陵博物馆"],
        note: [
          "Look southeast of Stone Elephant Road, about 1,190 m away on the map.",
          "在折页上找一找，位于石象路的东南侧，图上直线距离约1190米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Stone Elephant Road", "石象路"],
        note: [
          "Find the pin northwest of Ming Xiaoling Museum, about 1,190 m away on the map.",
          "在折页上找一找，位于明孝陵博物馆的西北侧，图上直线距离约1190米。",
        ],
        walk: 23,
        stay: 12,
      },
      {
        name: ["Golden Water Bridge", "金水桥"],
        note: [
          "Look northeast of Stone Elephant Road, about 480 m away on the map.",
          "在折页上找一找，位于石象路的东北侧，图上直线距离约480米。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Offering Hall Ruins", "享殿遗址"],
        note: [
          "Find the pin southeast of Golden Water Bridge, about 180 m away on the map.",
          "在折页上找一找，位于金水桥的东南侧，图上直线距离约180米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "nanjing-classic-7",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The steps to Sun Yat-sen", "中山陵的石阶"],
    blurb: [
      "Climb the memorial axis from the Bo'ai arch to the hall on the wooded hillside.",
      "从博爱坊踏上纪念中轴，一步步走到林间祭堂。",
    ],
    coord: [118.848671, 32.061386],
    points: [
      [53.508, 78.804],
      [46.492, 58.13],
      [47.339, 40.025],
      [48.468, 21.196],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Sun Yat-sen Music Stage", "中山陵音乐台"],
        note: [
          "Look southeast of Bo'ai Arch, about 390 m away on the map.",
          "在折页上找一找，位于博爱坊的东南侧，图上直线距离约390米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Bo'ai Arch", "博爱坊"],
        note: [
          "Find the pin northwest of Sun Yat-sen Music Stage, about 390 m away on the map.",
          "在折页上找一找，位于中山陵音乐台的西北侧，图上直线距离约390米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Mausoleum Gate", "陵门"],
        note: [
          "Look north of Bo'ai Arch, about 280 m away on the map.",
          "在折页上找一找，位于博爱坊的北侧，图上直线距离约280米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Sun Yat-sen Memorial Hall", "祭堂"],
        note: [
          "Find the pin north of Mausoleum Gate, about 290 m away on the map.",
          "在折页上找一找，位于陵门的北侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "nanjing-classic-8",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Galleries at Nanjing Museum", "南京博物院的馆舍"],
    blurb: [
      "Link the old palace gate with the museum galleries and a teahouse.",
      "从东华门遗址走入博物院，寻访石兽和老茶馆。",
    ],
    coord: [118.820039, 32.041635],
    points: [
      [14.5, 73.88],
      [45.291, 26.12],
      [85.5, 40.531],
      [41.603, 27.311],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Donghua Gate Ruins", "东华门遗址公园"],
        note: [
          "Look southwest of Nanjing Museum, about 380 m away on the map.",
          "在折页上找一找，位于南京博物院的西南侧，图上直线距离约380米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Nanjing Museum", "南京博物院"],
        note: [
          "Find the pin northeast of Donghua Gate Ruins, about 380 m away on the map.",
          "在折页上找一找，位于东华门遗址公园的东北侧，图上直线距离约380米。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Guardian Beast Sculpture", "辟邪"],
        note: [
          "Look east of Nanjing Museum, about 410 m away on the map.",
          "在折页上找一找，位于南京博物院的东侧，图上直线距离约410米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Old Teahouse", "老茶馆"],
        note: [
          "Find the pin west of Guardian Beast Sculpture, about 450 m away on the map.",
          "在折页上找一找，位于辟邪的西侧，图上直线距离约450米。",
        ],
        walk: 9,
        stay: 12,
      },
    ],
  },
  {
    id: "nanjing-classic-9",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Plane trees along Yihe Road", "颐和路的梧桐街区"],
    blurb: [
      "Follow shaded streets between the former homes of writers, artists and diplomats.",
      "在梧桐掩映的街道上，串起作家、画家与旧日公馆。",
    ],
    coord: [118.768845, 32.057231],
    points: [
      [85.5, 55.717],
      [17.653, 44.283],
      [14.5, 50.977],
      [74.381, 50.4],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["He Yingqin Residence", "何应钦公馆旧址"],
        note: [
          "Look east of Shao Lizi Residence, about 1,030 m away on the map.",
          "在折页上找一找，位于邵力子故居的东侧，图上直线距离约1030米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Shao Lizi Residence", "邵力子故居"],
        note: [
          "Find the pin west of He Yingqin Residence, about 1,030 m away on the map.",
          "在折页上找一找，位于何应钦公馆旧址的西侧，图上直线距离约1030米。",
        ],
        walk: 20,
        stay: 12,
      },
      {
        name: ["Fu Baoshi Memorial", "傅抱石纪念馆"],
        note: [
          "Look southwest of Shao Lizi Residence, about 70 m away on the map.",
          "在折页上找一找，位于邵力子故居的西南侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Pearl Buck House", "赛珍珠故居"],
        note: [
          "Find the pin east of Fu Baoshi Memorial, about 900 m away on the map.",
          "在折页上找一找，位于傅抱石纪念馆的东侧，图上直线距离约900米。",
        ],
        walk: 18,
        stay: 30,
      },
    ],
  },
  {
    id: "nanjing-classic-10",
    code: "NKG",
    name: ["Nanjing", "南京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Yuejiang Tower above the Yangtze", "阅江楼上的长江"],
    blurb: [
      "Look down on the Yangtze from Yuejiang Tower after visiting Jinghai Temple.",
      "先在静海寺参观，再从阅江楼俯瞰长江。",
    ],
    coord: [118.740698, 32.093941],
    points: [
      [52.709, 42.607],
      [46.246, 46.047],
      [53.754, 21.196],
      [50.95, 78.804],
    ],
    plate: "assets/classics/nanjing.svg",
    stops: [
      {
        name: ["Tianfei Palace", "天妃宫"],
        note: [
          "Look east of Jinghai Temple, about 140 m away on the map.",
          "在折页上找一找，位于静海寺的东侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Jinghai Temple", "静海寺"],
        note: [
          "Find the pin west of Tianfei Palace, about 140 m away on the map.",
          "在折页上找一找，位于天妃宫的西侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Yuejiang Tower", "阅江楼"],
        note: [
          "Look northeast of Jinghai Temple, about 280 m away on the map.",
          "在折页上找一找，位于静海寺的东北侧，图上直线距离约280米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Hydrangea Park", "绣球公园"],
        note: [
          "Find the pin south of Yuejiang Tower, about 550 m away on the map.",
          "在折页上找一找，位于阅江楼的南侧，图上直线距离约550米。",
        ],
        walk: 11,
        stay: 18,
      },
    ],
  },
  {
    id: "suzhou-classic-1",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Humble Administrator's Garden", "拙政园的水庭"],
    blurb: [
      "Cross from Suzhou Museum to a garden built around pools and borrowed views.",
      "从苏州博物馆走向拙政园，看池水如何借来亭台远景。",
    ],
    coord: [120.624693, 31.325645],
    points: [
      [27.25, 78.804],
      [50.44, 63.477],
      [72.75, 69.003],
      [50.666, 21.196],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Suzhou Museum", "苏州博物馆"],
        note: [
          "At the pond, trace the jagged stone silhouettes in front of the white wall like an ink landscape.",
          "在水池边沿白墙前高低错落的片石看过去，看看它们怎样组成水墨式的山影。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Loyal Prince's Mansion", "太平天国忠王府"],
        note: [
          "Look for painted details above the timber beams as you pass from one courtyard to the next.",
          "穿过忠王府的一个个院落时，抬头在木梁上方找彩绘的细节。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Suzhou Garden Museum", "苏州园林博物馆"],
        note: [
          "On a garden plan, trace how a visitor circles a pond, then try the same route in the next garden.",
          "找一张园林平面图，沿池边描出游园动线，到下一站再对照实景。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Humble Administrator's Garden", "拙政园"],
        note: [
          "Walk beside the pond until a pavilion shifts behind a rockery; the view changes with a few steps.",
          "沿拙政园的水池走几步，直到一座亭子移到假山后面，体会移步换景。",
        ],
        walk: 3,
        stay: 18,
      },
    ],
    illustration: true,
  },
  {
    id: "suzhou-classic-2",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Along the Pingjiang canals", "平江路的水巷"],
    blurb: [
      "Take the canal lanes between small museums of opera, storytelling and portraiture.",
      "沿平江水巷串访昆曲、评弹与人物艺术的小馆。",
    ],
    coord: [120.629514, 31.314277],
    points: [
      [70.295, 21.196],
      [62.819, 29.007],
      [53.908, 31.344],
      [29.705, 78.804],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Kunqu Opera Museum", "中国昆曲博物馆"],
        note: [
          "Face the old opera stage; look up into its decorated roof to see the space above the performers.",
          "站在昆曲戏台前，抬头看台顶的装饰和演员上方的空间。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Pingtan Museum", "评弹博物馆"],
        note: [
          "Look for the three-stringed sanxian and the pear-shaped pipa that accompany Suzhou storytelling.",
          "在评弹展陈中找三弦和梨形琵琶，比较两种伴奏乐器的轮廓。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Wang Xiaohui Art Museum", "王小慧艺术馆"],
        note: [
          "Look for a close-cropped photograph; note what the frame leaves out as well as what it includes.",
          "选一张近距离取景的摄影作品，先看画框里留下了什么，再想想哪些部分被裁掉。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Number One Scholars Museum", "苏州状元博物馆"],
        note: [
          "Look for an exam paper or facsimile and compare its neat characters with modern handwriting.",
          "找一份科举试卷或复制件，比较端正密排的字迹与日常手写字的差别。",
        ],
        walk: 8,
        stay: 30,
      },
    ],
  },
  {
    id: "suzhou-classic-3",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Shantang's bridges and guilds", "山塘街的石桥与会馆"],
    blurb: [
      "Walk beside the Shantang canal from the park to the stone pier and bridge market.",
      "从广济公园沿山塘河，走到石墩与桥边市场。",
    ],
    coord: [120.597424, 31.31912],
    points: [
      [37.203, 58.388],
      [52.129, 38.039],
      [62.797, 78.804],
      [55.93, 21.196],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Guangji Park", "广济公园"],
        note: [
          "Find a canal-side view of a bridge arch and watch its stone curve meet its reflection.",
          "沿广济公园水边找一座拱桥，看石拱的弧线与倒影在哪里相接。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Shantang Street", "山塘街"],
        note: [
          "Look along Shantang’s canal for stone landing steps descending from the houses into the water.",
          "沿山塘河看两边人家，找从住宅门前一级级伸进水里的石阶。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Catfish Stone Pier", "鲶鱼墩"],
        note: [
          "Look at the stone by the waterside and pick out the head and tapering outline that give it its name.",
          "在岸边仔细打量鲶鱼墩，找出让人联想到鱼头和鱼身的轮廓。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Xinmin Bridge Market", "新民桥菜市场"],
        note: [
          "At the market entrance, compare the baskets of seasonal greens with the water traffic outside.",
          "在新民桥菜市场门口看一看时蔬，再转身观察桥边与水岸的来往人流。",
        ],
        walk: 12,
        stay: 12,
      },
    ],
  },
  {
    id: "suzhou-classic-4",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Pavilions of the Lingering Garden", "留园的亭台与曲廊"],
    blurb: [
      "Compare carved rock, garden walls and temple halls just west of the old city.",
      "在城西的园林与寺院之间，对照湖石、粉墙与殿阁。",
    ],
    coord: [120.585504, 31.317391],
    points: [
      [77.731, 45.032],
      [85.5, 27.406],
      [14.5, 58.813],
      [32.247, 72.594],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Lingering Garden", "留园"],
        note: [
          "Look southwest of Cloud-Capped Peak, about 100 m away on the map.",
          "在折页上找一找，位于冠云峰的西南侧，图上直线距离约100米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Cloud-Capped Peak", "冠云峰"],
        note: [
          "Find the pin northeast of Lingering Garden, about 100 m away on the map.",
          "在折页上找一找，位于留园的东北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["West Flower Garden", "西花园"],
        note: [
          "Look west of Cloud-Capped Peak, about 670 m away on the map.",
          "在折页上找一找，位于冠云峰的西侧，图上直线距离约670米。",
        ],
        walk: 13,
        stay: 18,
      },
      {
        name: ["Hall of Heavenly Kings", "天王殿"],
        note: [
          "Find the pin east of West Flower Garden, about 170 m away on the map.",
          "在折页上找一找，位于西花园的东侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 18,
      },
    ],
  },
  {
    id: "suzhou-classic-5",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Up Tiger Hill to the leaning tower", "虎丘山上的斜塔"],
    blurb: [
      "Climb past the sword-testing rock to the leaning pagoda, then find its reflection.",
      "沿试剑石和千人石登山，再到塔影园回望斜塔。",
    ],
    coord: [120.576432, 31.336586],
    points: [
      [47.822, 46.057],
      [51.469, 33.591],
      [52.178, 21.196],
      [52.178, 78.804],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Sword Testing Rock", "试剑石"],
        note: [
          "Look southwest of Thousand People Rock, about 90 m away on the map.",
          "在折页上找一找，位于千人石的西南侧，图上直线距离约90米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Thousand People Rock", "千人石"],
        note: [
          "Find the pin northeast of Sword Testing Rock, about 90 m away on the map.",
          "在折页上找一找，位于试剑石的东北侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Yunyan Temple Pagoda", "苏州云岩寺塔"],
        note: [
          "Look north of Thousand People Rock, about 80 m away on the map.",
          "在折页上找一找，位于千人石的北侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Pagoda Reflection Garden", "塔影园"],
        note: [
          "Find the pin south of Yunyan Temple Pagoda, about 360 m away on the map.",
          "在折页上找一找，位于苏州云岩寺塔的南侧，图上直线距离约360米。",
        ],
        walk: 7,
        stay: 18,
      },
    ],
  },
  {
    id: "suzhou-classic-6",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Moon gates of the Master of Nets", "网师园的月洞门"],
    blurb: [
      "Pair the small courtyards of the Nets Garden with the streets of old Kunqu.",
      "寻访网师园的精巧院落，再走进昆曲传习所旧址。",
    ],
    coord: [120.62815, 31.300915],
    points: [
      [33.094, 21.196],
      [60.016, 78.804],
      [66.906, 71.018],
      [59.827, 76.682],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Chai Garden Education Museum", "柴园·苏州教育博物馆"],
        note: [
          "Look northwest of Shen Deqian Residence, about 490 m away on the map.",
          "在折页上找一找，位于沈德潜故居的西北侧，图上直线距离约490米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Shen Deqian Residence", "沈德潜故居"],
        note: [
          "Find the pin southeast of Chai Garden Education Museum, about 490 m away on the map.",
          "在折页上找一找，位于柴园·苏州教育博物馆的东南侧，图上直线距离约490米。",
        ],
        walk: 10,
        stay: 30,
      },
      {
        name: ["Master of the Nets Garden", "网师园"],
        note: [
          "Look northeast of Shen Deqian Residence, about 100 m away on the map.",
          "在折页上找一找，位于沈德潜故居的东北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Kunqu Training School", "苏州昆剧传习所旧址"],
        note: [
          "Find the pin west of Master of the Nets Garden, about 100 m away on the map.",
          "在折页上找一找，位于网师园的西侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "suzhou-classic-7",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Canglang Pavilion by the water", "沧浪亭畔的池水"],
    blurb: [
      "Follow the water between garden gates and finish among a painter's works.",
      "循水穿过可园与沧浪亭，最后走进画家的美术馆。",
    ],
    coord: [120.620896, 31.297032],
    points: [
      [14.5, 37.429],
      [49.539, 22.664],
      [67.774, 70.54],
      [85.5, 77.336],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Suzhou Confucian Temple", "苏州文庙"],
        note: [
          "Look west of Ke Garden, about 140 m away on the map.",
          "在折页上找一找，位于可园的西侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Ke Garden", "可园"],
        note: [
          "Find the pin east of Suzhou Confucian Temple, about 140 m away on the map.",
          "在折页上找一找，位于苏州文庙的东侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Canglang Pavilion", "沧浪亭"],
        note: [
          "Look southeast of Ke Garden, about 110 m away on the map.",
          "在折页上找一找，位于可园的东南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Yan Wenliang Art Museum", "颜文樑美术馆"],
        note: [
          "Find the pin east of Canglang Pavilion, about 70 m away on the map.",
          "在折页上找一找，位于沧浪亭的东侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
  },
  {
    id: "suzhou-classic-8",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The land and water gates of Panmen", "盘门的水陆城门"],
    blurb: [
      "Read the southwest corner of Suzhou through its pagoda, shrine and double gate.",
      "从塔、祠与水陆城门读懂苏州古城的西南角。",
    ],
    coord: [120.612883, 31.290496],
    points: [
      [68.614, 21.196],
      [58.438, 24.306],
      [31.386, 68.857],
      [37.053, 78.804],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Ruiguang Pagoda", "瑞光塔"],
        note: [
          "Look east of Four Auspicious Signs Hall, about 80 m away on the map.",
          "在折页上找一找，位于四瑞堂的东侧，图上直线距离约80米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Four Auspicious Signs Hall", "四瑞堂"],
        note: [
          "Find the pin west of Ruiguang Pagoda, about 80 m away on the map.",
          "在折页上找一找，位于瑞光塔的西侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Shrine of Wu Zixu", "伍相祠"],
        note: [
          "Look southwest of Four Auspicious Signs Hall, about 250 m away on the map.",
          "在折页上找一找，位于四瑞堂的西南侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Panmen Gate", "盘门"],
        note: [
          "Find the pin southeast of Shrine of Wu Zixu, about 50 m away on the map.",
          "在折页上找一找，位于伍相祠的东南侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "suzhou-classic-9",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Hanshan Temple and Maple Bridge", "寒山寺与枫桥"],
    blurb: [
      "Follow the temple walls to a pagoda and the stone span by the old canal.",
      "沿寒山寺院墙寻塔，走向古运河边的枫桥。",
    ],
    coord: [120.56486, 31.312901],
    points: [
      [43.382, 60.736],
      [61.505, 38.35],
      [55.888, 21.196],
      [38.495, 78.804],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Hanshan Temple", "寒山寺"],
        note: [
          "Look southwest of Puming Pagoda, about 180 m away on the map.",
          "在折页上找一找，位于普明宝塔的西南侧，图上直线距离约180米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Puming Pagoda", "普明宝塔"],
        note: [
          "Find the pin northeast of Hanshan Temple, about 180 m away on the map.",
          "在折页上找一找，位于寒山寺的东北侧，图上直线距离约180米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Maple Bridge", "枫桥"],
        note: [
          "Look northwest of Puming Pagoda, about 80 m away on the map.",
          "在折页上找一找，位于普明宝塔的西北侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Maple Bridge Scenic Area", "苏州市枫桥风景名胜区"],
        note: [
          "Find the pin southwest of Maple Bridge, about 270 m away on the map.",
          "在折页上找一找，位于枫桥的西南侧，图上直线距离约270米。",
        ],
        walk: 5,
        stay: 18,
      },
    ],
  },
  {
    id: "suzhou-classic-10",
    code: "SZV",
    name: ["Suzhou", "苏州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Temple courtyards of Guanqian", "观前街的道观庭院"],
    blurb: [
      "Move from walled gardens into the busy street outside Xuanmiao Temple.",
      "从私家庭园穿入市街，走到玄妙观门前。",
    ],
    coord: [120.619461, 31.311656],
    points: [
      [39.709, 70.056],
      [42.35, 78.804],
      [60.291, 31.783],
      [55.989, 21.196],
    ],
    plate: "assets/classics/suzhou.svg",
    stops: [
      {
        name: ["Garden of Harmony", "怡园"],
        note: [
          "Look northwest of Guoyunlou Gallery, about 120 m away on the map.",
          "在折页上找一找，位于过云楼陈列馆的西北侧，图上直线距离约120米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Guoyunlou Gallery", "过云楼陈列馆"],
        note: [
          "Find the pin southeast of Garden of Harmony, about 120 m away on the map.",
          "在折页上找一找，位于怡园的东南侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Guanqian Street", "苏州观前街"],
        note: [
          "Look northeast of Guoyunlou Gallery, about 680 m away on the map.",
          "在折页上找一找，位于过云楼陈列馆的东北侧，图上直线距离约680米。",
        ],
        walk: 13,
        stay: 12,
      },
      {
        name: ["Xuanmiao Temple", "玄妙观"],
        note: [
          "Find the pin northwest of Guanqian Street, about 160 m away on the map.",
          "在折页上找一找，位于苏州观前街的西北侧，图上直线距离约160米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "guangzhou-classic-1",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Shamian's shaded avenues", "沙面的林荫大道"],
    blurb: [
      "Look for contrasting church façades under the banyans of Shamian Island.",
      "在沙面的榕荫下，比较两座教堂不同的立面。",
    ],
    coord: [113.239647, 23.109125],
    points: [
      [85.5, 51.763],
      [70.688, 34.567],
      [55.769, 65.433],
      [14.5, 39.147],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Guangdong Foreign Affairs Museum", "广东外事博物馆"],
        note: [
          "Look up at the Shamian building’s window surrounds and compare the repeating bays along its side.",
          "在沙面这栋旧建筑前抬头看窗套，再沿侧面找重复排列的开间。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Our Lady of Lourdes Chapel", "露德圣母堂"],
        note: [
          "Step back from the chapel until the pointed arches and little tower fit in the same view.",
          "从露德圣母堂前退几步，让尖拱和上方的小塔同时进入视野。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Shamian Park", "沙面公园"],
        note: [
          "Follow the shade to the river rail and look back at the tree canopy over Shamian’s paths.",
          "沿树荫走到江边栏杆，再回望沙面公园小径上方连成一片的树冠。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Christ Church Shamian", "沙面堂"],
        note: [
          "Walk along the side of the church and compare the repeated pointed windows with the front entrance.",
          "沿沙面堂侧面慢走，把连续的尖拱窗与正面的入口放在一起比较。",
        ],
        walk: 9,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "guangzhou-classic-2",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Cantonese opera on Enning Road", "恩宁路的粤剧与骑楼"],
    blurb: [
      "Follow Enning Road's arcades from a textile guild into the world of Cantonese opera.",
      "沿恩宁路骑楼，从丝织会馆走进粤剧的世界。",
    ],
    coord: [113.236285, 23.117218],
    points: [
      [83.279, 21.196],
      [65.758, 69.979],
      [27.903, 38.066],
      [16.721, 78.804],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Silk Guild Hall", "锦纶会馆"],
        note: [
          "Look around the entrance of the silk guild hall for the carved ornament above the doors.",
          "在锦纶会馆门前抬头，仔细看门楣上方密集的装饰与雕工。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Ping An Grand Theatre", "平安大戏院"],
        note: [
          "Look at the theatre name above the entrance, then check the posters for Cantonese opera costumes.",
          "先看平安大戏院入口上方的院名，再从戏讯海报里找粤剧服饰的样子。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Cantonese Opera Art Museum", "粤剧艺术博物馆"],
        note: [
          "View the waterside pavilions together, then look closer at an opera costume or headdress on display.",
          "先看水边亭台的整体布局，再走近展示的戏服或头饰，观察细密的针脚。",
        ],
        walk: 13,
        stay: 30,
      },
      {
        name: ["Yongqing Fang", "永庆坊"],
        note: [
          "Turn off the main lane into a narrow side passage and look back at the Xiguan brick façades.",
          "从永庆坊主巷拐进一条窄支巷，回头细看西关砖墙门面的纹理。",
        ],
        walk: 7,
        stay: 12,
      },
    ],
  },
  {
    id: "guangzhou-classic-3",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Carved courtyards of the Chen clan", "陈家祠的雕刻庭院"],
    blurb: [
      "Compare carved reliefs at the clan hall with the quieter courtyards farther east.",
      "看陈家祠细密的雕刻，再向东走进清静庭院。",
    ],
    coord: [113.246201, 23.130074],
    points: [
      [51.156, 26.396],
      [14.5, 59.11],
      [85.5, 73.604],
      [75.369, 61.211],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Xihua Market", "西华肉菜市场"],
        note: [
          "Compare the trays of fresh rice noodles, leafy greens and dried goods along the market aisles.",
          "沿西华市场的通道走，比较鲜河粉、叶菜和干货在摊台上的不同质感。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Chen Clan Ancestral Hall", "陈家祠"],
        note: [
          "Start with the roof ridge: tiny ceramic people and animals crowd the skyline above the courtyard.",
          "先看陈家祠屋脊，找密集的陶塑人物和走兽怎样挤满庭院上方的天际线。",
        ],
        walk: 12,
        stay: 30,
      },
      {
        name: ["Guangxiao Church", "基督教光孝堂"],
        note: [
          "Look at the cross and the shape of the church entrance before turning towards the Buddhist temple.",
          "在光孝堂门前看十字架和入口轮廓，再转向附近佛寺，比较两种宗教建筑。",
        ],
        walk: 21,
        stay: 18,
      },
      {
        name: ["Guangxiao Temple", "光孝寺"],
        note: [
          "In the temple courtyard, look up through the spreading tree canopy towards the tiled hall roofs.",
          "在光孝寺院中，从铺开的树冠间看向殿堂瓦顶，留意叶影怎样落到檐下。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "guangzhou-classic-4",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The towers of Yuexiu Park", "越秀公园的楼与塔"],
    blurb: [
      "Walk the hilltop between the city museum and the remains of old gun batteries.",
      "穿行越秀山上的博物馆与炮台遗址，辨认旧城制高点。",
    ],
    coord: [113.261227, 23.142916],
    points: [
      [44.667, 55.179],
      [44.742, 78.804],
      [55.333, 47.778],
      [49.358, 21.196],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Yuexiu Park", "越秀公园"],
        note: [
          "Look north of Guangzhou Museum, about 240 m away on the map.",
          "在折页上找一找，位于广州博物馆的北侧，图上直线距离约240米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Guangzhou Museum", "广州博物馆"],
        note: [
          "Find the pin south of Yuexiu Park, about 240 m away on the map.",
          "在折页上找一找，位于越秀公园的南侧，图上直线距离约240米。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Square Fort Ruins", "四方炮台遗址"],
        note: [
          "Look northeast of Guangzhou Museum, about 390 m away on the map.",
          "在折页上找一找，位于广州博物馆的东北侧，图上直线距离约390米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Round Fort Ruins", "圆炮台遗址"],
        note: [
          "Find the pin northwest of Square Fort Ruins, about 300 m away on the map.",
          "在折页上找一找，位于四方炮台遗址的西北侧，图上直线距离约300米。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "guangzhou-classic-5",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Beijing Road underfoot", "北京路脚下的古道"],
    blurb: [
      "Look below the shopping street for the road layers of earlier Guangzhou.",
      "在北京路的玻璃下看古道路面，再到旧书院和贡院。",
    ],
    coord: [113.268415, 23.126883],
    points: [
      [14.668, 78.804],
      [39.616, 21.196],
      [85.332, 29.359],
      [81.087, 46.951],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Beijing Road Ancient Pavement", "北京路千年古道"],
        note: [
          "Look southwest of Wanmu Thatched Hall, about 450 m away on the map.",
          "在折页上找一找，位于万木草堂的西南侧，图上直线距离约450米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Wanmu Thatched Hall", "万木草堂"],
        note: [
          "Find the pin northeast of Beijing Road Ancient Pavement, about 450 m away on the map.",
          "在折页上找一找，位于北京路千年古道的东北侧，图上直线距离约450米。",
        ],
        walk: 9,
        stay: 30,
      },
      {
        name: ["Imperial Examination Gallery", "广州贡院历史陈列馆"],
        note: [
          "Look east of Wanmu Thatched Hall, about 570 m away on the map.",
          "在折页上找一找，位于万木草堂的东侧，图上直线距离约570米。",
        ],
        walk: 11,
        stay: 30,
      },
      {
        name: ["Lu Xun Memorial Hall", "鲁迅纪念馆"],
        note: [
          "Find the pin southwest of Imperial Examination Gallery, about 110 m away on the map.",
          "在折页上找一找，位于广州贡院历史陈列馆的西南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
  },
  {
    id: "guangzhou-classic-6",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["From the memorial hall to the hill", "中山纪念堂到越秀山"],
    blurb: [
      "Walk north from People's Park toward the memorial hall and its hilltop monument.",
      "从人民公园向北，经过纪念堂，再到山上的纪念碑。",
    ],
    coord: [113.259427, 23.13451],
    points: [
      [48.492, 78.804],
      [49.448, 35.007],
      [51.508, 40.167],
      [49.695, 21.196],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["People's Park", "人民公园"],
        note: [
          "Look south of Sun Yat-sen Memorial Hall, about 600 m away on the map.",
          "在折页上找一找，位于中山纪念堂的南侧，图上直线距离约600米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Sun Yat-sen Memorial Hall", "中山纪念堂"],
        note: [
          "Find the pin north of People's Park, about 600 m away on the map.",
          "在折页上找一找，位于人民公园的北侧，图上直线距离约600米。",
        ],
        walk: 12,
        stay: 18,
      },
      {
        name: ["Crane Pillar", "云鹤华表"],
        note: [
          "Look southeast of Sun Yat-sen Memorial Hall, about 90 m away on the map.",
          "在折页上找一找，位于中山纪念堂的东南侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Sun Yat-sen Monument", "中山纪念碑"],
        note: [
          "Find the pin north of Crane Pillar, about 270 m away on the map.",
          "在折页上找一找，位于云鹤华表的北侧，图上直线距离约270米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "guangzhou-classic-7",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Huacheng Square's cultural axis", "花城广场的文化中轴"],
    blurb: [
      "Compare the opera house, library and museum on foot across one public square.",
      "徒步穿过花城广场，比较剧院、图书馆与博物馆的外形。",
    ],
    coord: [113.31943, 23.119135],
    points: [
      [38.916, 74.706],
      [49.542, 21.196],
      [57.056, 62.637],
      [61.084, 78.804],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Guangzhou Opera House", "广州大剧院"],
        note: [
          "Look southwest of Huacheng Square, about 580 m away on the map.",
          "在折页上找一找，位于花城广场的西南侧，图上直线距离约580米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Huacheng Square", "花城广场"],
        note: [
          "Find the pin northeast of Guangzhou Opera House, about 580 m away on the map.",
          "在折页上找一找，位于广州大剧院的东北侧，图上直线距离约580米。",
        ],
        walk: 11,
        stay: 18,
      },
      {
        name: ["Guangzhou Library", "广州图书馆"],
        note: [
          "Look south of Huacheng Square, about 440 m away on the map.",
          "在折页上找一找，位于花城广场的南侧，图上直线距离约440米。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Guangdong Museum", "广东省博物馆"],
        note: [
          "Find the pin southeast of Guangzhou Library, about 180 m away on the map.",
          "在折页上找一找，位于广州图书馆的东南侧，图上直线距离约180米。",
        ],
        walk: 4,
        stay: 30,
      },
    ],
  },
  {
    id: "guangzhou-classic-8",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The tower and the Pearl River", "广州塔下沿珠江"],
    blurb: [
      "Follow the south bank from the old pagoda to the modern tower by the Pearl River.",
      "从赤岗塔走向广州塔，在南岸看珠江两侧的轮廓。",
    ],
    coord: [113.321359, 23.105683],
    points: [
      [25.745, 73.37],
      [39.1, 78.804],
      [30.412, 21.196],
      [74.255, 42.481],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Chigang Pagoda Park", "赤岗塔公园"],
        note: [
          "Look west of Guangzhou Museum of Art, about 260 m away on the map.",
          "在折页上找一找，位于广州艺术博物院的西侧，图上直线距离约260米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Guangzhou Museum of Art", "广州艺术博物院"],
        note: [
          "Find the pin east of Chigang Pagoda Park, about 260 m away on the map.",
          "在折页上找一找，位于赤岗塔公园的东侧，图上直线距离约260米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Canton Tower", "广州塔"],
        note: [
          "Look north of Guangzhou Museum of Art, about 540 m away on the map.",
          "在折页上找一找，位于广州艺术博物院的北侧，图上直线距离约540米。",
        ],
        walk: 11,
        stay: 12,
      },
      {
        name: ["Modiesha Park", "磨碟沙公园"],
        note: [
          "Find the pin east of Canton Tower, about 870 m away on the map.",
          "在折页上找一找，位于广州塔的东侧，图上直线距离约870米。",
        ],
        walk: 17,
        stay: 18,
      },
    ],
  },
  {
    id: "guangzhou-classic-9",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Red-brick villas of Dongshankou", "东山口的红砖洋楼"],
    blurb: [
      "Follow the red-brick streets between a painter's memorial and the local market.",
      "从画家的纪念馆出发，循红砖小街走向东山肉菜市场。",
    ],
    coord: [113.289566, 23.123095],
    points: [
      [53.166, 21.196],
      [52.44, 78.804],
      [46.834, 62.321],
      [50.028, 52.553],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Chen Shuren Memorial", "陈树人纪念馆"],
        note: [
          "Look north of Third Congress Office, about 540 m away on the map.",
          "在折页上找一找，位于中共三大会议办公楼的北侧，图上直线距离约540米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Third Congress Office", "中共三大会议办公楼"],
        note: [
          "Find the pin south of Chen Shuren Memorial, about 540 m away on the map.",
          "在折页上找一找，位于陈树人纪念馆的南侧，图上直线距离约540米。",
        ],
        walk: 11,
        stay: 30,
      },
      {
        name: ["Dongshan Park", "东山少爷公园"],
        note: [
          "Look northwest of Third Congress Office, about 190 m away on the map.",
          "在折页上找一找，位于中共三大会议办公楼的西北侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Dongshan Market", "东山肉菜市场"],
        note: [
          "Find the pin northeast of Dongshan Park, about 110 m away on the map.",
          "在折页上找一找，位于东山少爷公园的东北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "guangzhou-classic-10",
    code: "CAN",
    name: ["Guangzhou", "广州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Liwan Lake and Xiguan houses", "荔湾湖与西关大屋"],
    blurb: [
      "Walk the canal beside old Xiguan houses before reaching the opera museum.",
      "沿荔枝涌看西关大屋，再顺水走到粤剧艺术博物馆。",
    ],
    coord: [113.228474, 23.121741],
    points: [
      [38.099, 28.832],
      [35.272, 21.196],
      [47.791, 49.833],
      [64.728, 78.804],
    ],
    plate: "assets/classics/guangzhou.svg",
    stops: [
      {
        name: ["Lychee Bay Canal", "荔枝涌"],
        note: [
          "Look southeast of Liwan Lake Park, about 110 m away on the map.",
          "在折页上找一找，位于荔湾湖公园的东南侧，图上直线距离约110米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Liwan Lake Park", "荔湾湖公园"],
        note: [
          "Find the pin northwest of Lychee Bay Canal, about 110 m away on the map.",
          "在折页上找一找，位于荔枝涌的西北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Liwan Museum", "荔湾博物馆"],
        note: [
          "Look southeast of Liwan Lake Park, about 460 m away on the map.",
          "在折页上找一找，位于荔湾湖公园的东南侧，图上直线距离约460米。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Cantonese Opera Art Museum", "粤剧艺术博物馆"],
        note: [
          "Find the pin southeast of Liwan Museum, about 550 m away on the map.",
          "在折页上找一找，位于荔湾博物馆的东南侧，图上直线距离约550米。",
        ],
        walk: 11,
        stay: 30,
      },
    ],
  },
  {
    id: "hongkong-classic-1",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The Tsim Sha Tsui waterfront", "尖沙咀的维港海岸"],
    blurb: [
      "Let the waterfront lead from the Cultural Centre to the long harbour promenade.",
      "从文化中心沿维港岸线行走，到海滨花园看对岸的船。",
    ],
    coord: [114.171052, 22.293719],
    points: [
      [34.255, 56.855],
      [80.252, 22.618],
      [85.5, 71.637],
      [14.5, 77.382],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Hong Kong Cultural Centre", "香港文化中心"],
        note: [
          "From the harbour side, follow the Cultural Centre’s sweeping roof above the pink-tiled walls.",
          "从海港一侧看文化中心，沿粉色砖墙上方的屋顶弧线一直望过去。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hong Kong Space Museum", "香港太空馆"],
        note: [
          "Walk around the egg-shaped dome and watch the neighbouring straight towers shift behind its curve.",
          "绕过太空馆的蛋形穹顶，看后方笔直的大楼怎样随着脚步从弧线后露出。",
        ],
        walk: 4,
        stay: 30,
      },
      {
        name: ["Hong Kong Museum of Art", "香港艺术馆"],
        note: [
          "From the waterside, follow the rippling pattern across the museum’s pale façade.",
          "从海滨一侧望向艺术馆，沿浅色外墙找出像波纹一样起伏的表面。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Tsim Sha Tsui Promenade", "尖沙咀海滨花园"],
        note: [
          "At the rail, watch a Star Ferry cross the skyline; compare its two decks with the towers behind it.",
          "靠栏杆等一艘天星小轮驶过，把它的双层船身与背后的港岛高楼作比较。",
        ],
        walk: 5,
        stay: 18,
      },
    ],
    illustration: true,
  },
  {
    id: "hongkong-classic-2",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The stairs of Old Town Central", "中环的石阶与旧街"],
    blurb: [
      "Climb Central's old lanes around a former police compound and a street market.",
      "穿过中环的老石阶，在大馆与市集之间上下穿行。",
    ],
    coord: [114.154043, 22.281996],
    points: [
      [60.094, 78.804],
      [47.749, 61.139],
      [44.239, 22.534],
      [39.906, 21.196],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Fringe Club", "艺穗会"],
        note: [
          "Follow the red-and-white masonry bands around the curved corner of the former cold-storage building.",
          "沿艺穗会旧冷藏库的弧形街角看过去，找红白相间的砖带怎样转过墙角。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Tai Kwun", "大馆"],
        note: [
          "Stand in the parade ground and compare the old barrack façades with the metal-clad gallery above.",
          "站在检阅广场，把旧营房的立面与高处金属外墙的现代展馆放在一起看。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Graham Street Market", "嘉咸市集"],
        note: [
          "Walk up the sloping market street and notice how stallholders level fruit trays on the incline.",
          "沿嘉咸街上坡，留心摊贩怎样在斜坡上把一盘盘水果摆平。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Pak Tsz Lane Park", "百子里公园"],
        note: [
          "Look for outlines and openings in the park walls that evoke the buildings of the former lanes.",
          "在百子里公园的墙面上寻找轮廓和开口，想象原先巷里住宅的尺度。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "hongkong-classic-3",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Incense coils of Sheung Wan", "上环文武庙的香烟"],
    blurb: [
      "Walk from the market past stamp carvers toward the incense coils of Man Mo Temple.",
      "从街市经过刻章小摊，走到文武庙檐下的盘香。",
    ],
    coord: [114.15088, 22.284885],
    points: [
      [38.541, 23.435],
      [61.459, 21.196],
      [49.051, 78.804],
      [41.825, 67.873],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Sheung Wan Market", "上环街市"],
        note: [
          "Compare the market’s stacked floors with the small pavement stalls around its entrances.",
          "把上环街市叠起的楼层与入口附近挨着人行道的小摊放在一起看。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Chop Street", "图章街"],
        note: [
          "Watch for seal stones in the stalls; compare a carved face with the red impression it leaves.",
          "在图章街摊位找一枚印石，把刻出的反面字与盖在纸上的红印对照。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Hong Kong News-Expo", "香港新闻博览馆"],
        note: [
          "Look for the curved corner of the old news building and compare historic front pages inside.",
          "先看旧市场建筑转角的曲线，再到新闻展里比较不同时期报纸的头版。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Man Mo Temple", "文武庙"],
        note: [
          "Pause at the threshold and look up: coils of incense hang in tiers beneath the temple roof.",
          "在文武庙门口停一停，抬头找殿顶下方一层层悬起的盘香。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "hongkong-classic-4",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Around the Peak on Lugard Road", "山顶卢吉道环行"],
    blurb: [
      "Leave the Peak Tower for Lugard Road's harbour views and circle back through the trees.",
      "从凌霄阁转入卢吉道看维港，再沿树荫绕回山顶。",
    ],
    coord: [114.145836, 22.273665],
    points: [
      [72.536, 74.767],
      [61.41, 21.196],
      [27.464, 50.606],
      [71.253, 78.804],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Peak Tower Lookout", "凌霄阁观景台"],
        note: [
          "Look southeast of Lugard Road Lookout, about 840 m away on the map.",
          "在折页上找一找，位于卢吉道观景台的东南侧，图上直线距离约840米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Lugard Road Lookout", "卢吉道观景台"],
        note: [
          "Find the pin northwest of Peak Tower Lookout, about 840 m away on the map.",
          "在折页上找一找，位于凌霄阁观景台的西北侧，图上直线距离约840米。",
        ],
        walk: 19,
        stay: 12,
      },
      {
        name: ["Lugard and Harlech Junction", "卢吉道与夏力道交汇处"],
        note: [
          "Look west of Lugard Road Lookout, about 1,130 m away on the map.",
          "在折页上找一找，位于卢吉道观景台的西侧，图上直线距离约1130米。",
        ],
        walk: 26,
        stay: 12,
      },
      {
        name: ["Peak Road Garden", "山顶道花园"],
        note: [
          "Find the pin east of Lugard and Harlech Junction, about 1,410 m away on the map.",
          "在折页上找一找，位于卢吉道与夏力道交汇处的东侧，图上直线距离约1410米。",
        ],
        walk: 32,
        stay: 18,
      },
    ],
  },
  {
    id: "hongkong-classic-5",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The night markets of Yau Ma Tei", "油麻地的夜市街"],
    blurb: [
      "Walk from the old theatre past jade stalls toward the lights of Temple Street.",
      "从油麻地戏院经过玉器摊，走向庙街亮起的灯光。",
    ],
    coord: [114.169671, 22.310293],
    points: [
      [46.649, 21.196],
      [47.34, 78.804],
      [51.38, 69.383],
      [53.351, 41.406],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Yau Ma Tei Theatre", "油麻地戏院"],
        note: [
          "Look north of Yau Ma Tei Market, about 450 m away on the map.",
          "在折页上找一找，位于油麻地街市的北侧，图上直线距离约450米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Yau Ma Tei Market", "油麻地街市"],
        note: [
          "Find the pin south of Yau Ma Tei Theatre, about 450 m away on the map.",
          "在折页上找一找，位于油麻地戏院的南侧，图上直线距离约450米。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Jade Hawker Bazaar", "玉器小贩市场"],
        note: [
          "Look northeast of Yau Ma Tei Market, about 100 m away on the map.",
          "在折页上找一找，位于油麻地街市的东北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Temple Street Night Market", "庙街夜市"],
        note: [
          "Find the pin north of Jade Hawker Bazaar, about 220 m away on the map.",
          "在折页上找一找，位于玉器小贩市场的北侧，图上直线距离约220米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "hongkong-classic-6",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["West Kowloon's museum shore", "西九文化区的博物馆海岸"],
    blurb: [
      "Walk the museum waterfront between palace treasures, theatre and contemporary art.",
      "沿西九海岸步行，从故宫文物走到剧场与当代艺术馆。",
    ],
    coord: [114.157028, 22.300694],
    points: [
      [24.278, 21.196],
      [37.941, 78.804],
      [48.782, 66.132],
      [75.722, 42.209],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Hong Kong Palace Museum", "香港故宫文化博物馆"],
        note: [
          "Look northwest of Freespace, about 220 m away on the map.",
          "在折页上找一找，位于自由空间的西北侧，图上直线距离约220米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Freespace", "自由空间"],
        note: [
          "Find the pin southeast of Hong Kong Palace Museum, about 220 m away on the map.",
          "在折页上找一找，位于香港故宫文化博物馆的东南侧，图上直线距离约220米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Arts Pavilion", "艺术展亭"],
        note: [
          "Look northeast of Freespace, about 90 m away on the map.",
          "在折页上找一找，位于自由空间的东北侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["M+", "M+博物馆"],
        note: [
          "Find the pin east of Arts Pavilion, about 220 m away on the map.",
          "在折页上找一找，位于艺术展亭的东侧，图上直线距离约220米。",
        ],
        walk: 5,
        stay: 30,
      },
    ],
  },
  {
    id: "hongkong-classic-7",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Inside Kowloon Walled City Park", "九龙寨城公园的遗迹"],
    blurb: [
      "Find the old south gate foundations among the gardens of the former walled city.",
      "走进九龙寨城公园，在庭园之间找回南门遗址。",
    ],
    coord: [114.19034, 22.332365],
    points: [
      [42.643, 76.7],
      [30.969, 23.3],
      [46.792, 71.598],
      [69.031, 28.288],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Kowloon Walled City Park", "九龙寨城公园"],
        note: [
          "Look southeast of South Gate Remains, about 60 m away on the map.",
          "在折页上找一找，位于南门遗址的东南侧，图上直线距离约60米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["South Gate Remains", "南门遗址"],
        note: [
          "Find the pin northwest of Kowloon Walled City Park, about 60 m away on the map.",
          "在折页上找一找，位于九龙寨城公园的西北侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Garden of Four Seasons", "广荫庭"],
        note: [
          "Look southeast of South Gate Remains, about 60 m away on the map.",
          "在折页上找一找，位于南门遗址的东南侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Garden of Chinese Zodiac", "童乐苑"],
        note: [
          "Find the pin northeast of Garden of Four Seasons, about 60 m away on the map.",
          "在折页上找一找，位于广荫庭的东北侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "hongkong-classic-8",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["The gardens of Diamond Hill", "钻石山的园林"],
    blurb: [
      "Walk among timber pavilions, water and rock before entering the nunnery.",
      "沿池畔的木阁与山石前行，再走进志莲净苑。",
    ],
    coord: [114.205422, 22.339644],
    points: [
      [57.926, 49.723],
      [42.074, 61.774],
      [49.202, 78.804],
      [48.744, 21.196],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Hammer Hill Park", "斧山公园"],
        note: [
          "Look east of Nan Lian Garden, about 130 m away on the map.",
          "在折页上找一找，位于南莲园池的东侧，图上直线距离约130米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Nan Lian Garden", "南莲园池"],
        note: [
          "Find the pin west of Hammer Hill Park, about 130 m away on the map.",
          "在折页上找一找，位于斧山公园的西侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Pavilion of Absolute Perfection", "圆满阁"],
        note: [
          "Look southeast of Nan Lian Garden, about 80 m away on the map.",
          "在折页上找一找，位于南莲园池的东南侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Chi Lin Nunnery", "志莲净苑"],
        note: [
          "Find the pin north of Pavilion of Absolute Perfection, about 210 m away on the map.",
          "在折页上找一找，位于圆满阁的北侧，图上直线距离约210米。",
        ],
        walk: 5,
        stay: 18,
      },
    ],
  },
  {
    id: "hongkong-classic-9",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Wan Chai's old shop houses", "湾仔的唐楼与街市"],
    blurb: [
      "Link a toy street and working market with the brightly painted Blue House.",
      "从玩具街和湾仔街市，走到石水渠街的蓝屋。",
    ],
    coord: [114.173337, 22.274567],
    points: [
      [49.526, 21.196],
      [53.047, 40.145],
      [46.953, 55.794],
      [52.068, 78.804],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Toy Street", "玩具街"],
        note: [
          "Look north of Wan Chai Market, about 120 m away on the map.",
          "在折页上找一找，位于湾仔街市的北侧，图上直线距离约120米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Wan Chai Market", "湾仔街市"],
        note: [
          "Find the pin south of Toy Street, about 120 m away on the map.",
          "在折页上找一找，位于玩具街的南侧，图上直线距离约120米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Blue House", "蓝屋"],
        note: [
          "Look southwest of Wan Chai Market, about 120 m away on the map.",
          "在折页上找一找，位于湾仔街市的西南侧，图上直线距离约120米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Stone Nullah Lane Garden", "石水渠街花园"],
        note: [
          "Find the pin southeast of Blue House, about 150 m away on the map.",
          "在折页上找一找，位于蓝屋的东南侧，图上直线距离约150米。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "hongkong-classic-10",
    code: "HKG",
    name: ["Hong Kong", "香港"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Stanley's market and waterfront", "赤柱墟与海滨"],
    blurb: [
      "Wind through Stanley's market and follow the seafront to Ma Hang Park.",
      "穿过赤柱墟的店铺，沿海滨长廊走进马坑公园。",
    ],
    coord: [114.21034, 22.218469],
    points: [
      [76.747, 28.072],
      [85.5, 74.383],
      [33.512, 25.617],
      [14.5, 71.47],
    ],
    plate: "assets/classics/hongkong.svg",
    stops: [
      {
        name: ["Stanley Market Road Garden", "赤柱市场道休憩处"],
        note: [
          "Look north of Stanley Promenade, about 130 m away on the map.",
          "在折页上找一找，位于赤柱海滨长廊的北侧，图上直线距离约130米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Stanley Promenade", "赤柱海滨长廊"],
        note: [
          "Find the pin south of Stanley Market Road Garden, about 130 m away on the map.",
          "在折页上找一找，位于赤柱市场道休憩处的南侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Tin Hau Temple", "天后古庙"],
        note: [
          "Look northwest of Stanley Promenade, about 330 m away on the map.",
          "在折页上找一找，位于赤柱海滨长廊的西北侧，图上直线距离约330米。",
        ],
        walk: 8,
        stay: 18,
      },
      {
        name: ["Stanley Ma Hang Park", "赤柱马坑公园"],
        note: [
          "Find the pin southwest of Tin Hau Temple, about 160 m away on the map.",
          "在折页上找一找，位于天后古庙的西南侧，图上直线距离约160米。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "kyoto-classic-1",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Vermilion gates at Fushimi Inari", "伏见稻荷的朱红鸟居"],
    blurb: [
      "Enter under Fushimi Inari's two-storey gate and follow the path into the vermilion tunnels.",
      "穿过伏见稻荷的楼门，沿参道走进朱红鸟居的长廊。",
    ],
    coord: [135.773368, 34.967104],
    points: [
      [14.5, 44.684],
      [21.539, 43.522],
      [32.755, 41.914],
      [85.5, 58.086],
    ],
    plate: "assets/classics/kyoto.svg",
    stops: [
      {
        name: ["Tower Gate", "楼门"],
        note: [
          "Look west of Outer Hall of Worship, about 20 m away on the map.",
          "在折页上找一找，位于外拜殿的西侧，图上直线距离约20米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Outer Hall of Worship", "外拜殿"],
        note: [
          "Find the pin east of Tower Gate, about 20 m away on the map.",
          "在折页上找一找，位于楼门的东侧，图上直线距离约20米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Inner Hall of Worship", "内拜殿"],
        note: [
          "Look east of Outer Hall of Worship, about 30 m away on the map.",
          "在折页上找一找，位于外拜殿的东侧，图上直线距离约30米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Senbon Torii", "千本鸟居"],
        note: [
          "Find the pin east of Inner Hall of Worship, about 140 m away on the map.",
          "在折页上找一找，位于内拜殿的东侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "kyoto-classic-2",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Along the Philosopher's Path", "顺着哲学之道"],
    blurb: [
      "Follow the hillside canal from the Silver Pavilion past small temple gardens.",
      "从银阁寺附近沿山麓运河前行，途中寻访寺院小庭。",
    ],
    coord: [135.795645, 35.024196],
    points: [
      [42.449, 21.693],
      [57.551, 21.196],
      [52.856, 60.99],
      [43.741, 78.804],
    ],
    plate: "assets/classics/kyoto.svg",
    stops: [
      {
        name: ["Hakusasonso Garden", "白沙村庄庭园"],
        note: [
          "Look west of Ginkaku-ji, about 420 m away on the map.",
          "在折页上找一找，位于银阁寺的西侧，图上直线距离约420米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Ginkaku-ji", "银阁寺"],
        note: [
          "Find the pin east of Hakusasonso Garden, about 420 m away on the map.",
          "在折页上找一找，位于白沙村庄庭园的东侧，图上直线距离约420米。",
        ],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Honen-in Park", "法然院公园"],
        note: [
          "Look south of Ginkaku-ji, about 520 m away on the map.",
          "在折页上找一找，位于银阁寺的南侧，图上直线距离约520米。",
        ],
        walk: 10,
        stay: 18,
      },
      {
        name: ["Otoyo Shrine", "大丰神社"],
        note: [
          "Find the pin southwest of Honen-in Park, about 340 m away on the map.",
          "在折页上找一找，位于法然院公园的西南侧，图上直线距离约340米。",
        ],
        walk: 7,
        stay: 12,
      },
    ],
  },
  {
    id: "kyoto-classic-3",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The gardens below Kinkaku-ji", "金阁寺的镜湖与庭园"],
    blurb: [
      "Begin with painted screens, then compare the golden walls with their reflection in the pond.",
      "先看画家的作品，再到池畔比较金阁与水中倒影。",
    ],
    coord: [135.728362, 35.038653],
    points: [
      [42.774, 78.804],
      [57.226, 30.794],
      [52.736, 30.893],
      [56.649, 21.196],
    ],
    plate: "assets/classics/kyoto.svg",
    stops: [
      {
        name: ["Insho Domoto Museum", "堂本印象美术馆"],
        note: [
          "Look southwest of Kinkaku-ji, about 580 m away on the map.",
          "在折页上找一找，位于金阁寺的西南侧，图上直线距离约580米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Kinkaku-ji", "金阁寺"],
        note: [
          "Find the pin northeast of Insho Domoto Museum, about 580 m away on the map.",
          "在折页上找一找，位于堂本印象美术馆的东北侧，图上直线距离约580米。",
        ],
        walk: 11,
        stay: 18,
      },
      {
        name: ["Golden Pavilion", "金阁"],
        note: [
          "Look west of Kinkaku-ji, about 100 m away on the map.",
          "在折页上找一找，位于金阁寺的西侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Sekkatei Teahouse", "夕佳亭"],
        note: [
          "Find the pin northeast of Golden Pavilion, about 130 m away on the map.",
          "在折页上找一找，位于金阁的东北侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "kyoto-classic-4",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Inside the walls of Nijo Castle", "二条城的城门与御殿"],
    blurb: [
      "Look for the shift from formal gardens to defensive stone walls inside Nijo Castle.",
      "在二条城里观察精巧庭园如何转为高大的石垣。",
    ],
    coord: [135.748234, 35.014058],
    points: [
      [63.15, 78.804],
      [47.176, 55.253],
      [36.85, 75.637],
      [61.307, 21.196],
    ],
    plate: "assets/classics/kyoto.svg",
    stops: [
      {
        name: ["Ninomaru Garden", "二之丸庭园"],
        note: [
          "Look southeast of Honmaru Palace, about 150 m away on the map.",
          "在折页上找一找，位于本丸御殿的东南侧，图上直线距离约150米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Honmaru Palace", "本丸御殿"],
        note: [
          "Find the pin northwest of Ninomaru Garden, about 150 m away on the map.",
          "在折页上找一找，位于二之丸庭园的西北侧，图上直线距离约150米。",
        ],
        walk: 3,
        stay: 30,
      },
      {
        name: ["Castle Keep Foundation", "天守台"],
        note: [
          "Look southwest of Honmaru Palace, about 110 m away on the map.",
          "在折页上找一找，位于本丸御殿的西南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Seiryu-en Garden", "清流园"],
        note: [
          "Find the pin northeast of Castle Keep Foundation, about 270 m away on the map.",
          "在折页上找一找，位于天守台的东北侧，图上直线距离约270米。",
        ],
        walk: 5,
        stay: 18,
      },
    ],
  },
  {
    id: "kyoto-classic-5",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Sake alleys of Fushimi", "伏见酒乡与运河"],
    blurb: [
      "Trace Fushimi's brewing quarter between sake museums and the lanes near the canal.",
      "穿过伏见酒乡的博物馆与酒藏，寻访运河旁的旧巷。",
    ],
    coord: [135.760461, 34.930245],
    points: [
      [45.993, 24.333],
      [46.045, 21.196],
      [60.131, 78.804],
      [39.869, 40.683],
    ],
    plate: "assets/classics/kyoto.svg",
    stops: [
      {
        name: ["Kizakura Memorial Hall", "黄樱纪念馆"],
        note: [
          "Look south of Kappa Museum, about 10 m away on the map.",
          "在折页上找一找，位于河童资料馆的南侧，图上直线距离约10米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Kappa Museum", "河童资料馆"],
        note: [
          "Find the pin north of Kizakura Memorial Hall, about 10 m away on the map.",
          "在折页上找一找，位于黄樱纪念馆的北侧，图上直线距离约10米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Gekkeikan Okura Sake Museum", "月桂冠大仓纪念馆"],
        note: [
          "Look southeast of Kappa Museum, about 260 m away on the map.",
          "在折页上找一找，位于河童资料馆的东南侧，图上直线距离约260米。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Ryoma Monument", "坂本龙马纪念碑"],
        note: [
          "Find the pin northwest of Gekkeikan Okura Sake Museum, about 240 m away on the map.",
          "在折页上找一找，位于月桂冠大仓纪念馆的西北侧，图上直线距离约240米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "kyoto-classic-6",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Pagodas and markets around To-ji", "东寺的塔影与市集"],
    blurb: [
      "Approach the pagoda through To-ji's treasure galleries, lecture hall and main hall.",
      "从东寺宝物馆穿过讲堂和金堂，一步步走向五重塔。",
    ],
    coord: [135.747904, 34.980511],
    points: [
      [45.481, 21.196],
      [50.699, 50.426],
      [49.171, 66.642],
      [54.519, 78.804],
    ],
    plate: "assets/classics/kyoto.svg",
    stops: [
      {
        name: ["To-ji Treasure Museum", "东寺宝物馆"],
        note: [
          "Look north of Lecture Hall, about 170 m away on the map.",
          "在折页上找一找，位于讲堂的北侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Lecture Hall", "讲堂"],
        note: [
          "Find the pin south of To-ji Treasure Museum, about 170 m away on the map.",
          "在折页上找一找，位于东寺宝物馆的南侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Golden Hall", "金堂"],
        note: [
          "Look south of Lecture Hall, about 90 m away on the map.",
          "在折页上找一找，位于讲堂的南侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["To-ji Five-Story Pagoda", "东寺五重塔"],
        note: [
          "Find the pin southeast of Golden Hall, about 90 m away on the map.",
          "在折页上找一找，位于金堂的东南侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "tokyo-classic-1",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Lantern gates of Asakusa", "浅草寺的灯笼与山门"],
    blurb: [
      "Follow the procession of gates from the great lantern at Kaminarimon to Senso-ji.",
      "从雷门的大灯笼起步，穿过仲见世与宝藏门到浅草寺。",
    ],
    coord: [139.7966, 35.712775],
    points: [
      [50.525, 78.804],
      [49.475, 57.728],
      [49.475, 35.247],
      [50.525, 21.196],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Kaminarimon Gate", "雷门"],
        note: [
          "Look south of Nakamise Shopping Street, about 170 m away on the map.",
          "在折页上找一找，位于仲见世商业街的南侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Nakamise Shopping Street", "仲见世商业街"],
        note: [
          "Find the pin north of Kaminarimon Gate, about 170 m away on the map.",
          "在折页上找一找，位于雷门的北侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Hozomon Gate", "宝藏门"],
        note: [
          "Look north of Nakamise Shopping Street, about 180 m away on the map.",
          "在折页上找一找，位于仲见世商业街的北侧，图上直线距离约180米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Senso-ji Main Hall", "浅草寺本堂"],
        note: [
          "Find the pin north of Hozomon Gate, about 110 m away on the map.",
          "在折页上找一找，位于宝藏门的北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "tokyo-classic-2",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["From Harajuku to the Meiji forest", "从原宿到明治神宫森林"],
    blurb: [
      "Leave Harajuku's print galleries for the woods behind the Meiji Shrine museum.",
      "从原宿的浮世绘馆出发，越过神宫桥走进树林。",
    ],
    coord: [139.702371, 35.671017],
    points: [
      [66.585, 78.804],
      [49.726, 73.199],
      [48.098, 25.608],
      [33.415, 21.196],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Ota Memorial Museum of Art", "太田纪念美术馆"],
        note: [
          "Look east of Jingu Bridge, about 230 m away on the map.",
          "在折页上找一找，位于神宫桥的东侧，图上直线距离约230米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Jingu Bridge", "神宫桥"],
        note: [
          "Find the pin west of Ota Memorial Museum of Art, about 230 m away on the map.",
          "在折页上找一找，位于太田纪念美术馆的西侧，图上直线距离约230米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Meiji Shrine Museum", "明治神宫博物馆"],
        note: [
          "Look north of Jingu Bridge, about 290 m away on the map.",
          "在折页上找一找，位于神宫桥的北侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 30,
      },
      {
        name: ["Meiji Shrine Inner Garden", "神宫御苑"],
        note: [
          "Find the pin west of Meiji Shrine Museum, about 200 m away on the map.",
          "在折页上找一找，位于明治神宫博物馆的西侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "tokyo-classic-3",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Shibuya's scramble and backstreets", "涩谷的路口与巷陌"],
    blurb: [
      "Start with a mural above the station, then descend into the celebrated crossing.",
      "先看车站上方的壁画，再走到八公像与涩谷十字路口。",
    ],
    coord: [139.700005, 35.659283],
    points: [
      [64.525, 78.804],
      [71.059, 61.848],
      [70.468, 38.731],
      [28.941, 21.196],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Myth of Tomorrow", "明日神话壁画"],
        note: [
          "Look southwest of Hachiko Memorial Statue, about 50 m away on the map.",
          "在折页上找一找，位于忠犬八公像的西南侧，图上直线距离约50米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hachiko Memorial Statue", "忠犬八公像"],
        note: [
          "Find the pin northeast of Myth of Tomorrow, about 50 m away on the map.",
          "在折页上找一找，位于明日神话壁画的东北侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Shibuya Scramble Crossing", "涩谷十字路口"],
        note: [
          "Look north of Hachiko Memorial Statue, about 50 m away on the map.",
          "在折页上找一找，位于忠犬八公像的北侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Love Letter Alley Site", "恋文横丁遗址"],
        note: [
          "Find the pin west of Shibuya Scramble Crossing, about 190 m away on the map.",
          "在折页上找一找，位于涩谷十字路口的西侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "tokyo-classic-4",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Under the tower at Zojo-ji", "增上寺与东京塔"],
    blurb: [
      "Watch Tokyo Tower appear and disappear between the gates of Zojo-ji.",
      "穿行增上寺的山门与殿堂，看东京塔从屋脊后时隐时现。",
    ],
    coord: [139.748075, 35.657425],
    points: [
      [60.766, 78.804],
      [68.219, 41.137],
      [54.969, 47.785],
      [31.781, 21.196],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Shiba Park", "芝公园"],
        note: [
          "Look southwest of Sangedatsumon Gate, about 210 m away on the map.",
          "在折页上找一找，位于三解脱门的西南侧，图上直线距离约210米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Sangedatsumon Gate", "三解脱门"],
        note: [
          "Find the pin northeast of Shiba Park, about 210 m away on the map.",
          "在折页上找一找，位于芝公园的东北侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Zojo-ji Main Hall", "增上寺大殿"],
        note: [
          "Look west of Sangedatsumon Gate, about 150 m away on the map.",
          "在折页上找一找，位于三解脱门的西侧，图上直线距离约150米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Tokyo Tower", "东京塔"],
        note: [
          "Find the pin northwest of Zojo-ji Main Hall, about 290 m away on the map.",
          "在折页上找一找，位于增上寺大殿的西北侧，图上直线距离约290米。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "tokyo-classic-5",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The gardens of old Edo Castle", "江户城的城门与东御苑"],
    blurb: [
      "Walk the former castle grounds from the inner gardens to the stone keep foundation.",
      "从二之丸庭园走到天守台，读出旧江户城的轮廓。",
    ],
    coord: [139.756933, 35.687681],
    points: [
      [75.428, 78.804],
      [74.756, 49.894],
      [36.967, 21.196],
      [24.572, 24.394],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Sannomaru Shozokan", "三之丸尚藏馆"],
        note: [
          "Look south of Ninomaru garden, about 110 m away on the map.",
          "在折页上找一找，位于二之丸庭园的南侧，图上直线距离约110米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Ninomaru garden", "二之丸庭园"],
        note: [
          "Find the pin north of Sannomaru Shozokan, about 110 m away on the map.",
          "在折页上找一找，位于三之丸尚藏馆的北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Tokagakudo Concert Hall", "桃华乐堂"],
        note: [
          "Look west of Ninomaru garden, about 320 m away on the map.",
          "在折页上找一找，位于二之丸庭园的西侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Edo Castle Keep Foundation", "江户城天守台"],
        note: [
          "Find the pin west of Tokagakudo Concert Hall, about 100 m away on the map.",
          "在折页上找一找，位于桃华乐堂的西侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "tokyo-classic-6",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Tsukiji market to the river", "筑地场外市场到隅田川"],
    blurb: [
      "Follow the market streets toward the bridge and the open edge of the Sumida River.",
      "从筑地市场小巷走向胜哄桥，在隅田川边展开视野。",
    ],
    coord: [139.771831, 35.664741],
    points: [
      [42.99, 39.651],
      [28.026, 21.196],
      [62.882, 78.804],
      [71.974, 62.407],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Tsukiji Outer Market", "筑地场外市场"],
        note: [
          "Look southeast of Tsukiji Local Museum, about 250 m away on the map.",
          "在折页上找一找，位于筑地纪念馆的东南侧，图上直线距离约250米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Tsukiji Local Museum", "筑地纪念馆"],
        note: [
          "Find the pin northwest of Tsukiji Outer Market, about 250 m away on the map.",
          "在折页上找一找，位于筑地场外市场的西北侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Kachidoki Bridge Museum", "胜哄桥资料馆"],
        note: [
          "Look southeast of Tsukiji Local Museum, about 630 m away on the map.",
          "在折页上找一找，位于筑地纪念馆的东南侧，图上直线距离约630米。",
        ],
        walk: 12,
        stay: 30,
      },
      {
        name: ["Hatoba Park", "波除河岸公园"],
        note: [
          "Find the pin northeast of Kachidoki Bridge Museum, about 170 m away on the map.",
          "在折页上找一找，位于胜哄桥资料馆的东北侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 18,
      },
    ],
  },
  {
    id: "tokyo-classic-7",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Yanaka's temple town", "谷中的寺町小路"],
    blurb: [
      "Leave the shopping lane for a sculptor's house and the quiet gardens of Yanaka.",
      "从谷中银座走向雕塑家的旧宅，转入寺町的安静庭园。",
    ],
    coord: [139.76691, 35.726907],
    points: [
      [47.319, 21.196],
      [71.952, 56.13],
      [38.397, 78.804],
      [28.048, 54.829],
    ],
    plate: "assets/classics/tokyo.svg",
    stops: [
      {
        name: ["Yanaka Ginza", "谷中银座"],
        note: [
          "Look northwest of Asakura Museum of Sculpture, about 170 m away on the map.",
          "在折页上找一找，位于朝仓雕塑馆的西北侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Asakura Museum of Sculpture", "朝仓雕塑馆"],
        note: [
          "Find the pin southeast of Yanaka Ginza, about 170 m away on the map.",
          "在折页上找一找，位于谷中银座的东南侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 30,
      },
      {
        name: ["Okakura Tenshin Memorial Park", "冈仓天心纪念公园"],
        note: [
          "Look west of Asakura Museum of Sculpture, about 200 m away on the map.",
          "在折页上找一找，位于朝仓雕塑馆的西侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Sōrin-ji Temple", "宗林寺"],
        note: [
          "Find the pin northwest of Okakura Tenshin Memorial Park, about 90 m away on the map.",
          "在折页上找一找，位于冈仓天心纪念公园的西北侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "osaka-classic-1",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Nakanoshima between two rivers", "两河之间的中之岛"],
    blurb: [
      "Cross the island of Nakanoshima from the city hall to the outdoor riverside stage.",
      "从市役所横穿中之岛，经过图书馆和公会堂走向水上剧场。",
    ],
    coord: [135.503751, 34.69322],
    points: [
      [18.007, 21.196],
      [35.589, 58.042],
      [81.993, 69.507],
      [71.573, 78.804],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Osaka City Hall", "大阪市役所"],
        note: [
          "Look northwest of Nakanoshima Library, about 100 m away on the map.",
          "在折页上找一找，位于中之岛图书馆的西北侧，图上直线距离约100米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Nakanoshima Library", "中之岛图书馆"],
        note: [
          "Find the pin southeast of Osaka City Hall, about 100 m away on the map.",
          "在折页上找一找，位于大阪市役所的东南侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Central Public Hall Square", "中央公会堂前广场"],
        note: [
          "Look east of Nakanoshima Library, about 200 m away on the map.",
          "在折页上找一找，位于中之岛图书馆的东侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Riverside Stage", "水上剧场"],
        note: [
          "Find the pin west of Central Public Hall Square, about 50 m away on the map.",
          "在折页上找一找，位于中央公会堂前广场的西侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "osaka-classic-2",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Merchants' houses of Kitahama", "北滨商人的旧宅"],
    blurb: [
      "Follow the merchants' quarter through medicine, printing and an old academy.",
      "在商人街区里沿着药业、印刷与适塾的旧址前行。",
    ],
    coord: [135.508902, 34.688194],
    points: [
      [31.113, 43.769],
      [37.707, 21.196],
      [68.887, 78.804],
      [50.309, 56.896],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Dosho-machi Medicine Museum", "道修町药品资料馆"],
        note: [
          "Look southwest of Tekijuku Academy, about 210 m away on the map.",
          "在折页上找一找，位于适塾的西南侧，图上直线距离约210米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Tekijuku Academy", "适塾"],
        note: [
          "Find the pin northeast of Dosho-machi Medicine Museum, about 210 m away on the map.",
          "在折页上找一找，位于道修町药品资料馆的东北侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Osaka Letterpress Site", "大阪活版印刷所遗址"],
        note: [
          "Look southeast of Tekijuku Academy, about 680 m away on the map.",
          "在折页上找一找，位于适塾的东南侧，图上直线距离约680米。",
        ],
        walk: 14,
        stay: 12,
      },
      {
        name: ["Higashiyokobori Greenway", "东横堀绿道"],
        note: [
          "Find the pin northwest of Osaka Letterpress Site, about 350 m away on the map.",
          "在折页上找一找，位于大阪活版印刷所遗址的西北侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 18,
      },
    ],
  },
  {
    id: "osaka-classic-3",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Kitchen knives and Kuromon stalls", "黑门市场与道具屋筋"],
    blurb: [
      "Walk from Kuromon's food stalls to the knife shops, theatres and woodblock prints.",
      "从黑门市场的食摊，走向厨具街、剧场与浮世绘馆。",
    ],
    coord: [135.504161, 34.666151],
    points: [
      [67.527, 53.767],
      [43.309, 70.446],
      [43.287, 78.804],
      [32.473, 21.196],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Kuromon Ichiba Market", "黑门市场"],
        note: [
          "Look east of Doguyasuji Kitchenware Street, about 320 m away on the map.",
          "在折页上找一找，位于千日前道具屋筋的东侧，图上直线距离约320米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Doguyasuji Kitchenware Street", "千日前道具屋筋"],
        note: [
          "Find the pin west of Kuromon Ichiba Market, about 320 m away on the map.",
          "在折页上找一找，位于黑门市场的西侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Namba Grand Kagetsu", "难波大花月剧场"],
        note: [
          "Look south of Doguyasuji Kitchenware Street, about 50 m away on the map.",
          "在折页上找一找，位于千日前道具屋筋的南侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Kamigata Ukiyo-e Museum", "上方浮世绘馆"],
        note: [
          "Find the pin north of Namba Grand Kagetsu, about 360 m away on the map.",
          "在折页上找一找，位于难波大花月剧场的北侧，图上直线距离约360米。",
        ],
        walk: 7,
        stay: 30,
      },
    ],
  },
  {
    id: "osaka-classic-4",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Shitenno-ji from gate to pagoda", "四天王寺的门与塔"],
    blurb: [
      "Approach the temple through its central gate and look up along the pagoda's five roofs.",
      "走过四天王寺中门，仰头数一数五重塔层层叠起的屋顶。",
    ],
    coord: [135.515458, 34.654041],
    points: [
      [23.923, 78.804],
      [76.077, 21.196],
      [72.955, 38.362],
      [75.057, 21.696],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Isshinji Theater Kura", "一心寺剧场"],
        note: [
          "Look southwest of Shitennō-ji Temple, about 510 m away on the map.",
          "在折页上找一找，位于四天王寺的西南侧，图上直线距离约510米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Shitennō-ji Temple", "四天王寺"],
        note: [
          "Find the pin northeast of Isshinji Theater Kura, about 510 m away on the map.",
          "在折页上找一找，位于一心寺剧场的东北侧，图上直线距离约510米。",
        ],
        walk: 10,
        stay: 18,
      },
      {
        name: ["Shitenno-ji Central Gate", "四天王寺中门"],
        note: [
          "Look south of Shitennō-ji Temple, about 70 m away on the map.",
          "在折页上找一找，位于四天王寺的南侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Shitenno-ji Five-Story Pagoda", "四天王寺五重塔"],
        note: [
          "Find the pin north of Shitenno-ji Central Gate, about 70 m away on the map.",
          "在折页上找一找，位于四天王寺中门的北侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "osaka-classic-5",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The arched bridge of Sumiyoshi", "住吉大社的太鼓桥"],
    blurb: [
      "Cross the steep red bridge and leave the main shrine for the quieter Asazawa grounds.",
      "越过红色反桥进入住吉大社，再走向较静的浅泽社。",
    ],
    coord: [135.491999, 34.612066],
    points: [
      [20.709, 46.889],
      [56.623, 32.304],
      [66.245, 21.196],
      [79.291, 78.804],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Sumiyoshi Park", "住吉公园"],
        note: [
          "Look west of Sorihashi Bridge, about 350 m away on the map.",
          "在折页上找一找，位于反桥的西侧，图上直线距离约350米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Sorihashi Bridge", "反桥"],
        note: [
          "Find the pin east of Sumiyoshi Park, about 350 m away on the map.",
          "在折页上找一找，位于住吉公园的东侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Sumiyoshi Taisha", "住吉大社"],
        note: [
          "Look northeast of Sorihashi Bridge, about 100 m away on the map.",
          "在折页上找一找，位于反桥的东北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Asazawa Shrine", "浅泽社"],
        note: [
          "Find the pin southeast of Sumiyoshi Taisha, about 280 m away on the map.",
          "在折页上找一找，位于住吉大社的东南侧，图上直线距离约280米。",
        ],
        walk: 6,
        stay: 18,
      },
    ],
  },
  {
    id: "osaka-classic-6",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Along the Tempozan waterfront", "天保山的港湾"],
    blurb: [
      "Follow the harbour from a small summit to a great wheel and the aquarium.",
      "从天保山公园沿港湾步行，串起摩天轮与海游馆。",
    ],
    coord: [135.430614, 34.655834],
    points: [
      [63.713, 21.196],
      [51.392, 46.031],
      [43.73, 66.358],
      [36.287, 78.804],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Tenpozan Park", "天保山公园"],
        note: [
          "Look northeast of Tempozan Ferris Wheel, about 210 m away on the map.",
          "在折页上找一找，位于天保山摩天轮的东北侧，图上直线距离约210米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Tempozan Ferris Wheel", "天保山摩天轮"],
        note: [
          "Find the pin southwest of Tenpozan Park, about 210 m away on the map.",
          "在折页上找一找，位于天保山公园的西南侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Tempozan Harbor Village", "天保山港湾村"],
        note: [
          "Look southwest of Tempozan Ferris Wheel, about 150 m away on the map.",
          "在折页上找一找，位于天保山摩天轮的西南侧，图上直线距离约150米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Osaka Aquarium Kaiyukan", "海游馆"],
        note: [
          "Find the pin southwest of Tempozan Harbor Village, about 120 m away on the map.",
          "在折页上找一找，位于天保山港湾村的西南侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "osaka-classic-7",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Umeda's towers and tracks", "梅田的高楼与铁轨"],
    blurb: [
      "Use the gardens above the station to get your bearings before heading for the twin towers.",
      "先从车站上的庭园辨认方向，再走向梅田的双塔。",
    ],
    coord: [135.494595, 34.705126],
    points: [
      [79.237, 21.196],
      [66.224, 78.804],
      [41.102, 37.711],
      [20.763, 41.146],
    ],
    plate: "assets/classics/osaka.svg",
    stops: [
      {
        name: ["Hankyu Brick Museum", "阪急砖瓦馆"],
        note: [
          "Look northeast of Tenku-no-noen Farm, about 350 m away on the map.",
          "在折页上找一找，位于天空农园的东北侧，图上直线距离约350米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Tenku-no-noen Farm", "天空农园"],
        note: [
          "Find the pin southwest of Hankyu Brick Museum, about 350 m away on the map.",
          "在折页上找一找，位于阪急砖瓦馆的西南侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Umekita North Park", "梅北北公园"],
        note: [
          "Look northwest of Tenku-no-noen Farm, about 370 m away on the map.",
          "在折页上找一找，位于天空农园的西北侧，图上直线距离约370米。",
        ],
        walk: 7,
        stay: 18,
      },
      {
        name: ["Umeda Sky Building", "梅田蓝天大厦"],
        note: [
          "Find the pin west of Umekita North Park, about 240 m away on the map.",
          "在折页上找一找，位于梅北北公园的西侧，图上直线距离约240米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "nara-classic-1",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Lanterns of Kasuga Taisha", "春日大社的灯笼参道"],
    blurb: [
      "Follow the stone lanterns past the treasury to the shrines below the forest.",
      "沿石灯笼经过国宝殿，走向春日树林下的神社。",
    ],
    coord: [135.840297, 34.679084],
    points: [
      [49.936, 21.196],
      [67.245, 24.897],
      [66.732, 30.726],
      [32.755, 78.804],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Kasuga Festival Resting Shrine", "春日若宫御旅所"],
        note: [
          "Look west of Kasuga Taisha Museum, about 730 m away on the map.",
          "在折页上找一找，位于春日大社国宝殿的西侧，图上直线距离约730米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Kasuga Taisha Museum", "春日大社国宝殿"],
        note: [
          "Find the pin east of Kasuga Festival Resting Shrine, about 730 m away on the map.",
          "在折页上找一找，位于春日若宫御旅所的东侧，图上直线距离约730米。",
        ],
        walk: 14,
        stay: 30,
      },
      {
        name: ["Kasuga Taisha", "春日大社"],
        note: [
          "Look south of Kasuga Taisha Museum, about 110 m away on the map.",
          "在折页上找一找，位于春日大社国宝殿的南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Kasuga Wakamiya Shrine", "春日若宫神社"],
        note: [
          "Find the pin southwest of Kasuga Taisha, about 1,710 m away on the map.",
          "在折页上找一找，位于春日大社的西南侧，图上直线距离约1710米。",
        ],
        walk: 34,
        stay: 18,
      },
    ],
  },
  {
    id: "nara-classic-2",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The balcony of Nigatsu-do", "二月堂的舞台"],
    blurb: [
      "Start by the Great Buddha Hall and climb toward the broad balcony above Nara.",
      "从大佛殿旁出发，沿钟楼与法华堂拾级登上二月堂。",
    ],
    coord: [135.843625, 34.68875],
    points: [
      [15.5, 45.199],
      [39.105, 78.804],
      [77.237, 64.402],
      [84.5, 21.196],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Great Buddha Hall", "大佛殿"],
        note: [
          "Look northwest of Todai-ji Bell Tower, about 140 m away on the map.",
          "在折页上找一找，位于东大寺钟楼的西北侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Todai-ji Bell Tower", "东大寺钟楼"],
        note: [
          "Find the pin southeast of Great Buddha Hall, about 140 m away on the map.",
          "在折页上找一找，位于大佛殿的东南侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Hokke-do Hall", "法华堂"],
        note: [
          "Look east of Todai-ji Bell Tower, about 190 m away on the map.",
          "在折页上找一找，位于东大寺钟楼的东侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Nigatsu-do Balcony", "二月堂舞台"],
        note: [
          "Find the pin north of Hokke-do Hall, about 110 m away on the map.",
          "在折页上找一找，位于法华堂的北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "nara-classic-3",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The water gardens of Isuien", "依水园的池泉"],
    blurb: [
      "Visit the neighbouring gardens of Yoshikien and Isuien on either side of the museums.",
      "在美术馆之间穿行，比较吉城园和依水园的水景。",
    ],
    coord: [135.835256, 34.685479],
    points: [
      [14.5, 55.467],
      [80.056, 59.623],
      [79.514, 40.377],
      [85.5, 52.211],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Murata Art Gallery", "村田美术"],
        note: [
          "Look west of Yoshikien Garden, about 770 m away on the map.",
          "在折页上找一找，位于吉城园的西侧，图上直线距离约770米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Yoshikien Garden", "吉城园"],
        note: [
          "Find the pin east of Murata Art Gallery, about 770 m away on the map.",
          "在折页上找一找，位于村田美术的东侧，图上直线距离约770米。",
        ],
        walk: 15,
        stay: 18,
      },
      {
        name: ["Neiraku Museum", "宁乐美术馆"],
        note: [
          "Look north of Yoshikien Garden, about 100 m away on the map.",
          "在折页上找一找，位于吉城园的北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Isuien Garden", "依水园"],
        note: [
          "Find the pin southeast of Neiraku Museum, about 100 m away on the map.",
          "在折页上找一找，位于宁乐美术馆的东南侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "nara-classic-4",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["From Ukimido across Sagi Pond", "浮见堂与鹭池"],
    blurb: [
      "Follow the water and grass to the small pavilion that appears to float on Sagi Pond.",
      "沿水塘与草地前行，看浮见堂的倒影落在鹭池中。",
    ],
    coord: [135.838475, 34.679925],
    points: [
      [14.5, 78.154],
      [78.4, 21.846],
      [85.5, 35.923],
      [69.525, 40.615],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Araike Pond", "荒池"],
        note: [
          "Look west of Asajigahara, about 360 m away on the map.",
          "在折页上找一找，位于浅茅原的西侧，图上直线距离约360米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Asajigahara", "浅茅原"],
        note: [
          "Find the pin east of Araike Pond, about 360 m away on the map.",
          "在折页上找一找，位于荒池的东侧，图上直线距离约360米。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Sagi Pond", "鹭池"],
        note: [
          "Look southeast of Asajigahara, about 50 m away on the map.",
          "在折页上找一找，位于浅茅原的东南侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Ukimido Pavilion", "浮见堂"],
        note: [
          "Find the pin west of Sagi Pond, about 80 m away on the map.",
          "在折页上找一找，位于鹭池的西侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "nara-classic-5",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Kofuku-ji and Sarusawa Pond", "兴福寺与猿泽池"],
    blurb: [
      "Climb from Sarusawa Pond into the layered halls of the Kofuku-ji precinct.",
      "从猿泽池畔登阶，走进兴福寺层层展开的殿堂。",
    ],
    coord: [135.832, 34.68295],
    points: [
      [41.581, 78.804],
      [40.59, 47.382],
      [52.476, 26.433],
      [59.41, 21.196],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Sarusawa Pond", "猿泽池"],
        note: [
          "Look south of Southern Octagonal Hall, about 130 m away on the map.",
          "在折页上找一找，位于南圆堂的南侧，图上直线距离约130米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Southern Octagonal Hall", "南圆堂"],
        note: [
          "Find the pin north of Sarusawa Pond, about 130 m away on the map.",
          "在折页上找一找，位于猿泽池的北侧，图上直线距离约130米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Central Golden Hall", "中金堂"],
        note: [
          "Look northeast of Southern Octagonal Hall, about 140 m away on the map.",
          "在折页上找一找，位于南圆堂的东北侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Kofuku-ji National Treasure Hall", "兴福寺国宝馆"],
        note: [
          "Find the pin east of Central Golden Hall, about 70 m away on the map.",
          "在折页上找一找，位于中金堂的东侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "nara-classic-6",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Yakushi-ji and Toshodai-ji", "药师寺到唐招提寺"],
    blurb: [
      "Walk north from Yakushi-ji's pagoda and golden hall toward Toshodai-ji.",
      "从药师寺东塔和金堂出发，一路向北走到唐招提寺。",
    ],
    coord: [135.784996, 34.671919],
    points: [
      [46.717, 78.804],
      [45.591, 75.082],
      [54.409, 23.429],
      [50.241, 21.196],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Yakushi-ji East Pagoda", "药师寺东塔"],
        note: [
          "Look southeast of Yakushi-ji Golden Hall, about 70 m away on the map.",
          "在折页上找一找，位于药师寺金堂的东南侧，图上直线距离约70米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Yakushi-ji Golden Hall", "药师寺金堂"],
        note: [
          "Find the pin northwest of Yakushi-ji East Pagoda, about 70 m away on the map.",
          "在折页上找一找，位于药师寺东塔的西北侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Mizukagami Tenjinsha", "水镜天神社"],
        note: [
          "Look north of Yakushi-ji Golden Hall, about 820 m away on the map.",
          "在折页上找一找，位于药师寺金堂的北侧，图上直线距离约820米。",
        ],
        walk: 16,
        stay: 18,
      },
      {
        name: ["Toshodai-ji Temple", "唐招提寺"],
        note: [
          "Find the pin west of Mizukagami Tenjinsha, about 140 m away on the map.",
          "在折页上找一找，位于水镜天神社的西侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
    ],
  },
  {
    id: "nara-classic-7",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The palace plain of Heijo-kyo", "平城宫迹的宫门"],
    blurb: [
      "Read the old capital from its red southern gate to the reconstructed palace hall.",
      "从朱雀门走向复原的大极殿，看平城京的轴线。",
    ],
    coord: [135.795121, 34.690723],
    points: [
      [30.146, 33.558],
      [44.723, 78.804],
      [44.589, 21.196],
      [69.854, 56.794],
    ],
    plate: "assets/classics/nara.svg",
    stops: [
      {
        name: ["Heijō History Museum", "平城宫迹历史馆"],
        note: [
          "Look northwest of Suzakumon Gate, about 750 m away on the map.",
          "在折页上找一找，位于朱雀门的西北侧，图上直线距离约750米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Suzakumon Gate", "朱雀门"],
        note: [
          "Find the pin southeast of Heijō History Museum, about 750 m away on the map.",
          "在折页上找一找，位于平城宫迹历史馆的东南侧，图上直线距离约750米。",
        ],
        walk: 15,
        stay: 12,
      },
      {
        name: ["First Daigokuden Hall", "第一次大极殿"],
        note: [
          "Look north of Suzakumon Gate, about 780 m away on the map.",
          "在折页上找一找，位于朱雀门的北侧，图上直线距离约780米。",
        ],
        walk: 15,
        stay: 12,
      },
      {
        name: ["East Palace Garden", "东院庭园"],
        note: [
          "Find the pin southeast of First Daigokuden Hall, about 890 m away on the map.",
          "在折页上找一找，位于第一次大极殿的东南侧，图上直线距离约890米。",
        ],
        walk: 17,
        stay: 18,
      },
    ],
  },
  {
    id: "hiroshima-classic-1",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["From the Dome to Peace Park", "从原爆圆顶馆到和平公园"],
    blurb: [
      "Cross from the surviving riverside dome to the children's monument, cenotaph and museum.",
      "从河畔的圆顶馆走向原爆之子像、纪念碑与资料馆。",
    ],
    coord: [132.452863, 34.393509],
    points: [
      [53.007, 21.196],
      [48.382, 40.841],
      [47.54, 58.642],
      [46.993, 78.804],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Atomic Bomb Dome", "原爆圆顶馆"],
        note: [
          "Look from across the river at the exposed metal dome and the broken outline of the brick walls.",
          "在河对岸看裸露的金属穹顶与断裂的砖墙轮廓，留出安静观看的时间。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Children's Peace Monument", "原爆之子像"],
        note: [
          "Look up at the figure holding a crane, then notice the many folded paper cranes in the cases nearby.",
          "抬头看举起纸鹤的孩子，再看看旁边展柜里来自各地的一串串折纸鹤。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Memorial Cenotaph", "原爆死难者纪念碑"],
        note: [
          "Stand on the central axis; the arch frames the flame and the dome beyond it across the water.",
          "站在中轴线上，从拱形碑身望过去，看和平之火与远处河对岸的圆顶如何排在一线。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Peace Memorial Museum", "广岛和平纪念资料馆"],
        note: [
          "Choose one personal object and read its owner’s story before moving to the next display.",
          "在资料馆选一件个人遗物，先读完主人的故事，再走向下一件展品。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "hiroshima-classic-2",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Across Hiroshima Castle's moat", "广岛城的护城河"],
    blurb: [
      "Walk from the art museum across the castle grounds to the shrine and keep.",
      "从美术馆进入广岛城，沿护城河寻访神社与天守阁。",
    ],
    coord: [132.458604, 34.400536],
    points: [
      [46.209, 78.804],
      [44.913, 51.707],
      [50.933, 38.33],
      [55.087, 21.196],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Hiroshima Museum of Art", "广岛美术馆"],
        note: [
          "Compare one landscape painting with the museum garden outside its central gallery building.",
          "看完一幅风景画后走到中央展馆旁，再用同样的目光看庭园里的远近层次。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Sannomaru", "三之丸"],
        note: [
          "Follow the moat edge and notice how the gates and walls turn a straight approach into a bend.",
          "沿三之丸护城河边走，观察城门和城墙怎样让原本直行的进路拐一个弯。",
        ],
        walk: 4,
        stay: 30,
      },
      {
        name: ["Hiroshima Gokoku Shrine", "广岛护国神社"],
        note: [
          "Look for the carp statues by the shrine, then compare their arched bodies and carved scales.",
          "在护国神社找鲤鱼像，比较昂起的鱼身与一片片鱼鳞的刻纹。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Hiroshima Castle", "广岛城"],
        note: [
          "View the keep from the moat: pale wall panels, dark timber and the reflection make three layers.",
          "从护城河边看天守阁，把浅色墙面、深色木板和水里的倒影分成三层来看。",
        ],
        walk: 3,
        stay: 30,
      },
    ],
  },
  {
    id: "hiroshima-classic-3",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Islands in Shukkei-en Garden", "缩景园的湖心岛"],
    blurb: [
      "Trace the miniature landscape around the pond, its arching bridge and bamboo grove.",
      "环绕缩景园的池塘，经过拱起的跨虹桥与竹林。",
    ],
    coord: [132.467456, 34.399958],
    points: [
      [14.5, 53.734],
      [53.214, 25.482],
      [60.577, 74.518],
      [85.5, 64.973],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Hiroshima Prefectural Art Museum", "广岛县立美术馆"],
        note: [
          "Look from the museum windows into the grounds of Shukkei-en and match the view outside your frame.",
          "从美术馆窗边望入缩景园，再到园中找一找刚才被窗框截取的那部分景色。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Shukkei-en", "缩景园"],
        note: [
          "Follow the path around the pond and watch small islands drift behind one another as you walk.",
          "绕池慢走，看水上的小岛怎样随着脚步互相遮挡、再慢慢分开。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Koko-kyo Bridge", "跨虹桥"],
        note: [
          "Find a spot beside the pond where the high stone arch of Koko-kyo meets its own reflection.",
          "沿池找一个角度，让跨虹桥高高的石拱和水中倒影在一起闭合。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Bamboo Grove", "竹林"],
        note: [
          "Look up through the bamboo canopy and compare its thin upright stems with the garden’s pines.",
          "从竹林中向上看，再比较细直的竹竿与园内松树曲折的枝条。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "hiroshima-classic-4",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Art above Hijiyama Park", "比治山的山上美术馆"],
    blurb: [
      "Climb Hijiyama for sculpture among the trees and a library devoted to manga.",
      "登上比治山，在林间寻找雕塑，最后走进漫画图书馆。",
    ],
    coord: [132.472844, 34.386547],
    points: [
      [39.434, 38.537],
      [47.452, 78.804],
      [47.099, 34.929],
      [60.566, 21.196],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Tamon-in Temple", "多闻院"],
        note: [
          "Look northwest of Hijiyama Park, about 250 m away on the map.",
          "在折页上找一找，位于比治山公园的西北侧，图上直线距离约250米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Hijiyama Park", "比治山公园"],
        note: [
          "Find the pin southeast of Tamon-in Temple, about 250 m away on the map.",
          "在折页上找一找，位于多闻院的东南侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Henry Moore's Arch", "亨利·摩尔的拱门"],
        note: [
          "Look north of Hijiyama Park, about 250 m away on the map.",
          "在折页上找一找，位于比治山公园的北侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Hiroshima City Manga Library", "广岛市漫画图书馆"],
        note: [
          "Find the pin northeast of Henry Moore's Arch, about 190 m away on the map.",
          "在折页上找一找，位于亨利·摩尔的拱门的东北侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "hiroshima-classic-5",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Hondori to the okonomi stalls", "从本通到御好烧街"],
    blurb: [
      "Follow the shopping lanes from Rai Sanyo's memorial toward the grills of Okonomimura.",
      "从赖山阳史迹馆穿过商店街，走向御好村的铁板香气。",
    ],
    coord: [132.459924, 34.391776],
    points: [
      [23.367, 70.216],
      [50.672, 21.196],
      [57.235, 78.804],
      [76.633, 67.22],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Rai Sanyo Shiseki Museum", "赖山阳史迹资料馆"],
        note: [
          "Look southwest of Hondori Forest Theater, about 300 m away on the map.",
          "在折页上找一找，位于本通森林剧场的西南侧，图上直线距离约300米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Hondori Forest Theater", "本通森林剧场"],
        note: [
          "Find the pin northeast of Rai Sanyo Shiseki Museum, about 300 m away on the map.",
          "在折页上找一找，位于赖山阳史迹资料馆的东北侧，图上直线距离约300米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Fukuromachi Park", "袋町公园"],
        note: [
          "Look south of Hondori Forest Theater, about 230 m away on the map.",
          "在折页上找一找，位于本通森林剧场的南侧，图上直线距离约230米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Okonomimura", "御好村"],
        note: [
          "Find the pin east of Fukuromachi Park, about 170 m away on the map.",
          "在折页上找一找，位于袋町公园的东侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "hiroshima-classic-6",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["East along the ballpark road", "球场路上的铁道风景"],
    blurb: [
      "Walk east from Hiroshima Station through the railway district toward the ballpark.",
      "从广岛站向东，沿铁道街区走向棒球场。",
    ],
    coord: [132.478654, 34.395586],
    points: [
      [36.227, 21.196],
      [44.966, 30.922],
      [35.266, 58.168],
      [64.734, 78.804],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Kobunkan Bookshop", "广文馆书店"],
        note: [
          "Look northwest of Wakakusa Plaza, about 280 m away on the map.",
          "在折页上找一找，位于若草广场的西北侧，图上直线距离约280米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Wakakusa Plaza", "若草广场"],
        note: [
          "Find the pin southeast of Kobunkan Bookshop, about 280 m away on the map.",
          "在折页上找一找，位于广文馆书店的东南侧，图上直线距离约280米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Enko River Greenway", "猿猴川绿道"],
        note: [
          "Look southwest of Wakakusa Plaza, about 450 m away on the map.",
          "在折页上找一找，位于若草广场的西南侧，图上直线距离约450米。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Mazda Stadium", "马自达球场"],
        note: [
          "Find the pin east of Enko River Greenway, about 870 m away on the map.",
          "在折页上找一找，位于猿猴川绿道的东侧，图上直线距离约870米。",
        ],
        walk: 17,
        stay: 12,
      },
    ],
  },
  {
    id: "hiroshima-classic-7",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Across the bridges of Motomachi", "基町的河桥"],
    blurb: [
      "Trace the changing riverside around Aioi Bridge, the gardens and Orizuru Tower.",
      "沿相生桥附近的河岸漫步，从庭园走到折鹤塔。",
    ],
    coord: [132.454336, 34.396962],
    points: [
      [54.593, 21.196],
      [57.878, 39.904],
      [42.122, 60.273],
      [55.45, 78.804],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Hannover Garden", "汉诺威庭园"],
        note: [
          "Look north of Hiroshima Gate Park, about 100 m away on the map.",
          "在折页上找一找，位于广岛Gate公园的北侧，图上直线距离约100米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Hiroshima Gate Park", "广岛Gate公园"],
        note: [
          "Find the pin south of Hannover Garden, about 100 m away on the map.",
          "在折页上找一找，位于汉诺威庭园的南侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Aioi Bridge", "相生桥"],
        note: [
          "Look southwest of Hiroshima Gate Park, about 200 m away on the map.",
          "在折页上找一找，位于广岛Gate公园的西南侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Hiroshima Orizuru Tower", "折鹤塔"],
        note: [
          "Find the pin southeast of Aioi Bridge, about 170 m away on the map.",
          "在折页上找一找，位于相生桥的东南侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "hiroshima-classic-8",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Along the Kyobashi riverbank", "京桥川畔漫步"],
    blurb: [
      "Follow the quieter river parks below Hijiyama toward the neighbourhood cultural centre.",
      "从比治山下沿京桥川绿地，走向街区的文化中心。",
    ],
    coord: [132.468047, 34.379874],
    points: [
      [85.5, 39.5],
      [14.5, 71.773],
      [58.286, 28.227],
      [59.149, 31.515],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Hijiyamashita Park", "比治山下公园"],
        note: [
          "Look east of Hirano Park, about 1,160 m away on the map.",
          "在折页上找一找，位于平野公园的东侧，图上直线距离约1160米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Hirano Park", "平野公园"],
        note: [
          "Find the pin west of Hijiyamashita Park, about 1,160 m away on the map.",
          "在折页上找一找，位于比治山下公园的西侧，图上直线距离约1160米。",
        ],
        walk: 23,
        stay: 18,
      },
      {
        name: ["Minami Ward Cultural Center", "南区文化中心"],
        note: [
          "Look northeast of Hirano Park, about 770 m away on the map.",
          "在折页上找一找，位于平野公园的东北侧，图上直线距离约770米。",
        ],
        walk: 15,
        stay: 12,
      },
      {
        name: ["Minami Ward Library", "南区图书馆"],
        note: [
          "Find the pin southeast of Minami Ward Cultural Center, about 30 m away on the map.",
          "在折页上找一找，位于南区文化中心的东南侧，图上直线距离约30米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "hiroshima-classic-9",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Ujina and the ferry wharves", "宇品港的渡轮码头"],
    blurb: [
      "Look across the ferry docks from the port park before turning toward the shrine.",
      "在港口公园遥望渡轮，再转向宇品街区的神社。",
    ],
    coord: [132.462197, 34.351796],
    points: [
      [49.489, 29.3],
      [27.821, 21.196],
      [72.179, 35.55],
      [46.582, 78.804],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Miyukimatsu Park", "御幸松公园"],
        note: [
          "Look east of Hiroshima Port Park, about 660 m away on the map.",
          "在折页上找一找，位于广岛港公园的东侧，图上直线距离约660米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Hiroshima Port Park", "广岛港公园"],
        note: [
          "Find the pin west of Miyukimatsu Park, about 660 m away on the map.",
          "在折页上找一找，位于御幸松公园的西侧，图上直线距离约660米。",
        ],
        walk: 13,
        stay: 18,
      },
      {
        name: ["Hiroshima Port Tower", "广岛港展望塔"],
        note: [
          "Look east of Hiroshima Port Park, about 1,340 m away on the map.",
          "在折页上找一找，位于广岛港公园的东侧，图上直线距离约1340米。",
        ],
        walk: 27,
        stay: 12,
      },
      {
        name: ["Sumiyoshi Shrine", "住吉神社"],
        note: [
          "Find the pin southwest of Hiroshima Port Tower, about 970 m away on the map.",
          "在折页上找一找，位于广岛港展望塔的西南侧，图上直线距离约970米。",
        ],
        walk: 19,
        stay: 18,
      },
    ],
  },
  {
    id: "hiroshima-classic-10",
    code: "HIJ",
    name: ["Hiroshima", "广岛"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Shrine steps above the station", "车站北侧的神社阶梯"],
    blurb: [
      "Climb the shrine steps and continue toward the Peace Pagoda above the station.",
      "从尾长天满宫沿神社阶梯向上，寻访车站背后的佛舍利塔。",
    ],
    coord: [132.478544, 34.404535],
    points: [
      [63.031, 48.786],
      [36.013, 34.03],
      [48.713, 21.196],
      [63.987, 78.804],
    ],
    plate: "assets/classics/hiroshima.svg",
    stops: [
      {
        name: ["Onaga Tenmangū", "尾长天满宫"],
        note: [
          "Look east of Kinko Inari Shrine, about 370 m away on the map.",
          "在折页上找一找，位于金光稻荷神社的东侧，图上直线距离约370米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Kinko Inari Shrine", "金光稻荷神社"],
        note: [
          "Find the pin west of Onaga Tenmangū, about 370 m away on the map.",
          "在折页上找一找，位于尾长天满宫的西侧，图上直线距离约370米。",
        ],
        walk: 7,
        stay: 18,
      },
      {
        name: ["Peace Pagoda", "佛舍利塔"],
        note: [
          "Look northeast of Kinko Inari Shrine, about 190 m away on the map.",
          "在折页上找一找，位于金光稻荷神社的东北侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Hikarigaoka Yamane Park", "光丘山根公园"],
        note: [
          "Find the pin southeast of Peace Pagoda, about 410 m away on the map.",
          "在折页上找一找，位于佛舍利塔的东南侧，图上直线距离约410米。",
        ],
        walk: 8,
        stay: 18,
      },
    ],
  },
  {
    id: "kanazawa-classic-1",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Water and stone in Kenroku-en", "兼六园的水与石"],
    blurb: [
      "Look for the two-legged stone lantern beside the pond before visiting Seisonkaku Villa.",
      "先找水边两脚落地的石灯笼，再走到成巽阁。",
    ],
    coord: [136.662893, 36.562476],
    points: [
      [45.603, 42.579],
      [49.767, 21.196],
      [54.397, 22.667],
      [53.62, 78.804],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Kenroku-en", "兼六园"],
        note: [
          "Follow the pond edge until an island, a pine and the far bank overlap like layers of a print.",
          "沿兼六园池边慢走，找一处岛、松树和对岸彼此重叠的位置，像看版画分层。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Kotojitoro Lantern", "徽轸灯笼"],
        note: [
          "Look where the lantern’s two unequal legs land: one reaches into the pond, the other rests on stone.",
          "看看徽轸灯笼两条长短不同的脚，一条伸入水中，另一条落在石上。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Panoramic Lookout", "眺望台"],
        note: [
          "Find a gap in the trees and trace the city rooftops towards the distant hills beyond Kanazawa.",
          "从树间空隙俯瞰金泽的屋顶，再顺着屋顶一路望向城外远山。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Seisonkaku Villa", "成巽阁"],
        note: [
          "From the veranda, compare the uninterrupted garden view with the painted details inside the villa.",
          "从成巽阁走廊看没有柱列遮挡的庭园，再回望室内彩绘的细节。",
        ],
        walk: 5,
        stay: 30,
      },
    ],
    illustration: true,
  },
  {
    id: "kanazawa-classic-2",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Kanazawa Castle's white turrets", "金泽城的白色橹楼"],
    blurb: [
      "Follow the castle walls from the sunken garden to the long white storehouse.",
      "从低处的庭园沿城墙而行，到白壁长屋前停步。",
    ],
    coord: [136.658486, 36.565161],
    points: [
      [21.009, 41.145],
      [60.81, 78.804],
      [78.991, 21.196],
      [42.629, 66.415],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Gyokusen-inmaru Garden", "玉泉院丸庭园"],
        note: [
          "Across the pond, find the staggered courses of decorative stone in the garden’s high walls.",
          "隔着池水，在玉泉院丸庭园的高石垣上寻找错落排列、形状不同的装饰石。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Inui Turret Site", "乾橹遗址"],
        note: [
          "Look down from the former turret site to read the corners and height of the defensive stonework.",
          "从乾橹遗址向下看，辨认石垣的转角与落差，想象角楼原先俯视的范围。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Kanazawa Castle", "金泽城"],
        note: [
          "Compare the patterns in the castle’s white walls with its varied stone foundations.",
          "把金泽城洁白的墙面纹理与下方砌法多样的石垣放在一起比较。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Sanjikken Nagaya Storehouse", "三十间长屋"],
        note: [
          "Follow the long white storehouse wall; look for the raised grid pattern near its base.",
          "沿三十间长屋的白墙走一段，在墙脚附近寻找凸起的格纹。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "kanazawa-classic-3",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The teahouses of Higashi Chaya", "东茶屋街的格子窗"],
    blurb: [
      "Cross the Asano River into the lattice-fronted teahouse district and its gold-leaf museum.",
      "从浅野川岸走入格子窗茶屋街，再访金箔工艺馆。",
    ],
    coord: [136.666297, 36.572269],
    points: [
      [56.077, 78.804],
      [43.923, 58.391],
      [51.121, 46.591],
      [47.321, 21.196],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Tokuda Shusei Museum", "德田秋声纪念馆"],
        note: [
          "Look for the writer’s manuscripts and compare their handwritten corrections with printed pages.",
          "找一页德田秋声的手稿，把手写修改的痕迹与排印出来的文字对照。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Higashiyama River Green", "东山河岸绿地"],
        note: [
          "Stand by the Asano River and look along the low wooden façades towards the curve of the bridge.",
          "站在浅野川岸边，沿低矮的木屋立面望向桥身的弧线。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Shima Teahouse", "志摩茶屋"],
        note: [
          "Look through Shima’s fine wooden lattice, then see how the upstairs rooms were arranged for music.",
          "先看志摩临街细密的木格子，再留意楼上房间如何为演奏与听曲安排空间。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Kanazawa Yasue Gold Leaf Museum", "安江金箔工艺馆"],
        note: [
          "Compare a sheet of gold leaf with the tools used to beat it; watch the colour shift with the light.",
          "把一片金箔与锤打它的工具放在一起看，轻移视线观察金色如何随光线改变。",
        ],
        walk: 3,
        stay: 30,
      },
    ],
  },
  {
    id: "kanazawa-classic-4",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Samurai lanes of Nagamachi", "长町的武家屋敷"],
    blurb: [
      "Read the old samurai district through family collections, earthen walls and a garden house.",
      "穿过长町的土墙，走进武家宅院，看家族收藏与庭园。",
    ],
    coord: [136.650528, 36.563193],
    points: [
      [56.387, 78.804],
      [48.221, 71.045],
      [53.366, 36.854],
      [43.613, 21.196],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Maeda Tosanokami-ke Shiryokan", "前田土佐守家资料馆"],
        note: [
          "Look southeast of Shinise Kinenkan Museum, about 60 m away on the map.",
          "在折页上找一找，位于老铺纪念馆的东南侧，图上直线距离约60米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Shinise Kinenkan Museum", "老铺纪念馆"],
        note: [
          "Find the pin northwest of Maeda Tosanokami-ke Shiryokan, about 60 m away on the map.",
          "在折页上找一找，位于前田土佐守家资料馆的西北侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Nagamachi Samurai District", "长町武家屋敷迹"],
        note: [
          "Look north of Shinise Kinenkan Museum, about 120 m away on the map.",
          "在折页上找一找，位于老铺纪念馆的北侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Nomura Samurai House", "野村家武家屋敷"],
        note: [
          "Find the pin northwest of Nagamachi Samurai District, about 80 m away on the map.",
          "在折页上找一找，位于长町武家屋敷迹的西北侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "kanazawa-classic-5",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Breakfast around Omicho Market", "近江町市场的清晨"],
    blurb: [
      "Start at Musashi and cross the market aisles before winding toward Kuromon.",
      "从武藏街园穿过近江町市场摊位，沿旧街走向黑门。",
    ],
    coord: [136.656661, 36.571422],
    points: [
      [45.645, 23.139],
      [41.297, 30.338],
      [43.079, 21.196],
      [58.703, 78.804],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Musashi Street Garden", "武藏街园"],
        note: [
          "Look northeast of Omicho Market, about 70 m away on the map.",
          "在折页上找一找，位于近江町市场的东北侧，图上直线距离约70米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Omicho Market", "近江町市场"],
        note: [
          "Find the pin southwest of Musashi Street Garden, about 70 m away on the map.",
          "在折页上找一找，位于武藏街园的西南侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Fukuromachi Garden", "袋町小绿地"],
        note: [
          "Look northeast of Omicho Market, about 60 m away on the map.",
          "在折页上找一找，位于近江町市场的东北侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Kuromon Gate Green", "黑门前绿地"],
        note: [
          "Find the pin southeast of Fukuromachi Garden, about 410 m away on the map.",
          "在折页上找一找，位于袋町小绿地的东南侧，图上直线距离约410米。",
        ],
        walk: 8,
        stay: 18,
      },
    ],
  },
  {
    id: "kanazawa-classic-6",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Art around the circular museum", "圆形美术馆周边"],
    blurb: [
      "Explore the circular museum, an artwork open to the sky and the nearby Noh collection.",
      "围绕圆形美术馆漫步，看看通向天空的作品和能乐收藏。",
    ],
    coord: [136.658602, 36.56045],
    points: [
      [42.189, 21.196],
      [41.275, 37.001],
      [39.285, 39.869],
      [60.715, 78.804],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Kanazawa Noh Art Museum", "金泽能乐美术馆"],
        note: [
          "Look north of 21st Century Museum, about 90 m away on the map.",
          "在折页上找一找，位于金泽21世纪美术馆的北侧，图上直线距离约90米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["21st Century Museum", "金泽21世纪美术馆"],
        note: [
          "Find the pin south of Kanazawa Noh Art Museum, about 90 m away on the map.",
          "在折页上找一找，位于金泽能乐美术馆的南侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Blue Planet Sky", "蓝色星球天空"],
        note: [
          "Look southwest of 21st Century Museum, about 30 m away on the map.",
          "在折页上找一找，位于金泽21世纪美术馆的西南侧，图上直线距离约30米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Nakamura Memorial Museum", "中村纪念美术馆"],
        note: [
          "Find the pin southeast of Blue Planet Sky, about 330 m away on the map.",
          "在折页上找一找，位于蓝色星球天空的东南侧，图上直线距离约330米。",
        ],
        walk: 6,
        stay: 30,
      },
    ],
  },
  {
    id: "kanazawa-classic-7",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["West across the Sai River", "犀川与西茶屋街"],
    blurb: [
      "Walk the quieter teahouse streets west of the Sai River toward the temple quarter.",
      "从犀川西侧的茶屋街，沿小路走进寺町。",
    ],
    coord: [136.649239, 36.555226],
    points: [
      [36.164, 28.576],
      [36.694, 21.196],
      [63.836, 78.804],
      [45.582, 69.161],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Nishi Chaya Museum", "西茶屋资料馆"],
        note: [
          "Look south of Ninja Weapon Museum, about 60 m away on the map.",
          "在折页上找一找，位于忍者武器博物馆的南侧，图上直线距离约60米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Ninja Weapon Museum", "忍者武器博物馆"],
        note: [
          "Find the pin north of Nishi Chaya Museum, about 60 m away on the map.",
          "在折页上找一找，位于西茶屋资料馆的北侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Teramachi Bell Garden", "寺町钟声园"],
        note: [
          "Look southeast of Ninja Weapon Museum, about 650 m away on the map.",
          "在折页上找一找，位于忍者武器博物馆的东南侧，图上直线距离约650米。",
        ],
        walk: 13,
        stay: 18,
      },
      {
        name: ["Kokutai-ji Temple", "国泰寺"],
        note: [
          "Find the pin west of Teramachi Bell Garden, about 320 m away on the map.",
          "在折页上找一找，位于寺町钟声园的西侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 18,
      },
    ],
  },
  {
    id: "kanazawa-classic-8",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Temple bells of Utatsuyama", "卯辰山麓的寺院"],
    blurb: [
      "Cross from the riverside literary district toward shrines at the foot of Utatsuyama.",
      "从河岸的文学街区，走向卯辰山脚下的神社与寺院。",
    ],
    coord: [136.665969, 36.573731],
    points: [
      [36.209, 78.804],
      [34.85, 62.683],
      [62.765, 34.104],
      [65.15, 21.196],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Izumi Kyoka Museum", "泉镜花纪念馆"],
        note: [
          "Look south of Kazuemachi Riverside Garden, about 140 m away on the map.",
          "在折页上找一找，位于主计町绿水苑的南侧，图上直线距离约140米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Kazuemachi Riverside Garden", "主计町绿水苑"],
        note: [
          "Find the pin north of Izumi Kyoka Museum, about 140 m away on the map.",
          "在折页上找一找，位于泉镜花纪念馆的北侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Utasu Shrine", "宇多须神社"],
        note: [
          "Look northeast of Kazuemachi Riverside Garden, about 580 m away on the map.",
          "在折页上找一找，位于主计町绿水苑的东北侧，图上直线距离约580米。",
        ],
        walk: 11,
        stay: 12,
      },
      {
        name: ["Hosen-ji Temple", "宝泉寺"],
        note: [
          "Find the pin north of Utasu Shrine, about 120 m away on the map.",
          "在折页上找一找，位于宇多须神社的北侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "kanazawa-classic-9",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["From the drum gate to Musashi", "从鼓门走进旧商街"],
    blurb: [
      "Start under the giant drum gate and follow the station quarter into the old shopping street.",
      "从巨大的鼓门下出发，穿过车站街区到横安江町。",
    ],
    coord: [136.651241, 36.576566],
    points: [
      [33.705, 21.196],
      [25.672, 39.386],
      [53.36, 26.279],
      [74.328, 78.804],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Tsuzumi-mon Gate", "鼓门"],
        note: [
          "Look northeast of Ishikawa Ongakudō, about 170 m away on the map.",
          "在折页上找一找，位于石川县立音乐堂的东北侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Ishikawa Ongakudō", "石川县立音乐堂"],
        note: [
          "Find the pin southwest of Tsuzumi-mon Gate, about 170 m away on the map.",
          "在折页上找一找，位于鼓门的西南侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Konohanamachi Green", "此花町绿地"],
        note: [
          "Look east of Ishikawa Ongakudō, about 410 m away on the map.",
          "在折页上找一找，位于石川县立音乐堂的东侧，图上直线距离约410米。",
        ],
        walk: 8,
        stay: 18,
      },
      {
        name: ["Yokoyasuecho Square", "横安江町广场"],
        note: [
          "Find the pin southeast of Konohanamachi Green, about 470 m away on the map.",
          "在折页上找一找，位于此花町绿地的东南侧，图上直线距离约470米。",
        ],
        walk: 9,
        stay: 18,
      },
    ],
  },
  {
    id: "kanazawa-classic-10",
    code: "KMQ",
    name: ["Kanazawa", "金泽"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Oyama Shrine and Gyokuseninmaru", "尾山神社与玉泉院丸"],
    blurb: [
      "Walk through Oyama's stained-glass gate area and across the bridge into the castle garden.",
      "经过尾山神社的彩窗门楼，越过鼠多门桥走进城内庭园。",
    ],
    coord: [136.655111, 36.566164],
    points: [
      [14.5, 25.574],
      [50.148, 42.95],
      [66.747, 25.497],
      [85.5, 74.503],
    ],
    plate: "assets/classics/kanazawa.svg",
    stops: [
      {
        name: ["Kanazawa Cultural Hall", "金泽文化厅"],
        note: [
          "Look west of Oyama Shrine Shinmon Gate, about 230 m away on the map.",
          "在折页上找一找，位于尾山神社神门的西侧，图上直线距离约230米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Oyama Shrine Shinmon Gate", "尾山神社神门"],
        note: [
          "Find the pin east of Kanazawa Cultural Hall, about 230 m away on the map.",
          "在折页上找一找，位于金泽文化厅的东侧，图上直线距离约230米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Nezumitamon Bridge", "鼠多门桥"],
        note: [
          "Look northeast of Oyama Shrine Shinmon Gate, about 120 m away on the map.",
          "在折页上找一找，位于尾山神社神门的东北侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Gyokusen-inmaru Garden", "玉泉院丸庭园"],
        note: [
          "Find the pin southeast of Nezumitamon Bridge, about 190 m away on the map.",
          "在折页上找一找，位于鼠多门桥的东南侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "sapporo-classic-1",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The towers of Odori Park", "大通公园的塔影"],
    blurb: [
      "Follow the long green axis of Odori from a black stone slide toward the television tower.",
      "沿大通公园的绿轴，从黑色石滑梯走向电视塔。",
    ],
    coord: [141.351128, 43.059834],
    points: [
      [22.392, 74.956],
      [14.5, 53.542],
      [51.142, 67.042],
      [85.5, 25.044],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Black Slide Mantra", "黑色滑梯雕塑"],
        note: [
          "Circle the black stone spiral and follow its sliding surface from the top down to the park lawn.",
          "绕黑色石雕走一圈，从高处沿螺旋滑面看向大通公园的草地。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Ōdōri Park", "大通公园"],
        note: [
          "Look down the long green axis of Odori and use the red TV tower to find its eastern end.",
          "沿大通公园长长的绿轴望过去，用红色电视塔认出公园的东端。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Bunkyodo Bookshop", "文教堂书店"],
        note: [
          "Browse the Hokkaido shelf and compare a book-cover view of Sapporo with the street outside.",
          "在文教堂找北海道相关图书，用一本书封上的札幌风景对照门外的街景。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Sapporo TV Tower", "札幌电视塔"],
        note: [
          "From the base, look up through the red steel legs towards the digital clock and observation deck.",
          "站到塔脚向上看，沿红色钢架找到数字时钟和上方的展望台。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "sapporo-classic-2",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Clock Tower to the red-brick hall", "钟台到红砖厅舍"],
    blurb: [
      "Compare the clock tower's timber walls with the old government office's red brick.",
      "从钟台的木板墙走到北海道厅旧本厅舍的红砖墙前。",
    ],
    coord: [141.351269, 43.063116],
    points: [
      [73.328, 63.281],
      [80.668, 78.804],
      [25.759, 21.196],
      [19.332, 23.586],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Sapporo Clock Tower", "札幌钟台"],
        note: [
          "Step away from the street corner until the clock face clears the roof of the white wooden hall.",
          "从街角后退几步，让钟面完整露在白色木造会馆的屋顶上方。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Sapporo City Hall", "札幌市役所"],
        note: [
          "Step back from City Hall and compare its tall rectangular grid with the little clock tower nearby.",
          "从市役所前退后，把高大方整的窗格与附近矮小的钟台放在同一段街景里。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Hokkaido Government Office Garden", "北海道厅庭园"],
        note: [
          "Look across the pond for a reflection of the red-brick office between the trees.",
          "沿道厅庭园的水池找一个树间空隙，看红砖楼怎样映在水面上。",
        ],
        walk: 10,
        stay: 18,
      },
      {
        name: ["Former Hokkaido Government Office", "北海道厅旧本厅舍"],
        note: [
          "Stand on the central approach and trace the red-brick façade up to the octagonal dome.",
          "站在正面中轴线上，沿红砖立面一直向上找到八角形圆顶。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "sapporo-classic-3",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Elms of Hokkaido University", "北海道大学的榆树林"],
    blurb: [
      "Cross the university grounds from its archives and museum to the long line of poplars.",
      "从大学文书馆穿过校园，走向一列绵长的白杨树。",
    ],
    coord: [141.340531, 43.071977],
    points: [
      [59.532, 78.804],
      [58.988, 27.722],
      [41.097, 21.196],
      [40.468, 22.688],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Hokkaido University Archives", "北海道大学文书馆"],
        note: [
          "At the archives, look for early photographs of the agricultural college and compare today’s campus.",
          "留意档案展里的农学院旧照片，再对照今天的校园道路与建筑。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Hokkaido University General Museum", "北海道大学综合博物馆"],
        note: [
          "Look up at the stonework around the entrance before stepping inside the former science building.",
          "在旧理学部建筑前，先看入口周围的石作细节，再走进综合博物馆。",
        ],
        walk: 7,
        stay: 30,
      },
      {
        name: ["Statue of Inazo Nitobe", "新渡户稻造像"],
        note: [
          "Read the name at the bust and look at how the sculptor modelled Nitobe’s glasses and moustache.",
          "读一读胸像基座上的姓名，再看雕刻家如何塑造新渡户稻造的眼镜和胡须。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Poplar Allée", "白杨林荫道"],
        note: [
          "From the end of the allée, look down the double row of poplars as their trunks converge.",
          "从林荫道一端沿两排白杨望去，看笔直的树干如何在远处越收越紧。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "sapporo-classic-4",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Maruyama and Hokkaido Shrine", "圆山与北海道神宫"],
    blurb: [
      "Follow the woodland path from Maruyama Park into the grounds of Hokkaido Shrine.",
      "从圆山公园沿林间小径走入北海道神宫。",
    ],
    coord: [141.309046, 43.053853],
    points: [
      [37.485, 78.804],
      [62.515, 21.196],
      [42.226, 22.293],
      [48.601, 23.93],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Maruyama Park", "圆山公园"],
        note: [
          "Look southwest of Kaitaku Shrine, about 510 m away on the map.",
          "在折页上找一找，位于开拓神社的西南侧，图上直线距离约510米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Kaitaku Shrine", "开拓神社"],
        note: [
          "Find the pin northeast of Maruyama Park, about 510 m away on the map.",
          "在折页上找一找，位于圆山公园的东北侧，图上直线距离约510米。",
        ],
        walk: 10,
        stay: 18,
      },
      {
        name: ["Hokkaido Shrine Gate", "神门"],
        note: [
          "Look west of Kaitaku Shrine, about 280 m away on the map.",
          "在折页上找一找，位于开拓神社的西侧，图上直线距离约280米。",
        ],
        walk: 6,
        stay: 18,
      },
      {
        name: ["Hokkaido Jingu Shrine", "北海道神宫"],
        note: [
          "Find the pin east of Hokkaido Shrine Gate, about 90 m away on the map.",
          "在折页上找一找，位于神门的东侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "sapporo-classic-5",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Nijo Market and Tanukikoji", "二条市场与狸小路"],
    blurb: [
      "Cross the canal from Nijo's stalls and follow the covered shopping arcade west.",
      "从二条市场过河，向西走入有顶棚的狸小路。",
    ],
    coord: [141.356945, 43.056275],
    points: [
      [58.299, 21.196],
      [53.227, 23.939],
      [41.701, 28.054],
      [47.598, 78.804],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Nijo Market", "二条市场"],
        note: [
          "Look east of Sosei River Park, about 90 m away on the map.",
          "在折页上找一找，位于创成川公园的东侧，图上直线距离约90米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Sosei River Park", "创成川公园"],
        note: [
          "Find the pin west of Nijo Market, about 90 m away on the map.",
          "在折页上找一找，位于二条市场的西侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Tanukikoji Arcade", "狸小路商店街"],
        note: [
          "Look west of Sosei River Park, about 210 m away on the map.",
          "在折页上找一找，位于创成川公园的西侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Chūō-ji Temple", "中央寺"],
        note: [
          "Find the pin south of Tanukikoji Arcade, about 420 m away on the map.",
          "在折页上找一找，位于狸小路商店街的南侧，图上直线距离约420米。",
        ],
        walk: 8,
        stay: 18,
      },
    ],
  },
  {
    id: "sapporo-classic-6",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Nakajima Park's waterside halls", "中岛公园的水畔会馆"],
    blurb: [
      "Follow the waterside park from literature to a conductor's statue and the concert hall.",
      "沿中岛公园的水岸，从文学馆走向指挥家雕像与音乐厅。",
    ],
    coord: [141.354145, 43.044146],
    points: [
      [85.5, 36.141],
      [49.954, 63.417],
      [46.074, 63.859],
      [14.5, 41.773],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Hokkaido Museum of Literature", "北海道立文学馆"],
        note: [
          "Look east of Nakajima Park, about 170 m away on the map.",
          "在折页上找一找，位于中岛公园的东侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Nakajima Park", "中岛公园"],
        note: [
          "Find the pin west of Hokkaido Museum of Literature, about 170 m away on the map.",
          "在折页上找一找，位于北海道立文学馆的西侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 18,
      },
      {
        name: ["Leonard Bernstein Statue", "伯恩斯坦像"],
        note: [
          "Look west of Nakajima Park, about 20 m away on the map.",
          "在折页上找一找，位于中岛公园的西侧，图上直线距离约20米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Sapporo Concert Hall Kitara", "札幌音乐厅"],
        note: [
          "Find the pin west of Leonard Bernstein Statue, about 150 m away on the map.",
          "在折页上找一找，位于伯恩斯坦像的西侧，图上直线距离约150米。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "sapporo-classic-7",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The red bricks of the beer garden", "啤酒园的红砖厂房"],
    blurb: [
      "Follow the red-brick brewing district between pocket parks and the old factory buildings.",
      "从街头小公园穿入红砖酿酒街区，在旧厂房之间漫步。",
    ],
    coord: [141.367537, 43.070419],
    points: [
      [44.616, 78.804],
      [54.087, 21.196],
      [55.384, 37.371],
      [53.477, 40.276],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Nagayama Memorial Park", "永山纪念公园"],
        note: [
          "Look south of Hop Park, about 960 m away on the map.",
          "在折页上找一找，位于啤酒花公园的南侧，图上直线距离约960米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Hop Park", "啤酒花公园"],
        note: [
          "Find the pin north of Nagayama Memorial Park, about 960 m away on the map.",
          "在折页上找一找，位于永山纪念公园的北侧，图上直线距离约960米。",
        ],
        walk: 19,
        stay: 18,
      },
      {
        name: ["Sapporo Beer Museum", "札幌啤酒博物馆"],
        note: [
          "Look south of Hop Park, about 260 m away on the map.",
          "在折页上找一找，位于啤酒花公园的南侧，图上直线距离约260米。",
        ],
        walk: 5,
        stay: 30,
      },
      {
        name: ["Sapporo Beer Garden", "札幌啤酒园"],
        note: [
          "Find the pin southwest of Sapporo Beer Museum, about 80 m away on the map.",
          "在折页上找一找，位于札幌啤酒博物馆的西南侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "sapporo-classic-8",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The neon lanes of Susukino", "薄野的霓虹小路"],
    blurb: [
      "Walk from the shopping arcade into Susukino's signs, ferris wheel and ramen alley.",
      "从商店街走进薄野的霓虹招牌、摩天轮与拉面横丁。",
    ],
    coord: [141.353109, 43.056209],
    points: [
      [57.849, 21.196],
      [37.039, 59.634],
      [58.112, 78.804],
      [62.961, 76.97],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["AOAO Sapporo", "AOAO札幌水族馆"],
        note: [
          "Look northeast of Norbesá Ferris Wheel, about 270 m away on the map.",
          "在折页上找一找，位于摩天轮Noria的东北侧，图上直线距离约270米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Norbesá Ferris Wheel", "摩天轮Noria"],
        note: [
          "Find the pin southwest of AOAO Sapporo, about 270 m away on the map.",
          "在折页上找一找，位于AOAO札幌水族馆的西南侧，图上直线距离约270米。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Nikka Neon Sign", "日果霓虹广告牌"],
        note: [
          "Look southeast of Norbesá Ferris Wheel, about 230 m away on the map.",
          "在折页上找一找，位于摩天轮Noria的东南侧，图上直线距离约230米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["New Ramen Alley", "新拉面横丁"],
        note: [
          "Find the pin east of Nikka Neon Sign, about 50 m away on the map.",
          "在折页上找一找，位于日果霓虹广告牌的东侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "sapporo-classic-9",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Art on the west side of Odori", "大通西侧的美术馆"],
    blurb: [
      "Spend an afternoon among the modern art museum's sculptures and the governor's grounds.",
      "在近代美术馆与知事公馆之间，寻找庭园里的雕塑。",
    ],
    coord: [141.33045, 43.060115],
    points: [
      [14.5, 67.654],
      [47.577, 58.852],
      [44.351, 70.936],
      [85.5, 29.064],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Kita 1-jo Otenki Park", "北一条天气公园"],
        note: [
          "Look west of Hokkaido Museum of Modern Art, about 160 m away on the map.",
          "在折页上找一找，位于北海道立近代美术馆的西侧，图上直线距离约160米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Hokkaido Museum of Modern Art", "北海道立近代美术馆"],
        note: [
          "Find the pin east of Kita 1-jo Otenki Park, about 160 m away on the map.",
          "在折页上找一找，位于北一条天气公园的东侧，图上直线距离约160米。",
        ],
        walk: 3,
        stay: 30,
      },
      {
        name: ["Dialogue of the Wind", "风的对话"],
        note: [
          "Look southwest of Hokkaido Museum of Modern Art, about 30 m away on the map.",
          "在折页上找一找，位于北海道立近代美术馆的西南侧，图上直线距离约30米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Governor's Residence", "知事公馆"],
        note: [
          "Find the pin northeast of Dialogue of the Wind, about 220 m away on the map.",
          "在折页上找一找，位于风的对话的东北侧，图上直线距离约220米。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "sapporo-classic-10",
    code: "SPK",
    name: ["Sapporo", "札幌"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The old Sapporo factory blocks", "札幌旧工厂街区"],
    blurb: [
      "Follow the old factory blocks south toward the gallery and sake museum.",
      "从旧工厂街区向南，去看市民画廊与清酒博物馆。",
    ],
    coord: [141.363942, 43.062691],
    points: [
      [53.275, 21.196],
      [42.007, 23.288],
      [57.993, 66.452],
      [53.077, 78.804],
    ],
    plate: "assets/classics/sapporo.svg",
    stops: [
      {
        name: ["Nagayama Memorial Park", "永山纪念公园"],
        note: [
          "Look east of Sapporo Factory Hall, about 300 m away on the map.",
          "在折页上找一找，位于札幌工厂大厅的东侧，图上直线距离约300米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Sapporo Factory Hall", "札幌工厂大厅"],
        note: [
          "Find the pin west of Nagayama Memorial Park, about 300 m away on the map.",
          "在折页上找一找，位于永山纪念公园的西侧，图上直线距离约300米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Sapporo Citizens Gallery", "札幌市民画廊"],
        note: [
          "Look southeast of Sapporo Factory Hall, about 680 m away on the map.",
          "在折页上找一找，位于札幌工厂大厅的东南侧，图上直线距离约680米。",
        ],
        walk: 13,
        stay: 18,
      },
      {
        name: ["Chitosezuru Sake Museum", "千岁鹤酒博物馆"],
        note: [
          "Find the pin southwest of Sapporo Citizens Gallery, about 200 m away on the map.",
          "在折页上找一找，位于札幌市民画廊的西南侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 30,
      },
    ],
  },
  {
    id: "fukuoka-classic-1",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Kushida Shrine and the old town", "栉田神社与博多老街"],
    blurb: [
      "Follow Kawabata's covered arcade to the festival float and the craft houses of old Hakata.",
      "沿川端商店街走到山笠，再到博多老街参观町家。",
    ],
    coord: [130.410654, 33.593032],
    points: [
      [37.183, 78.804],
      [38.683, 50.209],
      [44.381, 64.82],
      [62.817, 21.196],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Kawabata Shopping Arcade", "川端商店街"],
        note: [
          "Look down the covered arcade and see how festival banners and shop curtains alternate overhead.",
          "沿有顶棚的川端商店街望去，看祭典旗帜与店铺暖帘怎样沿街交替出现。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Kushida Shrine", "栉田神社"],
        note: [
          "Look up beneath the shrine gate for the circular zodiac dial and its painted animal signs.",
          "在神社门楼下抬头，找天花板上的圆形干支盘和绘在盘上的动物。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Kazari Yamakasa", "装饰山笠"],
        note: [
          "Walk around the tall decorated float; scenes and figures face out from more than one side.",
          "绕装饰山笠走一圈，看层层人物和故事场景怎样朝向不同的观看方向。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Hakata Machiya Folk Museum", "博多町家民俗馆"],
        note: [
          "Look for the narrow wooden frontage of the machiya and the long work-and-living space behind it.",
          "先看町家窄窄的木造门面，再观察门面后方纵深展开的劳作与生活空间。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
    illustration: true,
  },
  {
    id: "fukuoka-classic-2",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The temple gates of Gion", "祇园的寺院山门"],
    blurb: [
      "Visit the great Buddha at Tocho-ji before following the short temple lanes north.",
      "先看东长寺的大佛，再从短巷向北走进禅寺。",
    ],
    coord: [130.414508, 33.595889],
    points: [
      [39.057, 78.804],
      [44.867, 74.161],
      [43.188, 21.196],
      [60.943, 55.878],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Tocho-ji Temple", "东长寺"],
        note: [
          "Look for the pagoda above the low temple roofs, then follow the approach towards the main hall.",
          "先找低矮寺顶上方醒目的塔身，再沿参道向东长寺本堂望去。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Fukuoka Great Buddha", "福冈大佛"],
        note: [
          "From the viewing space, compare the great wooden Buddha’s calm face with the many curls on its head.",
          "在参观区仰看木雕大佛，比较面部平缓的线条与头顶密密的螺发。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Shōfuku-ji Temple", "圣福寺"],
        note: [
          "From the gate, look along the straight approach under the trees towards the Zen temple buildings.",
          "从圣福寺山门向里望，顺着树荫下笔直的参道看禅寺建筑的排列。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Myorakuji Temple", "妙乐寺"],
        note: [
          "View the roof and gate from the quiet lane; notice how the temple wall encloses this urban block.",
          "从安静巷子里看妙乐寺的山门和屋顶，留意寺墙怎样把院落与市街分开。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "fukuoka-classic-3",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Islands in Ohori Park", "大濠公园的湖心岛"],
    blurb: [
      "Round Ohori's lake from the Noh theatre toward the Japanese garden and art museum.",
      "沿大濠池畔，从能乐堂走向日本庭园与美术馆。",
    ],
    coord: [130.377281, 33.585569],
    points: [
      [40.951, 21.196],
      [47.841, 49.862],
      [55.782, 78.804],
      [59.049, 68.795],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Ohori Noh Theatre", "大濠能乐堂"],
        note: [
          "Look for the Noh theatre’s roofed stage in its displays; the bridgeway leads in from the side.",
          "在能乐堂的介绍里找有顶的舞台，再看一侧桥挂怎样把演员引到台上。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Ōhori Park", "大濠公园"],
        note: [
          "Follow the line of islands across the lake and see how each footbridge links two pieces of shore.",
          "沿湖望向一串小岛，看步行桥如何把彼此分开的岸段连接起来。",
        ],
        walk: 8,
        stay: 18,
      },
      {
        name: ["Ohori Japanese Garden", "大濠日本庭园"],
        note: [
          "From the pond path, look for the waterfall and trace its stream over the stones to the water below.",
          "从池边小路找园里的瀑布，沿水流看它如何越过石头汇入池中。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Fukuoka City Art Museum", "福冈市美术馆"],
        note: [
          "On the terrace, look for the large yellow pumpkin with black dots against the lake horizon.",
          "在露台上找布满黑点的黄色大南瓜，让远处的湖面成为它的背景。",
        ],
        walk: 3,
        stay: 30,
      },
    ],
  },
  {
    id: "fukuoka-classic-4",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Ramparts of Fukuoka Castle", "福冈城的石垣"],
    blurb: [
      "Trace the earlier guesthouse ruins and the surviving stonework of Fukuoka Castle.",
      "从鸿胪馆遗迹出发，沿舞鹤公园寻找福冈城石垣。",
    ],
    coord: [130.383847, 33.585589],
    points: [
      [71.759, 21.196],
      [52.479, 25.904],
      [36.434, 21.196],
      [28.241, 78.804],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Korokan Ruins Museum", "鸿胪馆遗迹展示馆"],
        note: [
          "Look east of Maizuru Park, about 110 m away on the map.",
          "在折页上找一找，位于舞鹤公园的东侧，图上直线距离约110米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Maizuru Park", "舞鹤公园"],
        note: [
          "Find the pin west of Korokan Ruins Museum, about 110 m away on the map.",
          "在折页上找一找，位于鸿胪馆遗迹展示馆的西侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Plum Blossom Garden", "梅园"],
        note: [
          "Look west of Maizuru Park, about 90 m away on the map.",
          "在折页上找一找，位于舞鹤公园的西侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Fukuoka Castle", "福冈城"],
        note: [
          "Find the pin south of Plum Blossom Garden, about 160 m away on the map.",
          "在折页上找一找，位于梅园的南侧，图上直线距离约160米。",
        ],
        walk: 3,
        stay: 30,
      },
    ],
  },
  {
    id: "fukuoka-classic-5",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The bridges and lights of Nakasu", "中洲的桥与灯火"],
    blurb: [
      "Cross from the theatre and Asian art museum to the riverbank lights of Nakasu.",
      "从博多座和亚洲美术馆走向中洲河岸的灯火。",
    ],
    coord: [130.404829, 33.59444],
    points: [
      [62.045, 21.196],
      [56.175, 34.52],
      [37.955, 78.804],
      [40.293, 43.123],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Hakataza", "博多座"],
        note: [
          "Look northeast of Fukuoka Asian Art Museum, about 110 m away on the map.",
          "在折页上找一找，位于福冈亚洲美术馆的东北侧，图上直线距离约110米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Fukuoka Asian Art Museum", "福冈亚洲美术馆"],
        note: [
          "Find the pin southwest of Hakataza, about 110 m away on the map.",
          "在折页上找一找，位于博多座的西南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Suijo Park", "水上公园"],
        note: [
          "Look southwest of Fukuoka Asian Art Museum, about 350 m away on the map.",
          "在折页上找一找，位于福冈亚洲美术馆的西南侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 18,
      },
      {
        name: ["Nakasu Riverside Yatai", "中洲河畔屋台"],
        note: [
          "Find the pin north of Suijo Park, about 210 m away on the map.",
          "在折页上找一找，位于水上公园的北侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "fukuoka-classic-6",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Tenjin's shrines and arcades", "天神的神社与商店街"],
    blurb: [
      "Slip from a small shrine into terraced gardens, then down into Tenjin's shopping passages.",
      "从小神社走上阶梯花园，再下到天神的地下街。",
    ],
    coord: [130.401657, 33.591305],
    points: [
      [53.214, 21.196],
      [58.494, 57.037],
      [61.562, 72.981],
      [38.438, 78.804],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Suikyo Tenmangu Shrine", "水镜天满宫"],
        note: [
          "Look north of ACROS Step Garden, about 240 m away on the map.",
          "在折页上找一找，位于阶梯花园的北侧，图上直线距离约240米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["ACROS Step Garden", "阶梯花园"],
        note: [
          "Find the pin south of Suikyo Tenmangu Shrine, about 240 m away on the map.",
          "在折页上找一找，位于水镜天满宫的南侧，图上直线距离约240米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Tenjin Chuo Park", "天神中央公园"],
        note: [
          "Look southeast of ACROS Step Garden, about 110 m away on the map.",
          "在折页上找一找，位于阶梯花园的东南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Tenjin Underground Mall", "天神地下街"],
        note: [
          "Find the pin west of Tenjin Chuo Park, about 320 m away on the map.",
          "在折页上找一找，位于天神中央公园的西侧，图上直线距离约320米。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "fukuoka-classic-7",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Sumiyoshi beside the canal", "住吉神社与运河"],
    blurb: [
      "Start at the bridge market and follow the shrine gardens toward the canal.",
      "从柳桥市场出发，经住吉神社与乐水园走向运河。",
    ],
    coord: [130.411051, 33.586128],
    points: [
      [41.109, 78.804],
      [58.891, 52.98],
      [58.344, 46.101],
      [45.828, 21.196],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Yanagibashi Market", "柳桥联合市场"],
        note: [
          "Look southwest of Sumiyoshi Shrine, about 600 m away on the map.",
          "在折页上找一找，位于住吉神社的西南侧，图上直线距离约600米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Sumiyoshi Shrine", "住吉神社"],
        note: [
          "Find the pin northeast of Yanagibashi Market, about 600 m away on the map.",
          "在折页上找一找，位于柳桥联合市场的东北侧，图上直线距离约600米。",
        ],
        walk: 12,
        stay: 18,
      },
      {
        name: ["Rakusuien Garden", "乐水园"],
        note: [
          "Look north of Sumiyoshi Shrine, about 90 m away on the map.",
          "在折页上找一找，位于住吉神社的北侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Seiryū Park", "清流公园"],
        note: [
          "Find the pin northwest of Rakusuien Garden, about 480 m away on the map.",
          "在折页上找一找，位于乐水园的西北侧，图上直线距离约480米。",
        ],
        walk: 9,
        stay: 18,
      },
    ],
  },
  {
    id: "fukuoka-classic-8",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Momochi's tower and seafront", "百道滨的高塔海岸"],
    blurb: [
      "Leave the museum district for the tall seaside tower and the jetty beyond it.",
      "从博物馆街区走向海边的高塔，再到塔后码头吹风。",
    ],
    coord: [130.351716, 33.592188],
    points: [
      [53.98, 78.804],
      [47.29, 74.265],
      [47.923, 43.166],
      [46.02, 21.196],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Fukuoka City Museum", "福冈市博物馆"],
        note: [
          "Look east of Fukuoka City Public Library, about 170 m away on the map.",
          "在折页上找一找，位于福冈市综合图书馆的东侧，图上直线距离约170米。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Fukuoka City Public Library", "福冈市综合图书馆"],
        note: [
          "Find the pin west of Fukuoka City Museum, about 170 m away on the map.",
          "在折页上找一找，位于福冈市博物馆的西侧，图上直线距离约170米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Fukuoka Tower", "福冈塔"],
        note: [
          "Look north of Fukuoka City Public Library, about 350 m away on the map.",
          "在折页上找一找，位于福冈市综合图书馆的北侧，图上直线距离约350米。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Marizon Pier", "海滨码头"],
        note: [
          "Find the pin north of Fukuoka Tower, about 250 m away on the map.",
          "在折页上找一找，位于福冈塔的北侧，图上直线距离约250米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "fukuoka-classic-9",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The long approach to Hakozaki", "筥崎宫的参道"],
    blurb: [
      "Walk the approach to Hakozaki through its small shrine, flower garden and main sanctuary.",
      "沿筥崎宫参道前行，从小神社和花庭园走到本殿。",
    ],
    coord: [130.421912, 33.615822],
    points: [
      [67.697, 21.196],
      [49.565, 34.773],
      [30.026, 50.462],
      [69.974, 78.804],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Tamatori Ebisu Shrine", "玉取惠比寿神社"],
        note: [
          "Look east of Fukuoka Prefectural Library, about 180 m away on the map.",
          "在折页上找一找，位于福冈县立图书馆的东侧，图上直线距离约180米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Fukuoka Prefectural Library", "福冈县立图书馆"],
        note: [
          "Find the pin west of Tamatori Ebisu Shrine, about 180 m away on the map.",
          "在折页上找一找，位于玉取惠比寿神社的西侧，图上直线距离约180米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Hakozaki Flower Garden", "筥崎宫花庭园"],
        note: [
          "Look west of Fukuoka Prefectural Library, about 190 m away on the map.",
          "在折页上找一找，位于福冈县立图书馆的西侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 18,
      },
      {
        name: ["Hakozaki Main Sanctuary", "筥崎宫本殿"],
        note: [
          "Find the pin east of Hakozaki Flower Garden, about 380 m away on the map.",
          "在折页上找一找，位于筥崎宫花庭园的东侧，图上直线距离约380米。",
        ],
        walk: 8,
        stay: 18,
      },
    ],
  },
  {
    id: "fukuoka-classic-10",
    code: "FUK",
    name: ["Fukuoka", "福冈"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The wharves of Hakata Bay", "博多湾的码头"],
    blurb: [
      "Trace the wharf from the convention hall to the port tower and harbour museum.",
      "从国际中心沿码头绿地，走向博多港塔和海滨博物馆。",
    ],
    coord: [130.398444, 33.604195],
    points: [
      [76.431, 78.804],
      [23.569, 21.196],
      [33.507, 43.253],
      [33.971, 42.966],
    ],
    plate: "assets/classics/fukuoka.svg",
    stops: [
      {
        name: ["Fukuoka Kokusai Center", "福冈国际中心"],
        note: [
          "Look southeast of Hakata Pier Green, about 450 m away on the map.",
          "在折页上找一找，位于博多码头绿地的东南侧，图上直线距离约450米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hakata Pier Green", "博多码头绿地"],
        note: [
          "Find the pin northwest of Fukuoka Kokusai Center, about 450 m away on the map.",
          "在折页上找一找，位于福冈国际中心的西北侧，图上直线距离约450米。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Hakata Port Tower", "博多港塔"],
        note: [
          "Look southeast of Hakata Pier Green, about 110 m away on the map.",
          "在折页上找一找，位于博多码头绿地的东南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Hakata Port Bayside Museum", "博多港海滨博物馆"],
        note: [
          "Find the pin east of Hakata Port Tower, about 10 m away on the map.",
          "在折页上找一找，位于博多港塔的东侧，图上直线距离约10米。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
  },
  {
    id: "yokohama-classic-1",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The red-brick harbour", "红砖仓库的港湾"],
    blurb: [
      "Read the old port in red brick, customs foundations and the curve of Elephant's Trunk Pier.",
      "从红砖仓库到税关遗构，沿象鼻防波堤的弧线认识旧港。",
    ],
    coord: [139.642577, 35.451988],
    points: [
      [43.344, 31.643],
      [54.414, 35.873],
      [55.782, 21.196],
      [56.656, 78.804],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Shinko Central Park", "新港中央广场"],
        note: [
          "From the lawn, look at the red warehouses and compare their straight rooflines with the trees.",
          "从新港中央广场草坪望向红砖仓库，看笔直的屋脊怎样从树冠上方露出。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Yokohama Red Brick Warehouse", "横滨红砖仓库"],
        note: [
          "Walk along the brick wall and look for the loading doors and iron balconies of the old port store.",
          "沿红砖墙慢走，找当年装卸货物的门洞与外侧铁阳台。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Old Customs House Remains", "旧税关事务所遗构"],
        note: [
          "Trace the low brick foundations on the ground and see where the old customs building once stood.",
          "沿地面低矮的红砖基址描出轮廓，想象旧税关事务所原先占据的空间。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Zou-no-hana Park", "象鼻公园"],
        note: [
          "Look along the curving breakwater from the park; its elephant-trunk outline gives the park its name.",
          "从公园朝弯曲的防波堤望去，那道像象鼻一样伸进海港的轮廓正是名字的由来。",
        ],
        walk: 9,
        stay: 18,
      },
    ],
    illustration: true,
  },
  {
    id: "yokohama-classic-2",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Along Minato Mirai's docks", "港未来的旧船坞"],
    blurb: [
      "Follow Minato Mirai's maritime history from a dry dock to the port museum.",
      "从干船坞花园走向港口博物馆，串起港未来的航运记忆。",
    ],
    coord: [139.631685, 35.454898],
    points: [
      [44.831, 21.196],
      [53.321, 48.603],
      [48.759, 51.752],
      [55.169, 78.804],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Yokohama Museum of Art", "横滨美术馆"],
        note: [
          "Stand on the plaza and see how the symmetrical stone wings lead towards the glass entrance hall.",
          "站在广场上，看对称的石质侧翼怎样把视线引向中央的玻璃大厅。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Dockyard Garden", "船坞花园"],
        note: [
          "Look down into the dry dock and follow the stepped stone sides towards its rounded end.",
          "从上方向下看干船坞，沿层层退台的石壁找到尽头弯曲的轮廓。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Sky Garden", "空中花园展望台"],
        note: [
          "From outside Landmark Tower, trace its stepped corners up to the closed observation deck.",
          "从地标塔外仰望，沿层层收进的塔角找到顶部展望台的位置；此站在楼外观看。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Yokohama Port Museum", "横滨港博物馆"],
        note: [
          "Look for the preserved sailing ship beside the museum and count the masts above the roofs.",
          "找港口博物馆旁保存的帆船，沿着高出屋顶的桅杆一根根数过去。",
        ],
        walk: 5,
        stay: 30,
      },
    ],
  },
  {
    id: "yokohama-classic-3",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Yamashita Park by the liner", "山下公园与远洋轮"],
    blurb: [
      "Walk the sea wall from the silk museum to the liner moored beside Yamashita Park.",
      "从丝绸博物馆沿海堤，走向停泊在山下公园边的冰川丸。",
    ],
    coord: [139.648928, 35.446127],
    points: [
      [14.5, 23.881],
      [75.025, 76.119],
      [72.753, 73.584],
      [85.5, 74.03],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Silk Museum", "丝绸博物馆"],
        note: [
          "Compare the cocoon, the drawn silk thread and the cloth to see how one material changes form.",
          "把蚕茧、抽出的丝线和织成的布放在一起看，观察同一种材料如何改变形态。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Yamashita Park", "山下公园"],
        note: [
          "Follow the promenade’s railing and look for the long black hull of Hikawa Maru by the pier.",
          "沿山下公园海滨栏杆走，找码头边冰川丸细长的黑色船身。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Guardian of Water", "水之守护神像"],
        note: [
          "Watch the fountain water rise around the bronze figure and fall back into the basin.",
          "站在水之守护神喷泉边，看水柱怎样围绕铜像升起，再落回池中。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Hikawa Maru", "冰川丸"],
        note: [
          "From the pier, compare the black hull, white decks and striped funnel of the moored liner.",
          "站在码头上，比较冰川丸黑色的船身、白色甲板和带条纹的烟囱。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "yokohama-classic-4",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Painted gates of Chinatown", "中华街的彩色牌楼"],
    blurb: [
      "Walk between two painted gates by way of Chinatown's temples to Guan Yu and Mazu.",
      "穿过两座彩色牌楼，在中华街里依次寻访关帝庙与妈祖庙。",
    ],
    coord: [139.64558, 35.442101],
    points: [
      [14.5, 38.761],
      [33.754, 54.817],
      [77.305, 51.541],
      [85.5, 61.239],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Zenrinmon Gate", "善邻门"],
        note: [
          "Look west of Kanteibyo Temple, about 160 m away on the map.",
          "在折页上找一找，位于关帝庙的西侧，图上直线距离约160米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Kanteibyo Temple", "关帝庙"],
        note: [
          "Find the pin east of Zenrinmon Gate, about 160 m away on the map.",
          "在折页上找一找，位于善邻门的东侧，图上直线距离约160米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Yokohama Mazu Miao", "横滨妈祖庙"],
        note: [
          "Look east of Kanteibyo Temple, about 330 m away on the map.",
          "在折页上找一找，位于关帝庙的东侧，图上直线距离约330米。",
        ],
        walk: 6,
        stay: 18,
      },
      {
        name: ["Choyomon Gate", "朝阳门"],
        note: [
          "Find the pin southeast of Yokohama Mazu Miao, about 70 m away on the map.",
          "在折页上找一找，位于横滨妈祖庙的东南侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "yokohama-classic-5",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Rose gardens above the harbour", "港见丘的玫瑰花园"],
    blurb: [
      "Climb above the waterfront toward the gardens and hillside homes overlooking the port.",
      "从滨水街区登上山丘，穿过庭园与俯瞰港湾的旧宅。",
    ],
    coord: [139.653852, 35.439913],
    points: [
      [36.613, 21.196],
      [62.983, 47.042],
      [60.133, 64.745],
      [63.387, 78.804],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["America-yama Park", "美国山公园"],
        note: [
          "Look northwest of Harbor View Park, about 310 m away on the map.",
          "在折页上找一找，位于港见丘公园的西北侧，图上直线距离约310米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Harbor View Park", "港见丘公园"],
        note: [
          "Find the pin southeast of America-yama Park, about 310 m away on the map.",
          "在折页上找一找，位于美国山公园的东南侧，图上直线距离约310米。",
        ],
        walk: 6,
        stay: 18,
      },
      {
        name: ["British House Yokohama", "英国馆"],
        note: [
          "Look south of Harbor View Park, about 90 m away on the map.",
          "在折页上找一找，位于港见丘公园的南侧，图上直线距离约90米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Bluff No. 111", "山手111番馆"],
        note: [
          "Find the pin southeast of British House Yokohama, about 80 m away on the map.",
          "在折页上找一找，位于英国馆的东南侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 30,
      },
    ],
  },
  {
    id: "yokohama-classic-6",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Yamate's bluff-top houses", "山手山丘上的洋馆"],
    blurb: [
      "Cross Yamate's garden district from the Italian Garden to the tennis museum.",
      "从意大利山庭园穿过山手洋馆街，走到网球发祥纪念馆。",
    ],
    coord: [139.648445, 35.437047],
    points: [
      [27.826, 45.908],
      [69.562, 35.942],
      [72.174, 21.196],
      [55.559, 78.804],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Yamate Italiayama Garden", "意大利山庭园"],
        note: [
          "Look west of Berrick Hall, about 650 m away on the map.",
          "在折页上找一找，位于贝里克厅的西侧，图上直线距离约650米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Berrick Hall", "贝里克厅"],
        note: [
          "Find the pin east of Yamate Italiayama Garden, about 650 m away on the map.",
          "在折页上找一找，位于意大利山庭园的东侧，图上直线距离约650米。",
        ],
        walk: 13,
        stay: 12,
      },
      {
        name: ["Motomachi Park", "元町公园"],
        note: [
          "Look north of Berrick Hall, about 110 m away on the map.",
          "在折页上找一找，位于贝里克厅的北侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Yokohama Yamate Museum of Tennis", "山手网球发祥纪念馆"],
        note: [
          "Find the pin southwest of Motomachi Park, about 480 m away on the map.",
          "在折页上找一找，位于元町公园的西南侧，图上直线距离约480米。",
        ],
        walk: 10,
        stay: 30,
      },
    ],
  },
  {
    id: "yokohama-classic-7",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Gas lamps of Bashamichi", "马车道的煤气灯"],
    blurb: [
      "Follow Bashamichi's civic buildings through a former banking and customs district.",
      "沿马车道寻访市民会馆，在旧银行与税关街区之间步行。",
    ],
    coord: [139.637642, 35.448368],
    points: [
      [29.501, 76.51],
      [29.159, 39.861],
      [24.263, 21.196],
      [75.737, 78.804],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Kannai Hall", "关内厅"],
        note: [
          "Look south of Kanagawa History Museum, about 210 m away on the map.",
          "在折页上找一找，位于神奈川县立历史博物馆的南侧，图上直线距离约210米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Kanagawa History Museum", "神奈川县立历史博物馆"],
        note: [
          "Find the pin north of Kannai Hall, about 210 m away on the map.",
          "在折页上找一找，位于关内厅的北侧，图上直线距离约210米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Yokohama Creativecity Center", "横滨创意城市中心"],
        note: [
          "Look northwest of Kanagawa History Museum, about 120 m away on the map.",
          "在折页上找一找，位于神奈川县立历史博物馆的西北侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Former Kanagawa Customs Site", "神奈川运上所遗址"],
        note: [
          "Find the pin southeast of Yokohama Creativecity Center, about 720 m away on the map.",
          "在折页上找一找，位于横滨创意城市中心的东南侧，图上直线距离约720米。",
        ],
        walk: 14,
        stay: 12,
      },
    ],
  },
  {
    id: "yokohama-classic-8",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Ballpark to Nihon-odori", "横滨球场到日本大通"],
    blurb: [
      "Leave the ballpark for Yokohama Park and the broad avenue of the old settlement.",
      "从棒球场穿过横滨公园，走向旧居留地宽阔的日本大通。",
    ],
    coord: [139.641548, 35.444899],
    points: [
      [38.868, 78.804],
      [39.833, 71.261],
      [54.709, 28.847],
      [61.132, 21.196],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Yokohama Stadium", "横滨球场"],
        note: [
          "Look south of Yokohama Park, about 50 m away on the map.",
          "在折页上找一找，位于横滨公园的南侧，图上直线距离约50米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Yokohama Park", "横滨公园"],
        note: [
          "Find the pin north of Yokohama Stadium, about 50 m away on the map.",
          "在折页上找一找，位于横滨球场的北侧，图上直线距离约50米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Newspaper Boy Statue", "报童像"],
        note: [
          "Look northeast of Yokohama Park, about 330 m away on the map.",
          "在折页上找一找，位于横滨公园的东北侧，图上直线距离约330米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Nihon-odori Avenue", "日本大通"],
        note: [
          "Find the pin northeast of Newspaper Boy Statue, about 100 m away on the map.",
          "在折页上找一找，位于报童像的东北侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "yokohama-classic-9",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Ponds and pagodas of Sankeien", "三溪园的池塘与古塔"],
    blurb: [
      "Follow the garden paths from a villa to the old three-storey pagoda and plum grove.",
      "沿园路从临春阁走向古三重塔，再到卧龙梅林。",
    ],
    coord: [139.659104, 35.416585],
    points: [
      [57.303, 21.196],
      [40.311, 21.359],
      [55.162, 53.835],
      [59.689, 78.804],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Sankeien Garden", "三溪园"],
        note: [
          "Look east of Rinshunkaku, about 100 m away on the map.",
          "在折页上找一找，位于临春阁的东侧，图上直线距离约100米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Rinshunkaku", "临春阁"],
        note: [
          "Find the pin west of Sankeien Garden, about 100 m away on the map.",
          "在折页上找一找，位于三溪园的西侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Old Tomyo-ji Pagoda", "旧灯明寺三重塔"],
        note: [
          "Look southeast of Rinshunkaku, about 120 m away on the map.",
          "在折页上找一找，位于临春阁的东南侧，图上直线距离约120米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Garyubai Plum Grove", "卧龙梅林"],
        note: [
          "Find the pin south of Old Tomyo-ji Pagoda, about 70 m away on the map.",
          "在折页上找一找，位于旧灯明寺三重塔的南侧，图上直线距离约70米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "yokohama-classic-10",
    code: "YOK",
    name: ["Yokohama", "横滨"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The slopes of old Noge", "野毛的坡道与旧街"],
    blurb: [
      "Climb from a storytelling theatre toward the library and hillside art gallery.",
      "从野毛的艺能剧场爬坡，走到图书馆与山坡上的画廊。",
    ],
    coord: [139.627744, 35.448549],
    points: [
      [65.131, 32.419],
      [56.26, 55.422],
      [34.869, 78.804],
      [41.046, 21.196],
    ],
    plate: "assets/classics/yokohama.svg",
    stops: [
      {
        name: ["Yokohama Nigiwaiza Theater", "横滨艺能厅"],
        note: [
          "Look northeast of Noge 3-chome Park, about 110 m away on the map.",
          "在折页上找一找，位于野毛三丁目公园的东北侧，图上直线距离约110米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Noge 3-chome Park", "野毛三丁目公园"],
        note: [
          "Find the pin southwest of Yokohama Nigiwaiza Theater, about 110 m away on the map.",
          "在折页上找一找，位于横滨艺能厅的西南侧，图上直线距离约110米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Yokohama City Central Library", "横滨市中央图书馆"],
        note: [
          "Look southwest of Noge 3-chome Park, about 200 m away on the map.",
          "在折页上找一找，位于野毛三丁目公园的西南侧，图上直线距离约200米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Yokohama Civic Art Gallery", "横滨市民美术馆"],
        note: [
          "Find the pin north of Yokohama City Central Library, about 230 m away on the map.",
          "在折页上找一找，位于横滨市中央图书馆的北侧，图上直线距离约230米。",
        ],
        walk: 4,
        stay: 18,
      },
    ],
  },
  {
    id: "nagasaki-classic-1",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Glover Garden above the harbour", "哥拉巴园的港口山坡"],
    blurb: [
      "Climb through Glover Garden's hillside houses and pause where the harbour opens below.",
      "沿哥拉巴园的山坡洋馆上行，在海港豁然展开处停步。",
    ],
    coord: [129.869387, 32.734231],
    points: [
      [54.464, 21.196],
      [46.221, 78.804],
      [55.137, 68.432],
      [44.863, 39.27],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Inori no Oka Art Book Museum", "祈祷之丘绘本美术馆"],
        note: [
          "Look up at the red-brick museum and its pointed roof before browsing the picture books inside.",
          "先抬头看红砖绘本馆和尖尖的屋顶，再走近馆内绘本的插画。",
        ],
        walk: 0,
        stay: 30,
      },
      {
        name: ["Glover Garden", "哥拉巴园"],
        note: [
          "Pause at a terrace and look past the garden’s Western-style houses towards the working harbour.",
          "在哥拉巴园的台地停下，从园中的洋房之间望向仍有船舶来往的港口。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Former Glover House", "旧哥拉巴住宅"],
        note: [
          "Walk around the veranda and see how its shelter follows the house around the hillside.",
          "沿旧哥拉巴住宅的外廊走，观察廊檐怎样顺着宅邸环绕山坡。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Harbour Lookout", "港口观景台"],
        note: [
          "From the lookout, trace the harbour from the waterfront houses to the large docks across the water.",
          "在观景台沿着海港望去，从近处水边的房屋一直看到对岸的大船坞。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
    illustration: true,
  },
  {
    id: "nagasaki-classic-2",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["From Oura Church to the hillside", "大浦天主堂与洋馆坡道"],
    blurb: [
      "Link the Confucius shrine and hillside villas with the approach to Oura Cathedral.",
      "从孔子庙穿过东山手洋馆群，走到大浦天主堂。",
    ],
    coord: [129.871561, 32.735515],
    points: [
      [63.987, 47.328],
      [72.938, 55.568],
      [27.062, 21.196],
      [42.91, 78.804],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Nagasaki Confucius Shrine", "长崎孔子庙"],
        note: [
          "Compare the rows of stone disciples in the courtyard; look for differences in their faces and poses.",
          "在孔庙庭院看成排的石雕弟子像，找出脸部神情和站姿的差别。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Higashiyamate Western Houses", "东山手洋馆群"],
        note: [
          "Along the slope, compare the painted timber siding and verandas of the Western-style houses.",
          "沿东山手山坡走，比较几座洋馆上过漆的木板外墙与外廊。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Champon Museum", "什锦面博物馆"],
        note: [
          "Look for the red Chinese-style roof of Shikairou, the restaurant that houses the champon displays.",
          "先找四海楼红色的中式屋顶，这栋餐馆建筑里也设有介绍长崎什锦面的展示。",
        ],
        walk: 8,
        stay: 30,
      },
      {
        name: ["Oura Cathedral", "大浦天主堂"],
        note: [
          "From the foot of the steps, line up the white Gothic façade and its pointed windows above the lane.",
          "站在石阶下，把大浦天主堂白色的哥特式正面与巷口上方的尖拱窗排成一线。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "nagasaki-classic-3",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The island outline of Dejima", "出岛的扇形岸线"],
    blurb: [
      "Cross the bridge to Dejima and trace the outline of the former trading island.",
      "过桥走进出岛，沿荷兰商馆寻找旧日扇形岛屿的轮廓。",
    ],
    coord: [129.87199, 32.743353],
    points: [
      [60.113, 21.196],
      [58.237, 34.218],
      [54.931, 31.309],
      [39.887, 78.804],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Dejima Front Gate Bridge Park", "出岛表门桥公园"],
        note: [
          "Walk towards the bridge on the old entrance axis; look down at the water separating the banks.",
          "沿出岛旧正门的轴线走向桥头，低头看看把两岸分隔开来的水面。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Dejima Dutch Trading Post", "出岛荷兰商馆"],
        note: [
          "Look along the reconstructed street for the trading post’s shuttered windows and long warehouses.",
          "沿复原街道看荷兰商馆带窗板的窗户，以及一排排狭长的仓库。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Dejima Museum", "出岛资料馆"],
        note: [
          "Find a plan or model of fan-shaped Dejima and match the gate you crossed to the old shoreline.",
          "找扇形出岛的平面图或模型，对照刚才经过的正门与当年的岸线。",
        ],
        walk: 2,
        stay: 30,
      },
      {
        name: ["Nagasaki Prefectural Art Museum", "长崎县美术馆"],
        note: [
          "Stand beside the canal and find the glass bridge joining the two halves of the art museum.",
          "站在运河边，找跨过水面的玻璃连桥，看它如何连接美术馆的两个部分。",
        ],
        walk: 6,
        stay: 30,
      },
    ],
  },
  {
    id: "nagasaki-classic-4",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Chinatown and the Chinese quarter", "新地中华街与唐人屋敷"],
    blurb: [
      "Walk from Chinatown's eastern gate toward the shrines of the old Chinese quarter.",
      "从中华街东门，穿过凑公园走向唐人屋敷的庙宇。",
    ],
    coord: [129.875445, 32.740773],
    points: [
      [55.849, 30.465],
      [50.168, 21.196],
      [40.612, 38.864],
      [59.388, 78.804],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Chinatown Eastern Gate", "中华街东门"],
        note: [
          "Look southeast of Nagasaki Shinchi Chinatown, about 60 m away on the map.",
          "在折页上找一找，位于长崎新地中华街的东南侧，图上直线距离约60米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Nagasaki Shinchi Chinatown", "长崎新地中华街"],
        note: [
          "Find the pin northwest of Chinatown Eastern Gate, about 60 m away on the map.",
          "在折页上找一找，位于中华街东门的西北侧，图上直线距离约60米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Minato Park", "凑公园"],
        note: [
          "Look southwest of Nagasaki Shinchi Chinatown, about 100 m away on the map.",
          "在折页上找一找，位于长崎新地中华街的西南侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Tojin Yashiki Tenko-do", "唐人屋敷天后堂"],
        note: [
          "Find the pin southeast of Minato Park, about 200 m away on the map.",
          "在折页上找一找，位于凑公园的东南侧，图上直线距离约200米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "nagasaki-classic-5",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Spectacles Bridge on the Nakashima", "中岛川的眼镜桥"],
    blurb: [
      "Follow the Nakashima River between stone bridges, small parks and quiet shrines.",
      "沿中岛川穿行，在石桥、小公园和神社之间缓步。",
    ],
    coord: [129.879705, 32.748154],
    points: [
      [64.484, 29.989],
      [55.749, 76.715],
      [54.424, 78.804],
      [35.516, 21.196],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Uonomachi Park", "鱼之町公园"],
        note: [
          "Look north of Spectacles Bridge, about 190 m away on the map.",
          "在折页上找一找，位于眼镜桥的北侧，图上直线距离约190米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Spectacles Bridge", "眼镜桥"],
        note: [
          "Find the pin south of Uonomachi Park, about 190 m away on the map.",
          "在折页上找一找，位于鱼之町公园的南侧，图上直线距离约190米。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Nakashima River Park", "中岛川公园"],
        note: [
          "Look southwest of Spectacles Bridge, about 10 m away on the map.",
          "在折页上找一找，位于眼镜桥的西南侧，图上直线距离约10米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Izumo Taisha Nagasaki", "出云大社长崎分院"],
        note: [
          "Find the pin northwest of Nakashima River Park, about 270 m away on the map.",
          "在折页上找一找，位于中岛川公园的西北侧，图上直线距离约270米。",
        ],
        walk: 6,
        stay: 18,
      },
    ],
  },
  {
    id: "nagasaki-classic-6",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Temple row in Teramachi", "寺町的黄檗寺院"],
    blurb: [
      "Visit four temples along Nagasaki's eastern hillside, from Kofuku-ji to Sofuku-ji.",
      "沿长崎东侧山麓的寺町，从兴福寺步行到崇福寺。",
    ],
    coord: [129.883421, 32.746623],
    points: [
      [54.657, 21.196],
      [47.039, 58.504],
      [46.594, 66.492],
      [45.343, 78.804],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Kofuku-ji Temple", "兴福寺"],
        note: [
          "Look northeast of Chosho-ji Temple, about 530 m away on the map.",
          "在折页上找一找，位于长照寺的东北侧，图上直线距离约530米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Chosho-ji Temple", "长照寺"],
        note: [
          "Find the pin southwest of Kofuku-ji Temple, about 530 m away on the map.",
          "在折页上找一找，位于兴福寺的西南侧，图上直线距离约530米。",
        ],
        walk: 12,
        stay: 18,
      },
      {
        name: ["Kōtai-ji Temple", "晧台寺"],
        note: [
          "Look south of Chosho-ji Temple, about 100 m away on the map.",
          "在折页上找一找，位于长照寺的南侧，图上直线距离约100米。",
        ],
        walk: 2,
        stay: 18,
      },
      {
        name: ["Sofuku-ji Temple", "崇福寺"],
        note: [
          "Find the pin south of Kōtai-ji Temple, about 160 m away on the map.",
          "在折页上找一找，位于晧台寺的南侧，图上直线距离约160米。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "nagasaki-classic-7",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The sculptures of Peace Park", "和平公园的雕塑"],
    blurb: [
      "Walk the memorial gardens from the hypocenter toward sculptures sent in the hope of peace.",
      "从爆心地穿过纪念庭园，沿途看寄托和平愿望的雕塑。",
    ],
    coord: [129.863012, 32.775028],
    points: [
      [50.859, 78.804],
      [46.959, 32.241],
      [47.323, 30.36],
      [53.041, 21.196],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Atomic Bomb Hypocenter Park", "原子弹落下中心地公园"],
        note: [
          "Look south of Triumph of Peace Over War, about 240 m away on the map.",
          "在折页上找一找，位于和平战胜战争雕塑的南侧，图上直线距离约240米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Triumph of Peace Over War", "和平战胜战争雕塑"],
        note: [
          "Find the pin north of Atomic Bomb Hypocenter Park, about 240 m away on the map.",
          "在折页上找一找，位于原子弹落下中心地公园的北侧，图上直线距离约240米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Constellation Earth", "地球星座雕塑"],
        note: [
          "Look northeast of Triumph of Peace Over War, about 10 m away on the map.",
          "在折页上找一找，位于和平战胜战争雕塑的东北侧，图上直线距离约10米。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Nagasaki Peace Park", "长崎和平公园"],
        note: [
          "Find the pin northeast of Constellation Earth, about 80 m away on the map.",
          "在折页上找一找，位于地球星座雕塑的东北侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 18,
      },
    ],
  },
  {
    id: "nagasaki-classic-8",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The memorials of Urakami", "浦上的纪念地"],
    blurb: [
      "Pause at the one-legged torii and the surviving pillar from Urakami Cathedral.",
      "在独柱鸟居和浦上天主堂幸存的石柱前停步。",
    ],
    coord: [129.865234, 32.772346],
    points: [
      [55.432, 78.804],
      [47.067, 40.235],
      [44.568, 33.134],
      [50.784, 21.196],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["One-Legged Torii", "独柱鸟居"],
        note: [
          "Look southeast of Nagasaki Atomic Bomb Museum, about 650 m away on the map.",
          "在折页上找一找，位于长崎原爆资料馆的东南侧，图上直线距离约650米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Nagasaki Atomic Bomb Museum", "长崎原爆资料馆"],
        note: [
          "Find the pin northwest of One-Legged Torii, about 650 m away on the map.",
          "在折页上找一找，位于独柱鸟居的西北侧，图上直线距离约650米。",
        ],
        walk: 15,
        stay: 30,
      },
      {
        name: ["Urakami Cathedral's Pillar", "浦上天主堂遗柱"],
        note: [
          "Look northwest of Nagasaki Atomic Bomb Museum, about 140 m away on the map.",
          "在折页上找一找，位于长崎原爆资料馆的西北侧，图上直线距离约140米。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Urakami Christian Museum", "浦上基督徒资料馆"],
        note: [
          "Find the pin northeast of Urakami Cathedral's Pillar, about 280 m away on the map.",
          "在折页上找一找，位于浦上天主堂遗柱的东北侧，图上直线距离约280米。",
        ],
        walk: 6,
        stay: 30,
      },
    ],
  },
  {
    id: "nagasaki-classic-9",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The port and the old customhouse", "长崎港与旧海关"],
    blurb: [
      "Walk along Nagasaki's port from the old iron ball to the former customs building.",
      "从大波止铁球沿长崎港步行，到旧税关建筑前停步。",
    ],
    coord: [129.869449, 32.742976],
    points: [
      [53.608, 21.196],
      [48.996, 33.932],
      [46.392, 65.343],
      [47.549, 78.804],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Ohato Iron Ball", "大波止铁球"],
        note: [
          "Look northeast of Dejima Wharf, about 240 m away on the map.",
          "在折页上找一找，位于出岛码头的东北侧，图上直线距离约240米。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Dejima Wharf", "出岛码头"],
        note: [
          "Find the pin southwest of Ohato Iron Ball, about 240 m away on the map.",
          "在折页上找一找，位于大波止铁球的西南侧，图上直线距离约240米。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Nagasaki Seaside Park", "长崎水边之森公园"],
        note: [
          "Look south of Dejima Wharf, about 470 m away on the map.",
          "在折页上找一找，位于出岛码头的南侧，图上直线距离约470米。",
        ],
        walk: 11,
        stay: 12,
      },
      {
        name: ["Former Shimosagari Customs Office", "旧长崎税关下松派出所"],
        note: [
          "Find the pin south of Nagasaki Seaside Park, about 200 m away on the map.",
          "在折页上找一找，位于长崎水边之森公园的南侧，图上直线距离约200米。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "nagasaki-classic-10",
    code: "NGS",
    name: ["Nagasaki", "长崎"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Suwa Shrine and the old highway", "诹访神社与长崎街道"],
    blurb: [
      "Start at the hillside temples and pass through Nagasaki Park to Suwa Shrine.",
      "从山麓的寺院出发，穿过长崎公园走向诹访神社。",
    ],
    coord: [129.878748, 32.753647],
    points: [
      [14.5, 61.005],
      [38.084, 67.995],
      [77.893, 32.005],
      [85.5, 41.129],
    ],
    plate: "assets/classics/nagasaki.svg",
    stops: [
      {
        name: ["Fukusaiji Temple", "福济寺"],
        note: [
          "Look west of Shofuku-ji Temple, about 220 m away on the map.",
          "在折页上找一找，位于圣福寺的西侧，图上直线距离约220米。",
        ],
        walk: 0,
        stay: 18,
      },
      {
        name: ["Shofuku-ji Temple", "圣福寺"],
        note: [
          "Find the pin east of Fukusaiji Temple, about 220 m away on the map.",
          "在折页上找一找，位于福济寺的东侧，图上直线距离约220米。",
        ],
        walk: 5,
        stay: 18,
      },
      {
        name: ["Nagasaki Park", "长崎公园"],
        note: [
          "Look northeast of Shofuku-ji Temple, about 390 m away on the map.",
          "在折页上找一找，位于圣福寺的东北侧，图上直线距离约390米。",
        ],
        walk: 9,
        stay: 18,
      },
      {
        name: ["Suwa Shrine", "诹访神社"],
        note: [
          "Find the pin southeast of Nagasaki Park, about 80 m away on the map.",
          "在折页上找一找，位于长崎公园的东南侧，图上直线距离约80米。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
];
