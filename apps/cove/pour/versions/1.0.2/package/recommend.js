"use strict";

globalThis.PourRecommend = (() => {
  const { presets, scaleStages } = PourCore;
  const { recipes, kasuya, observed } = PourMethods;
  const library = [...presets, ...recipes];

  // The drinker's goal supplies the main ranking. The numbers are preferences
  // for a first experiment, not predictions of how a particular lot tastes.
  const goals = {
    balanced: ["For balance", "想让酸甜更均衡", "even", 2],
    sweet: ["For sweetness", "想突出甜感", "sweet", 2],
    bright: ["For brighter acidity", "想突出明亮酸质", "bright", 2],
    floral: ["To explore floral aromas", "想突出花香", "even", 1],
    rich: ["For more body", "想让口感更醇厚", "even", 3],
    clean: ["For a clean finish", "想让尾韵更干净", "even", 1],
  };
  // Each row follows the six goals above.
  const preference = {
    "classic-v60": [14, 8, 8, 7, 4, 9],
    "gentle-wave": [10, 10, 4, 7, 5, 10],
    "bright-origami": [7, 5, 12, 12, 2, 9],
    "slow-sunday": [4, 4, 5, 6, 1, 13],
    "easy-morning": [8, 8, 3, 3, 7, 6],
    "five-pour": [8, 8, 8, 5, 8, 5],
    kono: [5, 7, 1, 2, 12, 3],
    horiguchi: [6, 4, 1, 1, 12, 4],
    matsuya: [5, 6, 1, 1, 11, 7],
    du: [5, 5, 8, 11, 2, 8],
    kasuya: [8, 15, 14, 7, 10, 9],
  };
  const normalize = (s) =>
    typeof s === "string"
      ? s
          .normalize("NFKD")
          .toLowerCase()
          .replace(/[\u0300-\u036f]/g, "")
          .normalize("NFC")
          .replace(/[-_'’\s]+/g, " ")
          .trim()
      : "";
  const find = (rows, text) => {
    const value = normalize(text);
    if (rows === origins) {
      const place = singlePlace(value);
      return origins.includes(place) ? place : undefined;
    }
    return rows.find(([pattern]) => pattern.test(value));
  };

  // Keep aliases specific to the field. A place on a label cannot tell us
  // its variety or processing method. Origin only breaks close ties.
  const origins = [
    [
      /\b(ethiopian?|guji|yirgachef{1,2}e|sidam[ao]|uraga)\b|エチオピア|イルガチェフェ|グジ|シダモ|埃塞|古吉|耶加雪|西达摩|乌拉嘎/,
      "Ethiopia",
      "埃塞俄比亚",
      ["bright-origami", "du"],
    ],
    [
      /\b(kenyan?|kirinyaga|nyeri)\b|ケニア|ニエリ|肯尼亚|麒麟雅嘉|基里尼亚加|涅里/,
      "Kenya",
      "肯尼亚",
      ["kasuya", "five-pour"],
    ],
    [
      /\b(colombian?|huila|narino|cauca|tolima)\b|コロンビア|ウイラ|哥伦比亚|[慧蕙惠]兰|乌伊拉|娜玲珑|纳里尼奥|考卡/,
      "Colombia",
      "哥伦比亚",
      ["classic-v60", "gentle-wave"],
    ],
    [
      /\b(brazil|brazilian|cerrado|mineiro|minas gerais)\b|ブラジル|セラード|巴西|喜拉多|塞拉多|米纳斯吉拉斯/,
      "Brazil",
      "巴西",
      ["easy-morning", "gentle-wave"],
    ],
    [
      /\b(panama|panamanian|boquete)\b|パナマ|ボケテ|巴拿马|波奎特|博克特/,
      "Panama",
      "巴拿马",
      ["du", "bright-origami"],
    ],
    [
      /\b(indonesian?|sumatran?|mandheling)\b|インドネシア|スマトラ|マンデリン|印度尼西亚|印尼|苏门答腊|曼特宁/,
      "Indonesia",
      "印尼",
      ["kono", "matsuya"],
    ],
    [
      /\b(yunnan|pu ?er|baoshan|lincang|dehong)\b|雲南|云南|普洱|保山|临沧|德宏/,
      "Yunnan",
      "云南",
      ["classic-v60", "five-pour"],
    ],
  ];
  // A blend must not inherit the first country's ranking or artwork.
  // Japan has artwork but no ranking weight.
  const places = [
    ...origins,
    [/\b(japan(?:ese)?|okinawan?)\b|日本|[冲沖][绳繩縄]|オキナワ|おきなわ/, "Japan"],
  ];
  function singlePlace(input) {
    const matches = places.filter(([pattern]) => pattern.test(input));
    return matches.length === 1 ? matches[0] : undefined;
  }
  function originScene(origin) {
    return singlePlace(normalize(origin))?.[1].toLowerCase() || "coffee";
  }
  const varieties = [
    [/\b(gei?sha|t2722)\b|ゲイシャ|瑰夏|艺伎|艺妓|葛夏/, "Gesha", "瑰夏", ["du", "bright-origami"]],
    [/\bsl ?28\b/, "SL28", "SL28", ["bright-origami", "kasuya"]],
    [
      /\b(typica|criollo|arabigo)\b|ティピカ|铁[皮比匹]卡|帝比卡/,
      "Typica",
      "铁皮卡",
      ["classic-v60", "slow-sunday"],
    ],
    [/\bbourbon\b|ブルボン|波[旁邦本]/, "Bourbon", "波旁", ["gentle-wave", "kasuya"]],
    [
      /\b(caturra|nanico)\b|カトゥーラ|カツーラ|卡[杜图]拉/,
      "Caturra",
      "卡杜拉",
      ["five-pour", "gentle-wave"],
    ],
    [
      /\b(catimor|t8667)\b|カティモール|卡[蒂提][姆摩莫]|卡多姆/,
      "Catimor",
      "卡蒂姆",
      ["easy-morning", "classic-v60"],
    ],
    [
      /\b(robusta|canephora)\b|ロブスタ|罗布斯[塔达]|罗巴斯塔|中粒种|中果咖啡/,
      "Robusta",
      "罗布斯塔",
      ["matsuya", "kono"],
    ],
    [/\barabica\b|アラビカ|阿拉比卡|小粒种|小粒咖啡/, "Arabica", "阿拉比卡", ["classic-v60", "gentle-wave"]],
  ];
  const processes = [
    [
      /\b(wet hull(ed|ing)|giling basah)\b|スマトラ式|湿刨|湿脱壳/,
      "wet-hulled",
      "湿刨",
      ["kono", "matsuya", "easy-morning"],
      "note the texture",
      "留意入口的厚实感",
    ],
    [
      /\banaerobic\b|アナエロビック|嫌気|厌氧|低氧|密闭发酵/,
      "anaerobic",
      "厌氧",
      ["classic-v60", "slow-sunday", "du"],
      "check the aroma as it cools",
      "放凉后再闻香气",
    ],
    [
      /\b(washed|wet process)\b|ウォッシュド|水洗/,
      "washed",
      "水洗",
      ["bright-origami", "slow-sunday", "du"],
      "check how distinct the flavors are",
      "稍凉后再闻闻香气",
    ],
    [
      /\b(natural|dry process)\b|ナチュラル|日晒|整果|干法/,
      "natural",
      "日晒",
      ["gentle-wave", "kasuya", "kono"],
      "compare dry and brewed aromas",
      "对比干粉和成液的香气",
    ],
    [
      /\bhoney\b|ハニー|蜜处理|果胶处理/,
      "honey-processed",
      "蜜处理",
      ["gentle-wave", "kasuya", "five-pour"],
      "judge sweetness and body separately",
      "分开记录甜感与醇厚度",
    ],
  ];
  const roasts = [
    [/\b(medium light|light medium)\b|中浅|浅中/, "medium-light", "中浅烘", 93],
    [/\b(medium dark|dark medium)\b|中深|深中/, "medium-dark", "中深烘", 88],
    [/\blight\b|浅(度)?[烘焙]|^浅$/, "light", "浅烘", 93],
    [/\bmedium\b|中(度)?[烘焙]|^中$/, "medium", "中烘", 88],
    [/\b(dark|french|italian)\b|深(度)?[烘焙]|法式|意式|^深$/, "dark", "深烘", 83],
  ];

  function similarTo(roast, origin, variety, process) {
    const fields = [
      [origins, "origin", origin],
      [varieties, "variety", variety],
      [processes, "process", process],
    ];
    const cache = new Map();
    return (bag) => {
      if (!roast) return false;
      if (!cache.has(bag)) {
        cache.set(
          bag,
          find(roasts, bag.roast) === roast &&
            fields.some(([rows, key, current]) => current && find(rows, bag[key]) === current),
        );
      }
      return cache.get(bag);
    };
  }

  const actions = {
    "classic-v60": ["try two slow spirals after the bloom", "闷蒸后分两段缓慢绕圈"],
    "gentle-wave": ["keep the kettle low for three pours after blooming", "闷蒸后低位注水三段"],
    "bright-origami": ["use cone paper and finish near the center", "试试锥形滤纸，先绕大圈再向中心收水"],
    "slow-sunday": ["keep the Chemex spout clear so air can escape", "给 Chemex 壶嘴留出排气通道"],
    "easy-morning": ["use one steady stream after blooming", "闷蒸后一次平稳注完"],
    kono: ["drip at the center and lift at 120 mL", "从中心点滴开始，出液达 120 mL 移杯"],
    horiguchi: ["use short pulses and lift at 150 mL", "试试深烘用的短脉冲注水，下壶到 150 mL 就移杯"],
    matsuya: ["brew 60 mL of concentrate, then dilute in the cup", "先萃出 60 mL 原液，移杯后再兑水"],
    du: ["try wave paper and a quick first pour", "用波浪滤纸，第一段快速润湿"],
  };

  function equalPours(stages) {
    return stages.every((s) => s.water === stages[0].water);
  }

  function technique(r, variety) {
    if (r.id === "five-pour") {
      const grams = r.stages.map((s) => s.water);
      return equalPours(r.stages)
        ? [`keep all five pours at ${grams[0]} g`, `五段各注 ${grams[0]} g，保持水流一致`]
        : [`pour ${grams.join(" / ")} g in order`, `五段依次注 ${grams.join("/")} g`];
    }
    if (r.method === "du" && variety?.[1] === "Gesha")
      return [
        "try Du’s approach to Gesha, wetting quickly and slowing the second pour",
        "第一段快速润湿粉层，第二段放慢水流",
      ];
    if (r.method !== "kasuya") return actions[r.id];
    const [first, second] = r.stages;
    const even = Math.round((first.water + second.water) / 2);
    if (first.water !== even) {
      const sweeter = r.balance === "sweet";
      return [
        `${sweeter ? "reduce" : "increase"} the first pour from ${even} g to ${first.water} g and balance it with ${second.water} g in the second`,
        `把第一段从 ${even} g ${sweeter ? "减" : "加"}到 ${first.water} g，第二段注 ${second.water} g`,
      ];
    }
    const finish = r.tail === 1 ? "finish in one pour" : `split the rest into ${r.tail} pours`;
    const rest = r.tail === 1 ? "余水一次注完" : `余水分 ${r.tail} 段`;
    return [
      `pour ${first.water} g then ${second.water} g and ${finish}`,
      `第一段注 ${first.water} g，第二段注 ${second.water} g，${rest}`,
    ];
  }

  function explain(r, goal, { roast, origin, variety, process }, stat) {
    const action = technique(r, variety);
    const reasons = [[`${goal[0]}, ${action[0]}.`, `${goal[1]}，${action[1]}。`]];
    const lot = [process?.[1], variety?.[1] || "coffee", origin && "from " + origin[1]]
      .filter(Boolean)
      .join(" ");
    const label = [origin?.[2], process?.[2], variety?.[2] || "豆"].join("");
    const note = process?.[5] || "对比温热和放凉后的风味";
    const sample = process?.[4] || "compare the cup warm and cool";
    if (stat?.change) {
      reasons.push([
        `Try ${r.temp} °C for this ${roast ? roast[1] + " roast " : ""}${lot}.`,
        `这款${roast?.[2] || ""}${label}建议用 ${r.temp}°C。`,
      ]);
    } else if (roast) {
      reasons.push([
        `For this ${roast[1]} roast, try the ${lot} at ${r.temp} °C and ${sample}.`,
        `这款${roast[2]}${label}可以从 ${r.temp}°C 试起。${note}。`,
      ]);
    } else {
      reasons.push([
        `Roast unknown. Start the ${lot} at ${r.temp} °C and ${sample}.`,
        `烘焙度未知，先用 ${r.temp}°C 冲这款${label}，${note}。`,
      ]);
    }
    if (stat) {
      const { method, equipment, change } = stat;
      if (method) {
        const { scope, count: n } = method;
        const cups = n + (n === 1 ? " cup" : " cups");
        const avg = +(method.total / n).toFixed(1);
        const where =
          scope === 3
            ? ["with this bag", "这包豆"]
            : scope === 2
              ? ["with similar beans", "相似的豆子"]
              : ["in your journal", "日记里"];
        const methodName = stat.learnedSplit
          ? [`this ${r.count}-pour split`, `分 ${r.count} 段冲`]
          : ["this method", "用这个方法冲"];
        reasons.push([
          `You rated ${cups} using ${methodName[0]} ${where[0]} · ${avg}/5.`,
          `${where[1]}${methodName[1]}过 ${n} 次，平均 ${avg}/5 分。`,
        ]);
      } else if (equipment) {
        const avg = +(equipment.total / equipment.count).toFixed(1);
        reasons.push([
          `Your ${equipment.count} ${r.brewer} brews averaged ${avg}/5.`,
          `你用 ${r.brewer} 冲的 ${equipment.count} 杯平均 ${avg}/5 分。`,
        ]);
      }
      if (change) reasons.push(change);
    }
    const aim = {
      "For balance": "バランス",
      "For sweetness": "甘味",
      "For brighter acidity": "明るい酸味",
      "To explore floral aromas": "華やかな香り",
      "For more body": "コク",
      "For a clean finish": "すっきりした余韻",
    }[goal[0]];
    const steps = {
      kono: "中心に点滴し、120mLで外します。",
      horiguchi: "少量ずつ注ぎ、150mLで外します。",
      matsuya: "濃縮液を60mL抽出してお湯で割ります。",
      du: "ウェーブフィルターで最初の一投を素早く注ぎます。",
      "classic-v60": "蒸らしの後、ゆっくり円を描いて2回注ぎます。",
      "gentle-wave": "蒸らしの後、低い位置から3回に分けて注ぎます。",
      "bright-origami": "円すいペーパーで円を描き、中心で注ぎ終えます。",
      "slow-sunday": "空気が抜けるようケメックスの注ぎ口を空けます。",
      "easy-morning": "蒸らし後は一度に注ぎます。",
    };
    reasons[0].push(
      aim +
        "を引き出すため、" +
        (steps[r.id] ||
          (r.method === "kasuya" && r.stages[0].water !== r.stages[1].water
            ? "1投目の基準 " + Math.round((r.stages[0].water + r.stages[1].water) / 2) + " g を調整し、"
            : "") +
            r.stages.map((s) => s.water + " g").join(" / ") +
            "の順に注ぎます。"),
    );
    const level = {
      light: "浅煎り",
      "medium-light": "中浅煎り",
      medium: "中煎り",
      "medium-dark": "中深煎り",
      dark: "深煎り",
    }[roast?.[1]];
    const check = {
      "wet-hulled": "舌触りに注目しましょう。",
      natural: "挽いた直後と抽出後の香りを比べましょう。",
      washed: "それぞれの風味がはっきり感じられるか確認しましょう。",
      "honey-processed": "甘味とコクを分けて記録しましょう。",
    }[process?.[1]];
    reasons[1].push(
      (level ? level + "の豆は" : "焙煎度が不明なので、まずは") +
        r.temp +
        "℃で試してください。" +
        (check || "温かい時と冷めた時を比べましょう。"),
    );
    if (stat?.method || stat?.equipment) {
      const entry = stat.method || stat.equipment;
      reasons[2].push(
        (stat.method ? "この方法" : r.brewer) +
          "で淹れた" +
          entry.count +
          "杯の平均は" +
          +(entry.total / entry.count).toFixed(1) +
          "/5です。",
      );
    }
    return reasons;
  }

  function adjustDose(recipe, adjustment) {
    if (adjustment?.id !== recipe.id || observed(recipe) || !recipe.stages.length) return;
    const { dose } = adjustment;
    if (!Number.isFinite(dose) || dose < 1 || dose > 200 || dose === recipe.dose) return;
    // Work in tenths of a gram to round half-gram water targets consistently.
    const tenths = dose * 10;
    if (!Number.isInteger(tenths)) return;
    const water = Math.round((recipe.water * tenths) / (recipe.dose * 10));
    if (water < 10 || water > 3000) return;
    recipe.dose = dose;
    recipe.water = water;
    if (recipe.method === "kasuya") return;
    recipe.stages = scaleStages(recipe.stages, water);
    // Fall back to the localized prep tip when a preset's serving size or equal pours no longer apply.
    if (
      recipe.id === "slow-sunday" ||
      (recipe.id === "gentle-wave" && !equalPours(recipe.stages.slice(1))) ||
      (recipe.id === "five-pour" && !equalPours(recipe.stages))
    )
      recipe.description = "";
  }

  function rank(bag, taste = "balanced", brews = [], adjustment) {
    return suggest(bag, taste, PourPalate.learn(brews, bag?.id ? [bag] : []), adjustment);
  }

  function suggest(bag, taste, palate, adjustment) {
    const bean = typeof bag?.name === "string" ? bag.name : "";
    const beanId = typeof bag?.id === "string" ? bag.id : "";
    const key = typeof taste === "string" && Object.hasOwn(goals, taste) ? taste : "balanced";
    const intent = Object.keys(goals).indexOf(key);
    const goal = [...goals[key]];
    if (["balanced", "sweet", "bright"].includes(key))
      goal[3] = PourPalate.split(palate, bag, goal[2], goal[3]);
    const roast = find(roasts, bag?.roast);
    const origin = find(origins, bag?.origin);
    const variety = find(varieties, bag?.variety);
    const process = find(processes, bag?.process);
    const evidence = PourPalate.context(palate, bag, goal, similarTo(roast, origin, variety, process));
    const favorite = palate.favorite;
    const affinity = favorite ? Object.keys(goals).indexOf(favorite) : -1;
    const dark = roast?.[1] === "dark" || roast?.[1] === "medium-dark";
    const score = (r) => {
      let points = preference[r.id][intent];
      if (dark) {
        if (r.id === "horiguchi") points += 6;
        else if (r.id === "easy-morning") points += 5;
        else if (r.temp <= 90) points += 3;
        else if (r.temp >= 93) points -= 4;
      } else if (roast?.[3] === 93 && r.temp >= 93) points += 2;
      else if (roast?.[1] === "medium" && r.temp <= 92) points++;
      if (process?.[3].includes(r.id)) points += 2;
      if (variety?.[3].includes(r.id)) points += 2;
      if (origin?.[3].includes(r.id)) points++;
      // Du's competition coffee was Gesha. Other coffees can use the same practice plan.
      if (variety?.[1] === "Gesha" && r.id === "du") points += 2;
      const stat = evidence(r);
      // A long-term preference breaks close calls. Today's explicit goal still drives the ranking.
      if (affinity >= 0 && intent !== affinity) points += (preference[r.id][affinity] - 8) * 0.2;
      return { plan: r, points: points + stat.points, stat };
    };
    return library
      .filter((r) => r.id !== "horiguchi" || dark)
      .map(score)
      .sort((a, b) => b.points - a.points)
      .slice(0, 3)
      .map(({ plan, stat }) => {
        const recipe = { ...JSON.parse(JSON.stringify(plan)), bean, beanId };
        adjustDose(recipe, adjustment);
        if (recipe.method === "kasuya") {
          Object.assign(recipe, kasuya(recipe.water, goal[2], goal[3]));
          recipe.temp = roast?.[3] ?? plan.temp;
          stat.learnedSplit = goal[3] !== goals[key][3];
        }
        stat.change = PourPalate.temperature(recipe, stat.method);
        return {
          recipe,
          reasons: explain(recipe, goal, { roast, origin, variety, process }, stat),
        };
      });
  }
  return { rank, suggest, originScene };
})();
