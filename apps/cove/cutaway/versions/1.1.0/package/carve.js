// Hand-drawn dies on a 100 unit square. Every island stays attached to its stock.
const dies = [
  // Leaf
  "M9 94Q12 79 21 67C5 22 64 14 93 8C79 30 100 73 42 84Q39 76 36 72L31 81Q21 78 19 75L14 96Z",
  // Flying bird
  "M4 62Q15 46 30 47C21 30 25 14 42 5Q39 24 57 27Q70 31 70 43Q81 37 97 44L84 56L94 71Q76 73 66 68C67 83 54 90 43 95Q47 69 24 65Q15 61 4 62Z",
  // Butterfly
  "M48 38C39 16 9 3 5 20Q1 34 17 52Q6 63 15 83C25 98 42 84 50 71C58 84 75 98 85 83Q94 63 83 52Q99 34 95 20C91 3 61 16 52 38Q50 33 48 38Z",
  // Blossom
  "M36 28C21 -6 78 -6 64 28C92 5 112 51 75 53C107 68 78 107 60 75C66 106 22 107 34 73C3 100 -10 52 25 50C-10 35 15 6 36 28Z",
  // Fish
  "M3 51Q15 29 30 28L34 16Q47 15 57 28Q70 31 78 42L97 25Q92 49 98 74L77 60Q66 73 53 73Q40 90 28 80L30 72Q14 70 3 51Z",
  // Rabbit
  "M10 77Q3 73 7 64Q10 58 18 59Q25 38 47 42Q51 35 58 34Q46 20 50 6Q53 0 59 8L71 31Q69 11 81 6Q93 6 78 37Q100 54 86 64L74 67Q69 73 80 80Q87 92 69 90L27 90Q14 92 10 77Z",
  // Amber star
  "M49 4Q54 2 60 27Q65 34 92 35Q102 39 78 55Q71 60 79 86Q80 98 55 79Q49 75 26 91Q13 98 24 62Q25 56 6 43Q-5 34 35 33Q40 31 49 4Z",
  // Diving whale
  "M5 57C7 37 24 28 41 31C62 33 64 51 75 49C80 48 78 43 74 40Q63 32 65 21Q79 22 84 34Q88 23 98 24C100 38 95 46 88 48Q86 73 51 74Q46 86 32 86Q32 79 31 76C11 76 3 67 5 57Z",
  // Acorn
  "M62 10Q48 16 49 25Q22 26 17 48Q16 55 26 55C25 81 39 84 50 95Q78 80 76 54Q86 55 83 48Q82 29 59 25L69 17Q72 10 62 10Z",
  // Scallop
  "M25 78C-1 55 1 32 16 33Q12 12 32 18Q45 -3 58 16Q78 7 80 30Q104 25 92 55L72 79Q82 93 64 90Q50 86 34 91Q17 92 25 78Z",
  // Heart, moon, lemon, sailboat, pine, berry, croissant and turtle.
  "M50 91C38 79 5 58 5 31C5 8 33 2 50 21C67 2 95 8 95 31C95 58 62 79 50 91Z",
  "M50 4a46 46 0 1 0 0 92a46 46 0 1 0 0-92Z",
  "M48 3Q55 3 57 10C94 13 97 66 61 85Q48 109 41 88C-1 74 7 18 40 9Q41 3 48 3Z",
  "M8 75L18 72L49 10Q52 3 55 12L83 72L95 74Q87 93 69 93H33Q14 92 8 75Z",
  "M49 3Q52 0 55 7L71 31H64L81 54H73L92 80Q82 86 58 84V95H41V84Q21 86 8 80L27 54H19L36 31H29Z",
  "M34 24L24 10Q37 8 45 14L50 4L55 14L74 8L67 24Q91 32 80 57C77 72 59 94 48 96Q24 87 16 53Q9 30 34 24Z",
  "M7 78Q2 57 17 39Q20 24 36 26Q51 9 65 24Q83 24 84 40Q94 52 95 75Q94 81 88 80L69 66Q54 71 34 67L12 83Q9 84 7 78Z",
  "M40 22Q39 4 50 4Q62 4 60 22Q75 18 90 29Q103 49 85 45L73 41Q83 59 71 71Q87 77 83 87Q77 93 61 80Q50 87 39 80Q23 93 17 87Q13 77 29 71Q17 59 27 41L15 45Q-3 49 10 29Q25 18 40 22Z",
];
// Register the first six cuts by hand in each 400 × 300 print. Saved IDs
// identify holes, independently of their outline, so upgrades keep progress.
const plates = [
  [
    [158, 138, 77, -12, 9],
    [290, 51, 75, 9, 4],
    [347, 131, 72, 7, 7],
    [47, 258, 91, 23, 6],
    [212, 213, 73, -12, 10],
    [348, 263, 75, 21, 0],
  ],
  [
    [55, 62, 80, -9, 1],
    [183, 60, 68, -13, 6],
    [311, 49, 86, 0, 11],
    [72, 201, 93, 5, 5],
    [197, 247, 67, 18, 8],
    [341, 209, 82, 9, 14],
  ],
  [
    [38, 95, 84, 12, 12],
    [138, 46, 70, 11, 3],
    [318, 67, 82, -10, 1],
    [119, 161, 88, 0, 13],
    [216, 250, 80, 10, 4],
    [330, 210, 83, 13, 3],
  ],
  [
    [43, 134, 77, -9, 9],
    [211, 58, 87, 14, 17],
    [346, 88, 86, -8, 4],
    [68, 235, 96, 22, 6],
    [233, 205, 78, -19, 7],
    [353, 248, 77, -10, 0],
  ],
  [
    [70, 77, 85, -22, 0],
    [208, 53, 76, 15, 1],
    [323, 87, 68, 9, 6],
    [89, 214, 91, -14, 8],
    [193, 241, 92, 3, 14],
    [319, 244, 86, 9, 4],
  ],
  [
    [50, 40, 77, 5, 3],
    [143, 83, 73, 18, 15],
    [323, 55, 74, 1, 10],
    [80, 183, 88, -7, 6],
    [195, 225, 86, 10, 0],
    [331, 234, 106, -31, 16],
  ],
];
function randomFrom(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function woodcut(p) {
  const [cols, rows] = [
      [4, 3],
      [6, 4],
      [8, 6],
      [10, 8],
    ][p.level],
    w = cols * 100,
    h = w * 0.75;
  const unit = w / 400;
  let pieces;
  if (p.style !== "inlay") {
    const ratio = h / (100 * rows);
    pieces = cutBoard(cols, rows, p.seed, p.style).map((t) => {
      const shape = new Path2D();
      shape.addPath(new Path2D(t.path), new DOMMatrix().scale(1, ratio));
      return { ...t, shape, y: t.y * ratio, cy: t.cy * ratio, h: t.h * ratio };
    });
  } else {
    let grid = [];
    const nx = [3, 4, 5, 6][p.level],
      ny = nx - 1;
    if (!p.level && plates[p.art]) grid = plates[p.art];
    else {
      const rnd = randomFrom(p.seed + 128);
      for (let row = 0; row < ny; row++)
        for (let col = 0; col < nx; col++) {
          const f = Math.min(400 / nx, 300 / ny);
          grid.push([
            ((col + 0.5) * 400) / nx + f * (rnd() - 0.5) * 0.2,
            ((row + 0.5) * 300) / ny + f * (rnd() - 0.5) * 0.23,
            f * (0.62 + rnd() * 0.12),
            (rnd() - 0.5) * 33,
          ]);
        }
    }
    pieces = grid.map(([x, y, s, angle, die], id) => {
      const path = dies[die ?? (id + (typeof p.art === "number" ? p.art * 3 : 0)) % dies.length];
      const shape = new Path2D(),
        cx = x * unit,
        cy = (y * h) / 300;
      shape.addPath(
        new Path2D(path),
        new DOMMatrix()
          .translate(cx, cy)
          .rotate(angle)
          .scale((s * unit) / 100)
          .translate(-50, -50),
      );
      let k = s * unit * 1.11;
      return {
        id,
        cx,
        cy,
        row: Math.floor(id / nx),
        col: id % nx,
        x: cx - k / 2,
        y: cy - k / 2,
        w: k,
        h: k,
        shape,
        edge: false,
        special: true,
      };
    });
  }
  return { w, h, pieces };
}
const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
};
const brush = (c) => c.getContext("2d");
function shade(ctx, shape, rgb, width, x = 0, y = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = rgb;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke(shape);
  ctx.restore();
}
function composite(ctx, img, w, h, op, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = op;
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, 0, 0, w, h);
  ctx.restore();
}
const lighting = {
  day: {
    direction: 0.57,
    side: 1,
    strength: 1,
    rim: "#fff8d5",
    sun: "#fff1bf22",
    shade: "#2c152015",
    ink: "#302119",
  },
  amber: {
    direction: -1.15,
    side: -1,
    strength: 1.42,
    rim: "#ffe7a8",
    sun: "#ffc97355",
    shade: "#651a1338",
    ink: "#35160a",
  },
  moon: {
    direction: 0.8,
    side: 1,
    strength: 0.72,
    rim: "#d5f4ff",
    sun: "#b3e8ff35",
    shade: "#09193554",
    ink: "#102336",
  },
};
const lamp = () => lighting[data?.light] || lighting.day;
function block(p, img, wood, board) {
  const { w, h } = board,
    scale = 1920 / w;
  const ink = canvas(1920, 1440),
    a = brush(ink);
  a.imageSmoothingQuality = "high";
  a.drawImage(img, 0, 0, ink.width, ink.height);
  composite(a, wood, ink.width, ink.height, "soft-light", 0.16);
  composite(a, wood, ink.width, ink.height, "multiply", 0.095);
  const base = canvas(1920, 1440),
    g = brush(base);
  g.scale(scale, scale);
  g.drawImage(wood, 0, 0, w, h);
  let glow = g.createLinearGradient(w * 0.14, 0, w * 0.8, h);
  glow.addColorStop(0, "#fff0bd34");
  glow.addColorStop(0.44, "#ffddae08");
  glow.addColorStop(1, "#69301638");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  return { ink, base };
}
function surface(g, material, w, h) {
  g.drawImage(material, 0, 0, w, h);
}
function ramp(g, x, y, dx, dy, colors) {
  const f = g.createLinearGradient(x, y, x + dx, y + dy);
  colors.forEach((col, i) => f.addColorStop(i / (colors.length - 1), col));
  return f;
}
function bevel(g, path, u) {
  const light = lamp(),
    dx = light.direction * u;
  shade(g, path, "#1c110aa8", 1.4 * u, 0, 0.4 * u);
  g.save();
  g.clip(path);
  shade(g, path, "#2d160d77", 2.5 * u, -dx, -0.62 * u);
  shade(g, path, light.rim + "b3", 1.58 * u, dx, 0.69 * u);
  shade(g, path, "#1b0f09e6", 0.87 * u);
  g.restore();
}
// A cut's thickness and bevel stay aligned to the desk light, even after a quarter turn.
function tile(g, item, m, scale, selected = false, floating = false) {
  const { w, h, ink } = m,
    path = item.shape,
    L = lamp(),
    u = 1 / scale;
  const { a, b } = g.getTransform(),
    angle = Math.atan2(b, a),
    c = Math.cos(angle),
    s = Math.sin(angle);
  const x = L.direction * c + s,
    y = c - L.direction * s,
    d = item.w * 0.5;
  const depth = clamp(Math.max(item.w, item.h) * scale * 0.071, 3.4, floating ? 11 : 7.6);
  const sx = (0.21 * c + s) * u,
    sy = (c - 0.21 * s) * u;
  const offset = (v) => g.translate(sx * v, sy * v);
  const ratio = Math.hypot(a, b) / scale;
  if (!floating) {
    g.save();
    offset(depth);
    g.shadowColor = "#060d0c97";
    g.shadowOffsetX = ratio * L.direction * 4;
    g.shadowOffsetY = ratio * 4.3 * L.strength;
    g.shadowBlur = ratio * (selected ? 6 : 4);
    g.fillStyle = "#361607";
    g.fill(path);
    g.shadowOffsetY = ratio * 1.3;
    g.shadowOffsetX = ratio * 0.55;
    g.shadowBlur = ratio * 2.1;
    g.shadowColor = "#0c100cbd";
    g.fill(path);
    g.restore();
  }
  g.save();
  offset(depth);
  shade(g, path, "#220e0680", 1.17 * u);
  g.restore();
  // End grain crosses the alternating layers of birch in the exposed side wall.
  const strata = ramp(g, item.cx - x * d, item.cy - y * d, 2 * x * d, 2 * y * d, [
    "#f5ce87",
    "#b3672d",
    "#eab377",
    "#995022",
    "#d58948",
    "#9d541e",
    "#663313",
  ]);
  for (let i = 14; i >= 0; i--) {
    g.save();
    offset((depth * i) / 14);
    g.fillStyle = strata;
    g.fill(path);
    if ([14, 12, 11, 8, 7, 3, 2, 0].includes(i)) {
      g.fillStyle = i === 14 ? "#321202b9" : i === 11 || i === 7 || i === 2 ? "#ffe2a785" : "#48190185";
      g.fill(path);
    }
    g.restore();
  }
  g.save();
  g.clip(path);
  surface(g, ink, w, h);
  const sheen = ramp(g, item.cx - d * x, item.cy - d * y, 2 * d * x, 2 * d * y, [
    L.sun,
    "#fffadd30",
    "#fffce90a",
    "#fbe9b800",
    L.shade,
  ]);
  g.fillStyle = sheen;
  g.fill(path);
  const r = clamp(depth * 0.32, 1.15, 3.9) * u;
  shade(g, path, "#32150556", 2.95 * r);
  shade(g, path, "#dab073", 2.15 * r);
  shade(g, path, "#603311a1", 1.65 * r, -0.53 * r * x, -0.53 * r * y);
  shade(g, path, L.rim + "d9", 1.16 * r, 0.39 * r * x, 0.39 * r * y);
  shade(g, path, selected ? "#fff1c4bc" : "#fee6bd88", 0.84 * r);
  shade(g, path, "#33140694", 0.29 * r);
  g.restore();
}
function socket(g, item, m, u) {
  const path = item.shape,
    L = lamp(),
    z = u * clamp((item.w / m.w) * 6, 0.68, 1.2),
    x = L.direction * z;
  shade(g, path, L.rim + "93", 2.1 * z, x, 1.26 * z);
  shade(g, path, "#231405b0", 2.6 * z);
  g.save();
  g.clip(path);
  surface(g, m.base, m.w, m.h);
  // Thin pale lip on the inside wall, then the deeper occlusion under the raised edge.
  shade(g, path, "#88411a46", 9.8 * z, -x * 2, -z * 2);
  shade(g, path, "#ffdda0c7", 4.7 * z, -x, -z * 1.25);
  shade(g, path, "#421b0836", 13 * z, x * 4.2, z * 5);
  shade(g, path, "#421b0846", 9.9 * z, x * 3.25, z * 3.9);
  shade(g, path, "#54250a9c", 6 * z, x * 1.8, z * 2.55);
  shade(g, path, "#f7bc7061", 3.9 * z, x * 1.2, z * 1.52);
  shade(g, path, "#40210ee6", 2.1 * z, x, z * 1.18);
  shade(g, path, "#210f05ae", 1.44 * z);
  g.restore();
}
function playfield(g, m, p, v) {
  const { w, h, ink, base, pieces } = m,
    u = w / 720,
    L = lamp();
  const fitted = p.placed.filter((id) => !v.arriving?.has(id)),
    done = fitted.length === pieces.length,
    inlay = p.style === "inlay";
  if (v.peek) {
    surface(g, ink, w, h);
    return;
  }
  surface(g, inlay || done ? ink : base, w, h);
  if (!inlay && !done && v.guide) composite(g, ink, w, h, "source-over", 0.31);
  for (const it of pieces) {
    const path = it.shape;
    if (!fitted.includes(it.id)) {
      if (inlay) socket(g, it, m, u);
      else {
        shade(g, path, "#fff7d09d", 1.85 * u, 0.45 * u * L.direction, 0.73 * u);
        shade(g, path, "#35190994", 0.9 * u);
      }
    }
  }
  for (const id of fitted) {
    const path = pieces[id].shape;
    if (!inlay && !done) {
      g.save();
      g.clip(path);
      surface(g, ink, w, h);
      g.restore();
    }
    bevel(g, path, u * (inlay ? 1.45 : 1.18));
  }
  if (v.illuminate) {
    const faceLight = ramp(g, L.side < 0 ? w : 0, 0, w * L.side * 0.74, h * 0.74, [
      L.sun,
      "#fffadd11",
      "#fffffc00",
      L.shade,
    ]);
    g.fillStyle = faceLight;
    g.fillRect(0, 0, w, h);
  }
  if (done) return;
  for (const [id, color, alpha] of [
    [v.hint, "#fff1a3", 0.3],
    [v.key, "#fbfaf4", 0.14],
    [v.snap, "#fff2a6", 0.23],
  ]) {
    const path = pieces[id]?.shape;
    if (!path) continue;
    g.save();
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fill(path);
    g.restore();
    shade(g, path, "#312311aa", 4.4 * u);
    shade(g, path, color, 2.9 * u);
  }
}
