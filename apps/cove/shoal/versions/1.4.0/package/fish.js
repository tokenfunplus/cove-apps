/* Shoal • hand-painted species, dimensioned in thousandths of a body length. */
window.Swimmers = (() => {
  "use strict";
  const T = THREE,
    { sin, cos, PI, sqrt, pow } = Math;
  // Snout to peduncle stations [distance, back, belly depth, beam radius].
  const species = {
    banggai: {
      body: [
        [0, 12, 11, 6],
        [14, 26, 25, 22],
        [48, 56, 62, 47],
        [130, 92, 112, 75],
        [253, 161, 147, 104],
        [354, 181, 152, 106],
        [462, 141, 131, 74],
        [588, 54, 64, 38],
        [659, 35, 37, 15],
      ],
      eye: [108, 23, 47],
      stroke: 4.76,
      veil: 0.53,
      film: 0.51,
      base: ["#626571", "#bdc7c3", "#e8f2e6", "#e0cebe", "#a3b1b9"],
      fin: ["#0c101a", "#121523", "#e3f1ee"],
      tail: [194, 723, 632],
      dorsal: [
        [328, 141],
        [432, 125],
        [548, 66],
        [589, 109],
        [634, 231],
        [783, 348],
      ],
      anal: [
        [299, -119],
        [413, -124],
        [586, -61],
        [622, -96],
        [581, -188],
        [703, -281],
      ],
    },
    rainbow: {
      body: [
        [0, 10, 9, 6],
        [23, 19, 25, 17],
        [77, 61, 57, 45],
        [149, 111, 106, 67],
        [243, 168, 155, 84],
        [403, 209, 182, 94],
        [537, 175, 164, 86],
        [675, 109, 114, 61],
        [757, 52, 53, 36],
        [803, 42, 42, 17],
      ],
      eye: [128, 25, 31],
      stroke: 7.1,
      film: 1.24,
      base: ["#183445", "#20709e", "#1e8bb8", "#98c8c8", "#d3cda4"],
      fin: ["#b4490b", "#ffb12b", "#fef0a6"],
      tail: [166, 921, 765],
      dorsal: [
        [423, 164],
        [526, 139],
        [718, 62],
        [755, 109],
        [633, 177],
        [512, 245],
      ],
      anal: [
        [352, -143],
        [480, -138],
        [716, -65],
        [754, -109],
        [534, -204],
        [437, -237],
      ],
    },
    cory: {
      body: [
        [0, -42, 55, 4],
        [11, -34, 61, 23],
        [38, -13, 65, 45],
        [109, 79, 76, 83],
        [218, 134, 98, 113],
        [318, 153, 109, 118],
        [413, 127, 107, 108],
        [568, 75, 98, 71],
        [709, 40, 64, 41],
        [792, 33, 46, 15],
      ],
      eye: [159, 46, 33],
      stroke: 7.7,
      film: 0.34,
      base: ["#987457", "#dcac88", "#efcfb5", "#fff1d2", "#ecdac4"],
      fin: ["#857968", "#d6c7ac", "#fff5d1"],
      tail: [143, 904, 758],
      dorsal: [
        [244, 125],
        [371, 120],
        [499, 87],
        [548, 127],
        [432, 155],
        [387, 306],
      ],
      anal: [
        [508, -85],
        [593, -76],
        [668, -47],
        [726, -137],
        [672, -148],
        [629, -163],
      ],
    },
    emperor: {
      body: [
        [0, 10, 10, 6],
        [15, 19, 22, 17],
        [61, 71, 78, 44],
        [143, 157, 151, 76],
        [285, 236, 227, 111],
        [417, 254, 228, 119],
        [558, 222, 196, 102],
        [702, 166, 149, 69],
        [798, 65, 69, 29],
        [837, 52, 56, 16],
      ],
      eye: [141, 77, 29],
      stroke: 4.21,
      film: 0.56,
      base: ["#192445", "#163c77", "#1245a7", "#1646a0", "#19295f"],
      fin: ["#122544", "#164fbb", "#52d8f4"],
      tail: [139, 991, 806],
      dorsal: [
        [184, 137],
        [428, 202],
        [781, 64],
        [902, 151],
        [623, 335],
        [332, 278],
      ],
      anal: [
        [242, -174],
        [465, -185],
        [787, -57],
        [888, -168],
        [562, -244],
        [356, -256],
      ],
    },
    lionfish: {
      body: [
        [0, 12, 11, 6],
        [22, 26, 35, 27],
        [64, 31, 67, 56],
        [139, 108, 119, 89],
        [187, 144, 147, 111],
        [316, 183, 154, 131],
        [450, 155, 138, 105],
        [594, 109, 101, 69],
        [727, 51, 60, 41],
        [799, 47, 40, 17],
      ],
      eye: [138, 58, 34],
      stroke: 3.45,
      veil: 0.26,
      film: 0.08,
      base: ["#6d2c24", "#d59474", "#ffe4c4", "#ffd4b8", "#eee2c5"],
      fin: ["#82251e", "#e4b89a", "#fff4d9"],
      tail: [143, 994, 772],
      dorsal: [
        [486, 116],
        [611, 83],
        [735, 41],
        [801, 87],
        [774, 189],
        [620, 198],
      ],
      anal: [
        [496, -104],
        [616, -77],
        [709, -42],
        [776, -129],
        [683, -177],
        [601, -193],
      ],
    },
    regal: {
      body: [
        [0, 10, 9, 5],
        [20, 19, 26, 16],
        [64, 64, 83, 39],
        [124, 144, 140, 68],
        [231, 222, 222, 97],
        [409, 268, 266, 114],
        [557, 252, 233, 93],
        [684, 170, 165, 61],
        [761, 88, 85, 39],
        [823, 49, 52, 17],
      ],
      eye: [120, 70, 31],
      stroke: 4.8,
      film: 0.61,
      base: ["#814927", "#f88919", "#ffd225", "#ff9513", "#fac03c"],
      fin: ["#0a285e", "#2235ae", "#36deff"],
      tail: [137, 998, 793],
      dorsal: [
        [126, 132],
        [381, 225],
        [757, 71],
        [872, 162],
        [718, 354],
        [315, 313],
      ],
      anal: [
        [315, -226],
        [521, -184],
        [759, -85],
        [896, -220],
        [639, -302],
        [422, -317],
      ],
    },
    zebra: {
      body: [
        [0, 8, 7, 5],
        [14, 19, 18, 16],
        [57, 47, 40, 29],
        [121, 75, 70, 51],
        [267, 91, 105, 74],
        [417, 94, 90, 69],
        [623, 55, 57, 39],
        [753, 35, 31, 21],
        [804, 31, 29, 9],
      ],
      eye: [97, 14, 29],
      stroke: 11.3,
      film: 0.9,
      base: ["#444532", "#a68748", "#ffdb84", "#eed5a7", "#fbf1da"],
      fin: ["#897452", "#f4dc79", "#dbe6da"],
      tail: [123, 882, 782],
      dorsal: [
        [415, 75],
        [522, 67],
        [635, 40],
        [677, 69],
        [614, 103],
        [546, 174],
      ],
      anal: [
        [397, -79],
        [515, -61],
        [654, -42],
        [664, -84],
        [583, -99],
        [518, -150],
      ],
    },
    ram: {
      body: [
        [0, 11, 9, 6],
        [20, 24, 36, 20],
        [92, 108, 102, 61],
        [188, 176, 171, 96],
        [333, 212, 189, 112],
        [452, 195, 167, 101],
        [567, 146, 126, 81],
        [692, 72, 74, 39],
        [775, 59, 56, 19],
      ],
      eye: [126, 40, 36],
      stroke: 6.35,
      film: 1.18,
      base: ["#5b6535", "#a7c957", "#6ccbaf", "#39adae", "#d28451"],
      fin: ["#0bb4bf", "#63e2cb", "#ff6e26"],
      tail: [169, 973, 750],
      dorsal: [
        [184, 141],
        [442, 146],
        [698, 61],
        [798, 184],
        [523, 247],
        [211, 276],
      ],
      anal: [
        [418, -156],
        [568, -114],
        [695, -61],
        [788, -164],
        [611, -193],
        [491, -210],
      ],
    },
    arowana: {
      body: [
        [0, 37, -25, 4],
        [13, 39, -7, 17],
        [43, 50, 25, 33],
        [92, 66, 65, 52],
        [195, 104, 107, 76],
        [356, 125, 109, 84],
        [500, 120, 94, 81],
        [663, 96, 76, 61],
        [796, 58, 50, 36],
        [842, 43, 40, 16],
      ],
      eye: [95, 26, 23],
      stroke: 3.02,
      film: 0.075,
      base: ["#633716", "#bd6922", "#ffbd36", "#ffda89", "#f8ecbf"],
      fin: ["#a12808", "#ff6720", "#ffb543"],
      tail: [105, 998, 820],
      dorsal: [
        [583, 86],
        [697, 70],
        [805, 47],
        [875, 99],
        [755, 145],
        [661, 147],
      ],
      anal: [
        [480, -84],
        [667, -56],
        [811, -42],
        [891, -104],
        [697, -124],
        [538, -137],
      ],
    },
    ray: { stroke: 4.05 },
    tetra: {
      body: [
        [0, 8, 6, 4],
        [9, 13, 13, 13],
        [19, 19, 22, 22],
        [45, 49, 46, 35],
        [165, 89, 86, 62],
        [375, 114, 110, 81],
        [520, 103, 103, 76],
        [675, 60, 68, 45],
        [790, 36, 34, 18],
        [824, 31, 30, 9],
      ],
      eye: [105, 17, 33],
      base: ["#2b4854", "#659ba4", "#e6f8ea", "#d2eaf5", "#8cabb9"],
      fin: ["#5490a1", "#a3f8fa", "#ecece0"],
      tail: [115, 895, 805],
      dorsal: [
        [274, 94],
        [370, 108],
        [525, 106],
        [527, 114],
        [466, 201],
        [375, 218],
      ],
      anal: [
        [438, -91],
        [541, -89],
        [698, -51],
        [694, -84],
        [591, -123],
        [536, -157],
      ],
    },
    angel: {
      body: [
        [0, 9, 8, 5],
        [9, 15, 15, 14],
        [32, 31, 41, 27],
        [58, 62, 67, 38],
        [170, 158, 180, 76],
        [317, 267, 246, 101],
        [433, 278, 243, 92],
        [569, 195, 183, 64],
        [688, 70, 79, 23],
        [765, 51, 46, 10],
      ],
      eye: [140, 45, 34],
      base: ["#4d5e65", "#f9d08d", "#fff7dd", "#c2e4ea", "#6888a0"],
      fin: ["#202936", "#e4e9dc", "#ffe4a0"],
      tail: [203, 879, 736],
      dorsal: [
        [232, 190],
        [396, 220],
        [671, 76],
        [670, 151],
        [616, 272],
        [778, 537],
      ],
      anal: [
        [297, -212],
        [469, -192],
        [672, -75],
        [673, -152],
        [642, -260],
        [752, -491],
      ],
    },
    clown: {
      body: [
        [0, 12, 10, 7],
        [8, 18, 14, 14],
        [17, 24, 25, 26],
        [41, 63, 60, 45],
        [128, 127, 110, 89],
        [278, 184, 157, 121],
        [418, 191, 169, 125],
        [591, 142, 138, 92],
        [701, 84, 90, 59],
        [769, 57, 61, 30],
        [820, 54, 51, 13],
      ],
      eye: [111, 39, 29],
      base: ["#a43a06", "#f96c0c", "#ff8714", "#ffab30", "#f49d43"],
      fin: ["#c13208", "#ff8e17", "#fff6ea"],
      tail: [142, 998, 785],
      dorsal: [
        [184, 142],
        [394, 164],
        [735, 61],
        [796, 158],
        [624, 254],
        [297, 277],
      ],
      anal: [
        [440, -148],
        [604, -117],
        [741, -62],
        [772, -145],
        [669, -210],
        [598, -217],
      ],
    },
    tang: {
      body: [
        [0, 11, 11, 4],
        [8, 16, 17, 14],
        [31, 32, 44, 29],
        [62, 73, 74, 46],
        [181, 183, 156, 75],
        [360, 230, 213, 93],
        [514, 206, 187, 81],
        [680, 104, 106, 49],
        [753, 62, 57, 24],
        [795, 47, 44, 9],
      ],
      eye: [141, 77, 28],
      base: ["#17225a", "#2559c9", "#1484ec", "#348bec", "#72b4ff"],
      fin: ["#113e88", "#2483fb", "#78e5ff"],
      tail: [182, 905, 759],
      dorsal: [
        [128, 120],
        [326, 200],
        [746, 54],
        [799, 119],
        [587, 274],
        [309, 278],
      ],
      anal: [
        [304, -181],
        [528, -148],
        [742, -46],
        [790, -117],
        [575, -239],
        [408, -246],
      ],
    },
    koi: {
      body: [
        [0, 10, 9, 5],
        [10, 21, 19, 19],
        [24, 37, 39, 30],
        [125, 79, 84, 71],
        [299, 137, 116, 101],
        [449, 134, 113, 99],
        [608, 98, 81, 70],
        [729, 54, 48, 34],
        [812, 38, 37, 12],
      ],
      eye: [103, 33, 22],
      base: ["#ae8260", "#ffd9a3", "#fff6dc", "#fff1cb", "#e2c2a3"],
      fin: ["#e68e58", "#ffe2aa", "#fff7ea"],
      tail: [144, 896, 784],
      dorsal: [
        [267, 123],
        [409, 112],
        [686, 55],
        [687, 82],
        [438, 172],
        [356, 220],
      ],
      anal: [
        [529, -93],
        [618, -66],
        [672, -49],
        [742, -85],
        [695, -126],
        [634, -143],
      ],
    },
    discus: {
      body: [
        [0, 12, 11, 6],
        [11, 22, 23, 14],
        [24, 38, 52, 23],
        [67, 126, 125, 49],
        [187, 233, 236, 99],
        [337, 278, 287, 118],
        [480, 270, 266, 106],
        [638, 179, 180, 71],
        [736, 84, 74, 30],
        [787, 62, 57, 14],
      ],
      eye: [116, 42, 37],
      base: ["#93241b", "#eb5325", "#ff9636", "#f15b22", "#972524"],
      fin: ["#af251e", "#ef6734", "#9ffff1"],
      tail: [148, 1000, 756],
      dorsal: [
        [75, 125],
        [331, 225],
        [732, 67],
        [835, 174],
        [593, 307],
        [381, 344],
      ],
      anal: [
        [170, -206],
        [346, -249],
        [721, -72],
        [829, -145],
        [595, -328],
        [403, -349],
      ],
    },
    betta: {
      body: [
        [0, 10, 7, 5],
        [13, 18, 21, 18],
        [60, 54, 63, 35],
        [155, 86, 104, 63],
        [257, 97, 93, 63],
        [426, 77, 69, 44],
        [543, 51, 47, 29],
        [595, 38, 40, 11],
      ],
      eye: [78, 13, 27],
      stroke: 4.6,
      veil: 1,
      base: ["#071736", "#121f73", "#084ea7", "#13478e", "#882d5c"],
      fin: ["#0c1f74", "#cd173e", "#fc6983"],
      tail: [298, 985, 569],
      dorsal: [
        [196, 80],
        [344, 70],
        [518, 38],
        [724, 221],
        [513, 318],
        [339, 171],
      ],
      anal: [
        [147, -79],
        [369, -58],
        [551, -31],
        [736, -273],
        [409, -292],
        [209, -157],
      ],
    },
    guppy: {
      body: [
        [0, 7, 7, 4],
        [24, 29, 31, 18],
        [86, 55, 62, 37],
        [203, 74, 97, 54],
        [292, 79, 78, 51],
        [454, 56, 45, 31],
        [570, 35, 31, 19],
        [626, 32, 28, 10],
      ],
      eye: [77, 12, 26],
      stroke: 10.2,
      veil: 0.47,
      base: ["#253645", "#306980", "#36b8ce", "#efe0b0", "#d99a42"],
      fin: ["#dd4028", "#ffab25", "#e23b18"],
      tail: [204, 996, 609],
      dorsal: [
        [232, 65],
        [353, 56],
        [498, 43],
        [630, 106],
        [512, 232],
        [369, 173],
      ],
      anal: [
        [278, -70],
        [346, -54],
        [418, -41],
        [489, -73],
        [421, -95],
        [345, -129],
      ],
    },
    goldfish: {
      body: [
        [0, 8, 9, 5],
        [14, 24, 27, 19],
        [56, 57, 86, 48],
        [122, 112, 148, 85],
        [191, 182, 193, 132],
        [276, 214, 204, 147],
        [389, 183, 162, 116],
        [492, 109, 83, 64],
        [563, 66, 40, 38],
        [604, 47, 35, 16],
      ],
      eye: [100, 14, 33],
      stroke: 4.1,
      veil: 0.79,
      base: ["#9d2f0e", "#fe6809", "#ff9721", "#ffbe5a", "#fff1c6"],
      fin: ["#e43608", "#ff7925", "#fff2cc"],
      tail: [211, 996, 571],
      dorsal: [
        [166, 138],
        [305, 173],
        [470, 86],
        [559, 134],
        [376, 197],
        [287, 334],
      ],
      anal: [
        [372, -146],
        [448, -110],
        [516, -59],
        [581, -107],
        [534, -157],
        [477, -163],
      ],
    },
    butterfly: {
      body: [
        [0, 7, 7, 4],
        [19, 14, 13, 12],
        [95, 18, 29, 18],
        [161, 42, 83, 36],
        [254, 152, 195, 63],
        [370, 256, 243, 78],
        [509, 291, 248, 83],
        [653, 258, 209, 66],
        [748, 174, 143, 42],
        [813, 64, 52, 23],
        [848, 46, 41, 11],
      ],
      eye: [231, 39, 29],
      stroke: 5.35,
      snout: 94,
      base: ["#887253", "#f2e1b4", "#fcf9ec", "#e8f3ec", "#b8ced1"],
      fin: ["#cf5e13", "#ffbd55", "#fff3cd"],
      tail: [116, 999, 822],
      dorsal: [
        [290, 168],
        [578, 201],
        [804, 63],
        [858, 207],
        [746, 329],
        [461, 310],
      ],
      anal: [
        [262, -171],
        [552, -196],
        [797, -62],
        [870, -186],
        [708, -270],
        [375, -269],
      ],
    },
    moorish: {
      body: [
        [0, 11, 10, 4],
        [22, 19, 21, 14],
        [67, 24, 41, 24],
        [121, 69, 103, 44],
        [196, 168, 174, 57],
        [324, 223, 252, 82],
        [469, 198, 225, 72],
        [638, 134, 128, 48],
        [761, 48, 55, 24],
        [799, 42, 40, 11],
      ],
      eye: [186, 73, 29],
      stroke: 5.55,
      snout: 54,
      veil: 0.28,
      base: ["#2c3947", "#fef1da", "#fffdf0", "#f6e59d", "#cfac70"],
      fin: ["#212433", "#ffd836", "#fffed5"],
      tail: [183, 907, 768],
      dorsal: [
        [206, 134],
        [331, 162],
        [725, 60],
        [752, 103],
        [459, 228],
        [302, 367],
      ],
      anal: [
        [213, -154],
        [396, -180],
        [721, -64],
        [755, -104],
        [521, -179],
        [362, -297],
      ],
    },
    mandarin: {
      body: [
        [0, 12, 10, 5],
        [14, 24, 22, 14],
        [54, 52, 57, 45],
        [122, 94, 81, 75],
        [210, 111, 111, 97],
        [320, 93, 100, 75],
        [527, 78, 69, 56],
        [690, 47, 42, 31],
        [778, 31, 34, 13],
      ],
      eye: [104, 53, 37],
      stroke: 6.7,
      base: ["#083b4e", "#0b6960", "#19b5a6", "#28cbbe", "#7ea996"],
      fin: ["#0a555c", "#1dadad", "#f28e2b"],
      tail: [122, 991, 746],
      dorsal: [
        [376, 76],
        [543, 48],
        [684, 40],
        [709, 85],
        [582, 180],
        [436, 164],
      ],
      anal: [
        [381, -81],
        [542, -46],
        [703, -40],
        [738, -104],
        [587, -131],
        [462, -109],
      ],
    },
  };
  const paints = new Map();
  function paint(key, w, h, fn, read = false) {
    if (paints.has(key)) return paints.get(key);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fn(c.getContext("2d", { willReadFrequently: read }));
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    paints.set(key, map);
    return map;
  }
  // Digital marbling for the veil, the guppy's leopard spots and the
  // mandarinfish's irregular, blue-rimmed islands of orange pigment.
  function island(c, x, y, w, h, t, swatches) {
    c.save();
    c.translate(x, y);
    c.rotate(t);
    for (const [fraction, colour] of swatches) {
      c.beginPath();
      for (let i = 0; i < 36; i++) {
        const a = (i * PI) / 18,
          r = fraction * (1 + 0.136 * sin(3 * a + x) + 0.073 * cos(5 * a + y));
        c.lineTo(w * cos(a) * r, h * sin(a) * r);
      }
      c.fillStyle = colour;
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  function pigment(k, c, shape, rand) {
    const mark = (x, y, r, ink) => {
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fillStyle = ink;
      c.fill();
    };
    const leopard = [
      [1, "#ffd25c"],
      [0.77, "#12142e"],
      [0.31, "#365085"],
    ];
    if (k === "banggai") {
      for (const [path, w] of [
        ["M134 137 Q81 50 118 0 T111 -131", 54],
        ["M215 224 C261 133 225 67 249 0 S277 -119 250 -175", 62],
        ["M365 202 Q422 73 391 0 T411 -200", 70],
        ["M600 87 Q564 0 601 -72", 16],
      ]) {
        shape(path, "#f9fdfe", w + 11);
        shape(path, "#10121e", w);
        shape(path, "#1b222d", w * 0.54);
      }
      for (let i = 0; i < 42; i++) {
        const x = 45 + rand() * 565,
          y = (rand() - 0.5) * 270,
          r = 3 + rand() * 7;
        if (
          [
            [111, 39],
            [249, 42],
            [391, 53],
          ].some(([a, b]) => Math.abs(x - a) < b)
        )
          continue;
        mark(x, y, r + 3, "#758896aa");
        mark(x, y, r + 1, "#ffffff");
      }
      for (let i = 0; i < 10; i++) {
        mark(367 + rand() * 55, rand() * 242 - 119, 3 + rand() * 2.4, "#fffce9");
      }
      shape("M22 -17 Q61 -47 94 -21", "#a98064", 9);
    }
    if (k === "rainbow") {
      const wash = c.createLinearGradient(330, 0, 527, 56);
      for (const [p, col] of [
        [0, "#60c3ca00"],
        [0.32, "#a6c48366"],
        [0.65, "#f8ac18ee"],
        [0.87, "#ff950e"],
        [1, "#ff7c09"],
      ])
        wash.addColorStop(p, col);
      c.fillStyle = wash;
      c.fillRect(0, -240, 850, 480);
      for (let i = -9; i <= 9; i++) {
        const path =
          "M157 " +
          (15 + 14 * i) +
          " Q382 " +
          (22 + 25 * i) +
          " 540 " +
          (8 + 19 * i) +
          " T823 " +
          (6 + 6 * i);
        shape(path, i % 2 ? "#12306864" : "#f6d58380", 3 + rand() * 4);
      }
      for (let i = 0; i < 4; i++) {
        shape(
          "M" + (310 + i * 43) + " " + (64 + rand() * 47) + " q16 -70 -4 -173",
          "#00246e69",
          11 + rand() * 12,
        );
      }
      shape("M-3 -11 Q80 12 158 17 T294 12", "#16274c", 9);
      shape("M51 88 Q119 96 191 123 T385 194", "#ffbb27", 11);
      for (let i = 0; i < 126; i++) {
        const x = 25 + rand() * 735,
          y = rand() * 245 - 105;
        mark(x, y, 1 + rand() * 3, x < 413 ? "#6bfffec2" : "#ffef88ce");
      }
    }
    if (k === "cory") {
      shape("M83 74 Q181 32 118 -99 L177 -85 Q262 38 164 127Z", "#201f26");
      shape("M110 108 Q225 63 143 -92", "#131721", 36);
      shape("M240 198 Q340 55 425 174 L425 218Z", "#1a1c22");
      island(c, 689, -5, 81, 84, 0.12, [
        [1, "#7d6553"],
        [0.95, "#22232a"],
        [0.7, "#161c24"],
      ]);
      for (let i = 0; i < 21; i++) {
        const x = 246 + 18 * i;
        shape("M" + x + " 154 l-28 -129 l39 -116", "#64473348", 2);
        shape("M" + (x + 3) + " 154 l-28 -129 l39 -116", "#fff5cd62", 2);
      }
      shape("M-2 -48 Q30 -64 67 -51", "#512a1a", 5);
      shape("M7 -42 Q19 -48 35 -44", "#fff9bc", 4);
    }
    if (k === "emperor") {
      for (let i = -7; i < 9; i++) {
        const y = i * 31;
        const path =
          "M190 " +
          (y * 0.95 - 30) +
          " Q482 " +
          (y * 1.34 + 64) +
          " 706 " +
          (0.71 * y + 37) +
          " L868 " +
          y * 0.52;
        shape(path, "#061453", 27);
        shape(path, "#ffd627", 17);
        shape(path, "#fff280", 7);
      }
      shape("M-1 -77 Q183 -191 248 -225 Q148 16 289 206 L208 268 L0 103Z", "#dce4d3");
      const mask = "M7 33 Q134 38 239 206 L315 231 Q168 -28 47 -13Z";
      shape(mask, "#00c3f4", 19);
      shape(mask, "#081632");
      const bib = "M275 163 C140 -23 171 -106 261 -228 Q296 -184 340 -192 Q259 -33 337 37Z";
      shape(bib, "#3bddfc", 14);
      shape(bib, "#0a162a");
      shape("M48 -31 Q148 -54 190 -17 L219 -194 Q167 -204 48 -31Z", "#98bad1");
      shape("M82 -41 Q151 -52 190 -6", "#f9f1d2", 12);
      shape("M101 -121 Q161 -106 224 -191", "#ffdd40", 11);
      for (let i = 0; i < 66; i++) mark(188 + rand() * 93, -74 + rand() * 104, 2, "#72c4f3bc");
    }
    if (k === "lionfish") {
      for (let i = 0; i < 13; i++) {
        const x = [23, 67, 112, 177, 224, 302, 399, 472, 571, 641, 704, 768, 803][i];
        const w = [8, 18, 23, 28, 15, 48, 46, 23, 45, 20, 18, 17, 12][i];
        const slant = x < 250 ? 0.64 : 0.35 * cos(i * 1.5);
        for (const [shift, weight] of [
          [0, w],
          [-w * 0.84 - 4, 3.1],
          [w * 0.6 + 5, 6.3],
        ]) {
          c.save();
          c.transform(1, 0, slant, 1, x + shift, 0);
          const d = "M-12 200 Q4 128 0 70 T5 -38 Q19 -93 -17 -208";
          shape(d, "#4e1c1c", weight + 3);
          shape(d, "#873225", weight);
          shape(d, "#b446279a", weight * 0.38);
          c.restore();
        }
      }
      for (let i = 0; i < 132; i++)
        mark(rand() * 736, (rand() - 0.5) * 258, rand() * 2 + 0.4, i % 2 ? "#4b131381" : "#fff1bc99");
      shape("M-3 0 Q65 0 121 -65 L83 -56 L-1 -4Z", "#682420");
    }
    if (k === "regal") {
      shape("M0 116 Q126 19 278 247 L248 139 Q155 -35 21 2Z", "#213372");
      shape("M51 70 Q117 9 258 179", "#98eaff", 11);
      for (let i = 0; i < 8; i++) {
        const x = 209 + 86 * i;
        c.save();
        c.transform(1, 0, 0.18 - 0.053 * i, 1, x, 0);
        const d = "M27 308 C-33 177 37 55 -5 -41 S-28 -191 9 -310";
        shape(d, "#da5210", 60);
        shape(d, "#0a194e", 48);
        shape(d, "#145fcf", 37);
        shape(d, "#78e6ff", 26);
        shape(d, "#fffbed", 17);
        c.restore();
      }
      shape("M0 -6 Q104 -15 190 124 Q155 38 219 -7 Q154 -85 209 -273 L0 -211Z", "#f69c21");
      shape("M-6 -12 Q129 -15 178 107", "#174d9a", 11);
      shape("M-6 -6 Q129 -9 178 107", "#83f9ff", 4);
      shape("M728 20 L847 77 L847 -52 L727 -24Z", "#ffb71f");
      for (let i = 0; i < 90; i++) mark(687 + rand() * 115, rand() * 220 - 110, rand() * 3 + 1, "#b1fff9");
    }
    if (k === "zebra") {
      for (let i = -2; i <= 2; i++) {
        const d =
          "M" +
          (103 + 14 * Math.abs(i)) +
          " " +
          (i * 27 + 8) +
          " Q327 " +
          (i * 51 + 6) +
          " 541 " +
          (i * 29 + 5) +
          " T817 " +
          (i * 18 + 2);
        shape(d, "#fffad1", 27);
        shape(d, "#131b38", 19);
        shape(d, "#1b3773", 13);
        shape(d, "#5c96e484", 6);
      }
      shape("M87 24 Q145 3 233 13", "#182335", 17);
      for (let i = 0; i < 35; i++) mark(40 + rand() * 160, rand() * 95 - 50, 2.6, "#dffcffcc");
    }
    if (k === "ram") {
      const wash = c.createRadialGradient(116, 22, 53, 123, 27, 313);
      wash.addColorStop(0, "#ff9d1a");
      wash.addColorStop(0.65, "#ffce18d4");
      wash.addColorStop(1, "#fdbe2400");
      c.fillStyle = wash;
      c.fillRect(-10, -207, 465, 452);
      for (let i = 0; i < 6; i++)
        shape("M" + (262 + i * 84) + " 229 q-53 -170 14 -362", "#122e4360", 24 + i * 1.5);
      shape("M168 171 Q153 91 124 38 T68 -128", "#161626", 34);
      island(c, 388, 42, 54, 72, -0.13, [
        [1, "#115c65"],
        [0.94, "#101625"],
      ]);
      const blush = c.createRadialGradient(246, -119, 1, 246, -119, 153);
      blush.addColorStop(0, "#fb4b29");
      blush.addColorStop(1, "#ff5a2900");
      c.fillStyle = blush;
      c.fillRect(80, -252, 339, 252);
      for (let j = -7; j <= 7; j++)
        for (let i = 0; i < 27; i++) {
          const x = 62 + 27 * i + rand() * 12,
            y = j * 23 + sin(i * 0.5) * 11 + rand() * 6;
          if ((x < 284 && y > 0) || Math.hypot(x - 378, y - 38) < 64 || rand() < 0.2) continue;
          island(c, x, y, 4 + rand() * 8, 3 + rand() * 4, -0.18, [
            [1, "#087aa4"],
            [0.84, "#38e9fc"],
            [0.4, "#d8ffff"],
          ]);
        }
    }
    if (k === "arowana") {
      for (let band = 0; band < 5; band++) {
        const y = 86 - band * 38;
        shape("M145 " + y + " q265 27 682 " + -y * 0.51, "#aa4a1639", 14);
      }
      shape("M0 32 Q21 16 92 -13 Q121 -18 159 20 L124 -24 L24 -86Z", "#ffe286");
      shape("M0 32 Q64 -8 109 -21", "#471914", 5);
      shape("M6 33 Q77 -8 102 -10", "#ffeeae", 3);
      shape("M69 -30 Q178 -85 173 32", "#ba5028", 7);
      shape("M84 -31 Q175 -78 174 24", "#fff3ae", 3);
    }
    if (k === "betta") {
      shape("M-15 10 Q111 -96 191 -48 Q307 -28 416 -74 L288 -168 L-8 -76Z", "#b31341");
      for (let i = 0; i < 245; i++) {
        const x = 54 + rand() * 521,
          y = rand() * 169 - 81;
        c.beginPath();
        c.ellipse(x, y, rand() * 6 + 2, 1 + rand() * 3, 0.25 * sin(i), 0, PI * 2);
        c.fillStyle = i % 4 ? "#40eeff92" : "#0511429c";
        c.fill();
      }
      for (let i = 0; i < 5; i++)
        shape("M66 " + (-13 - 7 * i) + " Q107 " + (-42 - 9 * i) + " 176 " + (-15 - 6 * i), "#13b5e9a6", 3);
    }
    if (k === "guppy") {
      for (const [x, y, w, h] of [
        [179, 47, 46, 24],
        [243, -21, 42, 38],
        [394, 37, 78, 21],
        [525, 11, 44, 38],
      ]) {
        island(c, x, y, w, h, 0.1, [
          [1, "#ffe762"],
          [0.86, "#fc591f"],
        ]);
      }
      for (let j = 0; j < 31; j++) {
        const x = 241 + rand() * 376,
          y = (rand() - 0.5) * 96,
          r = 5 + rand() * 12;
        island(c, x, y, r, r * 0.77, rand() * 3, leopard);
      }
      mark(172, -6, 19, "#1a1732");
      mark(168, 1, 7, "#3360b5");
    }
    if (k === "goldfish") {
      shape(
        "M1 -30 Q120 -116 155 -110 C253 -81 225 -194 350 -137 Q459 -52 560 -44 L600 -214 H-12Z",
        "#fff4d2c0",
      );
      for (let i = 0; i < 57; i++) {
        const x = 64 + rand() * 463,
          y = rand() * 259 - 103;
        mark(x, y, rand() * 10 + 1, i % 3 ? "#ffed9a67" : "#ab241345");
      }
    }
    if (k === "butterfly") {
      for (const [x, w, lean] of [
        [223, 40, 0.22],
        [397, 73, 0.12],
        [590, 81, -0.01],
        [749, 79, -0.21],
      ]) {
        const d =
          "M" + (x + lean * 280) + " 320 Q" + (x - 21) + " 88 " + x + " 0 T" + (x - lean * 200) + " -304";
        shape(d, "#572a21", w + 12);
        shape(d, "#fca521", w + 7);
        shape(d, "#e86413", w);
        shape(d, "#ff9827", w * 0.67);
      }
      mark(677, 162, 53, "#fff9cf");
      mark(677, 162, 41, "#151422");
      mark(688, 175, 13, "#34303c");
      shape("M819 123 Q778 32 802 -102", "#231c23", 18);
    }
    if (k === "moorish") {
      shape("M-12 50 L74 97 Q55 22 89 -57 L0 -57Z", "#12202a");
      shape("M127 196 Q247 149 125 -129 L247 -246 Q331 -40 227 245Z", "#131a29");
      shape("M272 237 Q385 83 294 -243 L555 -199 Q525 122 404 290Z", "#ffda23");
      shape("M464 267 Q592 32 434 -254 L649 -165 Q750 46 599 202Z", "#111727");
      shape("M719 106 L761 -114", "#ffc512", 27);
      island(c, 95, -8, 29, 18, -0.2, [
        [1, "#e39923"],
        [0.84, "#ffcc29"],
      ]);
    }
    if (k === "mandarin") {
      const ring = [
        [1, "#061c57"],
        [0.86, "#21bfff"],
        [0.7, "#0e3875"],
        [0.6, "#fc7c15"],
        [0.3, "#ffb916"],
      ];
      for (let i = 0; i < 10; i++) {
        const x = 165 + i * 62,
          y = i % 2 ? -51 : 34;
        island(c, x, y, 50 + rand() * 36, 27 + rand() * 35, 0.57 * sin(i * 0.52), ring);
      }
      for (const path of [
        "M65 -8 C193 33 173 -112 280 -45 S385 74 482 7 S624 14 758 -13",
        "M35 7 Q56 49 166 33 T269 129",
        "M20 -8 Q91 -37 121 -114",
      ]) {
        for (const [w, col] of [
          [38, "#082452"],
          [31, "#31bcff"],
          [23, "#0f4e90"],
          [14, "#ff8112"],
        ])
          shape(path, col, w);
      }
      for (let i = 0; i < 36; i++) mark(rand() * 710, rand() * 173 - 82, 1 + rand() * 3, "#91feec");
    }
  }
  // Trim unused rows above and below narrow species without reducing texel density.
  function skinHeight(p) {
    if (!p.stroke) return 600;
    const reach = Math.max(...p.body.flatMap((row) => [row[1], row[2]]));
    return Math.ceil((reach * 1.024 + 58) / 8) * 16;
  }
  function skin(k, p, variant) {
    const width = p.stroke ? 1024 : 800;
    const scale = width / 1000,
      mid = skinHeight(p) / 2;
    return paint(
      k + variant,
      width,
      mid * 2,
      (c) => {
        let seed = 109 + variant * 931;
        const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
        c.setTransform(scale, 0, 0, -scale, 0, mid);
        function shape(d, col, w) {
          const path = new Path2D(d);
          if (w) {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.stroke(path);
          } else {
            c.fillStyle = col;
            c.fill(path);
          }
        }
        const h = Math.max(...p.body.map((r) => r[1]));
        const fade = c.createLinearGradient(0, h, 0, -h);
        p.base.forEach((color, i) => fade.addColorStop(i / 4, color));
        c.fillStyle = fade;
        c.fillRect(0, -375, 1000, 750);
        if (p.stroke) pigment(k, c, shape, rand);
        if (k === "tetra") {
          shape("M218 -19 Q390 -15 442 -12 T867 27 L874 -112 Q441 -157 338 -78Z", "#f1212e");
          shape("M95 11 Q398 53 724 14 L685 -8 Q350 4 106 -15Z", "#143558");
          shape("M88 25 Q413 66 732 20 Q415 37 100 -4Z", "#00cfff");
          shape("M99 20 Q358 64 702 21", "#92ffff", 11);
          shape("M177 -8 Q311 6 507 4", "#96f9ff", 5);
        }
        if (k === "angel") {
          for (const [x, w, s] of [
            [122, 53, 81],
            [295, 75, 7],
            [477, 83, -28],
            [716, 48, -24],
          ]) {
            c.save();
            c.transform(1, 0, s / 250, 1, x, 0);
            shape(
              "M-" +
                w +
                " 301 Q-17 115 -" +
                w / 2 +
                " 4 T-11 -329 L" +
                w +
                " -327 Q" +
                w / 4 +
                " -84 " +
                w / 2 +
                " 52 T" +
                w +
                " 320Z",
              "#192333",
            );
            c.restore();
          }
          for (let i = 0; i < 44; i++) {
            const x = 140 + rand() * 410,
              y = 48 + rand() * 205;
            c.fillStyle = "#38414a77";
            c.beginPath();
            c.ellipse(x, y, rand() * 5 + 1, rand() * 10 + 1, 0, 0, 7);
            c.fill();
          }
        }
        if (k === "clown") {
          for (const d of [
            "M146 210 C286 136 124 7 248 -199 L303 -212 C186 -4 337 106 252 232Z",
            "M456 243 C462 88 319 108 376 42 C470 -24 427 -105 427 -200 L517 -199 Q476 54 571 201Z",
            "M688 154 Q760 36 700 -165 L745 -162 Q801 41 751 142Z",
          ]) {
            shape(d, "#4f2b2880", 40);
            shape(d, "#231b21", 28);
            shape(d, "#fffef0");
          }
        }
        if (k === "tang") {
          shape(
            "M97 98 Q310 319 739 89 L838 29 L749 -55 Q483 16 386 -151 Q453 79 233 30 Q179 86 97 98",
            "#11142d",
          );
          shape("M300 92 Q475 177 595 64 Q494 -5 300 92", "#2267d9");
          shape("M607 -8 L861 51 V-69Z", "#ffda28");
        }
        if (k === "discus") {
          for (let i = -15; i <= 15; i++) {
            const y = i * 21;
            c.beginPath();
            for (let x = 0; x < 850; x += 3) {
              const w =
                y +
                11 * sin(x * 0.044 + i * 0.6) +
                13 * sin(x * 0.021 + i * 0.23) +
                6 * cos(0.082 * x + y * 0.033);
              if (sin(x * 0.035 + i * 0.829) > 0.84) c.moveTo(x, w);
              else c.lineTo(x, w);
            }
            c.strokeStyle = "#5af4de";
            c.lineWidth = 5 + rand() * 6;
            c.stroke();
          }
          for (let i = 0; i < 7; i++)
            shape("M" + (132 + i * 93) + " 317 q-65 -197 -4 -632", "#67221944", i === 0 ? 46 : 20);
        }
        if (k === "koi") {
          for (let i = 0; i < 9; i++) {
            const cx = i < 4 ? [115, 293, 471, 666][i] : 174 + rand() * 547,
              cy = rand() * 112 - 33,
              r = i < 4 ? 55 + rand() * 39 : rand() * 28 + 8;
            c.beginPath();
            for (let a = 0; a < 2 * PI; a += 0.07) {
              const radius = r * (1 + 0.15 * sin(a * 4 + cx) + 0.071 * sin(a * 7) + rand() * 0.06);
              c.lineTo(cx + cos(a) * radius, cy + sin(a) * radius * 1.5);
            }
            c.fillStyle = i < 4 ? "#ec3d16" : i % 2 ? "#282d34" : "#f38a13";
            c.fill();
          }
        }
        // Diffuse pigment breaks up at the edge of each chromatophore field. Warp
        // the painted layer once so markings stay locked to moving scales.
        const raster = c.getImageData(0, 0, width, mid * 2);
        const data = raster.data,
          src = data.slice(),
          jitter = new Float32Array(width);
        for (let i = 0; i < width; i++) jitter[i] = sin(i * 0.081) + sin(i * 0.32) * 0.56;
        const softness = k === "clown" ? 1.15 : k === "koi" ? 2.6 : 1.8;
        for (let y = 51; y < mid * 2 - 50; y++) {
          const v = (mid - y) / (scale * h);
          if (Math.abs(v) > 1.08) continue;
          for (let x = 0; x < width * 0.86; x++) {
            const noise = rand() - 0.5;
            const dx = Math.round(softness * (jitter[y] + 0.48 * jitter[(x + y) % width] + noise));
            const dy = Math.round(0.97 * jitter[x] + noise);
            const a = 4 * (y * width + x);
            const b = 4 * ((y + dy) * width + Math.max(0, x + dx));
            const shade = 1 - 0.32 * pow(Math.max(0, v), 3) + 0.043 * noise + jitter[x] * 0.012;
            const fleck = (rand() - 0.41) * 12;
            for (let channel = 0; channel < 3; channel++) {
              const at = b + channel;
              const tone =
                0.52 * src[at] +
                0.12 * (src[at - 8] + src[at + 8] + src[at - width * 4] + src[at + width * 4]);
              data[a + channel] = shade * tone + fleck;
            }
          }
        }
        c.putImageData(raster, 0, 0);
        const bellyLight = c.createLinearGradient(0, h, 0, -h);
        bellyLight.addColorStop(0, "#0815294d");
        bellyLight.addColorStop(0.3, "#fed89704");
        bellyLight.addColorStop(0.58, "#06234e09");
        bellyLight.addColorStop(1, "#ffffd841");
        c.fillStyle = bellyLight;
        c.fillRect(0, -h, 860, 2 * h);
        c.save();
        c.globalCompositeOperation = "soft-light";
        for (let i = 0; i < 540; i++) {
          const x = rand() * 820,
            y = (rand() * 2 - 1) * h;
          c.beginPath();
          c.ellipse(x, y, 1 + rand() * 13, 1 + rand() * 7, 0.7 * sin(i), 0, PI * 2);
          c.fillStyle = i % 2 ? "#260f1f24" : "#e9faff23";
          c.fill();
        }
        c.restore();
        // A staggered mosaic follows the lateral line, compressing at the peduncle.
        // The unused alpha channel carries the inclination of individual scale facets.
        const step =
          k === "arowana"
            ? 47
            : k === "zebra"
              ? 12
              : k === "goldfish"
                ? 21
                : k === "koi"
                  ? 21
                  : k === "tetra"
                    ? 18
                    : k === "angel"
                      ? 16
                      : 13;
        const strength =
          k === "cory"
            ? 0.22
            : k === "banggai"
              ? 0.51
              : k === "lionfish"
                ? 0.43
                : k === "mandarin"
                  ? 0.24
                  : k === "tang" || k === "clown"
                    ? 0.58
                    : 1;
        const facets = [];
        for (let i = 0; i < (2 * h) / step + 2; i++)
          for (const sign of i ? [-1, 1] : [1]) {
            for (let x = 195 + step * (i % 2) * 0.5; x < 826; x += step) {
              const [, back, belly] = row(p.body, x);
              const scale = 0.46 + (0.54 * (back + belly)) / (2 * h);
              const y =
                (back - belly) * 0.4 +
                back * 0.07 +
                sign * i * step * scale * 0.66 +
                sin(x * 0.026 + i * 0.25) * 1.6;
              if (y > back + step || y < -belly - step) continue;
              const pearl = rand(),
                r = step * (0.59 + 0.07 * rand()),
                ry = r * scale;
              const coverage = strength * Math.min(1, (x - 178 + 0.14 * Math.abs(y)) / 75);
              c.beginPath();
              c.ellipse(x, y, r, ry, 0.04 * sin(x), -1.09, 1.09);
              c.globalAlpha = coverage * (0.06 + rand() * 0.15);
              c.strokeStyle = "#230c14";
              c.lineWidth = 1.2;
              c.stroke();
              c.beginPath();
              c.ellipse(x - 1.6, y, r * 0.98, ry * 0.96, 0, -0.88, 1.05);
              c.lineTo(x - 2, y);
              c.closePath();
              c.fillStyle = pearl > 0.57 ? "#9efff8" : "#2c102e";
              c.globalAlpha = coverage * rand() * 0.1;
              c.fill();
              if (k === "arowana") {
                c.beginPath();
                c.ellipse(x, y, r, ry, 0, -1.15, 1.15);
                c.globalAlpha = coverage * 0.75;
                c.strokeStyle = "#924e23";
                c.lineWidth = 4.6;
                c.stroke();
                c.strokeStyle = "#ffcf4e";
                c.lineWidth = 3.8;
                c.stroke();
                c.beginPath();
                c.ellipse(x - 2.4, y, r * 0.95, ry * 0.94, 0, -1.03, 1.13);
                c.strokeStyle = "#fff1a9";
                c.lineWidth = 1.7;
                c.stroke();
                const gild = c.createRadialGradient(x + 7, y - 5, 0, x, y, r);
                gild.addColorStop(0, "#663a235d");
                gild.addColorStop(0.59, "#ad572259");
                gild.addColorStop(0.95, "#ffc940b0");
                c.fillStyle = gild;
                c.fill();
                c.globalAlpha = 0.38 * coverage;
                c.strokeStyle = "#fce8a8";
                c.lineWidth = 0.95;
                for (let i = 0; i < 3; i++) {
                  c.beginPath();
                  c.ellipse(x, y, r - 5 - i * 1.7, ry * (0.78 - i * 0.048), 0, -0.8, 0.92);
                  c.stroke();
                }
              }
              facets.push([x, y, r, ry, pearl, coverage]);
              c.beginPath();
              c.ellipse(x - 2, y + 0.7, r * 0.91, ry * 0.89, 0, -0.24, 1.16);
              c.globalAlpha = coverage * (0.07 + 0.27 * pearl);
              c.strokeStyle = pearl > 0.76 ? "#b9fffe" : "#fff9db";
              c.lineWidth = 0.85 + 1.25 * rand();
              c.stroke();
              if (pearl > 0.84) {
                c.fillStyle = "#edfafa";
                c.fillRect(x + r * 0.53, y + ry * 0.38, 2, 1.65);
              }
            }
          }
        c.globalAlpha = 1;
        c.save();
        c.translate(p.snout || 0, 0);
        c.scale(1, h / 166);
        // Operculum, the recessed cleft and thin subopercular ridges.
        const lid = c.createRadialGradient(138, 1, 6, 137, -5, 87);
        lid.addColorStop(0, "#f7f7cc09");
        lid.addColorStop(0.72, "#cfefff28");
        lid.addColorStop(1, "#25091c30");
        shape("M140 75 Q227 30 174 -74 Q145 -109 75 -59 Q162 -42 140 75Z", lid);
        shape(
          "M146 86 Q214 30 196 -38 Q193 -70 165 -82 Q138 -97 79 -69 Q161 -101 183 -41 Q203 29 146 86",
          "#270f2481",
        );
        shape("M157 64 Q200 32 179 -40 Q163 -93 110 -78", "#fff4c866", 2.6);
        shape("M165 47 Q198 16 174 -26 Q169 -34 149 -44", "#270d233e", 3.8);
        shape("M172 36 C183 4 179 -17 150 -37", "#fff7ce68", 2);
        for (let i = 0; i < 140; i++) {
          const x = 31 + rand() * 147,
            y = rand() * 124 - 64;
          c.fillStyle = i % 3 ? "#37102429" : "#fff6bd4d";
          c.beginPath();
          c.ellipse(x, y, rand() * 2.2 + 0.45, rand() * 1.04 + 0.32, (y - 30) * 0.004, 0, PI * 2);
          c.fill();
        }
        shape("M82 -38 Q130 -66 160 -19 Q156 -74 82 -38", "#2411232a");
        shape("M99 -47 Q145 -63 159 -25", "#ffe3b086", 2);
        shape("M22 25 Q32 32 38 24", "#140c2180", 3.7);
        shape("M24 29 L34 31", "#ffe6b99e", 2.4);
        c.restore();
        const [ex, ey, er] = p.eye;
        const orbit = c.createRadialGradient(ex, ey, er * 0.74, ex, ey, er * 1.62);
        orbit.addColorStop(0, "#0d1023c4");
        orbit.addColorStop(0.56, "#2d0f2452");
        orbit.addColorStop(1, "#2c091200");
        c.fillStyle = orbit;
        c.fillRect(ex - 2 * er, ey - 2 * er, 4 * er, 4 * er);
        c.beginPath();
        c.arc(ex, ey, er * 1.09, 2.87, 5.94);
        c.strokeStyle = "#fff3c780";
        c.lineWidth = 2.3;
        c.stroke();
        if (k !== "arowana" && k !== "cory") {
          shape("M0 2 Q11 10 25 1 T52 -9 Q33 -15 4 -5Z", "#641a2140");
          shape("M0 -6 C11 -17 19 -11 43 -12 Q4 -23 0 -14Z", "#44152466");
          shape("M0 -4 C12 -1 19 -13 50 -10 Q38 -10 22 -6 Q10 3 0 2Z", "#240d1ce8");
          shape("M0 6 Q11 10 27 0", "#ffebc88a", 2.6);
          shape("M1 -8 Q13 -5 26 -12 T49 -13", "#ffe9cb8c", 3.1);
        }
        // The lateral line and opercular ridges break up the broad specular band.
        for (let x = 227 + (p.snout || 0); x < p.body[p.body.length - 1][0] - 28; x += 11) {
          const [, up, down] = row(p.body, x);
          const y = (up - down) * 0.43 + up * 0.194 + 2.7 * sin(x * 0.012);
          c.fillStyle = "#08141e6e";
          c.beginPath();
          c.ellipse(x, y, 1.62, 1.17, 0, 0, PI * 2);
          c.fill();
          c.fillStyle = "#fff7cd93";
          c.fillRect(x - 0.8, y + 1, 3.3, 1.4);
        }
        c.save();
        c.translate(p.snout || 0, 0);
        c.scale(1, h / 166);
        shape("M159 74 C214 57 220 -31 178 -81 Q218 -19 192 38 Q186 66 159 74", "#5f263255");
        for (let i = 0; i < 7; i++) {
          shape(
            "M" + (152 + i * 4) + " " + (-39 + i * 9) + " q7 23 -9 43",
            i % 2 ? "#e3f2ff4f" : "#180f2542",
            1.4,
          );
        }
        c.restore();
        if (k !== "cory" && k !== "arowana") {
          c.beginPath();
          c.ellipse(36, 13, 3.4, 1.7, -0.24, 0, PI * 2);
          c.fillStyle = "#1a1d22b0";
          c.fill();
          shape("M31 14 Q35 19 39 16", "#ffebcdb0", 1.6);
        }
        // Packing into the albedo avoids an additional sampler or texture allocation.
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        for (const [x, y, r, ry, glint, coverage] of facets) {
          c.beginPath();
          c.ellipse(x, y, r * 0.96, ry, 0, -1.06, 1.06);
          c.lineTo(x - 2, y);
          c.closePath();
          c.globalAlpha = coverage * (0.07 + 0.46 * glint);
          c.fill();
        }
      },
      true,
    );
  }
  function fins(k, p, tail) {
    const size = p.stroke ? 512 : 256;
    return paint(k + "rays" + tail, size, size, (c) => {
      c.scale(size / 256, size / 256);
      const [base, tip, edge] = tail && k === "tang" ? ["#ffd412", "#ffeb16", "#111635"] : p.fin;
      const g = c.createLinearGradient(0, 256, 0, 0);
      g.addColorStop(0, base);
      if (k === "betta") g.addColorStop(0.42, "#0b53d8");
      if (k === "goldfish") g.addColorStop(0.59, "#fa4311");
      g.addColorStop(0.74, tip);
      g.addColorStop(1, edge);
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      if (k === "angel" || k === "discus") {
        for (let i = 0; i < 16; i++) {
          c.strokeStyle = k === "angel" ? "#13223477" : "#86ffeab0";
          c.lineWidth = 6;
          c.beginPath();
          c.moveTo(0, i * 18);
          c.quadraticCurveTo(128, i * 18 - 35, 256, i * 18 + 12);
          c.stroke();
        }
      }
      if (k === "clown" || k === "tang") {
        c.strokeStyle = "#10121d";
        c.lineWidth = 16;
        c.strokeRect(3, 17, 250, 300);
      }
      if (k === "betta") {
        // Blue striations at uneven depths between the crimson leading spines.
        for (let i = 0; i < 76; i++) {
          const u = (256 * i) / 76,
            length = 46 + 66 * sin(i * 0.91) + 29 * sin(i * 2.5);
          c.strokeStyle = i % 3 ? "#1163d8a1" : "#55edffaa";
          c.lineWidth = 1.4 + 1.02 * cos(i);
          c.beginPath();
          c.moveTo(u, 256);
          c.bezierCurveTo(u + 5, 166, u - 6, 123, u, length + 61);
          c.stroke();
        }
        for (let i = 0; i < 8; i++) {
          c.beginPath();
          for (let x = 0; x <= 256; x++) c.lineTo(x, 8 + i * 1.8 + 4 * sin(x * 0.31) + 5 * sin(0.16 * x));
          c.strokeStyle = i % 3 ? "#8912336e" : "#ffb4ad61";
          c.lineWidth = 1.3;
          c.stroke();
        }
      }
      if (k === "guppy") {
        for (let j = 0; j < 8; j++)
          for (let i = 0; i < 10; i++) {
            const x = i * 27 + (j % 2) * 13 + 4 * sin(i * j),
              y = 14 + j * 32 + 8 * cos(i + 2 * j);
            island(c, x, y, 6 + 4 * sin(i * j), 11 + 4 * sin(i), 0.35 * sin(i + j), [
              [1, "#f0c53e"],
              [0.79, "#2c1833"],
              [0.39, "#253d5a"],
            ]);
          }
        c.fillStyle = "#0b354d";
        c.fillRect(0, 0, 256, 6);
      }
      if (k === "goldfish") {
        for (let i = 0; i < 25; i++) {
          const x = i * 11;
          c.beginPath();
          c.moveTo(x, 256);
          c.lineTo(x + 3, 186);
          c.quadraticCurveTo(x - 2, 127, x + 3, 88 + 58 * sin(i * 8));
          c.lineTo(x + 7, 256);
          c.fillStyle = "#d8361280";
          c.fill();
        }
      }
      if (k === "butterfly") {
        c.fillStyle = tail ? "#fff9dace" : "#fff3c687";
        c.fillRect(0, 15, 256, 221);
        for (const y of [7, 22, 192]) {
          c.strokeStyle = y === 7 ? "#b7501f" : "#f58218";
          c.lineWidth = y === 7 ? 4 : 12;
          c.beginPath();
          c.moveTo(0, y);
          c.quadraticCurveTo(127, y + 12, 256, y);
          c.stroke();
        }
      }
      if (k === "moorish") {
        if (tail) {
          c.fillStyle = "#101524";
          c.fillRect(0, 9, 256, 194);
          c.fillStyle = "#fff3d8";
          c.fillRect(0, 6, 256, 5);
        } else {
          c.fillStyle = "#0d1424";
          c.fillRect(119, 0, 81, 256);
          c.fillStyle = "#fff3df";
          c.fillRect(0, 0, 256, 9);
          c.fillStyle = "#fffbed";
          c.fillRect(0, 0, 49, 256);
          c.fillStyle = "#ffd021";
          c.fillRect(49, 28, 68, 207);
        }
      }
      if (k === "mandarin") {
        for (let i = 0; i < 7; i++) {
          c.beginPath();
          for (let x = 0; x < 260; x += 3) c.lineTo(x, 23 + i * 36 + 8 * sin(x * 0.063 + i));
          for (const [w, col] of [
            [22, "#061536"],
            [17, "#1c9cf5"],
            [9, "#da5616"],
          ]) {
            c.strokeStyle = col;
            c.lineWidth = w;
            c.stroke();
          }
        }
      }
      if (k === "regal" || k === "zebra" || k === "ram" || k === "lionfish") {
        if (k === "regal" && tail) {
          c.fillStyle = "#ffbe17";
          c.fillRect(0, 0, 256, 256);
        } else if ((k === "zebra" && tail) || (k === "regal" && !tail)) {
          const zebra = k === "zebra";
          if (zebra) {
            c.translate(0, 256);
            c.rotate(-PI / 2);
          }
          for (let i = 0; i < (zebra ? 5 : 7); i++) {
            c.beginPath();
            let y = (i + 0.6) * (zebra ? 50 : 36);
            c.moveTo(0, y);
            c.quadraticCurveTo(135, y - 12, 256, y + 5);
            c.strokeStyle = zebra ? "#122049" : "#0a1549";
            c.lineWidth = zebra ? 21 : 12;
            c.stroke();
            c.strokeStyle = zebra ? "#3371a5" : "#60e6ff";
            c.lineWidth = 6;
            c.stroke();
          }
          c.setTransform(size / 256, 0, 0, size / 256, 0, 0);
        } else if (k !== "zebra") {
          const ram = k === "ram";
          for (let j = 0; j < 9; j++)
            for (let i = 0; i < 12; i++) {
              let x = i * 23 + 10 * (j % 2),
                y = 18 + j * 29 + 7 * sin(i);
              island(
                c,
                x,
                y,
                3 + 1.9 * sin(i * 3.27),
                4 + 2.5 * sin(j * 2.26),
                0,
                ram
                  ? [
                      [1, "#1557a8"],
                      [0.82, "#97fffb"],
                    ]
                  : [
                      [1, "#fff3bf"],
                      [0.81, "#471b23"],
                    ],
              );
            }
          if (ram && !tail) {
            c.fillStyle = "#121828";
            c.fillRect(0, 0, 36, 256);
          }
        }
      }
      if (k === "arowana") {
        for (let i = 0; i < 23; i++) {
          c.beginPath();
          c.moveTo(12 * i, 256);
          c.lineTo(12 * i + 3, 14 + 27 * sin(i));
          c.lineTo(12 * i + 8, 256);
          c.fillStyle = "#98230693";
          c.fill();
        }
      }
      if (k === "banggai") {
        c.fillStyle = "#0a1423";
        c.fillRect(0, 0, 256, 256);
        for (let j = 0; j < 7; j++) {
          for (let i = 0; i < 7; i++) {
            const x = (i + 0.5) * 36,
              y = (j + 0.5) * 36 + 8 * cos(i * 1.8);
            if (tail && i > 1 && i < 5) continue;
            c.beginPath();
            c.ellipse(x, y, 10 + sin(j), 11 + cos(i), 0, 0, PI * 2);
            c.fillStyle = "#fffae9";
            c.fill();
          }
        }
        if (tail) {
          c.clearRect(98, 0, 60, 256);
          for (const x of [8, 68, 188, 248]) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 256);
            c.strokeStyle = "#b6bc9f";
            c.lineWidth = 2.2;
            c.stroke();
          }
        }
      }
      if (k === "rainbow" || k === "cory") {
        c.fillStyle = k === "rainbow" ? "#e04413" : "#ece9d4";
        c.fillRect(0, 3, 256, 11);
        if (k === "cory" && !tail) {
          c.fillStyle = "#171727";
          c.fillRect(0, 7, 167, 249);
          c.fillStyle = "#efefdf";
          c.fillRect(16, 7, 5, 249);
        }
      }
      if (k === "emperor") {
        if (tail) {
          c.fillStyle = "#ffcb18";
          c.fillRect(0, 0, 256, 256);
          c.fillStyle = "#fff897";
          c.fillRect(0, 0, 256, 10);
        } else {
          for (let i = 0; i < 7; i++) {
            c.lineWidth = 10;
            c.strokeStyle = i < 2 ? "#72faff" : "#ffe422";
            c.beginPath();
            c.moveTo(0, 29 + i * 37);
            c.quadraticCurveTo(130, 12 + i * 36, 256, 36 + i * 32);
            c.stroke();
          }
        }
      }
      // Ossified rays branch into softer filaments before the transparent hem.
      c.globalCompositeOperation = "destination-out";
      const film = c.createLinearGradient(0, 0, 0, 256);
      const opaque = k === "clown" || k === "tang" || p.stroke;
      film.addColorStop(0, "#00000076");
      film.addColorStop(0.17, opaque ? "#00000021" : "#00000091");
      film.addColorStop(0.55, opaque ? "#0000003f" : "#0000009c");
      film.addColorStop(1, "#00000008");
      c.fillStyle = film;
      c.fillRect(0, 0, 256, 256);
      c.globalCompositeOperation = "source-over";
      const count = k === "betta" ? 36 : k === "guppy" ? 24 : tail ? 17 : k === "angel" ? 23 : 16;
      for (let i = 0; i <= count; i++) {
        const x = (256 * i) / count,
          bend = 3 * sin(i * 5.78);
        c.beginPath();
        c.moveTo(x - 1.5, 256);
        c.quadraticCurveTo(x + bend - 1.2, 122, x - 1, 0);
        c.strokeStyle = "#29111f70";
        c.lineWidth = 1.6;
        c.stroke();
        c.beginPath();
        c.moveTo(x, 256);
        c.quadraticCurveTo(x + bend, 122, x, 0);
        c.strokeStyle = p.stroke ? "#ffedc681" : "#fff4cfb8";
        c.lineWidth = p.stroke ? 1.12 : 1.65;
        c.stroke();
        c.beginPath();
        c.moveTo(x + bend * 0.45, 122 + sin(i) * 18);
        c.quadraticCurveTo(x + 3, 64, x + 5.5, 0);
        c.strokeStyle = "#d5f6f881";
        c.lineWidth = p.stroke ? 0.78 : 1;
        c.stroke();
        if (p.stroke) {
          c.beginPath();
          c.moveTo(x, 83);
          c.quadraticCurveTo(x - 2, 41, x - 3.6, 3);
          c.strokeStyle = "#fcebd559";
          c.lineWidth = 0.67;
          c.stroke();
        }
      }
      c.fillStyle = "#fffbe176";
      c.fillRect(0, 0, 256, 1);
    });
  }
  function eye(k) {
    return paint("iris" + k, 128, 128, (c) => {
      const g = c.createRadialGradient(63, 64, 1, 64, 64, 64);
      const color =
        k === "banggai"
          ? "#daf5fe"
          : k === "cory"
            ? "#897d68"
            : k === "discus" || k === "angel" || k === "ram" || k === "arowana"
              ? "#ff5121"
              : k === "tetra"
                ? "#57e6ff"
                : k === "tang"
                  ? "#46678a"
                  : "#ffa244";
      for (const [v, col] of [
        [0, "#030416"],
        [0.54, "#030617"],
        [0.58, "#503424"],
        [0.71, color],
        [0.79, "#d6aa70"],
        [0.92, "#211413"],
        [1, "#171a24"],
      ])
        g.addColorStop(v, col);
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 88; i++) {
        const a = (i * 2 * PI) / 88,
          r = 38 + sin(342 * i) * 3;
        c.beginPath();
        c.moveTo(64 + r * cos(a), 64 + r * sin(a));
        c.lineTo(64 + 51 * cos(a), 64 + 51 * sin(a));
        c.strokeStyle = i % 2 ? "#43110e82" : "#fff4c478";
        c.lineWidth = 0.8 + sin(i) * 0.6;
        c.stroke();
      }
      const gloss = c.createLinearGradient(64, 13, 64, 96);
      gloss.addColorStop(0, "#bfd7ed47");
      gloss.addColorStop(0.57, "#90d5ec03");
      gloss.addColorStop(1, "#70caff16");
      c.beginPath();
      c.arc(64, 64, 56, 0, PI * 2);
      c.fillStyle = gloss;
      c.fill();
      for (const [x, y, r] of [
        [46, 41, 5],
        [60, 34, 3],
        [88, 79, 2],
      ]) {
        c.fillStyle = "#ecfbffd4";
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
    });
  }
  function row(stations, u) {
    let i = 0;
    while (i < stations.length - 2 && stations[i + 1][0] < u) i++;
    const a = stations[i],
      b = stations[i + 1],
      f = (u - a[0]) / (b[0] - a[0]),
      j = stations[Math.max(i - 1, 0)],
      n = stations[Math.min(i + 2, stations.length - 1)];
    return a.map(
      (v, l) =>
        v +
        (b[l] - v) * f * f * (3 - 2 * f) +
        f *
          (1 - f) *
          (b[0] - a[0]) *
          (((1 - f) * (b[l] - j[l])) / (b[0] - j[0]) - (f * (n[l] - a[l])) / (n[0] - a[0])),
    );
  }
  function batch() {
    const pos = [],
      uv = [],
      idx = [];
    return {
      grid(m, n, point) {
        const start = pos.length / 3;
        for (let i = 0; i <= m; i++)
          for (let j = 0; j <= n; j++) {
            const [u, y, z, s, t] = point(i / m, j / n);
            pos.push((500 - u) * 0.001, y * 0.001, z * 0.001);
            uv.push(s, t);
            const a = start + i * (n + 1) + j,
              b = a + n + 1;
            if (i < m && j < n) idx.push(a, a + 1, b, b, a + 1, b + 1);
          }
      },
      geometry() {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        return g;
      },
    };
  }
  // A ray swims with a travelling wave in the disc, independently of its whip tail.
  function makeRay(group, clock) {
    const disc = batch(),
      eyes = batch();
    // Measured along the spine, with continuous transitions from shoulder to tail.
    const guide = [
      [0, 1, 1, 2],
      [14, 9, 9, 55],
      [57, 21, 19, 117],
      [123, 54, 27, 186],
      [192, 64, 36, 244],
      [261, 61, 39, 283],
      [316, 49, 35, 296],
      [362, 42, 27, 277],
      [399, 36, 22, 228],
      [438, 27, 18, 146],
      [464, 21, 17, 76],
      [483, 19, 16, 32],
      [501, 17, 15, 22],
      [549, 16, 13, 17],
      [669, 12, 11, 11],
      [760, 9, 8, 8],
      [932, 4, 6, 5],
      [1000, 1, 1, 1],
    ];
    const profile = (s, t, dorsal) => {
      const u = s < 0.75 ? (496 * s) / 0.75 : 496 + 504 * (s - 0.75) * 4;
      const [, high, low, w] = row(guide, u);
      const up = sin(t * 2 * PI),
        z = cos(t * 2 * PI) * w;
      const d = Math.abs(z);
      const core = Math.exp(-pow(d / 92, 2)),
        wing = 0.5 - 0.5 * cos(PI * Math.min(1, d / 282));
      let y = up * (6 + core * ((up > 0 ? high : low) - 6)) + wing * (14 + 14 * sin(u * 0.013));
      y += pow(Math.max(0, (u - 450) / 550), 2) * 28;
      if (up > 0) {
        // Raised central keel, shallow breathing spiracles and a rolled leading edge.
        y +=
          up *
          (6 * Math.exp(-pow(d / 12, 2) - pow((u - 298) / 210, 2)) -
            10 * Math.exp(-pow((u - 164) / 18, 2) - pow((d - 56) / 17, 2)) +
            4 * Math.exp(-pow((w - d - 11) / 14, 2) - pow((u - 217) / 145, 2)));
      }
      if (up > 0) y += 12 * Math.exp(-pow((u - 121) / 39, 2) - pow((d - 57) / 21, 2)) * up;
      const v = (z + 306) / 1250;
      return [u, y, z, u / 1024, dorsal ? 1 - v : 0.5 - v];
    };
    // Keep dorsal and ventral UVs separate along the blade-thin trailing edge.
    disc.grid(64, 26, (s, t) => profile(s, t * 0.5, true));
    disc.grid(64, 26, (s, t) => profile(s, 0.5 + t * 0.5, false));
    // Ventrally mounted gills, spiracles and dorsal spots share one atlas.
    const map = paint("bluespot", 1024, 1024, (c) => {
      c.scale(1, 1024 / 1250);
      c.fillStyle = "#fcf4d9";
      c.fillRect(0, 0, 1024, 1250);
      const tone = c.createRadialGradient(164, 262, 20, 257, 306, 300);
      tone.addColorStop(0, "#ad965d");
      tone.addColorStop(0.55, "#a48453");
      tone.addColorStop(0.87, "#c5aa73");
      tone.addColorStop(1, "#ebc798");
      c.fillStyle = tone;
      c.fillRect(0, 0, 1024, 625);
      c.fillStyle = "#9e7b50";
      c.fillRect(475, 236, 548, 140);
      let seed = 97;
      const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 11066; i++) {
        c.fillStyle = i % 2 ? "#71483d4d" : "#fee89b4a";
        c.fillRect(rand() * 510, rand() * 615, 1 + 2 * rand(), 1 + rand() * 1.3);
      }
      for (const side of [-1, 1]) {
        c.save();
        c.translate(0, 306);
        c.scale(1, side);
        for (let i = 0; i < 8; i++) {
          c.beginPath();
          c.moveTo(424, 8 + i * 9);
          c.quadraticCurveTo(568, 10 + i * 0.6, 1000, 2);
          c.strokeStyle = i === 0 ? "#1562ce" : i === 1 ? "#2eeffc" : "#63412f45";
          c.lineWidth = i === 0 ? 7 : 3;
          c.stroke();
        }
        c.translate(0, 625 * side);
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.ellipse(157 + i * 15, 70 + sin(i * 0.8) * 6, 4, 19, -0.43, 0, 2 * PI);
          c.fillStyle = "#a6806b";
          c.fill();
        }
        c.restore();
      }
      // Cartilage radiates from the shoulders into the soft, flexible rim.
      for (const side of [-1, 1]) {
        c.save();
        c.translate(0, 306);
        c.scale(1, side);
        for (let i = 0; i < 124; i++) {
          const x = 43 + 3.42 * i,
            d = row(guide, x)[3],
            start = 123 + 1.85 * i;
          c.beginPath();
          c.moveTo(start, 53);
          c.quadraticCurveTo(x * 0.61 + start * 0.39, d * 0.69, x, d);
          c.lineWidth = i % 2 ? 1.69 : 1.4;
          c.strokeStyle = i % 2 ? "#6b432927" : "#ffe6a733";
          c.stroke();
        }
        c.beginPath();
        for (let x = 0; x < 458; x += 2) c.lineTo(x, row(guide, x)[3] - 3);
        c.strokeStyle = "#e9bf719e";
        c.lineWidth = 5;
        c.stroke();
        c.beginPath();
        c.moveTo(156, 32);
        c.bezierCurveTo(184, 76, 310, 23, 454, 5);
        c.strokeStyle = "#4c2b2663";
        c.lineWidth = 4.4;
        c.stroke();
        c.strokeStyle = "#ffe59350";
        c.lineWidth = 1.4;
        c.stroke();
        c.restore();
      }
      const spots = [];
      for (let i = 0; i < 510; i++) {
        const x = 22 + 429 * rand(),
          z = (rand() - 0.5) * 557,
          r = 3 + 13 * pow(rand(), 1.5);
        if (
          Math.abs(z) > row(guide, x)[3] - r - 10 ||
          Math.hypot(x - 139, Math.abs(z) - 53) < 46 ||
          spots.some(([a, b, m]) => (x - a) ** 2 + (z - b) ** 2 < (r + m + 10) ** 2)
        )
          continue;
        spots.push([x, z, r]);
        const dot = c.createRadialGradient(x - 1, 304 + z, 0, x, 306 + z, r);
        dot.addColorStop(0, "#39d7ff");
        dot.addColorStop(0.58, "#16c5fa");
        dot.addColorStop(0.81, "#0565ca");
        dot.addColorStop(0.93, "#235294");
        dot.addColorStop(1, "#28538e58");
        c.fillStyle = dot;
        c.beginPath();
        c.ellipse(x, 306 + z, r * 0.94, r, z * 0.002, 0, 2 * PI);
        c.fill();
      }
      for (let side of [-1, 1]) {
        c.save();
        c.translate(164, 306 + side * 56);
        for (let [r, col] of [
          [27, "#64472252"],
          [23, "#cfad75"],
          [19, "#5a3928"],
          [12, "#291c1b"],
        ]) {
          c.beginPath();
          c.ellipse(0, 0, r, r * 0.65, side * 0.36, 0, 2 * PI);
          c.fillStyle = col;
          c.fill();
        }
        c.restore();
      }
      c.beginPath();
      c.moveTo(102, 886);
      c.quadraticCurveTo(133, 931, 102, 976);
      c.strokeStyle = "#695041";
      c.lineWidth = 5;
      c.stroke();
    });
    for (let side of [-1, 1]) {
      eyes.grid(12, 12, (s, t) => {
        const a = s * 2 * PI,
          b = t * PI;
        const x = sin(b) * sin(a),
          y = sin(b) * cos(a),
          z = cos(b);
        return [
          117 + 17 * x,
          48 + 15 * y,
          side * 56 + 16 * z,
          0.5 - 0.47 * x,
          0.5 + 0.47 * (y * 0.63 - z * side * 0.77),
        ];
      });
    }
    const carapace = disc.geometry();
    const n = carapace.attributes.normal;
    const half = n.count / 2;
    for (let i = 0; i < half; i += 27) {
      for (const j of [0, 26]) {
        const a = i + j,
          b = i + half + 26 - j;
        const v = new T.Vector3()
          .fromBufferAttribute(n, a)
          .add(new T.Vector3().fromBufferAttribute(n, b))
          .normalize();
        n.setXYZ(a, v.x, v.y, v.z);
        n.setXYZ(b, v.x, v.y, v.z);
      }
    }
    for (const [geo, tex, gloss] of [
      [carapace, map, 0x26262e],
      [eyes.geometry(), eye("ray"), 0x4d6175],
    ]) {
      const m = new T.MeshPhongMaterial({ map: tex, specular: gloss, shininess: 52, side: T.DoubleSide });
      m.customProgramCacheKey = () => (tex === map ? "shoal-disc" : "shoal-disc-eye");
      m.onBeforeCompile = (sh) => {
        if (tex === map)
          sh.fragmentShader = sh.fragmentShader.replace(
            "#include <lights_fragment_end>",
            `
          #include <lights_fragment_end>
          float blueCell=smoothstep(.065,.32,diffuseColor.b-diffuseColor.r);
          float rimLight=1.-abs(dot(normal,normalize(vViewPosition)));
          totalEmissiveRadiance+=vec3(.0,.17,.35)*blueCell*(.56+rimLight);
          totalEmissiveRadiance+=vec3(.22,.32,.39)*rimLight*rimLight*.16;
        `,
          );
        sh.uniforms.swimPhase = clock;
        sh.vertexShader =
          "uniform vec2 swimPhase;\n" +
          sh.vertexShader
            .replace(
              "#include <beginnormal_vertex>",
              `
           #include <beginnormal_vertex>
           float span=abs(position.z);
           float wing=max(0.,span-.045);
           float phase=swimPhase.x+position.x*13.3-span*4.;
           float strength=.87+.52*swimPhase.y;
           float flap=wing*wing*strength*sin(phase);
           float angular=wing*wing*strength*cos(phase);
           float trail=max(0.,-position.x);
           float flick=swimPhase.x+position.x*9.4;
           objectNormal.x-=13.3*angular*objectNormal.y;
           objectNormal.z-=sign(position.z)*(2.*wing*strength*sin(phase)-4.*angular)*objectNormal.y;
           objectNormal=normalize(objectNormal);
         `,
            )
            .replace(
              "#include <begin_vertex>",
              `
           #include <begin_vertex>
           transformed.y+=flap+.016*sin(flick)*trail;
           transformed.z+=trail*trail*.32*cos(flick);
           transformed.z-=sign(position.z)*flap*flap*1.81;
         `,
            );
      };
      m.forceSinglePass = true;
      group.add(new T.Mesh(geo, m));
    }
    return group;
  }
  function make(kind, seed = 0) {
    const k = Object.hasOwn(species, kind) ? kind : "tetra",
      p = species[k],
      group = new T.Group();
    if (!Number.isFinite(+seed))
      seed = Array.from(String(seed)).reduce((n, c) => (31 * n + c.charCodeAt(0)) % 65536, 0);
    const clock = { value: new T.Vector2(0, 1) };
    group.userData.swim = {
      clock,
      phase: (Number(seed) * 5.3) % (PI * 2),
      rate:
        (p.stroke || (k === "tetra" ? 9 : k === "discus" ? 4 : k === "angel" ? 4.6 : 6)) *
        (1 + 0.063 * sin(seed * 6.62)),
    };
    function add(g, m, skinLayer = false) {
      const finLayer = m.transparent;
      m.customProgramCacheKey = () => (skinLayer ? "shoal-scales" : finLayer ? "shoal-fins" : "shoal-eye");
      m.onBeforeCompile = (shader) => {
        shader.uniforms.swimPhase = clock;
        shader.uniforms.veil = { value: finLayer ? p.veil || 0 : 0 };
        shader.uniforms.cleft = { value: 0.314 - (p.snout || 0) / 1000 };
        // The local slope rolls the normals with the spine as the tail beats.
        shader.vertexShader =
          "uniform vec2 swimPhase;uniform float veil,cleft;\n" +
          shader.vertexShader
            .replace(
              "void main() {",
              `
            void main() {
            float dist = max(0.,.43-position.x);
            float wave = swimPhase.x - dist * 5.1;
            float amplitude = .058+.064*swimPhase.y;
            float bend = sin(wave);
            float slope = amplitude*dist*(2.*bend-5.1*dist*cos(wave));
            vec2 swivel = normalize(vec2(1.,slope));
          `,
            )
            .replace(
              "#include <beginnormal_vertex>",
              `
            #include <beginnormal_vertex>
            objectNormal.xz = objectNormal.xz*swivel.x + vec2(objectNormal.z,-objectNormal.x)*swivel.y;
          `,
            )
            .replace(
              "#include <begin_vertex>",
              `
            #include <begin_vertex>
            transformed.z = position.z*swivel.x + bend*dist*dist*amplitude;
            transformed.x += position.z*swivel.y + .31*amplitude*dist*dist*dist*bend*bend;
            transformed.y += .007*sin(wave)*dist;
            float operculum = max(0.,1.-abs(position.x-cleft)*20.);
            transformed.z += .052*position.z*operculum*sin(swimPhase.x*2.);
            if(veil>.0){
              float drape=veil*uv.y*uv.y;
              float lag=swimPhase.x*2.-12.*dist+position.y*9.;
              transformed.z+=drape*(.047*sin(lag)+.015*sin(lag*2.+uv.x*13.));
              transformed.y+=drape*.016*cos(lag*.5);
              transformed.x+=drape*.013*sin(lag+uv.x*9.);
            }
            if(abs(position.z)>.125) {
              float fan = swimPhase.x*2. + sign(position.z)*.42 - 10.*dist;
              float tip = abs(position.z)-.125;
              transformed.z += sin(fan)*sign(position.z)*tip*.48;
              transformed.y += cos(fan)*tip*.26;
              transformed.x -= sin(fan)*tip*.22;
            }
          `,
            );
        if (finLayer) {
          shader.vertexShader =
            "varying float membrane;\n" +
            shader.vertexShader.replace(
              "#include <uv_vertex>",
              `#include <uv_vertex>
             membrane = 1.-smoothstep(.060,.19,abs(position.z))*.32;
            `,
            );
          shader.fragmentShader =
            "varying float membrane;\n" +
            shader.fragmentShader.replace(
              "#include <lights_fragment_end>",
              `#include <lights_fragment_end>
             float translucence=1.-abs(dot(normal,normalize(vViewPosition)));
             diffuseColor.a*=membrane;
             totalEmissiveRadiance+=diffuseColor.rgb*(.082+.17*translucence);
             totalEmissiveRadiance+=vec3(.039,.059,.075)*translucence*translucence*diffuseColor.a;
            `,
            );
        }
        if (!skinLayer && !finLayer) {
          // Bright sky reflected on the cornea stays fixed as the fish turns.
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <lights_fragment_end>",
            `
            #include <lights_fragment_end>
            vec3 ray=reflect(-normalize(vViewPosition),normal);
            float glint=clamp(dot(ray,vec3(-.44,.79,.421)),0.,1.);
            float glass=clamp(.82-abs(ray.y-.42)*3.1,0.,1.);
            totalEmissiveRadiance+=vec3(.65,.88,1.)*(pow(glint,54.)*.85+glass*glass*.078);
          `,
          );
        }
        if (skinLayer) {
          shader.uniforms.nanofilm = {
            value: p.film ?? (k === "betta" ? 1 : k === "mandarin" ? 0.68 : k === "guppy" ? 0.52 : 0),
          };
          shader.vertexShader =
            "varying vec3 scaleAxis;\n" +
            shader.vertexShader.replace(
              "#include <uv_vertex>",
              `#include <uv_vertex>
             scaleAxis=normalize(normalMatrix*vec3(swivel.x,0.,-swivel.y));
            `,
            );
          shader.fragmentShader =
            "varying vec3 scaleAxis;uniform float nanofilm;\n" +
            shader.fragmentShader
              .replace(
                "#include <normal_fragment_maps>",
                `
            #include <normal_fragment_maps>
            float facet = 1. - diffuseColor.a;
            diffuseColor.a = 1.;
            vec3 tangentAlong=normalize(scaleAxis-normal*dot(scaleAxis,normal)+vec3(0.,.0001,0.));
            vec3 upwards=cross(normal,tangentAlong);
            upwards*=sign(upwards.y);
            // Each overlapping scale has a slightly different reflective plane.
            normal=normalize(normal-tangentAlong*(facet*.34)+upwards*(facet*.33-.026));
            vec3 eyeVector = normalize(vViewPosition);
            float grazing = 1.-clamp(dot(normal,eyeVector),0.,1.);
            // An elongated reflection of the water's surface rolls across
            // each row of scales. Its orientation follows the swimming spine.
            vec3 reflection=reflect(-eyeVector,normal);
            float silver=max(0.,1.-abs(reflection.y-.71)*3.15);
            silver*=silver*(.38+.62*abs(dot(eyeVector,upwards)));
            vec3 prism=.55+.45*cos(vec3(0.,2.05,4.17)+grazing*6.4+facet*4.6+normal.y*2.);
            vec3 enamel=mix(vec3(.64,.85,1.),prism,.42+.23*nanofilm);
            totalEmissiveRadiance+=silver*enamel*(.051+facet*.31);
            diffuseColor.rgb*=1.+(.067+nanofilm*.16)*facet*(prism-.4);
            float rim=grazing*grazing;
            float glint=.5+.5*cos(9.*grazing+6.*facet);
            vec3 pearl=mix(vec3(.24,.76,1.),vec3(.99,.81,.49),glint);
            diffuseColor.rgb*=mix(vec3(1.),pearl*1.36,.27*facet);
            totalEmissiveRadiance+=pearl*(.045*rim+.051*facet*facet);
            totalEmissiveRadiance+=nanofilm*vec3(.014,.42,.71)*facet*facet*(1.-glint*.74);
            totalEmissiveRadiance+=vec3(.18,.55,.71)*rim*rim*.065;
          `,
              )
              .replace(
                "#include <lights_phong_fragment>",
                `
            #include <lights_phong_fragment>
            material.specularColor*=mix(vec3(.64,.72,.78),pearl*4.45,facet);
            material.specularShininess*=1.+facet*.68;
          `,
              );
        }
      };
      m.forceSinglePass = true;
      const mesh = new T.Mesh(g, m);
      group.add(mesh);
      return mesh;
    }
    if (k === "ray") {
      group.userData.eye = new T.Vector3(0.383, 0.048, 0);
      return makeRay(group, clock);
    }
    const b = batch(),
      end = p.body[p.body.length - 1][0];
    const [x, y, r] = p.eye;
    group.userData.eye = new T.Vector3((500 - x) / 1000, y / 1000, 0);
    const height = Math.max(...p.body.map((r) => r[1]));
    const bump = (d) => Math.exp(-d * d);
    const rings = 28;
    const uvScale = (p.stroke ? 1.024 : 0.8) / skinHeight(p);
    b.grid(60, rings, (s, t) => {
      const u = (s - (0.7 * sin(s * 2 * PI)) / (2 * PI)) * end,
        [, top, belly, w] = row(p.body, u),
        closed = s === 0 || s === 1 ? 0 : 1;
      const v = (top - belly + closed * (top + belly) * sin(2 * PI * t)) * 0.5;
      const orbit = Math.hypot(u - x, v - y) / r;
      const gill = u - (p.snout || 0) - 193 + 62 * pow(v / height, 2);
      // Recess the cornea, roll the bony ridge above the eye and raise the gill cover.
      const orbitalRim = r * (0.16 * bump((orbit - 1.07) / 0.29) - 0.075 * bump(orbit / 0.8));
      const cheeks = (8.6 * bump((gill + 19) / 24) - 3.8 * bump((gill - 5) / 13)) * bump(v / (height * 0.43));
      const lip = bump(u / 13) * bump((v + 2) / 4.5);
      const taper = 1 - 0.28 * bump(u / 6);
      const girth = w + orbitalRim + cheeks + 1.8 * bump((v + 11) / 5) * bump(u / 23);
      const z = closed * girth * cos(2 * PI * t);
      return [u + lip * 3.6 - 3 * bump((u - 4) / 4), v * taper, z, u / 1000, 0.5 + v * uvScale];
    });
    const shell = b.geometry();
    const normals = shell.getAttribute("normal");
    // Reconcile duplicate UV seam vertices for a continuous wet sheen.
    for (let i = 0; i < normals.count; i += rings + 1) {
      const n = new T.Vector3()
        .fromBufferAttribute(normals, i)
        .add(new T.Vector3().fromBufferAttribute(normals, i + rings))
        .normalize();
      for (const j of [i, i + rings]) normals.setXYZ(j, n.x, n.y, n.z);
    }
    add(
      shell,
      new T.MeshPhongMaterial({
        map: skin(k, p, k === "koi" ? Math.abs(Math.floor(seed * 1007)) % 5 : 0),
        color: new T.Color().setRGB(
          1 + 0.037 * sin(seed),
          0.97 + 0.06 * cos(seed * 3.8),
          0.97 + 0.053 * sin(seed * 9.2),
        ),
        specular: 0x3a444d,
        shininess: 38,
      }),
      true,
    );
    const [, back, belly, w] = row(p.body, x);
    const z = w * sqrt(1 - pow((2 * y - back + belly) / (back + belly), 2));
    for (const side of [-1, 1]) {
      const geo = new T.SphereGeometry(r / 1000, 16, 12);
      const { position: v, uv } = geo.attributes;
      for (let i = 0; i < v.count; i++) uv.setXY(i, 0.5 - (v.getX(i) * 500) / r, 0.5 + (v.getY(i) * 500) / r);
      geo.scale(1, 1, 0.49);
      geo.rotateY(side * (k === "clown" ? 0.39 : 0.27));
      geo.rotateX(-side * 0.13);
      geo.translate((500 - x) / 1000, y / 1000, (side * (z + r * 0.022)) / 1000);
      add(
        geo,
        new T.MeshPhongMaterial({
          map: eye(k),
          specular: 0x556373,
          shininess: 98,
          emissive: 0x070c13,
        }),
      );
    }
    const f = batch(),
      tail = batch();
    // A membrane lofted between two quadratic curves, with individual fluted fin rays.
    function vane(control, side = 1, round = 0.36, arc = 0) {
      const evalPoint = (a, b, c, t, l) =>
        (a[l] || 0) * (1 - t) ** 2 + 2 * (b[l] || 0) * t * (1 - t) + (c[l] || 0) * t * t;
      f.grid(control[0].length > 2 ? 24 : 36, 6, (s, t) => {
        const [a, b, c, d, e, g] = control;
        const ripple =
          k === "betta" && a.length === 2 ? sin(PI * s * 7) * 0.033 + cos(PI * s * 14) * 0.019 : 0;
        const waver = 1 + ripple * pow(t, 2) - 0.014 * pow(t, 3) * pow(sin(PI * 16 * s), 2);
        const blend = waver * t * (1 - round * (1 - sqrt(1 - pow(2 * s - 1, 10))));
        const at = (i) =>
          evalPoint(a, b, c, s, i) * (1 - blend) +
          evalPoint(g, e, d, s, i) * blend +
          (i === 0 ? (1 - 2 * s) * sin(PI * t) * arc : 0);
        return [
          at(0),
          at(1) * (a.length === 2 ? 0.82 + 0.18 * t : 1),
          side * (at(2) + sin(PI * t) * 12 + sin(PI * 16 * s) * t * 2.8),
          s,
          t,
        ];
      });
    }
    const rad =
      k === "rainbow" ||
      k === "emperor" ||
      k === "cory" ||
      k === "zebra" ||
      k === "ram" ||
      k === "arowana" ||
      k === "regal"
        ? 0.18
        : k === "banggai" || k === "angel" || k === "moorish"
          ? 0.015
          : k === "betta"
            ? 0.11
            : k === "guppy" || k === "goldfish" || k === "koi" || k === "tetra"
              ? 0.14
              : 0.62;
    const arc = k === "angel" ? -12 : k === "clown" ? 14 : 8;
    vane(p.dorsal, 1, rad, arc);
    vane(p.anal, 1, rad, arc);
    if (k === "banggai")
      vane(
        [
          [211, 116],
          [260, 137],
          [322, 147],
          [368, 197],
          [290, 222],
          [374, 337],
        ],
        1,
        0.03,
        -21,
      );
    if (k === "rainbow")
      vane(
        [
          [282, 129],
          [357, 148],
          [416, 174],
          [467, 198],
          [385, 252],
          [359, 248],
        ],
        1,
        0.12,
      );
    if (k === "cory")
      vane(
        [
          [596, 45],
          [656, 36],
          [717, 21],
          [721, 43],
          [704, 87],
          [639, 84],
        ],
        1,
        0.24,
      );
    if (k === "lionfish" || k === "arowana" || k === "ram" || k === "cory") {
      // Tapered, individually curved hard rays. The pectoral fan folds beyond the webbing.
      const blades = batch();
      function spine(root, mid, tip, w) {
        blades.grid(9, 4, (s, t) => {
          const at = (i) => root[i] * (1 - s) ** 2 + 2 * mid[i] * s * (1 - s) + tip[i] * s * s;
          const nx = at(0),
            ny = at(1),
            nz = at(2);
          const a = Math.atan2(
            (mid[1] - root[1]) * (1 - s) + (tip[1] - mid[1]) * s,
            (mid[0] - root[0]) * (1 - s) + (tip[0] - mid[0]) * s,
          );
          const half = w * (0.046 + 0.954 * pow(1 - s, 0.64)) * (2 * t - 1);
          return [nx + sin(a) * half, ny - cos(a) * half, nz + sin(t * PI) * w * (1 - s) * 0.46, t, s];
        });
      }
      if (k === "lionfish") {
        for (let i = 0; i < 13; i++) {
          const x = 163 + i * 31,
            y = row(p.body, x)[1] - 15;
          const h = (159 + 112 * sin((i + 1) * 0.248)) * (0.76 + 0.25 * cos(i * 0.32));
          spine(
            [x, y, 0],
            [x + 10 + i * 5, y + h * 0.75, sin(i) * 16],
            [x + 46 + i * 12, y + h, 18 * sin(i)],
            19 - i * 0.36,
          );
        }
        for (let side of [-1, 1]) {
          for (let i = 0; i < 13; i++) {
            const a = i / 12;
            const u = 654 + 77 * sin(PI * a) - 233 * a * a;
            spine(
              [203 + a * 41, -13 - 64 * a, side * 108],
              [411 - 151 * a, 16 - 321 * a, side * (243 + 99 * a)],
              [u, 124 - 485 * a, side * (214 + 144 * sin(PI * a))],
              23 - 5 * a,
            );
          }
          spine([144, 79, side * 66], [122, 150, side * 105], [181, 224, side * 80], 17);
          spine([58, -33, side * 48], [94, -130, side * 66], [149, -143, side * 75], 10);
        }
      } else if (k === "cory") {
        for (let side of [-1, 1]) {
          spine([22, -47, side * 15], [-33, -105, side * 62], [78, -117, side * 108], 5);
          spine([28, -48, side * 23], [25, -112, side * 49], [120, -141, side * 93], 4.4);
          spine([50, -53, side * 38], [77, -119, side * 71], [145, -119, side * 107], 4);
        }
      } else if (k === "ram") {
        for (let i = 0; i < 6; i++) {
          const x = 173 + i * 20;
          spine([x, row(p.body, x)[1] - 20, 0], [x + 14, 250, 0], [x + 48, 263 + 61 * sin(i * 0.64), 5], 12);
        }
      } else {
        for (let side of [-1, 1]) {
          spine([8, 28, side * 5], [-41, 22, side * 28], [-65, 52, side * 42], 4.5);
        }
      }
      const m = paint("spine-" + k, 64, 256, (c) => {
        const lion = k === "lionfish",
          ram = k === "ram";
        c.fillStyle = lion ? "#fff5df" : ram ? "#131733" : k === "cory" ? "#ebc7a1" : "#f8b245";
        c.fillRect(0, 0, 64, 256);
        if (lion)
          for (let i = 0; i < 7; i++) {
            c.fillStyle = "#892421";
            c.fillRect(0, 23 + 38 * i, 64, 14 + i);
            c.fillStyle = "#581817";
            c.fillRect(0, 17 + 38 * i, 64, 4);
          }
        let g = c.createLinearGradient(0, 0, 64, 0);
        for (let [stop, col] of [
          [0, "#25062180"],
          [0.33, "#fffee87f"],
          [0.69, "#00000100"],
          [1, "#2808146c"],
        ])
          g.addColorStop(stop, col);
        c.fillStyle = g;
        c.fillRect(0, 0, 64, 256);
      });
      add(
        blades.geometry(),
        new T.MeshPhongMaterial({
          map: m,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.96,
          depthWrite: true,
        }),
      );
    }
    if (k === "mandarin") {
      // The anterior spiny sail is distinct from the low soft dorsal.
      vane(
        [
          [162, 73],
          [256, 92],
          [354, 74],
          [346, 149],
          [290, 105],
          [280, 256],
        ],
        1,
        0.01,
        -12,
      );
    }
    if (k === "moorish") {
      // The extended third dorsal spine tapers into one white, floating pennant.
      const pennant = batch();
      pennant.grid(56, 4, (s, t) => {
        const u = 254 + 65 * s + 604 * s * s;
        const y = 167 + 1122 * s - 868 * s * s + 27 * sin(s * 8);
        const half = 31 * pow(1 - s, 3.7) + 2.2;
        const z = 41 * sin(PI * s * 1.4);
        const dx = 65 + 1208 * s,
          dy = 1122 - 1736 * s + 216 * cos(8 * s);
        const span = (half * (2 * t - 1)) / Math.hypot(dx, dy);
        return [u + dy * span, y - dx * span, z + sin(t * PI) * 3, s, s];
      });
      add(
        pennant.geometry(),
        new T.MeshPhongMaterial({
          color: 0xfffbd7,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
          emissive: 0x413d25,
        }),
      );
    }
    const [h, m, root] = p.tail;
    const wrist = row(p.body, root);
    for (const lobe of k === "goldfish" ? [-1, 1] : [0]) {
      const fancy = !!p.stroke;
      tail.grid(fancy ? 60 : 36, fancy ? 14 : 8, (s, t) => {
        const dy = 2 * s - 1,
          a = Math.abs(dy);
        const rounded = [
          "emperor",
          "lionfish",
          "regal",
          "ram",
          "arowana",
          "clown",
          "discus",
          "mandarin",
          "butterfly",
        ].includes(k);
        let u = rounded ? 1000 - 122 * (1 - sqrt(1 - pow(a, 2.4))) : m + (1000 - m) * pow(a, 1.95);
        let y = dy * (t * h + (rounded ? 27 : 0) * sin(PI * t));
        let z = t * sin(PI * s * 17) * 3.5 + t * (1 - t) * 16;
        if (k === "betta") {
          // Fluted half-moon with a marked difference between leading and trailing tips.
          const sweep = dy * 1.37;
          u = root + 16 + 400 * cos(sweep) + 11 * sin(27 * s) + 6 * cos(s * 71);
          y = h * sin(sweep) * t - 18 * t + 12 * sin(s * 36) * t * t;
          z = (9 * sin(PI * s * 15) + 14 * cos(s * 9)) * t * t;
        }
        if (k === "banggai") {
          u = 707 + 374 * pow(a, 1.79) - 84 * pow(a, 9.8);
          y += dy * 27 * sin(PI * t);
        }
        if (k === "rainbow" || k === "cory") {
          u = m + (1008 - m) * pow(a, 1.78) - 24 * pow(a, 20);
          y += dy * 11 * sin(PI * t);
        }
        if (k === "zebra") {
          u = 907 + 105 * pow(a, 1.66) - 47 * pow(a, 18);
          y += dy * 18 * sin(PI * t);
        }
        if (k === "guppy") {
          u = 997 - 92 * pow(a, 2.2) + 7 * sin(s * 28);
          y += sin(s * 14) * t * 7;
          z += 8 * sin(s * 32) * t * t;
        }
        if (k === "goldfish") {
          // Two independent caudal fans grow laterally from a shared peduncle.
          const upper = dy > 0;
          u = 778 + (upper ? 180 : 216) * pow(a, 0.67);
          u -= 72 * pow(a, 16);
          u += 18 * sin(s * 15) * a;
          y += t * (14 + lobe * 31) - 23 * sin(PI * t);
          y += (upper ? 1 : -1) * 37 * sin(PI * t) * a;
          z = lobe * (14 + 120 * t + 38 * sin(PI * t)) * (0.75 + 0.29 * cos(dy * PI)) + 6 * sin(s * 37) * t;
        }
        return [
          root + (u - root) * t * (1 - 0.014 * pow(sin(PI * s * 17), 2) * t * t),
          dy * (1 - t) * wrist[1] * 0.77 + y,
          z,
          s,
          t,
        ];
      });
    }
    const offset = p.snout || 0;
    const depth = row(p.body, 225 + offset)[3];
    for (const side of [-1, 1]) {
      if (k === "banggai") {
        vane(
          [
            [196, 0, 68],
            [220, -22, 71],
            [233, -43, 72],
            [363, -64, 174],
            [419, -33, 158],
            [369, 22, 163],
          ],
          side,
          0.29,
        );
        vane(
          [
            [181, -88, 31],
            [246, -111, 39],
            [301, -121, 25],
            [346, -171, 46],
            [302, -186, 75],
            [480, -314, 128],
          ],
          side,
          0.02,
          -16,
        );
        continue;
      }
      if (k === "cory") {
        vane(
          [
            [175, -4, 85],
            [205, -53, 84],
            [248, -77, 72],
            [326, -138, 213],
            [382, -113, 231],
            [395, -55, 209],
          ],
          side,
          0.12,
        );
        vane(
          [
            [317, -71, 51],
            [377, -93, 35],
            [417, -88, 29],
            [446, -146, 108],
            [452, -167, 92],
            [397, -162, 102],
          ],
          side,
          0.25,
        );
        continue;
      }
      if (k === "lionfish") {
        vane(
          [
            [204, -24, 94],
            [227, -41, 93],
            [238, -78, 86],
            [342, -257, 276],
            [536, -207, 318],
            [478, 46, 209],
          ],
          side,
          0.12,
          13,
        );
        vane(
          [
            [205, -110, 15],
            [244, -112, 14],
            [302, -99, 19],
            [441, -233, 153],
            [373, -283, 186],
            [281, -278, 192],
          ],
          side,
          0.3,
        );
        continue;
      }
      if (k === "arowana") {
        vane(
          [
            [182, -39, 47],
            [194, -58, 47],
            [209, -72, 42],
            [439, -155, 152],
            [452, -155, 156],
            [394, -64, 189],
          ],
          side,
          0.07,
          -14,
        );
        vane(
          [
            [386, -98, 18],
            [421, -87, 32],
            [449, -89, 14],
            [526, -161, 52],
            [492, -182, 67],
            [414, -142, 80],
          ],
          side,
          0.3,
        );
        continue;
      }
      const wing = k === "mandarin";
      vane(
        [
          [202 + offset, -17, depth * 0.8],
          [224 + offset, -40, depth * 0.88],
          [247 + offset, -66, depth * 0.83],
          [322 + offset, -(wing ? 1.35 : 0.67) * height, depth + (wing ? 139 : 64)],
          [466 + offset, -0.34 * height, depth + (wing ? 198 : 101)],
          [356 + offset, wing ? 62 : 18, depth + (wing ? 127 : 65)],
        ],
        side,
      );
      if (k === "betta") {
        vane(
          [
            [144, -76, 31],
            [147, -78, 41],
            [160, -73, 29],
            [273, -223, 67],
            [301, -234, 66],
            [359, -246, 72],
          ],
          side,
          0.005,
          -22,
        );
        continue;
      }
      if (k === "guppy") {
        vane(
          [
            [179, -78, 9],
            [214, -64, 16],
            [227, -64, 11],
            [312, -109, 31],
            [327, -141, 48],
            [264, -123, 47],
          ],
          side,
          0.32,
        );
        continue;
      }
      if (k === "butterfly" || k === "moorish") {
        vane(
          [
            [301, -156, 30],
            [343, -167, 41],
            [402, -177, 28],
            [463, -241, 76],
            [448, -282, 78],
            [390, -306, 92],
          ],
          side,
          0.29,
          -6,
        );
        continue;
      }
      const len = k === "angel" ? 362 : k === "discus" ? 331 : height * 1.49;
      vane(
        [
          [254, -height * 0.71, 26],
          [306, -height * 0.65, 29],
          [373, -height * 0.62, 23],
          [417, -height * 0.94, 55],
          [421, -height * 1.2, 72],
          [373, -len, 94],
        ],
        side,
        0.56,
      );
      if (k === "angel")
        vane(
          [
            [215, -182, 22],
            [227, -191, 28],
            [241, -194, 27],
            [335, -410, 62],
            [357, -468, 76],
            [401, -532, 92],
          ],
          side,
          0,
          -22,
        );
      if (k === "koi")
        vane(
          [
            [24, -19, 20],
            [29, -20, 19],
            [34, -21, 22],
            [58, -57, 41],
            [57, -71, 49],
            [73, -83, 65],
          ],
          side,
        );
    }
    for (const [part, isTail] of [
      [tail, true],
      [f, false],
    ]) {
      const opacity =
        k === "zebra" || k === "cory"
          ? 0.73
          : p.stroke
            ? k === "goldfish"
              ? 0.835
              : 0.965
            : k === "clown" || k === "tang"
              ? 0.96
              : k === "tetra"
                ? 0.58
                : 0.82;
      add(
        part.geometry(),
        new T.MeshPhongMaterial({
          map: fins(k, p, isTail),
          transparent: true,
          opacity,
          side: T.DoubleSide,
          depthWrite: false,
          specular: 0x232829,
          emissive: 0x111012,
        }),
      );
    }
    return group;
  }
  function animate(group, t, speed = 1) {
    const state = group.userData.swim;
    const dt = state.last === undefined ? t : t - state.last;
    const stroke = 0.65 + 0.35 * speed;
    const surge = 1 + 0.095 * sin(1.47 * t + state.rate * 2.25);
    state.phase = (state.phase + dt * state.rate * stroke * surge) % (PI * 2);
    state.last = t;
    state.clock.value.set(state.phase, speed);
  }
  return { make, animate };
})();
