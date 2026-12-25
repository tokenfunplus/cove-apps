"use strict";

globalThis.PourMethods = (() => {
  // An observation is a change in technique, not a weighed pour. Never infer
  // kettle input from the volume in the server or invent split weights.
  const profiles = {
    kono: {
      name: ["KONO drip", "河野流 · 点滴"],
      summary: [
        "Start drop by drop. Read the foam and the level in the server.",
        "从中心点滴开始，观察泡沫和下壶液面，逐步加大水流。",
      ],
      brewer: "KONO",
      dose: 12,
      grind: "Medium",
      temp: 90,
      target: 120,
      count: 1,
      note: [
        "Use a conical KONO paper and level the bed. The four cues describe one continuous pour. The first drops often arrive in 30–60 seconds. Medium grind and 90 °C are starting points.",
        "用名门锥形滤纸，铺平粉床。四个手法阶段可以连续完成，约 30–60 秒见首滴。中研磨和 90°C 为起点，可按豆子调整。",
      ],
      steps: [
        [
          "Center drops",
          "中心点滴",
          "Drip at the center. Look for the first drops at 30–60 s and keep going until the base is covered.",
          "中心点滴，约 30–60 秒见首滴。继续至咖啡液铺满壶底。",
        ],
        [
          "Thin stream",
          "细流成丘",
          "Keep a small circle and a dome of foam until about one third of the target.",
          "中心约一枚硬币大小的范围绕圈。护住泡沫，至目标量的 1/3。",
        ],
        [
          "Widen slowly",
          "逐渐扩圈",
          "Increase the flow without breaking the foam. Reach two thirds of the target.",
          "逐渐加大水流，向外扩圈，保持泡层至目标量的 2/3。",
        ],
        [
          "Lift at target",
          "达量移杯",
          "Keep the level high with a steady pour. Lift the dripper at the target without draining it dry.",
          "保持较高液面，平稳续水。下壶达量即移开滤杯，不等滴干。",
        ],
      ],
      sources: [
        ["KONO · 珈琲サイフオン", "https://coffee-syphon.co.jp/manual/#paper_drip"],
        ["KONO · 12 g", "https://coffee-syphon.co.jp/meimon_filter/280091"],
        ["ほぼ日 · KONO", "https://www.1101.com/store/coffee/how.html"],
      ],
    },
    horiguchi: {
      name: ["Horiguchi · Dark roast", "堀口 · 深烘"],
      summary: [
        "Small pulses for a French roast. Aim for the first drip near 0:30.",
        "法式深烘，低位少量多次注水，约 30 秒落下第一滴。",
      ],
      brewer: "V60",
      dose: 20,
      grind: "Medium-coarse",
      temp: 94,
      target: 150,
      duration: 150,
      note: [
        "The 20 g example targets 50 mL by 1:30 and 150 mL by 2:30. The cone, medium-coarse grind and 94 °C follow Horiguchi’s general guide. Group small pulses into phases when logging.",
        "20 g 深烘示例以 1:30 萃出约 50 mL、2:30 达 150 mL 为参考。锥形滤杯、中粗研磨与 94°C 参考堀口通用教程。多次小水流可按阶段记段数。",
      ],
      steps: [
        [
          "First drop",
          "等待首滴",
          "Start with about 10 mL of water. Aim for the first drip around 0:30.",
          "先细注约 10 mL 水，控制水流，让首滴在约 30 秒时落下。",
        ],
        [
          "Short pulses",
          "小圈续水",
          "Pulse about 10 mL at a time in a coin-sized circle. Aim for one third in the server near 1:30.",
          "在硬币大小的圈内，每次约注 10 mL。约 1:30 时下壶达目标的 1/3。",
        ],
        [
          "Increase flow",
          "加大水流",
          "Switch to roughly 20 mL pulses. Lift at the target volume, around 2:30.",
          "每次加至约 20 mL，约 2:30 达到下壶目标就移开滤杯。",
        ],
      ],
      sources: [
        ["堀口珈琲 · French roast", "https://www.kohikobo.co.jp/channel/21769/"],
        ["堀口珈琲 · Paper drip", "https://www.kohikobo.co.jp/pedia/57/"],
      ],
    },
    matsuya: {
      name: ["Nakagawa · Matsuya", "中川正志 · 松屋式"],
      summary: [
        "Brew a small concentrate, then dilute it in the cup to taste.",
        "先慢慢萃取 50–70 mL 原液，再向杯中加热水调到喜欢的浓度。",
      ],
      brewer: "Matsuya",
      dose: 15,
      grind: "Medium",
      temp: 90,
      target: 60,
      count: 2,
      note: [
        "One cup. Make a shallow hollow in the center. The original suggests 50–70 mL of concentrate. Start at the midpoint, 60 mL. Try 90 °C for brewing. Add hot water only after removing the dripper.",
        "单杯版。粉床中央挖浅坑，中川建议萃取 50–70 mL 原液。Pour 取中间值 60 mL，萃取水温暂用 90°C 试起。移开滤杯后再加热水。",
      ],
      steps: [
        [
          "Wet the bed",
          "中心润湿",
          "Make a small hollow in the center. Pour a thin stream into it until the bed is wet.",
          "中央挖浅坑，极细流注入，湿透即停水。",
        ],
        [
          "Rest for 3 min",
          "静置 3 分钟",
          "Rest from the end of wetting. Use the step timer for the full three minutes.",
          "润湿结束再开始静置。看本段计时，满 3 分钟再继续。",
        ],
        [
          "Concentrate",
          "萃取原液",
          "Pour slowly without pooling. Lift when the concentrate reaches your target.",
          "用细流续水，粉床表面不要积水。下壶原液达量后移开滤杯。",
        ],
        [
          "Dilute to taste",
          "杯中兑水",
          "Add hot water directly to the cup a little at a time. Log this separately from water through the grounds.",
          "往杯里少量多次加热水，边尝边调。后加水单独记录，不计入萃取用水。",
        ],
      ],
      sources: [["中川正志 · FLAVOR COFFEE", "https://coffee-pro.jp/fla-blog/16200/"]],
    },
    du: {
      name: ["Du Jianing · 2019", "杜嘉宁 · 2019 复刻"],
      summary: [
        "ORIGAMI and wave paper. A four-pour adaptation of the 2019 routine.",
        "折纸滤杯配波浪平底滤纸。四段变速注水，后两段分量和起点采用复刻参考。",
      ],
      brewer: "Origami",
      dose: 16,
      temp: 94,
      grind: "Medium-fine",
      duration: 100,
      note: [
        "The competition used 16 g of Gesha, 240 g of water and 94 °C over 1:40. The first 60 g took 10 s, the next 80 g took 20 s. Later weights, start times and the home grind are approximations.",
        "比赛使用 16 g 瑰夏、94°C 热水 240 g，总时长 1:40。前两段分别用 10 秒注 60 g、20 秒注 80 g。后两段各 50 g、各段起点与家用研磨度是复刻参考。",
      ],
      steps: [
        ["Fast wetting", "快速润湿", "Wet evenly in about 10 seconds.", "约 10 秒均匀润湿粉层。"],
        [
          "Slow pour",
          "放慢水流",
          "Keep a low stream for about 20 seconds.",
          "降低壶嘴，约 20 秒完成这一段。",
        ],
        ["Even flow", "平稳续水", "Keep the bed level. Use a steady stream.", "保持粉床平整，平稳续水。"],
        ["Finish", "收尾", "Finish pouring and let the bed drain.", "稳定注完，留出滴滤时间。"],
      ],
      sources: [
        [
          "China Daily · Perfecting the pour",
          "https://www.chinadaily.com.cn/a/201905/10/WS5cd4c06ca3104842260bad91.html",
        ],
        ["China Daily · 16 g", "https://www.chinadaily.com.cn/a/201905/10/WS5cd4c06ca3104842260bad91_2.html"],
        [
          "Barista Magazine · Du Jianing",
          "https://www.baristamagazine.com/du-jianing-discusses-her-path-to-world-brewers-cup-victory/",
        ],
      ],
    },
    kasuya: {
      name: ["Kasuya · 4:6", "粕谷哲 · 4:6 法"],
      summary: [
        "Use the first 40% for balance and the last 60% for strength. Wait for each pour to drain.",
        "前 40% 调酸甜，后 60% 调浓度。每段快滴完再继续。",
      ],
      brewer: "V60",
      dose: 20,
      temp: 88,
      grind: "Coarse",
      duration: 210,
      note: [
        "PHILOCOFFEA uses 20 g with 300 g of water. Try 93 °C for light, 88 °C for medium and 83 °C for dark roasts. The five-pour clock follows the published model. Other timings and the sweeter and brighter splits are practice settings.",
        "原版示例为 20 g 粉、300 g 水。浅烘 93°C、中烘 88°C、深烘 83°C 可作起点。五段时间取自粕谷哲的示例，其他时间与偏甜、偏酸的分量为练习设定。",
      ],
      sources: [["粕谷哲 · PHILOCOFFEA", "https://philocoffea.com/pages/how-to-brew"]],
    },
  };

  function base(method) {
    const p = profiles[method];
    return {
      id: method,
      method,
      name: p.name[0],
      description: p.summary[0],
      brewer: p.brewer,
      dose: p.dose,
      grind: p.grind,
      temp: p.temp,
      duration: p.duration ?? null,
      count: p.count ?? null,
      water: null,
      stages: [],
      bean: "",
      notes: "",
      next: "",
      tags: [],
      rating: 0,
      ...(p.target ? { target: p.target } : {}),
    };
  }
  const profile = (r) => (Object.hasOwn(profiles, r.method) ? profiles[r.method] : null);
  const observed = (r) => Boolean(profile(r)?.target);
  const at = (r, i) => profile(r)?.steps?.[i];
  function kasuya(water, balance = "even", tail = 3) {
    if (
      !Number.isInteger(water) ||
      water < 10 ||
      water > 3000 ||
      ![1, 2, 3].includes(tail) ||
      !["sweet", "even", "bright"].includes(balance)
    )
      throw new RangeError("Invalid 4:6 plan");
    const early = Math.round(water * 0.4);
    const first = Math.round((early * { sweet: 5, even: 6, bright: 7 }[balance]) / 12);
    const times = { 1: [0, 45, 90], 2: [0, 45, 90, 150], 3: [0, 45, 90, 130, 160] }[tail];
    const marks = [
      first,
      early,
      ...Array.from({ length: tail }, (_, i) => early + Math.round(((water - early) * (i + 1)) / tail)),
    ];
    const stages = marks.map((v, i) => ({
      name: i === 0 ? "First pour" : "Pour " + (i + 1),
      at: times[i],
      water: v - (marks[i - 1] || 0),
    }));
    return { water, balance, tail, stages, count: stages.length, duration: 210 };
  }
  // A quick log can inherit the preset's name and pour count without using its schedule.
  function matchesPlan(plan, brew) {
    if (observed(plan)) return true;
    if (!brew.stages.length) return false;
    let expected;
    if (plan.method === "kasuya") {
      if (!["even", "sweet", "bright"].includes(brew.balance) || ![1, 2, 3].includes(brew.tail)) return false;
      expected = kasuya(brew.water, brew.balance, brew.tail).stages;
    } else expected = brew.water === plan.water ? plan.stages : PourCore.scaleStages(plan.stages, brew.water);
    return (
      expected.length === brew.stages.length &&
      expected.every((s, i) => s.at === brew.stages[i].at && s.water === brew.stages[i].water)
    );
  }

  const du = base("du");
  du.stages = [
    [0, 60],
    [20, 80],
    [50, 50],
    [70, 50],
  ].map(([at, water], i) => ({ at, water, name: profiles.du.steps[i][0] }));
  Object.assign(du, { water: 240, count: 4 });
  const recipes = [
    base("kono"),
    base("horiguchi"),
    base("matsuya"),
    du,
    { ...base("kasuya"), ...kasuya(300) },
  ];
  const translations = { "First pour": "第一段", Coarse: "粗研磨", Matsuya: "松屋式滤杯" };
  for (const p of Object.values(profiles)) {
    for (const pair of [p.name, p.summary, ...(p.steps || [])]) translations[pair[0]] = pair[1];
  }
  return { recipes, profile, observed, at, kasuya, matchesPlan, translations };
})();
