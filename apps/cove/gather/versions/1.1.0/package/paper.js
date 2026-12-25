"use strict";
const bloom = new Image();
bloom.src = gardenImage;
const colors = [
  ["#f0d0c5", "#843d33"],
  ["#c8dfd0", "#264e47"],
  ["#d0dcec", "#304865"],
  ["#e6cfde", "#733453"],
  ["#f3dca6", "#735320"],
  ["#d7d0ef", "#544871"],
  ["#efd5b6", "#87421e"],
];
function initials(name) {
  let names = name.trim().split(/\s+/);
  return (
    names.length > 1
      ? Array.from(names[0])[0] + Array.from(names.at(-1))[0]
      : Array.from(names[0]).slice(0, 2).join("")
  ).toUpperCase();
}
const palettes = [
  ["#f6f1e5", "#ad8761", "#c2c79d", "#faf5e9", "#773346"],
  ["#f5eee0", "#997457", "#86bab7", "#fff9f1", "#245861"],
  ["#eee9e2", "#9d8673", "#b8b2ab", "#f9f7f3", "#423e45"],
  ["#eee0ce", "#9d633f", "#d48a72", "#fcf0df", "#823629"],
];
function pigment(I, g) {
  return colors[I.groups.indexOf(g.group) % colors.length] || ["#e9e1d5", "#504239"];
}
function art(c, i, x, y, w, h, rotation = 0) {
  if (!bloom.naturalWidth) return;
  let [a, b, d, e] = [
    [0, 0, 612, 607],
    [624, 0, 630, 595],
    [0, 617, 597, 637],
    [600, 746, 654, 352],
  ][i];
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.drawImage(bloom, a, b, d, e, -w / 2, -h / 2, w, h);
  c.restore();
}
function flourishes(c, x, y, l, color) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.lineWidth = 0.9;
  for (let i = 0; i < 2; i++) {
    c.beginPath();
    c.moveTo(9, 0);
    c.lineTo(l, 0);
    c.stroke();
    c.scale(-1, 1);
  }
  c.rotate(Math.PI / 4);
  c.strokeRect(-3, -3, 6, 6);
  c.restore();
}
function letter(c, s, x, y, font, col, max = 999) {
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = col;
  c.font = font;
  c.fillText(s, x, y, max);
  c.restore();
}
function circle(c, x, y, r, fill, stroke, sw = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  paint(c, fill, stroke, sw);
}
function rect(c, x, y, w, h, r, fill, stroke, sw = 1) {
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, r);
  paint(c, fill, stroke, sw);
}
function paint(c, f, s, w) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (s) {
    c.strokeStyle = s;
    c.lineWidth = w;
    c.stroke();
  }
}
function shadow(c, strong = true) {
  let d = c.getTransform().a ** 2 + c.getTransform().b ** 2;
  d = Math.sqrt(d);
  c.shadowBlur = strong ? 9 * d : 0;
  c.shadowOffsetX = strong ? 2 * d : 0;
  c.shadowOffsetY = strong ? 6 * d : 0;
  c.shadowColor = "#49291139";
}
function renderPaper(c, p) {
  let { w, h, theme } = p,
    [paper, gold, green, linen, ink] = palettes[theme];
  c.save();
  const ground = c.createLinearGradient(0, 0, w * 0.32, h);
  ground.addColorStop(0, linen);
  ground.addColorStop(0.55, paper);
  ground.addColorStop(1, paper);
  c.fillStyle = ground;
  c.fillRect(0, 0, w, h);
  c.fillStyle = gold + "0b";
  for (let i = 0; i < w + h; i += 5) {
    c.beginPath();
    c.moveTo(i, -1);
    c.lineTo(i + 1, -1);
    c.lineTo(i - h + 1, h);
    c.lineTo(i - h, h);
    c.fill();
  }
  if (theme === 1) {
    for (let i = 0; i < 15; i++) {
      c.beginPath();
      c.moveTo(0, h);
      for (let j = 0; j <= w; j += 4)
        c.lineTo(j, h - 84 + i * 7 + Math.sin(j / 47 + i * 0.4) * 6 + Math.sin(j / 140) * 18);
      c.lineTo(w, h);
      c.fillStyle = i % 5 ? "#6fb9ba42" : "#ffffffd9";
      c.fill();
    }
  }
  for (let i = 0; i < 4; i++) {
    let x = i % 2 ? w : 0,
      y = i >= 2 ? h : 0;
    let grad = c.createRadialGradient(x, y, 0, x, y, 310);
    grad.addColorStop(0, green + "ad");
    grad.addColorStop(1, green + "00");
    c.fillStyle = grad;
    c.fillRect(x - 310, y - 310, 620, 620);
  }
  c.lineWidth = 0.7;
  c.strokeStyle = gold + "9a";
  for (let inset of [21, 28]) {
    c.beginPath();
    c.roundRect(inset, inset, w - 2 * inset, h - 2 * inset, 9);
    c.stroke();
  }
  c.fillStyle = gold + "39";
  for (let x = 45; x < w - 35; x += 23) for (let y = 42; y < h - 37; y += 23) c.fillRect(x, y, 1.4, 1.4);
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(i % 2 ? w : 0, i >= 2 ? h : 0);
    c.scale(i % 2 ? -1 : 1, i >= 2 ? -1 : 1);
    if (theme !== 2) {
      c.globalAlpha = 0.93;
      art(c, 0, 23, 20, 205, 200, i * 0.68);
      art(c, 0, -19, 135, 129, 128, i);
      art(c, 0, 155, -26, 155, 155, 0.7 * i);
      art(c, 1, 88, 54, 107, 95, i * 0.83);
      art(c, 1, 14, 120, 82, 79, 1.4 * i);
      art(c, 1, 184, 14, 74, 72, i + 0.4);
      art(c, 3, 239, 4, 114, 61, Math.PI);
    } else {
      rect(c, 54, 54, 42, 42, 1, linen, gold);
      art(c, 0, 54, 54, 69, 69);
    }
    c.restore();
  }
  if (theme !== 2) {
    for (let x of [8, w - 8]) {
      art(c, 0, x, h * 0.51, 98, 99);
      art(c, 1, x + 2, h * 0.53, 64, 60);
    }
    c.save();
    c.strokeStyle = "#997656";
    c.lineWidth = 1;
    for (let k of [0, 1]) {
      c.save();
      if (k) {
        c.translate(w, 0);
        c.scale(-1, 1);
      }
      c.beginPath();
      c.moveTo(70, 50);
      c.quadraticCurveTo(w * 0.245, 114, w * 0.395, 33);
      c.stroke();
      for (let j = 1; j < 16; j++) {
        let v = j / 16,
          b = 1 - v,
          x = b * b * 70 + 2 * v * b * w * 0.245 + w * 0.395 * v * v,
          y = b * b * 50 + 2 * v * b * 114 + 33 * v * v;
        circle(c, x, y + 4, 4, "#fff7cf", "#c4915a");
      }
      c.restore();
    }
    c.restore();
  }
  c.restore();
}
function objectArt(c, t, p, idx) {
  const [w, h] = sizes(t),
    [paper, gold, green, linen, ink] = palettes[p.theme];
  c.save();
  c.translate(t.x, t.y);
  c.rotate((t.angle * Math.PI) / 180);
  if (t.seats) {
    let round = t.kind === "round",
      n = t.seats.filter(Boolean).length;
    for (let [x, y, a] of chairs(t)) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      rect(c, 1, 2, 41, 40, 13, "#72533520");
      const wood = c.createLinearGradient(-20, 0, 20, 0);
      for (const [i, col] of [
        [0, "#b7885c"],
        [0.25, "#e3bd8b"],
        [0.55, "#f9deb9"],
        [1, "#bd8959"],
      ])
        wood.addColorStop(i, col);
      rect(c, 0, -1, 40, 39, 13, wood, "#95653f");
      rect(c, 0, -1, 35, 35, 11, "#faeddb", "#9a7353");
      rect(c, 0, -19, 36, 6, 3, "#e2bd8e", "#a87c4c");
      c.restore();
    }
    function top(pad, f, s) {
      if (round) circle(c, 0, 0, w / 2 - pad, f, s);
      else rect(c, 0, 0, w - 2 * pad, h - 2 * pad, 7, f, s);
    }
    shadow(c);
    const cloth = c.createRadialGradient(-6, -12, 3, 0, 0, Math.max(w, h) * 0.58);
    cloth.addColorStop(0, "#fffef7");
    cloth.addColorStop(0.63, linen);
    cloth.addColorStop(1, "#dfc5a0");
    top(0, cloth, gold);
    shadow(c, false);
    top(3, null, gold + "99");
    c.save();
    c.setLineDash([1.1, 2.2]);
    top(5.8, null, gold + "aa");
    c.restore();
    if (round) {
      circle(c, 0, 0, 35, "#fff9ed7a", gold + "65", 0.7);
    }
    for (let [x, y, a] of chairs(t)) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.translate(0, 36);
      circle(c, 0.8, 1.3, 12.1, "#61443920");
      circle(c, 0, 0, 11.7, "#faf7ee", "#cba87e", 1);
      circle(c, 0, 0, 8.4, "#fff", "#d8bea7", 0.7);
      rect(c, 0, 0, 7.2, 15, 1, ["#a4af98", "#89bebb", "#ccc3aa", "#d19380"][p.theme]);
      rect(c, 0, -1, 7.2, 2, 0, "#eed5a0");
      rect(c, -14, 0, 1.6, 16, 0.7, gold);
      rect(c, 14, 0, 1.5, 16, 0.7, gold);
      circle(c, 13, 11, 3.5, "#d6e1dd99", gold, 0.6);
      c.restore();
    }
    if (!round) {
      art(c, 2, -w * 0.36, 0, 35, 35);
      art(c, 2, w * 0.36, 0, 35, 35);
    }
    c.save();
    if (round) c.rotate((-t.angle * Math.PI) / 180);
    if (round) art(c, 3, 0, -25, 63, 33);
    letter(
      c,
      t.name,
      0,
      -1,
      "500 " + (round ? 21 : 18) + "px Display, Georgia",
      "#35251e",
      round ? w * 0.56 : w * 0.53,
    );
    letter(c, n + " / " + t.seats.length, 0, 18, "600 11.5px GatherText, sans-serif", ink);
    c.restore();
  } else {
    switch (t.kind) {
      case "flower":
        art(c, 1, 0, 0, w, h);
        break;
      case "cake":
        shadow(c);
        circle(c, 0, 0, 30, "#fffdf1", gold);
        shadow(c, false);
        circle(c, 0, 0, 23, "#fffbef", "#d6af92");
        circle(c, 0, 0, 15, "#fffdf1", "#d6af92");
        art(c, 2, -7, -7, 22, 22);
        break;
      case "entry":
        rect(c, 0, 0, w, h, 2, paper);
        letter(c, "↑", 0, -10, "20px Georgia", ink);
        letter(c, "E N T R A N C E", 0, 10, "600 11px GatherText", ink, 120);
        art(c, 3, -w * 0.64, 0, 80, 43);
        art(c, 3, w * 0.64, 0, 80, 43);
        break;
      case "dance":
        rect(c, 0, 0, w, h, 1, "#ead9bc", gold);
        c.save();
        c.beginPath();
        c.rect(-w / 2, -h / 2, w, h);
        c.clip();
        c.rotate(Math.PI / 4);
        for (let i = -6; i < 6; i++)
          for (let j = -6; j < 6; j++) {
            c.fillStyle = ["#f0dfc6", "#ead7b9", "#f6e5cc", "#efddc1"][Math.abs((i * 3 + j * 7) % 4)];
            c.fillRect(i * 24, j * 24, 23.5, 23.5);
          }
        c.restore();
        rect(c, 0, 0, w - 10, h - 10, 1, null, gold);
        rect(c, 0, 0, w - 17, h - 17, 1, null, gold + "7a");
        flourishes(c, 0, -29, 39, gold);
        letter(c, t.name, 0, 0, "italic 28px Display,Georgia", ink, w - 23);
        flourishes(c, 0, 29, 39, gold);
        break;
      default:
        shadow(c);
        rect(c, 0, 0, w, h, 6, "#ad8460", "#7c5940");
        shadow(c, false);
        rect(c, 0, 0, w - 9, h - 9, 2, null, "#ebd6ad");
        letter(c, t.name, 0, 0, "italic 23px Display,Georgia", "#fff5e7", w - 22);
        art(c, 2, -w * 0.4, 0, 31, 31);
    }
  }
  c.restore();
}
function marks(c, p, I, mode = 0) {
  for (let t of p.tables)
    chairs(t).forEach(([x, y], j) => {
      let a = (t.angle * Math.PI) / 180;
      c.save();
      c.translate(t.x + x * Math.cos(a) - y * Math.sin(a), t.y + y * Math.cos(a) + x * Math.sin(a));
      let g = I.by.get(t.seats[j]);
      if (g) {
        let [bg, col, label] = seatBadge(g, j, I, mode);
        circle(c, 0, 0, 18, bg, "#fff8ef", 2);
        letter(c, label, 0, 0.5, "600 13px GatherText", col, 31);
        if (g.lock) {
          circle(c, 13, -12, 5.7, "#702b41", "#fffffc", 1.4);
          rect(c, 13, -11.25, 5, 3.8, 1, "#fff9f2");
          c.beginPath();
          c.arc(13, -13, 1.6, Math.PI, 0);
          c.strokeStyle = "#fff9f2";
          c.lineWidth = 0.9;
          c.stroke();
        } else if (g.rsvp === "Pending") circle(c, 13, -12, 4.4, "#b27826", "#fffffc", 1.7);
      } else {
        circle(c, 0, 0, 17, "#fffaf1", "#b59d80");
        letter(c, "+", 0, 0, "22px Arial", "#946856");
      }
      c.restore();
    });
}
function mapCanvas(p, scale = 2, mode = 0) {
  let cv = document.createElement("canvas");
  cv.width = p.w * scale;
  cv.height = p.h * scale;
  let c = cv.getContext("2d");
  c.scale(scale, scale);
  renderPaper(c, p);
  for (let t of [...p.props, ...p.tables]) objectArt(c, t, p);
  marks(c, p, indexPlan(p), mode);
  return cv;
}
