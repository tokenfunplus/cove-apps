import { ROADS, SITES } from "./expedition.js";

function block(c, x, y, w, h, ink) {
  c.fillStyle = ink;
  c.fillRect(Math.round(x), Math.round(y), w, h);
}
function trail(c, x, y, x1, y1, ink) {
  for (let i = 0; i < 140; i++) {
    const t = i / 140;
    if (i % 8 < 5) block(c, x + (x1 - x) * t, y + (y1 - y) * t + Math.sin(t * 9) * 3, 2, 2, ink);
  }
}
function evergreen(c, x, y, n, ink) {
  block(c, x, y, 2, n, ink);
  for (let i = 1; i < n - 1; i += 2) block(c, x - (i >> 2), y + i, 2 + (i >> 2) * 2, 2, ink);
}
function keep(c, x, y, key, lit) {
  const color = SITES[key].color;
  c.save();
  c.translate(x, y);
  if (!lit) c.globalAlpha = 0.6;
  const wall = lit ? "#d6ba8c" : "#ad9c84",
    shade = "#554455";
  block(c, -19, 6, 38, 3, "#151c2a");
  for (const i of [-1, 0, 1]) {
    const top = i === 0 ? -14 : -7;
    const left = i * 10 - 5;
    block(c, left, top, 11, 6 - top, wall);
    block(c, left + 7, top, 4, 6 - top, shade);
    block(c, left + 3, top + 2, 2, 4, lit ? "#fff0a2" : shade);
    if (["peak", "wave"].includes(SITES[key].crest) || i === 0) {
      for (let j = 0; j < 7; j++) block(c, left - 1 + j, top - j - 1, 13 - 2 * j, 1, color);
    } else {
      for (let j = 0; j < 3; j++) block(c, left + 4 * j, top - 3, 3, 3, color);
    }
  }
  block(c, -3, 0, 5, 6, shade);
  block(c, 0, -30, 1, 10, wall);
  block(c, 1, -30, 10, 5, color);
  if (lit) {
    block(c, -16, 8, 32, 1, "#ffd690");
    for (let i = 0; i < 5; i++) block(c, -3 + i, 13 + i, 7 - 2 * i, 1, "#ffd690");
  }
  c.restore();
}
export function drawRoad(canvas, run, sites) {
  const c = canvas.getContext("2d");
  const small = canvas.clientWidth < 480;
  canvas.height = small ? 345 : 151;
  const nodes = {};
  const ink = "#202734";
  block(c, 0, 0, 640, canvas.height, ink);
  for (let i = 0; i < 115; i++) {
    const x = (i * 257) % 640,
      y = (i * 53) % canvas.height;
    evergreen(c, x, y, 5 + (i % 12), i % 2 ? "#303a40" : "#29363e");
  }
  for (let i = 0; i < canvas.height; i++) {
    const x = 247 + Math.sin(i * 0.047) * 12 + Math.cos(i * 0.13) * 3;
    block(c, x, i, 12, 1, "#33475a");
    block(c, x + 3, i, 2, 1, "#435462");
  }
  for (let i = 0; i < 14; i++) {
    const x = 372 + i * 17,
      y = 72 + (i % 4) * 6;
    for (let j = 0; j < 14; j++) block(c, x - j, y + j, 1 + j * 2, 1, j < 3 ? "#635a65" : "#38394b");
  }
  const hot = new Set([...run.path, ...run.forks]);
  ROADS.forEach(({ sites }, col) =>
    sites.forEach((key, row) => {
      const stops = [
        [91, 143],
        [218, 53],
        [218, 245],
        [323, 143],
        [332, 301],
        [437, 53],
        [479, 237],
        [554, 143],
      ];
      nodes[key] = small
        ? stops[Object.keys(nodes).length]
        : [56 + col * 132, sites.length === 1 ? 78 : row ? 114 : 44];
      if (col)
        for (const from of ROADS[col - 1].sites)
          trail(c, ...nodes[from], ...nodes[key], hot.has(from) && hot.has(key) ? "#efbd79" : "#746458");
    }),
  );
  for (const [key, [x, y]] of Object.entries(nodes)) {
    keep(c, x, y, key, hot.has(key));
    const name = sites[key].name;
    c.font = small ? "bold 20px Georgia" : "bold 12px Georgia";
    c.textAlign = "center";
    const w = Math.min(small ? 152 : 110, Math.ceil(c.measureText(name).width) + 10);
    block(c, x - w / 2, y + 17, w, small ? 24 : 16, ink);
    c.fillStyle = hot.has(key) ? "#ffdda4" : "#c4b8ae";
    c.fillText(name, x, y + (small ? 35 : 29), w - 6);
  }
}
export function bastion(c, key, time, flash) {
  const { crest, color } = SITES[key];
  const n = Object.keys(SITES).indexOf(key);
  for (let i = 0; i < 2; i++) {
    const x = 676 + i * 28,
      top = 61 - ((n * 7 + i * 17) % 26);
    block(c, x, top, 17, 42 + (61 - top), "#55485d");
    block(c, x, top, 5, 42 + (61 - top), "#796679");
    for (let y = top + 5; y < 96; y += 12) block(c, x + 7, y, 3, 6, flash ? "#ffee99" : "#ce8f68");
    if (crest === "peak" || crest === "wave" || !i) {
      for (let j = 0; j < 12; j++) block(c, x - 3 + j, top - j, 23 - j * 2, 1, color);
    } else {
      for (let j = 0; j < 4; j++) block(c, x + j * 5, top - 4, 3, 5, color);
    }
    if (crest === "star" || crest === "bell") {
      block(c, x + 7, top - 21, 2, 10, color);
      block(c, x + 4, top - 18, 8, 2, color);
    }
  }
  const x = 684 + Math.sin(time * 14) * flash * 2;
  block(c, x - 6, 60, 12, 8, "#392e3a");
  block(c, x - 3, 57, 6, 7, "#f4be63");
  block(c, x - 5, 63, 10, 2, "#ffe4a1");
  block(c, x - 1, 65, 2, 2, "#df9a54");
}
export function atmosphereOverlay(c, s, time, reduced) {
  const t = reduced ? 0 : time;
  if (s.weather === "rain")
    for (let i = 0; i < 92; i++) {
      const x = (i * 47 + 7000 - ((t * 55) % 720)) % 720,
        y = -72 + ((i * 97 + t * 154) % 312);
      block(c, x, y, 1, 4, "#bfdaef91");
      block(c, x - 1, y + 4, 1, 3, "#bfdaef91");
    }
  if (s.weather === "blood") {
    block(c, 0, -72, 720, 312, "#a617292f");
    for (let i = -20; i <= 20; i++) {
      const w = Math.floor(Math.sqrt(405 - i * i));
      const x = s.castle === "dusk" || s.castle === "grove" ? 435 : 356;
      block(c, x - w, 65 + i, w * 2, 1, "#db6358");
    }
  }
  if (s.weather === "mist")
    for (let i = 0; i < 12; i++) {
      block(c, -15, 85 + i * 9, 175 + Math.round(30 * Math.sin(i + t)), 10, "#adc4cc78");
      block(c, -20, 85 + i * 9, 240 + Math.round(24 * Math.cos(i + t)), 10, "#adc4cc46");
    }
  if (s.bellFlash > 0) {
    c.save();
    c.globalAlpha = Math.min(1, s.bellFlash);
    block(c, 0, -72, 720, 312, "#ffcf651a");
    for (let i = 0; i < 10; i++) {
      const x = 615 - 12 * i - (1.6 - s.bellFlash) * 70,
        y = 47 - 7 * (i % 4) - (1.6 - s.bellFlash) * 50;
      const flap = Math.round(Math.cos(t * 16 + i) * 2);
      block(c, x, y, 3, 2, "#312836");
      block(c, x - 3, y + flap, 3, 1, "#312836");
      block(c, x + 3, y + flap, 3, 1, "#312836");
    }
    c.restore();
  }
}
export function convoy(c, cart, wagon) {
  if (!cart || !cart.hp || cart.saved) return;
  const x = cart.x;
  if (wagon) {
    block(c, x - 10, 156, 20, 12, "#774536");
    block(c, x - 8, 151, 16, 9, "#f5dcab");
    block(c, x - 5, 149, 10, 3, "#f5dcab");
    for (const dx of [-9, 4]) block(c, x + dx, 166, 6, 6, "#3d3137");
  } else
    for (const dx of [-10, 0, 8]) {
      block(c, x + dx, 157, 5, 6, "#efd7a2");
      block(c, x + dx - 1, 163, 7, 9, "#62a9a5");
      block(c, x + dx, 171, 4, 4, "#483949");
    }
  for (let i = 0; i < cart.hp; i++) block(c, x - 8 + i * 6, 143, 5, 3, "#a7ffd8");
}
