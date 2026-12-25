"use strict";
// A cut-paper rostrum. Every exposure stores its joint pose and transform.
const paperBackdrops = [];
function board(w = 1280, h = 720) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function paperArt(g, f, background) {
  const night = f.puppet === 1;
  function path(color, s) {
    g.fillStyle = color;
    g.fill(new Path2D(s));
  }
  function dot(c, x, y, w, h = w) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, 7);
    g.fill();
  }
  function rect(c, x, y, w, h, r = 0) {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  }
  function shade(y) {
    g.shadowColor = "#170f30a6";
    g.shadowBlur = y * 1.3;
    g.shadowOffsetY = y;
    g.shadowOffsetX = y * 0.4;
  }
  function rotate(x, y, a, draw) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    draw();
    g.restore();
  }
  const ink = "#172638",
    ivory = "#FFF3D0",
    red = "#F44326",
    gold = "#FFBB32",
    ice = "#7ADAD4";
  g.save();
  if (background) {
    let seed = 91;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const grad = g.createLinearGradient(0, 0, 300, 720);
    grad.addColorStop(0, night ? "#141e42" : "#f8917b");
    grad.addColorStop(1, night ? "#485592" : "#ffd3a4");
    rect(grad, 0, 0, 1280, 720);
    shade(11);
    if (night) {
      for (let i = 0; i < 111; i++) {
        const x = rand() * 1280,
          y = rand() * 680,
          r = 1 + rand() ** 4 * 5;
        dot(ivory, x, y, r);
        if (r > 4) {
          dot(ivory, x, y, 1, 14);
          dot(ivory, x, y, 11, 1);
        }
      }
      rotate(1043, 182, -0.39, () => {
        dot(gold, 0, 0, 107);
        dot("#EF8342", 0, 24, 95, 78);
        dot("#FFD15D", 0, -26, 101, 40);
        path(
          "#E99977",
          "M-101 -26 Q-261 -3 -181 25 Q-115 50 120 39 Q278 19 99 -32 Q224 12 81 12 Q-255 18 -101 -26",
        );
      });
      dot(ice, 204, 388, 44);
      dot("#3994a7", 186, 395, 15);
      for (let j = 0; j < 2; j++) {
        const c = j ? "#efcf96" : "#edb388";
        dot(c, 175 + j * 515, 950 - j * 20, 608, 365 - j * 56);
        for (let k = 0; k < 12; k++)
          dot(
            j ? "#dbaf78" : "#d99c64",
            rand() * 1160,
            668 + rand() * 78,
            14 + rand() * 38,
            8,
          );
      }
    } else {
      dot(ivory, 893, 222, 168);
      for (let i = 0; i < 7; i++) {
        let x = i * 210,
          y = 150 + rand() * 360;
        shade(6);
        dot(i % 2 ? "#e9604e" : "#f38857", x, y + 400, 240, 389);
      }
      path(ice, "M0 524Q330 388 773 500T1280 467V720H0Z");
      path("#279698", "M0 569Q330 466 773 552T1280 517V720H0Z");
      path("#145461", "M0 599Q380 571 746 607T1280 587V720H0Z");
      for (let i = 0; i < 98; i++)
        dot("#83cbb1", rand() * 1280, 615 + rand() * 104, rand() * 16, 3);
      for (let i = 0; i < 25; i++)
        rotate(rand() * 1280, 680 + rand() * 80, rand() - 0.5, () =>
          dot(ink, 0, 0, 19, 44 + rand() * 80),
        );
    }
    shade(0);
    for (let i = 0; i < 49000; i++) {
      g.globalAlpha = rand() * 0.105;
      rect(i % 2 ? "#FFF" : "#000", rand() * 1280, rand() * 720, 1.4, 1.3);
    }
  } else {
    const pose = f.pose || 0;
    g.translate(f.x, f.y);
    g.rotate(((f.r || 0) * Math.PI) / 180);
    g.scale(f.s || 1, f.s || 1);
    shade(13);
    if (night) {
      path("#f4532a", `M-50 92 Q-63 146 0 ${219 + pose * 31} Q64 140 47 91Z`);
      path(gold, `M-28 96 Q-28 158 2 ${177 + pose * 21} Q39 130 28 96Z`);
      path(red, "M-45 1 Q-139 58 -118 158L-58 101H58L118 158Q140 55 45 1Z");
      rect(ink, -53, 88, 106, 31, 7);
      path(ivory, "M-55 90Q-115 -66 0 -203Q120 -60 55 90Z");
      path("#edd5ac", "M0 -201Q73 -33 22 90H55Q119 -72 0 -201");
      shade(4);
      path(red, "M-59 -103Q-43 -153 0 -205Q41 -159 59 -103Q0 -76 -59 -103");
      dot(ink, 0, -15, 46);
      dot(ice, 0, -15, 34);
      dot(ivory, -13, -27, 9);
      rect(red, -62, 58, 124, 16, 5);
    } else {
      const a = pose - 1;
      for (const j of [-1, 1]) {
        rotate(j * 48, 83, -j * a * 0.49, () => {
          rect(ink, -17, 0, 34, 70, 11);
          rect(red, -29, 46, 69, 31, 13);
        });
        rotate(j * 75, 11, -j * (1.1 + a * 0.86), () => {
          rect(ink, -16, 0, 32, 89, 10);
          dot(red, 0, 93, 28);
          dot(gold, 0, 93, 18);
        });
      }
      rect(gold, -85, -32, 170, 155, 35);
      rect(ink, -49, 18, 98, 44, 10);
      for (let i = 0; i < 4; i++)
        rect(i <= pose ? red : ice, -36 + i * 19, 27, 13, 24, 3);
      rect(ink, -6, -191, 12, 60);
      dot(red, 0, -195, 20);
      rect(gold, -136, -151, 272, 141, 36);
      rect(ivory, -128, -149, 253, 115, 34);
      rect(ink, -110, -130, 220, 94, 25);
      shade(0);
      for (const j of [-1, 1])
        dot(ice, j * 46 + 9 * a, -86, 14, pose === 2 ? 3 : 23);
      path(red, "M-13 -71Q0 -44 13 -71Z");
    }
  }
  g.restore();
}
function drawExposure(c, f, img) {
  const g = c.getContext("2d");
  g.save();
  g.scale(c.width / 1280, c.height / 720);
  g.fillStyle = "#191b1b";
  g.fillRect(0, 0, 1280, 720);
  if (f?.actor) {
    drawFelt(g, f, img);
  } else if (f?.puppet) {
    if (!paperBackdrops[f.puppet]) {
      const bg = board();
      paperArt(bg.getContext("2d"), f, true);
      paperBackdrops[f.puppet] = bg;
    }
    g.drawImage(paperBackdrops[f.puppet], 0, 0);
    paperArt(g, f, false);
  } else if (img) {
    g.save();
    g.translate(f.x ?? 640, f.y ?? 360);
    g.rotate(((f.r || 0) * Math.PI) / 180);
    const scale = Math.max(1280 / img.width, 720 / img.height) * (f.s || 1);
    g.drawImage(
      img,
      (-img.width * scale) / 2,
      (-img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    );
    g.restore();
  }
  g.restore();
}
function composite(c, f, img, last, opacity, previous) {
  drawFrame(c, f, img);
  if (last && opacity) {
    const g = c.getContext("2d"),
      scratch = board(c.width, c.height);
    drawFrame(scratch, last, previous);
    g.globalAlpha = opacity;
    g.drawImage(scratch, 0, 0);
    g.globalAlpha = 1;
  }
}
