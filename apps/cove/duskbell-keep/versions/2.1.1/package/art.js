import { WIDTH, BOW, ARCHER_POSTS, MONSTERS, enemyY, isPhased } from "./engine.js";
import { VIEW_HEIGHT, VIEW_TOP, WALL_SHIFT } from "./field.js";
import { monsterSprites, defenseSprites, rankMarks, regions, uniforms } from "./campaign-art.js";
import { SITES } from "./expedition.js";
import { weakSpot } from "./siege.js";
import { bastion, atmosphereOverlay, convoy } from "./road-art.js";
import { SPELL_COLORS } from "./magic.js";

const sprites = {
  ...monsterSprites,
  ...defenseSprites,
  moss: [
    "    ggg    ",
    "  gglllgg  ",
    " glldlldlg ",
    "gglwwlwwlgg",
    "glldkldkllg",
    " dgggggggd ",
    "   gg gg   ",
  ],
  moth: [
    "pp       pp",
    "plp     plp",
    "pllp f pllp",
    " pplffflpp ",
    "  ppwwfpp  ",
    "   dfffd   ",
    "    d d    ",
  ],
  shell: [
    "      mmm     ",
    "   mmmllhm    ",
    "  mmlhlhlhm   ",
    " mllhlhlhlhm  ",
    " mmhmmmmmmmhg ",
    " dddddgggwwggg",
    "   dg  gggkkg ",
    "  ddd  ddd    ",
  ],
  king: [
    " m   m   m    ",
    " mm mmm mm    ",
    "  mmmmmmm     ",
    "  pppppppp    ",
    " pddwwdwwdp   ",
    " pddkkdkkdp   ",
    "pppdlllldppp  ",
    "pplggmmgglppp ",
    "ppllgmmgllpppp",
    "pdllggggllddpp",
    "  dddd dddd   ",
    " ddkk   kkdd  ",
  ],
  archer: [
    "    gggg   ",
    "   gllggg  ",
    "   kffgg   ",
    "   fffgg   ",
    "    rrrd   ",
    "  ggglgg   ",
    " fffgllg   ",
    "    ggggrr ",
    "    ddkk   ",
    "   dd  kk  ",
    "  kkk  kkk ",
  ],
};
const inks = {
  g: "#728755",
  l: "#afbd78",
  d: "#4b4444",
  k: "#302d3e",
  w: "#fbe7af",
  p: "#8c587b",
  f: "#dfad78",
  m: "#c78e4d",
  h: "#e9bd69",
  r: "#b65345",
  s: "#74a578",
  t: "#916449",
  b: "#536e8b",
  c: "#a9ddd4",
  n: "#a0aab5",
  a: "#614667",
  o: "#79875e",
  x: "#d2a779",
};
function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
const surfaces = new Map();
function sprite(c, name, x, y, scale = 1, mode = "base", step = 0, slot = -1, rank = 1) {
  const key = [name, mode, step, slot, rank].join("|");
  let tile = surfaces.get(key);
  if (!tile) {
    const rows = sprites[name],
      uniform = uniforms[name]?.[slot];
    const palette = mode === "ice" ? frostInks : uniform ? { ...inks, ...uniform } : inks;
    tile = document.createElement("canvas");
    tile.width = spriteWidth(name) + 2;
    tile.height = rows.length + 2;
    const brush = tile.getContext("2d");
    rows.forEach((line, row) =>
      Array.from(line).forEach((pixel, col) => {
        if (!palette[pixel]) return;
        let dx = 0,
          dy = 0;
        if (step && MONSTERS[name]?.altitude && Math.abs(col - rows[0].length / 2) > 2) dy = 2;
        if (step && !MONSTERS[name]?.altitude && row >= rows.length - 2) dx = col < rows[0].length / 2 ? 1 : -1;
        if (step && name === "king" && pixel === "p" && row > 6) dx = -1;
        rect(brush, 1 + col + dx, row + dy, 1, 1, mode === "hit" ? "#ffe1ac" : palette[pixel]);
      }),
    );
    const ranks = rankMarks[name];
    for (const [x, y, w, h, color] of ranks?.slice(0, rank - 1).flat() ?? []) {
      rect(brush, x + 1, y, w, h, color);
    }
    surfaces.set(key, tile);
  }
  c.drawImage(tile, Math.round(x - scale), Math.round(y), tile.width * scale, tile.height * scale);
}
function pixels(c, x, y, ex, ey, color, size = 1) {
  const count = Math.max(1, Math.abs(ex - x), Math.abs(ey - y));
  for (let i = 0; i <= count; i++)
    rect(c, x + ((ex - x) * i) / count, y + ((ey - y) * i) / count, size, size, color);
}
function pine(c, x, ground, h, color) {
  rect(c, x - 1, ground - h, 2, h, color);
  for (let i = 2; i < h - 2; i += 2) {
    const w = Math.floor((i / h) * h * 0.23) - (Math.floor(i / 5) % 2);
    rect(c, x - w, ground - h + i, Math.max(2, 2 * w + 1), 2, color);
  }
}
function hill(c, points, bottom, color, stretch = 1) {
  for (let i = 1; i < points.length; i++) {
    const [a, y0] = points[i - 1],
      [b, y1] = points[i];
    const x0 = Math.round(a * stretch),
      x1 = Math.round(b * stretch);
    for (let x = x0; x < x1; x += 2) {
      const y = Math.round((y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)) / 2) * 2;
      rect(c, x, y, 2, bottom - y, color);
    }
  }
}
function blend(from, to, strength) {
  const rgb = (color) => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
  const a = rgb(from),
    b = rgb(to);
  return `rgb(${a.map((value, i) => Math.round(value + (b[i] - value) * strength)).join(",")})`;
}

function regionDetails(c, kind, color, glint) {
  for (let i = 0; i < 9; i++) {
    const x = 12 + i * 65,
      h = 8 + ((i * 7) % 15);
    if (kind === "water") {
      pine(c, x + 8, 161, h + 5, color);
      rect(c, x, 153 + (i % 6), 10 + h, 1, glint);
      rect(c, x - 4, 158 + (i % 5), 7 + h, 1, color);
    } else if (kind === "peaks") {
      hill(
        c,
        [
          [x - 12, 164],
          [x + 3, 160 - h],
          [x + 10, 151 - h],
          [x + 24, 164],
        ],
        165,
        color,
      );
      pixels(c, x - 1, 164 - h, x + 10, 151 - h, glint);
      pixels(c, x + 10, 151 - h, x + 15, 156 - h, glint);
    } else {
      rect(c, x, 162 - h, 12, h, color);
      rect(c, x - 1, 161 - h, 14, 3, color);
      rect(c, x + 4, 157 - h, 4, 3, glint);
      rect(c, x + 6, 151 - h, 2, 1, glint);
      rect(c, x + 9, 147 - h, 1, 1, glint);
    }
  }
}

function landscape(region) {
  const bg = document.createElement("canvas");
  bg.width = WIDTH;
  bg.height = VIEW_HEIGHT;
  const c = bg.getContext("2d");
  let seed = 719;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  c.translate(0, -VIEW_TOP);
  const [zenith, horizon, glow, ridge, valley, soil, skyline] = region ?? [];
  const sky = region
    ? Array.from({ length: 9 }, (_, i) => blend(zenith, horizon, i / 8))
    : ["#39304e", "#4a385d", "#604266", "#794e70", "#975d77", "#b87580", "#d89488", "#e9aa8a", "#f3c599"];
  rect(c, 0, VIEW_TOP, WIDTH, -VIEW_TOP, zenith ?? "#2c253c");
  for (let y = VIEW_TOP; y < 0; y += 12) {
    rect(c, 0, y, WIDTH, 12, blend("#211d35", zenith ?? sky[0], 0.2 + (0.8 * (y - VIEW_TOP)) / -VIEW_TOP));
  }
  sky.forEach((color, i) => rect(c, 0, i * 15, WIDTH, 16, color));
  for (let i = 0; i < 118; i++) {
    const x = rand() * WIDTH,
      y = VIEW_TOP + rand() * (78 - VIEW_TOP);
    rect(c, x, y, i % 8 === 0 ? 3 : 1, 1, "#eaceb3");
    if (i % 8 === 0) rect(c, x + 1, y - 1, 1, 3, "#eaceb3");
  }
  for (let y = -20; y <= 20; y += 2) {
    const half = Math.floor(Math.sqrt(420 - y * y) / 2) * 2;
    const moonX = region ? 356 : 435;
    rect(c, moonX - half, 65 + y, 2 * half, 2, glow ?? (y < 8 ? "#ffe1a1" : "#f9c58b"));
  }
  for (let i = 0; i < 34; i++) {
    const x = rand() * WIDTH,
      y = 36 + Math.floor(rand() * 43),
      w = 6 + Math.floor(rand() * 35);
    rect(c, x, y, w, 2, region ? blend(ridge, horizon, 0.35) : "#96607b");
    rect(c, x + 3, y + 2, Math.max(w - 5, 1), 1, region ? blend(ridge, horizon, 0.58) : "#c78387");
  }
  hill(
    c,
    [
      [0, 116],
      [34, 93],
      [49, 99],
      [81, 75],
      [101, 87],
      [125, 63],
      [153, 91],
      [173, 82],
      [206, 112],
      [246, 78],
      [265, 86],
      [289, 66],
      [319, 89],
      [337, 79],
      [385, 111],
      [417, 78],
      [446, 99],
      [480, 71],
    ],
    138,
    ridge ?? "#8f677e",
    1.5,
  );
  hill(
    c,
    [
      [0, 108],
      [37, 123],
      [56, 109],
      [79, 113],
      [112, 101],
      [150, 125],
      [198, 98],
      [229, 122],
      [262, 98],
      [294, 112],
      [333, 90],
      [368, 103],
      [401, 87],
      [442, 109],
      [480, 100],
    ],
    140,
    valley ?? "#715970",
    1.5,
  );
  rect(c, 0, 134, WIDTH, 25, region ? blend(horizon, ridge, 0.35) : "#bf8684");
  for (let i = 0; i < 94; i++)
    rect(
      c,
      rand() * WIDTH,
      135 + rand() * 20,
      3 + Math.floor(rand() * 18),
      1,
      region ? blend(horizon, ridge, i % 3 ? 0.17 : 0.6) : i % 3 ? "#d89988" : "#a57381",
    );
  const stone = valley ?? "#5e5066";
  rect(c, 147, 103, 60, 28, stone);
  rect(c, 155, 95, 11, 27, stone);
  rect(c, 186, 88, 9, 38, stone);
  for (const [x, y, w] of [
    [153, 95, 15],
    [184, 88, 14],
    [144, 111, 15],
    [170, 106, 17],
    [198, 109, 12],
  ]) {
    for (let r = 0; r < w; r += 2) rect(c, x + Math.floor(r / 2), y - r, w - r, 2, stone);
    rect(c, x + w / 2, y - w - 2, 1, 5, stone);
  }
  for (let i = 0; i < 8; i++) rect(c, 151 + i * 7, 115, 2, 5, "#dfab8f");
  hill(
    c,
    [
      [0, 141],
      [43, 145],
      [81, 139],
      [112, 144],
      [147, 130],
      [189, 126],
      [222, 136],
      [246, 142],
      [294, 141],
      [340, 145],
      [395, 134],
      [480, 133],
    ],
    146,
    valley ?? "#615365",
    1.5,
  );
  for (let i = 0; i < 76; i++) {
    const x = rand() * WIDTH;
    if (x < 130 || x > 226) pine(c, x, 145 + rand() * 2, 3 + rand() * 7, "#665568");
  }
  hill(
    c,
    [
      [0, 150],
      [25, 144],
      [74, 152],
      [121, 155],
      [160, 152],
      [196, 160],
      [229, 154],
      [270, 160],
      [333, 150],
      [376, 156],
      [427, 146],
      [480, 150],
    ],
    170,
    soil ?? "#4b5056",
    1.5,
  );
  for (let i = 0; i < 38; i++) {
    const x = rand() * WIDTH;
    if (x < 77 || x > 347) pine(c, x, 162, 10 + rand() * 27, i % 2 ? "#424952" : "#424b50");
  }
  if (region) regionDetails(c, skyline, valley, blend(glow, soil, 0.55));
  rect(c, 0, 164, WIDTH, 16, soil ?? "#72755e");
  rect(c, 0, 171, WIDTH, 9, "#ad906a");
  rect(c, 0, 178, WIDTH, 3, "#d2aa77");
  for (let i = 0; i < 230; i++) {
    const y = 162 + rand() * 18;
    rect(c, rand() * WIDTH, y, 1 + Math.floor(rand() * 5), 1, y < 169 ? "#949477" : "#8e795f");
  }
  rect(c, 0, 181, WIDTH, VIEW_HEIGHT + VIEW_TOP - 181, soil ?? "#52594d");
  for (let i = 0; i < 410; i++) {
    const x = rand() * WIDTH,
      y = 181 + rand() * (VIEW_HEIGHT + VIEW_TOP - 181);
    rect(
      c,
      x,
      y,
      1 + Math.floor(rand() * 5),
      1,
      region ? blend(soil, glow, i % 4 ? 0.15 : 0.32) : i % 4 ? "#666d55" : "#a09362",
    );
  }
  for (const x of [7, 40, 125, 230, 326, 372, 463]) {
    rect(c, x, 192, 4, 1, "#91996d");
    rect(c, x + 1, 189, 1, 4, "#91996d");
    rect(c, x + 2, 188, 2, 2, "#c29c6d");
  }
  return bg;
}

function tower(c, s, time, reduced) {
  const tier = s.levels.keep,
    stone = blend("#6e6470", SITES[s.castle].color, 0.17),
    light = SITES[s.castle].color,
    shade = "#4d495c";
  rect(c, 408, 179, 480 - 408, 7, "#434651");
  rect(c, 415, 108, 65, 72, stone);
  rect(c, 454, 112, 26, 68, shade);
  for (let row = 0; row < 10; row++) {
    const y = 113 + row * 7;
    rect(c, 416, y, 64, 1, "#5b5362");
    for (let x = 417 + (row % 2) * 6; x < 478; x += 12) {
      rect(c, x, y - 5, 1, 5, "#5c5664");
      rect(c, x + 2, y - 5, 7, 1, row % 3 === 0 ? light : "#887b7d");
    }
  }
  rect(c, 410, 109, 70, 5, shade);
  rect(c, 407, 103, 73, 7, light);
  rect(c, 407, 105, 73, 4, stone);
  for (let x = 407; x < 480; x += 12) {
    rect(c, x, 98, 7, 6, stone);
    rect(c, x, 97, 7, 2, light);
  }
  for (let i = 0; i < 3; i++) {
    rect(c, 422 + i * 18, 129, 3, 11, shade);
    rect(c, 423 + i * 18, 131, 1, 6, "#ffc782");
  }
  rect(c, 443, 112, 10, 16, "#843d48");
  rect(c, 446, 112, 3, 20, "#cc744d");
  rect(c, 447, 117, 1, 5, "#fad890");
  rect(c, 443, 152, 11, 27, shade);
  rect(c, 441, 156, 15, 24, shade);
  for (let x = 444; x < 454; x += 3) rect(c, x, 156, 1, 24, "#917985");
  rect(c, 466, 71, 2, 32, "#79595c");
  rect(c, 465, 68, 4, 4, "#f3c981");
  for (let i = 0; i < 16; i++) {
    const y = 74 + Math.round(Math.sin((reduced ? 0 : time) * 3 - i * 0.35) * 1.2);
    rect(c, 467 - i, y, 1, Math.max(2, 9 - (i > 10 ? i - 10 : 0)), SITES[s.castle].color);
  }
  for (let i = 1; i < tier; i++) rect(c, 416 + i * 6, 116, 3, 3, "#edc37c");
  pixels(c, 447, 81, 444, 92, "#6a453a", 3);
  for (let i = 0; i < 3; i++) pixels(c, 444 + i * 2, 85, 446 + i * 2, 79 - i, "#ddba86");
  for (const post of ARCHER_POSTS) {
    if (post.y <= BOW.y) continue;
    rect(c, post.x - WALL_SHIFT - 8, post.y + 11, 31, 2, light);
    rect(c, post.x - WALL_SHIFT - 6, post.y + 13, 27, 2, shade);
  }
}

function paintArcher(c, origin, s, reduced, slot = -1) {
  const { x, y } = origin;
  const aimX = s.aim.x + (origin.spreadX ?? 0),
    aimY = s.aim.y + (origin.spreadY ?? 0);
  const kick = reduced ? 0 : Math.max(0, Math.round((s.cooldown / 0.19) * 2));
  sprite(c, "archer", x - 1 + kick, y - 11, 2, "base", 0, slot);
  rect(c, x, y - 1, 6, 3, "#dda174");
  const angle = Math.atan2(aimY - y, aimX - x);
  const tip = (len, perp) => [
    x + Math.cos(angle) * len - Math.sin(angle) * perp,
    y + Math.sin(angle) * len + Math.cos(angle) * perp,
  ];
  const bend = (s.charge || 0) * 2,
    top = tip(-bend, -8),
    mid = tip(4, 0),
    bot = tip(-bend, 8),
    hand = tip(-1 - (s.charge || 0) * 5, 0);
  pixels(c, ...top, ...mid, "#f7cd89");
  pixels(c, ...mid, ...bot, "#d89c66");
  pixels(c, ...top, ...hand, "#e2cbb7");
  pixels(c, ...bot, ...hand, "#e2cbb7");
  if (s.charge !== null) {
    const point = tip(9 - s.charge * 4, 0);
    pixels(c, ...hand, ...point, "#ffe3ab");
    rect(c, point[0], point[1], 2, 2, "#f7edd5");
  }
}
const frostInks = Object.fromEntries(
  Object.keys(inks).map((k, i) => [k, ["#bce5df", "#89c2c7", "#6795a5"][i % 3]]),
);
function monster(c, e, time, reduced) {
  const scale = MONSTERS[e.kind].boss || MONSTERS[e.kind].large ? 3 : 2;
  const x = e.x - (spriteWidth(e.kind) * scale) / 2,
    y = enemyY(e, time);
  const h = sprites[e.kind].length * scale;
  rect(c, e.x - e.radius, 176, e.radius * 2, 2, "#7b705d");
  const step = reduced ? 0 : Math.floor(time * (e.slow > 0 ? 2 : MONSTERS[e.kind].altitude ? 8 : 5) + e.id) % 2;
  if (isPhased(e, time)) c.globalAlpha = 0.38;
  sprite(c, e.kind, x, y - h / 2 - step, scale, e.flash > 0 ? "hit" : e.slow > 0 ? "ice" : "base", step);
  c.globalAlpha = 1;
  if (e.cast && !e.boss) {
    rect(c, e.x - 3, y - h / 2 - 11, 7, 2, "#6a394f");
    rect(
      c,
      e.x - 3,
      y - h / 2 - 11,
      Math.max(1, Math.round(7 * (1 - e.cast.timer / 0.65))),
      2,
      SPELL_COLORS.enemySpell,
    );
  }
  if (e.burnLeft > 0) rect(c, e.x + e.radius / 2, y - 2 - (Math.floor(time * 9) % 6), 2, 4, SPELL_COLORS.flame);
  if (e.hp < e.maxHp) {
    rect(c, e.x - 8, y - h / 2 - 5, 16, 2, "#473543");
    rect(c, e.x - 8, y - h / 2 - 5, Math.ceil((16 * e.hp) / e.maxHp), 2, e.flash ? "#fff5d0" : "#e39277");
  }
}
const spriteWidths = Object.fromEntries(
  Object.entries(sprites).map(([name, rows]) => [name, Math.max(...rows.map((row) => row.length))]),
);
function spriteWidth(kind) {
  return spriteWidths[kind];
}

function defense(c, unit, time, moving) {
  const { kind, slot } = unit;
  const scale = 2;
  const troop = ["infantry", "cavalry", "mage", "priest"].includes(kind);
  const floor = 177 + (troop ? slot * 2 + (kind === "infantry" ? 2 : 0) : 0);
  const y = floor - sprites[kind].length * scale;
  const step = moving && troop && (unit.engaged || unit.moving) ? Math.floor(time * 9 + unit.post) % 2 : 0;
  const mirrored = troop && unit.facing > 0;
  if (mirrored) {
    c.save();
    c.translate(2 * unit.x, 0);
    c.scale(-1, 1);
  }
  sprite(c, kind, unit.x - (spriteWidth(kind) * scale) / 2, y, scale, "base", step, slot, unit.rank);
  if (mirrored) c.restore();
  if (unit.hp < unit.maxHp) {
    rect(c, unit.x - 7, floor + 4, 14, 2, "#302d3e");
    rect(c, unit.x - 7, floor + 4, Math.ceil((14 * unit.hp) / unit.maxHp), 2, "#a9ddd4");
  }
}

function atmosphere(c, time) {
  for (let i = 0; i < 11; i++) {
    const x = (i * 47 + time * (2 + (i % 3))) % WIDTH,
      y = 144 + ((i * 7) % 15) + Math.sin(time + i) * 2;
    rect(c, x, y, 3 + (i % 5), 1, "#d89988");
    if (i % 3 === 0) rect(c, x, 161 + Math.sin(time * 1.7 + i) * 4, 1, 1, "#ecd58a");
  }
  for (const post of [413, 461]) {
    const x = post + WALL_SHIFT;
    const flicker = Math.floor((Math.sin(time * 10 + x) + 1) * 1.5);
    rect(c, x, 127, 2, 5, "#563b42");
    rect(c, x - 1, 124 - flicker, 4, 4 + flicker, "#ce784b");
    rect(c, x, 124, 2, 3, "#ffdf95");
    rect(c, x + (Math.floor(time * 2 + x) % 3) - 1, 122 - ((time * 9 + x) % 9), 1, 1, "#dcad79");
  }
}
function bells(c, fx, t, reduced) {
  const victory = fx.kind === "won",
    defeat = fx.kind === "lost";
  const colors = defeat ? ["#8b7076", "#a9918d"] : ["#f4c982", "#fff1be"];
  for (let i = 0; i < (victory ? 22 : 12); i++) {
    const spread = ((i % 7) - 3) * (victory ? 8 : 4);
    const travel = reduced ? 0.55 : t;
    const x = fx.x + spread * travel + ((i % 3) - 1) * 2,
      y = fx.y - 5 - (8 + (i % 6) * 5) * travel + (defeat ? 17 : 7) * travel * travel;
    rect(c, x, y, i % 3 === 0 ? 3 : 1, 2, colors[i % 2]);
  }
}
function magicLine(c, fx, flicker) {
  const { x, y, toX, toY, kind } = fx;
  const col = SPELL_COLORS[kind];
  if (kind === "lightning") {
    const midX = (x + toX) / 2,
      midY = (y + toY) / 2;
    pixels(c, x, y, midX - 3, midY + flicker, col);
    pixels(c, midX - 3, midY + flicker, midX + 4, midY - flicker, "#fff6c5");
    pixels(c, midX + 4, midY - flicker, toX, toY, col);
  } else {
    pixels(c, x, y, (x + toX) / 2, (y + toY) / 2 - 4, col);
    pixels(c, (x + toX) / 2, (y + toY) / 2 - 4, toX, toY, col);
  }
}

function spellProjectile(c, spell, reduced) {
  const t = spell.age / spell.duration;
  const x = spell.x + (spell.toX - spell.x) * t;
  const y = spell.y + (spell.toY - spell.y) * t - Math.sin(t * Math.PI) * 12;
  const col = SPELL_COLORS[spell.kind];
  if (!reduced) pixels(c, x - Math.sign(spell.toX - spell.x) * 10, y - 2, x, y, col);
  rect(c, x - 3, y - 3, 6, 6, col);
  rect(c, x - 1, y - 2, 3, 4, "#fff5e5");
}

const bossPalette = {
  judgment: "#f3a0be",
  honorGuard: "#cfaaef",
  thunderMark: "#f1d885",
  stormFront: "#9fd7ff",
  faultLine: "#f9ae77",
  vault: "#ffcf93",
  dragonBreath: "#ff946a",
  meteorShower: "#f4a181",
};

function groundZone(c, zone, color, progress, strike = false) {
  const y = 176,
    r = zone.radius;
  c.save();
  c.globalAlpha = strike ? 0.36 : 0.28 + progress * 0.2;
  c.fillStyle = color;
  if (zone.shape === "circle") {
    c.beginPath();
    c.ellipse(zone.x, y, r, 10, 0, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = strike ? 0.65 : 0.75;
    c.strokeStyle = color;
    c.lineWidth = 1.5;
    c.stroke();
  } else if (zone.shape === "fan") {
    c.beginPath();
    c.moveTo(zone.x, y - 4);
    c.lineTo(zone.toX, y - 13);
    c.lineTo(zone.toX, y + 9);
    c.closePath();
    c.fill();
  } else {
    rect(c, zone.x, y - 8, zone.toX - zone.x, 17, color);
  }
  c.globalAlpha = strike ? 0.87 : 0.7 + progress * 0.3;
  const left = zone.shape === "circle" ? zone.x - r : zone.x;
  const right = zone.shape === "circle" ? zone.x + r : zone.toX;
  pixels(c, left, y + 11, right, y + 11, color, 2);
  for (const x of [left, right]) rect(c, x - 1, y + 3, 2, 9, color);
  if (!strike) {
    const middle = (left + right) / 2;
    rect(c, middle - 1, y - 6, 3, 7, color);
    rect(c, middle - 1, y + 2, 3, 2, color);
    rect(c, left, y + 14, (right - left) * progress, 2, "#ffe9bf");
  }
  c.restore();
}

function bossTelegraph(c, enemy) {
  const cast = enemy.bossCast;
  const charge = 1 - cast.left / cast.duration;
  const color = bossPalette[cast.move];
  for (const zone of cast.zones) groundZone(c, zone, color, charge);
  const x = enemy.x,
    y = enemyY(enemy, 0) - enemy.radius - 12;
  rect(c, x - 15, y, 30, 4, "#403044");
  rect(c, x - 15, y, 30 * charge, 4, color);
}

function elementArcs(c, fx, t, reduced) {
  const type = fx.kind,
    wind = type === "hurricane",
    cloud = type === "storm";
  const color = wind
    ? "#a4ddd5"
    : cloud
      ? "#b4a9ed"
      : type === "frostImpact"
        ? "#bcefff"
        : type === "flameImpact"
          ? "#ffa361"
          : "#ffe68f";
  const expansion = reduced ? 0.65 : 0.3 + 0.7 * t;
  if (wind || cloud) {
    for (let arm = 0; arm < 3; arm++) {
      for (let i = 1; i < 13; i++) {
        const a = i * 0.24 + (arm * Math.PI * 2) / 3 + (reduced ? 0 : t * 3),
          r = fx.radius * (0.13 + i * 0.054) * expansion;
        rect(c, fx.x + Math.cos(a) * r, fx.y + Math.sin(a) * r * 0.65, 3, 1 + (i % 2), color);
      }
    }
    if (cloud) rect(c, fx.x - 30, fx.y - 32, 60, 2, color);
    return;
  }
  if (type === "stormStrike" || type === "lightningImpact") {
    const high = type === "stormStrike" ? 61 : 32;
    const offset = reduced ? 4 : 4 + (Math.floor(11 * t) % 9);
    pixels(c, fx.x + offset, fx.y - high, fx.x - 6, fx.y - 18, color, 2);
    pixels(c, fx.x - 6, fx.y - 18, fx.x + 6, fx.y - 20, "#fff3c9", 2);
    pixels(c, fx.x + 6, fx.y - 20, fx.x, fx.y, color, 2);
    pixels(c, fx.x - 6, fx.y - 18, fx.x - 16, fx.y - 7, color);
    pixels(c, fx.x + 6, fx.y - 20, fx.x + 17, fx.y - 9, color);
    return;
  }
  for (let i = 0; i < 7; i++) {
    const angle = (2 * Math.PI * i) / 7,
      r = fx.radius * expansion;
    const x = fx.x + Math.cos(angle) * r,
      y = fx.y + Math.sin(angle) * r * 0.82;
    if (type === "frostImpact") {
      pixels(c, fx.x, fx.y, x, y, color);
      pixels(c, x, y, x + 3, y - 4, "#e9fbff");
    } else {
      const rise = reduced ? 0 : t * 9;
      rect(c, x, y - rise, i % 3 === 0 ? 3 : 2, 4, color);
      rect(c, x + 1, y - 1 - rise, 1, 2, "#ffe1a0");
    }
  }
}

function arrowTrail(c, arrow, dx, dy, reduced) {
  if (!arrow.element || reduced) return;
  const back = (distance, side = 0) => [
    arrow.x - dx * distance - dy * side,
    arrow.y - dy * distance + dx * side,
  ];
  const color = SPELL_COLORS[arrow.element];
  if (arrow.element === "flame") {
    pixels(c, ...back(25, 2), ...back(6), color, 2);
    for (let i = 0; i < 4; i++) {
      const [x, y] = back(11 + 5 * i, i % 2 ? -4 : 4);
      rect(c, x, y, 2, 2, "#ffc680");
    }
  } else if (arrow.element === "frost") {
    for (let i = 0; i < 4; i++) {
      const [x, y] = back(8 + 5 * i, i % 2 ? -3 : 3);
      pixels(c, x - 2, y + 2, x + 2, y - 2, color);
      rect(c, x, y, 1, 1, "#effcff");
    }
  } else {
    pixels(c, ...back(25), ...back(20, -3), color);
    pixels(c, ...back(20, -3), ...back(14, 4), color);
    pixels(c, ...back(14, 4), ...back(9, -2), "#fff4b7");
    pixels(c, ...back(9, -2), ...back(5), color);
  }
}

function effect(c, fx, reduced) {
  const t = 1 - fx.life / fx.duration,
    frost = fx.kind === "frost";
  const r = fx.radius * (reduced ? 0.8 : 0.2 + 0.8 * t);
  const col = frost
    ? "#c8ffff"
    : ({
        iceArrow: SPELL_COLORS.frost,
        warning: SPELL_COLORS.enemySpell,
        ...SPELL_COLORS,
        breach: "#d29885",
        fire: "#f79255",
        hex: "#c6aaec",
        stone: "#d7baa2",
        charge: "#a9ddd4",
      }[fx.kind] ?? "#ffd58b");
  c.globalAlpha = Math.min(1, (fx.life / fx.duration) * 3);
  if (fx.shape) {
    groundZone(c, fx, bossPalette[fx.kind], t, true);
    elementArcs(c, { ...fx, kind: fx.kind.includes("storm") ? "stormStrike" : "flameImpact" }, t, reduced);
  } else if (
    ["hurricane", "storm", "stormStrike", "flameImpact", "frostImpact", "lightningImpact"].includes(fx.kind)
  ) {
    elementArcs(c, fx, t, reduced);
  } else if (fx.toX !== undefined) {
    magicLine(c, fx, reduced ? 3 : 2 + (Math.floor(t * 13) % 5));
  } else if (fx.kind === "warning") {
    const span = fx.radius * (reduced ? 1 : Math.max(0.35, t));
    pixels(c, fx.x - span, fx.y + 5, fx.x + span, fx.y + 5, col);
    for (const side of [-1, 1]) rect(c, fx.x + span * side - 1, fx.y + 1, 2, 5, col);
  } else if (["watch", "clear", "won", "lost"].includes(fx.kind)) {
    bells(c, fx, t, reduced);
  } else if (frost) {
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        b = ((i + 1) * 2 * Math.PI) / count;
      pixels(
        c,
        fx.x + r * Math.cos(a),
        fx.y + r * Math.sin(a),
        fx.x + r * Math.cos(b),
        fx.y + r * Math.sin(b),
        "#94ccd8",
      );
    }
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        dx = Math.cos(a),
        dy = Math.sin(a);
      const arm = r * 0.68,
        endX = fx.x + arm * dx,
        endY = fx.y + arm * dy;
      pixels(c, fx.x + dx * 4, fx.y + dy * 4, endX, endY, col);
      for (const side of [-1, 1]) {
        const b = a + side * 0.68;
        pixels(
          c,
          fx.x + arm * 0.58 * dx,
          fx.y + arm * 0.58 * dy,
          fx.x + arm * 0.58 * dx + Math.cos(b) * arm * 0.32,
          fx.y + arm * 0.58 * dy + Math.sin(b) * arm * 0.32,
          col,
        );
      }
    }
  } else {
    const count = fx.kind === "loose" ? 3 : fx.kind === "hit" ? 5 : 9;
    for (let i = 0; i < count; i++) {
      const a = (i * 2 * Math.PI) / count,
        dx = Math.cos(a),
        dy = Math.sin(a);
      const fall = reduced ? 0 : t * t * (fx.kind === "breach" ? 13 : 5);
      const x = fx.x + dx * r,
        y = fx.y + dy * r + fall;
      pixels(c, x - dx * 3, y - dy * 3, x, y, i % 3 === 0 ? "#fff1bd" : col, fx.kind === "breach" ? 2 : 1);
    }
    if (fx.points) {
      c.font = "bold 8px monospace";
      c.textAlign = "center";
      const y = Math.round(fx.y - 13 - (reduced ? 0 : t * 9));
      c.fillStyle = "#453447";
      c.fillText("+" + fx.points, Math.round(fx.x) + 1, y + 1);
      c.fillStyle = col;
      c.fillText("+" + fx.points, Math.round(fx.x), y);
    }
  }
  c.globalAlpha = 1;
}
export function scene(canvas) {
  const c = canvas.getContext("2d"),
    backgrounds = new Map();
  return function paint(s, time, reduced) {
    const region = SITES[s.castle].region;
    if (!backgrounds.has(region)) backgrounds.set(region, landscape(regions[region]));
    c.imageSmoothingEnabled = false;
    c.drawImage(backgrounds.get(region), 0, 0);
    c.save();
    c.translate(0, -VIEW_TOP);
    for (const enemy of s.enemies) if (enemy.bossCast) bossTelegraph(c, enemy);
    if (s.phase === "ready") {
      for (const [id, kind, x, radius] of [
        [0, "moss", 60, 8],
        [1, "moss", 99, 8],
        [2, "moth", 132, 8],
      ])
        monster(c, { id, kind, x, radius, hp: 2, maxHp: 2 }, time, reduced);
    }
    for (const unit of s.defenses)
      if (unit.kind !== "archer" && !unit.resting && !unit.captor) {
        c.globalAlpha = unit.spirit ? 0.48 : 1;
        defense(c, unit, time, !reduced && s.phase === "battle");
        c.globalAlpha = 1;
        if (unit.veteran) rect(c, unit.x - 2, 148, 4, 3, "#ffe594");
        if (unit.shield || (s.orders.shields && unit.kind === "infantry"))
          rect(c, unit.x - 11, 157, 3, 16, "#95e0f6");
      }
    if (s.phase === "battle" || s.phase === "paused") convoy(c, s.escort, s.event === "caravan");
    for (const e of s.enemies) {
      if (s.weather === "mist" && e.x < 165 && !e.boss && !e.flash && !e.slow) continue;
      if (e.dig > 0) {
        rect(c, e.x - 13, 175, 26, 3, "#873a39");
        rect(c, e.x - 12, 175, 24 * (1 - e.dig / 2.6), 2, "#ffc366");
        rect(c, e.x - 1, 158, 3, 9, "#ffca7f");
        rect(c, e.x - 1, 169, 3, 3, "#ffca7f");
        continue;
      }
      monster(c, e, time, reduced);
      const y = enemyY(e, time),
        spot = weakSpot(e, y);
      if (e.boss || Math.hypot(e.x - s.aim.x, y - s.aim.y) < 48) {
        rect(c, spot.x - 2, spot.y - 2, 5, 5, "#932c37");
        rect(c, spot.x - 1, spot.y - 1, 3, 3, "#ffe59b");
      }
      if (e.wings > 0)
        for (const d of [-1, 1]) {
          const h = 8 + (reduced ? 0 : Math.sin(time * 7) * 8);
          for (let i = 0; i < 20; i++)
            rect(c, e.x + d * (12 + i), y - 4 - (i * h) / 19, 2, Math.ceil((20 - i) * 0.56), "#ae5863");
        }
      if (e.cloud) {
        const { x, y } = e.cloud;
        rect(c, x - 20, y - 5, 40, 11, "#534675");
        rect(c, x - 14, y - 10, 25, 7, "#877795");
        pixels(c, x - 2, y - 5, x + 3, y + 9, "#ffdd83", 3);
      }
      if (e.snatch) {
        const u = s.defenses.find((u) => u.captor === e.id + 1);
        if (u) sprite(c, u.kind, e.x - 5, y + 10, 1, "base", 0, u.slot, u.rank);
      }
    }
    c.save();
    const breach = s.effects.find((f) => f.kind === "breach");
    if (s.bellFlash && !reduced) c.translate(Math.round(Math.sin(time * 40) * s.bellFlash * 2), 0);
    bastion(c, s.castle, reduced ? 0 : time, reduced ? 0 : s.bellFlash);
    if (breach && !reduced) c.translate(Math.round(Math.sin(breach.life * 60) * breach.life * 5), 0);
    c.save();
    c.translate(WALL_SHIFT, 0);
    tower(c, s, time, reduced);
    c.restore();
    paintArcher(c, BOW, s, reduced);
    for (const unit of s.defenses) {
      if (unit.kind === "archer" && !unit.resting)
        paintArcher(c, ARCHER_POSTS[unit.slot], s, reduced, unit.slot);
    }
    atmosphere(c, reduced ? 0 : time);
    c.restore();
    for (const stone of s.stones) {
      const progress = stone.age / stone.duration;
      const x = stone.x + (stone.target - stone.x) * progress;
      const y = 158 - Math.sin(Math.PI * progress) * 71 + 10 * progress;
      rect(c, x - 3, y - 3, 6, 6, "#877670");
      rect(c, x - 2, y - 3, 4, 2, "#d7baa2");
    }
    for (const spell of s.spells) spellProjectile(c, spell, reduced);
    for (const a of s.arrows) {
      const len = Math.hypot(a.vx, a.vy),
        dx = a.vx / len,
        dy = a.vy / len;
      if (!reduced && a.power > 0.5)
        pixels(c, a.x - dx * 20, a.y - dy * 20, a.x - dx * 10, a.y - dy * 10, "#d99c79");
      const ally = a.source === "garrison";
      const color = SPELL_COLORS[a.element] ?? (ally ? "#ead9ac" : "#ffe3ac");
      arrowTrail(c, a, dx, dy, reduced);
      pixels(c, a.x - dx * 11, a.y - dy * 11, a.x, a.y, color);
      rect(c, a.x - dx * 11, a.y - dy * 11, 3, 2, ally ? "#aab9a1" : "#e18c72");
    }
    if (s.phase === "battle" || s.phase === "paused") atmosphereOverlay(c, s, time, reduced);
    for (const fx of s.effects) effect(c, fx, reduced);
    if (s.phase === "battle") {
      const perfect = s.charge !== null && s.drawTime >= 0.6 && s.drawTime <= 0.81;
      const x = s.aim.x,
        y = s.aim.y,
        col = s.charge === null ? "#fcebc7" : perfect ? "#7affdf" : "#ffe080";
      if (perfect) for (const d of [-1, 1]) rect(c, x + d * 9 - 1, y - 1, 3, 3, col);
      const gap = 7 - Math.round((s.charge || 0) * 3);
      for (const d of [-1, 1]) {
        rect(c, x + d * gap - 1, y, 3, 1, col);
        rect(c, x, y + d * gap - 1, 1, 3, col);
      }
      if (s.charge !== null) {
        rect(c, x - 9, y + 11, 18, 2, "#41384e");
        rect(c, x - 9, y + 11, Math.round(18 * s.charge), 2, col);
      }
    }
    c.restore();
  };
}

export function portrait(canvas, kind) {
  const c = canvas.getContext("2d"),
    scale = kind === "wyrm" ? 1 : 2;
  c.imageSmoothingEnabled = false;
  sprite(
    c,
    kind,
    (canvas.width - scale * spriteWidth(kind)) / 2,
    (canvas.height - scale * sprites[kind].length) / 2,
    scale,
  );
}

const tiles = {
  crest: [
    "  x  x  x  ",
    "  xxxxxx x ",
    "  xxxxxxxx ",
    "   xxxxxx  ",
    "    xxxx   ",
    "    x  x   ",
    "    x  x   ",
    "   xx  xx  ",
    "  xxx  xxx ",
  ],
  bow: [
    "      xx   ",
    "     x  x  ",
    "    x    x ",
    "   x     x ",
    "  x     x  ",
    " x    xx   ",
    "xxxxx      ",
    "  xx       ",
  ],
  keep: [" x  x  x ", " xxxxxxx ", "  xxxxx  ", "  xx xx  ", "  xxxxx  ", "  xx xx  ", " xxx xxx "],
  archer: [
    "    xxx  ",
    "   xxxx  ",
    "   xx  x ",
    "  xxx   x",
    " xxxxx  x",
    "  xxx xx ",
    "  x x    ",
    " xx xx   ",
  ],
  catapult: ["x        ", " x       ", "  x    xx", "   xxxxx ", "     xx  ", " xxxxxxxx", " xx   xx "],
  barricade: [" x  x  x ", "xxx x xxx", "xxxxxxxxx", " x  x  x ", "xxxxxxxxx", " x  x  x "],
  cavalry: ["      x  ", "  xx xxx ", " xxxxxxx ", "xxxxxxxx ", " xxxxxx x", " xx xx  x", "x    x   "],
  infantry: [
    "   xx   x",
    "  xxxx  x",
    "  xxxx  x",
    "xxxxxx  x",
    "xxxxxxx x",
    " xx xx xx",
    "   xx   x",
    "  xx xx  ",
  ],
  rune: [
    "    x    ",
    "  x x x  ",
    "   xxx   ",
    "x   x   x",
    " xxxxxxx ",
    "x   x   x",
    "   xxx   ",
    "  x x x  ",
    "    x    ",
  ],
};
export function icon(canvas, key) {
  const c = canvas.getContext("2d"),
    rows = tiles[key];
  const dx = Math.floor((canvas.width - rows[0].length) / 2),
    dy = Math.floor((canvas.height - rows.length) / 2);
  c.fillStyle = key === "rune" ? "#a6d6d5" : key === "keep" ? "#d0aaa2" : "#eccc8b";
  rows.forEach((row, y) =>
    Array.from(row).forEach((p, x) => {
      if (p === "x") c.fillRect(dx + x, dy + y, 1, 1);
    }),
  );
}

export function stockPortrait(canvas, kind, rank = 1) {
  const c = canvas.getContext("2d"),
    { width, height } = canvas;
  c.clearRect(0, 0, width, height);
  c.imageSmoothingEnabled = false;
  rect(c, width / 2 - 22, height - 8, 44, 2, "#493947");
  if (sprites[kind] && !MONSTERS[kind]) {
    const scale = width < 60 ? 2 : 3;
    sprite(
      c,
      kind,
      width / 2 - (spriteWidth(kind) * scale) / 2,
      height - 9 - sprites[kind].length * scale,
      scale,
      "base",
      0,
      0,
      rank,
    );
  } else if (SPELL_COLORS[kind] || kind === "plain") {
    const color = SPELL_COLORS[kind] ?? "#e8c187",
      y = height / 2;
    pixels(c, width / 2 - 18, y + 9, width / 2 + 16, y - 9, color, 2);
    pixels(c, width / 2 + 6, y - 9, width / 2 + 18, y - 10, color, 2);
    pixels(c, width / 2 + 17, y - 10, width / 2 + 13, y, color, 2);
    if (kind !== "plain") {
      for (const [x, offset] of [
        [-15, -6],
        [-4, 7],
        [8, -15],
        [16, 6],
      ]) {
        rect(c, width / 2 + x, y + offset, 2, 2, color);
      }
    }
  } else {
    const tile = document.createElement("canvas");
    tile.width = tile.height = 14;
    icon(tile, kind);
    c.clearRect(0, 0, width, height);
    c.imageSmoothingEnabled = false;
    c.drawImage(tile, width / 2 - 21, height / 2 - 21, 42, 42);
  }
}
