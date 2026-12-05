import { classicEditions } from "./classic-editions.js";
import { streetEditions } from "./street-editions.js";
import { journeys } from "./journeys.js";
// Bilingual field notes for the offline atlas. Walking and dwell times are suggested minutes.
import { tr } from "./i18n.js";

const place = (en, zh, walk, stay, note, cn, rain = "", wet = "") => ({
  name: [en, zh],
  walk,
  stay,
  note: [note, cn],
  rain: [rain, wet],
});

export const regions = {
  asia: ["Asia", "亚洲"],
  europe: ["Europe", "欧洲"],
  north: ["North America", "北美洲"],
  south: ["South America", "南美洲"],
  africa: ["Africa", "非洲"],
  oceania: ["Oceania", "大洋洲"],
};

export const editions = [
  {
    id: "shanghai",
    code: "SHA",
    name: ["Shanghai", "上海"],
    region: "asia",
    country: ["China", "中国"],
    coord: [121.49, 31.24],
    title: ["Suzhou Creek to the Bund", "沿苏州河走到外滩"],
    blurb: [
      "Trace a bend in the creek from a clock tower to the open Huangpu.",
      "从邮政钟楼出发，沿一弯苏州河走向开阔的黄浦江。",
    ],
    stops: [
      place(
        "Shanghai Postal Museum",
        "上海邮政博物馆",
        0,
        40,
        "From the opposite bank, find the clock above the corner tower and the columns facing the creek.",
        "站在苏州河对岸，先找转角塔顶的钟面，再看沿河立面成排的石柱。",
        "Postal history galleries",
        "邮政陈列厅",
      ),
      place(
        "Zhapu Road Bridge",
        "乍浦路桥",
        12,
        25,
        "Look downstream: frame the steel truss at the creek mouth against the distant Pudong skyline.",
        "沿河向东看，把河口的钢桁架和远处浦东的天际线叠进同一个画面。",
        "Riverside café",
        "河畔咖啡馆",
      ),
      place(
        "Garden Bridge",
        "外白渡桥",
        8,
        20,
        "From the footway, follow the steel diagonals overhead to the point where the two rivers meet.",
        "沿人行道仰看一道接一道的钢梁，再从三角形的空隙里找苏州河汇入黄浦江的地方。",
      ),
      place(
        "Huangpu Park",
        "黄浦公园",
        7,
        30,
        "At the river rail, watch a ferry cut across the long wake of a passing barge.",
        "靠江边栏杆站一会儿，看横过江面的渡轮怎样切开驳船拖出的长长尾波。",
      ),
    ],
  },
  {
    id: "tokyo",
    code: "TYO",
    name: ["Tokyo", "东京"],
    region: "asia",
    country: ["Japan", "日本"],
    coord: [139.8, 35.71],
    title: ["Lanterns of Asakusa", "浅草灯笼下"],
    blurb: [
      "Follow a giant red lantern through shopfronts and temple courtyards to the Sumida.",
      "从雷门的大红灯笼穿过商店与寺院，一路走到隅田川。",
    ],
    stops: [
      place(
        "Kaminarimon",
        "雷门",
        0,
        15,
        "Look beneath the enormous red lantern for the carved dragon on its base.",
        "从雷门大灯笼下方抬头，看灯笼底座上盘绕的木雕龙。",
      ),
      place(
        "Nakamise Street",
        "仲见世商店街",
        2,
        25,
        "Look down the rows of shop roofs: they make two straight lines leading towards the temple gate.",
        "沿仲见世两排商铺的檐线向前看，它们把目光一直引向寺门。",
        "Shin-Nakamise arcade",
        "新仲见世拱廊",
      ),
      place(
        "Sensō-ji",
        "浅草寺",
        6,
        30,
        "From the incense burner, raise your eyes to the broad sweep of the main hall’s tiled roof.",
        "从香炉旁抬头，顺着本堂宽阔的瓦顶看它怎样向两侧舒展开来。",
      ),
      place(
        "Sumida Park",
        "隅田公园",
        12,
        25,
        "From the river rail, look for Tokyo Skytree above the far bank and a passing boat below it.",
        "站在河栏边，找对岸屋顶上方的晴空塔，等一艘船从塔影下方经过。",
      ),
    ],
  },
  {
    id: "paris",
    code: "PAR",
    name: ["Paris", "巴黎"],
    region: "europe",
    country: ["France", "法国"],
    coord: [2.34, 48.86],
    title: ["An island on the Seine", "塞纳河上的岛"],
    blurb: [
      "A garden at the island’s tip, a triangle of houses and a quay beside the Seine.",
      "从西岱岛尖端的花园出发，经过三角形广场，再回到塞纳河边。",
    ],
    stops: [
      place(
        "Pont Neuf",
        "新桥",
        0,
        15,
        "Follow the stone parapet and look down at the two arms of the Seine.",
        "沿石栏杆慢行，俯看塞纳河绕岛而过的两条水道。",
      ),
      place(
        "Square du Vert-Galant",
        "绿骑士广场",
        3,
        25,
        "Walk to the tapering end of the garden and watch the river meet itself.",
        "走到花园最窄的一端，望向两条水道交汇的地方。",
      ),
      place(
        "Place Dauphine",
        "太子广场",
        5,
        25,
        "Step between the brick façades and trace the triangular outline of the square.",
        "从砖色楼房之间穿入，沿着广场的三角轮廓散步。",
        "Place Dauphine café",
        "太子广场咖啡馆",
      ),
      place(
        "Quai de l’Horloge",
        "钟楼河岸",
        4,
        20,
        "Follow the quay east until the clock tower comes into view.",
        "沿北岸向东走，直到钟楼出现在眼前。",
      ),
    ],
  },
  {
    id: "london",
    code: "LON",
    name: ["London", "伦敦"],
    region: "europe",
    country: ["United Kingdom", "英国"],
    coord: [-0.1, 51.51],
    title: ["From Tate to Borough Market", "从泰特走到博罗市场"],
    blurb: [
      "Brick, thatch and steel along a short stretch of the South Bank.",
      "沿泰晤士河的南岸，依次读过砖墙、茅草屋顶与钢桥。",
    ],
    stops: [
      place(
        "Tate Modern",
        "泰特现代美术馆",
        0,
        40,
        "Find the former power station’s chimney, then walk around to the river terrace.",
        "找到旧发电站的烟囱，再绕向临河平台。",
        "Turbine Hall",
        "涡轮大厅",
      ),
      place(
        "Millennium Bridge",
        "千禧桥",
        3,
        20,
        "Walk onto the bridge until St Paul’s dome sits above its converging cables.",
        "踏上桥面，看圣保罗大教堂的圆顶如何落在两排钢索之间。",
      ),
      place(
        "Shakespeare’s Globe",
        "莎士比亚环球剧场",
        6,
        20,
        "Back on the south bank, look for a white timber building with a thatched roof.",
        "回到南岸，寻找那座白色木构、茅草屋顶的剧场。",
      ),
      place(
        "Southwark Cathedral",
        "南华克座堂",
        12,
        25,
        "Leave the wharf for the quiet stone walls beside Borough Market.",
        "离开河边码头，走向博罗市场旁安静的石墙。",
        "Borough Market",
        "博罗市场",
      ),
    ],
  },
  {
    id: "newyork",
    code: "NYC",
    name: ["New York", "纽约"],
    region: "north",
    country: ["United States", "美国"],
    coord: [-73.99, 40.7],
    title: ["Under the Brooklyn bridges", "布鲁克林双桥下"],
    blurb: [
      "Walk the East River between red-brick warehouses, carousel glass and bridge towers.",
      "沿东河，穿过红砖仓库、玻璃旋转木马亭与两座大桥的桥影。",
    ],
    stops: [
      place(
        "Washington Street",
        "华盛顿街",
        0,
        15,
        "On the sidewalk, frame the Manhattan Bridge tower between the brick warehouses.",
        "站在人行道上，用两侧仓库的红砖墙框住曼哈顿桥塔。",
      ),
      place(
        "Pebble Beach",
        "卵石滩",
        6,
        20,
        "Look across the pebbles toward Lower Manhattan and listen for the trains above.",
        "越过卵石望向下曼哈顿，听听桥上传来的列车声。",
      ),
      place(
        "Jane’s Carousel",
        "简氏旋转木马",
        4,
        20,
        "Circle the glass pavilion to see the painted horses reflected against the river.",
        "绕玻璃亭一圈，让彩绘木马的倒影与河面重叠。",
        "Empire Stores",
        "帝国仓库",
      ),
      place(
        "Pier 1",
        "一号码头",
        10,
        30,
        "Keep the bridge behind you and follow the lawns toward the harbour view.",
        "把大桥留在身后，沿草坪向开阔的港景走去。",
      ),
    ],
  },
  {
    id: "istanbul",
    code: "IST",
    name: ["Istanbul", "伊斯坦布尔"],
    region: "europe",
    country: ["Türkiye", "土耳其"],
    coord: [28.97, 41.02],
    title: ["Down to the Golden Horn", "下坡走向金角湾"],
    blurb: [
      "Descend from Galata’s stone tower to the fishing lines and ferries of the Golden Horn.",
      "从加拉塔石塔下坡，走向金角湾桥边的钓线和渡轮。",
    ],
    stops: [
      place(
        "Galata Tower",
        "加拉塔塔",
        0,
        25,
        "Circle the stone base and look up at the cone of the roof from the sloping square.",
        "沿石塔底部绕行，从倾斜的广场抬头看圆锥屋顶。",
      ),
      place(
        "Kamondo Stairs",
        "卡蒙多阶梯",
        7,
        15,
        "Follow the sweeping curves of the double staircase down toward the banks.",
        "沿双股阶梯的曲线向下，走向旧银行街。",
      ),
      place(
        "Karaköy waterfront",
        "卡拉柯伊水岸",
        8,
        25,
        "Watch the ferries turn and listen for the clink of tea glasses by the quay.",
        "到码头看渡轮转弯，听岸边茶杯碰响。",
        "Karaköy café",
        "卡拉柯伊咖啡馆",
      ),
      place(
        "Galata Bridge",
        "加拉塔大桥",
        5,
        25,
        "Cross above the fishing lines with the domes of the old city ahead.",
        "沿桥面向前，让身旁的钓线与老城的穹顶连成一景。",
      ),
    ],
  },
  {
    id: "rome",
    code: "ROM",
    name: ["Rome", "罗马"],
    region: "europe",
    country: ["Italy", "意大利"],
    coord: [12.47, 41.9],
    title: ["Fountains and small piazzas", "穿过喷泉与小广场"],
    blurb: [
      "Find Rome in the short lanes between a market square, a fountain and an elephant.",
      "穿过市场、喷泉与石象之间的短巷，读一段小尺度的罗马。",
    ],
    stops: [
      place(
        "Campo de’ Fiori",
        "鲜花广场",
        0,
        20,
        "Walk the edge of the square and look along the narrow lanes that radiate from it.",
        "沿广场边缘走一圈，看看从角落向外延伸的小巷。",
      ),
      place(
        "Piazza Navona",
        "纳沃纳广场",
        8,
        30,
        "Trace the long oval past the fountains and pause beside the central obelisk.",
        "沿修长的椭圆经过喷泉，在中央方尖碑旁停一停。",
      ),
      place(
        "Piazza della Rotonda",
        "万神殿广场",
        7,
        25,
        "Stand by the fountain to take in the full width of the Pantheon’s portico.",
        "站在喷泉旁，将万神殿门廊完整收入视野。",
        "Piazza café",
        "广场咖啡馆",
      ),
      place(
        "Piazza della Minerva",
        "密涅瓦广场",
        2,
        15,
        "Around the corner, find the little stone elephant supporting an obelisk.",
        "转过街角，寻找背负方尖碑的小石象。",
      ),
    ],
  },
  {
    id: "capetown",
    code: "CPT",
    name: ["Cape Town", "开普敦"],
    region: "africa",
    country: ["South Africa", "南非"],
    coord: [18.42, -33.92],
    title: ["Colour on the Bo-Kaap slopes", "波卡普的彩色山坡"],
    blurb: [
      "Walk up from the city bowl into a hillside neighbourhood of painted terraces.",
      "从市中心向山坡走，穿过波卡普层层叠叠的彩色联排屋。",
    ],
    stops: [
      place(
        "Greenmarket Square",
        "绿市广场",
        0,
        20,
        "Take a slow circuit of the cobbled square before climbing into Bo-Kaap.",
        "沿石铺广场缓步一圈，再向波卡普山坡走去。",
      ),
      place(
        "Bo-Kaap Museum",
        "波卡普博物馆",
        10,
        35,
        "Find the old house on Wale Street and compare its parapet with its neighbours.",
        "找到瓦莱街上的老屋，对比它与邻房屋顶边缘的曲线。",
        "Bo-Kaap Museum galleries",
        "波卡普博物馆展厅",
      ),
      place(
        "Auwal Mosque",
        "奥瓦尔清真寺",
        4,
        15,
        "From Dorp Street, look up at the minaret above the surrounding houses.",
        "从多普街抬头，看宣礼塔从周围的屋顶上升起。",
      ),
      place(
        "Chiappini Street",
        "基亚皮尼街",
        4,
        20,
        "Follow the slope on foot and see how the colours change from block to block.",
        "沿坡道步行，看看每个街区如何换成另一组色彩。",
      ),
    ],
  },
  {
    id: "mexico",
    code: "MEX",
    name: ["Mexico City", "墨西哥城"],
    region: "north",
    country: ["Mexico", "墨西哥"],
    coord: [-99.14, 19.43],
    title: ["Tiles along Calle Madero", "马德罗街的蓝瓷砖"],
    blurb: [
      "Cross the historic centre on foot, from marble and blue tiles to the vast Zócalo.",
      "从大理石外墙与蓝白瓷砖出发，横穿老城走向开阔的宪法广场。",
    ],
    stops: [
      place(
        "Palacio de Bellas Artes",
        "艺术宫",
        0,
        25,
        "Step back from the white marble façade to see the warm colours of the dome.",
        "从白色大理石外墙退后几步，看看穹顶上温暖的颜色。",
        "Bellas Artes galleries",
        "艺术宫展厅",
      ),
      place(
        "Casa de los Azulejos",
        "蓝瓷之家",
        5,
        20,
        "Follow the blue-and-white tiles around the corner of the house.",
        "沿房屋拐角慢行，观察蓝白瓷砖图案怎样连续下去。",
      ),
      place(
        "Calle Madero",
        "马德罗街",
        4,
        25,
        "Follow the pedestrian street east and look above the shopfronts for old stonework.",
        "沿步行街向东，在店铺门面上方寻找旧石雕。",
      ),
      place(
        "Zócalo",
        "宪法广场",
        8,
        25,
        "Turn toward the cathedral from the edge of the great open plaza.",
        "走到开阔广场的边缘，转身望向大教堂。",
      ),
    ],
  },
  {
    id: "rio",
    code: "RIO",
    name: ["Rio de Janeiro", "里约热内卢"],
    region: "south",
    country: ["Brazil", "巴西"],
    coord: [-43.18, -22.91],
    title: ["Tiles and arches of Lapa", "拉帕的瓷砖与拱门"],
    blurb: [
      "Go from the tiles of Selarón’s staircase to white aqueduct arches and a city garden.",
      "从塞拉隆阶梯的彩色瓷砖，走向白色渡槽与街心花园。",
    ],
    stops: [
      place(
        "Selarón Steps",
        "塞拉隆阶梯",
        0,
        25,
        "Choose a single tile to remember among the reds and blues of the staircase.",
        "在红蓝相间的阶梯上，挑一块自己想记住的瓷砖。",
      ),
      place(
        "Arcos da Lapa",
        "拉帕拱门",
        5,
        20,
        "Stand back far enough to see the two rows of aqueduct arches together.",
        "退后几步，让渡槽的上下两排拱门同时进入视野。",
      ),
      place(
        "Passeio Público",
        "公共花园",
        8,
        20,
        "Leave the busy streets behind for the paths of the old public garden.",
        "离开繁忙的街道，在老花园的小径上歇一歇。",
      ),
      place(
        "Cinelândia",
        "电影广场",
        6,
        20,
        "End by the Municipal Theatre and look for the jewel colours on its roof.",
        "在市立剧院旁结束散步，找找屋顶上宝石般的色彩。",
        "Cinelândia café",
        "电影广场咖啡馆",
      ),
    ],
  },
  {
    id: "marrakesh",
    code: "RAK",
    name: ["Marrakesh", "马拉喀什"],
    region: "africa",
    country: ["Morocco", "摩洛哥"],
    coord: [-7.99, 31.63],
    title: ["Ochre lanes of the medina", "麦地那的赭色小巷"],
    blurb: [
      "Use the minaret as your starting point and follow the medina into its shaded markets.",
      "以宣礼塔为起点，沿老城小巷步入遮着光影的市集。",
    ],
    stops: [
      place(
        "Koutoubia Gardens",
        "库图比亚花园",
        0,
        20,
        "Find a view of the minaret between palms on the garden paths.",
        "沿花园小路，在棕榈树间找一个观看宣礼塔的角度。",
      ),
      place(
        "Jemaa el-Fnaa",
        "杰马夫纳广场",
        9,
        25,
        "Cross the square slowly and listen as each patch of sound gives way to the next.",
        "慢慢穿过广场，听听每走一段路，周围的声音如何变化。",
      ),
      place(
        "Souk Semmarine",
        "塞马林市集",
        7,
        30,
        "Look for strips of sunlight falling across the covered market lane.",
        "在有顶棚的市集小巷，寻找落在路面上的一线线阳光。",
        "Covered souk",
        "有顶市集",
      ),
      place(
        "Rahba Kedima",
        "拉赫巴凯迪马广场",
        5,
        20,
        "Finish where the narrow souk opens into a little market square.",
        "沿窄巷走到视野忽然敞开的小广场，结束这段散步。",
      ),
    ],
  },
  {
    id: "sydney",
    code: "SYD",
    name: ["Sydney", "悉尼"],
    region: "oceania",
    country: ["Australia", "澳大利亚"],
    coord: [151.21, -33.86],
    title: ["Around the harbour’s edge", "沿悉尼港岸线"],
    blurb: [
      "Follow the curve of Sydney Cove from Customs House to the sails on Bennelong Point.",
      "沿悉尼湾弯曲的岸线，从海关大楼走到贝尼朗角的白色风帆。",
    ],
    stops: [
      place(
        "Customs House",
        "海关大楼",
        0,
        20,
        "Look up from the square at the sandstone façade facing Circular Quay.",
        "从广场抬头，看面向环形码头的砂岩立面。",
        "Customs House library",
        "海关大楼图书馆",
      ),
      place(
        "Circular Quay",
        "环形码头",
        3,
        15,
        "Walk east past the wharves and watch a ferry pull away toward the bridge.",
        "沿码头向东走，看渡轮离岸驶向海港大桥。",
      ),
      place(
        "Opera House Forecourt",
        "歌剧院前广场",
        12,
        25,
        "Cross the forecourt to watch the roof shells overlap as your angle changes.",
        "穿过前广场，观察屋顶的白色壳体如何随着角度变换而重叠。",
      ),
      place(
        "Farm Cove",
        "农场湾",
        10,
        25,
        "Follow the shoreline into the gardens and look back toward Bennelong Point.",
        "沿花园岸线慢行，回头望向贝尼朗角。",
      ),
    ],
  },
  ...journeys,
  ...streetEditions,
  ...classicEditions,
];

export const phrase = (pair) => tr(...pair);
export const editionFor = (id) =>
  editions.find((c) => c.id === (id === "suzhou" ? "shanghai" : id));
export function routeFor(city) {
  return {
    city: phrase(city.name),
    title: phrase(city.title),
    edition: city.id,
    start: "13:00",
    stops: city.stops.map((s) => ({
      name: phrase(s.name),
      note: phrase(s.note),
      rain: s.rain ? phrase(s.rain) : "",
      walk: s.walk,
      stay: s.stay,
      at: "",
    })),
  };
}
export function artwork(edition) {
  if (!edition) return "assets/atlas.svg";
  if (edition.plate && !edition.illustration)
    return edition.plate + "#" + edition.id + "-front";
  return "assets/cities/" + edition.id + ".webp";
}
export function streetMap(edition) {
  if (edition.plate) return edition.plate + "#" + edition.id + "-back";
  return "assets/maps/" + edition.id + (edition.points ? ".webp" : ".svg");
}

export const countries = [...new Set(editions.map((e) => e.country[0]))].map(
  (name) => {
    const routes = editions.filter((e) => e.country[0] === name);
    const cities = Array.from(new Set(routes.map((e) => e.name[0])), (name) => {
      const local = routes.filter((e) => e.name[0] === name);
      return { name: local[0].name, routes: local };
    });
    return {
      name: routes[0].country,
      region: routes[0].region,
      routes,
      cities,
    };
  },
);
export const countryOf = (edition) =>
  countries.find((c) => c.routes.includes(edition));
export const cityOf = (edition) =>
  countryOf(edition)?.cities.find((c) => c.routes.includes(edition));
export const placeCount = editions.reduce(
  (sum, edition) => sum + edition.stops.length,
  0,
);
export function snapshotEdition(city, title, stops = []) {
  const matches = editions.filter((e) => e.name.includes(city));
  const titled = matches.find((e) => e.title.includes(title));
  if (titled) return titled;
  const scored = matches.map((edition) => ({
    edition,
    count: edition.stops.filter((s) =>
      s.name.some((name) => stops.includes(name)),
    ).length,
  }));
  const highest = Math.max(0, ...scored.map((candidate) => candidate.count));
  if (highest) {
    const best = scored.filter((candidate) => candidate.count === highest);
    return best.length === 1 ? best[0].edition : undefined;
  }
  // Earlier cards had no edition ID. A single original plate was the city cover.
  const original = matches.filter((e) => !e.points);
  return original.length === 1 ? original[0] : undefined;
}
