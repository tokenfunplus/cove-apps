// Four-stop street editions, in printed order. Points are percentages of the bundled north-up plate.
export const streetEditions = [
  {
    id: "shanghai-w1",
    illustration: true,
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Plane trees of the French Quarter", "梧桐掩映的旧街区"],
    coord: [121.46479, 31.21401],
    points: [
      [47.826, 75.429],
      [52.174, 78.804],
      [49.121, 30.612],
      [49.231, 21.196],
    ],
    stops: [
      {
        name: ["Tianzifang", "田子坊"],
        note: [
          "Follow one brick lane off the main passage; look up for laundry rails above the shop signs.",
          "从主弄拐进一条砖墙支弄，抬头找招牌上方从住家窗口伸出的晾衣架。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Shanghai Liuli Art Museum", "琉璃艺术博物馆"],
        note: [
          "Follow the outline of the flower on the glass façade, then look for your reflection between petals.",
          "沿玻璃外墙上巨大的花朵看一圈，再在花瓣间找街景的倒影。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Sinan Books", "思南书局"],
        note: [
          "Look from the street at the bookshop windows; the shelves sit inside an old residential block.",
          "先从街上看书店的窗格，再看窗后的书架，想象这排旧住宅变成书店的过程。",
        ],
        walk: 16,
        stay: 12,
      },
      {
        name: ["Fuxing Park", "复兴公园"],
        note: [
          "Follow a straight avenue of plane trees to the clipped beds; notice where paths meet in symmetry.",
          "沿笔直的梧桐树道走向修剪整齐的花坛，在小径交汇处看左右对称的布局。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "shanghai-w2",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Gardens of the Old City", "老城厢的园林"],
    coord: [121.4903, 31.22891],
    points: [
      [17.038, 78.804],
      [15.082, 54.614],
      [27.872, 21.196],
      [84.918, 65.761],
    ],
    stops: [
      {
        name: ["City God Temple of Shanghai", "上海城隍庙"],
        note: [
          "Look above the market signs for the temple’s upturned eaves and the little figures along the ridge.",
          "越过市集招牌往上看，找城隍庙翘起的檐角和沿着屋脊排列的小像。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Yu Yuan Garden", "豫园"],
        note: [
          "Frame the pond through a rock opening; a few steps sideways change which pavilion fills the gap.",
          "从假山的洞口看池水，向旁边挪几步，观察洞口框住的亭子怎样变化。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Gucheng Park", "古城公园"],
        note: [
          "Follow the park edge where the tight lanes of the old town give way to open paths and trees.",
          "沿古城公园边缘走，留意老城厢密集的巷口怎样过渡到开阔的树下步道。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Shiliupu", "十六铺"],
        note: [
          "From the wharf, follow the bend of the Huangpu; compare low landing stages with Pudong across it.",
          "站在码头顺着黄浦江的转弯看，比较脚下低矮的泊船平台与对岸浦东的高楼。",
        ],
        walk: 12,
        stay: 12,
      },
    ],
  },
  {
    id: "shanghai-w3",
    code: "SHA",
    name: ["Shanghai", "上海"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Around People's Square", "人民广场的文化一圈"],
    coord: [121.47079, 31.23063],
    points: [
      [72.701, 78.804],
      [55.215, 55.25],
      [59.314, 21.196],
      [27.299, 29.502],
    ],
    stops: [
      {
        name: ["Shanghai Concert Hall", "上海音乐厅"],
        note: [
          "Look for the stone columns on the concert hall.",
          "找找音乐厅立面的石柱。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Shanghai Museum", "上海博物馆"],
        note: [
          "Trace the bronze-vessel silhouette of the museum.",
          "沿博物馆的青铜器轮廓描一圈。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["People's Square", "人民广场"],
        note: [
          "Stand where the civic square opens out.",
          "站到城市广场最开阔处。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Shanghai Grand Theatre", "上海大剧院"],
        note: [
          "Look up at the sweep of the theatre roof.",
          "抬头看大剧院屋顶向外展开。",
        ],
        walk: 8,
        stay: 20,
      },
    ],
  },
  {
    id: "beijing-w1",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["North of the palace walls", "宫墙以北"],
    coord: [116.39588, 39.92556],
    points: [
      [81.456, 78.804],
      [67.932, 21.196],
      [18.763, 69.841],
      [18.544, 46.024],
    ],
    stops: [
      {
        name: ["National Art Museum of China", "中国美术馆"],
        note: [
          "Stand back from the front steps until you can see the golden roof above the museum’s long façade.",
          "从美术馆正门台阶往后退，直到金色大屋顶和横向展开的立面同时进入视野。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Imperial City Wall Park", "皇城根遗址公园"],
        note: [
          "Follow the long strip of green along the former wall line; look for stonework beside the path.",
          "沿旧皇城墙走向形成的狭长绿地散步，留心小径旁露出的石作。",
        ],
        walk: 10,
        stay: 20,
      },
      {
        name: ["Jingshan Park", "景山公园"],
        note: [
          "From the hilltop, line up the Forbidden City roofs with the straight central axis to the south.",
          "登上景山后向南看，让故宫层层金瓦和笔直的中轴线在脚下排成一列。",
        ],
        walk: 17,
        stay: 20,
      },
      {
        name: ["Shouhuang Palace", "寿皇殿"],
        note: [
          "Look along the approach to the palace halls; the gates frame one roof after another on the axis.",
          "沿寿皇殿的轴线望过去，看看前一道门怎样框住后一道殿顶。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "beijing-w2",
    code: "BJS",
    name: ["Beijing", "北京"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Under the Lama Temple eaves", "雍和宫檐下"],
    coord: [116.40999, 39.94534],
    points: [
      [14.5, 34.051],
      [28.664, 55.376],
      [57.108, 42.318],
      [85.5, 65.949],
    ],
    stops: [
      {
        name: ["Imperial College", "国子监"],
        note: ["Look up at the glazed archway, then follow the axis to the square hall surrounded by water.", "抬头看琉璃牌坊，再顺中轴线看四面环水的辟雍大殿。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Beijing Temple of Confucius", "北京孔庙"],
        note: [
          "Look down the rows of stone steles: closely cut names turn each slab into a page of exam history.",
          "沿石碑列阵缓步，看密密刻下的姓名如何把每块石碑变成一页科举名录。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Lama Temple", "雍和宫"],
        note: [
          "Follow the succession of rooflines through the courtyards; notice the yellow glazed tiles.",
          "顺着重重院落向里望，留意一层又一层殿顶上泛光的黄色琉璃瓦。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Bailin Temple", "柏林寺"],
        note: [
          "From the hutong, trace the long temple wall to its gate and look for the roofs just above it.",
          "沿胡同的寺墙慢慢走到山门，抬头找墙头上方露出的殿宇屋脊。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-w1",
    illustration: true,
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Willows at West Lake", "西湖柳岸"],
    coord: [120.15291, 30.24496],
    points: [
      [56.288, 21.196],
      [49.567, 56.952],
      [51.553, 47.945],
      [43.712, 78.804],
    ],
    stops: [
      {
        name: ["Yongjin Bridge", "涌金桥"],
        note: [
          "Pause on the arched bridge and look from the bridge rail towards the open water of West Lake.",
          "停在涌金桥拱起的桥面，从桥栏间望向西湖，看近岸水道如何敞开。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["West Lake Museum", "西湖博物馆"],
        note: [
          "Look for the lake’s outline on a map or model, then match the long causeways to the water outside.",
          "在馆内地图或模型上找西湖轮廓，再到湖边对照跨过湖面的长堤。",
        ],
        walk: 9,
        stay: 20,
      },
      {
        name: ["Temple of the Qian Kings", "钱王祠"],
        note: [
          "Follow the temple axis through its gateways; look for the name of the Qian rulers on the plaques.",
          "沿钱王祠的院落中轴线走过门洞，留心匾额上与吴越钱氏有关的题字。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Orioles Singing in the Willows", "柳浪闻莺"],
        note: [
          "Step under the lakeside willows and look out through hanging branches towards the far hills.",
          "站到湖边柳树下，从垂向水面的柳枝间看远山和岸线。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "hangzhou-w2",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Markets beneath Wushan", "吴山脚下的市街"],
    coord: [120.16653, 30.24094],
    points: [
      [23.934, 21.196],
      [60.818, 62.733],
      [73.583, 78.804],
      [76.066, 36.772],
    ],
    stops: [
      {
        name: ["Zhu Bingren Bronze Art Museum", "朱炳仁铜雕艺术馆"],
        note: [
          "Find a patch of hammered bronze; move your head and watch its many dimples catch the light.",
          "找一处有锤纹的铜面，轻轻换个角度，看一枚枚凹痕怎样接住不同的光。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Drum Tower", "鼓楼"],
        note: [
          "Stand level with the passage through the tower: it frames the old street beneath the upper roof.",
          "站到鼓楼通道的轴线上，让下层门洞框出老街，再抬头看上层屋檐。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Hu Xueyan Residence", "胡雪岩故居"],
        note: [
          "In the house garden, compare the dark timber corridors against the pale rockery and its reflections.",
          "在宅园里比较深色木廊与浅色假山，再看水里的倒影如何把两者连起来。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Deshou Palace Museum", "德寿宫遗址博物馆"],
        note: [
          "Look from excavated foundations to the reconstruction to see how a palace footprint becomes a hall.",
          "先看发掘出的基址，再看复原展示，试着用柱位想象一座殿堂的宽度。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "hangzhou-w3",
    code: "HGH",
    name: ["Hangzhou", "杭州"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Into the Lingyin valley", "寻访灵隐山谷"],
    coord: [120.09639, 30.24212],
    points: [
      [85.5, 47.957],
      [58.897, 42.266],
      [57.727, 32.599],
      [14.5, 67.401],
    ],
    stops: [
      {
        name: ["Qinglin Cave", "青林洞"],
        note: [
          "Let your eyes adjust to the rock shade, then look for the figures carved into the limestone.",
          "让眼睛适应洞口的阴影，再沿石灰岩表面寻找从山体中凿出的造像。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hall of the Heavenly Kings", "天王殿"],
        note: [
          "Look into the side bays from the doorway; notice the different objects held by the guardians.",
          "从门口看向两侧，留心天王手中各不相同的器物。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Lingyin Temple", "灵隐寺"],
        note: [
          "From the courtyard, follow the tall hall's roof tier by tier before looking into the dim interior.",
          "在庭院里沿着大殿高高的屋顶逐层向上看，再把视线移回幽暗的殿内。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Yongfu Temple", "永福寺"],
        note: ["Follow the uphill turns between trees; at each landing a different temple roof comes into view.", "沿林间山路转过弯，在每一段平台回望，看不同殿顶从树木间露出来。"],
        walk: 10,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-w1",
    illustration: true,
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Behind the Drum Tower", "鼓楼背后的巷子"],
    coord: [108.93835, 34.26341],
    points: [
      [59.712, 78.804],
      [59.8, 30.296],
      [59.325, 21.196],
      [40.2, 44.371],
    ],
    stops: [
      {
        name: ["Xi'an Drum Tower Museum", "西安鼓楼"],
        note: [
          "Look at the deep red columns and the stacked eaves above the stone base of the Drum Tower.",
          "从石砌高台向上看，找鼓楼深红的柱列和一层层伸出的屋檐。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Beiyuanmen Pedestrian Street", "北院门"],
        note: [
          "Look along the shopfronts for bread ovens and hand-worked dough; listen for the rhythm of chopping.",
          "沿北院门的铺面看烤炉、面团和案板，再听听此起彼伏的切剁声。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Gao Family Courtyard", "高家大院"],
        note: [
          "Look through successive doorways for the next courtyard, then pick out a carved wooden window panel.",
          "从一道道门框向里看接续的院落，再挑一扇木花窗仔细辨认纹样。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["The Great Mosque of Xi'an", "西安清真大寺"],
        note: [
          "Follow the Chinese-style courtyard axis towards the prayer hall and look for Arabic calligraphy.",
          "顺着中式庭院的轴线向礼拜殿望去，在建筑题刻中寻找阿拉伯文书法。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-w2",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Around the Wild Goose Pagoda", "大雁塔周边"],
    coord: [108.96015, 34.21976],
    points: [
      [44.742, 21.196],
      [44.146, 52.214],
      [44.261, 78.804],
      [55.854, 58.13],
    ],
    stops: [
      {
        name: ["Dayan Pagoda North Plaza", "大雁塔北广场"],
        note: [
          "Use the long north plaza as a sightline; the brick pagoda stands beyond the fountain terraces.",
          "沿北广场的长轴线向南看，大雁塔的砖色轮廓立在喷泉平台尽头。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Big Wild Goose Pagoda", "大雁塔"],
        note: [
          "Count the square tiers and compare their narrowing width with the arched openings on each face.",
          "从塔底向上数方形塔层，看层层收窄的塔身与每面开出的拱券洞口。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Dayan Pagoda South Plaza", "大雁塔南广场"],
        note: [
          "Look past the statue of Xuanzang to the pagoda behind him; try framing the two silhouettes together.",
          "从玄奘像前望向背后的大雁塔，试着把人像与塔身的轮廓框在一起。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Tang Da Ci'en Temple Heritage Park", "唐大慈恩寺遗址公园"],
        note: [
          "Follow the garden paths until a gap in the planting gives you a side view of the pagoda.",
          "沿遗址公园的小径找一处树间空隙，从侧面看大雁塔怎样高出树冠。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "xian-w3",
    code: "SIA",
    name: ["Xi'an", "西安"],
    country: ["China", "中国"],
    region: "asia",
    title: ["Inside the south gate", "南门以内"],
    coord: [108.94635, 34.25479],
    points: [
      [24.804, 78.804],
      [40.693, 55.129],
      [62.166, 45.919],
      [75.196, 21.196],
    ],
    stops: [
      {
        name: ["Yongning Gate", "永宁门"],
        note: [
          "Look along the gate passage; the depth of its walls is easier to read from inside the arch.",
          "从城门拱洞里向外看，比较近处与远处洞口的大小，体会城墙的厚度。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Shuyuanmen", "书院门"],
        note: [
          "Look for brushes hanging tip-down outside the calligraphy shops beneath the street archway.",
          "走过书院门牌楼，在书画店门口找笔尖朝下悬着的一排排毛笔。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Xi'an Stele Forest Museum", "西安碑林博物馆"],
        note: [
          "Compare a black-and-white rubbing with a cut stone inscription to see how carved lines print.",
          "对照黑白拓片与石上的刻痕，看刀刻出的凹线如何在纸上变成白字。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Wolong Temple", "卧龙寺"],
        note: [
          "From the lane, look from the gate up to the tiled ridges tucked into this busy city block.",
          "在巷中从寺门向上看，找藏在热闹街区里的层层瓦脊。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "kyoto-w1",
    illustration: true,
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Arashiyama by the river", "岚山河畔"],
    coord: [135.673, 35.01532],
    points: [
      [67.74, 78.804],
      [32.26, 57.955],
      [46.808, 39.939],
      [32.26, 21.196],
    ],
    stops: [
      {
        name: ["Fukuda Art Museum", "福田美术馆"],
        note: [
          "Follow the lattice-like lines on the glass façade against the river and hills reflected in it.",
          "顺着玻璃外墙上格纹般的线条看，留意河流与山影怎样映在纹样之间。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Arashiyama Park", "岚山公园"],
        note: [
          "Follow the riverbank until Togetsukyo Bridge comes into view against Arashiyama’s wooded slope.",
          "沿河岸走到能看见渡月桥的位置，让桥面和岚山覆着树林的山坡重叠。",
        ],
        walk: 13,
        stay: 20,
      },
      {
        name: ["Sōgenchi Garden", "曹源池庭园"],
        note: [
          "From the pond edge, see where garden stones end and the distant hillside completes the composition.",
          "从池边寻找园石与远山相接之处，看庭园怎样把后方山坡也收入景中。",
        ],
        walk: 8,
        stay: 20,
      },
      {
        name: ["Arashiyama Bamboo Forest", "岚山竹林"],
        note: [
          "Look up between two rows of bamboo; wind moves the crowns while the stems stay almost still.",
          "在两排竹子之间抬头，留意风怎样摇动竹梢，而近处竹竿几乎不动。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "kyoto-w2",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Galleries beside the Okazaki canal", "冈崎水畔的展馆"],
    coord: [135.78184, 35.01335],
    points: [
      [17.772, 32.308],
      [40.658, 78.804],
      [82.228, 71.527],
      [76.334, 21.196],
    ],
    stops: [
      {
        name: ["Hosomi Museum", "细见美术馆"],
        note: [
          "Follow the descent to the museum courtyard; daylight reaches the galleries from the open centre.",
          "沿入口向庭院下行，看看自然光怎样从敞开的中庭照入下层。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Kyoto Museum of Traditional Crafts", "京都传统产业博物馆"],
        note: [
          "Pick one Kyoto craft display and match the finished pattern to the tools used to produce it.",
          "选一组京都传统工艺展示，在成品纹样和制作工具之间找出对应关系。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Kyoto City KYOCERA Museum of Art", "京都市京瓷美术馆"],
        note: [
          "Approach the low glass entrance and look up at the older brick frontage rising above it.",
          "走向低低的玻璃入口，再抬头看上方旧馆的砖色立面，两者就在同一条轴线上。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Okazaki Park", "冈崎公园"],
        note: [
          "From the open park, frame the great red torii between the trees along the approach to Heian Shrine.",
          "从公园开阔处向平安神宫参道望去，在两侧树木之间找那座朱红大鸟居。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "kyoto-w3",
    code: "KYO",
    name: ["Kyoto", "京都"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Crafts behind Karasuma", "乌丸街后的工艺"],
    coord: [135.7573, 35.00761],
    points: [
      [32.34, 21.196],
      [41.625, 42.45],
      [53.178, 78.804],
      [67.66, 67.032],
    ],
    stops: [
      {
        name: ["Kyoto Shibori Museum", "京都绞缬工艺馆"],
        note: [
          "Look for patterns made by binding and dyeing cloth.",
          "寻找扎结染布形成的花纹。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Onishi Seiwemon Museum", "大西清右卫门美术馆"],
        note: [
          "Find the museum of iron kettles for tea.",
          "寻找收藏茶釜的美术馆。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Kyoto Art Center", "京都艺术中心"],
        note: [
          "Recognize a former school in today's arts centre.",
          "在艺术中心辨认旧校舍的模样。",
        ],
        walk: 8,
        stay: 20,
      },
      {
        name: ["Misayama Park", "御射山公园"],
        note: [
          "Pause at the small neighbourhood park.",
          "在街区小公园停一停。",
        ],
        walk: 6,
        stay: 20,
      },
    ],
  },
  {
    id: "tokyo-w1",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The museum hill of Ueno", "上野的博物馆之丘"],
    coord: [139.77499, 35.71647],
    points: [
      [51.61, 78.804],
      [56.112, 62.516],
      [43.768, 44.121],
      [56.232, 21.196],
    ],
    stops: [
      {
        name: ["Tokyo Bunka Kaikan", "东京文化会馆"],
        note: [
          "Trace the great concrete roof as it projects beyond the glass entrance of the concert hall.",
          "沿音乐厅入口的玻璃墙向上看，找厚重混凝土屋顶伸出门厅的部分。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["The National Museum of Western Art", "国立西洋美术馆"],
        note: [
          "Look beneath the raised museum block; the concrete columns leave an open passage under the gallery.",
          "从美术馆架起的展厅往下看，辨认底层混凝土立柱之间留出的通道。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Tokyo Metropolitan Art Museum", "东京都美术馆"],
        note: [
          "Walk down towards the entrance and see how the red-brick galleries sit below the park paths.",
          "沿入口坡道往下走，回头看红砖展厅如何嵌在公园步道以下。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Tokyo National Museum", "东京国立博物馆"],
        note: [
          "Face the Honkan and compare its Japanese-style tiled roof with the formal stone entrance below.",
          "面向本馆，把日式瓦顶与下方对称、厚重的入口放在一起看。",
        ],
        walk: 6,
        stay: 20,
      },
    ],
  },
  {
    id: "tokyo-w2",
    code: "TYO",
    name: ["Tokyo", "东京"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Ginza stages and gallery windows", "银座剧场与画廊橱窗"],
    coord: [139.7658, 35.67184],
    points: [
      [44.119, 78.804],
      [44.621, 48.16],
      [54.453, 65.694],
      [55.881, 21.196],
    ],
    stops: [
      {
        name: ["Kanze Noh Theater", "观世能乐堂"],
        note: [
          "Look at the square Noh stage and its narrow bridgeway, the path performers use to enter the scene.",
          "看看方形的能舞台和一侧狭长的桥挂，演员正是沿这条通道进入场景。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Seiko Museum", "精工博物馆"],
        note: [
          "Look for the tall clock outside, then compare a watch dial with the gearwork that drives it.",
          "先在馆外找高高的钟，再比较表盘上的刻度与驱动它的齿轮。",
        ],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Akio Nagasawa Gallery", "长泽章生画廊"],
        note: [
          "Choose one photograph and look at its edges; notice where the photographer cuts off the scene.",
          "在长泽章生画廊选一张照片，从四条边缘看摄影师在哪里截断了现场。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Chibata Etsuko Gallery", "千叶田悦子画廊"],
        note: [
          "At the gallery entrance, read the exhibition card and see which detail of the work it singles out.",
          "在千叶田悦子画廊入口读展签，再回看作品，找展签特别指出的那个细节。",
        ],
        walk: 9,
        stay: 20,
      },
    ],
  },
  {
    id: "osaka-w1",
    illustration: true,
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Along the Dotonbori canal", "道顿堀水巷"],
    coord: [135.50171, 34.66837],
    points: [
      [64.957, 76.024],
      [60.808, 78.804],
      [35.043, 54.722],
      [42.924, 21.196],
    ],
    stops: [
      {
        name: ["Hozenji Temple", "法善寺"],
        note: [
          "Look for the moss-covered figure of Fudo Myoo; water offered by visitors keeps the surface green.",
          "找一找浑身苔绿的不动明王像，留心参拜者浇下的水怎样沿苔面流淌。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Kamigata Ukiyo-e Museum", "上方浮世绘馆"],
        note: [
          "Look closely at a kabuki actor print: a brow or a mouth can identify a role before the costume does.",
          "仔细看一张歌舞伎演员版画，留意眉形与嘴角怎样在戏服之外表现角色。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Osaka Shochikuza Theatre", "大阪松竹座"],
        note: [
          "Step back to fit the great arched entrance into view above the theatre’s busy street frontage.",
          "在街对面后退几步，看松竹座标志性的拱形正面怎样高出道顿堀的店招。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Ebisu Bridge", "戎桥"],
        note: [
          "From the bridge, look along the canal at the billboards and their broken reflections on the water.",
          "从戎桥沿运河望去，比较两岸巨幅广告和水面上被波纹打碎的倒影。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "osaka-w2",
    illustration: true,
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Inside the castle moats", "大阪城护城河边"],
    coord: [135.52567, 34.68678],
    points: [
      [18.591, 28.787],
      [49.456, 78.804],
      [45.521, 26.163],
      [81.409, 21.196],
    ],
    stops: [
      {
        name: ["Nishinomaru Garden", "西之丸庭园"],
        note: [
          "Find an opening in the trees where the castle keep appears above the lawn and moat walls.",
          "在树间找一道空隙，让天守阁从草坪与护城河的石垣上方露出来。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Sakuramon Masugata no Kyoseki", "樱门巨石"],
        note: [
          "Stand back from the huge stone face and find the small joints that mark its actual edges.",
          "从樱门巨石前后退几步，找细细的接缝，看看这一整块石头的边缘到底在哪里。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Osaka Castle", "大阪城天守阁"],
        note: ["Look for the golden ornaments against the green roofs, then compare them with the rough stone base.", "找绿色屋顶上的金色装饰，再和下方粗粝、厚重的石台基对照。"],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Plum Grove", "梅林"],
        note: ["Look between the low plum branches for a framed glimpse of the keep beyond the grove.", "从梅树低垂的枝条之间望出去，找被枝干框住的远处天守阁。"],
        walk: 5,
        stay: 20,
      },
    ],
  },
  {
    id: "osaka-w3",
    code: "OSA",
    name: ["Osaka", "大阪"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Shinsekai below the tower", "通天阁下的新世界"],
    coord: [135.50708, 34.65155],
    points: [
      [44.061, 50.884],
      [24.732, 68.296],
      [34.886, 21.196],
      [75.268, 78.804],
    ],
    stops: [
      {
        name: ["Asahi Theater", "朝日剧场"],
        note: [
          "Check the theatre posters for the troupe and compare the stage costumes with the street outside.",
          "看看朝日剧场门前的剧团海报，比较舞台服饰和门外新世界街头的色彩。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Billiken shrine", "比利肯神社"],
        note: [
          "Find Billiken’s upturned feet and compare their polished soles with the rest of the seated figure.",
          "找比利肯向上翘起的双脚，比较被摸亮的脚底与坐像其他部位的光泽。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Tsūtenkaku", "通天阁"],
        note: [
          "Sight along the Shinsekai street signs until the steel tower rises clear above them.",
          "顺着新世界街头层层叠叠的招牌往上望，看通天阁的钢塔在哪里露出完整轮廓。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Tennoji Park", "天王寺公园"],
        note: [
          "From the park lawn, turn towards the city and see the high-rises above the tree line.",
          "从天王寺公园草坪转身望向市区，看高楼怎样从一片树冠后升起。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "nara-w1",
    illustration: true,
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["The great gates of Todai-ji", "东大寺的山门"],
    coord: [135.83912, 34.68611],
    points: [
      [46.27, 58.223],
      [53.334, 78.804],
      [50.755, 47.686],
      [53.73, 21.196],
    ],
    stops: [
      {
        name: ["Isuien Garden", "依水园"],
        note: ["At the water’s edge, see how the garden’s rocks and distant wooded hills share one horizon.", "站在依水园池边，看近处园石与远处林木覆盖的山丘如何构成同一片景色。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Nandaimon Gate", "东大寺南大门"],
        note: [
          "Look to either side of the immense wooden gate for the muscular guardian figures in its bays.",
          "走近南大门，从巨大木柱间望向两侧，观察金刚力士像扭转的肩膀和手势。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Tōdai-ji museum", "东大寺博物馆"],
        note: [
          "Compare the folds in a Buddhist figure’s robe with its face; the carving changes depth at each.",
          "挑一尊佛像，比较衣褶与面部的雕刻深浅，留意光影怎样落在不同部位。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Great Buddha Hall", "东大寺大佛殿"],
        note: [
          "Stand back to see the hall’s full breadth, then compare the doorway with the seated Buddha within.",
          "先退后看大佛殿整个正面的宽度，再从门口向里比较门扉与坐佛的尺度。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "nara-w2",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Across Nara Park", "穿过奈良公园"],
    coord: [135.83596, 34.68211],
    points: [
      [14.5, 52.913],
      [25.585, 43.664],
      [59.099, 34.736],
      [85.5, 65.264],
    ],
    stops: [
      {
        name: ["Uneme Shrine", "采女神社"],
        note: [
          "From Sarusawa Pond, look back at the shrine on the bank and its unusual orientation to the water.",
          "从猿泽池边回望采女神社，留意神社与池水之间不同寻常的朝向。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Five-storied Pagoda", "兴福寺五重塔"],
        note: [
          "Read the restoration display for the pagoda’s five roof tiers while the tower is under repair.",
          "五重塔修缮期间可看现场说明图，沿图数出五道屋檐，比较各层的出挑宽度。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Nara National Museum", "奈良国立博物馆"],
        note: [
          "Compare the Western-style museum building with the wooden temple roofs around the park.",
          "在公园里比较奈良国立博物馆西式馆舍的立面与周围寺院的木构屋顶。",
        ],
        walk: 11,
        stay: 12,
      },
      {
        name: ["Kasugano Lawn", "春日野园地"],
        note: [
          "Look over the open grass towards the rising wooded slopes; deer often graze along this edge.",
          "从开阔草地向林木覆盖的山坡望去，留心草地与树林交界处觅食的鹿。",
        ],
        walk: 10,
        stay: 12,
      },
    ],
  },
  {
    id: "nara-w3",
    code: "NAR",
    name: ["Nara", "奈良"],
    country: ["Japan", "日本"],
    region: "asia",
    title: ["Naramachi shopfronts", "奈良町老铺"],
    coord: [135.8294, 34.67692],
    points: [
      [48.322, 78.804],
      [71.149, 23.259],
      [69.042, 41.722],
      [28.851, 21.196],
    ],
    stops: [
      {
        name: ["Gangō-ji Temple", "元兴寺"],
        note: [
          "Look closely at the roof tiles: bands of older tiles break the regular pattern of the temple roof.",
          "仔细看元兴寺的瓦顶，找颜色、形状不同的老瓦怎样打破整齐的瓦行。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Naramachi Nigiwai-no-Ie", "奈良町热闹之家"],
        note: [
          "Look from the street through the narrow frontage into the long, deep rooms of this merchant house.",
          "从街上透过窄窄的门面往里看，奈良町商家的房间一间接一间向纵深延伸。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Naramachi Museum", "奈良町资料馆"],
        note: [
          "Look for the little red monkey charms hanging at the entrance, a distinctive sight in Naramachi.",
          "在资料馆入口找红色小猴护符，这也是奈良町许多住宅门前特有的景象。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Naramachi Mechanical Toy Museum", "奈良町机械玩具馆"],
        note: [
          "Watch a wooden toy move and trace the link between the part you turn and the figure that responds.",
          "看一件木制机关玩具动起来，沿着传动部件找出手转动之处与小人动作的联系。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "paris-w1",
    code: "PAR",
    name: ["Paris", "巴黎"],
    country: ["France", "法国"],
    region: "europe",
    title: ["Montmartre on foot", "蒙马特山间小路"],
    coord: [2.33917, 48.88718],
    points: [
      [31.482, 38.809],
      [49.051, 74.144],
      [60.416, 78.804],
      [68.518, 21.196],
    ],
    stops: [
      {
        name: ["Théatre Lepic", "勒皮克剧院"],
        note: [
          "Find the theatre named for Rue Lepic.",
          "在勒皮克街寻找同名剧院。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["place Jean-Baptiste-Clément", "克莱芒广场"],
        note: [
          "Pause in the square named for the songwriter Clément.",
          "在以词作家克莱芒为名的广场停一停。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Dalí Paris", "达利美术馆"],
        note: [
          "Find a surrealist collection on the Montmartre hill.",
          "在蒙马特山上寻找超现实主义收藏。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Musée de Montmartre", "蒙马特博物馆"],
        note: [
          "End with the museum of the artists' hill.",
          "在记录艺术家山丘历史的博物馆结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "paris-w2",
    code: "PAR",
    name: ["Paris", "巴黎"],
    country: ["France", "法国"],
    region: "europe",
    title: ["Courtyards of the Marais", "玛黑区的庭院"],
    coord: [2.36261, 48.85792],
    points: [
      [52.082, 40.696],
      [47.749, 78.804],
      [40.144, 42.256],
      [59.856, 21.196],
    ],
    stops: [
      {
        name: ["square Georges-Cain", "乔治·凯恩花园"],
        note: [
          "Look for a pocket of green named for Georges Cain.",
          "寻找以乔治·凯恩为名的小花园。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Carnavalet Museum", "卡纳瓦莱博物馆"],
        note: [
          "Enter the city history museum's courtyard.",
          "走进城市历史博物馆的庭院。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Jardin Lazare-Rachline", "拉扎尔·拉什利纳花园"],
        note: [
          "Find the garden named for Lazare Rachline.",
          "寻找以拉扎尔·拉什利纳为名的花园。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["square Léopold-Achille", "莱奥波尔·阿希尔花园"],
        note: [
          "End in the square that bears Achille's name.",
          "在莱奥波尔·阿希尔花园收尾。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "lyon-w1",
    code: "LYS",
    name: ["Lyon", "里昂"],
    country: ["France", "法国"],
    region: "europe",
    title: ["The ridge of Fourvière", "富维耶山脊"],
    coord: [4.82309, 45.76195],
    points: [
      [49.112, 21.196],
      [43.278, 62.066],
      [52.559, 69.924],
      [56.722, 78.804],
    ],
    stops: [
      {
        name: ["Esplanade de Fourvière", "富维耶观景平台"],
        note: [
          "Start at the terrace overlooking Lyon.",
          "从俯瞰里昂的平台出发。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Religious art museum of Fourvière", "富维耶宗教艺术博物馆"],
        note: [
          "Find the collection of sacred art on the ridge.",
          "寻找山脊上的宗教艺术收藏。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Parc des Hauteurs", "高地公园"],
        note: ["Follow the upper park paths.", "沿高地公园的小径走。"],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Jardin du Rosaire", "玫瑰园"],
        note: ["Descend through the rosary garden.", "穿过玫瑰园下行。"],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "lyon-w2",
    code: "LYS",
    name: ["Lyon", "里昂"],
    country: ["France", "法国"],
    region: "europe",
    title: ["Silk hillside of Croix-Rousse", "红十字山的丝织街"],
    coord: [4.83449, 45.7708],
    points: [
      [47.165, 58.301],
      [42.486, 78.804],
      [43.887, 44.904],
      [57.514, 21.196],
    ],
    stops: [
      {
        name: ["Galerie Le Réverbère", "路灯画廊"],
        note: [
          "Find the photography gallery named for a street lamp.",
          "寻找以路灯为名的摄影画廊。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Square de l'Abbé Rozier", "罗齐耶广场"],
        note: [
          "Pause in the square named for Abbé Rozier.",
          "在以罗齐耶神父为名的广场停一停。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Théâtre des Clochards Célestes", "天外流浪者剧院"],
        note: ["Look for the small hillside theatre.", "寻找山坡上的小剧场。"],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Jardin Villemanzy", "维尔曼济花园"],
        note: [
          "End with the city view from the terraced garden.",
          "在阶地花园远望里昂。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "bordeaux-w1",
    illustration: true,
    code: "BOD",
    name: ["Bordeaux", "波尔多"],
    country: ["France", "法国"],
    region: "europe",
    title: ["The port's stone crescents", "月亮港的石砌广场"],
    coord: [-0.57206, 44.84244],
    points: [
      [32.472, 45.177],
      [28.868, 78.804],
      [60.272, 57.78],
      [71.132, 21.196],
    ],
    stops: [
      {
        name: ["Grand Théâtre de Bordeaux", "波尔多大剧院"],
        note: [
          "Start under the columns of the Grand Théâtre.",
          "从大剧院的列柱前出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Galerie Bordelaise", "波尔多拱廊"],
        note: [
          "Look through the covered shopping passage.",
          "向有顶购物拱廊里望一眼。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Palais de la Bourse", "交易所宫"],
        note: [
          "Face the Exchange on the riverside square.",
          "在河畔广场面向交易所宫。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Parc fleuri du Miroir d'eau", "水镜花园"],
        note: [
          "Compare the waterfront façades with their reflections.",
          "观察水畔立面的倒影。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "bordeaux-w2",
    code: "BOD",
    name: ["Bordeaux", "波尔多"],
    country: ["France", "法国"],
    region: "europe",
    title: ["From Aquitaine to Saint-Michel", "从阿基坦博物馆走到圣米歇尔"],
    coord: [-0.57052, 44.83384],
    points: [
      [22.146, 21.196],
      [44.371, 68.158],
      [40.5, 78.804],
      [77.854, 43.021],
    ],
    stops: [
      {
        name: ["Aquitaine Museum", "阿基坦博物馆"],
        note: [
          "Find the museum named for Aquitaine.",
          "找到以阿基坦为名的博物馆。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Le Puits du Mirail", "米拉伊古井"],
        note: [
          "Look for the old well on Rue du Mirail.",
          "在米拉伊街寻找古井。",
        ],
        walk: 8,
        stay: 20,
      },
      {
        name: ["Théâtre Victoire", "胜利剧院"],
        note: [
          "Pass the small theatre near Place de la Victoire.",
          "经过胜利广场附近的小剧院。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Saint-Michel Basilica", "圣米歇尔圣殿"],
        note: [
          "Finish at the basilica in Saint-Michel.",
          "在圣米歇尔圣殿前收尾。",
        ],
        walk: 11,
        stay: 12,
      },
    ],
  },
  {
    id: "bordeaux-w3",
    code: "BOD",
    name: ["Bordeaux", "波尔多"],
    country: ["France", "法国"],
    region: "europe",
    title: ["From Quinconces to the gardens", "从梅花广场到花园"],
    coord: [-0.57895, 44.84794],
    points: [
      [68.082, 78.804],
      [53.714, 27.731],
      [44.606, 21.196],
      [31.918, 46.422],
    ],
    stops: [
      {
        name: ["Monument aux Girondins", "吉伦特派纪念碑"],
        note: [
          "Find the tall monument to the Girondins.",
          "辨认高耸的吉伦特派纪念碑。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Jardin Public", "公共花园"],
        note: ["Enter the city's public garden.", "走入城市公共花园。"],
        walk: 9,
        stay: 20,
      },
      {
        name: ["Jardin botanique du Jardin Public", "植物园"],
        note: [
          "Look for the botanical collection within the gardens.",
          "在花园内寻找植物收藏区。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Palais Gallien", "加利安宫遗址"],
        note: [
          "End at the remains of the Roman amphitheatre.",
          "在古罗马圆形剧场遗址结束。",
        ],
        walk: 6,
        stay: 20,
      },
    ],
  },
  {
    id: "london-w1",
    code: "LON",
    name: ["London", "伦敦"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["Backstage in Covent Garden", "考文特花园剧场街"],
    coord: [-0.12649, 51.51368],
    points: [
      [34.199, 78.804],
      [54.188, 46.919],
      [65.218, 21.196],
      [65.801, 30.467],
    ],
    stops: [
      {
        name: ["Ambassadors Theatre", "大使剧院"],
        note: [
          "Find the Ambassadors' playhouse in the West End.",
          "在西区寻找大使剧院。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Cambridge Theatre", "剑桥剧院"],
        note: [
          "Look up at the Cambridge Theatre at Seven Dials.",
          "在七面钟路口抬头看剑桥剧院。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Seven Dials Market", "七面钟市场"],
        note: [
          "Walk into the market by the seven-way junction.",
          "走进七路交会处的市集。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Donmar Warehouse", "唐马仓库剧院"],
        note: [
          "End at the warehouse turned theatre.",
          "在由仓库改建的剧院结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "london-w2",
    code: "LON",
    name: ["London", "伦敦"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["The South Kensington museums", "南肯辛顿博物馆区"],
    coord: [-0.17349, 51.49641],
    points: [
      [64.008, 78.804],
      [63.976, 32.713],
      [35.992, 41.094],
      [44.526, 21.196],
    ],
    stops: [
      {
        name: ["Thurloe Square", "瑟洛广场"],
        note: [
          "Start in the small square by South Kensington station.",
          "从南肯辛顿站旁的小广场起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Victoria and Albert Museum", "维多利亚与艾尔伯特博物馆"],
        note: [
          "Look for the collection of art, craft and design.",
          "寻找艺术、工艺和设计的收藏馆。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Natural History Museum", "自然历史博物馆"],
        note: [
          "Trace an arch on the natural history museum façade.",
          "在自然历史博物馆立面描一段拱线。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Science Museum", "科学博物馆"],
        note: [
          "End at the museum devoted to science and engineering.",
          "在以科学和工程为主题的博物馆结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "edinburgh-w1",
    code: "EDI",
    name: ["Edinburgh", "爱丁堡"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["The terraces of New Town", "新城联排屋"],
    coord: [-3.19902, 55.95353],
    points: [
      [60.922, 78.804],
      [53.2, 63.806],
      [39.078, 55.738],
      [54.233, 21.196],
    ],
    stops: [
      {
        name: ["Royal Scottish Academy Building", "苏格兰皇家学院"],
        note: [
          "Face the academy building at the foot of the Mound.",
          "在土丘路脚下正对皇家学院。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Assembly Rooms", "集会厅"],
        note: [
          "Look along the frontage of the old assembly rooms.",
          "沿老集会厅的正面望过去。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Hill Street Theatre", "山街剧院"],
        note: ["Find a playhouse on Hill Street.", "在山街寻找剧院。"],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Open Eye Gallery", "开眼画廊"],
        note: [
          "Finish at the gallery with an eye in its name.",
          "在名字带「眼」的画廊结束。",
        ],
        walk: 8,
        stay: 20,
      },
    ],
  },
  {
    id: "edinburgh-w2",
    code: "EDI",
    name: ["Edinburgh", "爱丁堡"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["Calton Hill silhouettes", "卡尔顿山的剪影"],
    coord: [-3.18324, 55.95522],
    points: [
      [40.444, 21.196],
      [49.422, 63.441],
      [59.556, 69.486],
      [55.236, 78.804],
    ],
    stops: [
      {
        name: ["Edinburgh Playhouse", "爱丁堡剧院"],
        note: [
          "Start at the Playhouse below Calton Hill.",
          "从卡尔顿山下的剧院起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Collective Gallery", "集体画廊"],
        note: [
          "Find the gallery in the old observatory grounds.",
          "在旧天文台园地寻找画廊。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["National Monument of Scotland", "苏格兰国家纪念碑"],
        note: [
          "Count the columns of Scotland's national monument.",
          "数一数苏格兰国家纪念碑的石柱。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Nelson Monument", "纳尔逊纪念碑"],
        note: [
          "Look for the tower honouring Nelson.",
          "寻找纪念纳尔逊的高塔。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "bath-w1",
    illustration: true,
    code: "BTH",
    name: ["Bath", "巴斯"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["Steam and stone by Bath Abbey", "巴斯修道院旁的温泉石街"],
    coord: [-2.35951, 51.38106],
    points: [
      [47.21, 78.804],
      [38.478, 43.638],
      [47.752, 50.699],
      [61.522, 21.196],
    ],
    stops: [
      {
        name: ["Bath World Heritage Centre", "巴斯世界遗产中心"],
        note: [
          "Start with the World Heritage display.",
          "从世界遗产展示中心起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Grand Pump Room", "大泵房"],
        note: [
          "Find the room where visitors took the waters.",
          "寻找昔日饮用泉水的泵房。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Roman Baths", "罗马浴场"],
        note: [
          "Trace the edge of the ancient bathing complex.",
          "沿罗马浴场建筑群的边缘走。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Bath Abbey", "巴斯修道院"],
        note: [
          "Look up at the abbey above the bath buildings.",
          "抬头看浴场旁的修道院。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "bath-w2",
    code: "BTH",
    name: ["Bath", "巴斯"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["Circus to the Royal Crescent", "从圆形广场到皇家新月楼"],
    coord: [-2.36448, 51.38617],
    points: [
      [68.264, 30.668],
      [79.912, 38.41],
      [50.667, 78.804],
      [20.088, 21.196],
    ],
    stops: [
      {
        name: ["Museum of East Asian Art", "东亚艺术博物馆"],
        note: ["Find the collection of East Asian arts.", "寻找东亚艺术藏品。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Bath Assembly Rooms", "巴斯集会厅"],
        note: ["Study the Georgian assembly rooms.", "观察乔治时代集会厅。"],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Georgian Garden", "乔治时代花园"],
        note: [
          "Look for the reconstructed townhouse garden.",
          "寻找复原的联排住宅花园。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["No. 1 Royal Crescent", "皇家新月楼一号"],
        note: [
          "Finish at the first house on the crescent.",
          "在皇家新月楼第一号收尾。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "bath-w3",
    code: "BTH",
    name: ["Bath", "巴斯"],
    country: ["United Kingdom", "英国"],
    region: "europe",
    title: ["Pulteney's river bend", "普尔特尼桥的河湾"],
    coord: [-2.35702, 51.3836],
    points: [
      [41.228, 78.804],
      [45.745, 72.88],
      [52.905, 76.125],
      [58.772, 21.196],
    ],
    stops: [
      {
        name: ["Victoria Art Gallery", "维多利亚美术馆"],
        note: ["Look for the art gallery by the bridge.", "寻找桥边的美术馆。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Pulteney Bridge shops", "普尔特尼桥商铺"],
        note: [
          "Walk past the shop windows over the Avon.",
          "沿埃文河桥上的橱窗走。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Beazer Garden Maze", "比泽花园迷宫"],
        note: [
          "Follow a turning in the garden maze.",
          "在花园迷宫里走一个转弯。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Henrietta Park", "亨丽埃塔公园"],
        note: [
          "Finish in Henrietta's leafy park.",
          "在树荫下的亨丽埃塔公园结束。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "newyork-w1",
    code: "NYC",
    name: ["New York", "纽约"],
    country: ["United States", "美国"],
    region: "north",
    title: ["Midtown in limestone", "中城的石灰岩立面"],
    coord: [-73.98447, 40.75336],
    points: [
      [40.356, 78.804],
      [54.747, 44.183],
      [59.644, 48.291],
      [51.155, 21.196],
    ],
    stops: [
      {
        name: ["Herald Square", "先驱广场"],
        note: [
          "Start in the square once named for a newspaper.",
          "从以报纸得名的广场出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Bryant Park", "布莱恩特公园"],
        note: [
          "Walk the edge of the lawn behind the library.",
          "沿图书馆后方的草坪走。",
        ],
        walk: 10,
        stay: 20,
      },
      {
        name: ["New York Public Library Main Branch", "纽约公共图书馆总馆"],
        note: [
          "Look for the stone lions guarding the library.",
          "寻找图书馆前的石狮。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["The Town Hall", "市政厅音乐厅"],
        note: [
          "End at the concert venue called The Town Hall.",
          "在名为市政厅的音乐演出场馆结束。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "newyork-w2",
    code: "NYC",
    name: ["New York", "纽约"],
    country: ["United States", "美国"],
    region: "north",
    title: ["Museum Mile notebook", "博物馆大道手记"],
    coord: [-73.95993, 40.78227],
    points: [
      [39.581, 78.804],
      [50.143, 61.602],
      [54.559, 44.516],
      [60.419, 21.196],
    ],
    stops: [
      {
        name: ["Metropolitan Museum of Art", "大都会艺术博物馆"],
        note: [
          "Start on the broad steps of the Met.",
          "从大都会艺术博物馆的宽台阶起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Neue Galerie", "新画廊"],
        note: [
          "Find the gallery of Austrian and German art.",
          "寻找德国和奥地利艺术的收藏馆。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Solomon R. Guggenheim Museum", "古根海姆博物馆"],
        note: [
          "Follow the spiral profile of the Guggenheim.",
          "沿古根海姆的螺旋轮廓看上去。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Jewish Museum", "犹太博物馆"],
        note: [
          "End at the museum of Jewish culture on Fifth Avenue.",
          "在第五大道的犹太文化博物馆结束。",
        ],
        walk: 6,
        stay: 20,
      },
    ],
  },
  {
    id: "sanfrancisco-w1",
    code: "SFO",
    name: ["San Francisco", "旧金山"],
    country: ["United States", "美国"],
    region: "north",
    title: ["North Beach on the page", "北滩文学漫步"],
    coord: [-122.40841, 37.79913],
    points: [
      [64.763, 76.704],
      [58.309, 78.804],
      [35.237, 45.373],
      [36.519, 21.196],
    ],
    stops: [
      {
        name: ["The Beat Museum", "垮掉派博物馆"],
        note: [
          "Start with the writers of the Beat Generation.",
          "从垮掉派作家的故事开始。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Language of Birds", "鸟语装置"],
        note: [
          "Look up for the artwork of books in flight.",
          "抬头寻找飞书造型的装置。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Club Fugazi", "富加齐剧场"],
        note: [
          "Find the little performance venue on Green Street.",
          "在格林街寻找小剧场。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Washington Square", "华盛顿广场"],
        note: [
          "Finish in North Beach's grassy square.",
          "在北滩的草地广场结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "sanfrancisco-w2",
    code: "SFO",
    name: ["San Francisco", "旧金山"],
    country: ["United States", "美国"],
    region: "north",
    title: ["Golden Gate Park collections", "金门公园藏品漫步"],
    coord: [-122.46867, 37.77013],
    points: [
      [62.516, 78.804],
      [49.281, 56.189],
      [37.484, 47.289],
      [45.362, 21.196],
    ],
    stops: [
      {
        name: ["Shakespeare Garden", "莎士比亚花园"],
        note: [
          "Find the garden planted in Shakespeare's name.",
          "寻找以莎士比亚为名的花园。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Spreckels Temple of Music", "斯普雷克尔斯音乐台"],
        note: [
          "Stand in front of the outdoor music shell.",
          "站到露天音乐台前。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Japanese Tea Garden", "日本茶园"],
        note: ["Follow a path through the tea garden.", "沿日本茶园的小径走。"],
        walk: 3,
        stay: 20,
      },
      {
        name: ["M. H. de Young Memorial Museum", "德扬美术馆"],
        note: [
          "Look for the museum with the twisting tower.",
          "寻找带扭转塔楼的美术馆。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "chicago-w1",
    illustration: true,
    code: "CHI",
    name: ["Chicago", "芝加哥"],
    country: ["United States", "美国"],
    region: "north",
    title: ["An afternoon in Millennium Park", "千禧公园的午后"],
    coord: [-87.62271, 41.88292],
    points: [
      [41.511, 21.196],
      [46.009, 50.891],
      [57.056, 32.036],
      [58.489, 78.804],
    ],
    stops: [
      {
        name: ["Millennium Monument", "千禧纪念碑"],
        note: [
          "Start under the semicircle of columns.",
          "从半圆形柱廊前起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Cloud Gate", "云门"],
        note: [
          "Find your reflection in the seamless steel sculpture.",
          "在光洁钢雕里找到自己的倒影。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Jay Pritzker Pavilion", "普利兹克露天音乐厅"],
        note: [
          "Study the ribbons sweeping over the concert stage.",
          "看音乐舞台上方卷起的金属带。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Lurie Garden", "卢里花园"],
        note: [
          "End among the planting beds of Lurie Garden.",
          "在卢里花园的花床间收尾。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "chicago-w2",
    code: "CHI",
    name: ["Chicago", "芝加哥"],
    country: ["United States", "美国"],
    region: "north",
    title: ["Bridges of the Chicago River", "芝加哥河上的桥"],
    coord: [-87.62762, 41.88752],
    points: [
      [85.5, 30.012],
      [63.705, 68.104],
      [59.864, 67.162],
      [14.5, 69.988],
    ],
    stops: [
      {
        name: ["Michigan Avenue Bridge", "密歇根大道桥"],
        note: [
          "Start on the bridge that carries Michigan Avenue.",
          "从密歇根大道跨河的桥上起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Heald Square Monument", "希尔德广场纪念碑"],
        note: [
          "Look for the monument in Heald Square.",
          "在希尔德广场寻找纪念碑。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Chicago Riverwalk", "芝加哥滨河步道"],
        note: [
          "Follow the promenade down at water level.",
          "沿贴近水面的步道走。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["The River Theater", "河畔剧场"],
        note: [
          "Find the stepped theatre along the river.",
          "寻找河边的阶梯剧场。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "chicago-w3",
    code: "CHI",
    name: ["Chicago", "芝加哥"],
    country: ["United States", "美国"],
    region: "north",
    title: ["The Loop in stone and steel", "环区的钢与石"],
    coord: [-87.62893, 41.87737],
    points: [
      [76.365, 78.804],
      [55.095, 74.418],
      [44.522, 21.196],
      [23.635, 31.296],
    ],
    stops: [
      {
        name: ["Auditorium Theatre", "礼堂剧院"],
        note: ["Look up at the old Auditorium building.", "抬头端详礼堂大楼。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Harold Washington Library", "哈罗德·华盛顿图书馆"],
        note: [
          "Find the public library named for a mayor.",
          "寻找以市长为名的公共图书馆。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Flamingo", "火烈鸟雕塑"],
        note: [
          "Trace Calder's bright steel sculpture.",
          "沿考尔德的钢雕描一段曲线。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Federal Reserve Bank of Chicago", "芝加哥联邦储备银行"],
        note: [
          "Finish at the Federal Reserve Bank frontage.",
          "在联邦储备银行门前结束。",
        ],
        walk: 5,
        stay: 20,
      },
    ],
  },
  {
    id: "istanbul-w1",
    code: "IST",
    name: ["Istanbul", "伊斯坦布尔"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["The Galata slopes", "加拉塔山坡"],
    coord: [28.97388, 41.02608],
    points: [
      [55.762, 21.196],
      [51.412, 54.306],
      [44.238, 38.266],
      [47.84, 78.804],
    ],
    stops: [
      {
        name: ["Galata Dervish House Museum", "加拉塔旋转舞博物馆"],
        note: [
          "Start at the museum of the whirling dervishes.",
          "从旋转舞博物馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Galata Tower", "加拉塔塔"],
        note: [
          "Trace the conical roof of the Galata Tower.",
          "描出加拉塔塔的锥形屋顶。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["The Jewish Museum of Turkey", "土耳其犹太博物馆"],
        note: [
          "Find the museum of Jewish life in Türkiye.",
          "寻找讲述土耳其犹太人生活的博物馆。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["SALT Galata", "盐馆"],
        note: [
          "End in front of the old bank that houses SALT.",
          "在旧银行改成的盐馆门前结束。",
        ],
        walk: 6,
        stay: 20,
      },
    ],
  },
  {
    id: "izmir-w1",
    illustration: true,
    code: "IZM",
    name: ["İzmir", "伊兹密尔"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["Konak by the clock tower", "科纳克钟楼旁"],
    coord: [27.1289, 38.41786],
    points: [
      [45.886, 49.37],
      [48.411, 21.196],
      [52.852, 38.332],
      [54.114, 78.804],
    ],
    stops: [
      {
        name: ["Women's Monument", "女性纪念碑"],
        note: ["Find the monument honouring women.", "寻找纪念女性的雕像。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["İzmir Clock Tower", "伊兹密尔钟楼"],
        note: [
          "Pick out the clock on Konak's waterfront tower.",
          "在科纳克水岸塔楼上找出钟面。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["İzmir İş Sanat Galerisi", "伊兹密尔艺术画廊"],
        note: ["Look for the İş Sanat gallery.", "寻找伊兹密尔艺术画廊。"],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Elhamra Theater", "阿尔罕布拉剧院"],
        note: ["End at the old Elhamra theatre.", "在阿尔罕布拉老剧院收尾。"],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "izmir-w2",
    code: "IZM",
    name: ["İzmir", "伊兹密尔"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["The lanes of Kemeraltı", "凯梅拉尔蒂集市巷道"],
    coord: [27.13707, 38.42051],
    points: [
      [59.132, 75.888],
      [85.5, 39.904],
      [30.271, 25.404],
      [14.5, 24.112],
    ],
    stops: [
      {
        name: ["Agora of Smyrna", "士麦那古集市"],
        note: [
          "Start where Roman market streets once met.",
          "从罗马时代的集市遗址起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Hatuniye Parkı", "哈图尼耶公园"],
        note: [
          "Find a green pause in Hatuniye Park.",
          "在哈图尼耶公园找一处绿荫。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Şadırvanaltı Mosque", "喷泉清真寺"],
        note: [
          "Look for the mosque named for its fountain.",
          "寻找以喷泉为名的清真寺。",
        ],
        walk: 11,
        stay: 12,
      },
      {
        name: ["Kızlarağası Han", "少女宫商栈"],
        note: [
          "End in the courtyard of the old caravanserai.",
          "在老商栈的庭院里收尾。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "izmir-w3",
    code: "IZM",
    name: ["İzmir", "伊兹密尔"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["Art around Kültürpark", "文化公园的艺术"],
    coord: [27.14464, 38.4311],
    points: [
      [43.354, 21.196],
      [56.646, 62.658],
      [47.727, 58.339],
      [52.37, 78.804],
    ],
    stops: [
      {
        name: ["İzmir Mask Museum", "面具博物馆"],
        note: [
          "Start with the collection of theatrical masks.",
          "从戏剧面具的收藏开始。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Statue of Nazım Hikmet", "希克梅特雕像"],
        note: [
          "Find the statue of the poet Nazım Hikmet.",
          "寻找诗人希克梅特的雕像。",
        ],
        walk: 15,
        stay: 12,
      },
      {
        name: ["İsmet İnönü Art Center", "伊诺努艺术中心"],
        note: [
          "Look for the art centre named for İsmet İnönü.",
          "寻找以伊诺努为名的艺术中心。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Kültürpark", "文化公园"],
        note: [
          "Finish along the paths in Kültürpark.",
          "沿文化公园的园路收尾。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "bursa-w1",
    illustration: true,
    code: "BTZ",
    name: ["Bursa", "布尔萨"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["Silk courtyards of the bazaar", "丝绸集市的庭院"],
    coord: [29.06299, 40.18449],
    points: [
      [28.66, 78.804],
      [32.656, 50.967],
      [55.87, 58.139],
      [71.34, 21.196],
    ],
    stops: [
      {
        name: ["Bursa Grand Mosque", "布尔萨大清真寺"],
        note: [
          "Look up at the domes of Bursa's great mosque.",
          "抬头看布尔萨大清真寺的圆顶。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Emir Han", "埃米尔商栈"],
        note: [
          "Step into Emir Han's trading courtyard.",
          "走入埃米尔商栈的庭院。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Koza Han Mescidi", "丝绸商栈清真寺"],
        note: [
          "Find the little mosque in the silk-market court.",
          "寻找丝绸商栈院内的小清真寺。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Fidan Han", "菲丹商栈"],
        note: [
          "Finish at the courtyard of Fidan Han.",
          "在菲丹商栈的庭院收尾。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "bursa-w2",
    code: "BTZ",
    name: ["Bursa", "布尔萨"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["The green tomb quarter", "绿陵街区"],
    coord: [29.07457, 40.18126],
    points: [
      [14.5, 57.957],
      [44.273, 42.124],
      [34.375, 42.043],
      [85.5, 51.358],
    ],
    stops: [
      {
        name: ["Setbaşı Mosque", "塞特巴希清真寺"],
        note: ["Start at the mosque by Setbaşı.", "从塞特巴希的清真寺出发。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Yeşil Çarşı", "绿色集市"],
        note: [
          "Walk past the stalls of the green bazaar.",
          "经过绿色集市的摊铺。",
        ],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Türk İslam Eserleri Müzesi", "土耳其伊斯兰艺术博物馆"],
        note: [
          "Find the Turkish and Islamic arts collection.",
          "寻找土耳其与伊斯兰艺术收藏。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Emirsultan Parkı", "埃米尔苏丹公园"],
        note: ["Finish in the park at Emir Sultan.", "在埃米尔苏丹公园结束。"],
        walk: 12,
        stay: 20,
      },
    ],
  },
  {
    id: "bursa-w3",
    code: "BTZ",
    name: ["Bursa", "布尔萨"],
    country: ["Türkiye", "土耳其"],
    region: "europe",
    title: ["Muradiye among the cypresses", "柏树下的穆拉迪耶"],
    coord: [29.04607, 40.19101],
    points: [
      [40.264, 21.196],
      [59.736, 46.157],
      [40.264, 53.624],
      [54.489, 78.804],
    ],
    stops: [
      {
        name: ["17. yüzyıl Osmanlı Evi Müzesi", "奥斯曼民居博物馆"],
        note: [
          "Start at the museum of an Ottoman home.",
          "从奥斯曼民居博物馆开始。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Muradiye Mosque", "穆拉迪耶清真寺"],
        note: [
          "Look up at the roofline of the Muradiye mosque.",
          "抬头看穆拉迪耶清真寺的屋檐。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Muradiye Madrasa", "穆拉迪耶经学院"],
        note: ["Look for the former religious school.", "寻找昔日的经学院。"],
        walk: 2,
        stay: 12,
      },
      {
        name: ["II. Murad Külliyesi Sultan Türbeleri", "穆拉德二世陵园"],
        note: [
          "End among the tombs of the Muradiye complex.",
          "在穆拉迪耶建筑群的陵墓间收尾。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "rome-w1",
    code: "ROM",
    name: ["Rome", "罗马"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["The lanes of Trastevere", "特拉斯提弗列街巷"],
    coord: [12.4698, 41.88884],
    points: [
      [47.045, 78.804],
      [41.665, 21.196],
      [45.669, 30.975],
      [58.335, 49.807],
    ],
    stops: [
      {
        name: ["Mercato di San Cosimato", "圣科西马托市场"],
        note: [
          "Start with the market of San Cosimato.",
          "从圣科西马托市场出发。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["museo di Roma in Trastevere", "特拉斯提弗列罗马博物馆"],
        note: [
          "Find the museum of life in Trastevere.",
          "寻找讲述特拉斯提弗列生活的博物馆。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Santa Maria in Trastevere", "圣玛利亚教堂"],
        note: [
          "Look for the basilica facing the piazza.",
          "寻找正对广场的圣母圣殿。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Fontana della Botte", "木桶喷泉"],
        note: [
          "Find the fountain shaped like a barrel.",
          "找到木桶造型的喷泉。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "rome-w2",
    code: "ROM",
    name: ["Rome", "罗马"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["Baroque water and Roman columns", "巴洛克喷泉与罗马石柱"],
    coord: [12.48034, 41.90057],
    points: [
      [85.5, 22.591],
      [26.29, 77.409],
      [34.79, 28.473],
      [14.5, 36.015],
    ],
    stops: [
      {
        name: ["Trevi Fountain", "特雷维喷泉"],
        note: [
          "Start with the figures of the great Trevi fountain.",
          "从特雷维喷泉的人物雕像开始。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Temple of Hadrian", "哈德良神庙"],
        note: [
          "Count the ancient columns of Hadrian's temple.",
          "数一数哈德良神庙的古柱。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Column of Marcus Aurelius", "马可·奥勒留纪功柱"],
        note: [
          "Trace the spiral relief on the emperor's column.",
          "沿皇帝纪功柱上的螺旋浮雕看上去。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Obelisk of Montecitorio", "蒙特奇托里奥方尖碑"],
        note: [
          "Pick out the pointed silhouette of the obelisk.",
          "辨认方尖碑尖锐的轮廓。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "florence-w1",
    code: "FLR",
    name: ["Florence", "佛罗伦萨"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["Oltrarno's workshop quarter", "阿尔诺河南岸的作坊"],
    coord: [11.24873, 43.76571],
    points: [
      [61.935, 78.804],
      [40.932, 72.297],
      [57.418, 52.535],
      [38.065, 21.196],
    ],
    stops: [
      {
        name: ["Palazzo Pitti", "皮蒂宫"],
        note: [
          "Start on the slope before the Pitti Palace.",
          "从皮蒂宫前的缓坡起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Casa Guidi", "圭迪故居"],
        note: [
          "Find the former home of the Browning poets.",
          "寻找勃朗宁夫妇诗人的旧居。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Antica Art - Pitti Mosaici", "皮蒂马赛克工坊"],
        note: [
          "Look for the workshop devoted to Florentine mosaics.",
          "寻找制作佛罗伦萨镶嵌工艺品的作坊。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Piazza Santo Spirito", "圣灵广场"],
        note: ["Finish on the piazza of Santo Spirito.", "在圣灵广场收尾。"],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "florence-w2",
    code: "FLR",
    name: ["Florence", "佛罗伦萨"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["The stones of Santa Croce", "圣十字街区的石墙"],
    coord: [11.26258, 43.76861],
    points: [
      [63.507, 21.196],
      [69.372, 41.592],
      [57.258, 67.177],
      [30.628, 78.804],
    ],
    stops: [
      {
        name: ["Casa Buonarroti", "博纳罗蒂故居"],
        note: [
          "Find the house museum bearing Michelangelo's family name.",
          "寻找以米开朗琪罗家族为名的故居博物馆。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Borgo Allegri Garden", "阿莱格里花园"],
        note: [
          "Pause in the small garden of Borgo Allegri.",
          "在阿莱格里街的小花园停一停。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Pazzi Chapel", "帕齐礼拜堂"],
        note: [
          "Study the proportions of the Pazzi chapel.",
          "端详帕齐礼拜堂的建筑比例。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Museo Horne", "霍恩博物馆"],
        note: [
          "End with the Renaissance collection in the Horne Museum.",
          "在霍恩博物馆的文艺复兴收藏处结束。",
        ],
        walk: 5,
        stay: 20,
      },
    ],
  },
  {
    id: "venice-w1",
    illustration: true,
    code: "VCE",
    name: ["Venice", "威尼斯"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["Around the campanile", "圣马可钟楼周边"],
    coord: [12.33921, 45.434],
    points: [
      [37.267, 78.804],
      [45.99, 44.931],
      [44.885, 21.196],
      [62.733, 39.022],
    ],
    stops: [
      {
        name: ["Royal Gardens of Venice", "皇家花园"],
        note: [
          "Start in the gardens beside the lagoon.",
          "从潟湖边的皇家花园起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["St Mark's Campanile", "圣马可钟楼"],
        note: [
          "Face the tall brick campanile on the piazza.",
          "在广场面向高耸的砖砌钟楼。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["St Mark's Clocktower", "圣马可时钟塔"],
        note: [
          "Find the blue dial of Saint Mark's clock.",
          "寻找圣马可时钟塔的蓝色钟面。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Doge's Palace", "总督宫"],
        note: [
          "Follow the open arches along the Doge's Palace.",
          "沿总督宫的开敞拱廊走。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "venice-w2",
    illustration: true,
    code: "VCE",
    name: ["Venice", "威尼斯"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["Dorsoduro's quiet canals", "多尔索杜罗静水巷"],
    coord: [12.32889, 45.43084],
    points: [
      [14.5, 70.48],
      [41.125, 29.52],
      [64.457, 49.641],
      [85.5, 52.032],
    ],
    stops: [
      {
        name: ["Squero di San Trovaso", "圣特罗瓦索船厂"],
        note: [
          "Look across to the workshop where gondolas are repaired.",
          "隔水看维修贡多拉的船厂。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Accademia Gallery", "学院美术馆"],
        note: [
          "Find the gallery of Venetian painting.",
          "寻找收藏威尼斯绘画的美术馆。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Palazzo Loredan Cini", "奇尼宫"],
        note: [
          "Pause before the palace that houses the Cini collection.",
          "在收藏奇尼藏品的宫殿前停一停。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Peggy Guggenheim Collection", "佩姬·古根海姆美术馆"],
        note: [
          "End at Peggy Guggenheim's canalside museum.",
          "在运河边的古根海姆美术馆结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "venice-w3",
    code: "VCE",
    name: ["Venice", "威尼斯"],
    country: ["Italy", "意大利"],
    region: "europe",
    title: ["From Rialto into the market", "从里亚托走进市场"],
    coord: [12.33591, 45.43884],
    points: [
      [70.43, 44.683],
      [45.209, 78.804],
      [36.219, 51.55],
      [29.57, 21.196],
    ],
    stops: [
      {
        name: ["Teatro Malibran", "马利布兰剧院"],
        note: [
          "Start at the theatre named for a celebrated singer.",
          "从以名歌手命名的剧院起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Rialto Bridge", "里亚托桥"],
        note: [
          "Cross the stone arch over the Grand Canal.",
          "走过大运河上的石拱桥。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Il Gobbo di Rialto", "里亚托驼背像"],
        note: [
          "Look for the carved figure known as the Hunchback.",
          "寻找被称作驼背人的石雕。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Rialto Market", "里亚托市场"],
        note: [
          "Finish at the market by the canal.",
          "在运河旁的里亚托市场结束。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "capetown-w1",
    code: "CPT",
    name: ["Cape Town", "开普敦"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["The hillside lanes of Bo-Kaap", "博卡普山坡街巷"],
    coord: [18.41498, -33.92096],
    points: [
      [48.561, 61.939],
      [46.125, 22.142],
      [53.875, 78.804],
      [49.137, 21.196],
    ],
    stops: [
      {
        name: ["Bo-Kaap museum", "博卡普博物馆"],
        note: [
          "Look for the local museum in a historic house.",
          "寻找开在历史民居里的街区博物馆。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Mosque Shafee", "沙菲清真寺"],
        note: ["Find the mosque named Shafee.", "寻访沙菲清真寺。"],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Nurul Islam Mosque", "努鲁伊斯兰清真寺"],
        note: [
          "Locate the Nurul Islam mosque among the houses.",
          "在民居间寻找努鲁伊斯兰清真寺。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Bo-Kaap view", "博卡普观景点"],
        note: [
          "Turn to look across the colours of the hillside.",
          "转身望向山坡上成片的彩色房屋。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "johannesburg-w1",
    illustration: true,
    code: "JNB",
    name: ["Johannesburg", "约翰内斯堡"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["Brick and iron of Newtown", "新城的红砖与铸铁"],
    coord: [28.03211, -26.20265],
    points: [
      [50.268, 57.911],
      [56.781, 78.804],
      [43.219, 32.332],
      [51.566, 21.196],
    ],
    stops: [
      {
        name: ["Workers Museum", "工人博物馆"],
        note: [
          "Find the museum remembering migrant workers.",
          "寻找记录移民工人生活的博物馆。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Sci-Bono Centre", "科学探索中心"],
        note: [
          "Look for the science centre in a former power station.",
          "寻找由老电站改建的科学中心。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["MuseuMAfricA", "非洲博物馆"],
        note: [
          "Find Museum Africa at the old market buildings.",
          "在旧市场建筑群寻找非洲博物馆。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Market Theatre", "市场剧院"],
        note: [
          "End at the theatre named for Newtown's market.",
          "在以新城市场为名的剧院结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "johannesburg-w2",
    code: "JNB",
    name: ["Johannesburg", "约翰内斯堡"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["Around Constitution Hill", "宪法山周边"],
    coord: [28.04146, -26.18972],
    points: [
      [73.555, 51.737],
      [67.252, 21.196],
      [59.355, 58.13],
      [26.445, 78.804],
    ],
    stops: [
      {
        name: ["Old Fort Prison", "旧堡监狱"],
        note: ["Start at the old hilltop fort.", "从山顶旧堡起步。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Number Four Prison", "四号监狱"],
        note: [
          "Find the former prison known as Number Four.",
          "寻找名为四号的旧监狱。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Women's Jail", "女子监狱"],
        note: ["Pause at the former women's prison.", "在旧女子监狱前停一停。"],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Nelson Mandela Theatre", "纳尔逊·曼德拉剧院"],
        note: [
          "Finish at the theatre named for Nelson Mandela.",
          "在以曼德拉为名的剧院结束。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "johannesburg-w3",
    code: "JNB",
    name: ["Johannesburg", "约翰内斯堡"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["The Maboneng arts blocks", "马博内的艺术街区"],
    coord: [28.05897, -26.20407],
    points: [
      [52.225, 78.804],
      [51.421, 21.196],
      [45.382, 51.358],
      [54.618, 37.774],
    ],
    stops: [
      {
        name: ["Kwa Mai-Mai market", "夸迈迈市场"],
        note: ["Start at the Kwa Mai-Mai market.", "从夸迈迈市场起步。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["AGOG Gallery", "阿戈格画廊"],
        note: [
          "Look for the frontage of AGOG Gallery.",
          "寻找阿戈格画廊的门面。",
        ],
        walk: 11,
        stay: 20,
      },
      {
        name: ["Arts on Main", "主街艺术中心"],
        note: [
          "Find the studios in the Arts on Main complex.",
          "寻找主街艺术中心里的工作室。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Museum Of African Design", "非洲设计博物馆"],
        note: [
          "End at the site of the African design museum.",
          "在非洲设计博物馆所在地结束。",
        ],
        walk: 5,
        stay: 20,
      },
    ],
  },
  {
    id: "durban-w1",
    illustration: true,
    code: "DUR",
    name: ["Durban", "德班"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["City Hall and its squares", "市政厅与城市广场"],
    coord: [31.02692, -29.85841],
    points: [
      [45.064, 21.196],
      [44.634, 53.033],
      [55.366, 48.947],
      [50.375, 78.804],
    ],
    stops: [
      {
        name: ["Medwood Gardens", "梅德伍德花园"],
        note: [
          "Start in the shaded city-centre gardens.",
          "从市中心的绿荫花园起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Durban City Hall", "德班市政厅"],
        note: [
          "Look up at the dome of Durban City Hall.",
          "抬头看德班市政厅的穹顶。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Old Court House Museum", "旧法院博物馆"],
        note: [
          "Find the museum in the old courthouse.",
          "寻找旧法院里的博物馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Natal Playhouse", "纳塔尔剧院"],
        note: ["End outside the Playhouse theatre.", "在纳塔尔剧院门前结束。"],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "durban-w2",
    code: "DUR",
    name: ["Durban", "德班"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["The Golden Mile promenade", "黄金海岸步道"],
    coord: [31.03611, -29.84864],
    points: [
      [51.215, 78.804],
      [52.217, 33.694],
      [51.086, 26.287],
      [47.783, 21.196],
    ],
    stops: [
      {
        name: ["Victoria Park", "维多利亚公园"],
        note: [
          "Begin at Victoria Park near the beachfront.",
          "从海滨附近的维多利亚公园起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["OR Tambo Statue", "坦博雕像"],
        note: ["Find the figure of Oliver Tambo.", "寻找奥利弗·坦博的雕像。"],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Sunken Gardens", "下沉花园"],
        note: [
          "Follow the beds set below promenade level.",
          "沿低于步道平面的花坛走。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Amphitheater", "露天剧场"],
        note: [
          "End by the open-air performance space.",
          "在露天演出场地旁收尾。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "durban-w3",
    code: "DUR",
    name: ["Durban", "德班"],
    country: ["South Africa", "南非"],
    region: "africa",
    title: ["Berea's green hillside", "贝雷亚的绿荫山坡"],
    coord: [31.00447, -29.84547],
    points: [
      [32.11, 21.196],
      [67.89, 78.804],
      [60.819, 73.933],
      [66.39, 67.762],
    ],
    stops: [
      {
        name: ["Berea Park", "贝雷亚公园"],
        note: [
          "Start on the green slopes of Berea Park.",
          "从贝雷亚公园的绿坡起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Durban Botanic Gardens", "德班植物园"],
        note: ["Enter the city's botanic gardens.", "走入德班植物园。"],
        walk: 16,
        stay: 20,
      },
      {
        name: ["Herb Garden", "香草园"],
        note: ["Look for the garden devoted to herbs.", "寻找栽种香草的园地。"],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Garden of the Senses", "感官花园"],
        note: [
          "End among plants chosen for the senses.",
          "在感官花园的植物间结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "mexicocity-w1",
    code: "MEX",
    name: ["Mexico City", "墨西哥城"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["Courtyards of Coyoacán", "科约阿坎的庭院"],
    coord: [-99.16135, 19.34914],
    points: [
      [85.5, 72.151],
      [51.036, 27.849],
      [35.178, 66.041],
      [14.5, 49.109],
    ],
    stops: [
      {
        name: ["Centro Cultural Elena Garro", "埃莱娜·加罗文化中心"],
        note: [
          "Start at the cultural centre named for Elena Garro.",
          "从以埃莱娜·加罗为名的文化中心起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Museo Nacional de Culturas Populares", "国立民俗文化博物馆"],
        note: [
          "Find the collection of Mexico's living folk traditions.",
          "寻找墨西哥民间文化收藏。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Iglesia de San Juan Bautista", "圣若翰教堂"],
        note: [
          "Look up at the church of Saint John the Baptist.",
          "抬头看圣若翰教堂。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Plaza Jardín Centenario", "百年花园广场"],
        note: [
          "End in Coyoacán's centenary garden square.",
          "在科约阿坎的百年花园广场结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "mexicocity-w2",
    code: "MEX",
    name: ["Mexico City", "墨西哥城"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["The Chapultepec woods", "查普尔特佩克林地"],
    coord: [-99.18149, 19.42009],
    points: [
      [69.468, 21.196],
      [49.922, 68.001],
      [42.234, 44.711],
      [30.532, 78.804],
    ],
    stops: [
      {
        name: ["Monumento a los Niños Héroes", "少年英雄纪念碑"],
        note: [
          "Start at the monument to the young cadets.",
          "从少年英雄纪念碑起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Audiorama", "林间听音园"],
        note: ["Step into the park's listening garden.", "走入公园的听音园。"],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Chapultepec Castle", "查普尔特佩克城堡"],
        note: [
          "Follow the climb to the hilltop castle.",
          "沿坡道走向山顶城堡。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Museo del Caracol", "蜗牛博物馆"],
        note: [
          "End at the history museum known as the Snail.",
          "在昵称蜗牛馆的历史博物馆结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "oaxaca-w1",
    code: "OAX",
    name: ["Oaxaca", "瓦哈卡"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["North of Santo Domingo", "圣多明各以北"],
    coord: [-96.72452, 17.06731],
    points: [
      [38.091, 21.196],
      [57.514, 71.658],
      [52.015, 55.191],
      [61.909, 78.804],
    ],
    stops: [
      {
        name: ["Mercado Sanchez Pascuas", "帕斯夸斯市场"],
        note: [
          "Start among the stalls of the neighbourhood market.",
          "从街区市场的摊位起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Plazuela del Carmen Alto", "卡门阿尔托小广场"],
        note: [
          "Find the little plaza of Carmen Alto.",
          "寻找卡门阿尔托的小广场。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Casa de Juárez", "胡亚雷斯故居"],
        note: [
          "Look for the former home of Benito Juárez.",
          "寻找贝尼托·胡亚雷斯故居。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Oaxaca Graphic Arts Institute", "瓦哈卡版画艺术研究所"],
        note: [
          "End at the institute devoted to graphic arts.",
          "在版画艺术研究所结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "oaxaca-w2",
    code: "OAX",
    name: ["Oaxaca", "瓦哈卡"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["Markets below the Zócalo", "宪法广场以南的市场"],
    coord: [-96.7261, 17.05829],
    points: [
      [55.315, 21.196],
      [46.801, 45.283],
      [44.685, 73.225],
      [55.111, 78.804],
    ],
    stops: [
      {
        name: ["Zócalo", "宪法广场"],
        note: [
          "Start under the trees in the central square.",
          "从中心广场的树下出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Mercado Benito Juárez", "贝尼托·胡亚雷斯市场"],
        note: [
          "Walk past the food stalls of the Juárez market.",
          "经过胡亚雷斯市场的食品摊。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Pasillo de Humo", "烟熏长廊"],
        note: [
          "Trace the smoky aisle through the grill stalls.",
          "沿烤肉摊之间的烟熏长廊走。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Jardín de San Francisco", "圣弗朗西斯科花园"],
        note: [
          "End at the quieter garden of San Francisco.",
          "在较安静的圣弗朗西斯科花园收尾。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "puebla-w1",
    illustration: true,
    code: "PUE",
    name: ["Puebla", "普埃布拉"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["Tiles around the cathedral", "主教座堂旁的彩砖"],
    coord: [-98.19871, 19.04236],
    points: [
      [58.675, 21.196],
      [41.325, 50.0],
      [48.779, 54.539],
      [51.523, 78.804],
    ],
    stops: [
      {
        name: ["Palacio Municipal", "市政宫"],
        note: [
          "Look for the municipal palace on the square.",
          "寻找广场边的市政宫。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Casa del Deán", "院长之家"],
        note: [
          "Find the Renaissance house once belonging to the dean.",
          "寻找昔日教长的文艺复兴式住宅。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Biblioteca Palafoxiana", "帕拉福西亚纳图书馆"],
        note: [
          "Look for the historic library named for Palafox.",
          "寻找以帕拉福克斯为名的古图书馆。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Amparo Museum", "安帕罗博物馆"],
        note: [
          "Finish with the collections of the Amparo Museum.",
          "在安帕罗博物馆的藏品处收尾。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "puebla-w2",
    code: "PUE",
    name: ["Puebla", "普埃布拉"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["Through the artists' quarter", "穿过艺术家街区"],
    coord: [-98.19352, 19.04396],
    points: [
      [74.477, 21.196],
      [61.183, 78.804],
      [58.432, 48.507],
      [25.523, 29.762],
    ],
    stops: [
      {
        name: ["Teatro Principal", "主剧院"],
        note: ["Start at the city's old principal theatre.", "从主剧院起步。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["El Parian", "帕里安手工艺市场"],
        note: [
          "Compare the painted wares in the craft market.",
          "在手工艺市场比较施彩的器物。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Casa del Alfenique", "糖饰之家"],
        note: [
          "Find the exuberant stucco of the Alfeñique house.",
          "在糖饰之家寻找繁复的灰泥装饰。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["San Pedro Museo de Arte", "圣佩德罗美术馆"],
        note: [
          "End in front of San Pedro's art museum.",
          "在圣佩德罗美术馆门前结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "puebla-w3",
    code: "PUE",
    name: ["Puebla", "普埃布拉"],
    country: ["Mexico", "墨西哥"],
    region: "north",
    title: ["A walk by Los Sapos", "漫步青蛙巷"],
    coord: [-98.19483, 19.04068],
    points: [
      [29.948, 21.196],
      [26.621, 50.745],
      [73.379, 62.34],
      [70.901, 78.804],
    ],
    stops: [
      {
        name: ["La Casa Del Mendrugo", "门德鲁戈之家"],
        note: [
          "Start at the historic house called El Mendrugo.",
          "从门德鲁戈古宅出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Alley of the frogs", "青蛙巷"],
        note: [
          "Find the antiques lane named for frogs.",
          "寻找以青蛙得名的古董街。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Puente de Ovando", "奥万多桥"],
        note: ["Cross the old stone Ovando bridge.", "走过奥万多老石桥。"],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Parque de Analco", "阿纳尔科公园"],
        note: [
          "End in the green of Analco Park.",
          "在阿纳尔科公园绿荫中结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "riodejaneiro-w1",
    code: "RIO",
    name: ["Rio de Janeiro", "里约热内卢"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["The port at Praça Mauá", "毛阿广场的港口"],
    coord: [-43.18191, -22.89624],
    points: [
      [68.42, 21.196],
      [58.478, 55.908],
      [53.569, 54.967],
      [31.58, 78.804],
    ],
    stops: [
      {
        name: ["Museum of Tomorrow", "明日博物馆"],
        note: [
          "Follow the long ribs on the Museum of Tomorrow.",
          "沿着明日博物馆细长的肋架看过去。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Praça Mauá", "毛阿广场"],
        note: [
          "Walk across the open square at the port.",
          "穿过港边开阔的广场。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Rio Art Museum", "里约艺术博物馆"],
        note: [
          "Face the art museum on the edge of the square.",
          "在广场边正对艺术博物馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Pedra do Sal", "盐石"],
        note: [
          "End at the rock steps of Pedra do Sal.",
          "在盐石的石阶旁结束。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "saopaulo-w1",
    illustration: true,
    code: "SAO",
    name: ["São Paulo", "圣保罗"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["The old centre on foot", "老城中心步行记"],
    coord: [-46.63334, -23.5473],
    points: [
      [56.825, 51.515],
      [62.331, 78.804],
      [37.669, 57.809],
      [42.447, 21.196],
    ],
    stops: [
      {
        name: ["Pátio do Colégio", "学院庭院"],
        note: [
          "Start where the old college courtyard opens out.",
          "从旧学院庭院起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Manor of the Marquesa de Santos", "桑托斯女侯爵故居"],
        note: [
          "Find the manor that belonged to the Marquesa.",
          "寻找女侯爵的旧宅。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Centro Cultural Banco do Brasil", "巴西银行文化中心"],
        note: [
          "Study the entrance of the bank turned cultural centre.",
          "观察银行改成的文化中心入口。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Farol Santander São Paulo", "桑坦德灯塔"],
        note: [
          "Look up at the Santander tower over the old centre.",
          "抬头看老城上方的桑坦德塔。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "saopaulo-w2",
    code: "SAO",
    name: ["São Paulo", "圣保罗"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["Avenida Paulista galleries", "保利斯塔大道的展馆"],
    coord: [-46.65625, -23.56286],
    points: [
      [69.419, 74.338],
      [51.692, 21.196],
      [30.581, 55.911],
      [42.253, 78.804],
    ],
    stops: [
      {
        name: ["Centro Cultural Fiesp", "工业联合会文化中心"],
        note: [
          "Find the cultural centre of the industry federation.",
          "找到工业联合会的文化中心。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["São Paulo Museum of Art", "圣保罗艺术博物馆"],
        note: [
          "Look for the gallery suspended above Paulista Avenue.",
          "寻找保利斯塔大道上方悬起的展馆。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Trianon Park", "特里亚农公园"],
        note: [
          "Leave the boulevard for Trianon's wooded paths.",
          "从大道转入特里亚农公园的林间小径。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Praça Alexandre de Gusmão", "古斯芒广场"],
        note: [
          "Finish in the square named for Alexandre de Gusmão.",
          "在以古斯芒为名的广场结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "saopaulo-w3",
    code: "SAO",
    name: ["São Paulo", "圣保罗"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["Luz station and gardens", "卢斯车站与花园"],
    coord: [-46.63726, -23.53422],
    points: [
      [21.413, 57.924],
      [29.889, 73.997],
      [77.196, 78.804],
      [78.587, 21.196],
    ],
    stops: [
      {
        name: ["Sala São Paulo", "圣保罗音乐厅"],
        note: [
          "Start at the concert hall in the Júlio Prestes complex.",
          "从普雷斯特斯车站建筑群里的音乐厅起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Memorial da Resistência de São Paulo", "抵抗纪念馆"],
        note: [
          "Find the memorial preserving the history of resistance.",
          "寻找记录抵抗运动历史的纪念馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Museum of the Portuguese Language", "葡萄牙语博物馆"],
        note: [
          "Look for the museum of the Portuguese language.",
          "寻找葡萄牙语博物馆。",
        ],
        walk: 8,
        stay: 20,
      },
      {
        name: ["Jardim da Luz", "卢斯花园"],
        note: [
          "End on the garden paths beside Luz station.",
          "在卢斯车站旁的花园小径结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "salvador-w1",
    illustration: true,
    code: "SSA",
    name: ["Salvador", "萨尔瓦多"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["Colour on Pelourinho slopes", "佩洛里尼奥的彩色山坡"],
    coord: [-38.50917, -12.97265],
    points: [
      [37.849, 78.804],
      [39.743, 64.55],
      [62.151, 21.196],
      [61.868, 71.381],
    ],
    stops: [
      {
        name: ["Praça Terreiro de Jesus", "耶稣广场"],
        note: ["Cross the plaza called Terreiro de Jesus.", "走过耶稣广场。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Afro-Brazilian Museum", "非裔巴西人博物馆"],
        note: [
          "Find the city's Afro-Brazilian collection.",
          "寻找非裔巴西文化藏品。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Fundação Casa de Jorge Amado", "若热·亚马多之家"],
        note: [
          "Look for the house named for writer Jorge Amado.",
          "寻找以作家若热·亚马多为名的房子。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Casa do Olodum", "奥洛敦之家"],
        note: [
          "Finish at the home of the Olodum percussion group.",
          "在奥洛敦打击乐团之家结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "salvador-w2",
    code: "SSA",
    name: ["Salvador", "萨尔瓦多"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["The lifts of the lower town", "下城的升降梯"],
    coord: [-38.51334, -12.9737],
    points: [
      [59.686, 78.804],
      [50.332, 60.451],
      [40.314, 21.196],
      [52.4, 27.669],
    ],
    stops: [
      {
        name: ["Praça Tomé de Souza", "托梅·德索萨广场"],
        note: [
          "Start on the upper-town square named for Tomé de Souza.",
          "从上城的托梅·德索萨广场起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Elevador Lacerda", "拉塞尔达升降梯"],
        note: [
          "Find the vertical link between the two levels of town.",
          "寻找连接上下城的升降梯。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Mercado Modelo", "模范市场"],
        note: [
          "Explore the market near the base of the lift.",
          "走进升降梯下方的市场。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Cidade da Música da Bahia", "巴伊亚音乐之城"],
        note: [
          "End with the museum of Bahian music.",
          "在讲述巴伊亚音乐的场馆结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "salvador-w3",
    code: "SSA",
    name: ["Salvador", "萨尔瓦多"],
    country: ["Brazil", "巴西"],
    region: "south",
    title: ["Barra by the lighthouse", "巴拉灯塔海岸"],
    coord: [-38.53067, -13.00929],
    points: [
      [68.226, 73.4],
      [35.086, 78.804],
      [34.262, 68.261],
      [31.774, 21.196],
    ],
    stops: [
      {
        name: ["Morro do Cristo", "基督山丘"],
        note: [
          "Start at the lookout on Christ Hill.",
          "从基督山丘的眺望处起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Buraco da Sereia", "美人鱼海湾"],
        note: [
          "Look for the shore nicknamed the Mermaid's Hole.",
          "寻找被称作美人鱼湾的海岸。",
        ],
        walk: 18,
        stay: 12,
      },
      {
        name: ["Farol da Barra", "巴拉灯塔"],
        note: [
          "Find the lighthouse on the point at Barra.",
          "寻找巴拉岬角上的灯塔。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Praça Amigos da Marinha", "海军之友广场"],
        note: [
          "End in the square named for friends of the navy.",
          "在海军之友广场结束。",
        ],
        walk: 12,
        stay: 20,
      },
    ],
  },
  {
    id: "marrakesh-w1",
    code: "RAK",
    name: ["Marrakesh", "马拉喀什"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Palace walls of the Mellah", "梅拉区的宫墙"],
    coord: [-7.98387, 31.61988],
    points: [
      [35.157, 78.804],
      [46.362, 54.832],
      [64.843, 21.196],
      [62.467, 47.218],
    ],
    stops: [
      {
        name: ["El Badi Palace", "巴迪宫"],
        note: [
          "Trace the great walls of the ruined palace.",
          "沿巴迪宫遗址的高墙走。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Tinsmiths Square", "锡匠广场"],
        note: [
          "Listen for the craftspeople in Tinsmiths Square.",
          "在锡匠广场听手艺人的敲打声。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Bahia Palace", "巴希亚宫"],
        note: [
          "Look for the approach to the Bahia Palace.",
          "寻找通往巴希亚宫的入口。",
        ],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Synagogue Salat Al-Azama", "拉扎马犹太会堂"],
        note: [
          "End at the synagogue of the Mellah.",
          "在梅拉区的犹太会堂结束。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "marrakesh-w2",
    code: "RAK",
    name: ["Marrakesh", "马拉喀什"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Ben Youssef lanes", "本优素福街巷"],
    coord: [-7.98588, 31.63175],
    points: [
      [85.5, 32.969],
      [43.113, 32.969],
      [44.74, 60.219],
      [14.5, 67.031],
    ],
    stops: [
      {
        name: ["Maison de la Photographie", "摄影之家"],
        note: [
          "Start with the city's photographic collection.",
          "从马拉喀什的摄影收藏起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Ben Youssef Madrasa", "本优素福经学院"],
        note: [
          "Find the courtyard of the old religious school.",
          "寻找旧经学院的庭院。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Marrakech Museum", "马拉喀什博物馆"],
        note: [
          "Look for the museum in the old palace.",
          "寻找旧宫殿里的城市博物馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Almoravid Qubba", "穆拉比特穹顶"],
        note: [
          "End by the small Almoravid dome.",
          "在穆拉比特时代的小穹顶前结束。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "fez-w1",
    code: "FEZ",
    name: ["Fez", "非斯"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Around the Qarawiyyin", "卡拉维因周边"],
    coord: [-4.97532, 34.06489],
    points: [
      [35.409, 52.999],
      [51.001, 21.196],
      [64.591, 42.863],
      [35.781, 78.804],
    ],
    stops: [
      {
        name: ["Funduq al-Najjarin", "木匠商栈"],
        note: [
          "Find the old caravanserai of the carpenters.",
          "寻找木匠们的旧商栈。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Souk el Henna", "指甲花集市"],
        note: [
          "Walk into the market named for henna.",
          "走进以指甲花得名的市集。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Kessaria", "凯萨里亚市场"],
        note: [
          "Take in the covered shops of the Kessaria.",
          "看看凯萨里亚市场的有顶店铺。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Sidi Moussa Tannery", "制革工坊"],
        note: ["End at the Sidi Moussa tannery.", "在西迪穆萨制革工坊结束。"],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "fez-w2",
    code: "FEZ",
    name: ["Fez", "非斯"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Fes el-Jdid and the gardens", "新非斯与花园"],
    coord: [-4.99235, 34.05295],
    points: [
      [42.158, 78.804],
      [42.245, 21.196],
      [51.731, 49.954],
      [57.842, 31.947],
    ],
    stops: [
      {
        name: ["Bab Al Amer Garden", "阿迈尔门花园"],
        note: [
          "Start in the garden by Bab Al Amer.",
          "从阿迈尔门边的花园起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Royal Palace gates", "王宫外门"],
        note: [
          "Look at the royal palace gates from the square.",
          "从广场上观赏王宫大门。",
        ],
        walk: 12,
        stay: 20,
      },
      {
        name: ["Ibn Danan Synagogue", "伊本·达南犹太会堂"],
        note: [
          "Find the Ibn Danan synagogue in the Mellah.",
          "在梅拉区寻找伊本·达南犹太会堂。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Bab Semmarine", "塞马林门"],
        note: [
          "Finish under the old Semmarine gateway.",
          "在古老的塞马林门下结束。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "rabat-w1",
    illustration: true,
    code: "RBA",
    name: ["Rabat", "拉巴特"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Above the Bou Regreg", "布雷格雷格河畔"],
    coord: [-6.83561, 34.03144],
    points: [
      [52.369, 78.804],
      [50.014, 70.932],
      [47.437, 40.706],
      [52.563, 21.196],
    ],
    stops: [
      {
        name: ["Andalusian Gardens", "安达卢西亚花园"],
        note: [
          "Start with the paths of the Andalusian gardens.",
          "从安达卢西亚花园的小径起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Oudaya museum", "乌达雅博物馆"],
        note: [
          "Find the museum inside the Kasbah.",
          "寻找城堡里的乌达雅博物馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Al Atiqa Mosque", "古清真寺"],
        note: [
          "Locate the old mosque among the Kasbah lanes.",
          "在城堡小巷间寻找古清真寺。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Plateforme du Sémaphore", "旗语台观景点"],
        note: [
          "Look out from the platform over the estuary.",
          "在平台上眺望河口。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "rabat-w2",
    code: "RBA",
    name: ["Rabat", "拉巴特"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["The Hassan Tower esplanade", "哈桑塔广场"],
    coord: [-6.82322, 34.02325],
    points: [
      [75.995, 78.804],
      [24.005, 21.196],
      [60.157, 32.512],
      [69.001, 57.676],
    ],
    stops: [
      {
        name: ["16th November Square", "十一月十六日广场"],
        note: [
          "Begin in the square named for the sixteenth of November.",
          "从十一月十六日广场出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Tatmin Art Gallery", "塔特明画廊"],
        note: [
          "Look for the gallery with Tatmin above the door.",
          "寻找门前带塔特明名字的画廊。",
        ],
        walk: 16,
        stay: 20,
      },
      {
        name: ["Hassan Tower", "哈桑塔"],
        note: [
          "Find the unfinished tower on the esplanade.",
          "寻找平台上未完工的宣礼塔。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Mausoleum of Mohammed V", "穆罕默德五世陵墓"],
        note: [
          "End facing the mausoleum of Mohammed V.",
          "正对穆罕默德五世陵墓收尾。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "rabat-w3",
    code: "RBA",
    name: ["Rabat", "拉巴特"],
    country: ["Morocco", "摩洛哥"],
    region: "africa",
    title: ["Inside the medina gates", "麦地那城门内"],
    coord: [-6.83585, 34.02339],
    points: [
      [63.755, 78.804],
      [35.168, 70.523],
      [43.534, 54.472],
      [64.832, 21.196],
    ],
    stops: [
      {
        name: ["Nouzhat Hassan Garden", "哈桑花园"],
        note: [
          "Start along the paths in Nouzhat Hassan Garden.",
          "从哈桑花园的园路出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Central Market", "中央市场"],
        note: [
          "Find the entrance to the central market.",
          "寻找中央市场的入口。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Moulay Slimane Mosque", "穆莱苏莱曼清真寺"],
        note: [
          "Pass the mosque named for Moulay Slimane.",
          "经过以穆莱苏莱曼为名的清真寺。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Grande Mosquée", "大清真寺"],
        note: [
          "Finish at the great mosque of the medina.",
          "在麦地那的大清真寺结束。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "sydney-w1",
    code: "SYD",
    name: ["Sydney", "悉尼"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["Sandstone lanes of The Rocks", "岩石区的砂岩小巷"],
    coord: [151.20856, -33.85876],
    points: [
      [54.786, 78.804],
      [51.61, 49.516],
      [45.214, 32.911],
      [51.103, 21.196],
    ],
    stops: [
      {
        name: [
          "Museum of Contemporary Art Australia",
          "澳大利亚当代艺术博物馆",
        ],
        note: [
          "Start at the contemporary art museum by the quay.",
          "从码头边的当代艺术博物馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["The Rocks Discovery Museum", "岩石区探索博物馆"],
        note: [
          "Find the museum that tells the story of The Rocks.",
          "寻找讲述岩石区历史的博物馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Foundation Park", "地基公园"],
        note: [
          "Trace the outlines of vanished homes in the park.",
          "在公园里寻找旧民居留下的地基。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["The Rocks Market", "岩石区市集"],
        note: [
          "End among the market lanes of The Rocks.",
          "在岩石区的市集街巷结束。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "sydney-w2",
    code: "SYD",
    name: ["Sydney", "悉尼"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["Around Darling Harbour", "漫游达令港"],
    coord: [151.20084, -33.87222],
    points: [
      [44.367, 21.196],
      [55.633, 23.43],
      [52.606, 65.597],
      [54.982, 78.804],
    ],
    stops: [
      {
        name: ["Australian National Maritime Museum", "澳大利亚国家海事博物馆"],
        note: [
          "Start at the national maritime collection.",
          "从国家海事博物馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["SEA LIFE Sydney Aquarium", "悉尼水族馆"],
        note: [
          "Find the harbour aquarium across the water.",
          "寻找对岸的水族馆。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Darling Harbour Carousel", "达令港旋转木马"],
        note: [
          "Look for the old carousel on the promenade.",
          "寻找步行道上的老式旋转木马。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Tumbalong Park", "坦巴隆公园"],
        note: ["Finish in the park named Tumbalong.", "在坦巴隆公园结束。"],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "melbourne-w1",
    code: "MEL",
    name: ["Melbourne", "墨尔本"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["Carlton's exhibition gardens", "卡尔顿展览花园"],
    coord: [144.97014, -37.80535],
    points: [
      [32.22, 78.804],
      [61.99, 64.595],
      [63.194, 41.799],
      [67.78, 21.196],
    ],
    stops: [
      {
        name: ["Eight Hour Reserve", "八小时纪念公园"],
        note: [
          "Find the reserve commemorating the eight-hour day.",
          "寻找纪念八小时工作日的公园。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Carlton Gardens", "卡尔顿花园"],
        note: [
          "Walk through the lawns of Carlton Gardens.",
          "穿过卡尔顿花园的草地。",
        ],
        walk: 10,
        stay: 20,
      },
      {
        name: ["Royal Exhibition Building", "皇家展览馆"],
        note: [
          "Look up at the dome of the exhibition building.",
          "抬头看皇家展览馆的穹顶。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Melbourne Museum", "墨尔本博物馆"],
        note: [
          "End at the museum beside the exhibition grounds.",
          "在展览场地旁的博物馆结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "melbourne-w2",
    code: "MEL",
    name: ["Melbourne", "墨尔本"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["Arts along the Yarra", "雅拉河边的艺术"],
    coord: [144.96591, -37.82087],
    points: [
      [68.013, 78.804],
      [67.777, 32.977],
      [31.987, 51.002],
      [50.224, 21.196],
    ],
    stops: [
      {
        name: ["Grollo Equiset Garden", "格罗洛花园"],
        note: [
          "Start in the garden behind the national gallery.",
          "从美术馆后方的花园出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Hamer Hall", "哈默音乐厅"],
        note: [
          "Look for the rounded concert hall by the river.",
          "寻找河边轮廓浑圆的音乐厅。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Red Stair Amphitheatre", "红阶剧场"],
        note: [
          "Find the stepped red seating along the Yarra.",
          "寻找雅拉河边红色阶梯座席。",
        ],
        walk: 10,
        stay: 20,
      },
      {
        name: ["Evan Walker Bridge Lookout", "埃文·沃克桥观景点"],
        note: ["Look back from the pedestrian bridge.", "在人行桥上回望。"],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "brisbane-w1",
    illustration: true,
    code: "BNE",
    name: ["Brisbane", "布里斯班"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["The South Bank on foot", "南岸文化步道"],
    coord: [153.02078, -27.47535],
    points: [
      [40.683, 32.924],
      [49.654, 43.696],
      [45.976, 21.196],
      [59.317, 78.804],
    ],
    stops: [
      {
        name: ["Queensland Performing Arts Centre", "昆士兰表演艺术中心"],
        note: [
          "Start by the performing arts complex.",
          "从表演艺术中心门前出发。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Wheel of Brisbane", "布里斯班摩天轮"],
        note: [
          "Pick out the wheel above the southern bank.",
          "辨认南岸上方的摩天轮。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Brisbane Sign", "布里斯班城市标志"],
        note: [
          "Find the large letters spelling the city name.",
          "寻找拼出城市名的巨大字母。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["South Bank Parklands", "南岸公园"],
        note: [
          "Follow the paths in the riverside parklands.",
          "沿南岸公园的滨河步道走。",
        ],
        walk: 9,
        stay: 20,
      },
    ],
  },
  {
    id: "brisbane-w2",
    code: "BNE",
    name: ["Brisbane", "布里斯班"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["Sandstone of the city centre", "市中心的砂岩建筑"],
    coord: [153.02556, -27.46744],
    points: [
      [31.196, 78.804],
      [38.657, 37.809],
      [61.667, 21.196],
      [68.804, 39.27],
    ],
    stops: [
      {
        name: ["Brisbane City Hall Clock Tower", "市政厅钟楼"],
        note: ["Look up at the clock on City Hall.", "抬头看市政厅钟楼。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["School of Arts", "艺术学院旧址"],
        note: [
          "Find the old School of Arts frontage.",
          "寻找旧艺术学院的立面。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["ANZAC Square", "澳新军团广场"],
        note: [
          "Cross the square dedicated to the ANZACs.",
          "穿过纪念澳新军团的广场。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Post Office Square, Brisbane", "邮政广场"],
        note: [
          "Finish in front of the old post office.",
          "在老邮局前的广场结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "brisbane-w3",
    code: "BNE",
    name: ["Brisbane", "布里斯班"],
    country: ["Australia", "澳大利亚"],
    region: "oceania",
    title: ["The gardens at the river bend", "河湾的城市花园"],
    coord: [153.02972, -27.47612],
    points: [
      [43.932, 64.425],
      [51.84, 78.804],
      [55.771, 21.196],
      [56.068, 52.112],
    ],
    stops: [
      {
        name: ["QUT Art Museum", "昆士兰科大美术馆"],
        note: [
          "Start with the university's art collection.",
          "从大学的艺术收藏起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Gardens Theatre", "花园剧院"],
        note: ["Look for the theatre at Gardens Point.", "寻找花园角的剧院。"],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Formal Flower Garden", "规则式花园"],
        note: [
          "Trace the outlines of the formal flower beds.",
          "辨认规则式花坛的轮廓。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["City Botanic Gardens", "市立植物园"],
        note: [
          "Finish on the river bend in the city gardens.",
          "在城市植物园的河弯处结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "barcelona-w1",
    code: "BCN",
    name: ["Barcelona", "巴塞罗那"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["Modernisme on the boulevard", "大道上的现代主义"],
    coord: [2.16454, 41.39143],
    points: [
      [14.808, 21.622],
      [63.966, 61.044],
      [64.738, 32.246],
      [85.192, 78.378],
    ],
    stops: [
      {
        name: ["Tàpies Museum", "塔皮耶斯博物馆"],
        note: [
          "Find the collection of Antoni Tàpies.",
          "寻找安东尼·塔皮耶斯的作品收藏。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Amatller House", "阿马特耶之家"],
        note: [
          "Look for the stepped roofline of Casa Amatller.",
          "寻找阿马特耶之家阶梯状的屋顶线。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Batlló House", "巴特罗之家"],
        note: [
          "Spot the undulating balconies of Gaudí's house.",
          "辨认高迪住宅起伏的阳台。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Casa Mulleras", "穆列拉斯之家"],
        note: [
          "Compare the more restrained façade of Casa Mulleras.",
          "观察穆列拉斯之家较为克制的立面。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "barcelona-w2",
    code: "BCN",
    name: ["Barcelona", "巴塞罗那"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["The lanes of El Born", "博恩区街巷"],
    coord: [2.18117, 41.38596],
    points: [
      [56.936, 21.196],
      [51.042, 23.987],
      [50.759, 76.013],
      [43.064, 78.804],
    ],
    stops: [
      {
        name: ["Arxiu Fotogràfic de Barcelona", "巴塞罗那摄影档案馆"],
        note: [
          "Start with the city's photographic archive.",
          "从城市摄影档案馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["La Puntual", "蓬图阿尔木偶剧场"],
        note: [
          "Find the small puppet theatre of El Born.",
          "寻找博恩区的小木偶剧场。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Picasso Museum", "毕加索博物馆"],
        note: [
          "Look for Picasso's collection in the medieval palaces.",
          "寻找中世纪宫殿里的毕加索收藏。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["European Museum of Modern Art", "欧洲现代艺术博物馆"],
        note: [
          "End with the museum of modern European art.",
          "在欧洲现代艺术博物馆结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "granada-w1",
    code: "GRX",
    name: ["Granada", "格拉纳达"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["Across the Alhambra ridge", "阿尔罕布拉山脊"],
    coord: [-3.59093, 37.17702],
    points: [
      [14.5, 40.679],
      [35.214, 35.3],
      [72.321, 71.258],
      [85.5, 28.742],
    ],
    stops: [
      {
        name: ["Torre de la Vela", "守望塔"],
        note: [
          "Find the watchtower above the citadel.",
          "寻找要塞上方的守望塔。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Plaza de Armas", "武器广场"],
        note: [
          "Walk the length of the old parade ground.",
          "沿旧武器广场走一段。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Museo de la Alhambra", "阿尔罕布拉博物馆"],
        note: [
          "Find the Alhambra collection in Charles V's palace.",
          "在卡洛斯五世宫寻找阿尔罕布拉藏品。",
        ],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Court of the Myrtles", "桃金娘庭院"],
        note: [
          "Look for the long pool between hedges of myrtle.",
          "寻找桃金娘树篱之间的长水池。",
        ],
        walk: 6,
        stay: 20,
      },
    ],
  },
  {
    id: "granada-w2",
    code: "GRX",
    name: ["Granada", "格拉纳达"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["Beside the Darro", "达罗河边"],
    coord: [-3.59335, 37.17828],
    points: [
      [14.5, 76.621],
      [41.449, 33.821],
      [85.5, 23.379],
      [64.969, 48.94],
    ],
    stops: [
      {
        name: ["Casa de los Pisa", "皮萨之家"],
        note: [
          "Start with the historic house of the Pisa family.",
          "从皮萨家族的古宅起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Palacio de los Olvidados", "被遗忘者宫"],
        note: [
          "Look for the palace devoted to the city's forgotten past.",
          "寻找讲述城市被遗忘历史的宫殿。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Archaeological Museum of Granada", "格拉纳达考古博物馆"],
        note: [
          "Find the archaeology collection alongside the Darro.",
          "在达罗河边寻找考古收藏。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Puente del Cadí", "卡迪桥遗址"],
        note: ["End by the remains of the old bridge.", "在老桥遗址旁结束。"],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "madrid-w1",
    illustration: true,
    code: "MAD",
    name: ["Madrid", "马德里"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["The Prado promenade", "普拉多林荫道"],
    coord: [-3.69367, 40.4141],
    points: [
      [49.691, 78.804],
      [55.729, 48.592],
      [47.354, 32.055],
      [44.271, 21.196],
    ],
    stops: [
      {
        name: ["CaixaForum Madrid", "马德里凯克萨文化中心"],
        note: [
          "Start at the arts centre in a former power station.",
          "从旧电站改建的文化中心起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Prado Museum", "普拉多博物馆"],
        note: [
          "Find the main collection of the Prado.",
          "寻找普拉多美术馆的主要展馆。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Fountain of Neptune", "海神喷泉"],
        note: [
          "Look for Neptune's chariot in the fountain.",
          "在喷泉中寻找海神的战车。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["Thyssen-Bornemisza Museum", "提森博物馆"],
        note: [
          "End at the Thyssen collection across the paseo.",
          "在林荫道一侧的提森收藏馆结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "madrid-w2",
    code: "MAD",
    name: ["Madrid", "马德里"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["From palace to opera", "从王宫到歌剧院"],
    coord: [-3.71222, 40.41769],
    points: [
      [30.981, 78.804],
      [45.003, 54.018],
      [49.156, 21.196],
      [69.019, 25.839],
    ],
    stops: [
      {
        name: ["Royal Palace of Madrid", "马德里王宫"],
        note: [
          "Start on the palace side of the square.",
          "从广场的王宫一侧起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Jardines de Lepanto", "勒班陀花园"],
        note: [
          "Trace a path in the Lepanto gardens.",
          "沿勒班陀花园的小径走。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Plaza de Oriente", "东方广场"],
        note: ["Cross the Plaza de Oriente.", "穿过东方广场。"],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Teatro Real", "皇家剧院"],
        note: ["Finish at the royal opera house.", "在皇家歌剧院结束。"],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "madrid-w3",
    code: "MAD",
    name: ["Madrid", "马德里"],
    country: ["Spain", "西班牙"],
    region: "europe",
    title: ["Around the Retiro lake", "丽池公园湖畔"],
    coord: [-3.68363, 40.41535],
    points: [
      [35.309, 52.41],
      [64.251, 78.804],
      [64.691, 53.991],
      [58.834, 21.196],
    ],
    stops: [
      {
        name: ["Parterre Garden", "花坛花园"],
        note: [
          "Study the geometry of the formal flower beds.",
          "观察花坛的几何布局。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Crystal Palace", "水晶宫"],
        note: [
          "Look for the glass pavilion among the trees.",
          "在林间寻找玻璃展馆。",
        ],
        walk: 9,
        stay: 20,
      },
      {
        name: ["Palacio de Velázquez", "委拉斯开兹宫"],
        note: [
          "Find the brick exhibition palace nearby.",
          "寻找附近砖砌的展览宫。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Monument to Alfonso XII", "阿方索十二世纪念碑"],
        note: [
          "End at the monument overlooking the lake.",
          "在俯瞰湖水的纪念碑前结束。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "lisbon-w1",
    code: "LIS",
    name: ["Lisbon", "里斯本"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["The waterfront at Belém", "贝伦的水岸"],
    coord: [-9.20485, 38.69682],
    points: [
      [57.071, 21.196],
      [43.892, 36.485],
      [42.929, 55.108],
      [44.04, 78.804],
    ],
    stops: [
      {
        name: ["Tropical Botanical Garden", "热带植物园"],
        note: [
          "Start among the plants of the tropical garden.",
          "从热带植物园起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Jerónimos Monastery", "热罗尼莫斯修道院"],
        note: [
          "Find the monastery's long carved façade.",
          "寻找修道院绵延的雕饰立面。",
        ],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Império Square", "帝国广场"],
        note: [
          "Cross the garden on the imperial square.",
          "穿过帝国广场的花园。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Monument to the Discoveries", "大发现纪念碑"],
        note: [
          "Finish by the riverside monument shaped like a prow.",
          "在如船首般的河畔纪念碑前结束。",
        ],
        walk: 5,
        stay: 12,
      },
    ],
  },
  {
    id: "lisbon-w2",
    code: "LIS",
    name: ["Lisbon", "里斯本"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["The climbs of Alfama", "阿尔法玛的坡道"],
    coord: [-9.13278, 38.71237],
    points: [
      [51.738, 78.804],
      [56.884, 40.011],
      [44.686, 21.196],
      [43.116, 52.578],
    ],
    stops: [
      {
        name: ["Roman Theatre Museum", "罗马剧院博物馆"],
        note: [
          "Start at the museum of the Roman theatre.",
          "从罗马剧院博物馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Pátio de Dom Fradique", "弗拉迪克庭院"],
        note: [
          "Find the small court named for Dom Fradique.",
          "寻找以弗拉迪克为名的小庭院。",
        ],
        walk: 5,
        stay: 12,
      },
      {
        name: ["São Jorge Castle", "圣若热城堡"],
        note: [
          "Follow the climb to São Jorge's castle.",
          "沿坡道登上圣若热城堡。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Miradouro do Castelo de São Jorge", "圣若热城堡观景台"],
        note: [
          "Turn towards the city from the castle lookout.",
          "在城堡观景台面向里斯本。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "porto-w1",
    code: "OPO",
    name: ["Porto", "波尔图"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["Around the Clérigos tower", "牧师塔周边"],
    coord: [-8.61478, 41.14555],
    points: [
      [28.164, 78.804],
      [20.176, 41.452],
      [45.48, 41.768],
      [79.824, 21.196],
    ],
    stops: [
      {
        name: ["Portuguese Photography Centre", "葡萄牙摄影中心"],
        note: [
          "Find the photography collection in the former prison.",
          "寻找由旧监狱改成的摄影中心。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Mártires da Pátria square", "爱国烈士广场"],
        note: [
          "Cross the square of the Martyrs of the Fatherland.",
          "穿过爱国烈士广场。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Clérigos Tower", "牧师塔"],
        note: ["Look up the slender Clérigos tower.", "抬头看修长的牧师塔。"],
        walk: 3,
        stay: 12,
      },
      {
        name: ["House of Filigree", "金丝工艺之家"],
        note: [
          "End with the delicate metalwork of filigree.",
          "在金丝工艺的精细金属作品前结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "porto-w2",
    code: "OPO",
    name: ["Porto", "波尔图"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["The quays of Ribeira", "里贝拉的码头"],
    coord: [-8.61107, 41.14128],
    points: [
      [56.04, 21.196],
      [68.25, 59.101],
      [54.762, 78.804],
      [31.75, 74.395],
    ],
    stops: [
      {
        name: ["Casa-Museu Guerra Junqueiro", "格拉·容凯罗故居"],
        note: [
          "Start at the house of poet Guerra Junqueiro.",
          "从诗人格拉·容凯罗故居起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Miradouro da Muralha Fernandina", "费尔南迪纳城墙观景点"],
        note: [
          "Look out from the line of the medieval walls.",
          "从中世纪城墙一线望向城外。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Mercadinho da Ribeira", "里贝拉小集市"],
        note: [
          "Walk among the quayside market stalls.",
          "沿码头边的小集市走。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Fonte do Cubo", "立方体喷泉"],
        note: [
          "Finish at the fountain crowned by a cube.",
          "在顶部有立方体的喷泉前结束。",
        ],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "coimbra-w1",
    illustration: true,
    code: "CBR",
    name: ["Coimbra", "科英布拉"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["The university hill", "大学山上"],
    coord: [-8.42615, 40.20781],
    points: [
      [54.48, 21.196],
      [45.964, 59.083],
      [45.52, 78.804],
      [51.49, 76.046],
    ],
    stops: [
      {
        name: [
          "Machado de Castro National Museum",
          "马沙多·德卡斯特罗国家博物馆",
        ],
        note: [
          "Find the sculpture collection on the university hill.",
          "在大学山寻找雕塑收藏。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["University Clock Tower", "大学钟楼"],
        note: [
          "Look up at the clock over the university court.",
          "抬头看大学庭院上方的钟楼。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Biblioteca Joanina", "若阿尼纳图书馆"],
        note: [
          "Find the library named for King João.",
          "寻找以若昂国王为名的图书馆。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Dom João III", "若昂三世雕像"],
        note: [
          "End at the statue of the king in the courtyard.",
          "在庭院里的国王雕像前结束。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "coimbra-w2",
    code: "CBR",
    name: ["Coimbra", "科英布拉"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["Stairs through the Baixa", "下城的阶梯"],
    coord: [-8.429, 40.21147],
    points: [
      [50.576, 22.771],
      [48.063, 23.43],
      [51.124, 21.196],
      [51.937, 78.804],
    ],
    stops: [
      {
        name: ["Pátio da Inquisição", "宗教裁判所庭院"],
        note: [
          "Start in the courtyard of the former Inquisition.",
          "从旧宗教裁判所的庭院起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Centro de Artes Visuais", "视觉艺术中心"],
        note: [
          "Find the contemporary visual arts centre.",
          "寻找当代视觉艺术中心。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Museu Municipal", "市立博物馆"],
        note: [
          "Look for Coimbra's municipal collection.",
          "寻找科英布拉市立收藏馆。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Door and tower of Almedina", "阿尔梅迪纳门塔"],
        note: [
          "Finish at the medieval gate and tower.",
          "在中世纪城门与门塔前结束。",
        ],
        walk: 8,
        stay: 20,
      },
    ],
  },
  {
    id: "coimbra-w3",
    code: "CBR",
    name: ["Coimbra", "科英布拉"],
    country: ["Portugal", "葡萄牙"],
    region: "europe",
    title: ["Crossing the Mondego", "穿过蒙德古河"],
    coord: [-8.42933, 40.20217],
    points: [
      [62.666, 21.196],
      [61.195, 71.297],
      [56.925, 78.804],
      [37.334, 51.5],
    ],
    stops: [
      {
        name: ["Parque Dr. Manuel Braga", "布拉加博士公园"],
        note: [
          "Start on the park paths by the Mondego.",
          "从蒙德古河畔的公园小径起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Pedro e Inês bridge", "佩德罗与伊内斯桥"],
        note: [
          "Cross the river on the bridge named for two lovers.",
          "走过以一对恋人命名的人行桥。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Parque do Choupalinho", "小白杨林公园"],
        note: [
          "Walk through the green of Choupalinho.",
          "穿过小白杨林公园的绿地。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Monastery of Santa Clara-a-Velha", "旧圣克拉拉修道院"],
        note: [
          "End at the remains of the old Santa Clara monastery.",
          "在旧圣克拉拉修道院遗址结束。",
        ],
        walk: 9,
        stay: 12,
      },
    ],
  },
  {
    id: "seoul-w1",
    code: "SEL",
    name: ["Seoul", "首尔"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["Through the palace grounds", "穿行景福宫苑"],
    coord: [126.97765, 37.57866],
    points: [
      [37.793, 78.804],
      [46.22, 35.774],
      [57.849, 21.196],
      [62.207, 66.51],
    ],
    stops: [
      {
        name: ["National Palace Museum of Korea", "国立古宫博物馆"],
        note: [
          "Start with the national collection of palace treasures.",
          "从国立古宫博物馆的宫廷藏品起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Gyeongbokgung Palace", "景福宫"],
        note: ["Follow the axis of the royal palace.", "沿王宫中轴线走一段。"],
        walk: 7,
        stay: 20,
      },
      {
        name: ["National Folk Museum of Korea", "国立民俗博物馆"],
        note: [
          "Find the national museum of folk life.",
          "寻找展示民众生活的国立民俗博物馆。",
        ],
        walk: 5,
        stay: 20,
      },
      {
        name: ["Kumho Museum of Art", "锦湖美术馆"],
        note: ["Finish at the art museum named Kumho.", "在锦湖美术馆结束。"],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "seoul-w2",
    code: "SEL",
    name: ["Seoul", "首尔"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["Courtyards around Insa-dong", "仁寺洞的庭院"],
    coord: [126.9857, 37.57447],
    points: [
      [53.447, 64.38],
      [50.257, 50.352],
      [44.581, 78.804],
      [55.419, 21.196],
    ],
    stops: [
      {
        name: ["Urim Gallery", "友林画廊"],
        note: ["Find the gallery bearing the name Urim.", "寻找友林画廊。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Kyung-In Museum of Fine Art", "耕仁美术馆"],
        note: [
          "Step into the traditional courtyard of Kyung-In.",
          "走入耕仁美术馆的传统庭院。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Hana Art Gallery", "哈娜画廊"],
        note: [
          "Look for the gallery bearing the name Hana.",
          "寻找哈娜画廊的招牌。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Daboseonggomisul Exhibition Hall", "多宝星古美术展馆"],
        note: [
          "Finish with the antique collection at Daboseong.",
          "在多宝星的古美术收藏处结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "busan-w1",
    code: "PUS",
    name: ["Busan", "釜山"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["The lanes of Nampo", "南浦洞的街巷"],
    coord: [129.02962, 35.09924],
    points: [
      [41.067, 78.804],
      [41.761, 51.51],
      [35.826, 21.196],
      [64.174, 23.269],
    ],
    stops: [
      {
        name: ["Jagalchi Market", "札嘎其市场"],
        note: [
          "Start at the market known for its seafood.",
          "从以海产闻名的市场起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["BIFF Square", "釜山国际电影节广场"],
        note: [
          "Search the film festival square for cinema handprints.",
          "在电影节广场寻找电影人的手印。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Gukje Market", "国际市场"],
        note: [
          "Walk the stalls of the international market.",
          "走过国际市场的摊位。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Yongdusan Park", "龙头山公园"],
        note: [
          "End on the wooded rise above Nampo.",
          "在南浦洞上方的龙头山结束。",
        ],
        walk: 8,
        stay: 20,
      },
    ],
  },
  {
    id: "busan-w2",
    code: "PUS",
    name: ["Busan", "釜山"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["The edge of Haeundae", "海云台海岸"],
    coord: [129.15888, 35.16004],
    points: [
      [73.852, 22.508],
      [65.968, 57.813],
      [49.759, 78.804],
      [26.148, 21.196],
    ],
    stops: [
      {
        name: ["Haeundae Traditional Market", "海云台传统市场"],
        note: [
          "Begin in the market streets behind the beach.",
          "从海滩后方的传统市场起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Busan Sea Life Aquarium", "釜山海洋水族馆"],
        note: [
          "Find the aquarium on the Haeundae seafront.",
          "寻找海云台滨海水族馆。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Haeundae Beach", "海云台海水浴场"],
        note: [
          "Follow the sand along Haeundae's shore.",
          "沿海云台沙滩走一段。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Green Railway Trail", "绿线步道"],
        note: [
          "Find the walking path on the old railway alignment.",
          "寻找利用旧铁路线开辟的步道。",
        ],
        walk: 11,
        stay: 20,
      },
    ],
  },
  {
    id: "incheon-w1",
    illustration: true,
    code: "ICN",
    name: ["Incheon", "仁川"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["The Chinatown hillside", "中华街山坡"],
    coord: [126.62093, 37.47561],
    points: [
      [38.112, 21.196],
      [46.078, 78.804],
      [54.667, 54.821],
      [61.888, 77.356],
    ],
    stops: [
      {
        name: ["Incheon Chinatown", "仁川中华街"],
        note: [
          "Start among the streets of Incheon's Chinatown.",
          "从仁川中华街的巷道起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Statue of Confucius", "孔子像"],
        note: [
          "Look for the statue of the Chinese philosopher.",
          "寻找孔子的雕像。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Jayu Park", "自由公园"],
        note: ["Climb to the park called Freedom.", "走上名为自由的山坡公园。"],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Chemulpo Club", "济物浦俱乐部"],
        note: [
          "End at the former club for port residents.",
          "在旧港口的济物浦俱乐部结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "incheon-w2",
    code: "ICN",
    name: ["Incheon", "仁川"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["The old treaty port", "旧开港场街区"],
    coord: [126.6247, 37.4718],
    points: [
      [49.303, 78.804],
      [39.992, 36.901],
      [56.354, 21.196],
      [60.008, 51.964],
    ],
    stops: [
      {
        name: ["Incheon Customs History Museum", "仁川海关历史馆"],
        note: [
          "Start with the history of Incheon's customs service.",
          "从海关历史馆开始。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Open Port Architecture Hall", "开港场近代建筑展示馆"],
        note: [
          "Find the exhibition devoted to treaty-port buildings.",
          "寻找开港时期建筑的展览馆。",
        ],
        walk: 11,
        stay: 20,
      },
      {
        name: ["Hongyemun Gate", "虹霓门"],
        note: [
          "Pass the old arched gate above the street.",
          "走过街道上方的旧拱门。",
        ],
        walk: 9,
        stay: 12,
      },
      {
        name: ["Sinpo Traditional Market", "新浦传统市场"],
        note: [
          "Finish among the stalls of Sinpo Market.",
          "在新浦市场的摊位间收尾。",
        ],
        walk: 8,
        stay: 12,
      },
    ],
  },
  {
    id: "incheon-w3",
    code: "ICN",
    name: ["Incheon", "仁川"],
    country: ["South Korea", "韩国"],
    region: "asia",
    title: ["Songdo Central Park", "松岛中央公园"],
    coord: [126.63711, 37.39371],
    points: [
      [31.091, 78.804],
      [17.953, 27.823],
      [82.047, 64.143],
      [64.701, 21.196],
    ],
    stops: [
      {
        name: ["Incheon Urban History Museum", "仁川都市历史馆"],
        note: [
          "Find the museum tracing Incheon's urban growth.",
          "寻找讲述仁川城市发展的博物馆。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Tri-bowl", "三碗艺术空间"],
        note: [
          "Trace the three rounded shells of the arts venue.",
          "辨认艺术空间的三个碗形外壳。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["Songdo Central Park", "松岛中央公园"],
        note: [
          "Follow the water through Songdo's central park.",
          "沿松岛中央公园的水道散步。",
        ],
        walk: 8,
        stay: 20,
      },
      {
        name: ["Central Park Sculpture Garden", "中央公园雕塑园"],
        note: ["End among the sculptures in the park.", "在公园的雕塑间结束。"],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "jaipur-w1",
    code: "JAI",
    name: ["Jaipur", "斋浦尔"],
    country: ["India", "印度"],
    region: "asia",
    title: ["Below the walls of Amber", "琥珀堡城墙下"],
    coord: [75.85089, 26.98966],
    points: [
      [51.32, 32.629],
      [48.68, 21.196],
      [51.127, 51.806],
      [49.451, 78.804],
    ],
    stops: [
      {
        name: ["Panna Meena ka Kund", "安梅尔村阶井"],
        note: [
          "Look down the repeating stairs of the stepwell.",
          "俯看阶井层层重复的石阶。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Anokhi Museum", "阿诺基博物馆"],
        note: [
          "Find the museum of hand-block printing.",
          "寻找展示木版印花的博物馆。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Jagat Shiromani Temple", "贾加特·希罗马尼庙"],
        note: [
          "Study the carved entrance to the old temple.",
          "端详老神庙雕刻细密的入口。",
        ],
        walk: 12,
        stay: 12,
      },
      {
        name: ["Amber Palace", "安梅尔宫"],
        note: ["Finish at the palace above the lake.", "在湖上方的宫殿结束。"],
        walk: 11,
        stay: 12,
      },
    ],
  },
  {
    id: "jaipur-w2",
    code: "JAI",
    name: ["Jaipur", "斋浦尔"],
    country: ["India", "印度"],
    region: "asia",
    title: ["Pink City bazaars", "粉红之城的集市"],
    coord: [75.81626, 26.91967],
    points: [
      [83.355, 31.836],
      [79.533, 21.196],
      [16.645, 78.804],
      [29.641, 74.063],
    ],
    stops: [
      {
        name: ["Sari Market", "纱丽市场"],
        note: [
          "Begin among the stalls selling saris.",
          "从售卖纱丽的摊位出发。",
        ],
        stay: 15,
        walk: 0,
      },
      {
        name: ["Purohit Ji Ka Katla", "普罗希特市场"],
        note: [
          "Look for wedding finery in the covered Katla market.",
          "在普罗希特市场的廊道里寻找婚庆用品。",
        ],
        stay: 15,
        walk: 4,
      },
      {
        name: ["Chameliwala Market", "查梅利瓦拉市场"],
        note: [
          "Find the jewellers in Chameliwala Market.",
          "在查梅利瓦拉市场寻找银饰铺。",
        ],
        stay: 15,
        walk: 42,
      },
      {
        name: ["Jayanti Market", "贾扬蒂市场"],
        note: [
          "End in the lanes of Jayanti Market near MI Road.",
          "在米尔扎·伊斯梅尔路旁的贾扬蒂市场结束。",
        ],
        stay: 15,
        walk: 8,
      },
    ],
  },
  {
    id: "delhi-w1",
    code: "DEL",
    name: ["Delhi", "德里"],
    country: ["India", "印度"],
    region: "asia",
    title: ["The gardens of Nizamuddin", "尼扎穆丁的花园"],
    coord: [77.24886, 28.59336],
    points: [
      [45.075, 78.804],
      [45.14, 60.728],
      [60.004, 68.33],
      [39.996, 21.196],
    ],
    stops: [
      {
        name: ["Arab Serai", "阿拉伯旅舍遗址"],
        note: [
          "Start at the remains of the old Arab caravanserai.",
          "从旧阿拉伯旅舍遗址起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Humayun's Tomb", "胡马雍陵"],
        note: [
          "Find the great garden tomb of the Mughal emperor.",
          "寻找莫卧儿皇帝的花园陵墓。",
        ],
        walk: 4,
        stay: 12,
      },
      {
        name: ["Barber's Tomb", "理发师之墓"],
        note: [
          "Look for the smaller tomb called the Barber's.",
          "寻找被称作理发师之墓的小陵墓。",
        ],
        walk: 7,
        stay: 12,
      },
      {
        name: ["Sunder Nursery", "桑德尔苗圃"],
        note: [
          "End in the nursery gardens north of the tombs.",
          "在陵墓以北的苗圃花园结束。",
        ],
        walk: 13,
        stay: 20,
      },
    ],
  },
  {
    id: "delhi-w2",
    code: "DEL",
    name: ["Delhi", "德里"],
    country: ["India", "印度"],
    region: "asia",
    title: ["The tombs of Lodi Garden", "洛迪花园古迹"],
    coord: [77.22009, 28.59351],
    points: [
      [42.837, 78.804],
      [51.774, 55.161],
      [51.157, 48.026],
      [57.163, 21.196],
    ],
    stops: [
      {
        name: ["Muhammad Shah's Tomb", "穆罕默德沙陵"],
        note: ["Begin at the tomb of Muhammad Shah.", "从穆罕默德沙陵起步。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Bara Gumbad", "大穹顶"],
        note: [
          "Face the great dome named Bara Gumbad.",
          "面向名为大穹顶的建筑。",
        ],
        walk: 6,
        stay: 12,
      },
      {
        name: ["Shish Gumbad", "琉璃穹顶"],
        note: [
          "Compare its neighbour named for glazed tiles.",
          "比较旁边因琉璃砖得名的穹顶。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Tomb of Sikandar Lodi", "锡坎德尔·洛迪陵"],
        note: [
          "Finish by the walled tomb of Sikandar Lodi.",
          "在锡坎德尔·洛迪陵的围墙边结束。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "mumbai-w1",
    illustration: true,
    code: "BOM",
    name: ["Mumbai", "孟买"],
    country: ["India", "印度"],
    region: "asia",
    title: ["The harbour at Colaba", "科拉巴港岸"],
    coord: [72.83345, 18.92407],
    points: [
      [56.871, 78.804],
      [52.531, 66.452],
      [43.129, 30.069],
      [47.634, 21.196],
    ],
    stops: [
      {
        name: ["Gateway of India", "印度门"],
        note: [
          "Start beneath the great arch facing the harbour.",
          "从面向港口的大拱门起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Shivaji Maharaj Statue", "希瓦吉雕像"],
        note: [
          "Find the figure of the Maratha ruler.",
          "寻找马拉塔君主的雕像。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Wellington Fountain", "惠灵顿喷泉"],
        note: [
          "Circle the fountain dedicated to Wellington.",
          "绕惠灵顿喷泉走一圈。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["CSMVS Children’s Museum", "儿童博物馆"],
        note: [
          "End at the museum for younger visitors.",
          "在面向儿童的博物馆结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "mumbai-w2",
    code: "BOM",
    name: ["Mumbai", "孟买"],
    country: ["India", "印度"],
    region: "asia",
    title: ["The Kala Ghoda arts district", "卡拉哥达的艺术街区"],
    coord: [72.83169, 18.92719],
    points: [
      [44.548, 78.804],
      [46.978, 45.95],
      [41.996, 31.758],
      [58.004, 21.196],
    ],
    stops: [
      {
        name: ["National Gallery of Modern Art", "国立现代美术馆"],
        note: [
          "Start at the national collection of modern art.",
          "从国立现代美术馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Jehangir Art Gallery", "贾汉吉尔美术馆"],
        note: [
          "Look for the galleries named for Jehangir.",
          "寻找以贾汉吉尔为名的画廊。",
        ],
        walk: 3,
        stay: 20,
      },
      {
        name: ["David Sassoon Library", "大卫·沙逊图书馆"],
        note: [
          "Find the old library on the edge of Kala Ghoda.",
          "寻找艺术区边缘的大卫·沙逊图书馆。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Knesset Eliyahoo", "以利亚犹太会堂"],
        note: ["End at the distinctive synagogue.", "在以利亚犹太会堂结束。"],
        walk: 3,
        stay: 12,
      },
    ],
  },
  {
    id: "mumbai-w3",
    code: "BOM",
    name: ["Mumbai", "孟买"],
    country: ["India", "印度"],
    region: "asia",
    title: ["Fort's stone façades", "堡区的石砌立面"],
    coord: [72.83599, 18.93535],
    points: [
      [48.098, 21.196],
      [53.474, 52.391],
      [50.213, 63.964],
      [46.526, 78.804],
    ],
    stops: [
      {
        name: [
          "Chhatrapati Shivaji Maharaj Terminus",
          "贾特拉帕蒂·希瓦吉终点站",
        ],
        note: [
          "Examine the high roofline of the railway terminus.",
          "观察终点站高耸的屋顶轮廓。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Ruttonsee Mujee Fountain", "鲁通西喷泉"],
        note: [
          "Find the drinking fountain named Ruttonsee Mujee.",
          "寻找鲁通西饮水喷泉。",
        ],
        walk: 10,
        stay: 20,
      },
      {
        name: ["RBI Monetary Museum", "印度储备银行货币博物馆"],
        note: [
          "Look for the Reserve Bank's collection of money.",
          "寻找印度储备银行的货币收藏。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Horniman Circle Gardens", "霍尼曼环形花园"],
        note: ["Finish in the circular city garden.", "在圆形的城市花园结束。"],
        walk: 5,
        stay: 20,
      },
    ],
  },
  {
    id: "buenosaires-w1",
    illustration: true,
    code: "BUE",
    name: ["Buenos Aires", "布宜诺斯艾利斯"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["Recoleta's museum quarter", "雷科莱塔博物馆街区"],
    coord: [-58.3911, -34.5866],
    points: [
      [66.592, 21.196],
      [46.992, 49.122],
      [33.408, 38.42],
      [46.148, 78.804],
    ],
    stops: [
      {
        name: ["Palais de Glace", "冰宫"],
        note: [
          "Start at the exhibition building named Palais de Glace.",
          "从名为冰宫的展馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Plaza Intendente Alvear", "阿尔韦亚尔广场"],
        note: [
          "Walk the paths across Alvear square.",
          "沿阿尔韦亚尔广场的步道走。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Recoleta Cultural Center", "雷科莱塔文化中心"],
        note: [
          "Find the arts centre at the old Recoleta complex.",
          "寻找雷科莱塔老建筑群里的文化中心。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Rubber Tree of Recoleta", "雷科莱塔橡胶树"],
        note: [
          "Finish under the spreading rubber tree.",
          "在舒展枝条的大橡胶树下收尾。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "cordoba-w1",
    illustration: true,
    code: "COR",
    name: ["Córdoba", "科尔多瓦"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["Around the Jesuit Block", "耶稣会街区漫步"],
    coord: [-64.18486, -31.41689],
    points: [
      [71.776, 38.544],
      [55.821, 37.571],
      [61.458, 21.196],
      [28.224, 78.804],
    ],
    stops: [
      {
        name: ["Plaza San Martín", "圣马丁广场"],
        note: [
          "Begin on the square named for General San Martín.",
          "从圣马丁将军广场起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Córdoba Cathedral, Argentina", "科尔多瓦主教座堂"],
        note: [
          "Face the domed cathedral beside the square.",
          "在广场边正对穹顶大教堂。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Cabildo of Córdoba", "科尔多瓦旧市政厅"],
        note: [
          "Follow the arches of the old colonial town hall.",
          "沿殖民时期旧市政厅的拱廊走。",
        ],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Church of the Society of Jesus", "耶稣会教堂"],
        note: [
          "End at the church in the Jesuit Block.",
          "在耶稣会街区的教堂结束。",
        ],
        walk: 6,
        stay: 12,
      },
    ],
  },
  {
    id: "cordoba-w2",
    code: "COR",
    name: ["Córdoba", "科尔多瓦"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["The galleries of Nueva Córdoba", "新科尔多瓦的展馆"],
    coord: [-64.18504, -31.42514],
    points: [
      [53.836, 21.196],
      [46.164, 42.952],
      [51.014, 66.922],
      [50.984, 78.804],
    ],
    stops: [
      {
        name: ["Mercado Sud", "南市场"],
        note: ["Start at the southern market.", "从南市场起步。"],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Paseo del Buen Pastor", "善牧长廊"],
        note: [
          "Follow the public promenade of Buen Pastor.",
          "沿善牧长廊步行。",
        ],
        walk: 8,
        stay: 20,
      },
      {
        name: ["Evita Fine Arts Museum", "埃维塔美术馆"],
        note: [
          "Find the fine arts museum in the grand old mansion.",
          "寻找老公馆里的美术馆。",
        ],
        walk: 7,
        stay: 20,
      },
      {
        name: ["Plaza España", "西班牙广场"],
        note: [
          "Finish where the avenues meet at Plaza España.",
          "在多条大道交汇的西班牙广场收尾。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "cordoba-w3",
    code: "COR",
    name: ["Córdoba", "科尔多瓦"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["The lanes of Güemes", "圭梅斯的街巷"],
    coord: [-64.19178, -31.42386],
    points: [
      [53.316, 53.729],
      [54.803, 21.196],
      [46.191, 48.282],
      [45.197, 78.804],
    ],
    stops: [
      {
        name: ["Volcán Azul Libros & Arte", "蓝火山书店"],
        note: [
          "Find the bookshop named for a blue volcano.",
          "寻找以蓝色火山为名的书店。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Galería Marchiaro", "马尔基亚罗画廊"],
        note: [
          "Look for the Marchiaro gallery in Güemes.",
          "在圭梅斯街区寻找马尔基亚罗画廊。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Casa 13", "十三号艺术之家"],
        note: [
          "Find the independent art space called Casa 13.",
          "寻找名为十三号之家的独立艺术空间。",
        ],
        walk: 4,
        stay: 20,
      },
      {
        name: ["Museo Casa De Pepino", "佩皮诺故居博物馆"],
        note: [
          "End at the house museum named for Pepino.",
          "在佩皮诺故居博物馆结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "rosario-w1",
    illustration: true,
    code: "ROS",
    name: ["Rosario", "罗萨里奥"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["The flag monument and river", "国旗纪念碑与河岸"],
    coord: [-60.63009, -32.94749],
    points: [
      [51.576, 78.804],
      [43.8, 59.225],
      [55.262, 66.09],
      [56.2, 21.196],
    ],
    stops: [
      {
        name: ["Municipal Council Rosario", "罗萨里奥市议会"],
        note: [
          "Start at the council building near the river.",
          "从河边的市议会大楼起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["National Flag Memorial", "国旗纪念碑"],
        note: [
          "Look up the tall tower of the national flag memorial.",
          "抬头看国旗纪念碑高耸的塔身。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Estatua de Manuel Belgrano", "贝尔格拉诺将军雕像"],
        note: [
          "Find the monument to flag designer Manuel Belgrano.",
          "寻找国旗设计者贝尔格拉诺的雕像。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Parque Nacional de la Bandera", "国旗公园"],
        note: [
          "End in the broad park beside the Paraná.",
          "在巴拉那河畔开阔的公园结束。",
        ],
        walk: 3,
        stay: 20,
      },
    ],
  },
  {
    id: "rosario-w2",
    code: "ROS",
    name: ["Rosario", "罗萨里奥"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["The theatres of central Rosario", "罗萨里奥的中心剧场街"],
    coord: [-60.64056, -32.9456],
    points: [
      [32.877, 36.643],
      [59.021, 21.196],
      [55.558, 78.804],
      [67.123, 39.123],
    ],
    stops: [
      {
        name: ["Plaza Pringles", "普林格尔斯广场"],
        note: ["Start in the square named Pringles.", "从普林格尔斯广场起步。"],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Teatro Broadway", "百老汇剧院"],
        note: [
          "Find Rosario's own Broadway theatre.",
          "寻找罗萨里奥的百老汇剧院。",
        ],
        walk: 9,
        stay: 20,
      },
      {
        name: ["Teatro La Comedia", "喜剧剧院"],
        note: [
          "Look for the playhouse called La Comedia.",
          "寻找名为喜剧的剧院。",
        ],
        walk: 9,
        stay: 20,
      },
      {
        name: ["International Museum for Democracy", "国际民主博物馆"],
        note: [
          "End at the museum devoted to democracy.",
          "在讲述民主历史的博物馆结束。",
        ],
        walk: 7,
        stay: 20,
      },
    ],
  },
  {
    id: "rosario-w3",
    code: "ROS",
    name: ["Rosario", "罗萨里奥"],
    country: ["Argentina", "阿根廷"],
    region: "south",
    title: ["Parque Independencia on foot", "独立公园步行记"],
    coord: [-60.65707, -32.95609],
    points: [
      [53.186, 21.196],
      [53.369, 78.804],
      [46.631, 30.591],
      [52.182, 41.984],
    ],
    stops: [
      {
        name: ["Juan B. Castagnino Fine Arts Museum", "卡斯塔尼诺美术馆"],
        note: [
          "Start at the fine arts museum named for Castagnino.",
          "从卡斯塔尼诺美术馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Rosedal Domingo Guaragna", "玫瑰园"],
        note: [
          "Follow the walks through the rose collection.",
          "沿玫瑰园的步道走。",
        ],
        walk: 12,
        stay: 20,
      },
      {
        name: ["Jardín Francés", "法式花园"],
        note: [
          "Compare the symmetry of the French garden.",
          "观察法式花园的对称布局。",
        ],
        walk: 11,
        stay: 20,
      },
      {
        name: ["El Calendario", "花卉日历"],
        note: [
          "Finish at the date spelled out in the flower beds.",
          "在花坛拼出的日期前收尾。",
        ],
        walk: 4,
        stay: 12,
      },
    ],
  },
  {
    id: "cairo-w1",
    code: "CAI",
    name: ["Cairo", "开罗"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Around Tahrir Square", "解放广场周边"],
    coord: [31.23611, 30.04599],
    points: [
      [69.173, 78.804],
      [40.881, 30.893],
      [43.995, 76.218],
      [30.827, 21.196],
    ],
    stops: [
      {
        name: ["Bab Al-Louq Vegetable Market", "巴卜卢克蔬菜市场"],
        note: [
          "Start among the vegetable stalls of Bab Al-Louq.",
          "从巴卜卢克蔬菜市场的摊位起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Mashrabia Gallery", "马什拉比亚画廊"],
        note: [
          "Find the gallery named for a wooden lattice screen.",
          "寻找以木格窗为名的画廊。",
        ],
        walk: 11,
        stay: 20,
      },
      {
        name: ["El Tahrir Square", "解放广场"],
        note: [
          "Walk out into the broad central square.",
          "走到市中心开阔的解放广场。",
        ],
        walk: 6,
        stay: 20,
      },
      {
        name: ["Egyptian Museum", "埃及博物馆"],
        note: [
          "Finish at the Egyptian Museum beside Tahrir.",
          "在解放广场边的埃及博物馆结束。",
        ],
        walk: 9,
        stay: 20,
      },
    ],
  },
  {
    id: "alexandria-w1",
    illustration: true,
    code: "ALY",
    name: ["Alexandria", "亚历山大"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["The library by the sea", "滨海图书馆"],
    coord: [29.90844, 31.20934],
    points: [
      [43.998, 64.023],
      [58.704, 78.804],
      [54.101, 21.622],
      [41.296, 21.196],
    ],
    stops: [
      {
        name: ["Planetarium Science Center", "天文馆科学中心"],
        note: [
          "Find the spherical planetarium by the library.",
          "寻找图书馆旁的球形天文馆。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Bibliotheca Alexandrina", "亚历山大图书馆"],
        note: [
          "Trace the sloping roof of the great library.",
          "描出图书馆倾斜的屋顶线。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Sculpture of the sails in Alexandria", "亚历山大风帆雕塑"],
        note: ["Find the sculpture shaped like sails.", "寻找风帆造型的雕塑。"],
        walk: 3,
        stay: 12,
      },
      {
        name: ["El Selsela Park", "西尔塞拉公园"],
        note: [
          "End at the park overlooking the sea.",
          "在眺望大海的公园里结束。",
        ],
        walk: 2,
        stay: 20,
      },
    ],
  },
  {
    id: "alexandria-w2",
    code: "ALY",
    name: ["Alexandria", "亚历山大"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Around the Raml station", "拉姆勒车站周边"],
    coord: [29.90093, 31.19921],
    points: [
      [53.148, 69.096],
      [56.202, 78.804],
      [53.736, 21.196],
      [43.798, 29.238],
    ],
    stops: [
      {
        name: ["Cavafy Museum", "卡瓦菲斯博物馆"],
        note: [
          "Begin with the collection devoted to poet Cavafy.",
          "从诗人卡瓦菲斯的收藏馆起步。",
        ],
        walk: 0,
        stay: 20,
      },
      {
        name: ["Alexandria Opera House", "亚历山大歌剧院"],
        note: ["Find the city's opera house.", "寻找亚历山大歌剧院。"],
        walk: 2,
        stay: 20,
      },
      {
        name: ["Mahatet El Raml", "拉姆勒车站"],
        note: ["Look for the tram stop of Raml.", "找到拉姆勒的有轨电车站。"],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Saad Zaghloul Park", "萨阿德·扎格卢勒公园"],
        note: [
          "End in the park named for Saad Zaghloul.",
          "在以萨阿德·扎格卢勒为名的公园结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "alexandria-w3",
    code: "ALY",
    name: ["Alexandria", "亚历山大"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Along the Anfushi harbour", "安富希港岸"],
    coord: [29.883, 31.2105],
    points: [
      [48.294, 78.804],
      [42.761, 45.655],
      [53.404, 30.491],
      [57.239, 21.196],
    ],
    stops: [
      {
        name: ["El Morsi Abou El Abbas Mosque", "阿布·阿巴斯清真寺"],
        note: [
          "Start at the mosque of Abu al-Abbas.",
          "从阿布·阿巴斯清真寺起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Halaket El-Samak fish market", "鱼市场"],
        note: [
          "Find the harbour market for the day's fish.",
          "寻找出售当日渔获的港口市场。",
        ],
        walk: 10,
        stay: 12,
      },
      {
        name: ["Alexandria Aquarium", "亚历山大水族馆"],
        note: ["Pass the aquarium near the headland.", "经过岬角旁的水族馆。"],
        walk: 8,
        stay: 12,
      },
      {
        name: ["Citadel of Qaitbay", "盖特贝城堡"],
        note: [
          "Finish at the stone citadel facing the sea.",
          "在面向大海的石砌城堡结束。",
        ],
        walk: 4,
        stay: 20,
      },
    ],
  },
  {
    id: "luxor-w1",
    illustration: true,
    code: "LXR",
    name: ["Luxor", "卢克索"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Along Luxor's corniche", "卢克索滨河步道"],
    coord: [32.63969, 25.70016],
    points: [
      [53.33, 78.804],
      [46.67, 65.118],
      [50.176, 58.341],
      [51.574, 21.196],
    ],
    stops: [
      {
        name: ["Aboudi Bookshop", "阿布迪书店"],
        note: [
          "Start at the bookseller near the temple.",
          "从神庙附近的书店起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Luxor Temple", "卢克索神庙"],
        note: [
          "Look up at the pylons of Luxor Temple.",
          "抬头看卢克索神庙的塔门。",
        ],
        walk: 3,
        stay: 12,
      },
      {
        name: ["Sidi Abou Al Hagag Al Aqsry Mosque", "阿布哈加格清真寺"],
        note: [
          "Find the mosque built into the temple complex.",
          "寻找建在神庙建筑群中的清真寺。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Mummification Museum", "木乃伊博物馆"],
        note: [
          "Finish with the riverside museum of mummification.",
          "在河畔的木乃伊博物馆结束。",
        ],
        walk: 5,
        stay: 20,
      },
    ],
  },
  {
    id: "luxor-w2",
    code: "LXR",
    name: ["Luxor", "卢克索"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["The courts of Karnak", "卡纳克的庭院"],
    coord: [32.65703, 25.71894],
    points: [
      [20.599, 28.837],
      [54.595, 21.196],
      [58.755, 47.266],
      [79.401, 78.804],
    ],
    stops: [
      {
        name: ["Port of the Temple", "神庙码头"],
        note: [
          "Begin at the temple's ancient landing place.",
          "从神庙的古码头起步。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Temple of Sethos II", "塞提二世神庙"],
        note: [
          "Find the sanctuary built for Seti II.",
          "寻找塞提二世的小神庙。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Taharqa Kiosk", "塔哈尔卡亭"],
        note: [
          "Look for the kiosk of the Kushite ruler Taharqa.",
          "寻找库施法老塔哈尔卡的亭柱。",
        ],
        walk: 2,
        stay: 12,
      },
      {
        name: ["Great Hypostyle Hall", "大柱厅"],
        note: [
          "Finish among the giant columns of the hypostyle hall.",
          "在大柱厅的巨柱间结束。",
        ],
        walk: 2,
        stay: 12,
      },
    ],
  },
  {
    id: "luxor-w3",
    code: "LXR",
    name: ["Luxor", "卢克索"],
    country: ["Egypt", "埃及"],
    region: "africa",
    title: ["Temples on the west bank", "西岸神庙漫步"],
    coord: [32.60564, 25.72413],
    points: [
      [64.336, 75.021],
      [63.037, 21.196],
      [37.551, 21.474],
      [35.664, 78.804],
    ],
    stops: [
      {
        name: ["Colossi of Memnon", "门农巨像"],
        note: [
          "Face the twin seated figures of the Colossi.",
          "正对两尊并列的门农坐像。",
        ],
        walk: 0,
        stay: 12,
      },
      {
        name: ["Ramesseum", "拉美西斯神庙"],
        note: [
          "Find the great memorial temple of Ramesses II.",
          "寻找拉美西斯二世的纪念神庙。",
        ],
        walk: 20,
        stay: 12,
      },
      {
        name: ["Deir El-Medineh", "工匠村"],
        note: [
          "Trace the remains of the ancient workers' village.",
          "辨认古代工匠村留下的屋基。",
        ],
        walk: 21,
        stay: 12,
      },
      {
        name: ["Medinet Habu", "哈布城神庙"],
        note: [
          "Finish at the temple precinct of Medinet Habu.",
          "在哈布城神庙结束。",
        ],
        walk: 21,
        stay: 12,
      },
    ],
  },
];
