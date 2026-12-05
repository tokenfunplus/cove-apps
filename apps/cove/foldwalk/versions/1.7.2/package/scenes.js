// Points are percentages of the printed plate, shared by all four paper leaves.
export const scenes = {
  kyoto: {
    title: ["The pagoda viewfinder", "五重塔取景器"],
    subject: ["Yasaka Pagoda", "八坂塔"],
    station: 3,
    start: ["Frame the pagoda", "给五重塔取景"],
    point: [74, 31],
    trail: "M17 98 Q34 92 44 83 T56 73 Q65 66 60 60 T68 49 L72 44",
    hint: [
      "Pull the red tab to reveal the pagoda above the rooftops.",
      "拉开朱红纸签，看五重塔从东山屋顶间显现。",
    ],
    reward: ["Kyoto contact sheet", "京都取景印样"],
    rounds: [
      {
        name: ["Roof study", "屋檐特写"],
        cue: [
          "Centre the finder on the pagoda’s layered eaves.",
          "移动取景框，把五重塔层叠的飞檐放在正中。",
        ],
        target: [74, 31],
        size: [27, 43],
        tolerance: [7, 9],
      },
      {
        name: ["Lantern study", "灯笼特写"],
        cue: [
          "Now frame the round lantern hanging from the right-hand eave.",
          "把取景框移到右侧屋檐下，单独取一张圆灯笼。",
        ],
        target: [86, 62],
        size: [21, 34],
        tolerance: [6, 8],
      },
    ],
  },
  shanghai: {
    title: ["Trace the iron span", "描出外白渡桥"],
    subject: ["Garden Bridge", "外白渡桥"],
    station: 2,
    start: ["Trace the bridge", "描一笔桥影"],
    point: [69, 57],
    trail: "M10 96 Q28 91 37 80 T49 65 Q64 48 78 55 T91 65",
    hint: [
      "Pull out the print and follow the iron truss across Suzhou Creek.",
      "拉开折页，顺着苏州河上的钢桁架描出一道桥影。",
    ],
    reward: ["Suzhou Creek bridge tracing", "苏州河桥梁拓印"],
    rounds: [
      {
        name: ["West footing", "左桥脚"],
        cue: [
          "Touch the left end where the steelwork meets the riverbank.",
          "从桥面左端与河岸相接的桥脚起笔。",
        ],
        target: [49, 65],
      },
      {
        name: ["Crown of the span", "跨中上弦"],
        cue: [
          "Follow the top chord to the highest point of the first span.",
          "顺着第一跨的上缘，找到这段钢架的最高处。",
        ],
        target: [69, 53],
      },
      {
        name: ["Far joint", "右侧接点"],
        cue: [
          "Finish where the two spans meet over the water.",
          "在水面上方两跨相接的低点收笔。",
        ],
        target: [89, 64],
      },
    ],
  },
  laboca: {
    title: ["The colours of Caminito", "卡米尼托配色册"],
    subject: ["Caminito", "卡米尼托小道"],
    station: 0,
    start: ["Match the façades", "找出这面彩墙"],
    point: [37, 40],
    trail: "M9 96 Q38 94 54 79 T70 64 Q65 59 55 55 T38 46",
    hint: [
      "Pull the tab and match a printed fragment to its painted house.",
      "拉开纸签，把版画碎片配回博卡街头的那栋彩房。",
    ],
    reward: ["Caminito colour studies", "卡米尼托色样"],
    rounds: [
      {
        name: ["Flower box", "窗下花箱"],
        cue: [
          "Which façade has this flower box under a yellow shutter?",
          "这簇花挂在哪扇黄色百叶窗下？",
        ],
        target: [14, 44],
        crop: [5, 30, 20, 30],
        area: [1, 8, 22, 55],
      },
      {
        name: ["Iron balcony", "铁艺阳台"],
        cue: [
          "Match the balcony railing to its house.",
          "在街景里找到同样的阳台栏杆。",
        ],
        target: [36, 37],
        crop: [30, 25, 14, 23],
        area: [24, 10, 21, 48],
      },
      {
        name: ["Blue boards", "蓝色横板"],
        cue: [
          "Find this wall of blue boards above the yellow doorway.",
          "找到黄色门框上方铺着蓝色横板的外墙。",
        ],
        target: [54, 36],
        crop: [50, 24, 9, 22],
        area: [46, 19, 13, 44],
      },
    ],
  },
};
export const sceneMark = (i) => "print-" + (i + 1);
export function sceneProgress(scene, marks) {
  const next = scene.rounds.findIndex((_, i) => !marks.has(sceneMark(i)));
  return next < 0 ? scene.rounds.length : next;
}
export function inFrame(round, x, y) {
  return (
    Math.abs(x - round.target[0]) <= round.tolerance[0] &&
    Math.abs(y - round.target[1]) <= round.tolerance[1]
  );
}
export function cropStyle(url, [x, y, w, h]) {
  return {
    backgroundImage: 'url("' + url + '")',
    backgroundSize: 10000 / w + "% " + 10000 / h + "%",
    backgroundPosition:
      (100 * x) / (100 - w) + "% " + (100 * y) / (100 - h) + "%",
  };
}
