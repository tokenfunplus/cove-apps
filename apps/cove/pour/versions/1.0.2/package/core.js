"use strict";

globalThis.PourCore = (() => {
  const brewers = [
    "V60",
    "Kalita Wave",
    "Origami",
    "Chemex",
    "Flat-bottom",
    "Clever",
    "Switch",
    "KONO",
    "Matsuya",
    "Other",
  ];

  function stageName(index, count) {
    if (count === 1) return "Single pour";
    if (index === 0) return "Bloom";
    return index === count - 1 ? "Final pour" : "Pour " + (index + 1);
  }

  function preset(name, brewer, dose, temp, grind, duration, plan, description) {
    const count = plan.length;
    const stages = plan.map(([at, water], i) => ({ at, water, name: stageName(i, count) }));
    return {
      id: name.toLowerCase().replaceAll(" ", "-"),
      name,
      description,
      bean: "",
      brewer,
      dose,
      temp,
      grind,
      duration,
      count,
      stages,
      water: stages.reduce((sum, stage) => sum + stage.water, 0),
      rating: 0,
      tags: [],
      notes: "",
      next: "",
    };
  }

  const presets = [
    preset(
      "Classic V60",
      "V60",
      15,
      92,
      "Medium-fine",
      135,
      [
        [0, 30],
        [30, 95],
        [70, 100],
      ],
      "Wet all the grounds, then pour in two slow spirals for a balanced cup.",
    ),
    preset(
      "Gentle Wave",
      "Kalita Wave",
      18,
      93,
      "Medium",
      180,
      [
        [0, 45],
        [35, 81],
        [75, 81],
        [115, 81],
      ],
      "Keep the kettle low and use three equal pours after the bloom.",
    ),
    preset(
      "Bright Origami",
      "Origami",
      16,
      94,
      "Medium-fine",
      150,
      [
        [0, 40],
        [35, 116],
        [85, 100],
      ],
      "Start with a cone filter. Use a wide spiral, then finish near the center.",
    ),
    preset(
      "Slow Sunday",
      "Chemex",
      30,
      94,
      "Medium-coarse",
      255,
      [
        [0, 75],
        [45, 135],
        [105, 135],
        [165, 135],
      ],
      "A larger brew for two. Leave the spout clear so air can escape as you pour.",
    ),
    preset(
      "Easy Morning",
      "Flat-bottom",
      15,
      90,
      "Medium",
      150,
      [
        [0, 45],
        [35, 195],
      ],
      "After the bloom, pour in one steady stream. Try this with a darker roast.",
    ),
    preset(
      "Five Pour",
      "V60",
      20,
      93,
      "Medium-coarse",
      210,
      [
        [0, 60],
        [40, 60],
        [80, 60],
        [120, 60],
        [160, 60],
      ],
      "Practice a consistent flow with five equal pours, including the bloom.",
    ),
  ];

  const inRange = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;
  const goodCount = (n) => Number.isInteger(n) && inRange(n, 1, 12);
  const goodWater = (n) => Number.isInteger(n) && inRange(n, 10, 3000);
  const goodDuration = (n) => Number.isInteger(n) && inRange(n, 10, 3600);

  function validate(recipe, zh = false) {
    if (typeof recipe?.brewer !== "string" || !recipe.brewer.trim())
      return zh ? "请选择滤杯。" : "Choose a brewer.";
    if (!inRange(recipe.dose, 1, 200)) return zh ? "粉量应为 1 至 200 克。" : "Use 1 to 200 g of coffee.";
    if (!goodWater(recipe.water))
      return zh ? "总水量应为 10 至 3000 克的整数。" : "Use 10 to 3000 whole grams of water.";
    if (!inRange(recipe.temp, 40, 100))
      return zh ? "水温应为 40 至 100 °C。" : "Set a temperature between 40 and 100 °C.";
    if (!goodDuration(recipe.duration))
      return zh ? "冲煮用时应在 0:10 至 60:00 之间。" : "Enter a brew time from 0:10 to 60:00.";
    if (!goodCount(recipe.count))
      return zh ? "含闷蒸在内，请填写 1 至 12 段。" : "Choose 1 to 12 pours, including the bloom.";
    if (recipe.rating != null && (!Number.isInteger(recipe.rating) || !inRange(recipe.rating, 0, 5))) {
      return zh ? "评分应为 0 至 5 的整数。" : "Rate the brew from 0 to 5.";
    }
    const { stages, count, duration, water } = recipe;
    if (!Array.isArray(stages) || (stages.length && stages.length !== count)) {
      return zh
        ? "请补齐每段注水详情，或只记录段数。"
        : "Add details for every pour or keep only the pour count.";
    }
    if (!stages.length) return "";
    if (stages[0]?.at !== 0) return zh ? "第一段注水从 0:00 开始。" : "Start the first pour at 0:00.";
    let total = 0;
    let last = -1;
    for (const stage of stages) {
      if (!Number.isInteger(stage?.at) || stage.at <= last)
        return zh ? "各段开始时间应依次递增。" : "Set pour times in increasing order.";
      if (stage.at >= duration)
        return zh ? "各段开始时间应早于冲煮结束时间。" : "Start each pour before the brew ends.";
      if (!Number.isInteger(stage.water) || stage.water < 1)
        return zh ? "每段注水量应为正整数克。" : "Use a positive whole number of grams per pour.";
      last = stage.at;
      total += stage.water;
    }
    if (total === water) return "";
    return zh
      ? "分段注水共 " + total + " 克，应与总水量 " + water + " 克一致。"
      : "The pours add up to " + total + " g. Match the total water of " + water + " g.";
  }

  function scaleStages(stages, water) {
    if (!Array.isArray(stages) || !goodCount(stages.length) || !goodWater(water) || water < stages.length)
      return [];
    if (stages.some((s) => !Number.isInteger(s?.water) || s.water < 1)) return [];
    const total = stages.reduce((sum, s) => sum + s.water, 0);
    if (!Number.isSafeInteger(total)) return [];
    const exact = stages.map((s) => (water * s.water) / total);
    const scaled = exact.map((g) => Math.max(1, Math.floor(g)));
    // Distribute rounding errors by largest remainder, keeping at least 1 g in every pour.
    let difference = water - scaled.reduce((sum, g) => sum + g, 0);
    const step = Math.sign(difference);
    while (difference !== 0) {
      let best = -1;
      for (let i = 0; i < scaled.length; i++) {
        if (scaled[i] + step < 1) continue;
        if (best === -1 || step * (exact[i] - scaled[i]) > step * (exact[best] - scaled[best])) best = i;
      }
      scaled[best] += step;
      difference -= step;
    }
    return stages.map((s, i) => ({ ...s, water: scaled[i] }));
  }

  function spreadStages(count, water, duration) {
    if (
      !goodCount(count) ||
      !goodWater(water) ||
      !goodDuration(duration) ||
      count > Math.min(duration, water)
    )
      return [];
    if (count === 1) return [{ at: 0, water, name: stageName(0, 1) }];
    const bloom = Math.min(Math.round((water * 2) / 15), Math.floor(water / count));
    const wait = Math.min(30, Math.floor(duration / count));
    const each = Math.floor((water - bloom) / (count - 1));
    const extra = (water - bloom) % (count - 1);
    return Array.from({ length: count }, (_, i) => ({
      at: i ? wait + Math.floor(((i - 1) * (duration - wait)) / (count - 1)) : 0,
      water: i ? each + (i <= extra ? 1 : 0) : bloom,
      name: stageName(i, count),
    }));
  }

  function fmtTime(seconds) {
    if (!Number.isSafeInteger(seconds) || seconds < 0) return "--:--";
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }

  function parseTime(value) {
    const text = String(value).trim();
    const match = /^(\d+):([0-5]\d)$/.exec(text);
    const seconds = match
      ? Number(match[1]) * 60 + Number(match[2])
      : /^\d+$/.test(text)
        ? Number(text)
        : NaN;
    return Number.isSafeInteger(seconds) ? seconds : NaN;
  }

  function parseNote(text, baseRecipe = presets[0], zh = false) {
    const recipe = {
      ...baseRecipe,
      tags: [...(baseRecipe.tags || [])],
      stages: baseRecipe.stages.map((s) => ({ ...s })),
    };
    const matched = [];
    const result = (error) => ({ recipe, matched, error });
    if (typeof text !== "string" || text.length > 512)
      return result(zh ? "速记请控制在 512 字以内。" : "Use a short note of up to 512 characters.");
    let input = text
      .normalize("NFKC")
      .toLowerCase()
      .replace(/グラム/g, "克")
      .replace(/湯温/g, "水温")
      .replace(/(?:お?湯量?|注湯量)/g, "水")
      .replace(/コーヒー豆|豆量?|コーヒー粉/g, "粉")
      .replace(/コーノ/g, " kono ")
      .replace(/オリガミ|折り紙/g, " origami ")
      .replace(/([0-9一二三四五六七八九十])\s*(?:投|回)/g, "$1段")
      .replace(/時間/g, "用时")
      .replace(
        /(水温|水量|粉量|粉水比|用时|time|duration|ratio|water|coffee|dose|temp(?:erature)?)\s*[:=]/g,
        "$1 ",
      )
      .replace(/\b4\s*:\s*6\b/g, " ")
      .replace(/河野(?:滤杯)?|名门滤杯/g, " kono ")
      .replace(/松屋(?:式)?(?:滤杯)?/g, " matsuya ")
      .replace(/折纸(?:滤杯)?/g, " origami ")
      .replace(/平底(?:滤杯)?/g, " flat-bottom ")
      .replace(/(\d+)分半/g, "$1分30秒")
      .replace(/(十二|十一|[一二两三四五六七八九十])(?=\s*段)/g, (n) =>
        String(
          n === "两"
            ? 2
            : ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二"].indexOf(n) + 1,
        ),
      );
    let conflict = "";
    function set(field, value) {
      if (!matched.includes(field)) matched.push(field);
      else if (recipe[field] !== value) {
        const labels = {
          brewer: "滤杯",
          count: "段数",
          water: "水量",
          duration: "用时",
          temp: "水温",
          dose: "粉量",
        };
        conflict = zh
          ? labels[field] + "出现了两个不同的值，请核对。"
          : "Check the two different values for " + field + ".";
      }
      recipe[field] = value;
      return " ";
    }
    for (const brewer of brewers) {
      const pattern = new RegExp(
        "(^|[^a-z0-9])" + brewer.toLowerCase().replace(/[ -]/, "[ -]?") + "(?![a-z])",
        "g",
      );
      input = input.replace(pattern, (_, before) => before + set("brewer", brewer));
    }
    // A slash separates cumulative scale readings. A plus separates added grams.
    let pours;
    input = input.replace(
      /-?\d+(?:\.\d+)?(?:\s*(?:g|克))?(?:\s*[+/]\s*-?\d+(?:\.\d+)?(?:\s*(?:g|克))?)+/g,
      (list) => {
        if (pours || (list.includes("/") && list.includes("+"))) {
          conflict = zh
            ? "请用 / 分隔秤上读数，或用 + 分隔每段注水量，二选一。"
            : "Use one sequence of scale readings (/) or added grams (+).";
        }
        const values = list.match(/-?\d+(?:\.\d+)?/g).map(Number);
        pours = list.includes("+") ? values : values.map((n, i) => n - (values[i - 1] || 0));
        return " ";
      },
    );
    if (pours) {
      if (!goodCount(pours.length)) return result(zh ? "注水最多可分 12 段。" : "Use up to 12 pours.");
      if (pours.some((n) => !Number.isInteger(n) || n < 1)) {
        return result(
          zh
            ? "秤上读数应为递增整数，用 / 分隔。每段注水量请用 + 分隔。"
            : "Use increasing whole grams with / or separate each pour with +.",
        );
      }
      set("count", pours.length);
      set(
        "water",
        pours.reduce((sum, n) => sum + n, 0),
      );
    }

    let ratio;
    input = input.replace(
      /(time|duration|用时|ratio|粉水比)?\s*(-?\d+)\s*:\s*(\d+(?:\.\d+)?)(?:\s*(s\b|秒))?/g,
      (_, label, left, right, seconds) => {
        // A bare 1:15 is a common coffee ratio. "time 1:15" unambiguously means 75 seconds.
        if (
          label === "ratio" ||
          label === "粉水比" ||
          (!label && !seconds && left === "1" && inRange(+right, 10, 20))
        ) {
          if (left !== "1" || +right <= 0 || ratio !== undefined)
            conflict = zh ? "请填写一个粉水比，例如 1:15。" : "Enter one ratio such as 1:15.";
          ratio = +right;
          return " ";
        }
        return set("duration", parseTime(left + ":" + right));
      },
    );
    input = input.replace(
      /(?:(?:water\s+)?temp(?:erature)?|水温)\s*(-?\d+(?:\.\d+)?)\s*(?:°\s*c?|c\b|度)?/g,
      (_, n) => set("temp", +n),
    );
    input = input.replace(/(-?\d+(?:\.\d+)?)\s*(?:°\s*c?|c\b|度)/g, (_, n) => set("temp", +n));
    input = input.replace(/(-?\d+(?:\.\d+)?)\s*(?:pours?\b|段|次注水)/g, (_, n) => set("count", +n));
    input = input.replace(
      /(-?\d+)\s*(?:m(?:in(?:utes?)?)?|分钟?)\s*(\d+)\s*(?:s(?:ec(?:onds?)?)?\b|秒)/g,
      (_, min, sec) => set("duration", +sec < 60 ? +min * 60 + +sec : NaN),
    );
    input = input.replace(/(-?\d+(?:\.\d+)?)\s*(?:m(?:in(?:utes?)?)?\b|分钟?(?!段))/g, (_, n) =>
      set("duration", +n * 60),
    );
    input = input.replace(/(-?\d+(?:\.\d+)?)\s*(?:s(?:ec(?:onds?)?)?\b|秒)/g, (_, n) => set("duration", +n));
    // Read weights from left to right. A suffix belongs to its own weight in
    // "150g water 10g coffee", while "15g water 225g" has one bare weight.
    const mass =
      /(?:(water|水量?|coffee|dose|粉量?)\s*(-?\d+(?:\.\d+)?)\s*(?:g(?:rams?)?|克)?|(-?\d+(?:\.\d+)?)\s*(?:g(?:rams?)?\b|克)(?:\s*(?:of\s+)?(water|水(?!量)|coffee|粉(?!量)))?)/g;
    const weights = Array.from(input.matchAll(mass), (m) => ({
      value: +(m[2] || m[3]),
      label: m[1] || m[4],
      suffix: m[4],
      start: m.index,
      end: m.index + m[0].length,
    }));
    for (const [i, weight] of weights.entries()) {
      const next = weights[i + 1];
      // If there is only one label between two gram values, give the
      // larger amount to the water. Two explicit labels always take precedence.
      if (
        weight.suffix &&
        next &&
        !next.label &&
        !input.slice(weight.end, next.start).trim() &&
        (/^(?:water|水)/.test(weight.suffix) ? weight.value < next.value : weight.value > next.value)
      ) {
        next.label = weight.suffix;
        weight.label = undefined;
      }
      if (weight.label) set(/^(?:water|水)/.test(weight.label) ? "water" : "dose", weight.value);
    }
    for (const { value, label } of weights) {
      if (!label) set(matched.includes("dose") ? "water" : "dose", value);
    }
    if (ratio !== undefined) set("water", Math.round(recipe.dose * ratio));
    if (conflict) return result(conflict);
    if (!matched.length)
      return result(
        zh ? "试试填写滤杯、粉量、水温或注水段数。" : "Try a brewer, coffee dose, temperature or pour count.",
      );
    if (pours) {
      const { stages, count, duration, water } = recipe;
      const plan =
        stages.length === count && stages[count - 1].at < duration
          ? stages
          : spreadStages(count, water, duration);
      if (plan.length !== count)
        return result(zh ? "请核对分段水量和冲煮用时。" : "Check the water and brew time for these pours.");
      set(
        "stages",
        plan.map((s, i) => ({ ...s, water: pours[i] })),
      );
    } else if (matched.includes("count")) {
      // A count by itself makes no claim about the weight or time of each pour.
      recipe.stages = [];
    } else if (matched.includes("water") && recipe.stages.length) {
      recipe.stages = scaleStages(recipe.stages, recipe.water);
    }
    return result(validate(recipe, zh));
  }

  // A bag can claim earlier name-only logs without changing the original journal entries.
  // Resolve these claims before the legacy name fallback, even after renaming a bag.
  function bagLookup(beans) {
    const ids = new Map();
    const claimed = new Map();
    const names = new Map();
    const key = (name) => (typeof name === "string" ? name.trim().toLowerCase() : "");
    for (const bag of beans) {
      ids.set(bag.id, bag);
      if (Array.isArray(bag.claims)) {
        for (const claim of bag.claims) claimed.set(claim.id, { bag, bean: key(claim.bean) });
      } else if (bag.includeUnlinked !== false && key(bag.name)) {
        names.set(key(bag.name), bag);
      }
    }
    return (brew) => {
      if (brew.beanId) return ids.get(brew.beanId);
      const claim = claimed.get(brew.id);
      return claim && claim.bean === key(brew.bean) ? claim.bag : names.get(key(brew.bean));
    };
  }

  return { presets, brewers, scaleStages, spreadStages, validate, fmtTime, parseTime, parseNote, bagLookup };
})();
