// Generate original scale artwork offline. The matching profiles live in model.js.
const fs = require("node:fs"),
  vm = require("node:vm"),
  sharp = require("sharp"),
  { createCanvas, Path2D } = require("@napi-rs/canvas");
const source = fs.readFileSync(__dirname + "/model.js", "utf8");
const profile = vm.runInNewContext(
  source.slice(source.indexOf("function wingProfile"), source.indexOf("function wingSkin")) + ";wingProfile",
);
function generate(moth, upper) {
  const {
    sample,
    box: [x0, y0, w, h],
  } = profile(moth, upper);
  const scale = moth && upper ? 6 : 5,
    W = w * scale,
    H = h * scale,
    canvas = createCanvas(W, H),
    c = canvas.getContext("2d");
  let seed = 12 + (moth ? 231 : 0) + (upper ? 321 : 0);
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pi = Math.PI,
    clamp = (v) => Math.max(0, Math.min(1, v));
  c.scale(scale, scale);
  c.translate(-x0, -y0);
  const L = new Path2D(),
    R = new Path2D(),
    edge = new Path2D();
  const points = Array.from({ length: 301 }, (_, i) => sample(i / 300));
  for (let [x, y, X, Y] of points) {
    L.lineTo(x, y);
    R.lineTo(X, Y);
    edge.lineTo(x, y);
  }
  for (let [x, y, X, Y] of points.reverse()) edge.lineTo(X, Y);
  edge.closePath();
  const path = (d) => (typeof d === "string" ? new Path2D(d) : d);
  const stroke = (p, color, width) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path(p));
  };
  const fill = (p, color) => {
    c.fillStyle = color;
    c.fill(path(p));
  };
  const grad = (gradient, colors) => {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  };
  const ray = (x, y, r, colors) => grad(c.createRadialGradient(x, y, 0, x, y, r), colors);
  const line = (x, y, X, Y, colors) => grad(c.createLinearGradient(x, y, X, Y), colors);
  const oval = (x, y, rx, ry, a, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, 2 * pi);
    c.fill();
  };
  const veins = moth
    ? upper
      ? [
          "M7 -40 Q84 -66 134 -66 Q203 -66 250 -12",
          "M24 -43 Q105 -62 137 -53 Q188 -46 238 -3",
          "M40 -42 Q85 -35 110 -38 C165 -46 192 -13 215 8",
          "M116 -38 Q154 -22 190 17",
          "M9 -35 Q65 -15 99 -27 Q129 -29 163 39",
          "M12 -33 Q52 -7 86 -7 Q112 3 144 52",
          "M10 -30 Q46 3 69 9 Q93 17 118 58",
          "M11 -26 Q48 23 92 55",
          "M99 -27 Q105 -35 110 -38",
          "M69 9 L84 -7 Q97 -11 99 -27",
        ]
      : [
          "M8 -27 C49 2 25 24 27 53 Q31 120 42 156",
          "M18 47 Q15 65 13 84",
          "M13 -20 C53 12 36 27 40 58 Q50 96 44 134 Q37 153 42 178 Q46 216 73 221 T100 284",
          "M42 112 Q58 68 58 44 Q63 11 13 -24",
          "M68 136 Q60 108 84 62 Q94 38 13 -20",
          "M15 -20 C72 26 107 53 94 110",
          "M12 -25 Q72 12 101 41 Q115 54 121 102",
          "M18 -23 Q117 16 144 88",
          "M24 -30 Q133 11 156 70",
          "M40 47 Q54 38 69 46 Q80 54 86 51",
        ]
    : upper
      ? [
          "M6 -6 Q30 -67 83 -117 Q149 -170 220 -168",
          "M8 -10 Q56 -70 82 -101 Q108 -134 154 -145 Q200 -156 237 -156",
          "M85 -104 Q135 -143 155 -137 Q211 -135 233 -131",
          "M8 -6 Q69 -45 116 -94 Q172 -121 228 -108",
          "M117 -95 Q170 -97 217 -80",
          "M118 -96 Q135 -104 142 -137",
          "M11 -7 Q54 -31 93 -49 C121 -62 179 -72 211 -53",
          "M96 -50 C126 -40 161 -53 201 -30",
          "M80 -69 Q105 -79 116 -94",
          "M13 -5 C85 -21 165 -39 194 -13",
          "M12 -4 Q135 -16 176 6",
          "M88 -50 Q73 -56 80 -69 Q82 -90 70 -91",
        ]
      : [
          "M7 -1 Q58 13 120 10 Q150 9 182 19",
          "M9 2 Q47 13 79 21 Q165 25 201 47",
          "M79 21 Q123 58 199 73",
          "M6 1 Q47 32 92 51 Q153 74 190 104",
          "M11 1 Q43 33 69 61 Q91 89 179 130",
          "M68 59 Q125 129 152 160",
          "M12 8 Q31 42 65 80 Q97 128 130 184",
          "M10 10 Q20 40 53 83 Q67 121 95 194",
          "M8 21 Q47 85 61 175",
          "M67 79 Q76 69 69 61 Q84 62 92 51 L119 41 Q114 29 123 22",
        ];
  let color = moth
    ? upper
      ? line(110, -70, 126, 55, ["#91ae50", "#abc963", "#bfd879", "#8fc060", "#dbdf8a"])
      : line(-3, 60, 150, 86, ["#788335", "#a8b54c", "#a0c15c", "#d3e488", "#7ba653"])
    : upper
      ? ray(153, -72, 151, ["#40ffff", "#13eaff", "#067dde", "#1038b5", "#070f38"])
      : ray(95, 70, 139, ["#29f8ff", "#06c9f5", "#0575ee", "#0b2bad", "#081131"]);
  c.fillStyle = color;
  c.fillRect(x0, y0, w, h);
  for (let i = 0; i < 2100; i++) {
    let x = rand() * w + x0,
      y = rand() * h + y0,
      r = rand() * 16 + 3;
    let tint = moth ? (rand() > 0.5 ? "#324c191c" : "#ffffef30") : rand() > 0.48 ? "#18246e27" : "#caffff2b";
    let angle = Math.atan2(y + (moth ? 30 : 5), x);
    oval(x, y, r, rand() ** 3 * 1.9 + 0.14, angle, tint);
  }
  if (moth) {
    stroke(edge, "#f8f6c5b8", 14);
    stroke(edge, "#ffe1aa", 6);
    stroke(edge, "#a9594a", 2.7);
    if (upper) {
      stroke(L, "#ffedb3", 25);
      stroke(L, "#3d1e2b", 20);
      stroke(L, "#792d48", 16);
      stroke(L, "#98575d", 8);
      stroke("M3 -41 Q147 -82 190 -61 Q240 -52 250 -12", "#ffa2ad73", 1.45);
    } else {
      fill("M5 -18 L129 33 L112 53 Q39 47 9 -1 Z", "#5b611a54");
      stroke("M46 190 C55 220 82 208 95 238 S94 264 102 286", "#e0f198", 8);
      stroke("M42 179 Q54 211 81 222 C91 231 92 244 92 254 T101 281", "#f0b773", 1);
    }
  } else {
    if (!upper) {
      fill("M-1 0 C34 65 65 129 65 185 L4 186 Z", "#694d31");
      stroke("M3 -7 C38 48 60 142 60 167", "#ba915a", 1);
    }
    // The leading edge and spotted margins are different widths.
    stroke(L, "#1220518f", upper ? 34 : 24);
    stroke(L, "#181328", upper ? 14 : 17);
    for (let [col, width] of [
      ["#00093334", 62],
      ["#06063262", 54],
      ["#120f2a", 46],
      ["#14121b", 29],
    ])
      stroke(R, col, upper ? width : width * 0.76);
    if (upper) {
      fill(
        "M132 -181 Q140 -154 165 -154 Q196 -145 192 -130 Q184 -117 199 -101 Q194 -90 203 -79 Q190 -57 200 -31 L238 -44 L242 -180 Z",
        "#100d25",
      );
      fill(
        "M149 -174 Q149 -161 175 -156 Q202 -149 205 -130 Q209 -117 219 -105 L244 -146 L232 -178 Z",
        "#17121c",
      );
    } else {
      stroke("M35 8 Q103 22 185 15", "#0b276066", 17);
    }
    const marks = upper
      ? [
          [183, -165, 0.86],
          [212, -154, 1.2],
          [219, -133, 1.3],
          [210, -115, 1.08],
          [201, -92, 1],
          [193, -71, 0.82],
          [184, -48, 0.7],
          [177, -24, 0.61],
          [167, -6, 0.58],
        ]
      : [
          [177, 23, 0.69],
          [188, 48, 0.62],
          [185, 78, 0.52],
          [175, 106, 0.46],
          [155, 134, 0.43],
          [136, 155, 0.44],
          [116, 177, 0.42],
          [96, 176, 0.33],
        ];
    for (let [x, y, s] of marks) {
      oval(x, y, s * 7, s * 5, -0.7, "#e2b77d75");
      oval(x, y, s * 5, s * 3, -0.7, "#f9fcdf");
      for (let i = 0; i < 87; i++) {
        const a = rand() * Math.PI * 2,
          r = rand() ** 2 * 11 * s;
        oval(x + r * Math.cos(a), y + r * Math.sin(a), rand() * 1.35, 0.38, -0.8, "#fff4d873");
      }
    }
    if (upper) {
      stroke("M94 -123 Q119 -143 126 -141", "#fefce6bc", 2);
      stroke("M169 -155 Q178 -154 188 -149", "#c8e6ff", 1.5);
    }
    stroke(edge, "#1a1720", 5);
    stroke(edge, "#d4b070", 1.8);
  }
  for (let p of veins) {
    stroke(p, moth ? "#2340221c" : "#070c2e27", 6);
    stroke(p, moth ? "#49601c6b" : "#030c40ab", 2.3);
    c.save();
    c.translate(0.45, 0.77);
    stroke(p, moth ? "#ffefac" : "#aeefffad", 1.4);
    c.restore();
    stroke(p, moth ? "#8b76327a" : "#090e2a", 0.8);
  }
  if (moth) {
    let x = upper ? 99 : 63,
      y = upper ? -27 : 62;
    if (upper) stroke("M114 -60 Q99 -56 97 -33", "#542439", 5);
    for (let [X, Y, r, h, C] of [
      [0, 0, 16.9, 15, "#e2de7e"],
      [0, 0, 15.3, 14, "#3d242d"],
      [-0.5, 0.7, 14.2, 13.3, "#dd9136"],
      [0, 2, 13.9, 11.4, "#ffd165"],
      [0, 1, 12.9, 11, "#fff1ce"],
      [0, -3, 13, 10, "#a45549"],
      [-1, -4, 12, 9.6, "#623548"],
      [0, -4, 10.6, 8.9, "#21162b"],
      [-1, -2, 8.2, 6.7, "#81576b"],
      [-2, -1, 8.1, 6, "#fff6ca"],
      [-2, -2, 6.4, 5, "#c5c59a"],
    ]) {
      const a = upper ? -0.37 : 0.4;
      oval(x + X, y + Y, upper ? r * 0.69 : r, h, a, C);
    }
    oval(x - 4, y - 3, 2.2, 1.5, -0.21, "#fff");
  }
  const root = ray(3, moth ? -36 : 0, moth ? 113 : 76, ["#1c1224c6", "#1e122d71", "#28152828", "#27102f00"]);
  c.fillStyle = root;
  c.fillRect(x0, y0, w, h);
  const data = c.getImageData(0, 0, W, H);
  const pix = data.data;
  // Dither the color boundary at scale granularity and introduce a structural glint.
  const src = Buffer.from(pix);
  for (let y = 0; y < H; y++) {
    let Y = y / scale + y0 + (moth ? 38 : 0);
    for (let x = 0; x < W; x++) {
      let X = x0 + x / scale,
        r = Math.sqrt(X * X + Y * Y),
        i = (y * W + x) * 4;
      let f = Math.atan2(Y, X) * 103;
      let g =
        0.975 +
        Math.sin(f * 0.37 + Math.cos(r * 0.085) * 0.08) * 0.043 +
        Math.cos(f * 1.81 + r * 0.18) * 0.075 +
        Math.sin(f * 4.11 + r * 0.2) * 0.047;
      let d = clamp(g * rand() - 0.1) * 6;
      let j =
        (Math.min(H - 1, Math.max(0, y + Math.round((rand() - 0.5) * d))) * W +
          Math.min(W - 1, Math.max(0, x + Math.round((rand() - 0.5) * d)))) *
        4;
      let a = g * (0.89 + 0.23 * rand()),
        b = rand() > 0.967 ? rand() * 86 : rand() * 12 - 6;
      for (let k = 0; k < 3; k++) pix[i + k] = src[j + k] * a + b;
    }
  }
  c.save();
  c.resetTransform();
  c.putImageData(data, 0, 0);
  c.restore();
  for (let i = 0; i < 72000; i++) {
    let x = rand() * w + x0,
      y = rand() * h + y0,
      angle = Math.atan2(y + (moth ? 35 : 0), x) + (rand() - 0.5) * 0.22;
    let tint = rand() > 0.53 ? "#fffdeb28" : "#10091d28";
    oval(x, y, rand() * 0.86 + 0.29, rand() * 0.22 + 0.085, angle, tint);
  }
  let name = (moth ? "luna" : "morpho") + "-" + (upper ? "fore" : "hind") + ".webp";
  return sharp(canvas.toBuffer("image/png"))
    .webp({ quality: 91, effort: 5 })
    .toFile(__dirname + "/" + name);
}
(async () => {
  for (let m of [false, true]) for (let u of [true, false]) console.log(await generate(m, u));
})();
