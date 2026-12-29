// Diner dash. The animation is sampled in source time so scrubbing and export agree.
(() => {
  'use strict';

  const ink = '#2d2019', coffee = '#653c28', coat = '#ad6944', vanilla = '#fff0ce';
  const rose = '#fd9482', red = '#ef3c21', gold = '#ffc53c', soda = '#9edfcf';
  const tau = 2 * Math.PI, { sin, cos } = Math;
  const clamp = n => Math.min(1, Math.max(0, n));
  const mix = (a, b, n) => a + (b - a) * n;

  // Each exposure is a pose, not an update to the previous frame.
  function key(frame, poses) {
    const i = poses.findIndex(([f]) => f > frame);
    if (i < 0) return poses.at(-1).slice(1);
    if (!i) return poses[0].slice(1);
    const a = poses[i - 1], b = poses[i];
    return a.slice(1).map((v, j) => mix(v, b[j + 1], (frame - a[0]) / (b[0] - a[0])));
  }

  function pen(c) {
    c.lineCap = c.lineJoin = 'round';
    function shape(path, fill, width = 6, stroke = ink) {
      if (fill) {
        c.fillStyle = fill;
        c.fill(path);
      }
      if (width) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(path);
      }
    }
    function draw(d, ...args) {
      shape(new Path2D(d), ...args);
    }
    function oval(x, y, w, h, color, width = 0, stroke = ink, angle = 0) {
      const p = new Path2D();
      p.ellipse(x, y, w, h, angle, 0, tau);
      shape(p, color, width, stroke);
    }
    function at(x, y, degrees = 0, sx = 1, sy = sx) {
      c.save();
      c.translate(x, y);
      c.rotate(degrees * Math.PI / 180);
      c.scale(sx, sy);
    }
    function star(x, y, s, color, width = 0, stroke = ink) {
      at(x, y, 0, s);
      draw('M0 -1 Q.1 -.15 .78 0 Q.1 .13 0 1 Q-.12 .14 -.78 0 Q-.12 -.14 0 -1Z', color, width / s, stroke);
      c.restore();
    }
    return { draw, oval, at, star };
  }

  function layer(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function restaurant() {
    const bg = layer(1440, 810);
    const c = bg.getContext('2d');
    c.scale(1.5, 1.5);
    const { draw, oval, at, star } = pen(c);
    const outline = '#664435', mint = '#68baaa', tile = '#a6d6c2', cherry = '#d84e34';
    const wall = c.createLinearGradient(0, 0, 0, 380);
    wall.addColorStop(0, '#6fbfaa');
    wall.addColorStop(.72, '#a8debf');
    wall.addColorStop(1, '#76c4a8');
    c.fillStyle = wall;
    c.fillRect(0, 0, 960, 540);

    // Broad enamel panels, an awning, and flashes of reflected window light.
    for (let x = 0; x <= 960; x += 96) {
      at(x, 0);
      draw('M0 0V245', null, 3, '#549b8e50');
      draw('M3 0V245', null, 3, '#fff3d237');
      c.restore();
    }
    for (const x of [-150, 280, 780]) {
      at(x, 0);
      draw('M0 235L275 0H380L105 235Z M136 235L411 0H442L167 235Z', '#fffbd222', 0);
      c.restore();
    }
    for (let x = -48, j = 0; x < 960; x += 96, j++) {
      at(x, 0);
      draw('M0 0V24C0 67 96 67 96 24V0Z', '#539a8855', 0);
      draw('M0 -5V14C0 57 96 57 96 14V-5', j % 2 ? '#fbdba3' : '#d64c32', 3, outline);
      draw('M8 15C11 47 86 47 88 15', null, 3, '#fff7cd88');
      c.restore();
    }

    // Counter, cabinet fronts, and polished chrome.
    draw('M-4 222H964V353H-4Z', '#6cafa0', 5, outline);
    for (let x = 0; x < 960; x += 32) {
      at(x, 0);
      draw('M0 245V353', null, 4, '#458579');
      draw('M4 248V353', null, 3, '#d0dbb278');
      c.restore();
    }
    draw('M-5 209H965V241H-5Z', '#f4d9ac', 5, outline);
    draw('M-5 214H965', null, 7, '#fff3cd');
    draw('M-5 228H965 M-5 234H965', null, 3, '#c66440');
    draw('M-5 327H965V350H-5Z', '#498374', 4, outline);

    // A pie under a glass dome.
    at(75, 200);
    draw('M-23 10L-10 1L-10 -14H10V1L23 10Z', '#f7e4b6', 4, outline);
    draw('M-76 -23Q-75 -8 -42 -8H42Q75 -8 76 -23Z', '#f7e4b6', 4, outline);
    oval(0, -97, 10, 9, '#f7e4b6', 4, outline);
    draw('M-68 -25C-65 -112 65 -112 68 -25Z', '#c3e8c977', 4, outline);
    draw('M-49 -24L-55 -46H54L45 -24Z', '#c9754b', 3, outline);
    draw('M-55 -48Q-53 -56 -44 -56Q0 -82 42 -56Q57 -55 54 -45Q48 -39 40 -44Q33 -38 25 -44Q17 -38 8 -44Q0 -38 -8 -44Q-16 -38 -24 -44Q-32 -38 -40 -44Q-56 -38 -55 -48Z', '#ffbf62', 3, outline);
    draw('M-17 -60L-22 -54 M-3 -62L-8 -55 M11 -61L5 -54', null, 4, '#be724f');
    draw('M-55 -44Q-51 -64 -32 -72 M43 -62Q51 -50 52 -40', null, 6, '#fffbe2ce');
    c.restore();

    // A tall soda and a pair of squeeze bottles.
    at(865, 205);
    draw('M4 -89L19 -144L47 -153', null, 10, outline);
    draw('M4 -89L19 -144L47 -153', null, 5, vanilla);
    draw('M12 -120L14 -126 M25 -146L31 -148', null, 5, cherry);
    draw('M-34 -82L-17 -17L-24 4H24L17 -17L34 -82Z', '#f7b398', 4, outline);
    draw('M-34 -82C-43 -84 -38 -102 -25 -102Q-20 -120 -7 -114Q12 -125 21 -107Q32 -108 35 -97Q46 -79 29 -79Q22 -60 15 -74Q10 -87 -8 -78Q-21 -69 -34 -82Z', '#ffefc4', 4, outline);
    oval(-9, -118, 12, 11, cherry, 3, outline);
    draw('M-9 -121Q-8 -139 -23 -144', null, 3, outline);
    draw('M-24 -68L-14 -27M21 -65L12 -28 M-8 -12H10', null, 5, '#fff6ce');
    c.restore();
    for (const [x, y, k, color] of [[952, 207, .85, '#e7ae44'], [924, 207, 1, cherry], [176, 207, .8, cherry]]) {
      at(x, y, 0, k);
      draw('M-19 0Q-23 0 -23 -5V-53Q-23 -68 -10 -71L-6 -99H6L10 -71Q23 -68 23 -53V-6Q23 0 19 0Z', color, 4, outline);
      draw('M-11 -71H11 M-9 -79H9', null, 4, outline);
      oval(0, -32, 15, 18, '#fce3a9');
      draw('M-15 -49V-57', null, 4, vanilla);
      c.restore();
    }

    for (const [x, y, s] of [[129, 79, 18], [210, 138, 24], [248, 103, 10], [779, 104, 23], [748, 144, 10], [897, 167, 12]]) {
      star(x, y, s, '#fff5ca');
    }

    // Floor tiles recede toward the counter.
    draw('M-5 350H965V550H-5Z', '#f5dea8', 0);
    const rows = [[350, 96], [382, 127], [426, 169], [484, 224], [560, 296]];
    for (let i = 1; i < rows.length; i++) {
      const [y, w] = rows[i - 1], [v, u] = rows[i];
      for (let j = -6; j <= 6; j++) {
        const x = 480 + j * w, z = 480 + j * u;
        draw(`M${x} ${y}h${w}L${z + u} ${v}h-${u}Z`, (i + j) % 2 ? tile : '#f5dea8', 2, '#bead7c');
      }
    }
    draw('M0 350H960V366H0Z', '#647e5c44', 0);

    for (const x of [63, 897]) {
      at(x, 367);
      oval(7, 12, 90, 11, '#51796650');
      oval(0, 1, 66, 11, '#a9c6ae', 4, outline);
      draw('M-38 1Q-11 -3 -11 -28V-79H11V-28Q11 -4 38 1Z', '#c4dbc1', 4, outline);
      draw('M-5 -11V-71', null, 4, vanilla);
      draw('M-55 -92H55L44 -74Q0 -66 -44 -74Z', '#a9c6ae', 4, outline);
      draw('M-65 -92Q-78 -128 -41 -132H41Q77 -130 65 -92Q53 -80 -65 -92Z', cherry, 4, outline);
      draw('M-54 -113Q-54 -123 -21 -123', null, 5, '#ffd199');
      draw('M-65 -99Q0 -92 65 -99', null, 3, '#f6c390');
      c.restore();
    }
    draw('M0 0H960V540H0Z', '#ffeac327', 0);
    return bg;
  }

  // Use the same paper grain at every exposure to keep the still regions compressible.
  function paper() {
    const tex = layer(960, 540), c = tex.getContext('2d');
    const pix = c.createImageData(tex.width, tex.height);
    let seed = 51;
    for (let i = 0; i < pix.data.length; i += 4) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      if (seed > 0) {
        pix.data[i] = 255;
        pix.data[i + 1] = 243;
        pix.data[i + 2] = 199;
      }
      pix.data[i + 3] = seed >>> 28;
    }
    c.putImageData(pix, 0, 0);
    return tex;
  }

  function face(c, f, step) {
    const { draw, oval, at } = pen(c);
    const alarm = f >= 12 && f < 18, dazed = f >= 18 && f < 37;
    const wink = f >= 43 && f < 45, squint = f >= 8 && f < 9;
    const [ear] = key(f, [[10, 0], [13, 10], [16, -8], [18, -32], [22, -12], [31, -19], [37, -4], [40, 0]]);
    function catEar(x, y, r, flip) {
      at(x, y, r, flip, 1);
      draw('M-36 38C-42 10 -38 -70 -20 -82Q-6 -94 58 12', coat, 8);
      draw('M-22 7Q-22 -38 -12 -60Q-6 -63 30 -15Z', rose, 4);
      c.restore();
    }
    catEar(57, -68, 26 - ear * .7, -1);
    catEar(-82, -70, -17 + ear + 3 * step, 1);

    const head = 'M-127 -16Q-124 -67 -81 -87Q-52 -107 -19 -103Q-33 -114 -45 -116Q-22 -124 -4 -111L-10 -125Q11 -123 21 -102Q82 -97 111 -42Q125 -18 126 6C142 17 145 44 132 60C109 96 64 112 5 111Q-92 111 -130 57Q-141 45 -138 26L-147 30Q-143 7 -132 -1L-144 -4Z';
    draw(head, coat, 0);
    c.save();
    c.clip(new Path2D(head));
    draw('M-142 51C-123 13 -107 5 -89 -1C-59 -13 -63 -70 -20 -73C13 -76 17 -46 34 -46C55 -46 65 -75 85 -70Q134 -67 155 36L143 129H-127Z', vanilla, 0);
    draw('M-149 -66Q-95 -56 -78 -23Q-99 -36 -144 -35ZM-114 -88Q-73 -92 -62 -52Q-107 -69 -124 -58ZM-13 -125Q11 -87 3 -70Q29 -87 15 -124ZM28 -113Q40 -93 34 -75Q59 -86 50 -106Z', coffee, 0);
    draw('M-150 27Q-97 108 5 100Q113 96 141 45L143 119H-144Z', '#ddae70', 0);
    c.restore();
    draw(head, null, 8);
    draw('M-128 -10Q-123 -31 -112 -45 M93 -69Q118 -43 125 -10', null, 8);

    const iris = alarm ? 1.17 : 1;
    for (const [x, flip] of [[-14, 1], [78, -1]]) {
      at(x, -16, 0, flip, 1);
      if (dazed || squint || (wink && flip === 1)) {
        if (dazed) {
          draw('M-25 -11L9 3L-23 13', null, 9);
        } else {
          draw('M-27 6C-16 -20 6 -18 18 4', null, 8);
        }
      } else {
        oval(0, 0, 20 * iris, 35 * iris, ink, 0, ink, .03);
        at(0, 0, 0, iris * flip, iris);
        draw('M20 -21L3 -11L22 -8Z', vanilla, 0);
        oval(-5, -18, 4, 6, vanilla);
        c.restore();
      }
      at(flip === 1 ? 0 : 10, alarm ? -10 : 0);
      draw('M-12 -43Q-5 -53 11 -51', null, 6);
      c.restore();
      c.restore();
    }
    oval(-58, 21, 23, 11, '#f6a586', 0, ink, -.07);
    oval(110, 21, 16, 9, '#f6a586');

    if (alarm) {
      oval(31, 65, 21, 26, ink);
      oval(31, 77, 14, 10, rose);
    } else if (dazed) {
      draw('M-19 57Q1 38 39 41Q77 41 86 59Q87 82 63 73Q25 63 -3 74Q-27 82 -19 57Z', '#fff9df', 5);
      draw('M-17 65Q32 47 85 60M1 49L7 70M29 42L31 68M57 43L57 70', null, 3);
    } else {
      const mouth = 'M-25 32Q36 65 88 30Q75 91 37 92Q-5 93 -25 32Z';
      draw(mouth, ink, 5);
      c.save();
      c.clip(new Path2D(mouth));
      draw('M1 88Q2 65 25 63Q43 49 58 64Q76 74 67 90L40 103Z', '#fc7970', 3);
      draw('M23 64Q34 63 38 70', null, 3);
      c.restore();
      draw('M-32 37Q-29 30 -19 28 M81 28Q90 29 94 35', null, 5);
    }

    draw('M15 21C15 9 52 9 52 20Q52 26 34 34Q15 29 15 21Z', ink, 3);
    oval(26, 19, 6, 2.5, '#fff6d7');
    draw('M-73 22Q-116 6 -172 9 M-78 32Q-126 30 -171 52 M-76 43Q-118 52 -148 81 M119 25Q147 10 170 17 M122 35Q154 28 175 40 M117 45Q143 50 157 66', null, 4);
    for (const [x, y] of [[-51, 32], [-62, 38], [-49, 44], [105, 33], [98, 42]]) oval(x, y, 2.8, 2.8, ink);
  }

  // Two articulated legs on each side. Each target also controls the paw's roll.
  function leg(c, x, y, pose, far, back) {
    const { draw, oval, at } = pen(c);
    const [tx, ty, angle] = pose;
    const dx = tx - x, dy = ty - y, bend = back ? 1 : -1;
    const jointX = x + dx * .54 + dy * .25 * bend;
    const jointY = y + dy * .54 - dx * .25 * bend;
    const bone = `M${x} ${y}Q${jointX} ${jointY} ${tx} ${ty}`;
    const fur = far ? '#84462d' : coat, sock = far ? '#f6d198' : vanilla;
    draw(bone, null, 62);
    draw(bone, null, 47, fur);
    at(tx, ty, angle);
    draw('M-24 -13Q-19 -26 -7 -24L10 -22Q36 -22 42 2Q50 29 21 31L-4 31Q-39 30 -24 -13Z', sock, 7);
    draw('M23 30Q30 14 22 8M5 30Q10 16 4 11', null, 4);
    if (angle < -45) {
      oval(0, 3, 13, 9, '#e78772');
      oval(-10, -11, 4, 5, '#e78772');
      oval(4, -11, 4, 5, '#e78772');
      oval(17, -9, 4, 5, '#e78772');
    }
    c.restore();
  }

  function body(c, f, step) {
    const { draw, oval, at } = pen(c);
    const [tipX, tipY, rootY] = key(f, [
      [0, -344, -136, -17], [6, -335, -101, -32], [11, -342, -122, -40],
      [14, -283, -160, -70], [18, -179, -193, -145], [21, -186, -122, -143],
      [25, -158, 32, -97], [28, -214, -36, -44], [31, -173, -128, -110],
      [35, -194, -164, -106], [37, -287, -104, -67], [41, -341, -60, -11], [48, -344, -136, -17],
    ]);
    const curl = 26 * step;
    const rootX = mix(-246, -133, clamp((tipX + 290) / 112));
    const tail = `M${tipX} ${tipY + curl}C${tipX + 9} ${tipY + curl + 93} ${rootX} ${rootY + curl} -102 -13`;
    draw(tail, null, 59);
    draw(tail, null, 44, coat);
    c.save();
    c.setLineDash([23, 2000]);
    draw(tail, null, 44, vanilla);
    c.lineCap = 'butt';
    c.setLineDash([0, 44, 13, 19, 11, 2000]);
    draw(tail, null, 44, coffee);
    c.restore();

    const torso = 'M-169 -3Q-151 -93 -54 -81Q1 -76 55 -81Q126 -92 136 -38Q160 55 51 69Q-1 74 -72 78Q-179 76 -169 -3Z';
    draw(torso, coat, 0);
    draw('M-145 47C-124 28 -103 31 -64 34C-7 37 32 16 42 -36L130 -16C155 32 98 66 52 68Q-22 79 -80 78Q-130 75 -145 47Z', vanilla, 0);
    draw('M-141 -54Q-103 -53 -93 -14Q-121 -31 -156 -34ZM-103 -78Q-67 -67 -58 -19Q-78 -50 -129 -63ZM-56 -80Q-32 -66 -24 -35Q-47 -58 -79 -78Z', coffee, 0);
    draw(torso, null, 8);

    // The loose ends lag the neck as the cat turns.
    at(3, -68, 6 * step + 18 * clamp((f - 12) / 5) * clamp((37 - f) / 4));
    draw('M0 0Q-48 -76 -167 -46Q-129 -3 -37 -6Q-82 -7 -116 24Q-66 41 0 0Z', red, 6);
    draw('M-126 -35Q-75 -41 -42 -22M-75 17L-42 6', null, 4, '#ffae64');
    c.restore();
    draw('M-31 -69Q-53 8 28 53L80 21Q-9 3 2 -73Z', red, 7);
    draw('M-23 -13Q-19 10 10 25', null, 4, '#ffb17b');
    oval(12, 52, 19, 19, gold, 5);
    draw('M12 55V70 M-5 47H29', null, 4);
    oval(12, 57, 5, 5, ink);
    oval(5, 42, 5, 3, vanilla);
  }

  // x, y, roll, width, height, neck x/y, head roll, ear squash.
  const gait = [
    [0, 454, 296, -6, 1.04, .99, 109, -82, 4, 1],
    [1, 466, 303, -1, 1.02, 1, 105, -75, 1, 1],
    [2, 474, 333, 6, .94, 1, 102, -65, -4, 1],
    [3, 467, 354, 9, .98, .9, 97, -62, -7, .92],
    [4, 453, 344, 4, .94, .98, 89, -64, -4, .99],
    [5, 440, 331, -4, .88, 1, 84, -68, 3, 1],
    [6, 432, 327, -13, .92, .99, 91, -74, 8, .97],
    [7, 440, 305, -11, 1, .98, 102, -78, 7, 1],
    [8, 454, 296, -6, 1.04, .99, 109, -82, 4, 1],
  ];
  const tumble = [
    [11, ...gait[3].slice(1)],
    [12, 477, 346, 5, 1.02, .95, 98, -85, -12, 1.03],
    [14, 513, 324, 17, 1.03, .99, 113, -89, -21, 1.01],
    [16, 531, 304, 33, .96, .98, 124, -57, -17, .98],
    [17, 543, 298, 43, .96, .9, 123, -44, -9, .97],
    [18, 545, 300, 44, .97, .85, 111, -41, -16, .85],
    [19, 551, 309, 39, .99, .84, 107, -36, -19, .8],
    [20, 559, 289, 47, .98, .91, 97, -53, -10, .91],
    [22, 563, 230, 81, .91, .88, 86, -44, -6, .88],
    [24, 538, 219, 128, .86, .88, 81, -39, 0, .95],
    [26, 494, 240, 160, .85, .88, 83, -30, 3, .94],
    [27, 477, 279, 174, .88, .87, 87, -29, 6, .9],
    [28, 463, 303, 183, .95, .82, 89, -37, -5, .82],
    [29, 449, 273, 207, .93, .9, 87, -47, 0, .94],
    [31, 426, 243, 256, .88, .86, 83, -48, 6, .95],
    [33, 413, 269, 311, .91, .93, 85, -53, 6, .99],
    [34, 410, 294, 336, .96, .98, 84, -60, -5, 1],
    [35, 409, 346, 360, 1, .91, 80, -65, -13, .93],
    [36, 411, 366, 363, 1.05, .81, 80, -57, -6, .85],
    [37, 409, 335, 360, .96, 1, 87, -76, 7, 1.01],
    [38, 419, 325, 347, .92, .99, 91, -74, 8, .97],
    [39, ...gait[7].slice(1, 3), 349, ...gait[7].slice(4)],
  ];

  // Back and front paws follow staggered paths in the running cycle.
  const stride = [
    [0, -221, 27, 24, 212, 21, -27],
    [1, -185, 33, 10, 185, 62, -7],
    [2, -132, 33, 26, 117, 68, -6],
    [3, -77, 28, 7, 63, 62, -8],
    [4, -36, 68, -12, 21, 71, -17],
    [5, -55, 81, -1, 57, 63, -22],
    [6, -99, 71, 16, 127, 63, -33],
    [7, -176, 47, 33, 203, 27, -22],
    [8, -221, 27, 24, 212, 21, -27],
  ];
  const kick = [
    [11, ...stride[3].slice(1)],
    [12, -63, 67, -6, 150, 57, -22],
    [14, -179, 35, 18, 202, 37, -50],
    [16, -202, -8, 25, 209, 21, -65],
    [18, -163, -32, 29, 195, 12, -78],
    [19, -149, -27, 46, 189, 8, -81],
    [22, -135, 73, 45, 120, 61, -43],
    [24, -72, 89, 37, 67, 89, -41],
    [27, -96, 130, 24, 85, 112, -36],
    [28, -107, 139, 18, 109, 126, -39],
    [30, -69, 97, 31, 87, 97, -43],
    [33, -74, 96, 19, 105, 88, -19],
    [35, -96, 82, 1, 92, 82, 0],
    [36, -120, 72, -3, 115, 66, -3],
    [37, -95, 80, 10, 114, 80, 0],
    [38, ...stride[6].slice(1)],
  ];

  function kitten(c, f) {
    const { at } = pen(c);
    const tripped = f >= 11 && f < 39;
    const [x, y, roll, w, h, hx, hy, r, hs] = tripped ? key(f, tumble) : key(f % 8, gait);
    const phase = cos(tau * f / 8);
    const front = tripped ? key(f, kick) : key(f % 8, stride);
    const far = tripped ? key(Math.max(11, f - 1), kick) : key((f + 1.6) % 8, stride);
    if (tripped) {
      far[0] -= 46;
      far[1] -= 7;
      far[3] -= 45;
      far[4] -= 6;
    }
    at(x, y, roll, w, h);
    leg(c, -111, 12, far, true, true);
    leg(c, 92, 7, far.slice(3), true, false);
    body(c, f, phase);
    leg(c, -97, 17, front, false, true);
    const reach = f >= 13 && f < 23;
    if (!reach) leg(c, 53, 27, front.slice(3), false, false);
    at(hx, hy, r, 1, hs);
    face(c, f, phase);
    c.restore();
    if (reach) leg(c, 74, 31, front.slice(3), false, false);
    c.restore();
  }

  function spray(c, f, x, y, start, color, scale = 1) {
    const { draw, at } = pen(c);
    const t = (f - start) / 9;
    if (t < 0 || t >= 1) return;
    for (let i = 0; i < 10; i++) {
      const dir = i % 2 ? 1 : -1;
      const a = dir * (60 + 144 * t + 67 * sin(i * 7) * t) * scale;
      const b = (-400 + 136 * cos(i * 4)) * scale * t * (1 - t);
      at(x + a, y + b, 66 * dir + 91 * (t - .48) * dir, scale * (1 - t) * (1 + .4 * sin(i * 8)));
      draw('M0 12Q-22 -14 0 -20Q21 -12 0 12Z', color, 3, ink);
      c.restore();
    }
  }

  function puddle(c, f) {
    const { draw, star, at } = pen(c);
    at(968 - (f - 5) * 54, 439);
    draw('M-188 -3C-170 -21 -81 -13 -63 -18Q10 -28 50 -18Q93 -10 148 -11C257 -10 234 23 131 21Q93 20 40 26Q-41 33 -78 22Q-234 23 -188 -3Z', '#79d0ce', 4, '#356a67');
    draw('M-151 0Q-117 -7 -77 -5 M-42 16Q19 24 77 12 M109 -2Q149 -6 188 5', null, 5, '#fff8e5');
    star(-115, -6, 11 + 4 * sin(f), '#fffbe4');
    star(135, 10, 15 + 6 * cos(f), '#fffbe4');
    c.restore();
  }

  function effects(c, f) {
    const { draw, at, star, oval } = pen(c);
    if (f < 13 || f >= 37) {
      const speed = Math.min(1, clamp((f - 37) / 3) + clamp((13 - f) / 2));
      for (let i = 0; i < 5; i++) {
        const x = 106 - (f * (12 + i * 4) % 96) + 20 * cos(3 * i);
        at(x, 250 + 35 * i + 8 * sin(3 * i), -4, speed, 1);
        draw('M-74 0Q12 -5 64 0Q-20 4 -74 0Z', i % 2 ? vanilla : '#65442f', 0);
        c.restore();
      }
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 4) % 12) / 12;
        at(198 - t * 220, 433 - 62 * t * t, -5 + 17 * sin(i * 3), speed * (1.1 - t) * (.51 + t * .32));
        draw('M16 -14Q12 -43 -16 -26Q-46 -28 -38 1Q-38 32 -12 21Q1 38 15 14L64 9L34 2Q41 -15 16 -14Z', vanilla, 4);
        draw('M-22 8Q-12 2 -19 -8', null, 3);
        c.restore();
      }
    }
    if (f >= 12 && f < 17) {
      at(756, 112, 17, Math.min(1, (f - 11) / 2, (17 - f) / 2));
      draw('M-8 -9L-19 -74Q0 -87 15 -74L6 -9Z', red, 6);
      oval(0, 13, 10, 10, red, 5);
      c.restore();
    }
    for (const [start, x, y] of [[18, 714, 305], [28, 225, 265], [35, 647, 280]]) {
      const t = (f - start) / 5;
      if (t < 0 || t > .97) continue;
      const d = start === 28 ? -1 : 1;
      star(x + d * 60 * t, y - 105 - 105 * t, 46 * (1 - t), gold, 5, ink);
      star(x + d * (71 + 125 * t), y - 42 - 73 * t, 31 * (1 - t), gold, 4, ink);
    }
  }

  let backdrop, texture;
  window.paintCat = (ctx, phase) => {
    const f = Math.round((phase - Math.floor(phase)) * 48e6) / 1e6 % 48;
    backdrop ??= restaurant();
    texture ??= paper();
    ctx.save();
    ctx.clip(new Path2D('M0 0H960V540H0Z'));
    ctx.drawImage(backdrop, 0, 0, 960, 540);
    const { oval } = pen(ctx);
    const [x, size] = key(f, [[0, 454, 237], [11, 470, 249], [18, 554, 292], [23, 553, 168], [28, 456, 245], [32, 420, 156], [36, 413, 229], [48, 454, 237]]);
    oval(x, 446, size, 19, '#6140234f');
    puddle(ctx, f);
    spray(ctx, f, 623, 429, 12, soda, 1.28);
    spray(ctx, f, 656, 434, 18, soda, 1.17);
    spray(ctx, f, 448, 427, 28, vanilla, 1.25);
    kitten(ctx, f);
    effects(ctx, f);
    ctx.drawImage(texture, 0, 0);
    ctx.restore();
  };
})();
