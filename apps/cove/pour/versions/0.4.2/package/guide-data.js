"use strict";

globalThis.PourGuideData = [
  {
    group: "species",
    title: ["Arabica", "阿拉比卡"],
    aliases: "Coffea arabica 小粒种 小粒咖啡",
    summary: [
      "Arabica is a species of coffee. It arose from a natural cross between Coffea canephora and Coffea eugenioides.",
      "阿拉比卡也叫小粒种，源自中果咖啡与 Coffea eugenioides 的自然杂交。",
    ],
    tip: [
      "If a bag says 100% Arabica, look for a variety name such as Bourbon in the small print.",
      "包装写着「100% 阿拉比卡」时，再找找波旁、铁皮卡等品种名。两包同是阿拉比卡的豆子，喝起来也可能很不同。",
    ],
    source: [
      "World Coffee Research",
      "https://worldcoffeeresearch.org/news/2020/study-all-arabica-derived-from-a-single-ancestral-plant",
    ],
  },
  {
    group: "species",
    title: ["Robusta", "罗布斯塔"],
    aliases: "Coffea canephora 罗布斯达 罗巴斯塔 中粒种 中果咖啡",
    summary: [
      "Robusta is a common name for Coffea canephora, a species native to western and central Africa.",
      "罗布斯塔是中果咖啡的常用名，原生于非洲西部和中部。",
    ],
    tip: [
      "For a blend, note the Robusta share when listed. Compare texture and finish at the same brew ratio.",
      "买拼配豆时，若包装标明罗布斯塔占比就记下来。用相同粉水比比较口感和余韵。",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/robusta"],
  },
  {
    group: "species",
    title: ["Typica", "铁皮卡"],
    aliases: "铁比卡 铁匹卡 帝比卡 Criollo Arábigo 阿拉比卡",
    summary: [
      "Typica is an Arabica variety whose early journey took it from Java to Amsterdam and on to the Americas.",
      "铁皮卡是阿拉比卡的一个品种，早年从爪哇传到阿姆斯特丹，随后传入美洲。",
    ],
    tip: [
      "Look for local names such as Criollo. Keep the exact name from the bag in your notes.",
      "有些产区也叫它 Criollo。记下豆袋上的原名，回购时更容易认出来。",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/varieties/typica"],
  },
  {
    group: "species",
    title: ["Bourbon", "波旁"],
    aliases: "波旁种 波邦 波本 Bourbon Island Réunion 留尼汪 阿拉比卡",
    summary: [
      "This tall Arabica variety takes its name from Bourbon Island, now Réunion, where it arrived from Yemen.",
      "这种高株阿拉比卡从也门传到波旁岛，因而得名。该岛现在叫留尼汪岛。",
    ],
    tip: [
      "Find the growing region separately on the bag. Bourbon can be grown far from the island.",
      "豆袋上的波旁指品种。想知道咖啡种在哪里，再找产区那一栏。",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/varieties/bourbon"],
  },
  {
    group: "species",
    title: ["Caturra", "卡杜拉"],
    aliases: "卡图拉 卡杜拉种 Nanico Bourbon 波旁 巴西 阿拉比卡",
    summary: [
      "Caturra is a compact natural mutation of Bourbon first found in Minas Gerais, Brazil.",
      "卡杜拉是波旁的天然矮株突变品种，最早在巴西米纳斯吉拉斯州发现。",
    ],
    tip: [
      "Try it beside a Bourbon from the same producer and process. Which cup stays sweeter as it cools?",
      "找同一生产者、处理法相同的波旁一起喝。放凉后，哪一杯的甜感更持久？",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/varieties/caturra"],
  },
  {
    group: "species",
    title: ["Gesha", "瑰夏"],
    aliases: "Geisha 艺伎 葛夏 T2722 Panama 巴拿马 埃塞俄比亚",
    summary: [
      "Gesha and Geisha are two spellings. Panama’s T2722 lineage traces back to Ethiopian coffee forests.",
      "Gesha 和 Geisha 是两种拼法。巴拿马的 T2722 谱系可追溯到埃塞俄比亚的咖啡林。",
    ],
    tip: [
      "Check the origin and lineage. Try smelling the cooling cup for jasmine or peach.",
      "先看产地和谱系。等杯温稍降，闻闻有没有茉莉花或桃子的香气。",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/varieties/geisha-Panama"],
  },
  {
    group: "species",
    title: ["SL28", "SL28"],
    aliases: "SL 28 SL-28 Scott Laboratories Kenya 肯尼亚 波旁",
    summary: [
      "Kenya’s Scott Laboratories selected SL28 in 1935. It belongs to the Bourbon genetic group.",
      "肯尼亚斯科特实验室于 1935 年选出了 SL28，它与波旁品种群有亲缘关系。",
    ],
    tip: [
      "Check whether the bag lists SL28 alone or alongside other varieties. Record the full list for a mixed lot.",
      "看看豆袋上是否只写了 SL28。若同批次有多个品种，记下完整名单。",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/varieties/sl28"],
  },
  {
    group: "species",
    title: ["Catimor", "卡蒂姆"],
    aliases: "卡提莫 卡蒂摩 卡蒂莫 卡多姆 Caturra Timor Hybrid T8667",
    summary: [
      "Catimor covers several varieties descended from crosses between Caturra and the Timor Hybrid.",
      "卡蒂姆是一组品种的统称，其亲本包括卡杜拉与蒂莫杂交种。",
    ],
    tip: [
      "Look for a more specific name or code such as T8667 when comparing two Catimor lots.",
      "对比两批卡蒂姆时，留意豆袋上有没有 T8667 这样的具体品系编号。",
    ],
    source: ["World Coffee Research", "https://varieties.worldcoffeeresearch.org/varieties/t8667"],
  },
  {
    group: "origins",
    title: ["Ethiopia", "埃塞俄比亚"],
    aliases: "Ethiopia Guji Yirgacheffe Yirgachefe 埃塞 古吉 耶加雪菲 耶加雪啡 乌拉嘎 Uraga",
    summary: [
      "Guji and Yirgacheffe are distinct origins on Ethiopian coffee labels. A station in Guji can collect cherries from hundreds of farms.",
      "古吉和耶加雪菲是埃塞俄比亚的两个产区。古吉的一座处理站就可能向数百家农户收果。",
    ],
    tip: [
      "Note the washing station as well as the region. Look for a separate line naming the process.",
      "除了产区，也记下处理站名。即使写着水洗站，这批豆的处理法也可能是日晒。",
    ],
    source: ["Sucafina", "https://www.sucafina.com/emea/offerings/wolichu-sodu-guji-natural"],
  },
  {
    group: "origins",
    title: ["Kenya", "肯尼亚"],
    aliases: "Kenyan Kirinyaga AA Kenya AA 麒麟雅嘉 基里尼亚加",
    summary: [
      "In Kenya, grades such as AA describe bean size. Kirinyaga names a growing area.",
      "肯尼亚常见的 AA 等级与咖啡豆的筛网尺寸有关。基里尼亚加是产区名。",
    ],
    tip: [
      "Note the grade and variety separately. Taste two grades blind before checking the labels.",
      "区分豆目等级和品种。对比不同等级时，先盲喝一口，再看包装。",
    ],
    source: ["Sucafina", "https://sucafina.com/apac/offerings/kirinyaga-aa"],
  },
  {
    group: "origins",
    title: ["Colombia", "哥伦比亚"],
    aliases: "Colombia Huila Nariño Narino Cauca Tolima 蕙兰 慧兰 乌伊拉 娜玲珑 纳里尼奥 考卡 惠兰",
    summary: [
      "Huila, Nariño and Cauca are coffee regions in southern Colombia. Their coffees can show lively acidity and citrus notes.",
      "惠兰、纳里尼奥和考卡都在哥伦比亚南部。这里的咖啡有时会呈现明亮的酸质和柑橘风味。",
    ],
    tip: [
      "Taste a cooled sip. Does the acidity remind you of lemon, orange or something else?",
      "稍凉后再喝一口。酸感更像柠檬、橙子，还是别的水果？",
    ],
    source: ["Sucafina", "https://www.sucafina.com/apac/origins/colombia"],
  },
  {
    group: "origins",
    title: ["Brazil", "巴西"],
    aliases: "Cerrado Mineiro Minas Gerais Brazil 巴西喜拉多 塞拉多 米纳斯吉拉斯 半日晒 pulped natural",
    summary: [
      "Cerrado Mineiro is a coffee region in Minas Gerais. Some growers there remove the fruit skin before patio drying.",
      "巴西米纳斯吉拉斯州的喜拉多产区有些农户会先去掉果皮，再把咖啡铺在晒场干燥。",
    ],
    tip: [
      "Look for pulped natural on the label. Compare it with a whole-cherry natural from the same region.",
      "留意包装上的 Pulped Natural（去皮日晒），试着与同产区的整果日晒对比。",
    ],
    source: ["Sucafina", "https://www.sucafina.com/emea/offerings/cerrado-pulped-natural"],
  },
  {
    group: "origins",
    title: ["Panama", "巴拿马"],
    aliases: "Boquete Panama 波奎特 博克特 瑰夏 卡杜艾 Gesha Geisha Catuaí La Valentina",
    summary: [
      "A farm in Panama’s Boquete mountains can produce several varieties. La Valentina grows both Geisha and Catuaí.",
      "巴拿马波奎特山区的同一座庄园能种植多个品种，例如 La Valentina 同时种植瑰夏和卡杜艾。",
    ],
    tip: [
      "Write down the farm, variety and process together to find a similar lot next season.",
      "把庄园、品种和处理法一起记下来，下个产季更容易找到相似的批次。",
    ],
    source: ["Specialty Coffee Association of Panama", "https://scap-panama.com/283/"],
  },
  {
    group: "origins",
    title: ["Indonesia", "印度尼西亚"],
    aliases: "Indonesia 印尼 苏门答腊 Sumatra Mandheling 曼特宁 Giling Basah",
    summary: [
      "Mandheling is a trade name associated with Indonesian wet-hulled coffees, especially those from Sumatra.",
      "曼特宁是印尼咖啡的贸易名称，常见于苏门答腊的湿刨处理咖啡。",
    ],
    tip: [
      "To trace a bag of Mandheling, look for the island, growing area or cooperative on the label.",
      "想了解一包曼特宁的来历，可以再找找岛屿、产区或合作社名称。",
    ],
    source: ["Sucafina", "https://www.sucafina.com/apac/offerings/sumatra-mandheling-gr-1-dp-wet-hulled"],
  },
  {
    group: "origins",
    title: ["Yunnan", "云南"],
    aliases: "Yunnan China 中国 普洱 保山 临沧 德宏 云南小粒 Pu’er Puer Baoshan Lincang Dehong",
    summary: [
      "Pu’er, Baoshan, Lincang and Dehong are among the coffee origins in China’s Yunnan province.",
      "普洱、保山、临沧和德宏都是中国云南的咖啡产区。",
    ],
    tip: [
      "Look beyond the province to the county or farm. Compare two Yunnan lots with the same processing method.",
      "在省名之外找找县名或庄园名。用相同的处理法做参照，尝尝两地的差别。",
    ],
    source: [
      "云南省农业农村厅",
      "https://nync.yn.gov.cn/uploadfile/s38/2025/0227/20250227104832417.pdf#page=8",
    ],
  },
  {
    group: "process",
    title: ["Washed", "水洗"],
    aliases: "Washed Wet process Fully washed 水洗处理 全水洗",
    summary: [
      "For washed coffee, producers remove the fruit skin, pulp and sticky mucilage before drying.",
      "水洗处理在干燥前就会去掉果皮、果肉和黏稠的果胶层。",
    ],
    tip: [
      "Taste it beside a natural from the same farm. Notice how clearly you can pick out individual flavors.",
      "与同一庄园的日晒豆对比，留意哪杯更容易分辨出不同风味。",
    ],
    source: ["Perfect Daily Grind", "https://perfectdailygrind.com/2020/11/a-guide-to-coffee-drying/"],
  },
  {
    group: "process",
    title: ["Natural", "日晒"],
    aliases: "Natural Dry process 整果 干法 整果日晒",
    summary: [
      "In natural processing, the coffee seed dries inside the whole fruit.",
      "日晒处理让咖啡豆留在完整的果实中一起干燥。",
    ],
    tip: [
      "Smell the grounds and then the brewed coffee. Do any fruit notes shift from fresh to dried?",
      "先闻干粉，再闻冲好的咖啡。水果香更像鲜果还是果干？",
    ],
    source: ["Perfect Daily Grind", "https://perfectdailygrind.com/2020/11/a-guide-to-coffee-drying/"],
  },
  {
    group: "process",
    title: ["Honey", "蜜处理"],
    aliases: "Honey process 果胶处理 蜜处理法",
    summary: [
      "After pulping, some or all of the sticky fruit layer stays on the seeds as they dry.",
      "蜜处理先去掉外层果皮和果肉，干燥时保留部分或全部黏稠的果胶层。",
    ],
    tip: [
      "Check how much fruit was left on the beans. Taste for sweetness and texture separately.",
      "看看处理说明里提到的果胶保留量。品尝时，把甜度和口感厚薄分开记。",
    ],
    source: ["Perfect Daily Grind", "https://perfectdailygrind.com/2020/11/a-guide-to-coffee-drying/"],
  },
  {
    group: "process",
    title: ["Anaerobic", "厌氧发酵"],
    aliases: "Anaerobic fermentation 厌氧 低氧 密闭发酵",
    summary: [
      "Anaerobic describes a fermentation step that excludes oxygen. It tells you only part of how the coffee was processed.",
      "厌氧指发酵环节在隔绝氧气的环境中进行，只描述了处理过程的一部分。",
    ],
    tip: [
      "Look for a second term such as natural or washed to learn how the fruit was handled before drying.",
      "再找找日晒或水洗等标注，了解干燥前果肉如何处理。",
    ],
    source: ["Barista Hustle", "https://www.baristahustle.com/deconstructed-fermentation/"],
  },
  {
    group: "process",
    title: ["Wet-hulled", "湿刨"],
    aliases: "Wet-hulled Giling Basah 湿刨法 湿脱壳 Sumatra Indonesia 苏门答腊 wet hulled",
    summary: [
      "In wet hulling, the parchment comes off while the bean is still moist. The exposed bean then finishes drying.",
      "湿刨法在咖啡豆含水量还很高时就去掉羊皮层，再把裸露的生豆继续干燥。",
    ],
    tip: [
      "Look for Giling Basah on Indonesian bags. Log it separately from washed coffee.",
      "印尼豆袋上的 Giling Basah 就是湿刨，记录时把它和水洗区分开。",
    ],
    source: ["Sucafina", "https://www.sucafina.com/apac/offerings/sumatra-mandheling-gr-1-dp-wet-hulled"],
  },
  {
    group: "roast",
    title: ["Light roast", "浅烘焙"],
    aliases: "Light Light roast 浅焙 浅烘 浅度烘焙",
    summary: [
      "Light roasts are usually pale brown with a matte surface. Acidity can stand out in the cup.",
      "浅烘豆通常呈浅棕色，表面少油，杯中的酸质可能更突出。",
    ],
    tip: [
      "Taste the cup warm and again as it cools. Note whether sweetness comes through alongside the acidity.",
      "趁温热喝一口，再放凉些尝尝。留意酸味之外有没有甜感。",
    ],
    source: ["National Coffee Association", "https://www.aboutcoffee.org/beans/roasts/"],
  },
  {
    group: "roast",
    title: ["Medium roast", "中烘焙"],
    aliases: "Medium roast 中烘 中焙 中度烘焙",
    summary: [
      "Medium roasts are a deeper brown than light roasts and usually have a dry surface.",
      "中烘豆的棕色比浅烘更深，表面通常仍然干爽。",
    ],
    tip: [
      "When comparing two roasters, note the bean color alongside each roast label.",
      "对比两家烘焙商的中烘豆时，把实际豆色和包装上的烘焙度一起记下来。",
    ],
    source: ["National Coffee Association", "https://www.aboutcoffee.org/beans/roasts/"],
  },
  {
    group: "roast",
    title: ["Dark roast", "深烘焙"],
    aliases: "Dark roast French Italian 深烘 深焙 深度烘焙 法式 意式",
    summary: [
      "Darker roasts can show surface oils and more pronounced bitterness, with less noticeable acidity.",
      "深烘豆表面有时会泛油，苦感往往更突出，酸感相对柔和。",
    ],
    tip: [
      "After a sip, wait a moment. Does the bitterness fade quickly or linger with a hint of sweetness?",
      "咽下后等一会儿。苦味很快散去，还是留在口中并带出一丝回甘？",
    ],
    source: ["National Coffee Association", "https://www.aboutcoffee.org/beans/roasts/"],
  },
];
