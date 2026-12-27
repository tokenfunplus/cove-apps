(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const machine = $("machine");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const photo = new Image();
  photo.src = "acrylic.png";
  const tau = Math.PI * 2;
  const surface = (w, h = w) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext("2d");
  };
  const layer = (id) => $(id).querySelector("canvas").getContext("2d");
  const gradient = (g, stops) => {
    stops.forEach(([offset, color]) => g.addColorStop(offset, color));
    return g;
  };
  function oval(ctx, x, y, w, h, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, angle, 0, tau);
    ctx.fill();
  }
  function cut(ctx, path, draw) {
    ctx.save();
    ctx.clip(new Path2D(path));
    draw();
    ctx.restore();
  }
  function sprite(ctx, path, x = 0, y = 0, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    cut(ctx, path, () => ctx.drawImage(photo, 0, 0));
    ctx.restore();
  }

  // The molded frame, lens rims, nameplate, switch caps and dial share a material atlas.
  // Interior apertures stay empty so moving parts can be composed independently.
  const perimeter =
    "M16 175 Q23 22 176 9 L282 9 L310 0 H766 L800 9 H1349 Q1508 16 1520 175 V844 Q1510 1002 1351 1008 H176 Q20 1002 16 846 Z";
  const windowPath =
    "M253 551 C92 499 44 276 171 143 C260 49 381 25 515 25 C672 25 785 58 861 149 C986 300 902 500 783 551 Z";
  const door =
    "M242 927 V695 Q242 612 330 606 L704 606 Q791 612 791 695 V927 Q789 954 762 954 H275 Q242 954 242 927 Z";
  const dome = "M240 601 C7 517 -37 113 307 0 H775 C1030 94 1054 503 790 601Z";
  const plate =
    "M1054 266H1394 A65 65 0 0 1 1394 396 L1369 396 Q1390 476 1327 476H1100Q1049 471 1059 396H1054 A65 65 0 0 1 1054 266Z";
  const badge =
    "M965 141 L996 47 Q1024 3 1067 26 L1080 62 Q1093 45 1117 58 Q1133 41 1154 60 Q1185 31 1213 50 L1226 20 Q1268 -17 1294 29 L1294 42 L1370 28 Q1417 49 1372 108 L1413 95 L1424 136 L1455 155 L1418 183 L1408 223 L1378 222 L1366 180 Q1330 248 1283 232 Q1248 294 1211 240 L1180 231 Q1044 309 1067 229 L1096 194 Q1067 200 1062 162 Q963 211 965 141 Z";
  const socket =
    "M199 954 V700 Q199 574 350 574 H685 Q834 574 834 700 V954 Q834 1009 780 1009H250Q199 1009 199 954Z";
  const rotary =
    "M926 716 C926 552 1081 446 1255 479 C1384 504 1428 573 1438 629 L1459 625 L1431 698 L1423 728 C1408 1038 930 1036 926 716Z";
  const wide = {
    jar: [55, 0, 930, 601],
    tray: [231, 597, 570, 370],
    dial: [968, 504, 418, 418],
    screen: [1042, 288, 353, 82],
    edit: [1059, 379, 166, 96],
    history: [1210, 379, 166, 96],
    lampA: [1015, 414, 32, 32],
    lampB: [1392, 414, 32, 32],
    shine: [1338, 99, 115, 115],
  };
  const tall = {
    jar: [49, 2, 930, 601],
    tray: [54, 902, 513, 333],
    dial: [653, 896, 343, 343],
    screen: [518, 615, 447, 104],
    edit: [535, 730, 210, 122],
    history: [726, 730, 210, 122],
    lampA: [485, 774, 40, 40],
    lampB: [961, 774, 40, 40],
    shine: [362, 653, 113, 113],
  };
  function hardware(ctx, portrait) {
    if (!portrait) {
      sprite(ctx, perimeter);
    } else {
      // A narrower mold uses the same corner fasteners and translucent side rails.
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(12, 10, 1086, 1307, 158);
      ctx.clip();
      ctx.drawImage(photo, 842, 380, 69, 526, 0, 0, 1110, 1328);
      ctx.fillStyle = gradient(ctx.createLinearGradient(0, 10, 0, 1317), [
        [0, "#baa1fc"],
        [0.16, "#6523a680"],
        [0.42, "#3e147594"],
        [0.5, "#b676ff90"],
        [0.82, "#421b85a0"],
        [1, "#8052c5"],
      ]);
      ctx.fillRect(0, 0, 1110, 1328);
      for (const x of [0, 1]) {
        ctx.save();
        if (x) {
          ctx.translate(1110, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(photo, 16, 157, 69, 668, 11, 155, 69, 1008);
        ctx.restore();
      }
      for (const [inset, width, color] of [
        [14, 9, "#47127d"],
        [20, 5, "#b876ee"],
        [28, 8, "#e3c8ff"],
        [32, 4, "#fffaff"],
        [39, 6, "#491392"],
        [50, 4, "#da94ff"],
        [64, 7, "#ae78f6"],
      ]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.roundRect(inset, inset, 1110 - inset * 2, 1328 - inset * 2, 170 - inset);
        ctx.stroke();
      }
      for (const x of [112, 998]) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, 104, 35, 0, tau);
        ctx.clip();
        ctx.drawImage(photo, x - 102, 104 - 96);
        ctx.restore();
      }
      ctx.restore();
      ctx.save();
      ctx.translate(40, 0);
      sprite(ctx, dome, -6, 2);
      sprite(ctx, plate, -801, 250, 1.266);
      sprite(ctx, badge, -937, 557, 0.972);
      sprite(ctx, socket, -154, 365, 0.9);
      sprite(ctx, rotary, -141, 483, 0.82);
      ctx.restore();
    }
    ctx.save();
    if (portrait) ctx.translate(40, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.save();
    if (portrait) ctx.translate(-6, 2);
    ctx.fill(new Path2D(windowPath));
    ctx.restore();
    ctx.save();
    if (portrait) {
      ctx.translate(-154, 365);
      ctx.scale(0.9, 0.9);
    }
    ctx.fill(new Path2D(door));
    ctx.restore();
    const layout = portrait ? tall : wide;
    const [x, y, w, h] = layout.screen;
    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 15);
    ctx.fill();
    const [a, b, d] = layout.dial;
    oval(ctx, a + d / 2, b + d / 2, d / 2 - 2, d / 2 - 2, "black");
    for (const id of ["edit", "history"]) {
      const [x, y, w, h] = layout[id];
      ctx.beginPath();
      ctx.roundRect(x + 15, y + 15, w - 30, h - 30, h / 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function layout() {
    const portrait = innerWidth < 0.97 * innerHeight || (innerWidth < 600 && innerWidth < 1.18 * innerHeight);
    const w = portrait ? 1110 : 1536,
      h = portrait ? 1328 : 1024;
    const quick = portrait || innerWidth < 810;
    $("quick").hidden = !quick;
    const width = Math.min(
      w * 1.18,
      innerWidth,
      Math.max(
        quick ? Math.min(innerWidth, 410) : 660,
        ((innerHeight - ($("carry").hidden ? 0 : 55) - (quick ? 74 : 0) - (innerWidth <= 680 ? 113 : 74)) * w) /
          h,
      ),
    );
    Object.assign(machine.style, { width: width + "px", height: (width * h) / w + "px" });
    if ($("housing").width === w) return;
    const ctx = $("housing").getContext("2d");
    ctx.canvas.width = w;
    ctx.canvas.height = h;
    hardware(ctx, portrait);
    for (const [id, [x, y, bw, bh]] of Object.entries(portrait ? tall : wide)) {
      Object.assign($(id).style, {
        left: (100 * (x + (portrait ? 40 : 0))) / w + "%",
        top: (100 * y) / h + "%",
        width: (100 * bw) / w + "%",
        height: (100 * bh) / h + "%",
      });
    }
  }

  // Project the seam between the two plastic shells onto a sphere. The lighting
  // stays fixed in the room while each capsule rolls on its own axis.
  const colors = {
    mint: ["#2be0e1", "#039aa9", "#00565b", "#0e363e"],
    cherry: ["#ff639d", "#ed1765", "#be144b", "#671738"],
    lemon: ["#ffef39", "#ffbc04", "#e6750d", "#9d4133"],
    pink: ["#ff53b5", "#ed1281", "#c20c5d", "#660941"],
    lilac: ["#f8ddff", "#b581dd", "#9764bd", "#503272"],
    pearl: ["#fff7ff", "#e8d5ec", "#bd9fb5", "#715272"],
    rose: ["#ff919b", "#fb556b", "#d02f56", "#802649"],
  };
  const sphere = new Path2D();
  sphere.arc(0, 0, 100, 0, tau);
  function coating(ctx, color) {
    const shades = colors[color];
    return gradient(ctx.createRadialGradient(-21, -67, 3, 0, -24, 129), [
      [0, shades[0]],
      [0.5, shades[1]],
      [0.81, shades[2]],
      [1, shades[3]],
    ]);
  }
  function half(ctx, color, lean) {
    ctx.beginPath();
    ctx.arc(0, 0, 100, Math.PI, tau);
    ctx.bezierCurveTo(98, lean, -98, lean, -100, 0);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(100, 0);
    ctx.bezierCurveTo(98, lean, -98, lean, -100, 0);
    ctx.strokeStyle = "#51134855";
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.translate(0, -1.5);
    ctx.strokeStyle = "#fff9fece";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.translate(0, 1.5);
  }
  const sheen = surface(320);
  function softbox() {
    const ctx = sheen;
    ctx.scale(1.6, 1.6);
    ctx.translate(100, 100);
    ctx.clip(sphere);
    ctx.fillStyle = gradient(ctx.createRadialGradient(1, 3, 55, 1, 3, 102), [
      [0, "#ffd8ff00"],
      [0.68, "#ffd8ff0a"],
      [0.87, "#ffe0ff2e"],
      [1, "#78075726"],
    ]);
    ctx.fillRect(-100, -100, 200, 200);
    ctx.filter = "blur(4px)";
    oval(ctx, -32, 59, 22, 43, "#4a120212", -0.47);
    oval(ctx, 62, 29, 25, 49, "#fca1c41a", -0.04);
    ctx.fillStyle = gradient(ctx.createRadialGradient(-5, -38, 50, 0, -10, 107), [
      [0, "#0d002000"],
      [0.72, "#200f2b25"],
      [0.93, "#5c00201a"],
      [1, "#ffe0ff51"],
    ]);
    ctx.fillRect(-100, -100, 200, 200);
    ctx.filter = "blur(9px)";
    oval(ctx, 43, 80, 58, 17, "#ff82aa73", -0.33);
    oval(ctx, -68, -69, 47, 11, "#fffdffbb", -0.81);
    oval(ctx, -48, 60, 26, 42, "#ff948a45", -0.65);
    oval(ctx, 49, 0, 45, 92, "#f3bfff1c", -0.4);
    ctx.filter = "blur(1.85px)";
    ctx.fillStyle = "#fff9ffdc";
    ctx.fill(
      new Path2D(
        "M -78 -44 Q -71 -53 -58 -64 L -51 -56 Q-60 -48 -70 -37 Z M32 -81 Q59 -76 74 -47 L65 -47 Q56 -67 32 -81Z",
      ),
    );
    ctx.fillStyle = "#ffffff9e";
    ctx.fill(new Path2D("M-39 -47 Q-31 -57 -17 -51 L-8 -43 L-31 -39Z M-87 -18 L-84 -33 L-82 -24 L-86 -12Z"));
    ctx.filter = "none";
    ctx.strokeStyle = "#fff7fdda";
    ctx.lineWidth = 1.3;
    ctx.stroke(new Path2D("M-44 -83 Q-10 -101 34 -88 M78 -51 Q95 -24 95 4"));
    ctx.strokeStyle = "#fffbf6d4";
    ctx.lineWidth = 1;
    ctx.stroke(new Path2D("M-82 -32 Q-76 -52 -57 -65 M55 -62 Q71 -53 78 -33"));
    ctx.filter = "blur(3px)";
    ctx.strokeStyle = "#f7dfff6b";
    ctx.lineWidth = 4;
    ctx.stroke(new Path2D("M-92 -19 Q-100 30 -65 63 M-38 88 Q12 105 47 82"));
  }
  function capsule(ctx, x, y, r, angle, tilt, paint, tri = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r / 100, r / 100);
    ctx.shadowBlur = 23;
    ctx.shadowOffsetY = 11;
    ctx.shadowOffsetX = 4;
    ctx.shadowColor = "#1b0519bb";
    ctx.fillStyle = "#530a32";
    ctx.fill(sphere);
    ctx.shadowColor = "transparent";
    ctx.clip(sphere);
    ctx.fillStyle = coating(ctx, tri ? "rose" : "pearl");
    ctx.fill(sphere);
    // Canvas gradients use the current coordinate space. Counter-rotate the
    // light source inside the shell's frame.
    ctx.rotate(angle);
    const coat = (color) => {
      const [a, b, c, d] = colors[color];
      const turn = (x, y) => [
        x * Math.cos(angle) + y * Math.sin(angle),
        y * Math.cos(angle) - x * Math.sin(angle),
      ];
      return gradient(ctx.createRadialGradient(...turn(-21, -67), 3, ...turn(0, -24), 129), [
        [0, a],
        [0.5, b],
        [0.81, c],
        [1, d],
      ]);
    };
    if (tri) half(ctx, coat("pearl"), tilt + 36);
    half(ctx, coat(paint), tilt - (tri ? 42 : 0));
    ctx.rotate(-angle);
    // Break up the glossy highlights with reflected streaks near the seam.
    ctx.rotate(0.1 * Math.cos(angle));
    ctx.drawImage(sheen.canvas, -100, -100, 200, 200);
    ctx.rotate(-0.1 * Math.cos(angle));
    ctx.fillStyle = gradient(ctx.createRadialGradient(-17, 8, 52, -6, 9, 100), [
      [0, "#ffad3700"],
      [0.81, "#34071718"],
      [1, "#ffd6e840"],
    ]);
    ctx.fillRect(-100, -100, 200, 200);
    ctx.restore();
  }

  const balls = [
    [208, 298, 96, 1.4, "pearl"],
    [350, 217, 102, -1.1, "mint"],
    [639, 164, 94, 2.8, "cherry"],
    [819, 335, 111, -0.5, "lemon"],
    [571, 338, 99, -0.5, "cherry"],
    [228, 388, 101, -0.8, "lemon"],
    [241, 503, 97, -0.1, "pink"],
    [610, 564, 100, 1, "pearl"],
    [810, 340, 108, 2.06, "lemon"],
    [380, 526, 111, 1.68, "mint"],
    [482, 193, 116, 0.82, "cherry"],
    [694, 212, 108, -1.03, "mint"],
    [305, 313, 108, 0.68, "mint"],
    [757, 431, 107, -0.63, "pink"],
    [535, 374, 124, -0.63, "lemon", true],
  ].map(([x, y, r, angle, color, tri], i) => ({
    x,
    y,
    r,
    angle,
    color,
    tri,
    homeX: x,
    homeY: y,
    tilt: -(i % 3) * 14 - 24,
    vx: 0,
    vy: 0,
    spin: 0,
  }));
  const glass = surface(930, 601),
    rear = surface(930, 601);
  function lens() {
    const ctx = glass;
    ctx.translate(-55, 0);
    ctx.clip(new Path2D(windowPath));
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, 20, 0, 560), [
      [0, "#5e4efa90"],
      [0.19, "#7e5bfc21"],
      [0.48, "#ffffff00"],
      [0.83, "#ffb8ec0a"],
      [1, "#948efe3c"],
    ]);
    ctx.fillRect(80, 0, 900, 570);
    ctx.fillStyle = gradient(ctx.createRadialGradient(520, 295, 242, 520, 295, 431), [
      [0, "#cba8ff00"],
      [0.63, "#b6a4ec30"],
      [0.92, "#ffb0fd54"],
      [1, "#a979fab8"],
    ]);
    ctx.fillRect(80, 0, 900, 570);
    ctx.filter = "blur(6px)";
    ctx.strokeStyle = "#ebc4ff9c";
    ctx.lineWidth = 20;
    ctx.stroke(new Path2D(windowPath));
    ctx.filter = "none";
    // Highlights reflected in the outside of the glass.
    ctx.shadowColor = "#f5dcff";
    ctx.shadowBlur = 19;
    ctx.fillStyle = "#fffaffec";
    ctx.fill(
      new Path2D(
        "M250 157 Q282 117 369 79 L392 98 Q323 130 275 169 Z M749 70 Q784 87 816 119 L800 132 Q771 105 734 88Z",
      ),
    );
    ctx.shadowBlur = 10;
    ctx.filter = "blur(2px)";
    ctx.fillStyle = "#87d5ff88";
    ctx.fill(new Path2D("M407 60 L503 46 L507 61 L421 67 Z M617 49 L698 68 L681 73 L614 61Z"));
    ctx.filter = "none";
    ctx.shadowColor = "transparent";
    // A progressively stronger reflection near the rim gives the glass its thickness.
    const rim = surface(930, 601);
    rim.translate(-55, 0);
    rim.drawImage(photo, 0, 0);
    rim.globalCompositeOperation = "destination-in";
    rim.translate(520, 308);
    rim.scale(1, 0.694);
    rim.fillStyle = gradient(rim.createRadialGradient(0, 0, 0, 0, 0, 430), [
      [0, "#fff0"],
      [0.62, "#fff0"],
      [0.87, "#ffffff24"],
      [0.97, "#ffffffc7"],
      [1, "white"],
    ]);
    rim.fillRect(-495, -480, 990, 960);
    rim.resetTransform();
    rim.globalCompositeOperation = "source-over";
    rim.globalCompositeOperation = "destination-out";
    rim.fillStyle = gradient(rim.createLinearGradient(0, 500, 0, 549), [
      [0, "#0000"],
      [1, "#000"],
    ]);
    rim.fillRect(0, 500, 930, 52);
    rim.globalCompositeOperation = "destination-over";
    rim.fillStyle = gradient(rim.createLinearGradient(0, 483, 0, 553), [
      [0, "#f9c5ff00"],
      [1, "#dcacff50"],
    ]);
    rim.fillRect(0, 480, 930, 80);
    ctx.drawImage(rim.canvas, 55, 0);
  }
  function jar() {
    const ctx = $("jar").getContext("2d");
    ctx.save();
    ctx.translate(-55, 0);
    ctx.clip(new Path2D(windowPath));
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, 24, 0, 530), [
      [0, "#34206f"],
      [0.28, "#684474"],
      [1, "#431620"],
    ]);
    ctx.fillRect(56, 0, 930, 601);
    for (let i = 0; i < 9; i++) {
      const b = balls[i];
      capsule(rear, b.x - 55, b.y, b.r, b.angle, b.tilt, b.color, b.tri);
    }
    ctx.filter = "blur(3px) brightness(.8) saturate(1.25)";
    ctx.drawImage(rear.canvas, 55, 0);
    rear.clearRect(0, 0, 930, 601);
    ctx.filter = "none";
    for (let i = 9; i < balls.length; i++) {
      const b = balls[i];
      capsule(ctx, b.x, b.y, b.r, b.angle, b.tilt, b.color, b.tri);
    }
    ctx.drawImage(glass.canvas, 55, 0);
    ctx.restore();
  }

  // Five columns of seven dots per LCD character, one byte per column.
  const glyphs = {
    A: "7e0909097e",
    B: "7f49494936",
    C: "3e41414122",
    D: "7f4141221c",
    E: "7f49494941",
    F: "7f09090901",
    G: "3e41415172",
    H: "7f0808087f",
    I: "00417f4100",
    J: "204040403f",
    K: "7f08142241",
    L: "7f40404040",
    M: "7f020c027f",
    N: "7f0408107f",
    O: "3e4141413e",
    P: "7f09090906",
    Q: "3e4151215e",
    R: "7f09192946",
    S: "2649494932",
    T: "01017f0101",
    U: "3f4040403f",
    V: "1f2040201f",
    W: "7f2018207f",
    X: "6314081463",
    Y: "0304780403",
    Z: "6151494543",
    " ": "0000000000",
    ".": "0060600000",
  };
  function display(name) {
    const ctx = $("lcd").getContext("2d");
    ctx.clearRect(0, 0, 476, 130);
    ctx.fillStyle = "#101b01";
    const label = name.toUpperCase();
    if ([...label].every((letter) => glyphs[letter]) && label.length <= 10) {
      const step = Math.min(13, 462 / (label.length * 6 - 1));
      const x = (476 - step * (label.length * 6 - 1)) / 2;
      [...label].forEach((letter, i) => {
        for (let col = 0; col < 5; col++) {
          const bits = parseInt(glyphs[letter].slice(col * 2, col * 2 + 2), 16);
          for (let row = 0; row < 7; row++) {
            if (bits & (1 << row)) ctx.fillRect(x + (i * 6 + col) * step, 17 + row * 14, step - 0.6, 13.4);
          }
        }
      });
    } else {
      ctx.font = "bold 84px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const letters = Array.from(new Intl.Segmenter().segment(label), (part) => part.segment);
      ctx.fillText(letters.length > 11 ? letters.slice(0, 10).join("") + "…" : label, 238, 68, 454);
    }
    ctx.fillStyle = "#a5ba182e";
    for (let x = 0; x < 476; x += 6) ctx.fillRect(x, 0, 1, 130);
    for (let y = 0; y < 130; y += 6) ctx.fillRect(0, y, 476, 1);
  }

  const paper = surface(722, 268);
  function grain() {
    const ctx = paper;
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, 102, 700, 221), [
      [0, "#b39073"],
      [0.12, "#edd9c2"],
      [0.69, "#fff1dc"],
      [1, "#eac4b7"],
    ]);
    ctx.fillRect(0, 0, 722, 268);
    const pixels = ctx.getImageData(0, 0, 722, 268);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const variation = Math.random() * 14 - 7;
      for (let j = 0; j < 3; j++) pixels.data[i + j] += variation;
    }
    ctx.putImageData(pixels, 0, 0);
  }
  const ink = "#191317";
  function stamp(ctx, symbol) {
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const paths = {
      lunch:
        "M-39 0 C-33 42 29 42 39 0 C39 -17 -39 -17 -39 0 C-39 15 39 15 39 0 M-31 5 Q-15 -7 -2 2 T30 5 M-21 -7 Q-4 -13 6 -4 T31 0 M-35 11 Q1 28 35 11 M-16 29 V34 Q0 40 16 34 L16 30 M6 1 L38 -34 M14 0 L45 -28 M-21 -20 C-16 -27 -25 -34 -19 -42 M-8 -22 C0 -30 -11 -34 -4 -44 M5 -20 C12 -28 2 -32 9 -42",
      movies:
        "M-35 -6 L-40 -23 28 -39 33 -22 -35 -6 V33 H36 V-6 Z M-16 -29 L-22 -9 M6 -34 V-18 M27 -38 L20 -21 M-7 3 V24 L12 14Z",
      teams: "M-20 36 V-41 Q-5 -48 5 -39 T35 -36 V7 Q18 18 4 8 T-20 3 M-30 36 H-9",
      heart: "M0 32 C-85 -16 -25 -66 0 -24 C25 -66 85 -16 0 32Z",
      star: "M0 -40 Q5 -5 38 0 Q5 4 0 40 Q-5 4 -38 0 Q-5 -5 0 -40Z M28 -40 V-20 M18 -30 H38 M-28 20 V38 M-37 29 H-19",
      sun: "M-23 0 A23 23 0 1 1 23 0 A23 23 0 1 1 -23 0 M-8 -6 V0 M8 -6 V0 M-9 8 Q0 19 9 8 M0 -42 V-32 M0 32 V42 M-42 0 H-32 M32 0 H42 M-30 -30 L-23 -23 M23 23 L30 30 M30 -30 L23 -23 M-23 23 L-30 30",
    };
    const name =
      { weekend: "sun", breaks: "sun", walks: "sun", dates: "heart", treats: "heart", dinner: "lunch" }[
        symbol
      ] || symbol;
    ctx.stroke(new Path2D(paths[name] || paths.star));
  }

  let ticket = { name: "Lunch", id: "lunch", result: "Ramen", color: 0 };
  const printed = surface(722, 268);
  function print(data) {
    ticket = data;
    const ctx = printed;
    ctx.save();
    ctx.drawImage(paper.canvas, 0, 0);
    ctx.scale(2, 2);
    ctx.fillStyle = ink;
    let label = data.result;
    ctx.font = /[\uac00-\ud7af]/u.test(label)
      ? 'bold 80px "Apple SD Gothic Neo",system-ui,sans-serif'
      : /[\u3040-\u30ff]/u.test(label)
        ? 'bold 80px "Hiragino Mincho ProN",serif'
        : /[\u3400-\u9fff]/u.test(label)
          ? 'bold 86px "Kaiti SC", "STKaiti", "PingFang SC", sans-serif'
          : '100px "SignPainter", "Brush Script MT", cursive';
    const short = ctx.measureText(label).width < 415 && /^[\p{L} ,.?!'-]+$/u.test(label);
    const width = short ? 221 : 322;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (short) {
      ctx.lineWidth = 2.3;
      ctx.strokeStyle = ink;
      ctx.strokeText(label, 131, 63, width);
      ctx.fillText(label, 131, 63, width);
      ctx.translate(298, 67);
      stamp(ctx, data.id);
    } else {
      ctx.font = 'bold 50px "Avenir Next", system-ui, sans-serif';
      const segments = Array.from(new Intl.Segmenter().segment(label), (item) => item.segment);
      const text = segments.length > 32 ? segments.slice(0, 30).join("") + "…" : label;
      if (ctx.measureText(text).width < 490) ctx.fillText(text, 181, 65, width);
      else {
        let pivot = Math.round(text.length / 2);
        const split = text.indexOf(" ", pivot - 3);
        if (split > 0 && split < pivot + 4) pivot = split;
        else pivot = segments.slice(0, Math.ceil(Math.min(31, segments.length) / 2)).join("").length;
        ctx.font = 'bold 43px "Avenir Next", system-ui, sans-serif';
        ctx.fillText(text.slice(0, pivot).trim(), 181, 41, width);
        ctx.fillText(text.slice(pivot).trim(), 181, 88, width);
      }
    }
    ctx.restore();
  }

  const lid = "M350 848 C260 807 289 671 392 630 C455 602 544 621 554 674 Q560 695 539 705 L375 756 L377 835Z";
  const cup =
    "M350 813 C354 837 407 847 476 850 C570 856 692 837 697 803 C688 892 615 949 530 952 C430 956 357 904 350 813Z";
  const bay = surface(570, 370);
  function shelf() {
    const ctx = bay;
    ctx.translate(-231, -597);
    ctx.clip(new Path2D(door));
    ctx.drawImage(photo, 0, 0);
    ctx.fillStyle = gradient(ctx.createLinearGradient(0, 605, 0, 955), [
      [0, "#100e32"],
      [0.36, "#241a47"],
      [0.73, "#221b45"],
      [0.84, "#332054"],
      [1, "#463580"],
    ]);
    const cavity = new Path2D(
      "M289 786 C240 643 406 600 455 615 L670 622 Q738 587 776 783 L703 816 Q664 992 455 958 Q352 930 337 856 Z",
    );
    ctx.fill(cavity);
    ctx.filter = "blur(11px)";
    ctx.lineWidth = 34;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.stroke(cavity);
    ctx.filter = "none";
    ctx.filter = "blur(9px)";
    oval(ctx, 520, 931, 212, 26, "#0c0428a1");
  }
  function reveal(open = 1, drop = 1, remove = 0) {
    const ctx = layer("tray");
    ctx.save();
    ctx.clearRect(0, 0, 570, 370);
    ctx.drawImage(bay.canvas, 0, 0);
    ctx.translate(-231, -597);
    ctx.clip(new Path2D(door));
    if (open === 0) {
      const t = drop;
      // A rolling capsule falls down the chute, hits the floor and bounces.
      const y =
        464 +
        353 * Math.min(1, (t / 0.64) ** 2) -
        (t > 0.64 ? Math.sin(((t - 0.64) / 0.36) * Math.PI) * 47 : 0);
      capsule(ctx, 606 - 98 * t, y, 135, 1 + t * 3, -9, ["mint", "cherry", "lemon", "lilac"][ticket.color]);
      ctx.restore();
      return;
    }
    ctx.translate(519, 810 + remove * 314);
    ctx.scale(0.79 + 0.21 * open, 0.79 + 0.21 * open);
    ctx.translate(-519, -810);
    const filter = "hue-rotate(" + [0, 150, 235, 101][ticket.color] + "deg)";
    ctx.save();
    ctx.filter = filter;
    ctx.translate(81 * (1 - open), 59 * (1 - open));
    ctx.translate(501, 773);
    ctx.rotate(0.57 * (1 - open));
    ctx.translate(-501, -773);
    oval(
      ctx,
      434,
      754,
      141,
      56,
      gradient(ctx.createLinearGradient(424, 701, 481, 775), [
        [0, "#062827"],
        [0.68, "#174839"],
        [1, "#008780"],
      ]),
      -0.63,
    );
    sprite(ctx, lid);
    ctx.restore();
    ctx.filter = filter;
    oval(
      ctx,
      524,
      810,
      175,
      43,
      gradient(ctx.createLinearGradient(0, 767, 0, 846), [
        [0, "#04776b"],
        [1, "#143a30"],
      ]),
    );
    ctx.lineWidth = 5;
    ctx.strokeStyle = gradient(ctx.createLinearGradient(347, 807, 397, 769), [
      [0, "#19786b"],
      [0.46, "#82cfbf"],
      [1, "#227769"],
    ]);
    ctx.stroke(new Path2D("M354 820 Q343 775 523 771 Q695 772 694 816"));
    ctx.filter = "none";
    ctx.save();
    ctx.translate(568, 771 + 130 * (1 - open));
    ctx.rotate(-0.3 - 0.25 * (1 - open));
    ctx.scale(open, open);
    ctx.shadowColor = "#0d030faa";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.drawImage(printed.canvas, -180, -67, 361, 134);
    ctx.restore();
    ctx.filter = filter;
    sprite(ctx, cup);
    ctx.restore();
  }

  // Impulses drive two staggered layers of balls. Contacts exchange velocity,
  // with a short settling spring that returns each layer to a packed position.
  let lastFrame = 0;
  function tumble(now, t, direction) {
    const dt = Math.min(0.032, (now - lastFrame) / 1000);
    lastFrame = now;
    const settle = Math.max(0, (t - 0.34) / 0.66);
    const kick = Math.max(0, 1 - t * 2);
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      b.vx +=
        ((b.homeX - b.x) * (19 + settle * 100) -
          b.vx * (3 + settle * 16) +
          (310 - b.y) * 47 * kick * direction) *
        dt;
      b.vy +=
        ((b.homeY - b.y) * (19 + settle * 100) -
          b.vy * (3 + settle * 16) +
          (b.x - 522) * 37 * kick * direction +
          400 * kick) *
        dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.angle += dt * (b.vx / b.r + b.spin * (1 - t) ** 2);
      b.tilt = -27 + 29 * Math.sin(b.angle * 0.87);
      const k = Math.hypot((b.x - 521) / 356, (b.y - 319) / 248);
      if (k > 1.02) {
        b.x = 521 + (b.x - 521) / k;
        b.y = 319 + (b.y - 319) / k;
        b.vx *= -0.48;
        b.vy *= -0.48;
      }
      for (let j = i < 9 ? 0 : 9; j < i; j++) {
        const q = balls[j],
          dx = b.x - q.x,
          dy = b.y - q.y,
          distance = Math.hypot(dx, dy) || 1;
        const overlap = (b.r + q.r) * (i < 9 ? 0.65 : 0.88) - distance;
        if (overlap <= 0) continue;
        const nx = dx / distance,
          ny = dy / distance;
        b.x += (nx * overlap) / 2;
        q.x -= (nx * overlap) / 2;
        b.y += (ny * overlap) / 2;
        q.y -= (ny * overlap) / 2;
        const impulse = Math.min(0, (b.vx - q.vx) * nx + (b.vy - q.vy) * ny) * 0.77;
        b.vx -= impulse * nx;
        q.vx += impulse * nx;
        b.vy -= impulse * ny;
        q.vy += impulse * ny;
      }
    }
    jar();
  }
  let audio,
    sound = true;
  function tick(freq = 780, length = 0.035, gain = 0.06) {
    if (!sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      const node = audio.createOscillator(),
        volume = audio.createGain(),
        time = audio.currentTime;
      node.type = "triangle";
      node.frequency.setValueAtTime(freq, time);
      node.frequency.exponentialRampToValueAtTime(95, time + length);
      volume.gain.setValueAtTime(gain, time);
      volume.gain.exponentialRampToValueAtTime(0.0001, time + length);
      node.connect(volume).connect(audio.destination);
      node.start();
      node.stop(time + length);
    } catch {
      sound = false;
    }
  }
  const rotate = (degrees) => $("dial").style.setProperty("--turn", degrees + "deg");
  let busy = false;
  function animate(data, startAngle = 0) {
    const direction = startAngle < 0 ? -1 : 1;
    const end = direction * 360 * (1 + Math.floor(Math.abs(startAngle) / 360));
    busy = true;
    tick(460, 0.11, 0.15);
    machine.classList.add("rolling");
    if (reduced.matches) {
      show(data);
      rotate(0);
      busy = false;
      machine.classList.remove("rolling");
      return Promise.resolve();
    }
    for (const b of balls) {
      b.vy = (Math.random() - 0.6) * 1060;
      b.vx = (Math.random() - 0.5) * 1000;
      b.spin = direction * (Math.random() - 0.32) * 26;
    }
    return new Promise((resolve) => {
      let started,
        printedNew = false,
        open = false,
        hit = false,
        lastStep = 0;
      const frame = (now) => {
        started ??= lastFrame = now;
        const ms = now - started;
        const progress = Math.min(1, ms / 740);
        const angle = startAngle + (end - startAngle) * (1 - (1 - progress) ** 2.1);
        rotate(angle);
        const step = Math.floor(Math.abs(angle) / 35);
        if (step !== lastStep) {
          tick(820 + step * 26);
          lastStep = step;
        }
        if (ms < 1010) tumble(now, ms / 1010, direction);
        if (ms < 245) reveal(1, 1, (ms / 245) ** 2);
        else {
          if (!printedNew) {
            print(data);
            printedNew = true;
          }
          if (ms > 752 && !hit) {
            hit = true;
            tick(270, 0.12, 0.22);
          }
          if (ms < 880) reveal(0, Math.max(0, (ms - 502) / 378));
          else {
            if (!open) {
              open = true;
              tick(1320, 0.093, 0.148);
            }
            const u = Math.min(1, (ms - 880) / 420);
            reveal(1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2);
          }
        }
        if (ms < 860) display(".".repeat(1 + (Math.floor(ms / 115) % 4)));
        else display(data.name);
        if (ms < 1300) return requestAnimationFrame(frame);
        rotate(0);
        machine.classList.remove("rolling");
        busy = false;
        resolve();
      };
      requestAnimationFrame(frame);
    });
  }
  function show(data) {
    print(data);
    reveal();
    display(data.name);
  }

  function bindDial(draw) {
    const dial = $("dial");
    let drag;
    dial.onpointerdown = (event) => {
      if (event.button !== 0 || busy || drag || machine.getAttribute("aria-busy") === "true") return;
      const box = dial.getBoundingClientRect();
      const x = box.left + box.width / 2,
        y = box.top + box.height / 2;
      dial.setPointerCapture(event.pointerId);
      drag = {
        id: event.pointerId,
        x,
        y,
        ox: event.clientX,
        oy: event.clientY,
        angle: 0,
        step: 0,
        moved: false,
        center: Math.hypot(event.clientY - y, event.clientX - x) < box.width * 0.16,
        previous: Math.atan2(event.clientY - y, event.clientX - x),
        width: box.width,
      };
      tick();
    };
    dial.onpointermove = (event) => {
      const d = drag;
      if (!d || event.pointerId !== d.id) return;
      const dx = event.clientX - d.ox,
        dy = event.clientY - d.oy;
      d.moved ||= Math.hypot(dx, dy) > 4;
      const a = Math.atan2(event.clientY - d.y, event.clientX - d.x);
      if (d.center) d.angle = ((Math.abs(dx) > Math.abs(dy) ? dx : dy) * 240) / d.width;
      else d.angle += (Math.atan2(Math.sin(a - d.previous), Math.cos(a - d.previous)) * 360) / tau;
      d.previous = a;
      rotate(d.angle);
      const step = Math.floor(Math.abs(d.angle) / 24);
      if (step !== d.step) {
        d.step = step;
        tick();
      }
    };
    const cancel = () => {
      if (!drag) return;
      const a = drag.angle;
      drag = null;
      rotate(0);
      if (!reduced.matches)
        dial
          .querySelector("canvas")
          .animate([{ transform: "rotate(" + a + "deg)" }, { transform: "rotate(0deg)" }], {
            duration: 200,
            easing: "ease-out",
          });
    };
    dial.onpointercancel = dial.onlostpointercapture = cancel;
    dial.onpointerup = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved && Math.abs(drag.angle) < 34) return cancel();
      const a = drag.angle;
      drag = null;
      draw(a);
    };
    dial.onclick = (event) => {
      if (event.detail === 0 && !busy && !drag) draw(0);
    };
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") cancel();
    });
  }
  async function init(draw) {
    await photo.decode();
    softbox();
    lens();
    grain();
    shelf();
    layout();
    jar();
    for (const id of ["dial", "edit", "history"]) {
      const ctx = layer(id);
      ctx.beginPath();
      const [x, y, w, h] = wide[id];
      if (id === "dial") ctx.arc(w / 2, h / 2, 208, 0, tau);
      else ctx.roundRect(12, 6, w - 24, h - 12, 46);
      ctx.clip();
      ctx.drawImage(photo, -x, -y);
    }
    window.addEventListener("resize", layout);
    bindDial(draw);
  }
  globalThis.DipMachine = {
    init,
    layout,
    show,
    animate,
    rotate,
    tick,
    get sound() {
      return sound;
    },
    set sound(value) {
      sound = value;
    },
  };
})();
